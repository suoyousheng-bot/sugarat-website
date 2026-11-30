import { copy as siteCopy } from '/playground/src/i18n.f95c59e64a1e0a60.js';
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
const zh={explorePlays:'探索玩法',
  games:'游戏',business:'商务',learning:'学习',daily:'日常',curated:'精选推荐',sortName:'名称排序',discover:'发现',playsUnit:'个玩法',exploreMore:'继续探索更多玩法',allShown:'已展示全部玩法',myPlays:'我的玩法',communityTitle:'玩法社区 — sugarat',myTitle:'我的玩法 — sugarat',editorTitle:'编辑玩法 — sugarat',
  headline1:'把好玩的，',headline2:'都装进小屏幕。',communityIntro:'游戏、学习、工作与陪伴，发现日常的更多可能。',search:'搜索你想玩的',all:'全部',time:'时间与效率',companion:'角色与陪伴',music:'音乐与媒体',data:'数据与仪表',
  shareMine:'分享我的玩法',creator:'你的灵感，也值得被看见。',create:'创造新玩法',sampleNote:'玩法概念与模拟交互 · 实际支持以机型与固件版本为准',
  noMatches:'还没有找到这个玩法',noMatchesHint:'试试其他关键词，或换一个分类。',reset:'查看全部玩法',flash:'模拟烧录',view:'查看作品',close:'关闭',cancel:'取消',done:'完成',
  demo:'演示模式',demoNote:'当前为模拟数据，烧录与发布仅演示流程。',flashTitle:'把这个玩法，装进屏幕。',flashIntro:'体验一次完整的烧录流程，无需连接设备。',selectDevice:'选择演示设备',deviceRound:'圆屏徽章（示例）',deviceDesk:'桌面信息屏（示例）',flashStart:'开始模拟烧录',flashRunning:'正在演示烧录流程',flashComplete:'演示完成',flashCompleteNote:'模拟流程已结束，没有连接或写入真实设备。',flashCancel:'停止演示',stepConnect:'连接演示设备',stepCheck:'检查模拟固件',stepWrite:'演示写入进度',stepFinish:'完成演示',
  detailLabel:'玩法概念',aboutPlay:'玩法介绍',detailStory:'让一块小小的屏幕，成为日常里更有趣的存在。这是为社区准备的玩法概念，你可以体验界面与模拟烧录流程。',detailStatus:'发布说明',detailNote:'此案例没有可供下载的真实固件，设备适配与功能需在正式发布时单独确认。',guideLink:'查看烧录指南',
  myHeading:'我的玩法',myIntro:'收好你的灵感，让每一次创造都有归处。',upload:'上传固件',mySearch:'搜索我的玩法',allDevices:'全部设备',round:'圆屏徽章',desk:'桌面信息屏',draft:'未发布',review:'审核中',published:'已发布',changes:'需修改',more:'更多操作',edit:'编辑玩法',share:'分享至社区',delete:'删除作品',prepare:'完善并发布',feedback:'请补充操作与测试说明',newInspiration:'新的灵感，从这里开始。',emptyTitle:'你的第一个玩法，从这里开始',emptyHint:'上传已有固件，或把一个灵感变成新的玩法。',clear:'清除筛选',deleteTitle:'删除这个玩法？',deleteHint:'仅移除浏览器中的模拟作品，不影响本机文件。',confirmDelete:'确认删除',removed:'已删除模拟作品',saved:'草稿已保存',sessionSaved:'未存入浏览器。请保留当前页面；本地存储空间不足或不可用。',sampleStates:'作品与发布状态为示例 · 修改保存在当前浏览器',
  editorHeading:'把你的玩法，分享给更多人。',editorIntro:'补充玩法介绍，让更多人轻松上手。',introStep:'介绍玩法',firmwareStep:'配置固件',previewStep:'预览并提交',introHeading:'介绍你的玩法',cover:'玩法封面',replaceCover:'更换封面',coverHint:'正方形裁切 · JPG、PNG、WebP · 最大 5 MB',chooseSample:'选择示例封面',name:'玩法名称',namePlaceholder:'给你的玩法起个名字',summary:'一句话介绍',summaryPlaceholder:'这个玩法能带来什么体验？',category:'玩法分类',tags:'标签',tagsPlaceholder:'用逗号分隔，最多 5 个',content:'详细内容',contentHint:'支持 Markdown，可介绍功能、操作方式与已知问题',contentPlaceholder:'## 玩法介绍\n说说你的玩法能做什么\n\n## 操作方式\n如何开始、如何交互\n\n## 已知问题\n哪些功能还需要完善',cardPreview:'社区卡片预览',untitled:'未命名玩法',summaryPreview:'你的一句话介绍将显示在这里',private:'当前仅自己可见',next:'下一步',previous:'上一步',save:'保存草稿',saving:'保存中',unsaved:'有未保存的修改',backMy:'返回我的玩法',nextUp:'接下来',nextFirmware:'配置固件与适配设备',nextReview:'预览后提交审核',
  firmwareHeading:'为你的玩法，配置固件。',device:'适配设备',devicePlaceholder:'选择示例设备',revision:'硬件版本',revisionPlaceholder:'例如：圆屏徽章 V1',version:'固件版本',firmware:'固件文件',chooseFirmware:'选择固件文件',firmwareHint:'BIN、UF2 或 ZIP · 最大 32 MB，仅记录文件信息',firmwareSelected:'已选择 · 仅记录文件信息',requirements:'使用条件',requirementsPlaceholder:'网络、账号授权或配件要求，没有请填“无”',testing:'真机测试说明',testingPlaceholder:'填写测试设备、已验证功能和已知问题；未测试请明确注明',releaseNotes:'版本说明',releaseNotesPlaceholder:'这个版本增加或改善了什么？',source:'源码链接（选填）',license:'分享许可',personal:'仅供个人使用',mit:'MIT',apache:'Apache-2.0',reviewHeading:'发布前，最后看一眼。',reviewHint:'确认玩法介绍、适配设备与使用条件，再提交演示审核。',rights:'我有权分享这些内容，文件不含个人密码、密钥或访问令牌。',submit:'模拟提交审核',submitted:'已模拟提交审核',submittedNote:'作品已进入本地“审核中”状态，未上传文件或公开发布。',continueEdit:'继续编辑',leaveTitle:'离开前保存修改？',leaveHint:'尚未保存的修改会被丢弃。',discard:'放弃修改',nameRequired:'请填写玩法名称',summaryRequired:'请填写一句话介绍',contentRequired:'请填写详细内容',fieldRequired:'请填写此项',versionError:'请使用 1.0.0 格式的版本号',firmwareRequired:'请选择固件文件',firmwareError:'请选择非空的 BIN、UF2 或 ZIP 文件（不超过 32 MB）',sourceError:'请填写有效的 HTTPS 链接',tagsError:'最多填写 5 个标签',coverError:'请选择不超过 5 MB 的 JPG、PNG 或 WebP 图片',rightsRequired:'请先确认分享权限与文件内容',invalidRecord:'没有找到这个作品',returnLibrary:'回到我的玩法',localOnly:'内容仅保存在当前浏览器，上传与发布为演示流程。',reviewStatus:'本地模拟审核中',
};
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
  editorHeading:'Play editor', editorIntro:'Choose a cover and describe how the screen works. Save your idea here, then add firmware details when you have a build.',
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
Object.assign(zh, {
  projectsShort:'项目', viewProjects:'社区项目', publicSource:'公开分享源码', openCommunity:'开源社区', communityHome:'社区首页', archive:'玩法库', heroFeature:'本期推荐 · 像素伙伴', galleryHeading:'玩法社区',
  communityIntro:'一个口袋花园，或是只为一件事设的计时器。看看为 Button 设计的 45 个屏幕样例。', creator:'做一个自己的玩法。',
  myHeading:'我的玩法', myIntro:'从六个项目样例开始。在这里保留草稿，也可以下载带走。',
  importPlay:'导入玩法', exportPlay:'下载项目', imported:'已导入为新草稿', importError:'请选择小于 2.5 MB 的有效 Sugar At 玩法 JSON 文件。',
  support:'帮助', privacy:'隐私', screenStudio:'屏幕工作室', editorHeading:'玩法编辑器', editorIntro:'选择封面、写下屏幕玩法，就能保存草稿。有了固件文件，再补充适配信息。',
  flashTitle:'模拟烧录', workFrom:'以此创建草稿', aboutPlay:'屏幕说明', share:'准备模拟提交', prepare:'打开编辑器', upload:'添加固件信息',
  runtime:'浏览器体验', tryPlay:'试玩', rollDice:'再掷一次', flipWord:'翻面', nextWord:'下一个词', startTimer:'开始', pauseTimer:'暂停', restartTimer:'重置',
  guideLink:'固件指南', guideHeading:'固件指南', guideIntro:'一个玩法可以呈现屏幕设计，可安装固件还需要明确适用的设备和硬件版本。',
  companionStatus:'设备适配', helperSource:'仅选择可信来源且明确适配硬件版本的固件。', guideCurrent:'当前公开玩法库展示屏幕样例，模拟烧录可体验操作流程，不会向硬件写入。'
});
Object.assign(en, {
  myIntro:'Drafts and submissions saved in this browser.', editorIntro:'Add your play and its device build.',
  prepare:'Edit draft', upload:'Upload firmware', releaseDevice:'Select a device',
  firmwareHint:'BIN, UF2 or ZIP, up to 32 MB.', firmwareSelected:'Ready to upload',
  reselectFirmware:'Choose the firmware file again.', fileSessionOnly:'Keep this page open or reselect the file when you return.',
  reviewHint:'Check the build and sharing details.', localOnly:'Submitted files stay private during review.',
  submit:'Submit for review', submitted:'Submitted for review', submittedNote:'Track the release in My plays. Approval adds it to The Collection.',
  review:'In review', published:'Published', changes:'Rejected', withdrawn:'Withdrawn', processing:'Awaiting confirmation', sending:'Sending…',
  returnLibrary:'My plays', rights:'I have the right to share these files and have removed private keys and passwords.',
  trackedRelease:'Review status is available in My plays.', retry:'Resume submission', retrySubmission:'Delivery is unconfirmed. Retry to check the same submission.',
  submissionRate:'Please wait a moment and retry.', releaseConflict:'The stored submission differs from this copy. Open My plays to check its status.',
  releaseCover:'Choose another JPG, PNG or WebP cover, or use a preset. The submitted cover must be a still image.',
  releaseSource:'Enter an HTTPS source link without a username or password.',
  releaseOptions:'Choose a listed category and cover. Then check the target device, version and license in the next step.',
  releaseSize:'Use a firmware file up to 32 MB and choose a smaller cover.',
  releaseInvalid:'Check the build, cover and release details before submitting again.',
  syncIssue:'Couldn’t refresh all review statuses. Showing the last known status.',
  newDraftCopy:'Copy to a new draft', delete:'Remove from this browser', deleteTitle:'Remove this local record?',
  deleteHint:'You will lose this browser’s review tracking. A submitted release stays with the review team.',
  removed:'Removed from this browser.'
});
Object.assign(zh, {
  myIntro:'查看这个浏览器中保存的草稿和提交记录。', editorIntro:'添加玩法介绍及适配设备的固件。',
  prepare:'编辑草稿', upload:'上传固件', releaseDevice:'选择适配设备',
  firmwareHint:'BIN、UF2 或 ZIP，最大 32 MB。',firmwareSelected:'已准备上传',
  reselectFirmware:'请重新选择固件文件。',fileSessionOnly:'请保持页面打开，再次打开草稿时需重新选择固件。',
  reviewHint:'请确认固件版本及分享信息。', localOnly:'审核期间，提交的文件仅供审核团队查看。',
  submit:'提交审核', submitted:'已提交审核', submittedNote:'可在“我的玩法”查看进度。通过审核后会自动加入 The Collection。',
  review:'审核中',published:'已发布',changes:'未通过',withdrawn:'已撤下',processing:'等待确认',sending:'正在提交…',
  returnLibrary:'我的玩法', rights:'我有权分享这些文件，且已移除私钥和密码。',
  trackedRelease:'可在“我的玩法”查看审核状态。', retry:'继续提交', retrySubmission:'暂未确认是否送达。重试会核对同一份提交。',
  releaseCover:'请重新选择 JPG、PNG、WebP 静态图片，或选择预设封面。', releaseSource:'请填写不含用户名和密码的 HTTPS 源码地址。',
  releaseOptions:'请选择列表中的分类和封面，并在下一步核对设备、版本和许可。',releaseSize:'请使用不超过 32 MB 的固件，并换一张较小的封面。',
  submissionRate:'请稍候再试。',releaseConflict:'该提交与当前副本不同，请到“我的玩法”核对状态。',releaseInvalid:'请检查固件、封面及版本信息后再提交。',
  syncIssue:'部分审核状态暂未刷新，显示上次获取的结果。',newDraftCopy:'复制为新草稿',
  delete:'移除本地记录',deleteTitle:'移除这条本地记录？',deleteHint:'此浏览器将失去该记录的审核进度查询，已提交的版本仍在审核系统中。',removed:'已移除本地记录。'
});
let locale='en';
try{locale=localStorage.getItem('sugarat-language')==='zh-CN'?'zh-CN':'en';}catch{}
export const english=()=>locale==='en';
export const t=key=>(english()?en:zh)[key] || siteCopy[locale][key] || key;
export function initPlayPage(onChange,titleKey){
  function apply(){
    document.documentElement.lang=locale;document.title=t(titleKey);
    document.querySelectorAll('[data-i18n]').forEach(el=>{el.textContent=t(el.dataset.i18n);});
    document.querySelectorAll('[data-i18n-aria]').forEach(el=>el.setAttribute('aria-label',t(el.dataset.i18nAria)));
    document.querySelectorAll('[data-locale]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.locale===locale)));
    document.querySelectorAll('[data-placeholder]').forEach(el=>el.placeholder=t(el.dataset.placeholder));
    onChange();
    document.documentElement.dataset.playReady='true';
    window.dispatchEvent(new CustomEvent('sugarat:play-render',{detail:{locale}}));
  }
  document.querySelectorAll('[data-locale]').forEach(button=>button.addEventListener('click',()=>{
    locale=button.dataset.locale;try{localStorage.setItem('sugarat-language',locale);}catch{}apply();
  }));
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
  const title=play.title||play[english()?'en':'zh-CN']?.title||'';
  const dialog=modal(`<div class="flash-cover">${coverMarkup(play.cover,title,play.customCover)}</div><div class="dialog-content"><p class="eyebrow">${t('demo')}</p><h2>${t('flashTitle')}</h2><p class="muted">${escapeHTML(title)} · ${t('flashIntro')}</p><div class="flash-flow"><label class="field">${t('selectDevice')}<select id="flash-device"><option>${t('deviceRound')}</option><option>${t('deviceDesk')}</option></select></label><p class="form-help">${t('demoNote')}</p><button class="button primary" id="flash-start">${t('flashStart')}</button></div></div>`,'flash-dialog');
  paintCovers(dialog,english());let timer;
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
