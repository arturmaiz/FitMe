import type { BodyMetricInput } from '@hayde/domain';

import { unwrap } from '@shared/api/apiError';
import { supabase } from '@shared/api/supabaseClient';
import type { TableRow } from '@shared/types/db';

export type BodyMetric = TableRow<'body_metrics'>;

export const fetchBodyMetrics = async (): Promise<BodyMetric[]> =>
  unwrap(
    await supabase
      .from('body_metrics')
      .select('*')
      .order('measured_on', { ascending: false })
      .limit(365),
  );

export const createBodyMetric = async (input: BodyMetricInput): Promise<BodyMetric> =>
  unwrap(await supabase.from('body_metrics').insert(input).select('*').single());

export const updateBodyMetric = async ({
  id,
  input,
}: {
  id: string;
  input: BodyMetricInput;
}): Promise<BodyMetric> =>
  unwrap(await supabase.from('body_metrics').update(input).eq('id', id).select('*').single());

export const deleteBodyMetric = async (id: string): Promise<void> => {
  unwrap(await supabase.from('body_metrics').delete().eq('id', id));
};
