import {blankPlay,createPlayStore,validatePlay} from './play-store.js';
import {catalog,categories,coverChoices} from './play-catalog.js';
import {coverMarkup,paintCovers} from './play-covers.js';
import {escapeHTML as esc,icon,t,initPlayPage,modal,toast,renderMarkdown} from './play-ui.js';
const store=createPlayStore(),params=new URLSearchParams(location.search),requestedId=params.get('id');
let play=requestedId?store.get(requestedId):blankPlay();
const study = !requestedId && catalog.find(item=>item.id===params.get('study'));
if(study){
  const text = study.en;
  Object.assign(play,{ title:text.title, summary:text.description, cover:study.cover, category:study.category, content:text.description });
}
let step=params.has('upload')?2:1,dirty=false,saved=!!requestedId,rights=false,errors={};
const panel=document.querySelector('#editor-panel'),form=document.querySelector('#play-form');
let baseline=JSON.stringify(play);
function field(key,{type='text',full=false,placeholder='',required=true,max=200,area=false,label=key}={}){
  const value=play[key]||'';return `<label class="field ${full?'full':''}"><span>${t(label)}${required?'<span class="required-dot">*</span>':''}</span>${area?`<textarea data-field="${key}" id="field-${key}" maxlength="${max}" placeholder="${esc(t(placeholder||key+'Placeholder'))}" aria-describedby="error-${key}">${esc(value)}</textarea>`:`<input type="${type}" data-field="${key}" id="field-${key}" maxlength="${max}" value="${esc(value)}" placeholder="${esc(placeholder?t(placeholder):'')}" aria-describedby="error-${key}"/>`}<span class="field-error" id="error-${key}"></span></label>`;
}
function selectField(key,options,full=false){return `<label class="field ${full?'full':''}"><span>${t(key)}<span class="required-dot">*</span></span><select data-field="${key}" id="field-${key}" aria-describedby="error-${key}">${options.map(([value,label])=>`<option value="${value}"${play[key]===value?' selected':''}>${esc(label)}</option>`).join('')}</select><span class="field-error" id="error-${key}"></span></label>`;}
function render(){
  if(!play){panel.innerHTML=`<h2>${t('invalidRecord')}</h2><a class="button primary" href="/playground/local-my-plays.html">${t('returnLibrary')}</a>`;form.querySelector('.editor-bottom').hidden=true;document.querySelector('.editor-preview').hidden=true;return;}
  document.querySelector('#editor-steps').innerHTML=['introStep','firmwareStep','previewStep'].map((key,i)=>`<li ${step===i+1?'aria-current="step"':''} class="${step>i+1?'step-done':''}"><span>${step>i+1?icon('check'):i+1}</span>${t(key)}</li>`).join('');
  if(step===1)renderIntro();else if(step===2)renderFirmware();else renderReview();
  document.querySelector('#editor-prev').hidden=step===1;document.querySelector('#editor-next').textContent=t(step===3?'submit':'next');
  document.querySelector('#next-firmware').innerHTML=`${icon('device')}${t('nextFirmware')}`;document.querySelector('#next-review').innerHTML=`${icon('share')}${t('nextReview')}`;
  renderPreview();renderStatus();showErrors();
}
function renderIntro(){
  panel.innerHTML=`<h2>${t('introHeading')}</h2><div class="editor-fields"><div class="cover-editor"><div><div class="editor-cover-art" id="editor-cover-art">${coverMarkup(play.cover,play.title,play.customCover)}</div><div class="cover-upload-row"><label class="button secondary" tabindex="0" id="cover-file-label">${icon('upload')}${t('replaceCover')}<input class="sr-only" id="cover-file" type="file" accept="image/jpeg,image/png,image/webp"/></label><span class="form-help">${t('coverHint')}</span></div><label class="field sample-picker"><span class="sr-only">${t('chooseSample')}</span><select id="sample-cover" aria-label="${t('chooseSample')}">${coverChoices.map(([key,label])=>`<option value="${key}"${key===play.cover?' selected':''}>${esc(label)}</option>`).join('')}</select></label><span class="field-error" id="cover-error" role="status"></span></div><div class="cover-side-fields">${field('title',{label:'name',placeholder:'namePlaceholder',max:40})}${field('summary',{placeholder:'summaryPlaceholder',max:100})}</div></div>${selectField('category',categories.filter(([key])=>key!=='all').map(([key])=>[key,t(key)]))}${field('tags',{required:false,placeholder:'tagsPlaceholder',max:120})}<div class="field full markdown-field"><div class="markdown-label"><label for="field-content">${t('content')}<span class="required-dot">*</span></label><span class="form-help">${t('contentHint')}</span></div><div class="markdown-tools" role="group" aria-label="Markdown"><button type="button" data-format="heading" aria-label="${'Heading'}">H</button><button type="button" data-format="list" aria-label="${'List'}">☷</button><button type="button" data-format="link" aria-label="${'Link'}">${icon('share')}</button></div><textarea class="markdown-input" data-field="content" id="field-content" maxlength="15000" aria-describedby="error-content" placeholder="${esc(t('contentPlaceholder'))}">${esc(play.content)}</textarea><span class="field-error" id="error-content"></span></div></div>`;
  panel.querySelector('#sample-cover').onchange=e=>{play.cover=e.target.value;play.customCover='';markDirty();renderPreview();panel.querySelector('#editor-cover-art').innerHTML=coverMarkup(play.cover,play.title);paintCovers(panel);};
  panel.querySelector('#cover-file').onchange=uploadCover;
  panel.querySelector('#cover-file-label').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();panel.querySelector('#cover-file').click();}};
  panel.querySelectorAll('[data-format]').forEach(button=>button.onclick=()=>{
    const input=panel.querySelector('#field-content'),start=input.selectionStart,end=input.selectionEnd;
    const selected=input.value.slice(start,end)|| ('Text');
    const insert=button.dataset.format==='heading'?`\n## ${selected}\n`:button.dataset.format==='list'?`\n- ${selected}\n`:`[${selected}](https://)`;
    input.setRangeText(insert,start,end,'end');play.content=input.value;markDirty();input.focus();
  });
  paintCovers(panel);
}
function renderFirmware(){
  panel.innerHTML=`<h2>${t('firmwareHeading')}</h2><div class="editor-fields">${selectField('device',[['',t('devicePlaceholder')],['round',t('deviceRound')],['desk',t('deviceDesk')]])}${field('revision',{placeholder:'revisionPlaceholder',max:80})}${field('version',{placeholder:'',max:40})}${selectField('license',[['personal',t('personal')],['mit','MIT'],['apache','Apache-2.0']])}<div class="field full"><span>${t('firmware')}<span class="required-dot">*</span></span><div class="editor-file"><span>${icon('upload')}</span><label class="button secondary" id="firmware-label" tabindex="0">${t('chooseFirmware')}<input class="sr-only" id="firmware-file" type="file" accept=".bin,.uf2,.zip"/></label><span class="file-name" id="firmware-name">${play.firmware?esc(play.firmware.name)+' · '+formatBytes(play.firmware.bytes):'—'}</span><span class="form-help">${t('firmwareHint')}</span></div><span class="field-error" id="error-firmware"></span></div>${field('requirements',{full:true,area:true,placeholder:'requirementsPlaceholder',max:2000})}${field('testing',{full:true,area:true,placeholder:'testingPlaceholder',max:3000})}${field('releaseNotes',{full:true,area:true,placeholder:'releaseNotesPlaceholder',max:3000})}${field('source',{full:true,required:false,placeholder:'',type:'url',max:1000})}</div><p class="editor-only-note">${t('localOnly')}</p>`;
  panel.querySelector('#firmware-file').onchange=e=>{
    const file=e.target.files[0];if(!file)return;
    if(!/\.(bin|uf2|zip)$/i.test(file.name)||file.size===0||file.size>32*1024*1024){errors.firmware='firmwareError';showErrors();e.target.value='';return;}
    play.firmware={name:file.name,bytes:file.size,demo:false};delete errors.firmware;markDirty();panel.querySelector('#firmware-name').textContent=`${file.name} · ${formatBytes(file.size)} · ${t('firmwareSelected')}`;showErrors();
  };
  panel.querySelector('#firmware-label').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();panel.querySelector('#firmware-file').click();}};
}
function formatBytes(bytes){return bytes>=1048576?`${(bytes/1048576).toFixed(1)} MB`:`${Math.ceil(bytes/1024)} KB`;}
function renderReview(){
  panel.innerHTML=`<h2>${t('reviewHeading')}</h2><p class="muted">${t('reviewHint')}</p><article class="review-article"><h2>${esc(play.title)}</h2><p>${esc(play.summary)}</p><div>${renderMarkdown(play.content)}</div></article><dl class="review-facts">${['device','revision','version','firmware','requirements','testing','releaseNotes','license','source'].filter(key=>play[key]).map(key=>`<div><dt>${t(key)}</dt><dd>${esc(key==='firmware'?play.firmware.name+' · '+formatBytes(play.firmware.bytes):key==='device'?t(play.device):key==='license'?t(play.license):play[key])}</dd></div>`).join('')}</dl><label class="rights-check"><input type="checkbox" id="share-rights"${rights?' checked':''}/><span>${t('rights')}</span></label><p class="field-error" id="error-rights" role="alert"></p><p class="editor-only-note">${t('localOnly')}</p>`;
  panel.querySelector('#share-rights').onchange=e=>{rights=e.target.checked;panel.querySelector('#error-rights').textContent='';};
}
function renderPreview(){
  document.querySelector('#live-preview').innerHTML=`<article class="preview-card"><div class="personal-art art-${esc(play.cover)}">${coverMarkup(play.cover,play.title,play.customCover)}</div><div class="personal-body"><h3>${esc(play.title||t('untitled'))}</h3><p class="personal-summary">${esc(play.summary||t('summaryPreview'))}</p><p class="personal-meta">${icon('device')}${play.device?t(play.device):t('round')}</p></div></article>`;
  document.querySelector('#private-note').innerHTML=`${icon('lock')}${t('private')}`;paintCovers(document.querySelector('#live-preview'));
}
function markDirty(){dirty=JSON.stringify(play)!==baseline;renderStatus();}
function renderStatus(){const el=document.querySelector('#save-status');el.classList.toggle('saved',saved&&!dirty);el.innerHTML=`${icon(saved&&!dirty?'check':'edit')}${t(dirty?'unsaved':saved?'saved':'private')}`;}
function showErrors(){
  panel.querySelectorAll('.field-error').forEach(el=>{if(!['cover-error','error-rights'].includes(el.id))el.textContent='';});
  panel.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'));
  for(const [key,error]of Object.entries(errors)){const el=document.getElementById(`error-${key}`);if(el)el.textContent=t(error);document.getElementById(`field-${key}`)?.setAttribute('aria-invalid','true');}
}
function check(requiredStep){
  errors=validatePlay(play,requiredStep);
  if(Object.keys(errors).length){
    if(['title','summary','content','tags'].some(k=>errors[k])&&step!==1){step=1;render();}
    else showErrors();
    const key=Object.keys(errors)[0];document.getElementById(`field-${key}`)?.focus();document.getElementById(`error-${key}`)?.scrollIntoView({block:'center',behavior:'smooth'});return false;
  }
  return true;
}
function persist({submitting=false}={}){
  if(!play||!check(0))return false;
  if(!submitting&&dirty&&['published','review'].includes(play.status))play.status='draft';
  const persistent=store.save(play);saved=persistent;dirty=!persistent;if(persistent)baseline=JSON.stringify(play);
  history.replaceState(null,'',`/playground/local-play-editor.html?id=${encodeURIComponent(play.id)}`);renderStatus();toast(t(persistent?'saved':'sessionSaved'));return persistent;
}
form.addEventListener('input',e=>{
  const key=e.target.dataset.field;if(!key)return;
  play[key]=e.target.value;
  if(key==='title')delete play.enTitle;if(key==='summary')delete play.enSummary;
  delete errors[key];markDirty();showErrors();if(['title','summary','category','device'].includes(key))renderPreview();
});
form.addEventListener('change',e=>{const key=e.target.dataset.field;if(key&&e.target.tagName==='SELECT'){play[key]=e.target.value;delete errors[key];markDirty();showErrors();renderPreview();}});
form.addEventListener('submit',e=>{
  e.preventDefault();if(!play)return;
  if(step<3){if(!check(step))return;step++;errors={};render();document.querySelector('.editor-steps').scrollIntoView({block:'start',behavior:'smooth'});return;}
  if(!check(2))return;
  if(!rights){panel.querySelector('#error-rights').textContent=t('rightsRequired');panel.querySelector('#share-rights').focus();return;}
  play.status='review';if(!persist({submitting:true}))return;
  const dialog=modal(`<div class="dialog-content"><div class="completion-icon">${icon('check')}</div><h2>${t('submitted')}</h2><p class="muted">${t('submittedNote')}</p><div class="dialog-actions"><button class="button secondary" id="continue-edit">${t('continueEdit')}</button><a class="button secondary" href="/playground/projects.html?play=${encodeURIComponent(play.id)}#submit">${t('publicSource')}</a><a class="button primary" href="/playground/local-my-plays.html">${t('returnLibrary')}</a></div></div>`,'confirm-dialog');dialog.querySelector('#continue-edit').onclick=()=>dialog.close();
});
document.querySelector('#editor-save').onclick=()=>persist();
document.querySelector('#editor-prev').onclick=()=>{step=Math.max(1,step-1);errors={};render();};
async function uploadCover(e){
  const file=e.target.files[0];if(!file)return;
  const error=panel.querySelector('#cover-error');
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5*1024*1024||!file.size){error.textContent=t('coverError');e.target.value='';return;}
  const url=URL.createObjectURL(file);
  try{
    const image=new Image();image.src=url;await image.decode();
    const c=document.createElement('canvas');c.width=768;c.height=768;const side=Math.min(image.width,image.height);
    c.getContext('2d').drawImage(image,(image.width-side)/2,(image.height-side)/2,side,side,0,0,768,768);
    play.customCover=c.toDataURL('image/webp',.8);markDirty();renderPreview();panel.querySelector('#editor-cover-art').innerHTML=coverMarkup(play.cover,play.title,play.customCover);error.textContent='';
  }catch{error.textContent=t('coverError');}finally{URL.revokeObjectURL(url);}
}
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href]');if(!dirty||!a||a.target==='_blank'||a.getAttribute('href').startsWith('#')||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();const href=a.href;
  const dialog=modal(`<div class="dialog-content"><h2>${t('leaveTitle')}</h2><p class="muted">${t('leaveHint')}</p><div class="dialog-actions"><button type="button" class="button quiet" id="stay">${t('continueEdit')}</button><button type="button" class="button secondary" id="discard">${t('discard')}</button><button type="button" class="button primary" id="save-leave">${t('save')}</button></div></div>`,'confirm-dialog');
  dialog.querySelector('#stay').onclick=()=>dialog.close();dialog.querySelector('#discard').onclick=()=>{dirty=false;location.href=href;};dialog.querySelector('#save-leave').onclick=()=>{if(persist()){location.href=href;}else dialog.close();};
});
initPlayPage(render,'editorTitle');
