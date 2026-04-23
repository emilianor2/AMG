# AMG V1

## Objetivo

Construir una primera versión web para explorar avisos de casas en venta en Mendoza a partir de datos scrapeados.

## Stack recomendado

- `Next.js`
- `TypeScript`
- `Tailwind CSS`
- `PostgreSQL`
- `Docker Compose` para entorno local
- `pnpm`

## Estructura inicial

```text
AMG/
  apps/
    inmoup_scraper/
    web/
  docs/
  infra/
    docker/
      docker-compose.yml
  outputs/
```

## Pantallas V1

### 1. Home

- Hero con propuesta de valor
- Búsqueda principal
- Zonas destacadas
- Ejemplos de avisos

### 2. Resultados

- Listado de propiedades
- Filtros por zona, precio, dormitorios, baños y apto crédito
- Orden y vista limpia de cards

### 3. Detalle

- Galería
- Descripción
- Datos de la propiedad
- Inmobiliaria
- Ubicación

### 4. Admin

- Ejecutar scraping
- Ver métricas básicas
- Estado general del sistema

## Flujo técnico V1

1. El scraper obtiene listados desde Inmoup.
2. Los datos se guardan en PostgreSQL.
3. La app web consume esos datos desde su propia API.
4. El panel admin dispara tareas manuales mientras la automatización madura.

## Qué viene después

- Integrar base de datos real
- Conectar el scraper al backend
- Agregar detalle enriquecido con navegador automatizado
- Historial de precios
- Alertas y favoritos
