import { preorderDetails } from './preorder.js';
import { encoder, now, str, hex, json, ApiError, fail, prepare, first, run, rows, mac, readBody, readText, throttle, formText, requireSameOrigin, publicWriteLimit } from './public-http.js';
import { listProjects, publishProject, removeProject } from './community-projects.js';
import { readCatalog, safeCatalog, quoteItems, payable } from './catalog.js';
import { brandName, brandedSender } from './branding.js';
import { handleShopifyRequest } from './shopify.js';
import { calculate, colors, terms } from '../public/custom-studio/pricing.mjs';

const COOKIE = '__Host-bineu_session';
const SESSION_SECONDS = 7 * 24 * 60 * 60;
const OTP_SECONDS = 600;
const random = (length=32) => hex(crypto.getRandomValues(new Uint8Array(length)));
function origin(env) { try {const url=new URL(env.APP_ORIGIN);return url.protocol==='https:' && url.pathname==='/' && !url.search && !url.hash && !url.username && !url.password ? url.origin : null;} catch {return null;} }
function arrayEnv(value,pattern) {try {const result=JSON.parse(value||'[]');return Array.isArray(result)&&result.length>0&&result.length<=50&&result.every(x=>typeof x==='string'&&pattern.test(x))?[...new Set(result)]:[];}catch{return [];}}
function config(env) {
  const catalog=readCatalog(env), countries=arrayEnv(env.SHIPPING_COUNTRIES_JSON,/^[A-Z]{2}$/), rates=arrayEnv(env.STRIPE_SHIPPING_RATE_IDS_JSON,/^shr_[A-Za-z0-9]+$/);
  const authReady=!!(env.DB&&str(env.AUTH_SECRET).length>=32&&origin(env));
  const emailAvailable=!!(authReady&&env.RESEND_API_KEY&&env.EMAIL_FROM);
  const paymentsAvailable=!!(env.STRIPE_SECRET_KEY&&env.STRIPE_WEBHOOK_SECRET);
  const checkoutAvailable=!!(emailAvailable&&paymentsAvailable&&env.CHECKOUT_ENABLED==='true'&&catalog.some(entry=>payable(entry,catalog))&&countries.length&&rates.length&&rates.length<=5&&env.STRIPE_AUTOMATIC_TAX==='true');
  return {authReady,emailAvailable,paymentsAvailable,checkoutAvailable,catalog,countries,rates};
}
function requireDB(env) {if(!env.DB || str(env.AUTH_SECRET).length<32 || !origin(env))fail(503,'service_unavailable','Accounts are being prepared. Please try again later.');}
function normalizeEmail(value) {
  const email=str(value).trim().toLowerCase();
  if(email.length>254 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) || /[\r\n\u0000-\u001f]/.test(email))fail(400,'invalid_email','Enter a valid email address.');
  return email;
}
function requireOrigin(request,env) {
  const expected=origin(env);
  if(!expected || request.headers.get('origin')!==expected || request.headers.get('sec-fetch-site')==='cross-site')fail(403,'origin_rejected','Please return to sugarAT and try again.');
}
async function cleanExpired(env) {
  const timestamp=now();
  await env.DB.batch([
    prepare(env.DB,'DELETE FROM bineu_rate_limits WHERE key IN (SELECT key FROM bineu_rate_limits WHERE expires_at<? LIMIT 100)',[timestamp]),
    prepare(env.DB,'DELETE FROM bineu_auth_challenges WHERE email_key IN (SELECT email_key FROM bineu_auth_challenges WHERE expires_at<? LIMIT 100)',[timestamp-3600]),
    prepare(env.DB,'DELETE FROM bineu_sessions WHERE token_hash IN (SELECT token_hash FROM bineu_sessions WHERE expires_at<? LIMIT 100)',[timestamp])
  ]);
}
async function provider(url,options) {
  try {const response=await fetch(url,{...options,signal:AbortSignal.timeout(12000)});let data;try{data=await response.json();}catch{throw new Error();}if(!response.ok)throw new Error();return data;}catch{fail(502,'provider_unavailable','The service is temporarily unavailable. Please try again.');}
}
function code() {const buffer=new Uint32Array(1);let value;do{crypto.getRandomValues(buffer);value=buffer[0];}while(value>=4294000000);return String(value%1000000).padStart(6,'0');}
async function sendCode(request,env) {
  if(!config(env).emailAvailable)fail(503,'email_unavailable','Email sign-in is not available yet. You can still explore the collection.');
  const {email:raw}=await readBody(request),email=normalizeEmail(raw),emailKey=await mac(env.AUTH_SECRET,`email:${email}`),ip=request.headers.get('cf-connecting-ip')||'unknown';
  await throttle(env,`send:ip:${ip}`,15,3600);await throttle(env,`send:email:${email}`,5,3600);await throttle(env,'send:global',100,3600);
  const id=crypto.randomUUID(), otp=code(),timestamp=now(),codeHash=await mac(env.AUTH_SECRET,`otp:${emailKey}:${id}:${otp}`);
  const claimed=await first(env.DB,'INSERT INTO bineu_auth_challenges (email_key,id,code_hash,expires_at,attempts,ready,consumed_at,created_at) VALUES (?,?,?,?,0,0,NULL,?) ON CONFLICT(email_key) DO UPDATE SET id=excluded.id,code_hash=excluded.code_hash,expires_at=excluded.expires_at,attempts=0,ready=0,consumed_at=NULL,created_at=excluded.created_at WHERE bineu_auth_challenges.created_at<=? RETURNING id',[emailKey,id,codeHash,timestamp+OTP_SECONDS,timestamp,timestamp-60]);
  if(!claimed)fail(429,'resend_wait','Please wait one minute before requesting a new code.',60);
  try {
    const sent=await provider('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${env.RESEND_API_KEY}`,'Content-Type':'application/json','Idempotency-Key':`bineu-login/${id}`},body:JSON.stringify({from:brandedSender(env.EMAIL_FROM),to:[email],subject:'Your sugarAT sign-in code',text:`Your sugarAT sign-in code is ${otp}.\n\nIt expires in 10 minutes and can be used once.\nIf you did not request this, you can ignore this email. Never share this code.`,html:`<div style="background:#fffaf2;color:#242322;padding:40px;font-family:Arial,sans-serif;max-width:560px"><p style="font-size:22px;letter-spacing:5px">sugarAT</p><h1 style="font-size:26px">A little world of your own.</h1><p>Your sign-in code:</p><p style="font-size:36px;letter-spacing:8px;font-weight:bold">${otp}</p><p>This code expires in 10 minutes and works once.</p><p style="font-size:13px">If you did not request this, you can ignore this email. Never share this code.</p></div>`})});
    if(!sent.id)throw new ApiError(502,'provider_unavailable','The email could not be sent. Please try again.');
    await run(env.DB,'UPDATE bineu_auth_challenges SET ready=1 WHERE email_key=? AND id=?',[emailKey,id]);
  }catch(error){await run(env.DB,'DELETE FROM bineu_auth_challenges WHERE email_key=? AND id=?',[emailKey,id]);throw error;}
  await cleanExpired(env);
  return json({ok:true,retryAfter:60,resendAfter:60,expiresIn:OTP_SECONDS});
}
function sessionCookie(token,seconds=SESSION_SECONDS) {return `${COOKIE}=${token}; Path=/; Max-Age=${seconds}; HttpOnly; Secure; SameSite=Lax`;}
function rawToken(request) {const match=(request.headers.get('cookie')||'').match(/(?:^|;\s*)__Host-bineu_session=([a-f0-9]{64})(?:;|$)/);return match?.[1]||null;}
async function userFor(request,env,required=false) {
  const token=rawToken(request);let row=null;
  if(token&&config(env).authReady){const hash=await mac(env.AUTH_SECRET,`session:${token}`);row=await first(env.DB,'SELECT u.id,u.email FROM bineu_sessions s JOIN bineu_users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?',[hash,now()]);}
  if(!row&&required)fail(401,'sign_in_required','Sign in with your email to continue.');
  return row ? {id:row.id,email:row.email} : null;
}
async function verifyCode(request,env) {
  requireDB(env);const body=await readBody(request),email=normalizeEmail(body.email),otp=str(body.code).trim();
  if(!/^\d{6}$/.test(otp))fail(400,'invalid_code','Enter the six-digit code from your email.');
  const ip=request.headers.get('cf-connecting-ip')||'unknown';await throttle(env,`verify:ip:${ip}`,60,3600);
  const emailKey=await mac(env.AUTH_SECRET,`email:${email}`),timestamp=now();
  const challenge=await first(env.DB,'UPDATE bineu_auth_challenges SET attempts=attempts+1 WHERE email_key=? AND ready=1 AND consumed_at IS NULL AND expires_at>? AND attempts<5 RETURNING id,code_hash',[emailKey,timestamp]);
  if(!challenge)fail(400,'invalid_code','This code is invalid or expired. Request a new code.');
  const candidate=await mac(env.AUTH_SECRET,`otp:${emailKey}:${challenge.id}:${otp}`);
  const consumed=await first(env.DB,'UPDATE bineu_auth_challenges SET consumed_at=? WHERE email_key=? AND id=? AND code_hash=? AND consumed_at IS NULL AND expires_at>? AND attempts<=5 RETURNING id',[timestamp,emailKey,challenge.id,candidate,timestamp]);
  if(!consumed)fail(400,'invalid_code','This code is invalid or expired. Request a new code.');
  const user=await first(env.DB,'INSERT INTO bineu_users (id,email,created_at) VALUES (?,?,?) ON CONFLICT(email) DO UPDATE SET email=excluded.email RETURNING id,email',[crypto.randomUUID(),email,timestamp]);
  const token=random(),hash=await mac(env.AUTH_SECRET,`session:${token}`);
  const old=rawToken(request), statements=[];
  if(old)statements.push(prepare(env.DB,'DELETE FROM bineu_sessions WHERE token_hash=?',[await mac(env.AUTH_SECRET,`session:${old}`)]));
  statements.push(prepare(env.DB,'INSERT INTO bineu_sessions (token_hash,user_id,expires_at,created_at) VALUES (?,?,?,?)',[hash,user.id,timestamp+SESSION_SECONDS,timestamp]));
  await env.DB.batch(statements);
  return json({user},200,{'Set-Cookie':sessionCookie(token)});
}
async function logout(request,env) {
  const token=rawToken(request);if(token&&config(env).authReady)await run(env.DB,'DELETE FROM bineu_sessions WHERE token_hash=?',[await mac(env.AUTH_SECRET,`session:${token}`)]);
  return json({ok:true},200,{'Set-Cookie':sessionCookie('',0)});
}
function ensureCheckout(env) {const c=config(env);if(!c.checkoutAvailable)fail(503,'checkout_unavailable','Checkout is not open yet. Your selection is still saved in this browser.');return c;}
function quote(body,catalog) {
  try { return quoteItems(body.items,catalog); }
  catch(error) {
    if(error.message==='price_changed')fail(409,'price_changed','The price changed. Return to your bag and review the updated amount.');
    const messages={unavailable_item:'One or more selected options are not available for purchase yet.',mixed_currencies:'These items need separate checkouts.',invalid_items:'Check your selected items and quantities.'};
    fail(400,error.message,messages[error.message]||messages.invalid_items);
  }
}
function publicQuote(q) {return {...q,items:q.items.map(({priceId,...item})=>({...item,name:brandName(item.name)}))};}
function publicOrder(row, availableCatalog) {
  const items = JSON.parse(row.items_json);
  const canResume = row.status === 'open' && row.expires_at > now() && items.length > 0 && items.every(item =>
    availableCatalog.some(entry => entry.productid === item.productid && entry.variant === item.variant &&
      entry.bundle === item.bundle && entry.screens.includes(item.screen) && entry.priceId === item.priceId &&
      entry.unitAmount === item.unitAmount && entry.currency === item.currency && payable(entry, availableCatalog))
  );
  const timestamp=value=>value?new Date(value*1000).toISOString():null;
  return {id:row.id,status:row.status,items:items.map(({priceId,...item})=>({...item,name:brandName(item.name)})),currency:row.currency,
    subtotal:row.subtotal,total:row.total,amountTotal:row.total,shipping:row.shipping,tax:row.tax,createdAt:timestamp(row.created_at),paidAt:timestamp(row.paid_at),
    checkoutUrl:canResume?row.checkout_url:null};
}
const stripeHeaders=env=>({Authorization:`Bearer ${env.STRIPE_SECRET_KEY}`,'Stripe-Version':'2024-06-20'});
async function stripeSession(env,id) {if(!/^cs_(test_|live_)?[A-Za-z0-9]+$/.test(id))fail(502,'payment_unavailable','Payment details could not be verified.');return provider(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(id)}`,{headers:stripeHeaders(env)});}
function sessionMatches(session,row,env) {
  return session?.object==='checkout.session'&&session.id===row.stripe_session_id&&session.client_reference_id===row.id
    &&session.metadata?.order_id===row.id&&session.metadata?.user_id===row.user_id&&session.currency===row.currency
    &&session.amount_subtotal===row.subtotal&&session.livemode===str(env.STRIPE_SECRET_KEY).startsWith('sk_live_');
}
async function reconcile(env,row,session) {
  if(!sessionMatches(session,row,env))fail(502,'payment_mismatch','Payment details are being checked. Please try again later.');
  const timestamp=now();
  if(session.payment_status==='paid'&&Number.isSafeInteger(session.amount_total)&&session.amount_total>=row.subtotal){
    const shipping=session.total_details?.amount_shipping||0,tax=session.total_details?.amount_tax||0;
    if(!Number.isSafeInteger(shipping)||!Number.isSafeInteger(tax)||shipping<0||tax<0||session.amount_total!==row.subtotal+shipping+tax)fail(502,'payment_mismatch','Payment details are being checked. Please try again later.');
    const delivery=session.shipping_details||session.collected_information?.shipping_details||null;
    await run(env.DB,"UPDATE bineu_orders SET status='paid',total=?,shipping=?,tax=?,paid_at=COALESCE(paid_at,?),updated_at=?,shipping_json=? WHERE id=?",[session.amount_total,shipping,tax,timestamp,timestamp,delivery?JSON.stringify(delivery):null,row.id]);
  }else if(session.status==='expired')await run(env.DB,"UPDATE bineu_orders SET status='expired',updated_at=? WHERE id=? AND status!='paid'",[timestamp,row.id]);
}
async function validateStripeConfiguration(env,items,rates) {
  const live=str(env.STRIPE_SECRET_KEY).startsWith('sk_live_');
  const priceIds=[...new Set(items.map(item=>item.priceId))];
  await Promise.all(priceIds.map(async id=>{
    const price=await provider(`https://api.stripe.com/v1/prices/${encodeURIComponent(id)}`,{headers:stripeHeaders(env)});
    const selected=items.filter(item=>item.priceId===id);
    if(price.id!==id||price.object!=='price'||price.active!==true||price.type!=='one_time'||price.billing_scheme!=='per_unit'
      ||price.tax_behavior!=='exclusive'||price.livemode!==live||price.transform_quantity||price.custom_unit_amount
      ||selected.some(item=>price.unit_amount!==item.unitAmount||price.currency!==item.currency))
      fail(502,'payment_mismatch','The selected prices need to be checked before checkout.');
  }));
  await Promise.all(rates.map(async id=>{
    const rate=await provider(`https://api.stripe.com/v1/shipping_rates/${encodeURIComponent(id)}`,{headers:stripeHeaders(env)});
    if(rate.id!==id||rate.object!=='shipping_rate'||rate.active!==true||rate.type!=='fixed_amount'||rate.tax_behavior!=='exclusive'
      ||rate.livemode!==live||rate.fixed_amount?.currency!=='usd'||!Number.isSafeInteger(rate.fixed_amount?.amount)||rate.fixed_amount.amount<0)
      fail(502,'shipping_unavailable','The shipping options need to be checked before checkout.');
  }));
}
async function createCheckout(request,env) {
  requireDB(env);const user=await userFor(request,env,true),c=ensureCheckout(env),body=await readBody(request),q=quote(body,c.catalog),intent=str(body.idempotencyKey);
  if(!/^[A-Za-z0-9_-]{16,80}$/.test(intent))fail(400,'invalid_intent','Please refresh checkout and try again.');
  await throttle(env,`checkout:${user.id}`,20,3600);
  const requestHash=await mac(env.AUTH_SECRET,JSON.stringify(q.items)),timestamp=now(),id=crypto.randomUUID();
  await run(env.DB,"INSERT INTO bineu_orders (id,user_id,client_key,request_hash,status,items_json,currency,subtotal,created_at,updated_at) VALUES (?,?,?,?,'pending',?,?,?,?,?) ON CONFLICT(user_id,client_key) DO NOTHING",[id,user.id,intent,requestHash,JSON.stringify(q.items),q.currency,q.subtotal,timestamp,timestamp]);
  let row=await first(env.DB,'SELECT * FROM bineu_orders WHERE user_id=? AND client_key=?',[user.id,intent]);
  if(row.request_hash!==requestHash)fail(409,'selection_changed','Your selection has changed. Review it and start a new checkout.');
  if(row.status==='paid')return json({orderid:row.id,url:`${origin(env)}/#/order/${row.id}`});
  if(row.status==='expired'||row.status==='failed'||row.created_at<timestamp-1800)fail(409,'checkout_expired','This checkout expired. Start a new checkout from your bag.');
  if(row.checkout_url&&row.expires_at>timestamp)return json({url:row.checkout_url,orderid:row.id});
  await validateStripeConfiguration(env,q.items,c.rates);
  const form=new URLSearchParams({mode:'payment',customer_email:user.email,client_reference_id:row.id,
    success_url:`${origin(env)}/#/order/${row.id}?payment=return`,cancel_url:`${origin(env)}/#/order/${row.id}?payment=cancelled`,
    'metadata[order_id]':row.id,'metadata[user_id]':user.id,'payment_intent_data[metadata][order_id]':row.id,
    'automatic_tax[enabled]':'true','billing_address_collection':'required',expires_at:String(row.created_at+3600)});
  q.items.forEach((item,i)=>{form.set(`line_items[${i}][price]`,item.priceId);form.set(`line_items[${i}][quantity]`,String(item.quantity));});
  c.countries.forEach((country,i)=>form.set(`shipping_address_collection[allowed_countries][${i}]`,country));
  c.rates.forEach((rate,i)=>form.set(`shipping_options[${i}][shipping_rate]`,rate));
  const session=await provider('https://api.stripe.com/v1/checkout/sessions',{method:'POST',headers:{...stripeHeaders(env),'Content-Type':'application/x-www-form-urlencoded','Idempotency-Key':`bineu-checkout-${row.id}`},body:form.toString()});
  let checkoutURL;try{checkoutURL=new URL(session.url);}catch{fail(502,'payment_unavailable','Checkout could not be opened. Please try again.');}
  if(checkoutURL.protocol!=='https:'||checkoutURL.hostname!=='checkout.stripe.com'||session.amount_subtotal!==q.subtotal||session.currency!==q.currency||!session.id||session.livemode!==str(env.STRIPE_SECRET_KEY).startsWith('sk_live_'))fail(502,'payment_mismatch','The selected prices need to be checked before checkout.');
  await run(env.DB,"UPDATE bineu_orders SET stripe_session_id=?,checkout_url=?,expires_at=?,status='open',updated_at=? WHERE id=? AND status='pending'",[session.id,session.url,session.expires_at,timestamp,row.id]);
  return json({url:session.url,orderid:row.id});
}
async function verifySignature(raw,header,secret,timestamp=now()) {
  const fields=str(header).split(',').map(x=>x.trim().split('=')),times=fields.filter(x=>x[0]==='t'),signatures=fields.filter(x=>x[0]==='v1'&&/^[a-f0-9]{64}$/i.test(x[1]||'')).map(x=>x[1]);
  if(times.length!==1||!/^\d+$/.test(times[0][1]||'')||Math.abs(timestamp-Number(times[0][1]))>300||!signatures.length)return false;
  const key=await crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['verify']);
  for(const sig of signatures){const bytes=Uint8Array.from(sig.match(/.{2}/g),byte=>parseInt(byte,16));if(await crypto.subtle.verify('HMAC',key,bytes,encoder.encode(`${times[0][1]}.${raw}`)))return true;}
  return false;
}
async function webhook(request,env) {
  if(!env.DB||!env.STRIPE_WEBHOOK_SECRET||!env.STRIPE_SECRET_KEY)fail(503,'webhook_unavailable','Payment verification is not configured.');
  const raw=await readText(request,262144);
  if(!await verifySignature(raw,request.headers.get('stripe-signature'),env.STRIPE_WEBHOOK_SECRET))fail(400,'invalid_signature','Invalid payment signature.');
  let event;try{event=JSON.parse(raw);}catch{fail(400,'invalid_event','Invalid payment event.');}
  if(!/^evt_[A-Za-z0-9]+$/.test(event.id||'')||event.livemode!==str(env.STRIPE_SECRET_KEY).startsWith('sk_live_'))fail(400,'invalid_event','Invalid payment event.');
  if(!['checkout.session.completed','checkout.session.async_payment_succeeded','checkout.session.async_payment_failed','checkout.session.expired'].includes(event.type))return json({received:true});
  const session=event.data?.object;
  if(!session?.id)return json({received:true});
  const row=await first(env.DB,'SELECT * FROM bineu_orders WHERE stripe_session_id=?',[session.id]);
  // Session creation may not have been persisted yet. Retry known sugarAT events instead of losing them.
  if(!row){if(session.metadata?.order_id)fail(503,'order_pending','Payment verification will retry.');return json({received:true});}
  if(await first(env.DB,'SELECT id FROM bineu_webhook_events WHERE id=?',[event.id]))return json({received:true});
  // Fetch authoritative current session: handles delivery order and delayed payment methods safely.
  const current=await stripeSession(env,session.id);
  await reconcile(env,row,current);
  if(event.type==='checkout.session.async_payment_failed'&&current.payment_status!=='paid')await run(env.DB,"UPDATE bineu_orders SET status='failed',updated_at=? WHERE id=? AND status!='paid'",[now(),row.id]);
  await run(env.DB,'INSERT INTO bineu_webhook_events (id,order_id,created_at) VALUES (?,?,?) ON CONFLICT(id) DO NOTHING',[event.id,row.id,now()]);
  return json({received:true});
}
const wishKinds = ['Something to wear', 'Something for the screen', 'A little interaction', 'A collaboration', "Something we haven't imagined"];
const partnershipSubjects = new Map([
  ['partnership-designer', '[PARTNERSHIP] Designer · Design a Shell'],
  ['partnership-creator', '[PARTNERSHIP] Creator · Style or play with the Button'],
  ['partnership-brand', '[PARTNERSHIP] Brand · Develop a brand edition'],
]);
const quoteSubjects = new Map([
  ['quote', '[QUOTE] Digital Corsage'],
  ['corporate-quote', '[QUOTE] Custom Studio'],
]);
const inquiryTopics = ['collaboration', 'press', 'support', 'privacy', ...quoteSubjects.keys(), ...partnershipSubjects.keys()];

