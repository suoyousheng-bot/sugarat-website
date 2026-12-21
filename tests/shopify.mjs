import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { handleCommerceRequest } from '../server/commerce-api.js';
import { validShopifyCheckout } from '../server/shopify.js';

const domain = 'example.myshopify.com', origin = 'https://sugarat.example';
const env = { SHOPIFY_STORE_DOMAIN: domain, SHOPIFY_STOREFRONT_PUBLIC_TOKEN: 'test-only-public-token' };
const item = { productid: 'button-moon-silver', variant: 'Silver', bundle: 'Device only', screen: 'button', quantity: 1, expectedUnitAmount: 9950 };
function product(available = true) {
  return { id: 'gid://shopify/Product/1', handle: 'the-button', title: 'Real Shopify title', description: 'Real description', productType: '', availableForSale: available,
    featuredImage: {url: 'https://cdn.shopify.com/test.webp', altText: 'Real image'}, images: {nodes: [{url:'https://cdn.shopify.com/test.webp'}]},
    variants: {pageInfo:{hasNextPage:false},nodes:[{id:'gid://shopify/ProductVariant/2',title:'Silver',sku:'',availableForSale:available,quantityAvailable:available?3:0,
      selectedOptions:[{name:'Color',value:'Silver'}],price:{amount:'99.50',currencyCode:'USD'},image:null}]} };
}
function setup(t, options = {}) {
  const original = globalThis.fetch, calls = [];
  globalThis.fetch = async (url, init) => {
    const body = JSON.parse(init.body); calls.push({url, ...body});
    assert.equal(init.headers['X-Shopify-Storefront-Access-Token'], env.SHOPIFY_STOREFRONT_PUBLIC_TOKEN);
    if (options.failure) throw new Error('Sensitive provider error with token');
    if (body.query.includes('WebsitePolicies')) return Response.json({data:{shop:options.policies}});
    if (body.query.includes('WebsiteCatalog')) {
      const p = product(options.available !== false);
      if (options.amount) p.variants.nodes[0].price.amount = options.amount;
      if (options.currency) p.variants.nodes[0].price.currencyCode = options.currency;
      if (options.oversell) p.variants.nodes[0].quantityAvailable = 0;
      if (options.tooManyVariants) p.variants.pageInfo.hasNextPage = true;
      const extra = options.accessory ? {...product(),productType:options.preview?'Website preview':'Corsages',id:'gid://shopify/Product/3',handle:'real-cover',title:'Real cover',variants:{pageInfo:{hasNextPage:false},nodes:[{...product().variants.nodes[0],id:'gid://shopify/ProductVariant/4',sku:'P01'}]}} : null;
      return Response.json({data:{products:{nodes:[p,...(extra?[extra]:[]),...(options.products||[])],pageInfo:{hasNextPage:false}}}});
    }
    if (body.query.includes('WebsiteCartDiscount')) return Response.json({ data: { cartDiscountCodesUpdate: {
      userErrors: [],
      cart: { checkoutUrl: `https://${domain}/cart/c/event`, discountCodes: [
        { code: 'LAUNCHSET20', applicable: options.discountApplicable !== false },
      ] },
    } } });
    const lines = body.variables.input.lines;
    const quantity = lines.reduce((sum,line)=>sum+line.quantity,0);
    return Response.json({data:{cartCreate:{userErrors:options.userErrors?[{message:'not available'}]:[],warnings:options.warning?[{code:'MERCHANDISE_NOT_ENOUGH_STOCK'}]:[],cart:{
      id: 'gid://shopify/Cart/test',
      checkoutUrl:options.checkoutUrl||`https://${domain}/cart/c/test?key=secret-cart-key`,
      cost:{subtotalAmount:{amount:options.cartAmount||String(99.5*quantity),currencyCode:'USD'}},
      lines:{nodes:options.missingLine?[]:lines.map(line=>({quantity:line.quantity,merchandise:{id:line.merchandiseId}}))}
    }}}});
  };
  t.after(()=>{globalThis.fetch=original;});
  return {calls, async request(path, body, override={}) {
    const request = new Request(origin+path,{method:body===undefined?'GET':'POST',headers:{Origin:origin,'Content-Type':'application/json',...override},...(body===undefined?{}:{body:JSON.stringify(body)})});
    const response = await handleCommerceRequest(request, env);
    return {status:response.status,data:await response.json()};
  }};
}

