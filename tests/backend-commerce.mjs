import test from 'node:test';
import assert from 'node:assert/strict';
import { LocalD1 } from '../deploy/local-d1.mjs';
import { handleCommerceRequest, __test } from '../server/commerce-api.js';
import { readCatalog, quoteItems } from '../server/catalog.js';

const ORIGIN='https://shop.example.test';
const catalog=[{productid:'MERCHANT-TEST',variant:'Blush',bundle:'Standard',name:'Test Button',priceId:'price_test123',unitAmount:2500,currency:'usd',screens:['button','heart']}];
function setup(){
  const DB=new LocalD1(), env={DB,APP_ORIGIN:ORIGIN,AUTH_SECRET:'test-only-secret-which-is-more-than-32-characters',RESEND_API_KEY:'test-email-key',EMAIL_FROM:'Test <test@example.test>',STRIPE_SECRET_KEY:'sk_test_notreal',STRIPE_WEBHOOK_SECRET:'whsec_testonly',CHECKOUT_ENABLED:'true',CHECKOUT_CATALOG_JSON:JSON.stringify(catalog),SHIPPING_COUNTRIES_JSON:'["US"]',STRIPE_SHIPPING_RATE_IDS_JSON:'["shr_test123"]',STRIPE_AUTOMATIC_TAX:'true'};
  let sent=[],created=[],sessions=new Map(), idempotent=new Map(),sendFails=false,priceMismatch=false,priceOverride={},rateOverride={};
  const fetcher=async(url,options={})=>{
    if(url==='https://api.resend.com/emails'){sent.push(JSON.parse(options.body));return Response.json(sendFails?{error:'failed'}:{id:'email_test'},{status:sendFails?503:200});}
    if(String(url).startsWith('https://api.stripe.com/v1/prices/'))return Response.json({id:'price_test123',object:'price',active:true,type:'one_time',billing_scheme:'per_unit',unit_amount:2500,currency:'usd',tax_behavior:'exclusive',livemode:false,...priceOverride});
    if(String(url).startsWith('https://api.stripe.com/v1/shipping_rates/'))return Response.json({id:'shr_test123',object:'shipping_rate',active:true,type:'fixed_amount',tax_behavior:'exclusive',livemode:false,fixed_amount:{amount:500,currency:'usd'},...rateOverride});
    if(url==='https://api.stripe.com/v1/checkout/sessions'){
      const key=options.headers['Idempotency-Key'];if(idempotent.has(key))return Response.json(idempotent.get(key));
      const form=new URLSearchParams(options.body);created.push({form,key});
      const session={object:'checkout.session',id:'cs_test_'+String(created.length),url:'https://checkout.stripe.com/c/pay/test'+created.length,
        amount_subtotal:priceMismatch?1:2500*Number(form.get('line_items[0][quantity]')),currency:'usd',livemode:false,expires_at:Number(form.get('expires_at')),
        client_reference_id:form.get('client_reference_id'),metadata:{order_id:form.get('metadata[order_id]'),user_id:form.get('metadata[user_id]')},status:'open',payment_status:'unpaid',total_details:{amount_shipping:500,amount_tax:0}};
      sessions.set(session.id,session);idempotent.set(key,session);return Response.json(session);
    }
    if(String(url).startsWith('https://api.stripe.com/v1/checkout/sessions/')){const session=sessions.get(String(url).split('/').pop());return Response.json(session||{}, {status:session?200:404});}
    throw new Error('Unexpected external request (network prohibited in tests): '+url);
  };
  const request=async(path,body,options={})=>{
    const headers={'Origin':ORIGIN,'Content-Type':'application/json','CF-Connecting-IP':'192.0.2.1',...options.headers};if(options.cookie)headers.Cookie=options.cookie;
    const method=body===undefined?'GET':'POST';const response=await handleCommerceRequest(new Request(ORIGIN+path,{method,headers,...(body!==undefined?{body:JSON.stringify(body)}:{})}),env);
    return {status:response.status,data:await response.json(),headers:response.headers};
  };
  const latestCode=()=>sent.at(-1).text.match(/code is (\d{6})/)[1];
  const login=async(email='one@example.test')=>{assert.equal((await request('/api/auth/send',{email})).status,200);const result=await request('/api/auth/verify',{email,code:latestCode()});assert.equal(result.status,200);return {cookie:result.headers.get('set-cookie').split(';')[0],user:result.data.user};};
  return {env,DB,sent,created,sessions,fetcher,request,latestCode,login,setSendFails:v=>sendFails=v,setPriceMismatch:v=>priceMismatch=v,setPriceOverride:v=>priceOverride=v,setRateOverride:v=>rateOverride=v};
}
const item={productid:'MERCHANT-TEST',variant:'Blush',bundle:'Standard',quantity:1,screen:'button'};
const originalFetch=globalThis.fetch;
function useFetch(t,state){globalThis.fetch=state.fetcher;t.after(()=>{globalThis.fetch=originalFetch;state.DB.db.close();});}

