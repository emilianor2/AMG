# Dev Log

## 2026-04-22

- Se creó el repo base.
- Se implementó `apps/inmoup_scraper` en Python.
- Se validó la API pública de Inmoup para listados.
- Se documentó setup local en Ubuntu.
- Se creó `apps/web` con Next.js para la V1.
- Se agregó PostgreSQL con Docker Compose.
- Se conectó la web a la base de datos con lectura inicial real.
- Se automatizó el flujo con:
  - `scripts/run-scrape-sync.sh`
  - `scripts/dev-up.sh`
  - `scripts/reset-db.sh`
- Se agregó tracking de cambios de precio.
- Se agregaron filtros reales en `/resultados`.
- Se conectaron imágenes reales desde la base.
- Se corrigió la UX para distinguir avisos importados vs total reportado por Inmoup.
- Se agregó la tabla `scrape_runs` para guardar metadata de cada corrida.
- Se simplificó la portada y se integró el logo de AMG.
- Se agregó limpieza rápida de `.next` para evitar errores de chunks viejos en desarrollo.

## Próximo registro esperado

- Mejoras visuales en detalle y portada
- Más datos reales por propiedad
- Posible modo de scraping de ficha completa
