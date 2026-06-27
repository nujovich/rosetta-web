# Rosetta Web

Explorador web del estándar **Rosetta**: visualización de datos de femicidios
normalizados de Argentina. Construido con **Astro 7.0**.

Consume la librería [`nujovich/rosetta`](https://github.com/nujovich/rosetta)
como dependencia para la capa de datos.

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

## Licencia

Código MIT, datos CC BY 4.0 / ODbL.