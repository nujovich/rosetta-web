// lib/rosetta-db.ts
// Capa de acceso a datos del explorador. Consulta —en tiempo de BUILD— la base
// que llena la etapa `load` de nujovich/rosetta (Postgres puro, ver su
// docker-compose.yml). El sitio sigue siendo estático: estos números se
// congelan en el HTML generado.
//
// Degradación con gracia (clave): si no hay DATABASE_URL, o la base no responde,
// o todavía no se corrieron las migraciones, `loadSnapshot()` devuelve null y
// las páginas caen al contenido estático de siempre. Así el build NUNCA se rompe
// por falta de base (deploy sin DB, CI, primer clon).

import pg from 'pg';

export interface FuenteStats {
  id: string;
  nombre: string;
  tipo: string;
  metodo: string;
  casos: number; // filas en caso_reportado (0 si es fuente de referencia)
  series: number; // filas en serie_agregada (0 si es fuente per-case)
}

export interface IdentidadStats {
  identidad: string;
  n: number;
}

export interface DbSnapshot {
  fuentes: FuenteStats[];
  porIdentidad: IdentidadStats[];
  totalFuentes: number;
  totalCasos: number;
  totalSeries: number;
  generadoEn: string; // ISO; cuándo se tomó la foto (build time)
}

// Índice rápido por id de fuente, para que las páginas mezclen datos reales con
// las descripciones curadas sin recorrer el array.
export function indexarPorId(snap: DbSnapshot): Map<string, FuenteStats> {
  return new Map(snap.fuentes.map((f) => [f.id, f]));
}

let cache: DbSnapshot | null | undefined;

// Lee una foto agregada de la base. Memoizada por proceso: en un build con
// varias páginas se consulta una sola vez. Nunca lanza: ante cualquier problema
// devuelve null (el sitio usa el fallback estático).
export async function loadSnapshot(): Promise<DbSnapshot | null> {
  if (cache !== undefined) return cache;
  cache = await querySnapshot();
  return cache;
}

async function querySnapshot(): Promise<DbSnapshot | null> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return null;

  const pool = new pg.Pool({ connectionString, max: 2, connectionTimeoutMillis: 4000 });
  try {
    const fuentes = await pool.query<FuenteStats>(
      `SELECT
         f.id,
         f.nombre,
         f.tipo::text   AS tipo,
         f.metodo::text AS metodo,
         (SELECT count(*)::int FROM caso_reportado cr WHERE cr.fuente_id = f.id) AS casos,
         (SELECT count(*)::int FROM serie_agregada sa WHERE sa.fuente_id = f.id) AS series
       FROM fuente f
       ORDER BY f.id`,
    );

    const identidad = await pool.query<IdentidadStats>(
      `SELECT identidad::text AS identidad, count(*)::int AS n
       FROM victima
       GROUP BY identidad
       ORDER BY n DESC`,
    );

    const totalCasos = fuentes.rows.reduce((a, f) => a + f.casos, 0);
    const totalSeries = fuentes.rows.reduce((a, f) => a + f.series, 0);

    return {
      fuentes: fuentes.rows,
      porIdentidad: identidad.rows,
      totalFuentes: fuentes.rows.length,
      totalCasos,
      totalSeries,
      generadoEn: new Date().toISOString(),
    };
  } catch (e) {
    // No romper el build: registrar y caer al contenido estático.
    console.warn(
      `[rosetta-web] sin datos de la base (uso contenido estático): ${(e as Error).message}`,
    );
    return null;
  } finally {
    await pool.end();
  }
}
