# Rosetta Web

Explorador web del estándar **Rosetta**: visualización de datos de femicidios
normalizados de Argentina. Construido con **Astro 7.0**.

Consume la librería [`nujovich/rosetta`](https://github.com/nujovich/rosetta)
como dependencia para la capa de datos. Sincronizado con Rosetta **v0.2.0**:
cuatro fuentes per-case (RNFJA, RNFJA·Sentencias, AQSNV, Lucía Pérez) y una
fuente de referencia agregada (SNIC).

## Stack

- **Astro 7.0** — static site generation
- **TypeScript** — strict mode
- **nujovich/rosetta** — estándar + harmonizador (capa de datos)

## Desarrollo

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # genera static/ en dist/
npm run typecheck  # astro check
```

## Datos: conexión a la base en build time

El sitio es **estático**, pero los números (casos por fuente, puntos de serie)
se leen de la base Rosetta **en tiempo de build** y quedan congelados en el HTML.
La capa de acceso vive en `src/lib/rosetta-db.ts` y sólo necesita un
`DATABASE_URL` de Postgres estándar — la misma base que llena la etapa `load` de
[`nujovich/rosetta`](https://github.com/nujovich/rosetta) (ver su
`docker-compose.yml`).

```bash
# levantá y cargá la base en el repo de rosetta (docker compose up + db:migrate + db:load),
# después construí el sitio apuntando a esa base:
DATABASE_URL=postgres://rosetta:rosetta@localhost:5432/rosetta npm run build
```

**Degradación con gracia:** si no hay `DATABASE_URL`, o la base no responde, o
todavía no se migró, el build NO se rompe: las páginas caen al contenido estático
(las tarjetas muestran su ficha y el número de tests golden en vez del conteo
real). Así el deploy funciona con o sin base. Copiá `.env.example` a `.env` para
desarrollo local.

## Licencia

Código MIT, datos CC BY 4.0 / ODbL.