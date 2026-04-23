# AMG Web

Base de la app web V1 para explorar propiedades scrapeadas.

## Stack

- `Next.js`
- `TypeScript`
- `Tailwind CSS`
- `pnpm`

## Correr localmente

Desde la raíz del repo, primero levanta PostgreSQL:

```bash
docker compose up -d
```

Luego instala dependencias de la web:

```bash
cd apps/web
pnpm install
```

Aplica el esquema de base:

```bash
pnpm exec node scripts/setup-db.mjs
```

Si ya ejecutaste el scraper Python, importa el JSON a Postgres:

```bash
pnpm exec node scripts/import-scrape.mjs
```

## Automatización local

Si quieres correr scraping + importación de una sola vez:

```bash
cd /home/appserver/AMG
./scripts/run-scrape-sync.sh
```

Si quieres levantar base, sincronizar datos y arrancar la web en un solo comando:

```bash
cd /home/appserver/AMG
./scripts/dev-up.sh
```

Si quieres reiniciar la base y arrancar limpio:

```bash
cd /home/appserver/AMG
./scripts/reset-db.sh
```

Y arranca desarrollo:

```bash
pnpm dev
```

Si alguna vez ves errores raros tipo `Cannot find module './891.js'` dentro de `.next/server`,
limpia el cache local de Next y vuelve a levantar:

```bash
pnpm run clean
pnpm dev
```

O directamente:

```bash
pnpm run dev:clean
```

La app va a quedar disponible en:

- `http://localhost:3000`

## Build de validación

```bash
cd apps/web
pnpm build
```

## Variables de entorno

Copia el ejemplo si necesitas cambiar la conexión:

```bash
cp .env.example .env.local
```

Por defecto la app usa:

```bash
postgres://amg:amg@localhost:5432/amg
```

## Cambios de precio

El importador compara el precio nuevo con el último guardado.

- Si baja, guarda `price_change_type = down`
- Si sube, guarda `price_change_type = up`
- También inserta un registro en `property_price_history`

Eso ya se refleja en:

- `/resultados`
- `/propiedad/[id]`

## Totales importados vs totales del portal

La web distingue entre:

- avisos importados en tu base local
- total reportado por Inmoup para la búsqueda base del scraper

Ese total del portal se guarda por corrida en la tabla `scrape_runs`, así evitamos confundir
lo que ya está cargado localmente con el universo completo que reporta el sitio original.

## Preparado para nube

Cuando subamos esto a un server, la idea es usar `run-scrape-sync.sh` como tarea programada.

Ejemplo de cron cada 6 horas:

```bash
0 */6 * * * cd /ruta/a/AMG && ./scripts/run-scrape-sync.sh >> /var/log/amg-scrape.log 2>&1
```

## Pantallas incluidas en esta base

- `/`
- `/resultados`
- `/propiedad/[id]`
- `/admin`

## Próximo paso

Conectar esta base visual con:

- PostgreSQL
- el scraper de `apps/inmoup_scraper`
- endpoints internos para resultados reales