function customStudioMessage(body) {
  const { quantities, engraved } = body;
  if (!Array.isArray(quantities) || quantities.length !== colors.length ||
      !quantities.every(Number.isSafeInteger) || typeof engraved !== 'boolean') {
    fail(400, 'invalid_custom_order', 'Choose quantities and an engraving option.');
  }
  const estimate = calculate(quantities, engraved);
  if (!estimate.valid || (engraved && !estimate.eligible)) {
    fail(400, 'invalid_custom_order', 'Choose valid quantities. Engraving requires at least 100 sets.');
  }
  const phone = formText(body.phone, 60);
  if (/[\r\n]/.test(phone)) fail(400, 'invalid_field', 'Enter a valid phone number.');
  const money = amount => '$' + amount.toLocaleString('en-US');
  return [
    'Sugar Ant V1 · One Button and one complimentary Twist shell per set.',
    ...colors.map((color, index) => color.name + ': ' + quantities[index]),
    'Total sets: ' + estimate.units,
    'Product estimate: ' + money(estimate.unitPrice) + ' per set / ' + money(estimate.productSubtotal),
    'Logo engraving: ' + (engraved ? money(estimate.engraving) : 'No'),
    'Estimated total: ' + money(estimate.total) + ' USD',
    terms,
    ...(phone ? ['Phone / WhatsApp: ' + phone] : []),
  ].join('\n');
}

