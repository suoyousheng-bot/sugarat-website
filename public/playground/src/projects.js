import {createPlayStore} from './play-store.js';
import {initPlayPage, modal, escapeHTML} from './play-ui.js';

const messages = {
  projectsShort:'Projects',viewProjects:'Community projects',projectsIntro:'Source files, build notes and designs shared by their makers.',
  browseProjects:'Browse projects',shareSource:'Share source',sharedProjects:'Shared projects',loadProjects:'More projects',
  formPurpose:'Share the source for a screen, an accessory pattern or a firmware experiment. The listing links directly to your work. This browser keeps the key to remove it later.',
  publicName:'Public name',projectTitle:'Project title',projectDesc:'What did you make?',projectSource:'Public source URL (HTTPS)',projectLicense:'License on your source',
  pickLicense:'Select a license',publicRights:'I have the right to share this work under the selected license. I agree to publish my name, project details and source link.',
  publishSource:'Publish project',loading:'Loading projects…',empty:'The collection is open for its first project.',unavailable:'The public project service is unavailable. You can still explore the play library and work on local drafts.',
  retry:'Try again',loadError:'Projects could not be loaded.',publishing:'Publishing…',published:'Your project is public.',temporaryKey:'Removal access is available in this tab only.',
  publishError:'Your project could not be published. Your entries are still here.',tooMany:'Too many requests. Please try again later.',
  rejected:'Check the form and the public source link.',openSource:'View source',remove:'Withdraw',removeTitle:'Withdraw this project?',
  confirmRemove:'Remove the public listing',removeHint:'The project will leave the community collection. Its original source stays at your link.',
  cancel:'Cancel',removed:'The project has been withdrawn.',removeError:'The project could not be withdrawn. Please retry.',results:'projects shown',oneResult:'project shown',library:'Explore the play library'
};
const msg = key => messages[key];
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
  if(!response.ok){const error=new Error('api');error.status=response.status;throw error;}
  if(!response.headers.get('content-type')?.includes('application/json')) throw new Error('unavailable');
  return response.json();
}
function renderEntries(){
  const container = document.querySelector('#project-entries');
  container.replaceChildren();
  for(const project of entries){
    const article=node('article',undefined,'public-project');
    const heading=node('h3',project.title);
    const source=protectedSource(project.sourceUrl);
    const meta=node('div',undefined,'project-meta');
    meta.append(node('span',project.author),node('span',project.license));
    const date = new Date(project.createdAt);
    if(Number.isFinite(date.getTime())) meta.append(node('time',new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric'}).format(date)));
    const info=node('div');
    info.append(meta,heading,node('p',project.description));
    const links=node('div',undefined,'project-links');
    if(source){const a=node('a',msg('openSource')+'','button secondary');a.href=source;a.target='_blank';a.rel='noopener noreferrer ugc nofollow';links.append(a);}
    if(ownerFor(project.id)){const b=node('button',msg('remove'),'button quiet');b.type='button';b.addEventListener('click',()=>withdraw(project));links.append(b);}
    article.append(info,links);container.append(article);
  }
  listStatus.replaceChildren();
  const message = mode==='ready' ? (entries.length ? entries.length+' '+msg(entries.length===1?'oneResult':'results') : msg('empty')) : msg(mode);
  listStatus.append(node('span',message));
  if(mode==='unavailable'||mode==='loadError'){
    const button=node('button',msg('retry'),'button quiet');button.type='button';button.addEventListener('click',()=>load(false));listStatus.append(button);
    const a=node('a',msg('library'),'button quiet');a.href='/playground/community.html';listStatus.append(a);
  }
  const more=document.querySelector('#more-projects');
  more.hidden=!nextCursor;more.disabled=mode==='loading';
}
async function load(append){
  const token=++generation;
  mode='loading';renderEntries();
  try{
    const data=await request(append ? api+'?cursor='+encodeURIComponent(nextCursor) : api);
    if(token!==generation)return;
    if(data.available!==true || !Array.isArray(data.entries)) throw new Error('unavailable');
    const merged=append?[...entries,...data.entries]:data.entries;
    entries=[...new Map(merged.map(p=>[p.id,p])).values()];
    nextCursor=data.nextCursor||null;mode='ready';
  }catch{
    if(token!==generation)return;
    mode=entries.length?'loadError':'unavailable';
  }
  renderEntries();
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
  submitStatus.textContent = status ? msg(status)+(status==='published'&&ephemeral?' '+msg('temporaryKey'):'') : '';
}
form.addEventListener('submit',async e=>{
  e.preventDefault();if(saving||!form.reportValidity())return;
  const data=Object.fromEntries(new FormData(form));
  const sourceUrl=protectedSource(data.sourceUrl);
  if(!sourceUrl){setSubmitStatus('rejected');return;}
  const project={author:data.author.trim(),title:data.title.trim(),description:data.description.trim(),sourceUrl,license:data.license,consent:form.elements.consent.checked};
  saving=true;form.querySelector('button[type=submit]').disabled=true;setSubmitStatus('publishing');
  try{
    const owner=newOwner(JSON.stringify(project));
    const response=await request(api,{...project,submissionId:owner.submissionId,ownerToken:owner.ownerToken});
    if(response.received!==true || typeof response.id!=='string')throw Error('unavailable');
    owner.id=response.id;delete owner.fingerprint;saveOwner(owner);
    form.reset();await load(false);setSubmitStatus('published');
  }catch(err){
    setSubmitStatus(err.status===429?'tooMany':err.status===400?'rejected':err.status===503||err.message==='unavailable'?'unavailable':'publishError');
  }finally{
    saving=false;form.querySelector('button[type=submit]').disabled=false;
  }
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
      forgetOwner(owner);dialog.close();await load(false);setSubmitStatus('removed');
    }catch{dialog.querySelector('[data-feedback]').textContent=msg('removeError');dialog.querySelector('[data-confirm]').disabled=false;}
  };
}
for(const license of licenses)form.elements.license.add(new Option(license,license));
const draftId = new URLSearchParams(location.search).get('play');
if(draftId){
  const draft = createPlayStore().get(draftId);
  if(draft){
    form.elements.title.value = draft.enTitle || draft.title;
    form.elements.description.value = draft.enSummary || draft.summary;
    form.elements.sourceUrl.value = draft.source || '';
    form.elements.license.value = ({mit:'MIT',apache:'Apache-2.0'})[draft.license] || '';
  }
}
window.addEventListener('storage',event=>{if(!event.key||event.key.startsWith(ownerPrefix)){refreshOwners();renderEntries();}});
document.querySelector('#more-projects').addEventListener('click',()=>load(true));
function language(){
  document.querySelectorAll('[data-i18n]').forEach(el=>{if(msg(el.dataset.i18n))el.textContent=msg(el.dataset.i18n);});
  document.title=msg('viewProjects')+' — Sugar At';
  renderEntries();setSubmitStatus(submitState);
}
initPlayPage(language,'viewProjects');load(false);
