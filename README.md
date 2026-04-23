# AMG

Este es el repositorio para el proyecto AMG.

## Apps

- [Inmoup Scraper](./apps/inmoup_scraper/README.md): extrae avisos de casas en venta desde Inmoup y exporta JSON/CSV.
- [AMG Web](./apps/web/README.md): base de la app web V1 con Next.js para resultados, detalle y panel admin.

## Desarrollo local

- [Setup local en Ubuntu](./docs/local-setup-ubuntu.md): instalación de Node.js, npm, pnpm, Docker y pasos base para correr el proyecto localmente.
- [Arquitectura V1](./docs/app-v1-architecture.md): estructura del proyecto, pantallas iniciales y stack recomendado.
- [Roadmap](./docs/roadmap.md): próximos pasos técnicos y de producto.
- [Dev Log](./docs/dev-log.md): registro resumido de avances del proyecto.

## Scripts útiles

- `./scripts/run-scrape-sync.sh`: ejecuta scraper Python, aplica esquema e importa a PostgreSQL.
- `./scripts/dev-up.sh`: levanta Docker, sincroniza datos y arranca la web.