function readQuotePhoto(value) {
  if (value === undefined) return undefined;
  const content = /^data:image\/webp;base64,([A-Za-z0-9+/]+={0,2})$/.exec(str(value))?.[1];
  if (content && content.length > 4 * Math.floor(460 * 1024 / 3)) fail(413, 'reference_too_large', 'Choose a smaller reference photo.');
  if (content && content.length % 4 === 0) {
    const header = atob(content.slice(0, 16));
    if (header.startsWith('RIFF') && header.slice(8) === 'WEBP') return content;
  }
  fail(400, 'invalid_reference', 'Choose a valid WebP reference photo.');
}

async function sendIntakeTicket(env, row, email, content, photo) {
  if (row.ticket_sent_at) return;
  if (now() - row.created_at >= 23 * 3600) fail(409, 'ticket_review_required', 'Please email the studio to check this request before resending.');
  const subject = partnershipSubjects.get(content.topic) ?? quoteSubjects.get(content.topic) ?? '[SUPPORT] Sugar At product support';
  const sent = await provider('https://api.resend.com/emails', {
    method: 'POST', redirect: 'error',
    headers: { Authorization: 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json', 'Idempotency-Key': 'sugarat-ticket/' + row.id },
    body: JSON.stringify({
      from: brandedSender(env.EMAIL_FROM), to: [env.TAWK_TICKET_EMAIL], reply_to: email, subject,
      text: ['Customer reply email: ' + email, content.name ? 'Name: ' + content.name : '', '', content.message, '', 'Submission: ' + row.id].join('\n'),
      ...(photo ? { attachments: [{ filename: 'reference.webp', content: photo }] } : {}),
    }),
  });
  if (!sent?.id) fail(502, 'provider_unavailable', 'Could not send this request to the studio. Please try again.');
  await run(env.DB, 'UPDATE sugarat_correspondence SET ticket_sent_at=? WHERE id=?', [now(), row.id]);
}

async function intakeStatus(env) {
  try {
    if (env.DB) {
      await first(env.DB, 'SELECT id FROM sugarat_correspondence LIMIT 1');
      return json({ available: true });
    }
  } catch { /* The database may be present before migrations finish. */ }
  return json({ available: false });
}
async function receiveIntake(request, env, kind) {
  requireSameOrigin(request);
  if (!env.DB) fail(503, 'intake_unavailable', 'Online submission is temporarily unavailable.');
  const body = await readBody(request, kind === 'contact' ? 655360 : 24576);
  let content, email = null, photo;
  if (kind === 'waitlist') {
    email = normalizeEmail(body.email);
    if (body.consent !== true) fail(400, 'consent_required', 'Confirm that you would like launch updates.');
    const product = formText(body.product, 30);
    if (product && !/^[a-zA-Z0-9_-]+$/.test(product)) fail(400, 'invalid_field', 'Choose a valid edition.');
    content = { consent: 'button-launch-updates-v1', product };
  } else if (kind === 'preorder') {
    email = normalizeEmail(body.email);
    const store = config(env);
    content = preorderDetails(body, safeCatalog(store.catalog, store.checkoutAvailable));
  } else if (kind === 'contact') {
    email = normalizeEmail(body.email);
    if (!inquiryTopics.includes(body.topic)) fail(400, 'invalid_topic', 'Choose an inquiry topic.');
    content = body.topic === 'corporate-quote'
      ? { topic: body.topic, message: customStudioMessage(body) }
      : { topic: body.topic, name: formText(body.name, 70), message: formText(body.message, 4000, true) };
    if (body.topic === 'quote') {
      photo = readQuotePhoto(body.referencePhoto);
      if (photo) content.photoSha256 = hex(await crypto.subtle.digest('SHA-256', encoder.encode(photo)));
    }
  } else {
    if (!wishKinds.includes(body.kind) || body.device !== 'Button') fail(400, 'invalid_kind', 'Choose a Button wish category.');
    content = { device: 'Button', kind: body.kind, name: formText(body.name, 70),
      title: formText(body.title, 100, true), description: formText(body.description, 4000, true) };
  }
  const ticket = kind === 'contact' && (quoteSubjects.has(content.topic) || partnershipSubjects.has(content.topic) ||
    (content.topic === 'support' && env.TAWK_TICKET_EMAIL));
  if (ticket && (!/^[a-z0-9._+-]+@[a-z0-9.-]+\.tawk\.email$/i.test(env.TAWK_TICKET_EMAIL || '') || !env.RESEND_API_KEY || !env.EMAIL_FROM)) {
    fail(503, 'intake_unavailable', 'Online requests are temporarily unavailable. Please email the studio.');
  }
  const key = kind === 'waitlist' ? email : str(body.submissionId);
  if (kind !== 'waitlist' && !/^[a-zA-Z0-9-]{16,64}$/.test(key)) fail(400, 'invalid_submission', 'Reload the form and try again.');
  const encoded = JSON.stringify(content);
  const timestamp = now();
  await publicWriteLimit(request, env, 'intake:' + kind, 15);
  const inserted = await first(env.DB, `INSERT INTO sugarat_correspondence
    (id, kind, dedupe_key, email, content_json, created_at) VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(kind, dedupe_key) DO NOTHING RETURNING id`,
    [crypto.randomUUID(), kind, key, email, encoded, timestamp]);
  if ((ticket || !inserted) && kind !== 'waitlist') {
    const prior = await first(env.DB, 'SELECT id, email, content_json, created_at, ticket_sent_at FROM sugarat_correspondence WHERE kind=? AND dedupe_key=?', [kind, key]);
    if (prior?.email !== email || prior?.content_json !== encoded) fail(409, 'changed_submission', 'The form has changed. Submit again with a new request.');
    if (ticket) await sendIntakeTicket(env, prior, email, content, photo);
  }
  return json({ received: true });
}

export async function handleCommerceRequest(request,env) {
  try {
    const shopify = await handleShopifyRequest(request, env);
    if (shopify) return shopify;
    const path=new URL(request.url).pathname.replace(/\/$/,'');
    if(path==='/api/payments/webhook'&&request.method==='POST')return await webhook(request,env);
    if(path==='/api/intake/status'&&request.method==='GET')return await intakeStatus(env);
    const intakeMatch = /^\/api\/intake\/(waitlist|contact|wish|preorder)$/.exec(path);
    if(intakeMatch&&request.method==='POST')return await receiveIntake(request,env,intakeMatch[1]);
    if(path==='/api/community/contributions'){
      if(request.method==='GET')return await listProjects(request,env);
      if(request.method==='POST')return await publishProject(request,env);
    }
    const removal = /^\/api\/community\/contributions\/([a-f0-9-]{36})\/remove$/.exec(path);
    if(removal&&request.method==='POST')return await removeProject(request,env,removal[1]);
    if(request.method==='POST')requireOrigin(request,env);
    if(path==='/api/store/status'&&request.method==='GET'){
      const c=config(env);return json({emailAvailable:c.emailAvailable,paymentsAvailable:c.paymentsAvailable,checkoutAvailable:c.checkoutAvailable,reason:c.checkoutAvailable?null:'Checkout is not open yet.',catalog:safeCatalog(c.catalog,c.checkoutAvailable)});
    }
    if(path==='/api/auth/session'&&request.method==='GET')return json({user:await userFor(request,env)});
    if(path==='/api/auth/send'&&request.method==='POST')return await sendCode(request,env);
    if(path==='/api/auth/verify'&&request.method==='POST')return await verifyCode(request,env);
    if(path==='/api/auth/logout'&&request.method==='POST')return await logout(request,env);
    if(path==='/api/checkout/quote'&&request.method==='POST'){requireDB(env);await userFor(request,env,true);const c=ensureCheckout(env);return json(publicQuote(quote(await readBody(request),c.catalog)));}
    if(path==='/api/checkout'&&request.method==='POST')return await createCheckout(request,env);
    if(path==='/api/orders'&&request.method==='GET'){
      requireDB(env);
      const user=await userFor(request,env,true), c=config(env);
      const orders=await rows(env.DB,'SELECT * FROM bineu_orders WHERE user_id=? ORDER BY created_at DESC LIMIT 100',[user.id]);
      return json({orders:orders.map(row=>publicOrder(row,c.checkoutAvailable?c.catalog:[]))});
    }
    if(/^\/api\/orders\/[a-f0-9-]{36}$/.test(path)&&request.method==='GET'){
      requireDB(env);const user=await userFor(request,env,true),id=path.split('/').pop();let row=await first(env.DB,'SELECT * FROM bineu_orders WHERE id=? AND user_id=?',[id,user.id]);
      if(!row)fail(404,'order_not_found','This order could not be found.');
      if(['pending','open'].includes(row.status)&&row.stripe_session_id&&env.STRIPE_SECRET_KEY){
        try{await throttle(env,`reconcile:${user.id}`,60,3600);await reconcile(env,row,await stripeSession(env,row.stripe_session_id));row=await first(env.DB,'SELECT * FROM bineu_orders WHERE id=? AND user_id=?',[id,user.id]);}catch(error){if(!(error instanceof ApiError)||error.code==='payment_mismatch')throw error;/* Return the stored pending state; never fabricate payment. */}
      }
      const c=config(env);
      return json({order:publicOrder(row,c.checkoutAvailable?c.catalog:[])});
    }
    return json({error:{code:'not_found',message:'This page could not be found.'}},404);
  }catch(error){
    if(error instanceof ApiError)return json({error:{code:error.code,message:error.message},...(error.retryAfter?{retryAfter:error.retryAfter}:{})},error.status,error.retryAfter?{'Retry-After':String(error.retryAfter)}:{});
    // Do not leak provider responses, codes, SQL, emails, or credentials into browser errors/logs.
    return json({error:{code:'service_unavailable',message:'Something went wrong. Please try again shortly.'}},503);
  }
}
export const __test={config,normalizeEmail,verifySignature,mac,sessionMatches,code};
