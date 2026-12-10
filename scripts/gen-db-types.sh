#!/usr/bin/env bash
# Regenerates apps/web/src/shared/types/database.types.ts from the linked Supabase project.
# Needs the Supabase CLI logged in (`npx supabase login`) and SUPABASE_PROJECT_REF set.
set -euo pipefail
: "${SUPABASE_PROJECT_REF:?Set SUPABASE_PROJECT_REF (Project Settings → General → Project ID)}"
npx supabase gen types typescript --project-id "$SUPABASE_PROJECT_REF" --schema public \
  > apps/web/src/shared/types/database.types.ts
echo "Wrote apps/web/src/shared/types/database.types.ts"
