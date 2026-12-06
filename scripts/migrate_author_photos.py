#!/usr/bin/env python3
"""Aplica candidatos aprovados sem sobrescrever fotos existentes.

Uso sem --apply apenas simula. Para hospedar localmente, use --download-dir
public/assets/author-photos; sem essa opção, mantém a URL licenciada da Commons.
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import tempfile
import urllib.request
from pathlib import Path
from typing import Any

USER_AGENT = "BibliotecaMariaQuiteria/1.0 (author-photo-migration; educational library)"


def slug(value: str) -> str:
    value = value.casefold()
    value = re.sub(r"[^a-z0-9]+", "-", value)
    return value.strip("-") or "autor"


def download_image(url: str, destination: Path) -> None:
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "image/*"})
    with urllib.request.urlopen(request, timeout=45) as response:
        content_type = str(response.headers.get("Content-Type") or "").lower()
        data = response.read()
    if not content_type.startswith("image/"):
        raise ValueError(f"resposta não é imagem: {content_type or 'tipo desconhecido'}")
    if not data:
        raise ValueError("imagem vazia")
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_bytes(data)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", required=True, type=Path)
    parser.add_argument("--candidates", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--download-dir", type=Path)
    parser.add_argument("--apply", action="store_true", help="grava as alterações; sem isto executa apenas simulação")
    parser.add_argument("--approved-status", default="approved", help="status aceito para aplicação")
    args = parser.parse_args()

    authors = json.loads(args.input.read_text(encoding="utf-8"))
    candidate_payload = json.loads(args.candidates.read_text(encoding="utf-8"))
    records = candidate_payload.get("records", [])
    by_id = {str(record.get("authorId")): record for record in records}
    updated = []
    applied: list[dict[str, Any]] = []
    skipped_existing: list[str] = []
    skipped_unapproved: list[str] = []
    failures: list[dict[str, str]] = []

    for author in authors:
        author_id = str(author.get("id"))
        existing_photo = str(author.get("photoUrl") or "").strip()
        if existing_photo:
            skipped_existing.append(author_id)
            updated.append(author)
            continue

        record = by_id.get(author_id)
        if not record or record.get("status") != args.approved_status or not record.get("candidateUrl"):
            skipped_unapproved.append(author_id)
            updated.append(author)
            continue

        next_author = dict(author)
        try:
            if args.download_dir:
                ext = ".jpg"
                candidate_url = str(record["candidateUrl"])
                match = re.search(r"\.(jpe?g|png|webp)(?:\?|$)", candidate_url, re.I)
                if match:
                    ext = "." + match.group(1).lower().replace("jpeg", "jpg")
                local_path = args.download_dir / f"{slug(author.get('name', author_id))}{ext}"
                if args.apply:
                    download_image(candidate_url, local_path)
                photo_url = "/" + str(local_path).replace("\\", "/").lstrip("./")
            else:
                photo_url = str(record["candidateUrl"])

            next_author.update({
                "photoUrl": photo_url,
                "photoSource": record.get("source", "Wikimedia Commons"),
                "photoSourceUrl": record.get("sourcePageUrl"),
                "photoLicense": record.get("license"),
                "photoLicenseUrl": record.get("licenseUrl"),
                "photoAttribution": record.get("attribution") or record.get("creator"),
                "photoVerified": True,
            })
            applied.append({"id": author_id, "name": author.get("name"), "photoUrl": photo_url})
            updated.append(next_author)
        except Exception as exc:
            failures.append({"id": author_id, "name": author.get("name", ""), "error": str(exc)})
            updated.append(author)

    summary = {
        "total": len(authors),
        "applied": len(applied),
        "skipped_existing": len(skipped_existing),
        "skipped_unapproved": len(skipped_unapproved),
        "failures": len(failures),
        "mode": "apply" if args.apply else "dry-run",
    }
    report = {"summary": summary, "applied": applied, "failures": failures}
    report_path = args.output.with_suffix(args.output.suffix + ".migration-report.json")
    report_path.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    if args.apply and applied:
        args.output.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.NamedTemporaryFile("w", encoding="utf-8", dir=args.output.parent, delete=False) as temp:
            json.dump(updated, temp, ensure_ascii=False, indent=2)
            temp.write("\n")
            temporary_path = Path(temp.name)
        shutil.move(str(temporary_path), str(args.output))

    print(json.dumps(summary, ensure_ascii=False, indent=2))
    print(f"Relatório: {report_path}")
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
