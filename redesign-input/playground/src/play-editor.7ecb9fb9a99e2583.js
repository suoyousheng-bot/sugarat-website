import {blankPlay,createPlayStore,localizeSample,validatePlay} from '/playground/src/play-store.94156e8443a3aa42.js';
import {checkReceipt, newReceipt, submitRelease, statusLabels, readAttachment, saveAttachment} from '/playground/src/release-submission.39f6878770be51e6.js';
import {catalog,categories,coverChoices} from './play-catalog.js';
import {coverMarkup,paintCovers} from './play-covers.js';
import {escapeHTML as esc,icon,t,english,initPlayPage,modal,toast,renderMarkdown} from '/playground/src/play-ui.c25e620f56b47bac.js';
const store=createPlayStore(),params=new URLSearchParams(location.search),requestedId=params.get('id');
let play=requestedId?store.get(requestedId):blankPlay();
const study = !requestedId && catalog.find(item=>item.id===params.get('study'));
if(study){
  const text = study[english()?'en':'zh-CN'];
  Object.assign(play,{ title:text.title, summary:text.description, cover:study.cover, category:study.category, content:text.description });
}
let step=params.has('upload')?2:1,dirty=false,saved=!!requestedId,rights=false,errors={};
const panel=document.querySelector('#editor-panel'),form=document.querySelector('#play-form');
let baseline=JSON.stringify(play);
let firmwareFile = null, attachmentWrite = Promise.resolve(), submitting = false, coverBusy = false;
if (play?.firmware) {
  const cached = await readAttachment(play.id).catch(() => null);
  if (cached && cached.name === play.firmware.name && cached.size === play.firmware.bytes &&
      cached.lastModified === play.firmware.modified) firmwareFile = cached;
}
if (play?.release && ['sending','processing'].includes(play.release.state)) {
  step=3;
  rights=true;
}
async function refreshEditorReceipt() {
  if (!play?.release) return;
  const id=play.release.id;
  try {
    const state=await checkReceipt(play.release);
    if(submitting || play.release?.id!==id) return;
    play.release.state=state;
    play.status=statusLabels[state];
  } catch {
    // An in-flight upload may still be queued after a temporary missing response.
    return;
  }
  if(store.get(play.id)?.release?.id!==id) return;
  store.save(play);
  render();
}
function showSubmissionState() {
  panel.innerHTML = `<h2>${t(play.status)}</h2><p>${esc(play.title)}</p><a class="button primary" href="/playground/my-plays.html">${t('returnLibrary')}</a>`;
  form.querySelector('.editor-bottom').hidden = true;
  document.querySelector('.editor-preview').hidden = true;
  document.querySelector('#editor-steps').hidden = true;
}
function field(key,{type='text',full=false,placeholder='',required=true,max=200,area=false,label=key}={}){
  const value=play[key]||'';return `<label class="field ${full?'full':''}"><span>${t(label)}${required?'<span class="required-dot">*</span>':''}</span>${area?`<textarea data-field="${key}" id="field-${key}" maxlength="${max}" placeholder="${esc(t(placeholder||key+'Placeholder'))}" aria-describedby="error-${key}">${esc(value)}</textarea>`:`<input type="${type}" data-field="${key}" id="field-${key}" maxlength="${max}" value="${esc(value)}" placeholder="${esc(placeholder?t(placeholder):'')}" aria-describedby="error-${key}"/>`}<span class="field-error" id="error-${key}"></span></label>`;
}
function selectField(key,options,full=false){return `<label class="field ${full?'full':''}"><span>${t(key)}<span class="required-dot">*</span></span><select data-field="${key}" id="field-${key}" aria-describedby="error-${key}">${options.map(([value,label])=>`<option value="${value}"${play[key]===value?' selected':''}>${esc(label)}</option>`).join('')}</select><span class="field-error" id="error-${key}"></span></label>`;}
function render(){
  if (play) {
    play = localizeSample(play, english());
    baseline = JSON.stringify(localizeSample(JSON.parse(baseline), english()));
  }
  if(!play){panel.innerHTML=`<h2>${t('invalidRecord')}</h2><a class="button primary" href="/playground/my-plays.html">${t('returnLibrary')}</a>`;form.querySelector('.editor-bottom').hidden=true;document.querySelector('.editor-preview').hidden=true;return;}
  if (play.release && !['sending','processing'].includes(play.release.state)) { showSubmissionState(); return; }
  document.querySelector('#editor-steps').innerHTML=['introStep','firmwareStep','previewStep'].map((key,i)=>`<li ${step===i+1?'aria-current="step"':''} class="${step>i+1?'step-done':''}"><span>${step>i+1?icon('check'):i+1}</span>${t(key)}</li>`).join('');
  if(step===1)renderIntro();else if(step===2)renderFirmware();else renderReview();
  document.querySelector('#editor-prev').hidden=step===1;document.querySelector('#editor-next').textContent=t(step===3?'submit':'next');
  document.querySelector('#editor-next').disabled = submitting || coverBusy;
  document.querySelector('#editor-save').disabled = submitting || !!play.release;
  document.querySelector('#editor-prev').disabled = submitting || !!play.release;
  if(play.release && step===2){
    panel.querySelectorAll('[data-field]').forEach(control=>{control.disabled=true;});
  }
  if(play.release && step===3){
    rights=true; panel.querySelector('#share-rights').checked=true; panel.querySelector('#share-rights').disabled=true;
  }
  document.querySelector('#next-firmware').innerHTML=`${icon('device')}${t('nextFirmware')}`;document.querySelector('#next-review').innerHTML=`${icon('share')}${t('nextReview')}`;
  renderPreview();renderStatus();showErrors();
}
function renderIntro(){
  panel.innerHTML=`<h2>${t('introHeading')}</h2><div class="editor-fields"><div class="cover-editor"><div><div class="editor-cover-art" id="editor-cover-art">${coverMarkup(play.cover,play.title,play.customCover)}</div><div class="cover-upload-row"><label class="button secondary" tabindex="0" id="cover-file-label">${icon('upload')}${t('replaceCover')}<input class="sr-only" id="cover-file" aria-describedby="error-cover" type="file" accept="image/jpeg,image/png,image/webp"/></label><span class="form-help">${t('coverHint')}</span></div><label class="field sample-picker"><span class="sr-only">${t('chooseSample')}</span><select id="sample-cover" aria-label="${t('chooseSample')}">${coverChoices.map(([key,zh,en])=>`<option value="${key}"${key===play.cover?' selected':''}>${esc(english()?en:zh)}</option>`).join('')}</select></label><span class="field-error" id="error-cover" role="status"></span></div><div class="cover-side-fields">${field('title',{label:'name',placeholder:'namePlaceholder',max:40})}${field('summary',{placeholder:'summaryPlaceholder',max:100})}</div></div>${selectField('category',categories.filter(([key])=>key!=='all').map(([key])=>[key,t(key)]))}${field('tags',{required:false,placeholder:'tagsPlaceholder',max:120})}<div class="field full markdown-field"><div class="markdown-label"><label for="field-content">${t('content')}<span class="required-dot">*</span></label><span class="form-help">${t('contentHint')}</span></div><div class="markdown-tools" role="group" aria-label="Markdown"><button type="button" data-format="heading" aria-label="${english()?'Heading':'插入标题'}">H</button><button type="button" data-format="list" aria-label="${english()?'List':'插入列表'}">☷</button><button type="button" data-format="link" aria-label="${english()?'Link':'插入链接'}">${icon('share')}</button></div><textarea class="markdown-input" data-field="content" id="field-content" maxlength="15000" aria-describedby="error-content" placeholder="${esc(t('contentPlaceholder'))}">${esc(play.content)}</textarea><span class="field-error" id="error-content"></span></div></div>`;
  panel.querySelector('#sample-cover').onchange=e=>{play.cover=e.target.value;play.customCover='';delete errors.cover;panel.querySelector('#error-cover').textContent='';markDirty();renderPreview();panel.querySelector('#editor-cover-art').innerHTML=coverMarkup(play.cover,play.title);paintCovers(panel,english());};
  panel.querySelector('#cover-file').onchange=uploadCover;
  panel.querySelector('#cover-file-label').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();panel.querySelector('#cover-file').click();}};
  panel.querySelectorAll('[data-format]').forEach(button=>button.onclick=()=>{
    const input=panel.querySelector('#field-content'),start=input.selectionStart,end=input.selectionEnd;
    const selected=input.value.slice(start,end)|| (english()?'Text':'内容');
    const insert=button.dataset.format==='heading'?`\n## ${selected}\n`:button.dataset.format==='list'?`\n- ${selected}\n`:`[${selected}](https://)`;
    input.setRangeText(insert,start,end,'end');play.content=input.value;markDirty();input.focus();
  });
  paintCovers(panel,english());
}
function renderFirmware(){
  panel.innerHTML=`<h2>${t('firmwareHeading')}</h2><div class="editor-fields">${selectField('device',[['',t('releaseDevice')],['round',t('round')],['desk',t('desk')]])}${field('revision',{placeholder:'revisionPlaceholder',max:80})}${field('version',{placeholder:'',max:40})}${selectField('license',[['personal',t('personal')],['mit','MIT'],['apache','Apache-2.0']])}<div class="field full"><span>${t('firmware')}<span class="required-dot">*</span></span><div class="editor-file"><span>${icon('upload')}</span><label class="button secondary" id="firmware-label" tabindex="0">${t('chooseFirmware')}<input class="sr-only" id="firmware-file" aria-describedby="error-firmware" type="file" accept=".bin,.uf2,.zip"/></label><span class="file-name" id="firmware-name">${firmwareFile?esc(firmwareFile.name)+' · '+formatBytes(firmwareFile.size):play.firmware?t('reselectFirmware'):'—'}</span><span class="form-help">${t('firmwareHint')}</span></div><span class="field-error" id="error-firmware"></span></div>${field('requirements',{full:true,area:true,placeholder:'requirementsPlaceholder',max:2000})}${field('testing',{full:true,area:true,placeholder:'testingPlaceholder',max:3000})}${field('releaseNotes',{full:true,area:true,placeholder:'releaseNotesPlaceholder',max:3000})}${field('source',{full:true,required:false,placeholder:'',type:'url',max:1000})}</div><p class="editor-only-note">${t('localOnly')}</p>`;
  panel.querySelector('#firmware-file').onchange=e=>{
    const file=e.target.files[0];if(!file)return;
    if(file.name.length>180 || !/\.(bin|uf2|zip)$/i.test(file.name)||file.size===0||file.size>32*1024*1024){errors.firmware='firmwareError';showErrors();e.target.value='';return;}
    firmwareFile=file;
    attachmentWrite=saveAttachment(play.id,file).catch(()=>toast(t('fileSessionOnly')));
    play.firmware={name:file.name,bytes:file.size,modified:file.lastModified};delete errors.firmware;markDirty();panel.querySelector('#firmware-name').textContent=`${file.name} · ${formatBytes(file.size)} · ${t('firmwareSelected')}`;showErrors();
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
  document.querySelector('#private-note').innerHTML=`${icon('lock')}${t('private')}`;paintCovers(document.querySelector('#live-preview'),english());
}
function markDirty(){dirty=JSON.stringify(play)!==baseline;renderStatus();}
function renderStatus(){const el=document.querySelector('#save-status');el.classList.toggle('saved',saved&&!dirty);el.innerHTML=`${icon(saved&&!dirty?'check':'edit')}${t(dirty?'unsaved':saved?'saved':'private')}`;}
function showErrors(){
  panel.querySelectorAll('.field-error').forEach(el=>{if(!['error-cover','error-rights'].includes(el.id))el.textContent='';});
  panel.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'));
  for(const [key,error]of Object.entries(errors)){const el=document.getElementById(`error-${key}`);if(el)el.textContent=t(error);document.getElementById(`field-${key}`)?.setAttribute('aria-invalid','true');}
}
function check(requiredStep){
  errors=validatePlay(play,requiredStep);
  if(requiredStep>=2 && !firmwareFile) errors.firmware='firmwareRequired';
  if(Object.keys(errors).length){
    if(['title','summary','content','tags'].some(k=>errors[k])&&step!==1){step=1;render();}
    else if (requiredStep>=2 && step!==2) {step=2;render();} else showErrors();
    const key = Object.keys(errors)[0];
    const target = document.getElementById(key === 'firmware' ? 'firmware-label' : 'field-' + key);
    target?.focus({preventScroll:true});
    target?.scrollIntoView({block:'center'});
    return false;
  }
  return true;
}
function persist({quiet=false}={}){
  if(!play||!check(0))return false;
  const current=store.get(play.id);
  if(current?.release && current.release.id!==play.release?.id){
    const priorDelivery=play.status==='draft' && quiet && !play.release;
    if(!priorDelivery){play=current;dirty=false;render();return false;}
  }
  const persistent=store.save(play);saved=persistent;dirty=!persistent;if(persistent)baseline=JSON.stringify(play);
  if (persistent) history.replaceState(null,'',`/playground/play-editor.html?id=${encodeURIComponent(play.id)}`);
  renderStatus();if(!quiet || !persistent)toast(t(persistent?'saved':'sessionSaved'));return persistent;
}
form.addEventListener('input',e=>{
  const key=e.target.dataset.field;if(!key)return;
  play[key]=e.target.value;
  if(key==='title')delete play.enTitle;if(key==='summary')delete play.enSummary;
  delete errors[key];markDirty();showErrors();if(['title','summary','category','device'].includes(key))renderPreview();
});
form.addEventListener('change',e=>{const key=e.target.dataset.field;if(key&&e.target.tagName==='SELECT'){play[key]=e.target.value;delete errors[key];markDirty();showErrors();renderPreview();}});
async function sendForReview() {
  if (submitting || coverBusy || !play) return;
  if (step<3) {
    if (!check(step)) return;
    step++; errors={}; render(); focusStep(); return;
  }
  if (play.release && !['sending','processing'].includes(play.release.state)) return;
  const savedRecord=store.get(play.id);
  if(savedRecord?.release && !play.release){
    // Another tab submitted this draft. Reuse its exact saved revision and receipt.
    play=savedRecord;
    if(!['sending','processing'].includes(play.release.state)){render();return;}
  }
  if (!rights) {
    panel.querySelector('#error-rights').textContent=t('rightsRequired');
    panel.querySelector('#share-rights').focus();
    return;
  }
  submitting=true;
  let invalidField;
  const button=document.querySelector('#editor-next');
  button.disabled=true;
  button.textContent=t('sending');
  document.querySelector('#editor-prev').disabled=true;
  document.querySelector('#editor-save').disabled=true;
  panel.querySelector('#share-rights').disabled=true;
  try {
    let state;
    if (play.release) {
      // A prior request may have reached the queue even if the response was lost.
      try { state=await checkReceipt(play.release); }
      catch(error) {
        if(error.status!==404) throw error;
        if (play.release.state!=='sending') throw error;
      }
    }
    if (!state || state==='processing') {
      if (!check(2)) return;
      if (!play.release) {
        if(play.customCover && !play.coverReady){
          try { play.customCover=await normalizedCover(play.customCover); play.coverReady=true; }
          catch { throw Object.assign(new Error('Invalid cover'), {status:422, hint:['cover','releaseCover']}); }
        }
        play.release=newReceipt();
        play.status=statusLabels.sending;
      }
      if (!persist({quiet:true})) return;
      await attachmentWrite;
      state=await submitRelease(play,firmwareFile);
    }
    play.release.state=state;
    play.status=statusLabels[state];
    if (!persist({quiet:true})) return;
    if (state==='processing') { errors.rights='retrySubmission'; return; }
    render();
    const dialog=modal(`<div class="dialog-content"><div class="completion-icon">${icon('check')}</div><h2>${t(state==='pending'?'submitted':play.status)}</h2><p class="muted">${t(state==='pending'?'submittedNote':'trackedRelease')}</p><div class="dialog-actions"><a class="button primary" href="/playground/my-plays.html">${t('returnLibrary')}</a></div></div>`,'confirm-dialog');
    dialog.querySelector('a').focus();
  } catch(error) {
    // Validation failures are definitive. Reuse the receipt after a lost response.
    if ([400,413,415,422].includes(error.status)) {
      delete play.release; play.status='draft'; persist({quiet:true});
      const [field, hint]=error.hint || ['rights','releaseInvalid'];
      step=['cover','category'].includes(field)?1:field==='rights'?3:2;
      errors={[field]:hint};
      invalidField=field;
    } else {
      errors.rights=error.status===429?'submissionRate':error.status===409?'releaseConflict':'retrySubmission';
    }
  } finally {
    submitting=false;
    if (!form.querySelector('.editor-bottom').hidden) {
      render();
      if(invalidField){
        const inputId={cover:'cover-file-label',firmware:'firmware-label',rights:'share-rights'}[invalidField] || 'field-'+invalidField;
        document.getElementById(inputId)?.focus();
      }
    }
  }
}
form.addEventListener('submit', e=>{
  e.preventDefault();
  if(step===3 && navigator.locks && play){
    void navigator.locks.request('sugarat-release-'+play.id, {ifAvailable:true}, lock=>{
      if(lock) return sendForReview();
      toast(t('sending'));
    });
  } else void sendForReview();
});
document.querySelector('#editor-save').onclick=()=>persist();
function focusStep(){
  const heading=panel.querySelector('h2');
  heading.tabIndex=-1;
  heading.focus({preventScroll:true});
  document.querySelector('.editor-steps').scrollIntoView({block:'start'});
}
document.querySelector('#editor-prev').onclick=()=>{step=Math.max(1,step-1);errors={};render();focusStep();};
async function normalizedCover(url){
  const image=new Image(); image.src=url; await image.decode();
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=Math.min(768,image.naturalWidth,image.naturalHeight);
  const edge=Math.min(image.naturalWidth,image.naturalHeight);
  canvas.getContext('2d').drawImage(image,(image.naturalWidth-edge)/2,(image.naturalHeight-edge)/2,edge,edge,0,0,canvas.width,canvas.height);
  const data=canvas.toDataURL('image/webp',.84);
  if(!data.startsWith('data:image/webp;base64,') || data.length>1398104) throw new Error('Cover could not be converted');
  return data;
}
async function uploadCover(e){
  const file=e.target.files[0];if(!file)return;
  const error=panel.querySelector('#error-cover');
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5*1024*1024||!file.size){error.textContent=t('coverError');e.target.value='';return;}
  coverBusy=true; document.querySelector('#editor-next').disabled=true;
  const url=URL.createObjectURL(file);
  try{
    play.customCover=await normalizedCover(url);play.coverReady=true;delete errors.cover;markDirty();renderPreview();panel.querySelector('#editor-cover-art').innerHTML=coverMarkup(play.cover,play.title,play.customCover);error.textContent='';
  }catch{error.textContent=t('coverError');}finally{URL.revokeObjectURL(url);coverBusy=false;document.querySelector('#editor-next').disabled=false;}
}
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href]');if(!dirty||!a||a.target==='_blank'||a.getAttribute('href').startsWith('#')||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();const href=a.href;
  const dialog=modal(`<div class="dialog-content"><h2>${t('leaveTitle')}</h2><p class="muted">${t('leaveHint')}</p><div class="dialog-actions"><button type="button" class="button quiet" id="stay">${t('continueEdit')}</button><button type="button" class="button secondary" id="discard">${t('discard')}</button><button type="button" class="button primary" id="save-leave">${t('save')}</button></div></div>`,'confirm-dialog');
  dialog.querySelector('#stay').onclick=()=>dialog.close();dialog.querySelector('#discard').onclick=()=>{dirty=false;location.href=href;};dialog.querySelector('#save-leave').onclick=()=>{if(persist()){location.href=href;}else dialog.close();};
});
initPlayPage(render,'editorTitle');
void refreshEditorReceipt();
