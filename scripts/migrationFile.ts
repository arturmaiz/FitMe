import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const MIGRATIONS = new URL('../supabase/migrations/', import.meta.url);

const toStamp = (date: Date): string => date.toISOString().replace(/[-:T]/g, '').slice(0, 14);

const fromStamp = (stamp: string): Date =>
  new Date(
    `${stamp.slice(0, 4)}-${stamp.slice(4, 6)}-${stamp.slice(6, 8)}T${stamp.slice(8, 10)}:${stamp.slice(10, 12)}:${stamp.slice(12, 14)}Z`,
  );

/** Now, or one second after the newest migration, so a generated upsert always runs last. */
const nextStamp = (): string => {
  const latest = readdirSync(MIGRATIONS)
    .map((name) => name.slice(0, 14))
    .filter((prefix) => /^\d{14}$/.test(prefix))
    .sort()
    .at(-1);
  const now = new Date();
  if (!latest) return toStamp(now);
  const afterLatest = new Date(fromStamp(latest).getTime() + 1000);
  return toStamp(afterLatest > now ? afterLatest : now);
};

/** The path of a new migration named `<next stamp>_<name>.sql`. */
export const nextMigrationPath = (name: string): string =>
  fileURLToPath(new URL(`${nextStamp()}_${name}.sql`, MIGRATIONS));

/** A SQL string literal, or null. */
export const sqlText = (value: string | null): string =>
  value === null ? 'null' : `'${value.replaceAll("'", "''")}'`;

/** A SQL number literal, or null. */
export const sqlNumber = (value: number | null): string =>
  value === null ? 'null' : String(value);
