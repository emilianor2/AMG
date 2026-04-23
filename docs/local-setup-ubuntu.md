# Setup Local en Ubuntu

Esta guía deja el entorno local listo para trabajar en AMG usando Ubuntu.

## Estado actual

En esta máquina ya quedó instalado:

- `node` en versión `24.14.1` / `24.15.0`
- `npm` en versión `11.11.0`

Validación rápida:

```bash
node -v
/usr/bin/npm -v
```

Si `node` responde pero `npm` no aparece, prueba:

```bash
hash -r
npm -v
```

Si sigue igual, cierra y vuelve a abrir la terminal.

Nota: en esta sesión hubo un pegado raro del shell (`^[[200~npm ...`), así que parte del error vino por eso y no por una instalación rota.

## 1. Instalar Node.js LTS

Si necesitas repetir la instalación en otra máquina Ubuntu:

```bash
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt-get install -y nodejs
node -v
/usr/bin/npm -v
```

## 2. Instalar pnpm

Hay dos maneras.

### Opción recomendada: con npm

```bash
sudo npm install -g pnpm
pnpm -v
```

### Opción alternativa: con corepack

`corepack` ya viene con Node, pero para crear el binario global suele requerir permisos:

```bash
sudo corepack enable
corepack prepare pnpm@latest --activate
pnpm -v
```

## 3. Docker

Docker ya está instalado en esta máquina. Verifica:

```bash
docker --version
docker compose version
```

## 4. PostgreSQL local con Docker

Para desarrollo local conviene usar Docker en lugar de instalar Postgres nativo.

Ejemplo mínimo:

```yaml
services:
  db:
    image: postgres:17
    environment:
      POSTGRES_USER: amg
      POSTGRES_PASSWORD: amg
      POSTGRES_DB: amg
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

Luego:

```bash
docker compose up -d
```

Si tu shell todavía no tomó el grupo `docker`, usa temporalmente:

```bash
sudo docker compose up -d
```

## 5. Playwright

Lo vamos a necesitar cuando pasemos del scraping por API al scraping visual de fichas.

Instalación típica dentro del proyecto:

```bash
pnpm add -D playwright
pnpm exec playwright install
```

En Ubuntu, a veces también hace falta instalar dependencias del sistema:

```bash
pnpm exec playwright install-deps
```

## 6. Scraper actual en Python

Mientras armamos la web, el scraper actual se puede ejecutar así:

```bash
python3 apps/inmoup_scraper/main.py
```

Salida esperada:

- `outputs/inmoup_scraper/casas_venta_mendoza.json`
- `outputs/inmoup_scraper/casas_venta_mendoza.csv`

## 7. Checklist rápido

Antes de arrancar la app web, conviene tener esto funcionando:

```bash
node -v
/usr/bin/npm -v
pnpm -v
docker --version
docker compose version
python3 --version
```

## 8. Próximo paso del proyecto

La siguiente etapa es crear:

- `apps/web` con Next.js
- base de datos en Docker
- panel admin básico
- integración del scraper con la app

## 9. Comandos actuales del proyecto

### Levantar Postgres

```bash
docker compose -f infra/docker/docker-compose.yml up -d
```

### Resetear la base

```bash
cd /home/appserver/AMG
./scripts/reset-db.sh
```

### Correr la web

```bash
cd apps/web
pnpm install
pnpm exec node scripts/setup-db.mjs
pnpm exec node scripts/import-scrape.mjs
pnpm dev
```

### Verificar build de la web

```bash
cd apps/web
pnpm build
```

### Ejecutar el scraper actual

```bash
cd /home/appserver/AMG
python3 apps/inmoup_scraper/main.py
```

### Automatizar scraper + importación

```bash
cd /home/appserver/AMG
./scripts/run-scrape-sync.sh
```

### Levantar todo para desarrollo

```bash
cd /home/appserver/AMG
./scripts/dev-up.sh
```
