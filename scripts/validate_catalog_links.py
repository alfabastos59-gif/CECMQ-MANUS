#!/usr/bin/env python3
"""Valida links diretos de PDF e áudio em um catálogo JSON.

Exemplo:
  python3 scripts/validate_catalog_links.py \
    --input public/data/catalogo_completo_baixe_livros.json \
    --output public/data/relatorio_links_catalogo.json
"""

from __future__ import annotations

import argparse
import json
import sys
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.parse import urlparse
from urllib.request import Request, urlopen

PDF_FIELDS = ("pdfUrl", "pdf_url", "download_url", "arquivo_pdf")
AUDIO_FIELDS = ("audioUrl", "audio_url")
USER_AGENT = "BibliotecaMariaQuiteria-LinkValidator/1.0"


def load_records(path: Path) -> list[dict[str, Any]]:
    with path.open("r", encoding="utf-8") as file:
        data = json.load(file)

    if isinstance(data.get("registros"), list):
        return [item for item in data["registros"] if isinstance(item, dict)]

    if isinstance(data.get("categorias"), list):
        records: list[dict[str, Any]] = []
        for category in data["categorias"]:
            if not isinstance(category, dict):
                continue
            category_name = category.get("nome")
            for book in category.get("livros", []):
                if isinstance(book, dict):
                    record = dict(book)
                    record.setdefault("categoria", category_name)
                    records.append(record)
        return records

    return []


def first_url(record: dict[str, Any], fields: tuple[str, ...], nested_name: str) -> str | None:
    for field in fields:
        value = record.get(field)
        if isinstance(value, str) and value.strip():
            return value.strip()

    links = record.get("links")
    if isinstance(links, dict):
        value = links.get(nested_name)
        if isinstance(value, str) and value.strip():
            return value.strip()

    return None


def check_url(url: str, kind: str, timeout: float) -> dict[str, Any]:
    """Use HEAD first and a 1-byte GET fallback for hosts that reject HEAD."""
    parsed = urlparse(url)
    result: dict[str, Any] = {
        "url": url,
        "tipo": kind,
        "status": "invalid",
        "http_status": None,
        "content_type": None,
        "final_url": None,
        "erro": None,
        "metodo": None,
    }

    if parsed.scheme not in {"http", "https"} or not parsed.netloc:
        result["erro"] = "URL não usa http/https ou está malformada"
        return result

    headers = {"User-Agent": USER_AGENT, "Accept": "*/*"}
    attempts = [("HEAD", None)]
    # Alguns servidores não implementam HEAD. O GET parcial evita baixar o arquivo inteiro.
    attempts.append(("GET", {"Range": "bytes=0-0"}))

    last_error: str | None = None
    for method, extra_headers in attempts:
        request_headers = dict(headers)
        if extra_headers:
            request_headers.update(extra_headers)
        request = Request(url, headers=request_headers, method=method)
        try:
            with urlopen(request, timeout=timeout) as response:
                status_code = response.status
                content_type = response.headers.get_content_type()
                final_url = response.geturl()
                result.update(
                    {
                        "status": classify_response(status_code, content_type, kind, url),
                        "http_status": status_code,
                        "content_type": content_type,
                        "final_url": final_url,
                        "metodo": method,
                    }
                )
                if result["status"] == "valid":
                    return result
                last_error = "tipo de conteúdo não corresponde ao tipo esperado"
        except HTTPError as error:
            last_error = f"HTTP {error.code}"
            # Um 405/501 é um sinal comum de que o servidor não suporta HEAD.
            if method == "GET" or error.code not in {405, 501}:
                result["http_status"] = error.code
                result["metodo"] = method
                result["erro"] = last_error
                return result
        except (URLError, TimeoutError, OSError) as error:
            last_error = str(error.reason if isinstance(error, URLError) else error)
            if method == "GET":
                result["erro"] = last_error
                return result

    result["erro"] = last_error or "não foi possível validar o link"
    return result


def classify_response(status_code: int, content_type: str, kind: str, url: str) -> str:
    if not 200 <= status_code < 400:
        return "invalid"

    content_type = (content_type or "").lower()
    path = urlparse(url).path.lower()
    if kind == "pdf":
        expected = content_type == "application/pdf" or path.endswith(".pdf")
    else:
        expected = content_type.startswith("audio/") or any(
            path.endswith(extension) for extension in (".mp3", ".m4a", ".m4b", ".ogg", ".wav", ".aac", ".flac")
        )

    return "valid" if expected or content_type == "application/octet-stream" else "invalid"


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", required=True, type=Path, help="JSON do catálogo")
    parser.add_argument("--output", required=True, type=Path, help="Relatório JSON de saída")
    parser.add_argument("--timeout", type=float, default=20, help="Timeout por requisição em segundos (padrão: 20)")
    parser.add_argument("--workers", type=int, default=8, help="Requisições simultâneas (padrão: 8)")
    parser.add_argument("--limit", type=int, default=0, help="Limitar quantidade de registros; 0 valida todos")
    args = parser.parse_args()

    if args.workers < 1 or args.timeout <= 0:
        parser.error("--workers deve ser >= 1 e --timeout deve ser > 0")

    records = load_records(args.input)
    if args.limit:
        records = records[: args.limit]

    checks: list[tuple[int, str, str]] = []
    report_records: list[dict[str, Any]] = []
    for index, record in enumerate(records):
        title = record.get("titulo_inferido_do_slug") or record.get("titulo") or record.get("title") or f"Registro {index + 1}"
        item = {
            "indice": index,
            "id": record.get("id"),
            "titulo": title,
            "categoria": record.get("categoria_principal") or record.get("categoria"),
            "pdf": None,
            "audio": None,
        }
        for kind, fields, nested in (("pdf", PDF_FIELDS, "pdf"), ("audio", AUDIO_FIELDS, "audio")):
            url = first_url(record, fields, nested)
            if url:
                checks.append((len(report_records), kind, url))
                item[kind] = {"url": url, "status": "pending"}
            else:
                item[kind] = {"url": None, "status": "missing"}
        report_records.append(item)

    with ThreadPoolExecutor(max_workers=args.workers) as executor:
        futures = {
            executor.submit(check_url, url, kind, args.timeout): (record_index, kind)
            for record_index, kind, url in checks
        }
        for future in as_completed(futures):
            record_index, kind = futures[future]
            try:
                report_records[record_index][kind] = future.result()
            except Exception as error:  # proteção para não interromper o relatório inteiro
                report_records[record_index][kind] = {
                    "url": report_records[record_index][kind]["url"],
                    "tipo": kind,
                    "status": "invalid",
                    "erro": f"erro inesperado: {error}",
                }

    summary = {"registros": len(report_records), "pdf": {"valid": 0, "invalid": 0, "missing": 0}, "audio": {"valid": 0, "invalid": 0, "missing": 0}}
    for item in report_records:
        for kind in ("pdf", "audio"):
            status = item[kind].get("status", "invalid")
            summary[kind][status] = summary[kind].get(status, 0) + 1

    output = {
        "metadados": {
            "arquivo_entrada": str(args.input),
            "observacao": "Links de página, como o campo url do Baixe Livros, não são considerados links diretos de PDF/áudio.",
            "metodo": "HEAD com fallback GET parcial (Range bytes=0-0)",
        },
        "resumo": summary,
        "registros": report_records,
    }
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with args.output.open("w", encoding="utf-8") as file:
        json.dump(output, file, ensure_ascii=False, indent=2)
        file.write("\n")

    print(json.dumps(summary, ensure_ascii=False, indent=2))
    print(f"Relatório salvo em: {args.output}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