test('Unconfigured services stay honestly unavailable and reject cross-origin writes',async t=>{
 const s=setup();useFetch(t,s);delete s.env.RESEND_API_KEY;delete s.env.STRIPE_SECRET_KEY;
 const status=await s.request('/api/store/status');assert.equal(status.data.emailAvailable,false);assert.equal(status.data.checkoutAvailable,false);assert.deepEqual(status.data.catalog,[]);
 assert.equal((await s.request('/api/auth/send',{email:'one@example.test'})).status,503);assert.equal(s.sent.length,0);
 assert.equal((await s.request('/api/auth/send',{email:'one@example.test'},{headers:{Origin:'https://evil.example'}})).status,403);
 assert.equal((await s.request('/api/orders')).status,401);
 assert.deepEqual((await s.request('/api/auth/session')).data,{user:null});
});

test('Email provider failure never returns success or leaves a usable code',async t=>{
 const s=setup();useFetch(t,s);s.setSendFails(true);
 assert.equal((await s.request('/api/auth/send',{email:'one@example.test'})).status,502);
 assert.equal(s.DB.db.prepare('SELECT count(*) AS n FROM bineu_auth_challenges').get().n,0);
 assert.equal((await s.request('/api/auth/verify',{email:'one@example.test',code:s.latestCode()})).status,400);
});

test('OTP is single-use, throttled, hashed, expires, and sessions are secure/revocable',async t=>{
 const s=setup();useFetch(t,s);const email='One@Example.test';
 assert.equal((await s.request('/api/auth/send',{email})).status,200);const code=s.latestCode();
 assert.equal((await s.request('/api/auth/send',{email})).status,429);
 const challenge=s.DB.db.prepare('SELECT * FROM bineu_auth_challenges').get();assert.notEqual(challenge.code_hash,code);assert.equal(challenge.code_hash.length,64);
 const results=await Promise.all([s.request('/api/auth/verify',{email,code}),s.request('/api/auth/verify',{email,code})]);
 assert.deepEqual(results.map(x=>x.status).sort(),[200,400]);
 const good=results.find(x=>x.status===200),cookie=good.headers.get('set-cookie');assert.match(cookie,/HttpOnly; Secure; SameSite=Lax/);assert.match(cookie,/__Host-bineu_session=/);assert.equal(good.data.user.email,'one@example.test');
 const token=cookie.split(';')[0];assert.equal((await s.request('/api/auth/session',undefined,{cookie:token})).data.user.email,'one@example.test');
 const stored=s.DB.db.prepare('SELECT token_hash FROM bineu_sessions').get();assert.notEqual(stored.token_hash,token.split('=')[1]);
 assert.equal((await s.request('/api/auth/logout',{}, {cookie:token})).status,200);assert.equal((await s.request('/api/auth/session',undefined,{cookie:token})).data.user,null);
 assert.equal((await s.request('/api/auth/send',{email:'expire@example.test'})).status,200);s.DB.db.prepare('UPDATE bineu_auth_challenges SET expires_at=0').run();
 assert.equal((await s.request('/api/auth/verify',{email:'expire@example.test',code:s.latestCode()})).status,400);
});

test('Five incorrect OTP guesses lock out even the correct sixth code',async t=>{
 const s=setup();useFetch(t,s);const email='locked@example.test';await s.request('/api/auth/send',{email});const correct=s.latestCode(),wrong=correct==='000000'?'000001':'000000';
 for(let i=0;i<5;i++)assert.equal((await s.request('/api/auth/verify',{email,code:wrong})).status,400);
 assert.equal((await s.request('/api/auth/verify',{email,code:correct})).status,400);
 assert.equal(s.DB.db.prepare('SELECT count(*) AS n FROM bineu_sessions').get().n,0);
});

