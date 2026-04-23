#!/usr/bin/env python3
"""CLI scraper for Inmoup house listings."""

from __future__ import annotations

import argparse
import csv
import json
import math
import re
import socket
import sys
import time
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


BASE_URL = "https://inmoup.com.ar/api/2.0"
DEFAULT_HEADERS = {
    "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/135.0.0.0 Safari/537.36",
    "Origin": "https://inmoup.com.ar",
    "Referer": "https://inmoup.com.ar/casas-en-venta",
    "Accept": "application/json",
}
DEFAULT_GROUP_ID = 1
DEFAULT_CONDITION_ID = 1
DEFAULT_PROVINCE_ID = 21
DEFAULT_LIMIT = 24
DEFAULT_TIMEOUT = 30
DEFAULT_RETRIES = 3


@dataclass
class SearchConfig:
    province_id: int | None
    query: str | None
    page_size: int
    max_pages: int | None
    max_items: int | None
    output_dir: Path
    output_stem: str


def _request_json(path: str, *, method: str = "GET", payload: dict[str, Any] | None = None,
                  cookie_hash: str | None = None) -> dict[str, Any]:
    url = f"{BASE_URL}{path}"
    headers = dict(DEFAULT_HEADERS)
    data = None

    if cookie_hash:
        headers["Cookie"] = f"inmoup_user_hash={cookie_hash}; device_view=full"

    if payload is not None:
        data = json.dumps(payload).encode("utf-8")
        headers["Content-Type"] = "application/json"

    request = Request(url, data=data, headers=headers, method=method)

    for attempt in range(1, DEFAULT_RETRIES + 1):
        try:
            with urlopen(request, timeout=DEFAULT_TIMEOUT) as response:
                return json.loads(response.read().decode("utf-8"))
        except HTTPError as exc:
            body = exc.read().decode("utf-8", errors="ignore")
            raise RuntimeError(f"HTTP {exc.code} for {url}: {body[:400]}") from exc
        except (URLError, TimeoutError, socket.timeout) as exc:
            if attempt >= DEFAULT_RETRIES:
                raise RuntimeError(f"Network error for {url}: {exc}") from exc
            time.sleep(attempt)


def get_cookie_hash() -> str:
    response = _request_json("/cookies/generar-hash")
    cookie_hash = response.get("data")
    if not cookie_hash:
        raise RuntimeError("No se pudo obtener la cookie técnica de Inmoup.")
    return str(cookie_hash)


def clean_html(text: str | None) -> str:
    if not text:
        return ""
    text = re.sub(r"<br\s*/?>", "\n", text, flags=re.IGNORECASE)
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"\s+\n", "\n", text)
    text = re.sub(r"\n\s+", "\n", text)
    text = re.sub(r"[ \t]+", " ", text)
    return text.strip()


def normalize_number(value: str | int | float | None) -> float | int | None:
    if value in (None, "", "---"):
        return None
    if isinstance(value, (int, float)):
        return value

    raw = str(value).strip().lower().replace("m²", "").replace("m2", "")
    raw = raw.replace("años", "").replace("año", "").replace("a estrenar", "").strip()
    if "." in raw and "," in raw:
        raw = raw.replace(".", "").replace(",", ".")
    elif "," in raw:
        raw = raw.replace(",", ".")
    elif "." in raw:
        left, right = raw.rsplit(".", 1)
        if right.isdigit() and len(right) == 3 and left.replace("-", "").isdigit():
            raw = raw.replace(".", "")
    match = re.search(r"-?\d+(?:\.\d+)?", raw)
    if not match:
        return None
    number = float(match.group(0))
    return int(number) if number.is_integer() else number


def services_to_map(services: list[dict[str, Any]] | None) -> dict[str, Any]:
    normalized: dict[str, Any] = {}
    for service in services or []:
        key = service.get("filtro") or service.get("slug") or service.get("desc")
        if not key:
            continue
        normalized[str(key)] = service.get("val")
    return normalized


