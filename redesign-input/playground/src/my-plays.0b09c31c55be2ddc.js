import {checkReceipt, statusLabels, deleteAttachment} from '/playground/src/release-submission.39f6878770be51e6.js';
import {blankPlay, createPlayStore, localizeSample, exportPlay, importPlay} from '/playground/src/play-store.94156e8443a3aa42.js';
import {coverChoices, categories} from './play-catalog.js';
import {coverMarkup,paintCovers} from './play-covers.js';
import {escapeHTML as esc,icon,t,english,initPlayPage,modal,toast,renderMarkdown} from '/playground/src/play-ui.c25e620f56b47bac.js';
const store=createPlayStore();let status='all';
const grid=document.querySelector('#personal-grid'),search=document.querySelector('#my-search'),device=document.querySelector('#device-filter');
const localized = play => localizeSample(play, english());
function render(){
  const entries=store.all();
  document.querySelector('#status-filters').innerHTML=['all','draft','review','published','changes',...['withdrawn','processing'].filter(key=>entries.some(p=>p.status===key))].map(s=>`<button type="button" data-status="${s}" aria-pressed="${status===s}">${t(s)}<span class="filter-count">${entries.filter(p=>s==='all'||p.status===s).length}</span></button>`).join('');
  document.querySelector('#status-filters').setAttribute('aria-label',english()?'Publication status':'发布状态');
  search.setAttribute('aria-label',t('mySearch'));device.setAttribute('aria-label',t('device'));
  renderCards();
}
function renderCards(){
  const entries=store.all(),q=search.value.trim().toLowerCase();
  const items=entries.filter(p=>(status==='all'||p.status===status)&&(!device.value||p.device===device.value)&&[p.title,p.enTitle,p.summary,p.enSummary].join(' ').toLowerCase().includes(q));
  grid.innerHTML=items.map(localized).map(p=>{
    const id=esc(p.id), editor='/playground/play-editor.html?id='+encodeURIComponent(p.id);
    const pendingDelivery=p.release && ['sending','processing'].includes(p.release.state);
    const editable=!p.release || pendingDelivery;
    return `<article class="personal-card" data-id="${id}"><div class="personal-art art-${esc(p.cover)}">
      <button type="button" class="personal-cover-open" data-view="${id}" aria-label="${t('view')}: ${esc(p.title||t('untitled'))}">${coverMarkup(p.cover,p.title,p.customCover)}</button>
      </div><div class="personal-body"><div class="personal-heading"><h2>${esc(p.title||t('untitled'))}</h2><span class="status status-${esc(p.status)}">${t(p.status)}</span></div>
      <p class="personal-meta">${icon('device')}${p.device?t(p.device):t('releaseDevice')} · v${esc(p.version||'1.0.0')}</p>
      <p class="personal-summary">${esc(p.summary||t('summaryPreview'))}</p><div class="personal-actions">
      ${editable?`<a class="button primary" href="${editor}">${t(pendingDelivery?'retry':'prepare')}</a>`:`<button class="button secondary" type="button" data-view="${id}">${t('view')}</button>`}
      <div class="more-wrap"><button class="more-button" type="button" data-more="${id}" aria-label="${t('more')}: ${esc(p.title||t('untitled'))}" aria-expanded="false">···</button>
      <div class="more-menu" data-menu="${id}" hidden>
      <button type="button" data-download="${id}">${icon('share')}${t('exportPlay')}</button>
      ${p.release?`<button type="button" data-copy="${id}">${icon('edit')}${t('newDraftCopy')}</button>`:''}
      <a href="/playground/projects.html?play=${encodeURIComponent(p.id)}#submit">${icon('share')}${t('publicSource')}</a>
      <button type="button" data-delete="${id}" class="danger-text">${icon('trash')}${t('delete')}</button></div></div></div></div></article>`;
  }).join('');
  const empty=document.querySelector('#personal-empty');empty.hidden=!!items.length;
  if(!items.length)empty.innerHTML=`<span class="empty-symbol">${icon(entries.length?'search':'plus')}</span><h2>${t(entries.length?'noMatches':'emptyTitle')}</h2><p>${t(entries.length?'noMatchesHint':'emptyHint')}</p>${entries.length?`<button class="button secondary" id="clear-personal">${t('clear')}</button>`:`<a class="button primary" href="/playground/play-editor.html">${t('create')}</a>`}`;
  document.querySelector('#my-results').textContent=english()?`${items.length} plays`:`共 ${items.length} 个作品`;
  paintCovers(grid,english());
  window.dispatchEvent(new CustomEvent('sugarat:play-render'));
}
function closeMenus(){grid.querySelectorAll('[data-menu]').forEach(el=>el.hidden=true);grid.querySelectorAll('[data-more]').forEach(el=>el.setAttribute('aria-expanded','false'));}
function viewPlay(record){
  const p=localized(record);
  const editable=!p.release || ['sending','processing'].includes(p.release.state);
  const dialog=modal(`<div class="detail-art">${coverMarkup(p.cover,p.title,p.customCover)}</div><div class="dialog-content"><h2>${esc(p.title||t('untitled'))}</h2><span class="status status-${esc(p.status)}">${t(p.status)}</span><p class="muted">${esc(p.summary)}</p><div class="review-article">${renderMarkdown(p.content)}</div>${editable?`<div class="dialog-actions"><a class="button secondary" href="/playground/play-editor.html?id=${encodeURIComponent(p.id)}">${t(p.release?'retry':'edit')}</a></div>`:''}</div>`,'detail-dialog');
  paintCovers(dialog,english());
}
grid.addEventListener('click',e=>{
  const button=e.target.closest('button');if(!button)return;
  const id=button.dataset.more||button.dataset.download||button.dataset.copy||button.dataset.delete||button.dataset.view;
  const record=store.get(id);if(!record)return;
  if(button.dataset.more){const menu=grid.querySelector(`[data-menu="${CSS.escape(id)}"]`),open=menu.hidden;closeMenus();menu.hidden=!open;button.setAttribute('aria-expanded',String(open));if(open)menu.querySelector('button').focus();return;}
  if(button.dataset.download){
    closeMenus();
    const blob = new Blob([exportPlay(localized(record))], {type:'application/json'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = (localized(record).title.replace(/[^a-z0-9_-]+/gi,'-').slice(0,50) || 'sugarat') + '.play.json';
    document.body.append(link); link.click(); link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    return;
  }
  if(button.dataset.copy){
    const play={...record,id:blankPlay().id,status:'draft'};
    delete play.release; play.firmware=null;
    if(store.save(play)) location.href='/playground/play-editor.html?id='+encodeURIComponent(play.id);
    else toast(t('sessionSaved'));
    return;
  }
  if(button.dataset.view){viewPlay(record);return;}
  if(button.dataset.delete){
    closeMenus();const dialog=modal(`<div class="dialog-content"><h2>${t('deleteTitle')}</h2><p class="muted">${esc(record.title||t('untitled'))}</p><p class="muted">${t('deleteHint')}</p><div class="dialog-actions"><button class="button secondary" id="delete-cancel">${t('cancel')}</button><button class="button danger" id="delete-confirm">${t('confirmDelete')}</button></div></div>`,'confirm-dialog');
    dialog.querySelector('#delete-cancel').onclick=()=>dialog.close();dialog.querySelector('#delete-confirm').onclick=()=>{if(store.remove(id)){void deleteAttachment(id).catch(()=>{});dialog.close();render();toast(t('removed'));}else toast(t('sessionSaved'));};
  }
});
document.addEventListener('click',e=>{if(!e.target.closest('.more-wrap'))closeMenus();if(e.target.closest('#clear-personal')){status='all';search.value='';device.value='';render();search.focus();}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const focused=grid.querySelector('[data-more][aria-expanded="true"]');closeMenus();focused?.focus();}});
document.querySelector('#status-filters').onclick=event=>{
  const button=event.target.closest('[data-status]');
  if(!button)return;
  status=button.dataset.status;
  for(const option of button.parentElement.querySelectorAll('[data-status]')) option.setAttribute('aria-pressed',String(option===button));
  renderCards();
};
search.oninput=renderCards;device.onchange=renderCards;
document.querySelector('#import-play').addEventListener('change', async e=>{
  const file = e.target.files[0];
  if(!file) return;
  try{
    if(file.size > 2500000 || !file.size) throw Error('size');
    const play = importPlay(await file.text(), coverChoices.map(([id])=>id), categories.map(([id])=>id));
    const saved = store.save(play);
    status = 'all'; search.value = ''; device.value = '';
    render();
    toast(t(saved ? 'imported' : 'sessionSaved'));
  }catch{toast(t('importError'));}
  finally{ e.target.value=''; }
});
initPlayPage(render,'myTitle');

let refreshing=false;
async function refreshStatuses(){
  if(refreshing || document.hidden) return;
  refreshing=true;
  let changed=false, failures=0;
  try {
    const records=store.all().filter(p=>p.release);
    const pending=[...records];
    async function refreshNext(){
      while(pending.length){
        const record=pending.shift();
        try {
          const state=await checkReceipt(record.release);
          const current=store.get(record.id);
          if(!current || current.release?.id!==record.release.id) continue;
          if(current.release.state!==state || current.status!==statusLabels[state]){
            current.release.state=state;
            current.status=statusLabels[state];
            store.save(current);
            changed=true;
          }
        } catch { failures++; }
      }
    }
    await Promise.all(Array.from({length:Math.min(4,records.length)}, refreshNext));
  } finally {
    refreshing=false;
    if(changed) render();
    document.querySelector('#release-sync').hidden=!failures;
  }
}
window.addEventListener('storage',()=>{render();void refreshStatuses();});
window.addEventListener('focus',refreshStatuses);
document.addEventListener('visibilitychange',refreshStatuses);
setInterval(refreshStatuses,20000);
void refreshStatuses();
