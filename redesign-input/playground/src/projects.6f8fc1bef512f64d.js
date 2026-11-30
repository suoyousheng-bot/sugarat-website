import {createPlayStore,localizeSample} from '/playground/src/play-store.94156e8443a3aa42.js';
import {initPlayPage, english, modal, escapeHTML} from '/playground/src/play-ui.c25e620f56b47bac.js';

const messages = {
  en:{
    viewProjects:'Community projects', projectsIntro:'A screen you can program, a Shell you can sew, or a piece made with both. Explore what people make for their Button.',
    browseProjects:'Browse projects', shareProject:'Share a project', sharedProjects:'Shared projects', loadProjects:'More projects', missingWish:'This wish is no longer public.',unlinkWish:'Continue as an independent project',storageBusy:'Photo storage is temporarily unavailable. Retry or remove the photo to publish.',copyLink:'Copy project link',copied:'Project link copied.',manualCopy:'Select the link to copy it.',sourceKind:'Source project',openMaterials:'See shared materials',wishes:'Wish board', allProjects:'All', code:'Code', craft:'Craft', both:'Craft + code',
    studioFeature:'From the Sugar At studio',featuredCopy:'Meet the makers of the ribbon corsage', formPurpose:'Give your work a page of its own. You decide how people can use it and who gets credited.',
    publicName:'Your public name', projectTitle:'Project title',projectDesc:'Tell us about the piece',projectKind:'What did you make?',craftChoice:'Craft · a Shell or wearable',codeChoice:'Code · a Sugar Bit or firmware',bothChoice:'Craft + code · a complete piece',
    coverPhoto:'Cover photo (optional)',coverHint:'JPG, PNG or WebP. Your photo will appear on the public project page.',coverAlt:'Describe what the photo shows',clearPhoto:'Remove photo',processingPhoto:'Preparing photo…',invalidPhoto:'Choose a JPG, PNG or WebP under 8 MB.',photoFailed:'This photo could not be prepared. Try a different image.',
    otherCredits:'Credit the makers (optional)',craftCredit:'Craft by',codeCredit:'Code by',participation:'How can others take part?',shareDiy:'Share how to make it',acceptCommissions:'Accept commission inquiries',commissionLink:'Your public commission page',commissionHint:'Link a public inquiry form, shop or maker profile where people can contact you.',
    sourceCraft:'Public tutorial or pattern link',sourceCode:'Public source code link',sourceBoth:'Public project link with instructions and source',projectLicense:'Terms for your shared materials',pickLicense:'Choose terms',makerTerms:'Maker’s terms at the link',publicRights:'I can share this work, its credits, photo and links publicly under the terms shown.',withdrawNote:'This browser keeps the key to withdraw your project.',
    publishSource:'Publish project',loading:'Loading projects…',empty:'You can be the first to share a project here.',emptyFilter:'No projects in this category yet.',emptyWish:'This wish is waiting for its first project.',unavailable:'The public project service is temporarily unavailable.',retry:'Try again',loadError:'More projects could not be loaded.',publishing:'Publishing…',published:'Your project is public.',temporaryKey:'Removal access is available in this tab only.',
    publishError:'Your project could not be published. Your entries are still here.',tooMany:'Too many requests. Please try again later.',rejected:'Check your project details and that your links lead to public HTTPS pages.',invalidOptions:'Choose at least one way people can take part.',
    diyCode:'View source code',diyCraft:'Open the making guide',diyBoth:'See the guide and source',commissionAction:'Ask the maker',askWish:'Make a wish for this piece',remove:'Withdraw',removeTitle:'Withdraw this project?',confirmRemove:'Remove the public listing',removeHint:'Your project page will be removed from the community. Files stored at your own links will stay there.',
    cancel:'Cancel',removed:'Project withdrawn.',removeError:'The project could not be withdrawn. Please retry.',results:'projects shown',oneResult:'project shown',library:'Explore the play library',viewProject:'View project',notFound:'This project is no longer available.',loadDetailError:'This project could not be loaded.',backProjects:'All community projects',by:'Shared by',makers:'Maker credits',wishContext:'In response to a wish',viewWish:'View the original wish',communityHome:'Community',openCommunity:'Open source',viewPublished:'Open your project',terms:'Sharing terms'
  },
  'zh-CN':{
    viewProjects:'社区作品',projectsIntro:'为 Button 编一个屏幕玩法，缝一个外壳，或把两样组合成一件作品。看看大家是怎么做的。',
    browseProjects:'浏览作品',shareProject:'分享作品',sharedProjects:'大家的作品',loadProjects:'更多作品',missingWish:'这个愿望已撤下。',unlinkWish:'作为独立作品继续发布',storageBusy:'照片存储暂时无法连接。可重试或移除照片后发布。',copyLink:'复制作品链接',copied:'已复制作品链接。',manualCopy:'请选择并复制下方链接。',sourceKind:'分享资料',openMaterials:'查看分享资料',wishes:'愿望墙',allProjects:'全部',code:'程序',craft:'手工',both:'手工与程序',
    studioFeature:'来自 Sugar At 工作室',featuredCopy:'认识这枚丝带胸花的制作者',formPurpose:'为你的作品建一个专属页面。你来决定如何署名，以及大家可以怎样参与。',
    publicName:'你的公开署名',projectTitle:'作品名称',projectDesc:'介绍一下这件作品',projectKind:'你做了什么？',craftChoice:'手工 · 外壳或可穿戴配饰',codeChoice:'程序 · Sugar Bit 或固件',bothChoice:'手工与程序 · 一件完整作品',
    coverPhoto:'封面照片（选填）',coverHint:'支持 JPG、PNG 或 WebP。照片将展示在公开作品页。',coverAlt:'请描述照片里的作品',clearPhoto:'移除照片',processingPhoto:'正在处理照片…',invalidPhoto:'请选择 8 MB 以内的 JPG、PNG 或 WebP 照片。',photoFailed:'照片处理失败，请换一张再试。',
    otherCredits:'为制作者署名（选填）',craftCredit:'手工制作',codeCredit:'程序制作',participation:'大家可以怎样参与？',shareDiy:'分享制作方法',acceptCommissions:'接受定制咨询',commissionLink:'你的公开定制咨询页面',commissionHint:'填写顾客可以联系到你的公开表单、工作室或店铺网址。',
    sourceCraft:'公开教程或纸样链接',sourceCode:'公开源码链接',sourceBoth:'含制作指南和源码的公开作品链接',projectLicense:'分享资料的使用条款',pickLicense:'选择使用条款',makerTerms:'按链接中的创作者条款使用',publicRights:'我有权按上述条款公开作品、署名、照片及链接，并同意发布。',withdrawNote:'请使用当前浏览器撤下自己发布的作品。',
    publishSource:'发布作品',loading:'正在载入作品…',empty:'你可以在这里分享第一件作品。',emptyFilter:'这个分类还没有作品。',emptyWish:'这个愿望正等着第一件回应它的作品。',unavailable:'公开作品服务暂时无法连接。',retry:'重试',loadError:'未能载入更多作品。',publishing:'正在发布…',published:'你的作品已公开。',temporaryKey:'仅可在本标签页撤回这次发布。',
    publishError:'作品未能发布，你填写的内容已保留。',tooMany:'请求过多，请稍后重试。',rejected:'请核对作品资料和公开的 HTTPS 链接。',invalidOptions:'请至少选择一种参与方式。',
    diyCode:'查看源码',diyCraft:'查看制作教程',diyBoth:'查看教程和源码',commissionAction:'联系制作者',askWish:'为这件作品许愿',remove:'撤回',removeTitle:'撤回这件作品？',confirmRemove:'撤下公开作品',removeHint:'社区会移除这件作品的公开页面。你在其他网站保存的文件会保留。',cancel:'取消',removed:'作品已撤回。',removeError:'作品未能撤回，请重试。',
    results:'件作品',oneResult:'件作品',library:'浏览玩法库',viewProject:'查看作品',notFound:'这件作品已不存在。',loadDetailError:'未能载入这件作品。',backProjects:'全部社区作品',by:'发布者',makers:'制作者署名',wishContext:'回应一个愿望',viewWish:'查看原愿望',communityHome:'社区',openCommunity:'开源',viewPublished:'打开你的作品页',terms:'分享条款'
  }
};
const msg = key => messages[english()?'en':'zh-CN'][key];
const api = '/api/community/contributions';
const ownerPrefix = 'sugarat-public-project-owner-v1:';
const licenses = ['MIT','Apache-2.0','GPL-3.0-only','BSD-3-Clause','CC0-1.0','CC-BY-4.0','CERN-OHL-S-2.0','MPL-2.0'];
const form = document.querySelector('#contribution-form'), listStatus = document.querySelector('#list-status'), submitStatus = document.querySelector('#submit-status');
let entries = [], owners = [], nextCursor = null, mode = 'loading', submitState = '', saving = false, generation = 0;
let ephemeral = false;
function refreshOwners(){
  try{
    const recovered = [];
    for(let i=0;i<localStorage.length;i++){
      const key=localStorage.key(i);
      if(!key?.startsWith(ownerPrefix))continue;
      try{
        const record=JSON.parse(localStorage.getItem(key));
        if(record && typeof record.submissionId==='string' && typeof record.ownerToken==='string') recovered.push(record);
      }catch{/* Ignore unrelated or malformed entries. */}
    }
    if(!ephemeral) owners = recovered;
  }catch{/* Removal access still works in this tab when storage is blocked. */}
}
refreshOwners();
function saveOwner(owner){
  try{localStorage.setItem(ownerPrefix+owner.submissionId,JSON.stringify(owner));}
  catch{ephemeral=true;}
}
function forgetOwner(owner){
  owners=owners.filter(item=>item.submissionId!==owner.submissionId);
  try{localStorage.removeItem(ownerPrefix+owner.submissionId);}catch{}
}
function ownerFor(id){return owners.find(owner=>owner.id===id);}
const node = (tag,text,cls) => {
  const result=document.createElement(tag);
  if(text!==undefined) result.textContent=text;
  if(cls) result.className=cls;
  return result;
};
function protectedSource(value){
  try{const url=new URL(value);return url.protocol==='https:' ? url.href : '';}catch{return '';}
}
async function request(url, payload){
  const response = await fetch(url, {
    method:payload?'POST':'GET',cache:'no-store',credentials:'same-origin',
    headers:payload?{'Content-Type':'application/json','Accept':'application/json'}:{'Accept':'application/json'},
    body:payload?JSON.stringify(payload):undefined,
    signal:AbortSignal.timeout(15000)
  });
  if(!response.ok){const error=new Error('api');error.status=response.status;
    try{error.code=(await response.json())?.error?.code;}catch{}
    throw error;
  }
  if(!response.headers.get('content-type')?.includes('application/json')) throw new Error('unavailable');
  return response.json();
}
const listingPath = '/playground/projects.html';
const query = new URLSearchParams(location.search);
const kinds = ['craft','code','both'];
const activeKind = kinds.includes(query.get('kind')) ? query.get('kind') : 'all';
const isId = value => typeof value === 'string' && /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(value);
let wishId = isId(query.get('wishId')) ? query.get('wishId') : '';
let wishTitle='',wishMissing=false;
const detailId = query.get('id');
const listingUrl = (kind = 'all', hash = '', includeWish = true) => {
  const u = new URL(listingPath, location.origin);
  if(kind!=='all')u.searchParams.set('kind',kind);
  if(wishId && includeWish)u.searchParams.set('wishId',wishId);
  return u.pathname+u.search+hash;
};
const permalink = id => listingPath+'?id='+encodeURIComponent(id);
let publishedId = '';
let detail = null, detailState = 'loading', coverData = '', coverState = '', photoBusy = false, photoRevision = 0;
const coverFile = form.elements.coverFile;
const directory = document.querySelector('#project-directory'), detailSection=document.querySelector('#project-detail');
const link = (label,href,cls) => {
  const a=node('a',label,cls); a.href=href; return a;
};
const externalLink = (label,href) => {
  const a=link(label,href,'button secondary'); a.target='_blank'; a.rel='noopener noreferrer ugc nofollow';return a;
};
const terms = value => value==='Maker terms' ? msg('makerTerms') : value;
function coverUrl(project){
  if(!project.coverUrl)return '';
  try{
    const url=new URL(project.coverUrl,location.origin);
    return url.origin===location.origin && url.pathname.startsWith('/api/community/contributions/') ? url.pathname+url.search : '';
  }catch{return '';}
}
function coverImage(project,css){
  const image=node('img',undefined,css);
  image.alt=project.coverAlt || project.title;
  image.loading='lazy'; image.decoding='async'; image.src=coverUrl(project);
  image.addEventListener('error',()=>{ const card=image.closest('.card-with-cover'); if(card)card.classList.remove('card-with-cover'); const hero=image.closest('.detail-hero');if(hero)hero.classList.add('single');image.parentElement?.remove(); },{once:true});
  return image;
}
function wishLink(id){
  return link(msg('viewWish'),'/#/wish?id='+encodeURIComponent(id));
}
function projectButtons(project,includeDetail){
  const links=node('div',undefined,'project-links');
  if(includeDetail)links.append(link(msg('viewProject'),permalink(project.id),'button secondary'));
  else {
    const diy=protectedSource(project.sourceUrl);
    if(project.shareDiy!==false && diy){
      const label=project.kind==='craft'?'diyCraft':project.kind==='both'?'diyBoth':project.kind==='code'?'diyCode':'openMaterials';
      links.append(externalLink(msg(label),diy));
    }
    const commission=protectedSource(project.commissionUrl);
    if(project.acceptCommissions && commission)links.append(externalLink(msg('commissionAction'),commission));
  }
  if(ownerFor(project.id)){
    const b=node('button',msg('remove'),'button quiet');b.type='button';b.addEventListener('click',()=>withdraw(project));links.append(b);
  }
  return links;
}
function projectMeta(project){
  const meta=node('div',undefined,'project-meta');
  meta.append(node('span',msg(kinds.includes(project.kind)?project.kind:'sourceKind')));
  const date=new Date(project.createdAt);
  if(Number.isFinite(date.getTime())){
    const t=node('time',new Intl.DateTimeFormat(english()?'en-US':'zh-CN',{month:'short',day:'numeric',year:'numeric'}).format(date));
    t.dateTime=date.toISOString();meta.append(t);
  }
  return meta;
}
function renderEntries(){
  const container=document.querySelector('#project-entries');container.replaceChildren();
  document.querySelectorAll('[data-kind-filter]').forEach(a=>{
    const selected=a.dataset.kindFilter===activeKind;
    a.setAttribute('aria-current',String(selected));a.href=listingUrl(a.dataset.kindFilter,'#browse');
  });
  document.querySelector('#featured-work').hidden=Boolean(wishId);
  for(const project of entries){
    const article=node('article',undefined,'public-project'),info=node('div',undefined,'project-info');
    if(coverUrl(project)){
      article.classList.add('card-with-cover');
      const a=link('',permalink(project.id));a.append(coverImage(project,'project-entries-cover'));a.setAttribute('aria-label',project.title);info.append(a);
    }
    const body=node('div'),heading=node('h3');heading.append(link(project.title,permalink(project.id),'project-title-link'));
    const p=node('p',project.description.length>210?project.description.slice(0,207)+'…':project.description);
    body.append(projectMeta(project),heading,node('p',msg('by')+' '+project.author,'project-byline'),p);
    info.append(body);article.append(info,projectButtons(project,true));container.append(article);
  }
  listStatus.replaceChildren();
  const message=mode==='ready' ? (entries.length ? entries.length+' '+msg(entries.length===1?'oneResult':'results') : msg(wishId?'emptyWish':activeKind==='all'?'empty':'emptyFilter')) : msg(mode);
  listStatus.append(node('span',message));
  if(mode==='unavailable'||mode==='loadError'){
    const button=node('button',msg('retry'),'button quiet');button.type='button';button.onclick=()=>load(mode==='loadError'&&Boolean(nextCursor));listStatus.append(button);
  }
  const more=document.querySelector('#more-projects');more.hidden=!nextCursor;more.disabled=mode==='loading';
}
async function load(append){
  const token=++generation;
  mode='loading';renderEntries();
  try{
    const params=new URLSearchParams();
    if(activeKind!=='all')params.set('kind',activeKind);
    if(wishId)params.set('wishId',wishId);
    if(append && nextCursor)params.set('cursor',nextCursor);
    const data=await request(api+(params.size?'?'+params:''));
    if(token!==generation)return;
    if(data.available!==true || !Array.isArray(data.entries))throw Error('unavailable');
    const merged=append?[...entries,...data.entries]:data.entries;
    entries=[...new Map(merged.map(p=>[p.id,p])).values()];
    nextCursor=data.nextCursor||null;mode='ready';
  }catch{
    if(token!==generation)return;
    mode=entries.length?'loadError':'unavailable';
  }
  renderEntries();
}
function renderDetail(){
  detailSection.replaceChildren(link(msg('backProjects'),listingUrl('all','#browse',false)));
  if(!detail){
    detailSection.append(node('h1',msg(detailState==='loading'?'loading':detailState)));
    if(detailState==='loadDetailError'){
      const b=node('button',msg('retry'),'button secondary');b.onclick=loadDetail;detailSection.append(b);
    }
    return;
  }
  const project=detail;
  document.title=project.title+' — Sugar At';
  const hero=node('div',undefined,coverUrl(project)?'detail-hero':'detail-hero single');
  if(coverUrl(project)){
    const f=node('figure');f.append(coverImage(project,'project-photo'));hero.append(f);
  }
  const content=node('div');
  content.append(projectMeta(project),node('h1',project.title),node('p',msg('by')+' '+project.author,'detail-byline'),node('p',project.description,'detail-description'));
  const credits=[['craftCredit',project.craftCredit],['codeCredit',project.codeCredit]].filter(([,credit])=>credit);
  if(credits.length){
    content.append(node('h2',msg('makers')));
    const dl=node('dl',undefined,'project-credits');
    for(const [role,credit] of credits){const group=node('div',undefined,'detail-credit');group.append(node('dt',msg(role)),node('dd',credit));dl.append(group);}
    content.append(dl);
  }
  if(project.license)content.append(node('p',msg('terms')+' · '+terms(project.license),'detail-byline'));
  content.append(projectButtons(project,false));
  const copy=node('button',msg('copyLink'),'button quiet');copy.type='button';
  const feedback=node('div',undefined,'project-link-feedback');feedback.setAttribute('role','status');
  copy.addEventListener('click',async()=>{
    const url=new URL('/made/'+project.id,location.origin).href;
    try{await navigator.clipboard.writeText(url);feedback.textContent=msg('copied');}
    catch{
      const field=node('input');field.readOnly=true;field.value=url;field.setAttribute('aria-label',msg('copyLink'));
      feedback.replaceChildren(document.createTextNode(msg('manualCopy')+' '),field);field.focus();field.select();
    }
  });
  content.append(copy,feedback);
  if(project.wishId)content.append(wishLink(project.wishId));
  const requestWish=node('p',undefined,'project-wish-back');requestWish.append(link(msg('askWish'),'/#/wish?fromProject='+encodeURIComponent(project.id)));content.append(requestWish);
  hero.append(content);detailSection.append(hero);
}
async function loadDetail(){
  detailState='loading';renderDetail();
  if(!isId(detailId)){detailState='notFound';renderDetail();return;}
  try{const data=await request(api+'/'+encodeURIComponent(detailId));detail=data.entry;if(!detail)throw Error('unavailable');}
  catch(error){detailState=error.status===404?'notFound':'loadDetailError';}
  renderDetail();
}
function renderWishContext(){
  for(const id of ['browse-wish','compose-wish']){
    const el=document.getElementById(id);el.hidden=!wishId;
    if(!wishId)continue;
    if(wishMissing){
      el.replaceChildren(document.createTextNode(msg('missingWish')+' '));
      const b=node('button',msg('unlinkWish'),'button quiet');b.type='button';
      b.addEventListener('click',()=>{
        wishId='';wishTitle='';wishMissing=false;
        const u=new URL(location.href);u.searchParams.delete('wishId');history.replaceState(null,'',u);
        renderWishContext();setSubmitStatus('');load(false);
      });
      el.append(b);
    }else{
      const a=wishLink(wishId);if(wishTitle)a.textContent=wishTitle;
      el.replaceChildren(document.createTextNode(msg('wishContext')+' · '),a);
    }
  }
}
async function getWishTitle(){
  if(!wishId)return;
  const requested=wishId;
  try{const data=await request('/api/community/wishes/'+encodeURIComponent(requested));
    if(requested===wishId)wishTitle=data.wish?.title||'';
  }catch(error){if(requested===wishId && error.status===404)wishMissing=true;}
  renderWishContext();
}
function newOwner(fingerprint){
  refreshOwners();
  const existing = owners.find(owner=>owner.fingerprint === fingerprint && !owner.id);
  if(existing) return existing;
  const token=Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');
  const nonce = Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
  const owner={submissionId:nonce,ownerToken:token,fingerprint};
  owners.push(owner);saveOwner(owner);return owner;
}
function setSubmitStatus(status){
  submitState=status;
  submitStatus.replaceChildren();
  if(status)submitStatus.append(document.createTextNode(msg(status)+(status==='published'&&ephemeral?' '+msg('temporaryKey'):'')));
  if(status==='published' && publishedId)submitStatus.append(' ',link(msg('viewPublished'),permalink(publishedId)));
}
function updateCover(){
  const preview=document.getElementById('cover-preview'),alt=document.getElementById('cover-alt'),status=document.getElementById('cover-status');
  preview.hidden=!coverData&&!coverFile.value;alt.hidden=!coverData;preview.querySelector('img').hidden=!coverData;
  if(coverData)preview.querySelector('img').src=coverData;else preview.querySelector('img').removeAttribute('src');
  form.elements.coverAlt.required=Boolean(coverData);form.elements.coverAlt.disabled=!coverData;
  status.hidden=!coverState;status.textContent=coverState?msg(coverState):'';
  coverFile.setCustomValidity(['invalidPhoto','photoFailed'].includes(coverState)?msg(coverState):'');
  form.querySelector('button[type=submit]').disabled=saving||photoBusy;
}
function clearCover(){
  photoRevision++;photoBusy=false;coverFile.value='';coverState='';coverData='';
  form.elements.coverAlt.value='';updateCover();
}
async function prepareCover(file){
  if(!file){clearCover();return;}
  const revision=++photoRevision;
  coverData='';form.elements.coverAlt.value='';coverState='processingPhoto';photoBusy=true;updateCover();
  if(!['image/jpeg','image/webp','image/png'].includes(file.type)||file.size>8*1024*1024){
    photoBusy=false;coverState='invalidPhoto';updateCover();return;
  }
  const objectUrl=URL.createObjectURL(file);
  try{
    const img=new Image();img.src=objectUrl;await img.decode();
    if(img.naturalWidth*img.naturalHeight>48000000)throw Error('size');
    const canvas=document.createElement('canvas');const ctx=canvas.getContext('2d',{alpha:false});
    let maxSide=Math.min(760,Math.max(img.naturalWidth,img.naturalHeight)),encoded='';
    do {
      const ratio=maxSide/Math.max(img.naturalWidth,img.naturalHeight);
      canvas.width=Math.max(1,Math.round(img.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(img.naturalHeight*ratio));
      ctx.fillStyle='#ffffff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
      encoded=canvas.toDataURL('image/webp',.78);
      if(!encoded.startsWith('data:image/webp;base64,'))throw Error('format');
      if(encoded.length<=98000)break;
      maxSide=Math.floor(maxSide*.76);
    } while(maxSide>=150);
    if(!encoded || encoded.length>98000)throw Error('size');
    if(revision===photoRevision){coverData=encoded;coverState='';}
  }catch{if(revision===photoRevision)coverState='photoFailed';}
  finally{URL.revokeObjectURL(objectUrl);if(revision===photoRevision){photoBusy=false;updateCover();}}
}
function syncFields(){
  const fields=form.elements,kind=fields.kind.value;
  const diy=fields.shareDiy.checked,commission=fields.acceptCommissions.checked;
  fields.shareDiy.setCustomValidity(diy||commission?'':msg('invalidOptions'));
  document.querySelector('#source-field').hidden=document.querySelector('#license-field').hidden=!diy;
  fields.sourceUrl.required=fields.license.required=diy;
  fields.sourceUrl.disabled=fields.license.disabled=!diy;
  document.querySelector('[data-source-label]').textContent=msg(kind==='craft'?'sourceCraft':kind==='code'?'sourceCode':'sourceBoth');
  document.querySelector('#commission-field').hidden=!commission;
  fields.commissionUrl.required=commission;fields.commissionUrl.disabled=!commission;
  const makerOption=fields.license.querySelector('[value="Maker terms"]');
  makerOption.hidden=makerOption.disabled=kind!=='craft';makerOption.textContent=msg('makerTerms');
  if(kind!=='craft' && fields.license.value==='Maker terms')fields.license.value='';
  if(kind==='craft' && !fields.license.value)fields.license.value='Maker terms';
  document.querySelectorAll('[data-credit]').forEach(label=>{
    label.hidden=kind!=='both'&&label.dataset.credit!==kind;
    label.querySelector('input').disabled=label.hidden;
  });
  updateCover();
}
form.addEventListener('submit',async event=>{
  event.preventDefault();if(saving||photoBusy||!form.reportValidity())return;
  if(wishMissing){setSubmitStatus('missingWish');renderWishContext();document.querySelector('#compose-wish button')?.focus();return;}
  const fields=form.elements,diy=fields.shareDiy.checked,commission=fields.acceptCommissions.checked;
  const sourceUrl=diy?protectedSource(fields.sourceUrl.value):'',commissionUrl=commission?protectedSource(fields.commissionUrl.value):'';
  if((diy && !sourceUrl)||(commission && !commissionUrl)){setSubmitStatus('rejected');return;}
  const project={
    kind:fields.kind.value,author:fields.author.value.trim(),title:fields.title.value.trim(),description:fields.description.value.trim(),
    shareDiy:diy,acceptCommissions:commission,sourceUrl,commissionUrl,license:diy?fields.license.value:'',
    craftCredit:fields.craftCredit.disabled?'':fields.craftCredit.value.trim(),codeCredit:fields.codeCredit.disabled?'':fields.codeCredit.value.trim(),
    consent:fields.consent.checked
  };
  if(wishId)project.wishId=wishId;
  if(coverData){project.coverData=coverData;project.coverAlt=fields.coverAlt.value.trim();}
  if(!project.author||!project.title||!project.description||(coverData&&!project.coverAlt)){setSubmitStatus('rejected');return;}
  saving=true;form.querySelector('button[type=submit]').disabled=true;setSubmitStatus('publishing');
  try{
    const buffer=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(project)));
    const fingerprint=Array.from(new Uint8Array(buffer),n=>n.toString(16).padStart(2,'0')).join('');
    const owner=newOwner(fingerprint);
    const response=await request(api,{...project,submissionId:owner.submissionId,ownerToken:owner.ownerToken});
    if(response.received!==true || typeof response.id!=='string')throw Error('unavailable');
    owner.id=response.id;delete owner.fingerprint;saveOwner(owner);publishedId=response.id;
    form.reset();clearCover();syncFields();await load(false);setSubmitStatus('published');
  }catch(err){
    if(err.code==='invalid_wish'){wishMissing=true;renderWishContext();}
    setSubmitStatus(err.code==='invalid_wish'?'missingWish':err.code==='cover_unavailable'?'storageBusy':err.status===429?'tooMany':err.status===400?'rejected':err.status===503||err.message==='unavailable'?'unavailable':'publishError');
  }finally{saving=false;updateCover();}
});
async function withdraw(project){
  const owner=ownerFor(project.id);if(!owner)return;
  const dialog=modal(`<div class="dialog-content"><h2>${msg('removeTitle')}</h2><p>${escapeHTML(project.title)}</p><p class="muted">${msg('removeHint')}</p><div class="dialog-actions"><button type="button" class="button secondary" data-cancel>${msg('cancel')}</button><button type="button" class="button primary" data-confirm>${msg('confirmRemove')}</button></div><p role="status" data-feedback></p></div>`,'confirm-dialog');
  dialog.querySelector('[data-cancel]').onclick=()=>dialog.close();
  dialog.querySelector('[data-confirm]').onclick=async e=>{
    e.currentTarget.disabled=true;
    try{
      const response=await request(api+'/'+encodeURIComponent(project.id)+'/remove',{ownerToken:owner.ownerToken});
      if(response.removed!==true)throw Error('remove');
      forgetOwner(owner);dialog.close();
      if(detailId){detail=null;detailState='removed';renderDetail();}
      else {await load(false);setSubmitStatus('removed');}
    }catch{dialog.querySelector('[data-feedback]').textContent=msg('removeError');dialog.querySelector('[data-confirm]').disabled=false;}
  };
}
for(const license of ['Maker terms',...licenses])form.elements.license.add(new Option(license,license));
const draftId=query.get('play');
form.elements.kind.value=draftId?'code':activeKind==='all'?'craft':activeKind;
if(draftId){
  const draft = localizeSample(createPlayStore().get(draftId), english());
  if(draft){
    form.elements.title.value = draft.title;
    form.elements.description.value = draft.summary;
    form.elements.sourceUrl.value = draft.source || '';
    form.elements.license.value = ({mit:'MIT',apache:'Apache-2.0'})[draft.license] || '';
  }
}