test('Catalog refuses unapproved prices and invalid quantities; quote is server-authoritative',async t=>{
 const s=setup();useFetch(t,s);const login=await s.login();
 const result=await s.request('/api/checkout/quote',{items:[{...item,unitAmount:1,priceId:'price_attacker'}]},login);
 assert.equal(result.status,200);assert.equal(result.data.subtotal,2500);assert.equal(result.data.items[0].priceId,undefined);
 assert.equal((await s.request('/api/checkout/quote',{items:[{...item,variant:'Other'}]},login)).status,400);
 assert.equal((await s.request('/api/checkout/quote',{items:[{...item,quantity:0}]},login)).status,400);
 assert.equal((await s.request('/api/checkout/quote',{items:[{...item,screen:'<script>'}]},login)).status,400);
 s.env.CHECKOUT_ENABLED='false';assert.equal((await s.request('/api/checkout',{items:[item],idempotencyKey:'abcdefgh12345678'},login)).status,503);assert.equal(s.created.length,0);
 assert.deepEqual(readCatalog({...s.env,CHECKOUT_CATALOG_JSON:'[{"price":149}]'}),[]);
 assert.deepEqual(readCatalog({...s.env,CHECKOUT_CATALOG_JSON:JSON.stringify([{...catalog[0],currency:'jpy'}])}),[]);
 assert.throws(()=>quoteItems([{...item,quantity:99},{...item,quantity:1}],catalog),/invalid_items/);
});

test('Individually sold hardware and accessories keep separate prices and release states at both checkout endpoints', async t => {
  const s = setup(); useFetch(t, s); const login = await s.login();
  const core = {...catalog[0], productid:'button-moon-silver', variant:'Moon Silver', bundle:'Device only', unitAmount:8900};
  const tiger = {...catalog[0], productid:'P28', variant:'Tangerine', bundle:'Accessory only', unitAmount:6000};
  const retiredSet = {...tiger, bundle:'Button + accessory', unitAmount:13900};
  const study = {...tiger, productid:'P26', variant:'Layered Colors', unitAmount:5000};
  const configure = (...rows) => { s.env.CHECKOUT_CATALOG_JSON = JSON.stringify([...catalog, ...rows]); };
  const line = row => ({productid:row.productid, variant:row.variant, bundle:row.bundle, screen:'heart', quantity:1});
  const requestQuote = row => s.request('/api/checkout/quote', {items:[{...line(row), unitAmount:1, status:'available'}]}, login);
  const blocked = async row => {
    assert.equal((await requestQuote(row)).data.error.code, 'unavailable_item');
    const response = await s.request('/api/checkout', {items:[line(row)], idempotencyKey:'catalogGuard1234567'}, login);
    assert.equal(response.data.error.code, 'unavailable_item');
  };
  configure(core, tiger, retiredSet, study);
  assert.equal((await requestQuote(core)).data.subtotal, 8900);
  const stale = await s.request('/api/checkout', {items:[{...line(core),expectedUnitAmount:7900}],idempotencyKey:'staleCoreQuote12345'},login);
  assert.equal(stale.status,409);
  assert.equal(stale.data.error.code,'price_changed');
  assert.equal((await requestQuote(tiger)).data.subtotal, 6000);
  const twoLines = (await s.request('/api/checkout/quote', {items:[line(core), line(tiger)]}, login)).data;
  assert.equal(twoLines.subtotal, 14900);
  assert.deepEqual(twoLines.items.map(item => item.unitAmount).sort((a, b) => a - b), [6000, 8900]);
  assert.ok((await s.request('/api/store/status')).data.catalog.every(row => row.bundle !== retiredSet.bundle));
  await blocked(retiredSet); await blocked(study);
  await blocked({...tiger, bundle:'Device and cover'});
  await blocked({...catalog[0], bundle:'Button + accessory'});
  assert.deepEqual(readCatalog({CHECKOUT_CATALOG_JSON:JSON.stringify([
    {...catalog[0], bundle:'Button + accessory'},
    {...catalog[0], bundle:'Screen and cover'},
    {...catalog[0], bundle:'Complete set'},
    catalog[0]
  ])}), catalog);
  await blocked({...core, bundle:'Accessory only'});
  await blocked({...core, variant:'Obsolete variant'});
  configure({...core, unitAmount:8000}, {...tiger, unitAmount:5000, inventoryQuantity:0, priceId:undefined}, retiredSet);
  await blocked(core); await blocked(tiger);
  const status = (await s.request('/api/store/status')).data;
  const visible = id => status.catalog.find(row => row.productid === id);
  assert.equal(visible(core.productid).status,'preorder');
  assert.equal(visible(core.productid).unitAmount,8900);
  assert.equal(visible(tiger.productid).status,'sold-out');
  assert.equal(visible(tiger.productid).unitAmount,6000);
  assert.ok(status.catalog.every(row => !('priceId' in row)));
  configure(core,{...tiger,status:'sold-out'},study);
  s.env.CHECKOUT_ENABLED='false';
  const closed=(await s.request('/api/store/status')).data;
  assert.equal(closed.checkoutAvailable,false);
  assert.deepEqual(closed.catalog.map(row=>row.status),['preorder','sold-out','study']);
  assert.equal(s.created.length,0);
});

