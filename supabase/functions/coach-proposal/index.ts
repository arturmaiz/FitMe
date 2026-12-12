import { createHandler } from '../_shared/http/createHandler.ts';
import { handler } from './handler.ts';

Deno.serve(createHandler('coach_proposal', handler));