def normalize_property(item: dict[str, Any]) -> dict[str, Any]:
    services = services_to_map(item.get("servicios"))
    price_usd = item.get("prp_pre_dol")
    price_ars = item.get("prp_pre")

    if price_usd not in (None, 0, "0"):
        price = price_usd
        currency = "USD"
    else:
        price = price_ars
        currency = "ARS"

    images = []
    for photo in item.get("fotos") or []:
        urls = photo.get("url_fotos_api") or {}
        image_url = urls.get("externa") or urls.get("wm1024x576") or urls.get("original1024x576")
        if image_url:
            images.append(image_url)

    description = clean_html(item.get("prp_desc"))
    latitude = normalize_number(item.get("prp_lat"))
    longitude = normalize_number(item.get("prp_lng"))

    return {
        "property_id": item.get("propiedad_id"),
        "listing_id": item.get("id"),
        "title": item.get("prp_dom"),
        "group": item.get("grupo_tip_desc"),
        "type": item.get("tip_desc"),
        "operation": item.get("con_desc"),
        "location": f"{item.get('loc_desc')}, {item.get('pro_desc')}",
        "locality": item.get("loc_desc"),
        "province": item.get("pro_desc"),
        "agency": item.get("nombre"),
        "agency_slug": item.get("slug_inmobiliaria"),
        "price": price,
        "currency": currency,
        "price_display": f"{currency} {price}" if price not in (None, "") else None,
        "bedrooms": normalize_number(services.get("habitaciones")),
        "bathrooms": normalize_number(services.get("banos")),
        "garage": services.get("cochera"),
        "covered_m2": normalize_number(services.get("sup_cubierta")),
        "total_m2": normalize_number(services.get("sup_total")),
        "antiquity": services.get("antiguedad"),
        "mortgage_ready": services.get("hipotecario"),
        "condition_state": services.get("estado_conservacion"),
        "description": description,
        "latitude": latitude,
        "longitude": longitude,
        "published_at": item.get("prp_alta"),
        "updated_at": item.get("prp_mod"),
        "detail_url": item.get("url_ficha_inmoup"),
        "thumbnail": images[0] if images else None,
        "images": images,
        "raw_services": services,
    }


def search_page(
    cookie_hash: str,
    *,
    page: int,
    page_size: int,
    province_id: int | None,
    query: str | None,
) -> dict[str, Any]:
    filtros: dict[str, Any] = {
        "grupo": DEFAULT_GROUP_ID,
        "condiciones": DEFAULT_CONDITION_ID,
        "limit": page_size,
        "page": page,
    }
    if province_id is not None:
        filtros["provincias"] = [province_id]
    if query:
        filtros["q"] = query

    payload = {"filtros": filtros}
    return _request_json("/inmuebles/buscar", method="POST", payload=payload, cookie_hash=cookie_hash)


def scrape_properties(config: SearchConfig) -> tuple[list[dict[str, Any]], dict[str, Any]]:
    cookie_hash = get_cookie_hash()
    items: list[dict[str, Any]] = []
    last_meta: dict[str, Any] = {}
    page = 1

    while True:
        response = search_page(
            cookie_hash,
            page=page,
            page_size=config.page_size,
            province_id=config.province_id,
            query=config.query,
        )
        data = response.get("data", {})
        pager = data.get("pager", [])
        total = int(data.get("total") or 0)
        last_meta = {
            "title": data.get("title"),
            "description": data.get("description"),
            "total": total,
            "page": data.get("page"),
            "page_size": data.get("limit"),
            "query": config.query,
            "province_id": config.province_id,
        }

        if not pager:
            break

        for item in pager:
            items.append(normalize_property(item))
            if config.max_items and len(items) >= config.max_items:
                return items[: config.max_items], last_meta

        total_pages = max(1, math.ceil(total / config.page_size)) if total else page
        print(
            f"Página {page}/{total_pages} procesada. "
            f"Acumulados: {len(items)} de {total or '?'} reportados."
        )
        if config.max_pages and page >= config.max_pages:
            break
        if page >= total_pages:
            break
        page += 1

    return items, last_meta