test('The shop cannot resume a retired combined order, and paid history retains its original purchase and amount', async t => {
  const s = setup(); useFetch(t, s);
  const login = await s.login();
  const started = await s.request('/api/checkout', { items:[item], idempotencyKey:'oldCombinedOrder1234' }, login);
  const id = started.data.orderid;
  const row = s.DB.db.prepare('SELECT items_json FROM bineu_orders WHERE id=?').get(id);
  const savedItems = JSON.parse(row.items_json);
  savedItems[0] = {...savedItems[0], productid:'P28', variant:'Tangerine', bundle:'Button + accessory', unitAmount:13900, lineTotal:13900};
  s.DB.db.prepare('UPDATE bineu_orders SET items_json=?, subtotal=13900, stripe_session_id=NULL WHERE id=?').run(JSON.stringify(savedItems), id);
  const path = '/api/orders/' + id;
  assert.equal((await s.request(path, undefined, login)).data.order.checkoutUrl, null);
  assert.equal((await s.request('/api/orders', undefined, login)).data.orders[0].checkoutUrl, null);
  s.DB.db.prepare("UPDATE bineu_orders SET status='paid', total=13900 WHERE id=?").run(id);
  const oldReceipt = (await s.request(path, undefined, login)).data.order;
  assert.equal(oldReceipt.items[0].bundle, 'Button + accessory');
  assert.equal(oldReceipt.total, 13900);
  assert.equal(oldReceipt.status, 'paid');
});

test('A saved payment link cannot resume through the shop after its merchant SKU changes', async t => {
  const s=setup(); useFetch(t,s); const login=await s.login();
  const payload={items:[item],idempotencyKey:'guardOldOrder123456'};
  const started=await s.request('/api/checkout',payload,login);
  const path='/api/orders/'+started.data.orderid;
  assert.equal((await s.request(path,undefined,login)).data.order.checkoutUrl,started.data.url);
  s.env.CHECKOUT_CATALOG_JSON=JSON.stringify([{...catalog[0],unitAmount:2700}]);
  assert.equal((await s.request(path,undefined,login)).data.order.checkoutUrl,null);
  assert.equal((await s.request('/api/orders',undefined,login)).data.orders[0].checkoutUrl,null);
  assert.equal((await s.request('/api/checkout',payload,login)).data.error.code,'selection_changed');
  assert.equal(s.created.length,1);
});

