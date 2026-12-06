#!/usr/bin/env python3
"""Baixa capas públicas acessíveis do catálogo, sem substituir URLs remotas.

Exemplo:
  python3 scripts/download_catalog_covers.py \
    --input public/data/catalogo_completo_baixe_livros.json \
    --output-dir public/assets/book-covers \
    --manifest public/data/capas_catalogo_manifesto.json
"""

from __future__ import annotations

import argparse
import hashlib
import json
import mimetypes
import re
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

USER_AGENT = "BibliotecaMariaQuiteria-CoverDownloader/1.0"


def extension(content_type: str | None, url: str) -> str:
    value = (content_type or '').split(';')[0].lower()
    return mimetypes.guess_extension(value) or Path(url.split('?', 1)[0]).suffix.lower() or '.jpg'


def download(item: dict, output_dir: Path, timeout: float) -> dict:
    url = item.get('imagem_capa_publica') or item.get('capaAlternativa')
    result = {'id': item.get('id'), 'titulo': item.get('titulo_inferido_do_slug'), 'url': url, 'status': 'missing', 'localUrl': None, 'erro': None}
    if not isinstance(url, str) or not url.strip():
        return result

    try:
        request = Request(url, headers={
            'User-Agent': USER_AGENT,
            'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
            'Referer': 'https://www.baixelivros.com.br/',
        })
        with urlopen(request, timeout=timeout) as response:
            data = response.read()
            content_type = response.headers.get('content-type')
            if not data or (content_type and not content_type.lower().split(';')[0].startswith('image/')):
                result['status'] = 'invalid'
                result['erro'] = f'conteúdo não é imagem: {content_type or "desconhecido"}'
                return result
            filename = hashlib.sha256(url.encode('utf-8')).hexdigest()[:24] + extension(content_type, url)
            (output_dir / filename).write_bytes(data)
            result.update({'status': 'downloaded', 'localUrl': f'/assets/book-covers/{filename}', 'bytes': len(data), 'contentType': content_type})
            return result
    except HTTPError as error:
        result.update({'status': 'blocked', 'erro': f'HTTP {error.code}'})
    except (URLError, TimeoutError, OSError) as error:
        result.update({'status': 'error', 'erro': str(error.reason if isinstance(error, URLError) else error)})
    return result


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--input', required=True, type=Path)
    parser.add_argument('--output-dir', required=True, type=Path)
    parser.add_argument('--manifest', required=True, type=Path)
    parser.add_argument('--workers', type=int, default=12)
    parser.add_argument('--timeout', type=float, default=20)
    args = parser.parse_args()

    data = json.loads(args.input.read_text(encoding='utf-8'))
    records = data.get('registros', [])
    args.output_dir.mkdir(parents=True, exist_ok=True)
    results = []
    with ThreadPoolExecutor(max_workers=max(1, args.workers)) as executor:
        futures = [executor.submit(download, item, args.output_dir, args.timeout) for item in records]
        for future in as_completed(futures):
            results.append(future.result())

    results.sort(key=lambda item: item.get('titulo') or '')
    counts = {}
    for item in results:
        counts[item['status']] = counts.get(item['status'], 0) + 1
    payload = {
        'metadados': {
            'descricao': 'Manifesto de capas baixadas apenas quando o servidor respondeu com uma imagem.',
            'fonte': str(args.input),
            'observacao': 'URLs bloqueadas não foram contornadas; permanecem remotas no catálogo.',
        },
        'resumo': counts,
        'registros': results,
    }
    args.manifest.parent.mkdir(parents=True, exist_ok=True)
    args.manifest.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(counts, ensure_ascii=False, indent=2))
    print(f'Manifesto salvo em: {args.manifest}')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
