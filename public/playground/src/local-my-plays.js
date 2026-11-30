import {createPlayStore, exportPlay, importPlay} from './play-store.js';
import {coverChoices, categories} from './play-catalog.js';
import {coverMarkup,paintCovers} from './play-covers.js';
import {escapeHTML as esc,icon,t,initPlayPage,modal,showFlash,toast,renderMarkdown} from './play-ui.js';
const store=createPlayStore();let status='all';
const grid=document.querySelector('#personal-grid'),search=document.querySelector('#my-search'),device=document.querySelector('#device-filter');
const localized=p=>({...p,title:p.enTitle?p.enTitle:p.title,summary:p.enSummary?p.enSummary:p.summary});
function render(){
  const entries=store.all();
  document.querySelector('#status-filters').innerHTML=['all','draft','review','published','changes'].map(s=>`<button type="button" data-status="${s}" aria-pressed="${status===s}">${t(s)}<span class="filter-count">${entries.filter(p=>s==='all'||p.status===s).length}</span></button>`).join('');
  document.querySelector('#status-filters').setAttribute('aria-label','Publication status');
  search.setAttribute('aria-label',t('mySearch'));device.setAttribute('aria-label',t('device'));
  renderCards();
}
function renderCards(){
  const entries=store.all(),q=search.value.trim().toLowerCase();
  const items=entries.filter(p=>(status==='all'||p.status===status)&&(!device.value||p.device===device.value)&&[p.title,p.enTitle,p.summary,p.enSummary].join(' ').toLowerCase().includes(q));
  grid.innerHTML=items.map(localized).map(p=>`<article class="personal-card" data-id="${esc(p.id)}"><div class="personal-art art-${esc(p.cover)}"><button type="button" class="personal-cover-open" data-view="${esc(p.id)}" aria-label="${t('view')}: ${esc(p.title||t('untitled'))}">${coverMarkup(p.cover,p.title,p.customCover)}</button><button type="button" class="flash-button" data-flash="${esc(p.id)}" aria-label="${t('flash')}: ${esc(p.title||t('untitled'))}">${t('flash')}</button></div><div class="personal-body"><div class="personal-heading"><h2>${esc(p.title||t('untitled'))}</h2><span class="status status-${p.status}">${t(p.status)}</span></div>${p.status==='changes'?`<p class="feedback">${t('feedback')}</p>`:''}<p class="personal-meta">${icon('device')}${p.device?t(p.device):t('devicePlaceholder')} · v${esc(p.version||'1.0.0')}</p><p class="personal-summary">${esc(p.summary||t('summaryPreview'))}</p><div class="personal-actions">${['draft','changes'].includes(p.status)?`<a class="button primary" href="/playground/local-play-editor.html?id=${encodeURIComponent(p.id)}">${t('prepare')}</a>`:`<button class="button secondary" type="button" data-view="${esc(p.id)}">${t('view')}</button>`}<div class="more-wrap"><button class="more-button" type="button" data-more="${esc(p.id)}" aria-label="${t('more')}: ${esc(p.title||t('untitled'))}" aria-expanded="false">···</button><div class="more-menu" data-menu="${esc(p.id)}" hidden><button type="button" data-edit="${esc(p.id)}">${icon('edit')}${t('edit')}</button><a href="/playground/projects.html?play=${encodeURIComponent(p.id)}#submit">${icon('share')}${t('publicSource')}</a><button type="button" data-download="${esc(p.id)}">${icon('share')}${t('exportPlay')}</button><button type="button" data-share="${esc(p.id)}">${icon('share')}${t('share')}</button><button type="button" data-delete="${esc(p.id)}" class="danger-text">${icon('trash')}${t('delete')}</button></div></div></div></div></article>`).join('');
  const empty=document.querySelector('#personal-empty');empty.hidden=!!items.length;
  if(!items.length)empty.innerHTML=`<span class="empty-symbol">${icon(entries.length?'search':'plus')}</span><h2>${t(entries.length?'noMatches':'emptyTitle')}</h2><p>${t(entries.length?'noMatchesHint':'emptyHint')}</p>${entries.length?`<button class="button secondary" id="clear-personal">${t('clear')}</button>`:`<a class="button primary" href="/playground/local-play-editor.html">${t('create')}</a>`}`;
  document.querySelector('#my-results').textContent=`${items.length} plays`;
  paintCovers(grid);
  window.dispatchEvent(new CustomEvent('sugarat:play-render'));
}
function closeMenus(){grid.querySelectorAll('[data-menu]').forEach(el=>el.hidden=true);grid.querySelectorAll('[data-more]').forEach(el=>el.setAttribute('aria-expanded','false'));}
function viewPlay(record){
  const p=localized(record);const dialog=modal(`<div class="detail-art">${coverMarkup(p.cover,p.title,p.customCover)}</div><div class="dialog-content"><p class="eyebrow">MY PLAYGROUND / ${t('demo')}</p><h2>${esc(p.title||t('untitled'))}</h2><span class="status status-${p.status}">${t(p.status)}</span><p class="muted">${esc(p.summary)}</p><div class="review-article">${renderMarkdown(p.content)}</div><p class="form-help">${t('demoNote')}</p><div class="dialog-actions"><a class="button secondary" href="/playground/local-play-editor.html?id=${encodeURIComponent(p.id)}">${t('edit')}</a><button class="button primary" data-modal-flash>${t('flash')}</button></div></div>`,'detail-dialog');paintCovers(dialog);dialog.querySelector('[data-modal-flash]').onclick=()=>showFlash(p);
}
grid.addEventListener('click',e=>{
  const button=e.target.closest('button');if(!button)return;
  const id=button.dataset.more||button.dataset.download||button.dataset.edit||button.dataset.share||button.dataset.delete||button.dataset.view||button.dataset.flash;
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
  if(button.dataset.flash){showFlash(localized(record));return;}
  if(button.dataset.view){viewPlay(record);return;}
  if(button.dataset.edit||button.dataset.share){location.href=`/playground/local-play-editor.html?id=${encodeURIComponent(id)}`;return;}
  if(button.dataset.delete){
    closeMenus();const dialog=modal(`<div class="dialog-content"><h2>${t('deleteTitle')}</h2><p class="muted">${esc(record.title||t('untitled'))}</p><p class="muted">${t('deleteHint')}</p><div class="dialog-actions"><button class="button secondary" id="delete-cancel">${t('cancel')}</button><button class="button danger" id="delete-confirm">${t('confirmDelete')}</button></div></div>`,'confirm-dialog');
    dialog.querySelector('#delete-cancel').onclick=()=>dialog.close();dialog.querySelector('#delete-confirm').onclick=()=>{store.remove(id);dialog.close();render();toast(t('removed'));};
  }
});
document.addEventListener('click',e=>{if(!e.target.closest('.more-wrap'))closeMenus();if(e.target.closest('#clear-personal')){status='all';search.value='';device.value='';render();search.focus();}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const focused=grid.querySelector('[data-more][aria-expanded="true"]');closeMenus();focused?.focus();}});
document.querySelector('#status-filters').onclick=e=>{const b=e.target.closest('[data-status]');if(b){status=b.dataset.status;render();}};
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
