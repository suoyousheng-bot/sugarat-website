const encoder = new TextEncoder();
const now = () => Math.floor(Date.now()/1000);
const str = (v) => typeof v === 'string' ? v : '';
const hex = (v) => [...new Uint8Array(v)].map(x=>x.toString(16).padStart(2,'0')).join('');

const json = (body, status=200, extra={}) => new Response(JSON.stringify(body), {status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store, private','Vary':'Cookie','X-Content-Type-Options':'nosniff',...extra}});
class ApiError extends Error { constructor(status,code,message,retryAfter){ super(message);this.status=status;this.code=code;this.retryAfter=retryAfter;} }
const fail = (status,code,message,retryAfter) => {throw new ApiError(status,code,message,retryAfter);};
const prepare = (db,sql,args=[]) => db.prepare(sql).bind(...args);
const first = (db,sql,args=[]) => prepare(db,sql,args).first();
const run = (db,sql,args=[]) => prepare(db,sql,args).run();
const rows = async (db,sql,args=[]) => (await prepare(db,sql,args).all()).results || [];
async function mac(secret,value) {
  const key = await crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return hex(await crypto.subtle.sign('HMAC',key,encoder.encode(value)));
}

async function readBody(request,limit=32768) {
  if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type')||''))fail(415,'json_required','Send this request as JSON.');
  const raw=await readText(request,limit);
  try {const body=JSON.parse(raw);if(!body||typeof body!=='object'||Array.isArray(body))throw new Error();return body;}catch{fail(400,'invalid_json','This request could not be read.');}
}
async function readText(request,limit) {
  if(Number(request.headers.get('content-length'))>limit)fail(413,'request_too_large','This request is too large.');
  if(!request.body)return '';
  const reader=request.body.getReader();let bytes=0;const chunks=[];
  while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>limit){await reader.cancel();fail(413,'request_too_large','This request is too large.');}chunks.push(value);}
  const data=new Uint8Array(bytes);let offset=0;for(const chunk of chunks){data.set(chunk,offset);offset+=chunk.byteLength;}
  return new TextDecoder('utf-8',{fatal:true}).decode(data);
}

async function throttle(env,key,limit,seconds) {
  const timestamp=now(), bucket=Math.floor(timestamp/seconds), hashed=await mac(env.AUTH_SECRET,`limit:${key}:${bucket}`);
  const count=await first(env.DB,'INSERT INTO bineu_rate_limits (key,count,expires_at) VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count',[hashed,(bucket+1)*seconds]);
  if(!count||count.count>limit)fail(429,'rate_limited','Please wait before trying again.',Math.max(1,(bucket+1)*seconds-timestamp));
}

function formText(value, limit, required = false) {
  const text = str(value).trim();
  if ((required && !text) || text.length > limit || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(text)) {
    fail(400, 'invalid_field', 'Please check the fields and try again.');
  }
  return text;
}
function requireSameOrigin(request) {
  if (request.headers.get('origin') !== new URL(request.url).origin || request.headers.get('sec-fetch-site') === 'cross-site') {
    fail(403, 'origin_rejected', 'Open the form on Sugar At and try again.');
  }
}
async function publicWriteLimit(request, env, scope, cap) {
  const rateEnv = { DB: env.DB, AUTH_SECRET: env.AUTH_SECRET || new URL(request.url).origin };
  const ip = request.headers.get('cf-connecting-ip');
  if (ip) await throttle(rateEnv, scope + ':ip:' + ip, cap, 3600);
  await throttle(rateEnv, scope + ':all', 1000, 3600);
  await run(env.DB, 'DELETE FROM bineu_rate_limits WHERE key IN (SELECT key FROM bineu_rate_limits WHERE expires_at<? LIMIT 30)', [now()]);
}

export { encoder, now, str, hex, json, ApiError, fail, prepare, first, run, rows, mac, readBody, readText, throttle, formText, requireSameOrigin, publicWriteLimit };
