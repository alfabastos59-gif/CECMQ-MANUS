#!/usr/bin/env python3
"""Gera candidatos de retratos livres para autores sem photoUrl.

A busca é deliberadamente conservadora: este script não altera authors.json.
Os candidatos devem ser revisados antes de receberem status "approved".
"""
from __future__ import annotations

import argparse
import html
import json
import re
import sys
import time
import urllib.parse
import urllib.request
import urllib.error
from pathlib import Path
from typing import Any

API_URL = "https://commons.wikimedia.org/w/api.php"
USER_AGENT = "BibliotecaMariaQuiteria/1.0 (author-photo-migration; educational library)"
ALLOWED_LICENSE_TERMS = (
    "public domain", "cc0", "cc by", "cc-by", "cc by-sa", "cc-by-sa",
    "creative commons attribution", "creative commons zero",
)
BLOCKED_MARKERS = ("do not use", "noindex", "no use", "non-free", "fair use")


def clean_html(value: Any) -> str:
    text = str((value or {}).get("value", value or ""))
    text = re.sub(r"<[^>]+>", " ", html.unescape(text))
    return re.sub(r"\s+", " ", text).strip()


def normalized_tokens(value: str) -> list[str]:
    value = value.casefold()
    value = re.sub(r"[^\w\s]", " ", value, flags=re.UNICODE)
    ignored = {"de", "da", "do", "das", "dos", "e", "o", "a", "the", "van", "von"}
    return [token for token in value.split() if len(token) > 1 and token not in ignored]


def score_candidate(author_name: str, title: str, metadata: dict[str, Any]) -> float:
    author_tokens = normalized_tokens(author_name)
    haystack = " ".join([
        title,
        clean_html(metadata.get("ObjectName")),
        clean_html(metadata.get("ImageDescription")),
        clean_html(metadata.get("Categories")),
    ]).casefold()
    title_tokens = normalized_tokens(title)
    if not author_tokens:
        return 0.0
    matched_title = sum(token in title_tokens for token in author_tokens)
    matched_any = sum(token in haystack for token in author_tokens)
    score = 0.35 + 0.45 * (matched_title / len(author_tokens)) + 0.20 * (matched_any / len(author_tokens))
    if matched_title == len(author_tokens):
        score += 0.08
    return round(min(score, 0.99), 3)


def license_is_usable(metadata: dict[str, Any]) -> bool:
    license_text = " ".join([
        clean_html(metadata.get("LicenseShortName")),
        clean_html(metadata.get("UsageTerms")),
        clean_html(metadata.get("Copyrighted")),
    ]).casefold()
    if any(marker in license_text for marker in BLOCKED_MARKERS):
        return False
    return any(term in license_text for term in ALLOWED_LICENSE_TERMS)


def request_json(params: dict[str, str], retries: int = 5) -> dict[str, Any]:
    url = API_URL + "?" + urllib.parse.urlencode(params)
    for attempt in range(retries):
        request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "application/json"})
        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                return json.loads(response.read().decode("utf-8"))
        except urllib.error.HTTPError as exc:
            if exc.code != 429 or attempt == retries - 1:
                raise
            retry_after = exc.headers.get("Retry-After")
            try:
                wait_seconds = max(2.0, min(float(retry_after), 60.0)) if retry_after else 2.0 * (attempt + 1)
            except ValueError:
                wait_seconds = 2.0 * (attempt + 1)
            time.sleep(wait_seconds)
    raise RuntimeError("API não retornou dados após as tentativas")


