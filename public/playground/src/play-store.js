export const STORAGE_KEY='sugarat-demo-plays-v1';
const defaultContent="## About this play\nA quiet little screen for your everyday rhythm.\n\n## Controls\nTap to start or pause. Press and hold to return.\n\n## Known issues\nThis is an interface demonstration, not a tested device build.";
export const blankPlay=()=>({id:globalThis.crypto?.randomUUID?.()||`play-${Date.now()}-${Math.random().toString(36).slice(2)}`,title:'',summary:'',content:'',category:'time',tags:'',cover:'focus',customCover:'',status:'draft',device:'',revision:'',version:'1.0.0',firmware:null,requirements:'',testing:'',releaseNotes:'',source:'',license:'personal',updated:new Date().toISOString()});
export function samplePlays(){
  return [
    ['sample-pet','Pixel companion','A tiny cat for your everyday.','pixel','companion','published'],
    ['sample-focus','Focus clock','A little time for just one thing.','focus','time','draft'],
    ['sample-music','Pocket music','A screen that moves with your music.','vinyl','music','published'],
    ['sample-weather','Weather station','A quick glance at the day ahead.','weather','data','review'],
    ['sample-stars','Starry dial','Carry a small patch of the night sky.','stars','time','changes'],
    ['sample-face','Mood badge','A little expression of how you feel.','face','companion','draft']
  ].map(([id,enTitle,enSummary,cover,category,status])=>({...blankPlay(),id,title:enTitle,enTitle,summary:enSummary,enSummary,cover,category,status,content:defaultContent,device:'round',revision:'Round badge · Sample hardware',firmware:{name:'demo-firmware.bin',bytes:1048576,demo:true},requirements:'No extra accessories. Demonstration only.',testing:'Interface demonstration. Not tested on physical hardware.',releaseNotes:'Initial interface demonstration.'}));
}

// Translate only unchanged built-in sample fields; never overwrite a user-authored edit.
const legacySampleFields={"sample-pet":{"title":"像素伙伴","summary":"让一只小猫，住进你的电子吧唧。","content":"## 玩法介绍\n一个安静的小屏幕，让日常多一点自己的节奏。\n\n## 操作方式\n轻触开始或暂停，长按返回。\n\n## 已知问题\n这是界面演示，尚未进行真机测试。","revision":"圆屏徽章 · 示例硬件","requirements":"无需额外配件；此处为模拟说明。","testing":"界面演示，未进行真机测试。","releaseNotes":"首个界面演示版本。"},"sample-focus":{"title":"桌面专注时钟","summary":"把时间，留给眼前这一件事。","content":"## 玩法介绍\n一个安静的小屏幕，让日常多一点自己的节奏。\n\n## 操作方式\n轻触开始或暂停，长按返回。\n\n## 已知问题\n这是界面演示，尚未进行真机测试。","revision":"圆屏徽章 · 示例硬件","requirements":"无需额外配件；此处为模拟说明。","testing":"界面演示，未进行真机测试。","releaseNotes":"首个界面演示版本。"},"sample-music":{"title":"随身音乐屏","summary":"让小小的屏幕，跟着音乐转动。","content":"## 玩法介绍\n一个安静的小屏幕，让日常多一点自己的节奏。\n\n## 操作方式\n轻触开始或暂停，长按返回。\n\n## 已知问题\n这是界面演示，尚未进行真机测试。","revision":"圆屏徽章 · 示例硬件","requirements":"无需额外配件；此处为模拟说明。","testing":"界面演示，未进行真机测试。","releaseNotes":"首个界面演示版本。"},"sample-weather":{"title":"天气小站","summary":"出门前，抬眼看看今天的天气。","content":"## 玩法介绍\n一个安静的小屏幕，让日常多一点自己的节奏。\n\n## 操作方式\n轻触开始或暂停，长按返回。\n\n## 已知问题\n这是界面演示，尚未进行真机测试。","revision":"圆屏徽章 · 示例硬件","requirements":"无需额外配件；此处为模拟说明。","testing":"界面演示，未进行真机测试。","releaseNotes":"首个界面演示版本。"},"sample-stars":{"title":"星空表盘","summary":"把一小片星空，装进口袋。","content":"## 玩法介绍\n一个安静的小屏幕，让日常多一点自己的节奏。\n\n## 操作方式\n轻触开始或暂停，长按返回。\n\n## 已知问题\n这是界面演示，尚未进行真机测试。","revision":"圆屏徽章 · 示例硬件","requirements":"无需额外配件；此处为模拟说明。","testing":"界面演示，未进行真机测试。","releaseNotes":"首个界面演示版本。"},"sample-face":{"title":"表情徽章","summary":"今天的心情，用表情告诉世界。","content":"## 玩法介绍\n一个安静的小屏幕，让日常多一点自己的节奏。\n\n## 操作方式\n轻触开始或暂停，长按返回。\n\n## 已知问题\n这是界面演示，尚未进行真机测试。","revision":"圆屏徽章 · 示例硬件","requirements":"无需额外配件；此处为模拟说明。","testing":"界面演示，未进行真机测试。","releaseNotes":"首个界面演示版本。"}};
function englishSampleFields(entries){
  const defaults=new Map(samplePlays().map(p=>[p.id,p]));
  return entries.map(entry=>{
    const old=legacySampleFields[entry.id], current=defaults.get(entry.id);
    if(!old || !current) return entry;
    const next={...entry};
    for(const key of Object.keys(old)) if(next[key]===old[key]) next[key]=current[key];
    return next;
  });
}
function validPlay(p){return p&&typeof p.id==='string'&&typeof p.title==='string'&&typeof p.summary==='string'&&['draft','review','published','changes'].includes(p.status)&&typeof p.cover==='string';}
export function createPlayStore(storage){
  if(!storage){try{storage=globalThis.localStorage;}catch{storage=null;}}
  let entries=samplePlays();let persistent=true;
  try{const saved=storage.getItem(STORAGE_KEY);if(saved){const parsed=JSON.parse(saved);if(Array.isArray(parsed)&&parsed.every(validPlay))entries=englishSampleFields(parsed);}}catch{persistent=false;}
  function commit(next){try{storage.setItem(STORAGE_KEY,JSON.stringify(next));persistent=true;}catch{persistent=false;}entries=next;return persistent;}
  return {
    all:()=>structuredClone(entries),get:id=>{const item=entries.find(p=>p.id===id);return item?structuredClone(item):null;},
    save(play){const next=entries.filter(p=>p.id!==play.id);next.unshift({...structuredClone(play),updated:new Date().toISOString()});return commit(next);},
    remove:id=>commit(entries.filter(p=>p.id!==id)),reset:()=>commit(samplePlays()),persistent:()=>persistent
  };
}
export function validatePlay(play,step){
  const errors={};
  if(!play.title?.trim())errors.title='nameRequired';
  if(step>=1){
    if(!play.summary?.trim())errors.summary='summaryRequired';
    if(!play.content?.trim())errors.content='contentRequired';
    if(play.tags?.split(/[,，]/).filter(t=>t.trim()).length>5)errors.tags='tagsError';
  }
  if(step>=2){
    for(const key of ['device','revision','requirements','testing','releaseNotes'])if(!play[key]?.trim())errors[key]='fieldRequired';
    if(!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(play.version||''))errors.version='versionError';
    if(!play.firmware?.name||play.firmware.bytes<=0)errors.firmware='firmwareRequired';
    if(play.source){try{if(new URL(play.source).protocol!=='https:')errors.source='sourceError';}catch{errors.source='sourceError';}}
  }
  return errors;
}

