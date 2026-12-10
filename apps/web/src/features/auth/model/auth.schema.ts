import { z } from 'zod';

export const credentialsSchema = z.object({
  email: z.email(),
  password: z.string().min(10).max(72),
});

export type Credentials = z.output<typeof credentialsSchema>;