test('Checkout is idempotent, confirms exact Stripe prices, preserves owner isolation',async t=>{
 const s=setup();useFetch(t,s);const login=await s.login();
 const payload={items:[item],idempotencyKey:'abcdefgh12345678'};
 const [one,two]=await Promise.all([s.request('/api/checkout',payload,login),s.request('/api/checkout',payload,login)]);
 assert.equal(one.status,200);assert.equal(two.status,200);assert.equal(one.data.orderid,two.data.orderid);assert.equal(s.created.length,1);
 assert.match(one.data.url,/^https:\/\/checkout\.stripe\.com\//);const form=s.created[0].form;
 assert.equal(form.get('line_items[0][price]'),'price_test123');assert.equal(form.get('customer_email'),login.user.email);assert.equal(form.get('automatic_tax[enabled]'),'true');assert.ok(Number(form.get('expires_at'))>Date.now()/1000+1800);
 assert.equal((await s.request('/api/checkout',{...payload,items:[{...item,quantity:2}]},login)).status,409);
 const other=await s.login('two@example.test');assert.equal((await s.request('/api/orders/'+one.data.orderid,undefined,other)).status,404);assert.equal((await s.request('/api/orders',undefined,other)).data.orders.length,0);
 const order=await s.request('/api/orders/'+one.data.orderid,undefined,login);assert.equal(order.data.order.status,'open');assert.equal(order.data.order.total,null);
 s.setPriceMismatch(true);const mismatch=await s.request('/api/checkout',{...payload,idempotencyKey:'different12345678'},login);assert.equal(mismatch.status,502);assert.equal(mismatch.data.error.code,'payment_mismatch');
});

async function signedEvent(s,event,time=Math.floor(Date.now()/1000)){
 const raw=JSON.stringify(event),signature=await __test.mac(s.env.STRIPE_WEBHOOK_SECRET,`${time}.${raw}`);
 const response=await handleCommerceRequest(new Request(ORIGIN+'/api/payments/webhook',{method:'POST',headers:{'Stripe-Signature':`t=${time},v1=${signature}`},body:raw}),s.env);
 return {status:response.status,data:await response.json()};
}

test('Only signed, current server-verified payment updates an order; replay is idempotent',async t=>{
 const s=setup();useFetch(t,s);const login=await s.login(),checkout=await s.request('/api/checkout',{items:[item],idempotencyKey:'webhooktest123456'},login),session=s.sessions.values().next().value;
 const event={id:'evt_test1',type:'checkout.session.completed',livemode:false,data:{object:{...session,payment_status:'paid',amount_total:3000}}};
 assert.equal((await signedEvent(s,event,Math.floor(Date.now()/1000)-301)).status,400);
 // An incoming paid field cannot override the current Stripe session's unpaid state.
 assert.equal((await signedEvent(s,event)).status,200);assert.equal(s.DB.db.prepare('SELECT status FROM bineu_orders').get().status,'open');
 session.payment_status='paid';session.status='complete';session.amount_total=3000;session.shipping_details={name:'Test buyer',address:{country:'US'}};
 event.id='evt_test2';assert.equal((await signedEvent(s,event)).status,200);assert.equal((await signedEvent(s,event)).status,200);
 const order=s.DB.db.prepare('SELECT * FROM bineu_orders').get();assert.equal(order.status,'paid');assert.equal(order.total,3000);assert.ok(order.shipping_json.includes('Test buyer'));assert.equal(s.DB.db.prepare('SELECT count(*) AS n FROM bineu_webhook_events').get().n,2);
 const result=await s.request('/api/orders/'+checkout.data.orderid,undefined,login);assert.equal(result.data.order.status,'paid');assert.equal(result.data.order.checkoutUrl,null);
 const invalid=await handleCommerceRequest(new Request(ORIGIN+'/api/payments/webhook',{method:'POST',headers:{'Stripe-Signature':`t=${Math.floor(Date.now()/1000)},v1=${'0'.repeat(64)}`},body:JSON.stringify(event)}),s.env);assert.equal(invalid.status,400);
});

test('Returning from payment never itself marks a pending order paid',async t=>{
 const s=setup();useFetch(t,s);const login=await s.login(),checkout=await s.request('/api/checkout',{items:[item],idempotencyKey:'redirecttest123456'},login);
 const result=await s.request('/api/orders/'+checkout.data.orderid+'?payment=return',undefined,login);assert.equal(result.data.order.status,'open');
 // A valid provider lookup can recover a missed webhook.
 const session=s.sessions.values().next().value;session.payment_status='paid';session.status='complete';session.amount_total=3000;
 assert.equal((await s.request('/api/orders/'+checkout.data.orderid,undefined,login)).data.order.status,'paid');
});


test('Inactive, altered or inclusive Stripe prices and shipping rates cannot create a payment session',async t=>{
 const s=setup();useFetch(t,s);const login=await s.login();let attempt=0;
 for(const override of [{tax_behavior:'inclusive'},{active:false},{unit_amount:2499},{currency:'jpy'},{type:'recurring'},{transform_quantity:{divide_by:2,round:'up'}}]){
   s.setPriceOverride(override);const result=await s.request('/api/checkout',{items:[item],idempotencyKey:'invalidprice1234'+(++attempt)},login);
   assert.equal(result.status,502);assert.equal(result.data.error.code,'payment_mismatch');assert.equal(s.created.length,0);
 }
 s.setPriceOverride({});s.setRateOverride({tax_behavior:'inclusive'});
 const shipping=await s.request('/api/checkout',{items:[item],idempotencyKey:'invalidshipping1234'},login);
 assert.equal(shipping.status,502);assert.equal(shipping.data.error.code,'shipping_unavailable');assert.equal(s.created.length,0);
});

test('Studio intake is independent from authentication and records explicit opt-in only once', async t => {
  const s = setup();
  useFetch(t, s);
  delete s.env.AUTH_SECRET;
  delete s.env.APP_ORIGIN;
  delete s.env.RESEND_API_KEY;
  assert.deepEqual((await s.request('/api/intake/status')).data, {available: true});
  const path = '/api/intake/waitlist';
  const form = {email: ' ASK@example.test ', product: 'P01', consent: true};
  assert.equal((await s.request(path, {...form, consent: false})).status, 400);
  assert.equal((await s.request(path, {...form, email: 'bad'})).status, 400);
  assert.equal((await s.request(path, form, {headers: {Origin: 'https://foreign.test'}})).status, 403);
  assert.equal((await s.request(path, form, {headers: {'Sec-Fetch-Site': 'cross-site'}})).status, 403);
  const sent = await Promise.all([s.request(path, form), s.request(path, form)]);
  assert.deepEqual(sent.map(r => r.data), [{received: true}, {received: true}]);
  const rows = s.DB.db.prepare('select * from sugarat_correspondence').all();
  assert.equal(rows.length, 1);
  assert.equal(rows[0].email, 'ask@example.test');
  assert.deepEqual(JSON.parse(rows[0].content_json), {consent: 'button-launch-updates-v1', product: 'P01'});
  assert.equal((await s.request(path)).status, 404);
  assert.equal(s.sent.length, 0);
  delete s.env.DB;
  assert.deepEqual((await s.request('/api/intake/status')).data, {available: false});
  assert.equal((await s.request(path, form)).status, 503);
});

test('Private studio submissions are idempotent and validate the accepted fields', async t => {
  const s = setup();
  useFetch(t, s);
  const path = '/api/intake/wish';
  const data = {submissionId: 'wish-unique-id-for-retries', device: 'Button', kind: 'Something to wear', name: '', title: 'The lapel clock', description: 'A tiny clock pinned to a jacket.'};
  assert.deepEqual((await s.request(path, data)).data, {received: true});
  assert.deepEqual((await s.request(path, data)).data, {received: true});
  assert.equal((await s.request(path, {...data, title: 'Changed'})).status, 409);
  assert.equal((await s.request(path, {...data, kind: 'unknown'})).status, 400);
  assert.equal((await s.request(path, {...data, description: 'a'.repeat(4001)})).status, 400);
  const contact = {submissionId: 'contact-studio-12345678', topic: 'collaboration', email: 'hello@example.test', message: 'Could we make a cover together?'};
  assert.deepEqual((await s.request('/api/intake/contact', contact)).data, {received: true});
  assert.equal((await s.request('/api/intake/contact', {...contact, topic:'other'})).status, 400);
  assert.equal((await s.request('/api/intake/contact', {...contact, message:'    '})).status, 400);
  assert.equal(s.DB.db.prepare('select count(*) as n from sugarat_correspondence').get().n, 2);
  assert.equal(s.DB.db.prepare("select email from sugarat_correspondence where kind='wish'").get().email, null);
});

test('Corsage quotes and product support are forwarded with separate subjects and the customer reply address', async t => {
  const state = setup(); useFetch(t, state);
  state.env.TAWK_TICKET_EMAIL = 'tickets@test.p.tawk.email';
  const contact = { submissionId: 'ticket-submission-quote', topic: 'quote', email: 'customer@example.test', message: 'Colorway: Cocoa\nShip to: US' };
  const route = '/api/intake/contact';
  const referencePhoto = 'data:image/webp;base64,' + btoa('RIFF\0\0\0\0WEBP');
  assert.equal((await state.request(route, { ...contact, referencePhoto: 'bad' })).data.error.code, 'invalid_reference');
  assert.equal((await state.request(route, { ...contact, referencePhoto })).status, 200);
  assert.equal((await state.request(route, { ...contact, referencePhoto })).status, 200);
  assert.equal(state.sent.length, 1);
  assert.equal(state.sent[0].subject, '[QUOTE] Digital Corsage');
  assert.equal(state.sent[0].reply_to, contact.email);
  assert.deepEqual(state.sent[0].to, [state.env.TAWK_TICKET_EMAIL]);
  assert.equal(state.sent[0].attachments[0].filename, 'reference.webp');
  assert.equal((await state.request(route, { ...contact, submissionId: 'ticket-submission-support', topic: 'support' })).status, 200);
  assert.match(state.sent[1].subject, /^\[SUPPORT\]/);
});

test('Custom Studio forwards a server-priced V3 estimate and deduplicates retries', async t => {
  const state = setup(); useFetch(t, state);
  const route = '/api/intake/contact';
  const request = { submissionId: 'custom-studio-quote-123', topic: 'corporate-quote', email: 'customer@example.test',
    phone: '+1 555 0100', quantities: [1, 0, 99, 0, 0, 0], engraved: true, message: 'Untrusted total: $1' };
  assert.equal((await state.request(route, request)).status, 503);
  state.env.TAWK_TICKET_EMAIL = 'tickets@test.p.tawk.email';
  for (const quantities of [[1, 0, 98, 0, 0, 0], [1, 0, 100000, 0, 0, 0], [100, -1, 1, 0, 0, 0], ['100', 0, 0, 0, 0, 0], [100]]) {
    assert.equal((await state.request(route, { ...request, quantities })).status, 400);
  }
  assert.equal((await state.request(route, { ...request, email: '' })).status, 400);
  assert.equal((await state.request(route, request)).status, 200);
  assert.equal((await state.request(route, request)).status, 200);
  assert.equal(state.sent.length, 1);
  assert.equal(state.sent[0].subject, '[QUOTE] Custom Studio');
  assert.equal(state.sent[0].reply_to, request.email);
  assert.match(state.sent[0].text, /Mist Cocoa: 99/);
  assert.match(state.sent[0].text, /Logo engraving: \$500/);
  assert.match(state.sent[0].text, /Estimated total: \$12,400 USD/);
  assert.doesNotMatch(state.sent[0].text, /Untrusted/);
  for (const [count, total] of [[1, '129'], [99, '12,771'], [299, '35,581'], [300, '32,700']]) {
    const data = { ...request, submissionId: 'custom-studio-tier-' + count, quantities: [count, 0, 0, 0, 0, 0], engraved: false };
    assert.equal((await state.request(route, data)).status, 200);
    assert.ok(state.sent.at(-1).text.includes('Estimated total: $' + total + ' USD'));
  }
});

test('Only the three partnership proposals are forwarded with their specific ticket subjects', async t => {
  const state = setup(); useFetch(t, state);
  const route = '/api/intake/contact';
  const contact = { email: 'applicant@example.test', message: 'Project details for review', submissionId: 'partnership-application-designer', topic: 'partnership-designer' };
  assert.equal((await state.request(route, contact)).status, 503);
  state.env.TAWK_TICKET_EMAIL = 'tickets@test.p.tawk.email';
  for (const category of ['designer', 'creator', 'brand', 'collaboration', 'press', 'privacy']) {
    const topic = ['designer', 'creator', 'brand'].includes(category) ? 'partnership-' + category : category;
    const data = { ...contact, topic, submissionId: 'partnership-application-' + category };
    assert.equal((await state.request(route, data)).status, 200);
    assert.equal((await state.request(route, data)).status, 200);
  }
  assert.deepEqual(state.sent.map(email => email.subject), [
    '[PARTNERSHIP] Designer · Design a Shell',
    '[PARTNERSHIP] Creator · Style or play with the Button',
    '[PARTNERSHIP] Brand · Develop a brand edition',
  ]);
  assert.ok(state.sent.every(email => email.reply_to === contact.email && email.text.includes(contact.message)));
});

test('Quote delivery failure does not acknowledge success, and the same submission can be retried', async t => {
  const state = setup(); useFetch(t, state);
  const contact = { submissionId: 'ticket-submission-retry', topic: 'quote', email: 'customer@example.test', message: 'Colorway: Ice' };
  const route = '/api/intake/contact';
  assert.equal((await state.request(route, contact)).status, 503);
  state.env.TAWK_TICKET_EMAIL = 'tickets@test.p.tawk.email';
  state.setSendFails(true);
  assert.equal((await state.request(route, contact)).status, 502);
  assert.equal((await state.request(route, { ...contact, message: 'Colorway: Blush' })).status, 409);
  state.setSendFails(false);
  assert.equal((await state.request(route, contact)).status, 200);
  assert.equal((await state.request(route, contact)).status, 200);
  assert.equal(state.sent.length, 2);
  assert.deepEqual(state.sent[0], state.sent[1]);
});

test('Intake IP limits apply even without commerce or authentication configuration', async t => {
  const s = setup();
  useFetch(t, s);
  delete s.env.AUTH_SECRET;
  for (let n = 0; n < 15; n++) {
    assert.equal((await s.request('/api/intake/waitlist', {email: `reader${n}@example.test`, consent:true})).status, 200);
  }
  const rejected = await s.request('/api/intake/waitlist', {email: 'reader16@example.test', consent:true});
  assert.equal(rejected.status, 429);
  assert.ok(Number(rejected.headers.get('Retry-After')) > 0);
  assert.equal(s.DB.db.prepare('select count(*) as n from sugarat_correspondence').get().n, 15);
});

const publicProjects = '/api/community/contributions';
function exampleProject() {
  return { submissionId: crypto.randomUUID(), ownerToken: 'a1'.repeat(32), consent: true, author: 'Sample maker',
    title: 'A lapel sketch', description: 'A small time sketch for the screen.', sourceUrl: 'https://codeberg.org/test-maker/sketch', license: 'MIT' };
}
test('Public project publishing is consensual, read-only to other users, removable and retry-safe', async t => {
  const s = setup();
  useFetch(t, s);
  const draft = exampleProject();
  delete s.env.AUTH_SECRET;
  delete s.env.APP_ORIGIN;
  const posts = await Promise.all([s.request(publicProjects, draft), s.request(publicProjects, draft)]);
  assert.equal(posts[0].status, 200);
  assert.deepEqual(posts[0].data, posts[1].data);
  const id = posts[0].data.id;
  assert.equal((await s.request(publicProjects, {...draft, author: 'Another name'})).status, 409);
  const live = (await s.request(publicProjects)).data;
  assert.equal(live.available, true);
  assert.equal(live.nextCursor, null);
  assert.equal(live.entries.length, 1);
  assert.deepEqual(Object.keys(live.entries[0]).sort(), ['author','createdAt','description','id','license','sourceUrl','title']);
  assert.equal(live.entries[0].title, draft.title);
  assert.equal(live.entries[0].id, id);
  assert.equal(live.entries[0].sourceUrl, draft.sourceUrl);
  assert.ok(!JSON.stringify(live).includes(draft.ownerToken));
  const privateRow = s.DB.db.prepare('SELECT * FROM sugarat_projects').get();
  assert.notEqual(privateRow.owner_hash, draft.ownerToken);
  const remove = publicProjects + '/' + id + '/remove';
  assert.equal((await s.request(remove, {ownerToken: 'd2'.repeat(32)})).status, 404);
  assert.equal((await s.request(remove, {ownerToken: draft.ownerToken}, {headers: {Origin:'https://foreign.test'}})).status, 403);
  assert.deepEqual((await s.request(remove, {ownerToken:draft.ownerToken})).data, {removed:true});
  assert.deepEqual((await s.request(remove, {ownerToken:draft.ownerToken})).data, {removed:true});
  assert.deepEqual((await s.request(publicProjects)).data.entries, []);
  assert.equal((await s.request(publicProjects, draft)).status, 409);
  const tombstone = s.DB.db.prepare('SELECT * FROM sugarat_projects').get();
  assert.equal(tombstone.description, '');
  assert.equal(tombstone.author, '');
});
test('Public projects reject invalid input and paginate consistently without reading removal keys', async t => {
  const s = setup();
  useFetch(t, s);
  const draft = exampleProject();
  for (const fields of [{sourceUrl:'javascript:alert(1)'},{sourceUrl:'https://user:pass@host.test/'},{sourceUrl:'https://127.0.0.1/'},
    {license:'Proprietary'},{consent:false},{description:' '},{ownerToken:'short'}]) {
    assert.equal((await s.request(publicProjects, {...draft, ...fields})).status, 400);
  }
  assert.equal((await s.request(publicProjects, draft, {headers:{Origin:'https://hostile.test'}})).status, 403);
  assert.equal((await s.request(publicProjects + '?cursor=bad!')).status, 400);
  for (let i = 0; i < 14; i++) {
    assert.equal((await s.request(publicProjects, {...draft, submissionId:crypto.randomUUID(), title:`Study ${i}`})).status, 200);
  }
  const firstPage = (await s.request(publicProjects)).data;
  assert.equal(firstPage.entries.length, 12);
  const next = (await s.request(publicProjects + '?cursor=' + encodeURIComponent(firstPage.nextCursor))).data;
  assert.equal(next.entries.length, 2);
  assert.equal(next.nextCursor, null);
  assert.equal(new Set([...firstPage.entries,...next.entries].map(x=>x.id)).size, 14);
  delete s.env.DB;
  assert.equal((await s.request(publicProjects)).status, 503);
});