// A portable, local editing document. Firmware binaries never enter this format.
const documentType = 'sugarat.play';
const textLimits = {
  title: 40, summary: 100, content: 15000, category: 40, tags: 120, cover: 60,
  device: 24, revision: 80, version: 40, requirements: 2000, testing: 3000,
  releaseNotes: 3000, source: 1000, license: 32, customCover: 2400000
};

export function exportPlay(play) {
  const project = {};
  for (const key of Object.keys(textLimits)) project[key] = String(play[key] || '');
  project.firmware = play.firmware ? {name:play.firmware.name,bytes:play.firmware.bytes} : null;
  return JSON.stringify({format:documentType,version:1,project}, null, 2);
}

export function importPlay(json, allowedCovers, allowedCategories) {
  const parsed = JSON.parse(json);
  if (parsed?.format !== documentType || parsed.version !== 1 ||
      !parsed.project || typeof parsed.project !== 'object') throw Error('format');
  const data = parsed.project;
  const result = blankPlay();
  for (const [key, limit] of Object.entries(textLimits)) {
    if (!(key in data)) continue;
    if (typeof data[key] !== 'string' || data[key].length > limit) throw Error('field');
    result[key] = data[key];
  }
  const isKnown = allowedCovers.includes(result.cover) && allowedCategories.includes(result.category);
  if (!isKnown || !result.title.trim() || !['', 'round', 'desk'].includes(result.device) ||
      !['personal','mit','apache'].includes(result.license)) throw Error('field');
  if (result.customCover && !/^data:image\/(?:png|jpeg|webp);base64,[a-z\d+/]+=*$/i.test(result.customCover)) throw Error('image');
  if (result.source && new URL(result.source).protocol !== 'https:') throw Error('source');
  if (data.firmware !== null && data.firmware !== undefined) {
    const file = data.firmware;
    if (typeof file.name !== 'string' || file.name.length > 255 || !/\.(bin|uf2|zip)$/i.test(file.name) ||
        !Number.isSafeInteger(file.bytes) || file.bytes <= 0 || file.bytes > 32 * 1024 * 1024) throw Error('firmware');
    result.firmware = {name:file.name, bytes:file.bytes};
  }
  return result;
}