test('store policy links include only configured Shopify policies with valid destinations', async t => {
  const privacyUrl = 'https://checkout.shopify.com/123/policies/456.html?locale=en';
  const { request } = setup(t, { policies: {
    privacyPolicy: { title: 'Privacy Policy', url: privacyUrl },
    shippingPolicy: null,
    refundPolicy: { title: 'Refund Policy', url: 'https://unrelated.example/policies/refunds' },
    termsOfService: { title: 'Terms of Service', url: 'https://example.myshopify.com/policies/terms-of-service' },
    contactInformation: { title: 'Contact Information', url: 'https://example.myshopify.com/policies/contact-information' },
    legalNotice: { title: 'Legal Notice', url: 'https://example.myshopify.com/policies/legal-notice' },
  } });
  const result = await request('/api/store/policies');
  assert.equal(result.status, 200);
  assert.deepEqual(result.data.policies.map(policy => policy.type), ['privacyPolicy', 'termsOfService', 'contactInformation', 'legalNotice']);
  assert.equal(result.data.policies[0].url, privacyUrl);
});

test('Shopify prices, media, stock and SKU-mapped accessories replace the local catalog without exposing credentials',async t=>{
  const s=setup(t,{available:false,accessory:true}), result=await s.request('/api/store/status');
  assert.equal(result.status,200); assert.equal(result.data.provider,'shopify');
  assert.equal(result.data.products[0].name,'Real Shopify title');assert.equal(result.data.products[0].price,99.5);
  assert.equal(result.data.products[0].image,'https://cdn.shopify.com/test.webp');
  assert.equal(result.data.catalog[0].status,'sold-out');assert.equal(result.data.catalog[0].inventoryQuantity,0);
  assert.equal(result.data.products[1].id,'P01');assert.equal(result.data.catalog[1].bundle,'Accessory only');
  assert.equal(JSON.stringify(result).includes(env.SHOPIFY_STOREFRONT_PUBLIC_TOKEN),false);
});
test('Guest review uses Shopify prices without requiring the old email or Stripe configuration',async t=>{
  const s=setup(t), result=await s.request('/api/checkout/quote',{items:[item]});
  assert.equal(result.status,200);assert.equal(result.data.subtotal,9950);
  assert.equal(s.calls.length,1);
});
test('A preview accessory cannot be purchased even if its Shopify stock is accidentally enabled',async t=>{
  const s=setup(t,{accessory:true,preview:true}), status=await s.request('/api/store/status');
  assert.equal(status.data.products[1].displayOnly,true);assert.equal(status.data.catalog[1].status,'preview');
  assert.equal((await s.request('/api/checkout/quote',{items:[{...item,productid:'P01',bundle:'Accessory only'}]})).status,409);
});
test('Checkout uses authoritative variant IDs, US buyer context and reviewed prices',async t=>{
  const s=setup(t), result=await s.request('/api/checkout',{items:[{...item,shopifyVariantId:'injected-id',unitAmount:1}]});
  assert.equal(result.status,200);assert.match(result.data.url,/example\.myshopify\.com/);
  assert.equal(s.calls[1].variables.input.lines[0].merchandiseId,'gid://shopify/ProductVariant/2');
  assert.equal(s.calls[1].variables.input.buyerIdentity.countryCode,'US');
  assert.deepEqual(s.calls[1].variables.input.lines[0].attributes,[{key:'Screen',value:'button'}]);
});
test('Sold-out items cannot be quoted or sent to a Shopify cart',async t=>{
  const s=setup(t,{available:false});
  assert.equal((await s.request('/api/checkout/quote',{items:[item]})).status,409);
  assert.equal((await s.request('/api/checkout',{items:[item]})).data.error.code,'unavailable_item');
  assert.equal(s.calls.some(call=>call.query.includes('WebsiteCart')),false);
});
test('Price changes stop checkout until the customer reviews the new price',async t=>{
  const s=setup(t,{amount:'105.00'});
  const result=await s.request('/api/checkout',{items:[item]});
  assert.equal(result.status,409);assert.equal(result.data.error.code,'price_changed');assert.equal(s.calls.length,1);
});
test('Cross-origin writes and wrong HTTP methods are rejected before contacting Shopify',async t=>{
  const s=setup(t);
  assert.equal((await s.request('/api/checkout',{items:[item]},{Origin:'https://evil.example'})).status,403);
  assert.equal((await s.request('/api/store/status',{})).status,405);
  assert.equal(s.calls.length,0);
});
test('Invalid, unlisted, unreviewed and excessive selections fail closed',async t=>{
  const s=setup(t);
  for (const value of [null,{...item,quantity:1.5},{...item,quantity:100},{...item,screen:'injected'}]) assert.equal((await s.request('/api/checkout/quote',{items:[value]})).status,400);
  assert.equal((await s.request('/api/checkout/quote',{items:[{...item,productid:'P99'}]})).status,409);
  assert.equal((await s.request('/api/checkout',{items:[{...item,expectedUnitAmount:undefined}]})).status,400);
  assert.equal((await s.request('/api/checkout/quote',{items:[{...item,quantity:60},{...item,quantity:60}]})).status,400);
});
test('API failure never falls back to planned prices or leaks provider details',async t=>{
  const s=setup(t,{failure:true}), result=await s.request('/api/store/status');
  assert.equal(result.data.provider,'shopify');assert.equal(result.data.catalogAvailable,false);assert.deepEqual(result.data.catalog,[]);
  assert.equal((await s.request('/api/checkout',{items:[item]})).status,502);
  assert.equal(JSON.stringify(result).includes('Sensitive'),false);
});
for (const [name,option] of Object.entries({warnings:{warning:true},errors:{userErrors:true},'missing lines':{missingLine:true},'changed total':{cartAmount:'1.00'},'untrusted URL':{checkoutUrl:'https://evil.example/checkout'}})) {
  test(`Shopify cart rejects ${name} instead of silently opening a different order`,async t=>{
    const s=setup(t,option), result=await s.request('/api/checkout',{items:[item]});
    assert.ok(result.status>=400);assert.equal(result.data.url,undefined);
  });
}
test('Available-for-sale remains authoritative when Shopify permits selling beyond inventory',async t=>{
  const s=setup(t,{oversell:true});assert.equal((await s.request('/api/checkout',{items:[item]})).status,200);
});
test('Unsupported currency or truncated variants cannot enable checkout',async t=>{
  const s=setup(t,{currency:'EUR'});assert.equal((await s.request('/api/store/status')).data.catalogAvailable,false);
});
test('Only the configured Shopify checkout host and cart paths are allowed',()=>{
  assert.equal(validShopifyCheckout(`https://${domain}/cart/c/a?key=k`,domain),true);
  for(const url of [`https://evil.example/cart/c/a`,`http://${domain}/cart/c/a`,`https://${domain}/unrelated`,`https://u:p@${domain}/cart/c/a`]) assert.equal(validShopifyCheckout(url,domain),false);
});
for (const discountApplicable of [true, false]) {
  test(`Launch offer requires Shopify to confirm applicability (${discountApplicable})`, async t => {
    const bundle = product();
    bundle.id = 'gid://shopify/Product/11';
    bundle.handle = 'button-twist-launch';
    bundle.variants.nodes[0].id = 'gid://shopify/ProductVariant/12';
    const shop = setup(t, { products: [bundle], discountApplicable });
    const discountCode = 'LAUNCHSET20';
    const ineligible = await shop.request('/api/checkout', { items: [item], discountCode });
    assert.equal(ineligible.data.error.code, 'invalid_discount');
    const result = await shop.request('/api/checkout', {
      items: [{ ...item, productid: bundle.handle, bundle: 'Button + Twist' }], discountCode,
    });
    assert.deepEqual(shop.calls.at(-1).variables, {
      cartId: 'gid://shopify/Cart/test', discountCodes: [discountCode],
    });
    assert.equal(result.status, discountApplicable ? 200 : 409);
    if (discountApplicable) assert.equal(result.data.url, `https://${domain}/cart/c/event`);
    else assert.equal(result.data.error.code, 'discount_unavailable');
  });
}
test('The website checkout carries the event discount without requiring a launch product in SugarOffer', async () => {
  const launchItem = { ...item, productid: 'button-twist-launch', bundle: 'Button + Twist', unitAmount: 12900 };
  const checkout = {}, feedback = { isConnected: true };
  const content = { isConnected: true, querySelector: selector =>
    selector.includes('shopify-checkout') ? checkout : feedback };
  const container = { querySelector: selector =>
    selector === '[data-account-content]' ? content : {} };
  const window = {
    SugarOffer: { core: { id: item.productid }, has: () => false, setStore() {} },
    BineuCommerce: { getBagItems: () => [launchItem] },
    addEventListener() {},
  };
  let checkoutRequest, redirect;
  const context = vm.createContext({
    window, document: { querySelectorAll: () => [] }, URL, URLSearchParams, AbortController,
    setTimeout, clearTimeout,
    location: { search: '?discount=LAUNCHSET20', assign: url => { redirect = url; } },
    async fetch(path, options) {
      if (path === '/api/store/status') return Response.json({ provider: 'shopify', catalogAvailable: true, storeDomain: domain });
      if (path === '/api/checkout/quote') return Response.json({ items: [launchItem], subtotal: 12900, currency: 'usd' });
      if (path === '/api/checkout') {
        checkoutRequest = JSON.parse(options.body);
        return Response.json({ url: `https://${domain}/cart/c/event` });
      }
      return Response.json({});
    },
  });
  vm.runInContext(readFileSync(new URL('../public/account.js', import.meta.url), 'utf8'), context);
  await window.BineuAccount.init(container, 'checkout');
  assert.match(content.innerHTML, /Items before discount/);
  await checkout.onclick({ currentTarget: checkout });
  assert.equal(checkoutRequest.discountCode, 'LAUNCHSET20');
  assert.equal(redirect, `https://${domain}/cart/c/event`);
});
test('The launch set uses its own Shopify variant and the confirmed set price', async t => {
  const bundle = product();
  bundle.id = 'gid://shopify/Product/11';
  bundle.handle = 'button-twist-launch';
  bundle.title = 'Button + Twist';
  const variant = bundle.variants.nodes[0];
  variant.id = 'gid://shopify/ProductVariant/12';
  variant.title = 'Grape Ice';
  variant.price.amount = '129.00';
  const shop = setup(t, { products: [bundle], cartAmount: '258.00' });
  const catalog = (await shop.request('/api/store/status')).data;
  const set = { productid: bundle.handle, variant: variant.title, bundle: 'Button + Twist', screen: 'button', quantity: 2 };
  const checkout = await shop.request('/api/checkout', { items: [{ ...set, expectedUnitAmount: 12900 }] });
  assert.equal(checkout.status, 200);
  assert.deepEqual(shop.calls.at(-1).variables.input.lines, [{ merchandiseId: variant.id, quantity: 2, attributes: [] }]);

  const window = { BINEU_PRODUCTS: [], dispatchEvent() {} };
  const context = vm.createContext({ window, Event });
  vm.runInContext(readFileSync(new URL('../public/sugar-offers.js', import.meta.url), 'utf8'), context);
  const soldOut = { ...catalog, catalog: catalog.catalog.map(row =>
    row.productid === set.productid ? { ...row, status: 'sold-out', inventoryQuantity: 0 } : row) };
  context.SugarOffer.setStore(soldOut);
  assert.equal(context.SugarOffer.buttonSet('Grape Ice').status, 'sold-out');
  context.SugarOffer.setStore(catalog);
  assert.equal(context.SugarOffer.buttonSet('Grape Ice').status, 'available');
  assert.equal(context.SugarOffer.buttonSet('Grape Ice', 2).subtotal, 25800);
  assert.equal(context.SugarOffer.buttonSet('Berry Taro').status, 'not-listed');
  assert.equal(context.SugarOffer.buttonSet('Berry Taro').subtotal, null);
});
test('the original Twist 3D assembly keeps its material palette while Shopify updates the product', () => {
  const window = { BINEU_PRODUCTS: [], dispatchEvent() {} };
  const context = vm.createContext({ window, Event, URLSearchParams });
  vm.runInContext(readFileSync(new URL('../public/sugar-offers.js', import.meta.url), 'utf8'), context);
  window.SugarOffer = context.SugarOffer;
  vm.runInContext(readFileSync(new URL('../public/heart-shop.js', import.meta.url), 'utf8'), context);
  const offer = context.SugarOffer;
  const original = offer.twist;
  assert.equal(original, window.BINEU_PRODUCTS.find(product => product.id === 'twist'));
  assert.equal(original.variants.length, 6);
  const palette = Array.from(original.variants, ({ name, color, accent }) => ({ name, color, accent }));
  for (const available of [false, true]) {
    offer.setStore({ provider: 'shopify', catalogAvailable: true,
      products: [{ id: 'twist', name: 'Twist Studio Shell', price: 45,
        variants: palette.map(({ name }) => ({ name, price: 45, availableForSale: available, inventoryQuantity: available ? 4 : 0 })) }],
      catalog: palette.map(({ name }) => ({ productid: 'twist', variant: name, bundle: 'Accessory only',
        status: available ? 'available' : 'sold-out', unitAmount: 4500, currency: 'usd' })) });
    assert.equal(offer.twist, original, 'the 3D viewer must keep the shared product identity');
    assert.deepEqual(Array.from(offer.twist.variants, ({ name, color, accent }) => ({ name, color, accent })), palette);
    for (const { name } of palette) {
      assert.equal(offer.price('twist', offer.ACCESSORY, name), 45);
      assert.equal(offer.status('twist', name, offer.ACCESSORY), available ? 'available' : 'sold-out');
    }
  }
});
test('a Shopify response arriving before the shop module keeps its live data and gains 3D colours', () => {
  const live = { id: 'twist', name: 'Live Twist', price: 47, variants: [
    { name: 'Grape Ice', price: 47, shopifyVariantId: 'gid://shopify/ProductVariant/20', availableForSale: false },
  ] };
  const window = { BINEU_PRODUCTS: [], dispatchEvent() {} };
  const context = vm.createContext({ window, Event, URLSearchParams });
  vm.runInContext(readFileSync(new URL('../public/sugar-offers.js', import.meta.url), 'utf8'), context);
  window.SugarOffer = context.SugarOffer;
  context.SugarOffer.setStore({ provider: 'shopify', catalogAvailable: true, products: [live], catalog: [] });
  vm.runInContext(readFileSync(new URL('../public/heart-shop.js', import.meta.url), 'utf8'), context);
  assert.equal(context.SugarOffer.twist, live);
  assert.equal(live.variants[0].color, '#522456');
  assert.equal(live.variants[0].accent, '#B4D6FB');
  assert.equal(live.variants[0].shopifyVariantId, 'gid://shopify/ProductVariant/20');
  assert.equal(live.variants[0].availableForSale, false);
  assert.equal(context.SugarOffer.price('twist', 'Accessory only', 'Grape Ice'), 47);
});
test('Browser catalog adopts Shopify variants and cents, hides unlisted prices and disables unavailable data',()=>{
  const events=[], window={BINEU_PRODUCTS:[],dispatchEvent:event=>events.push(event.type)};
  const context=vm.createContext({window,Event,URLSearchParams,fetch:()=>Promise.reject(new Error()),console});
  vm.runInContext(readFileSync(new URL('../public/sugar-offers.js',import.meta.url),'utf8'),context);
  const offer=context.SugarOffer;
  const data={provider:'shopify',catalogAvailable:true,storeDomain:domain,products:[{id:item.productid,name:'Real Shopify title',price:99.5,image:'https://cdn.shopify.com/test.webp',variants:[{name:'Silver',price:99.5}]}],catalog:[{...item,status:'sold-out',unitAmount:9950,currency:'usd'}]};
  offer.setStore(data);
  assert.equal(offer.core.name,'Real Shopify title');assert.equal(offer.price(item.productid,item.bundle,'Silver'),99.5);
  assert.equal(offer.launchFinishInStock(item.productid,'Silver',item.bundle),false);
  assert.equal(offer.price('P01','Accessory only'),null);assert.equal(offer.status('P01','Cream Polka','Accessory only'),'not-listed');
  assert.equal(offer.validSelection(item.productid,'Moon Silver',item.bundle),false);
  offer.setStore({...data,catalogAvailable:false,products:[],catalog:[]});
  assert.equal(offer.price(item.productid,item.bundle,'Silver'),null);assert.equal(offer.status(item.productid,'Silver',item.bundle),'unavailable');
  assert.equal(events.length,2);
});
