import { createVercelHandler } from '../deploy/vercel-handler.mjs';

export default { fetch: createVercelHandler(process.env) };
