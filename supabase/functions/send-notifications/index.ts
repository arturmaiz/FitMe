import { createHandler } from '../_shared/http/createHandler.ts';
import { handler } from './handler.ts';

Deno.serve(createHandler('send_notifications', handler));
