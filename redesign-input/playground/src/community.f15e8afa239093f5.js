import {catalog,communityCategories} from './play-catalog.js';
import {coverMarkup,paintCovers} from './play-covers.js';
import {escapeHTML as esc,icon,t,english,initPlayPage,modal,showFlash} from '/playground/src/play-ui.c25e620f56b47bac.js';
import {screenNote} from './screen-notes.js';
import {mountScreenPrint} from './screen-prints.js';
import {browserPlays,mountBrowserPlay} from './browser-plays.js';
let category='all';let currentDialog;let activeId='';let visibleCount=24;
const search=document.querySelector('#play-search');
function render(){
  document.querySelector('#category-filters').innerHTML=communityCategories.map(([id])=>`<button type="button" data-category="${id}" aria-pressed="${category===id}">${t(id)}<span class="filter-count">${catalog.filter(p=>id==='all'||p.category===id).length}</span></button>`).join('');
  search.setAttribute('aria-label',t('search'));
  document.querySelector('#category-filters').setAttribute('aria-label',english()?'Play categories':'玩法分类');
  renderCards();
}
function renderCards(){
  const q=search.value.trim().toLowerCase();
  const items=catalog.filter(p=>(category==='all'||p.category===category)&&[p['zh-CN'].title,p.en.title,p['zh-CN'].description,p.en.description,...(communityCategories.find(([id])=>id===p.category)||[])].join(' ').toLowerCase().includes(q));
  if(document.querySelector('#gallery-sort').value==='name')items.sort((a,b)=>a[english()?'en':'zh-CN'].title.localeCompare(b[english()?'en':'zh-CN'].title,english()?'en':'zh-CN'));
  const grid=document.querySelector('#play-grid');
  grid.classList.toggle('is-filtered',category!=='all'||!!q);
  grid.innerHTML=items.slice(0,visibleCount).map(p=>{
    const content=p[english()?'en':'zh-CN'];
    return `<article class="play-card category-${p.category} art-${p.cover}" data-play="${p.id}"><button type="button" class="card-open" data-open="${p.id}" aria-label="${t('view')}: ${esc(content.title)}"><div class="tile-copy"><small>${t(p.category)}</small><h2>${esc(content.title)}</h2><p>${esc(content.description)}</p></div><div class="tile-stage">${coverMarkup(p.cover,content.title)}</div></button><button type="button" class="flash-button" data-flash="${p.id}" aria-label="${t('flash')}: ${esc(content.title)}">${t('flash')}</button></article>`;
  }).join('');
  document.querySelector('#play-empty').hidden=!!items.length;
  document.querySelector('#result-count').textContent=`${t('discover')} ${items.length} ${english()&&items.length===1?'play':t('playsUnit')}`;
  const remaining=Math.max(0,items.length-visibleCount),more=document.querySelector('#load-more');
  more.hidden=!remaining;more.textContent=`${t('exploreMore')} · ${remaining}`;
  document.querySelector('.gallery-more').hidden=!items.length;
  document.querySelector('#shown-count').textContent=english()?`${Math.min(visibleCount,items.length)} / ${items.length} sample plays`:`已展示 ${Math.min(visibleCount,items.length)} / ${items.length} 个模拟玩法`;
  document.querySelector('#sort-label').textContent=english()?'Sort plays':'玩法排序';
  paintCovers(grid,english());
  window.dispatchEvent(new CustomEvent('sugarat:play-render'));
}
function openDetail(){
  let id='';try{id=decodeURIComponent(location.hash.slice(1));}catch{return;}
  const play=catalog.find(p=>p.id===id);
  if(!play){currentDialog?.close();return;}
  if(currentDialog?.open&&id===activeId)return;
  currentDialog?.close();activeId=id;
  const content=play[english()?'en':'zh-CN'];
  const dialog=modal(`<div class="detail-art">${coverMarkup(play.cover,content.title)}</div><div class="dialog-content"><p class="eyebrow">${t(play.category)} / ${t('detailLabel')}</p><h2 id="detail-title">${esc(content.title)}</h2><p class="muted">${esc(content.description)}</p><h3>${t('aboutPlay')}</h3><p class="detail-story">${esc(screenNote(play.id,english()))}</p><dl class="detail-meta-list"><dt>${t('detailStatus')}</dt><dd style="margin:0">${t('detailNote')}</dd></dl>${browserPlays.has(play.id)?`<section class="pg-runtime"><h3>${t('runtime')}</h3><output class="pg-runtime-screen" aria-live="${play.id==='focus-timer'?'off':'polite'}"></output><div class="pg-runtime-buttons"></div></section>`:''}<div class="dialog-actions"><a class="button primary" href="/playground/play-editor.html?study=${encodeURIComponent(play.id)}">${t('workFrom')}</a><button class="button secondary" data-detail-flash>${t('flash')}</button></div></div>`,'detail-dialog');
  dialog.setAttribute('aria-labelledby','detail-title');currentDialog=dialog;paintCovers(dialog,english());
  mountScreenPrint(dialog.querySelector('.detail-art'), play.cover, english());
  if(browserPlays.has(play.id)) mountBrowserPlay(dialog,play.id,t,english());
  dialog.querySelector('[data-detail-flash]').onclick=()=>showFlash(play);
  dialog.addEventListener('close',()=>{if(currentDialog===dialog){currentDialog=null;activeId='';if(location.hash===`#${id}`)history.replaceState(null,'',location.pathname+location.search);}});
}
document.querySelector('#play-grid').addEventListener('click',e=>{
  const flash=e.target.closest('[data-flash]');if(flash){showFlash(catalog.find(p=>p.id===flash.dataset.flash));return;}
  const button=e.target.closest('[data-open]');if(button){if(location.hash===`#${button.dataset.open}`)openDetail();else location.hash=button.dataset.open;}
});
document.querySelector('#category-filters').addEventListener('click',event=>{
  const button=event.target.closest('[data-category]');
  if(!button)return;
  category=button.dataset.category;visibleCount=24;
  for(const option of button.parentElement.querySelectorAll('[data-category]')) option.setAttribute('aria-pressed',String(option===button));
  renderCards();
});
search.addEventListener('input',()=>{visibleCount=24;renderCards();});
document.querySelector('#gallery-sort').onchange=()=>{visibleCount=24;renderCards();};
document.querySelector('#load-more').onclick=event=>{
  const firstNew=visibleCount;
  visibleCount+=24;
  renderCards();
  if(event.detail===0)document.querySelectorAll('#play-grid .card-open')[firstNew]?.focus();
};
document.querySelector('#reset-filters').onclick=()=>{category='all';search.value='';visibleCount=24;render();search.focus();};
window.addEventListener('hashchange',openDetail);
initPlayPage(()=>{render();if(currentDialog?.open){const last=currentDialog;currentDialog=null;last.close();openDetail();}},'communityTitle');openDetail();
