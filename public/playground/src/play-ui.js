import { copy as siteCopy } from './i18n.js';
import { coverMarkup,paintCovers } from './play-covers.js';
export const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const icons={
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  upload:'<path d="M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  usb:'<path d="M12 21V3m-3 3 3-3 3 3M12 15l-6-4V8m6 5 6-4V6"/><circle cx="6" cy="6" r="2"/><path d="M16 3h4v4h-4"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  edit:'<path d="m15 4 5 5M4 20l5-1L21 7l-5-5L4 14v6Z"/>',
  share:'<circle cx="6" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 10 6-4m-6 8 6 4"/>',
  trash:'<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
  device:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/>',
  back:'<path d="m13 5-7 7 7 7m-7-7h15"/>'
};
export const icon=(name,cls='')=>`<svg class="ui-icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]||icons.device}</svg>`;
const en={explorePlays:'Explore plays',
  games:'Games',business:'Work',learning:'Learning',daily:'Everyday',curated:'Curated',sortName:'Name',discover:'Explore',playsUnit:'plays',exploreMore:'Explore more plays',allShown:'All plays shown',myPlays:'My plays',communityTitle:'The Playground — sugarAT',myTitle:'My plays — sugarAT',editorTitle:'Create a play — sugarAT',headline1:'A tiny world.',headline2:'With you.',communityIntro:'Play, learn, work, and find a little everyday wonder.',search:'Search plays',all:'All',time:'Time & focus',companion:'Companions',music:'Music & media',data:'Data & tools',shareMine:'Share your play',creator:'Your ideas deserve to be seen.',create:'Create a play',sampleNote:'Concepts & simulated interactions · Check each hardware release',noMatches:'No plays found just yet',noMatchesHint:'Try another search or category.',reset:'Explore all plays',flash:'Preview flash',view:'View play',close:'Close',cancel:'Cancel',done:'Done',demo:'Demo',demoNote:'Sample data. Flashing and publishing are simulated.',flashTitle:'A new idea for your screen.',flashIntro:'Try a complete flashing flow. No device needed.',selectDevice:'Select a demo device',deviceRound:'Round badge (sample)',deviceDesk:'Desk display (sample)',flashStart:'Start simulated flashing',flashRunning:'Simulating the flashing process',flashComplete:'Demo complete',flashCompleteNote:'No physical device was connected or written.',flashCancel:'Stop demo',stepConnect:'Connect demo device',stepCheck:'Check sample firmware',stepWrite:'Simulate writing',stepFinish:'Finish demo',detailLabel:'Play concept',aboutPlay:'About this play',detailStory:'A little screen can make everyday life more interesting. Explore this community concept and try the simulated flashing flow.',detailStatus:'Release information',detailNote:'No downloadable firmware is available for this concept. Compatibility requires separate verification.',guideLink:'Read the flash guide',myHeading:'Your ideas stay with you.',myIntro:'A home for your ideas and everything you create.',upload:'Upload firmware',mySearch:'Search my plays',allDevices:'All devices',round:'Round badge',desk:'Desk display',draft:'Unpublished',review:'In review',published:'Published',changes:'Changes needed',more:'More actions',edit:'Edit play',share:'Share to community',delete:'Delete play',prepare:'Prepare to publish',feedback:'Add controls and testing details',newInspiration:'Your next idea starts here.',emptyTitle:'Your first play starts here',emptyHint:'Add existing firmware, or turn a spark into a new play.',clear:'Clear filters',deleteTitle:'Delete this play?',deleteHint:'Only removes the browser demo entry. Local files are kept.',confirmDelete:'Delete play',removed:'Demo play removed',saved:'Draft saved',sessionSaved:'Not saved to this browser. Keep this page open; storage is full or unavailable.',sampleStates:'Sample works & publication states · Changes stay in this browser',editorHeading:'What will you make?',editorIntro:'Add a little context to help everyone get started.',introStep:'Introduce your play',firmwareStep:'Configure firmware',previewStep:'Preview & submit',introHeading:'Introduce your play',cover:'Play cover',replaceCover:'Change cover',coverHint:'Square crop · JPG, PNG, WebP · Up to 5 MB',chooseSample:'Choose a sample cover',name:'Play name',namePlaceholder:'Give your play a name',summary:'Short description',summaryPlaceholder:'What can people experience?',category:'Category',tags:'Tags',tagsPlaceholder:'Comma separated, up to 5',content:'Details',contentHint:'Markdown supported: features, controls and known issues',contentPlaceholder:'## About this play\nWhat does it do?\n\n## Controls\nHow to get started\n\n## Known issues\nWhat needs work?',cardPreview:'Community card preview',untitled:'Untitled play',summaryPreview:'Your short description will appear here',private:'Only visible to you',next:'Next',previous:'Back',save:'Save draft',saving:'Saving',unsaved:'Unsaved changes',backMy:'Back to my plays',nextUp:'Up next',nextFirmware:'Configure firmware and hardware',nextReview:'Preview and submit for review',firmwareHeading:'Set up your firmware.',device:'Compatible device',devicePlaceholder:'Select sample hardware',revision:'Hardware revision',revisionPlaceholder:'For example: Round badge V1',version:'Firmware version',firmware:'Firmware file',chooseFirmware:'Choose firmware file',firmwareHint:'BIN, UF2 or ZIP · Up to 32 MB. File metadata only.',firmwareSelected:'Selected · Metadata only',requirements:'Requirements',requirementsPlaceholder:'Network, accounts or accessories? Enter “None” if not needed.',testing:'Device testing',testingPlaceholder:'List hardware, verified functions and known issues. State if untested.',releaseNotes:'Release notes',releaseNotesPlaceholder:'What has changed in this version?',source:'Source URL (optional)',license:'Sharing license',personal:'Personal use only',mit:'MIT',apache:'Apache-2.0',reviewHeading:'One last look before sharing.',reviewHint:'Check the details and requirements before simulating submission.',rights:'I have sharing rights. Files contain no passwords, keys or access tokens.',submit:'Simulate submission',submitted:'Submitted to demo review',submittedNote:'Your play is locally in review. No files were uploaded or published.',continueEdit:'Keep editing',leaveTitle:'Save before leaving?',leaveHint:'Unsaved changes will be discarded.',discard:'Discard changes',nameRequired:'Enter a play name',summaryRequired:'Add a short description',contentRequired:'Add play details',fieldRequired:'Complete this field',versionError:'Use a version such as 1.0.0',firmwareRequired:'Choose a firmware file',firmwareError:'Choose a non-empty BIN, UF2 or ZIP up to 32 MB',sourceError:'Enter a valid HTTPS URL',tagsError:'Use no more than 5 tags',coverError:'Choose a JPG, PNG or WebP up to 5 MB',rightsRequired:'Confirm sharing rights and file contents',invalidRecord:'This play could not be found',returnLibrary:'Back to my plays',localOnly:'Saved in this browser. Uploading and publishing are simulated.',reviewStatus:'In local demo review'
};
Object.assign(en, {
  projectsShort:'Projects', viewProjects:'Community projects', publicSource:'Share source publicly', openCommunity:'Open Source', communityHome:'Community home', archive:'Play library',
  heroFeature:'Featured · Pixel companion', galleryHeading:'Playground',
  communityIntro:'A pocket garden. A timer for one thing. Explore 45 screen studies for The Button.',
  creator:'Make your own play.', myHeading:'My plays', myIntro:'Six sample projects to start with. Keep your own drafts here, or take a copy with you.',
  importPlay:'Import a play', exportPlay:'Download project', imported:'Imported as a new draft',
  importError:'Choose a valid Sugar At play JSON file under 2.5 MB.', support:'Help', privacy:'Privacy', screenStudio:'Screen Studio',
  editorHeading:'Play editor', editorIntro:'Draw the screen, document the controls and prepare your firmware metadata.',
  headline1:'Playground', headline2:'', flash:'Flash demo', flashTitle:'Flash simulator', flashIntro:'Rehearse the install in this browser.',
  detailLabel:'Screen study', detailStatus:'Firmware availability', detailNote:'Concept preview. A device build and tested hardware revision have yet to be released.',
  workFrom:'Start from this study', aboutPlay:'Screen notes', newInspiration:'Start a new project.',
  myTitle:'My plays — Sugar At', communityTitle:'Playground — Sugar At', editorTitle:'Play editor — Sugar At',
  share:'Prepare demo submission', prepare:'Open in editor', upload:'Add firmware details', localOnly:'Drafts stay in this browser. Publishing and firmware installs are simulated.',
  sampleStates:'Sample projects include illustrative release statuses. Your edits stay in this browser.',
  runtime:'Browser preview', tryPlay:'Try the play', rollDice:'Roll again', flipWord:'Flip card', nextWord:'Next word', startTimer:'Start', pauseTimer:'Pause', restartTimer:'Reset',
  guideLink:'Firmware guide', guideHeading:'Firmware guide', guideIntro:'A play describes a screen. A firmware release also identifies the exact board it can run on.',
  companionStatus:'Device support', helperSource:'Only use a build from a trusted source with a matching hardware revision.',
  guideCurrent:'The public library contains screen studies. The flash simulator rehearses the steps and never writes to hardware.'
});
const locale='en';
export const t=key=>en[key] || siteCopy.en[key] || key;
export function initPlayPage(onChange,titleKey){
  function apply(){
    document.documentElement.lang=locale;document.title=t(titleKey);
    document.querySelectorAll('[data-i18n]').forEach(el=>{el.textContent=t(el.dataset.i18n);});
    document.querySelectorAll('[data-i18n-aria]').forEach(el=>el.setAttribute('aria-label',t(el.dataset.i18nAria)));
    document.querySelectorAll('[data-placeholder]').forEach(el=>el.placeholder=t(el.dataset.placeholder));
    onChange();
    document.documentElement.dataset.playReady='true';
    window.dispatchEvent(new CustomEvent('sugarat:play-render',{detail:{locale}}));
  }
  apply();
}
let toastTimer;
export function toast(message){let el=document.querySelector('#play-toast');if(!el){el=document.createElement('div');el.id='play-toast';el.className='play-toast';el.setAttribute('role','status');document.body.append(el);}el.textContent=message;el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),3500);}
export function modal(content,cls=''){
  const el=document.createElement('dialog');el.className=`play-dialog ${cls}`;el.innerHTML=`<button type="button" class="dialog-close" aria-label="${t('close')}">${icon('close')}</button>${content}`;document.body.append(el);
  el.querySelector('.dialog-close').onclick=()=>el.close();el.addEventListener('click',e=>{if(e.target!==el)return;const r=el.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)el.close();});
  const title=el.querySelector('h2');if(title){if(!title.id)title.id='play-dialog-'+Math.random().toString(36).slice(2);el.setAttribute('aria-labelledby',title.id);}
  el.addEventListener('close',()=>el.remove(),{once:true});el.showModal();return el;
}
export function showFlash(play){
  const title=play.title||play.en?.title||'';
  const dialog=modal(`<div class="flash-cover">${coverMarkup(play.cover,title,play.customCover)}</div><div class="dialog-content"><p class="eyebrow">${t('demo')}</p><h2>${t('flashTitle')}</h2><p class="muted">${escapeHTML(title)} · ${t('flashIntro')}</p><div class="flash-flow"><label class="field">${t('selectDevice')}<select id="flash-device"><option>${t('deviceRound')}</option><option>${t('deviceDesk')}</option></select></label><p class="form-help">${t('demoNote')}</p><button class="button primary" id="flash-start">${t('flashStart')}</button></div></div>`,'flash-dialog');
  paintCovers(dialog);let timer;
  dialog.querySelector('#flash-start').onclick=()=>{
    dialog.querySelector('.flash-flow').innerHTML=`<p class="flash-stage" role="status">${t('stepConnect')}</p><progress max="100" value="0" aria-label="${t('flashRunning')}"></progress><p class="progress-number">0%</p><button class="button secondary" id="flash-cancel">${t('flashCancel')}</button>`;
    let progress=0;dialog.querySelector('#flash-cancel').onclick=()=>dialog.close();
    timer=setInterval(()=>{
      progress=Math.min(100,progress+5);dialog.querySelector('progress').value=progress;dialog.querySelector('.progress-number').textContent=`${progress}%`;
      dialog.querySelector('.flash-stage').textContent=t(progress<20?'stepConnect':progress<40?'stepCheck':progress<100?'stepWrite':'stepFinish');
      if(progress===100){clearInterval(timer);dialog.querySelector('.flash-flow').innerHTML=`<div class="completion-icon">${icon('check')}</div><h3>${t('flashComplete')}</h3><p class="muted" role="status">${t('flashCompleteNote')}</p><button class="button primary" id="flash-done">${t('done')}</button>`;dialog.querySelector('#flash-done').onclick=()=>dialog.close();}
    },110);
  };
  dialog.addEventListener('close',()=>clearInterval(timer),{once:true});
}
// Intentionally small Markdown surface: raw HTML is always escaped.
function inlineMarkdown(raw) {
  const links=[];
  const withLinks=String(raw).replace(/\[([^\]\n]+)\]\((https:\/\/[^\s)]+)\)/g,(whole,label,url)=>{
    try { const parsed=new URL(url); if(parsed.protocol!=='https:')return whole; }
    catch { return whole; }
    const token=`\u0000LINK${links.length}\u0000`;
    links.push(`<a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(label)}</a>`);
    return token;
  });
  return escapeHTML(withLinks).replace(/\*\*([^*\n]+)\*\*/g,'<strong>$1</strong>')
    .replace(/\u0000LINK(\d+)\u0000/g,(_,index)=>links[Number(index)]||'');
}
export function renderMarkdown(value) {
  let html='',list='';
  const close=()=>{if(list){html+=`</${list}>`;list='';}};
  for(const line of String(value??'').replace(/\r\n?/g,'\n').split('\n')) {
    const item=line.match(/^\s*(?:([-*]) |(\d+)\. )(.*)$/);
    if(item){const tag=item[2]?'ol':'ul';if(list!==tag){close();list=tag;html+=`<${tag}>`;}html+=`<li>${inlineMarkdown(item[3])}</li>`;continue;}
    close();
    const heading=line.match(/^(#{1,3})\s+(.+)$/);
    if(heading){const level=Math.min(4,heading[1].length+1);html+=`<h${level}>${inlineMarkdown(heading[2])}</h${level}>`;}
    else if(line.trim()) html+=`<p>${inlineMarkdown(line)}</p>`;
  }
  close();return html;
}