def search_author(author: dict[str, Any], limit: int) -> dict[str, Any]:
    name = str(author.get("name", "")).strip()
    base = {
        "authorId": author.get("id"),
        "authorName": name,
        "candidateUrl": None,
        "candidateThumbUrl": None,
        "source": "Wikimedia Commons",
        "sourcePageUrl": None,
        "license": None,
        "licenseUrl": None,
        "creator": None,
        "attribution": None,
        "confidence": 0.0,
        "status": "not_found",
        "reason": "Nenhum arquivo elegível encontrado.",
    }
    if not name:
        base["reason"] = "Autor sem nome."
        return base

    try:
        data = request_json({
            "action": "query",
            "format": "json",
            "formatversion": "2",
            "generator": "search",
            "gsrsearch": name,
            "gsrnamespace": "6",
            "gsrlimit": str(limit),
            "prop": "imageinfo",
            "iiprop": "url|extmetadata|mime",
            "iiurlwidth": "640",
            "iiextmetadatafilter": "LicenseShortName|LicenseUrl|Artist|Credit|ImageDescription|Categories|UsageTerms|Copyrighted|Restrictions",
        })
    except Exception as exc:  # pragma: no cover - depends on remote service
        base["status"] = "error"
        base["reason"] = f"Falha na API: {exc}"
        return base

    candidates: list[dict[str, Any]] = []
    for page in data.get("query", {}).get("pages", []):
        infos = page.get("imageinfo") or []
        if not infos:
            continue
        info = infos[0]
        metadata = info.get("extmetadata") or {}
        mime = str(info.get("mime") or "")
        if not mime.startswith("image/") or not license_is_usable(metadata):
            continue
        confidence = score_candidate(name, page.get("title", ""), metadata)
        title = page.get("title", "")
        license_name = clean_html(metadata.get("LicenseShortName")) or "Licença livre não especificada"
        source_page = "https://commons.wikimedia.org/wiki/" + urllib.parse.quote(title.replace(" ", "_"), safe=":/_()-.,")
        candidates.append({
            "authorId": author.get("id"),
            "authorName": name,
            "candidateUrl": info.get("thumburl") or info.get("url"),
            "candidateThumbUrl": info.get("thumburl"),
            "source": "Wikimedia Commons",
            "sourcePageUrl": source_page,
            "license": license_name,
            "licenseUrl": clean_html(metadata.get("LicenseUrl")) or None,
            "creator": clean_html(metadata.get("Artist")) or clean_html(metadata.get("Credit")) or None,
            "attribution": clean_html(metadata.get("Credit")) or clean_html(metadata.get("Artist")) or title,
            "confidence": confidence,
            "status": "review" if confidence < 0.88 else "candidate",
            "reason": "Resultado elegível; confirmar visualmente a identidade antes de aplicar.",
            "fileTitle": title,
        })

    if not candidates:
        return base
    candidates.sort(key=lambda item: (-item["confidence"], item.get("fileTitle", "")))
    best = candidates[0]
    best["alternatives"] = candidates[1:4]
    return best


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--report", type=Path)
    parser.add_argument("--limit", type=int, default=5)
    parser.add_argument("--delay", type=float, default=0.25)
    args = parser.parse_args()

    authors = json.loads(args.input.read_text(encoding="utf-8"))
    targets = [author for author in authors if not str(author.get("photoUrl") or "").strip()]
    results = []
    for index, author in enumerate(targets):
        result = search_author(author, max(1, min(args.limit, 20)))
        results.append(result)
        if index and index % 25 == 0:
            print(f"Processados {index}/{len(targets)} autores...", file=sys.stderr)
        if index < len(targets) - 1:
            time.sleep(max(0.0, args.delay))

    payload = {
        "metadata": {
            "description": "Candidatos de retratos livres encontrados na Wikimedia Commons.",
            "source": "https://commons.wikimedia.org/w/api.php",
            "input": str(args.input),
            "review_required": True,
            "rule": "Somente registros com status approved devem ser aplicados.",
        },
        "summary": {
            "total_authors": len(authors),
            "without_photo": len(targets),
            "with_candidate": sum(bool(item.get("candidateUrl")) for item in results),
            "review": sum(item.get("status") == "review" for item in results),
            "not_found": sum(item.get("status") == "not_found" for item in results),
            "errors": sum(item.get("status") == "error" for item in results),
        },
        "records": results,
    }
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    if args.report:
        report = {"summary": payload["summary"], "records": [
            {k: item.get(k) for k in ("authorId", "authorName", "candidateUrl", "sourcePageUrl", "license", "confidence", "status", "reason")}
            for item in results
        ]}
        args.report.parent.mkdir(parents=True, exist_ok=True)
        args.report.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(payload["summary"], ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
