import { handleAccount } from '../server/platform/account.js';
import { handlePlatformCommunity } from '../server/platform/community.js';
import storefront from '../storefront.html';
import { handleCommerceRequest } from '../server/commerce-api.js';
import { createWorker } from './handler.mjs';

// Standalone deployment adapter. Original storefront and commerce code are unchanged.
export default createWorker({ storefront, handleCommerceRequest: async (request, env) => await handleAccount(request, env) || await handlePlatformCommunity(request, env) || handleCommerceRequest(request, env) });
