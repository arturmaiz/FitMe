import type { Database } from './database.types';

type PublicTables = Database['public']['Tables'];

/** Row type of a public table, e.g. `TableRow<'goals'>`. */
export type TableRow<T extends keyof PublicTables> = PublicTables[T]['Row'];
