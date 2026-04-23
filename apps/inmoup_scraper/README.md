# Inmoup Scraper

App simple en Python para extraer avisos de `https://inmoup.com.ar/casas-en-venta`.

Guía de entorno local Ubuntu: [docs/local-setup-ubuntu.md](/home/appserver/AMG/docs/local-setup-ubuntu.md:1)

## Requisitos

- `python3` 3.10 o superior

No usa dependencias externas.

## Uso rápido

```bash
python3 apps/inmoup_scraper/main.py
```

Eso genera:

- `outputs/inmoup_scraper/casas_venta_mendoza.json`
- `outputs/inmoup_scraper/casas_venta_mendoza.csv`

Por defecto:

- busca `casas en venta`
- filtra `province-id 21` (`Mendoza`)
- aplica `q=mendoza`
- recorre todas las páginas hasta completar el total reportado por Inmoup

## Opciones útiles

```bash
python3 apps/inmoup_scraper/main.py --max-pages 3 --max-items 60
python3 apps/inmoup_scraper/main.py --province-id 0 --output-stem casas_venta_todas
python3 apps/inmoup_scraper/main.py --province-id 21 --query mendoza --output-stem casas_mendoza
python3 apps/inmoup_scraper/main.py --province-id 21 --query \"\" --output-stem casas_mendoza_sin_texto
```

## Notas

- La app consulta la API pública que usa el frontend de Inmoup.
- Hoy `Mendoza` corresponde al `province-id 21`.
- El scraping está orientado a `casas en venta` y deja los datos listos para análisis posterior.
- Si ves que el portal muestra miles de resultados y el scraper pocos, normalmente era porque se estaba trayendo solo una página o porque no se estaba replicando el `q` de la búsqueda web.
- Para preparar el entorno local con Node, npm, pnpm y Docker, usa la guía en `docs/local-setup-ubuntu.md`.