def write_json(output_path: Path, properties: list[dict[str, Any]], metadata: dict[str, Any]) -> None:
    payload = {
        "scraped_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "source": "https://inmoup.com.ar/casas-en-venta",
        "metadata": metadata,
        "count": len(properties),
        "properties": properties,
    }
    output_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")


def write_csv(output_path: Path, properties: list[dict[str, Any]]) -> None:
    fieldnames = [
        "property_id",
        "listing_id",
        "title",
        "group",
        "type",
        "operation",
        "location",
        "locality",
        "province",
        "agency",
        "agency_slug",
        "price",
        "currency",
        "price_display",
        "bedrooms",
        "bathrooms",
        "garage",
        "covered_m2",
        "total_m2",
        "antiquity",
        "mortgage_ready",
        "condition_state",
        "published_at",
        "updated_at",
        "latitude",
        "longitude",
        "detail_url",
        "thumbnail",
        "description",
    ]

    with output_path.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fieldnames)
        writer.writeheader()
        for item in properties:
            row = {key: item.get(key) for key in fieldnames}
            writer.writerow(row)


def parse_args(argv: list[str]) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Extrae avisos de casas en venta desde Inmoup y exporta JSON/CSV."
    )
    parser.add_argument(
        "--province-id",
        type=int,
        default=DEFAULT_PROVINCE_ID,
        help="ID de provincia en Inmoup. Por defecto 21 (Mendoza). Usá 0 para no filtrar por provincia.",
    )
    parser.add_argument(
        "--query",
        default="mendoza",
        help="Texto de búsqueda libre que usa el portal. Por defecto 'mendoza'. Usá '' para omitirlo.",
    )
    parser.add_argument(
        "--page-size",
        type=int,
        default=DEFAULT_LIMIT,
        help="Cantidad de avisos por página. Por defecto 24.",
    )
    parser.add_argument(
        "--max-pages",
        type=int,
        default=None,
        help="Cantidad máxima de páginas a recorrer. Por defecto recorre todas.",
    )
    parser.add_argument(
        "--max-items",
        type=int,
        default=None,
        help="Cantidad máxima de avisos a guardar.",
    )
    parser.add_argument(
        "--output-dir",
        default="outputs/inmoup_scraper",
        help="Directorio de salida para JSON y CSV.",
    )
    parser.add_argument(
        "--output-stem",
        default="casas_venta_mendoza",
        help="Nombre base de los archivos de salida.",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv or sys.argv[1:])
    province_id = None if args.province_id == 0 else args.province_id
    query = args.query.strip() or None
    config = SearchConfig(
        province_id=province_id,
        query=query,
        page_size=args.page_size,
        max_pages=args.max_pages,
        max_items=args.max_items,
        output_dir=Path(args.output_dir),
        output_stem=args.output_stem,
    )

    config.output_dir.mkdir(parents=True, exist_ok=True)
    properties, metadata = scrape_properties(config)

    json_path = config.output_dir / f"{config.output_stem}.json"
    csv_path = config.output_dir / f"{config.output_stem}.csv"
    write_json(json_path, properties, metadata)
    write_csv(csv_path, properties)

    print(f"Avisos guardados: {len(properties)}")
    print(f"JSON: {json_path}")
    print(f"CSV: {csv_path}")
    if metadata.get("title"):
        print(f"Búsqueda: {metadata['title']}")
    if metadata.get("query"):
        print(f"Query aplicada: {metadata['query']}")
    if metadata.get("total") is not None:
        print(f"Total reportado por Inmoup: {metadata['total']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