coverFile.addEventListener('change',()=>prepareCover(coverFile.files[0]));
document.querySelector('[data-clear-cover]').addEventListener('click',clearCover);
for(const name of ['kind','shareDiy','acceptCommissions'])form.elements[name].addEventListener('change',syncFields);
window.addEventListener('storage',event=>{if(!event.key||event.key.startsWith(ownerPrefix)){refreshOwners();if(detailId)renderDetail();else renderEntries();}});
document.querySelector('#more-projects').addEventListener('click',()=>load(true));
function focusComposer(){
  if(!detailId && location.hash==='#submit')document.querySelector('#share-title').focus({preventScroll:true});
}
window.addEventListener('hashchange',focusComposer);
directory.hidden=detailId!==null;
detailSection.hidden=!directory.hidden;
function language(){
  document.querySelectorAll('[data-i18n]').forEach(el=>{if(msg(el.dataset.i18n))el.textContent=msg(el.dataset.i18n);});
  document.title=msg('viewProjects')+' — Sugar At';
  document.querySelector('[data-project-filters]').setAttribute('aria-label',english()?'Filter projects':'筛选作品');
  renderWishContext();syncFields();setSubmitStatus(submitState);
  if(detailId!==null)renderDetail();else renderEntries();
}
initPlayPage(language,'viewProjects');
if(detailId!==null)loadDetail();else {load(false);getWishTitle();focusComposer();}
