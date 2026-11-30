export const STORAGE_KEY='sugarat-demo-plays-v1';
const defaultContent='## 玩法介绍\n一个安静的小屏幕，让日常多一点自己的节奏。\n\n## 操作方式\n轻触开始或暂停，长按返回。\n\n## 已知问题\n这是界面演示，尚未进行真机测试。';
export const blankPlay=()=>({id:globalThis.crypto?.randomUUID?.()||`play-${Date.now()}-${Math.random().toString(36).slice(2)}`,title:'',summary:'',content:'',category:'time',tags:'',cover:'focus',customCover:'',status:'draft',device:'',revision:'',version:'1.0.0',firmware:null,requirements:'',testing:'',releaseNotes:'',source:'',license:'personal',updated:new Date().toISOString()});
const samples = [
    ['sample-pet','像素伙伴','Pixel companion','让一只小猫，住进你的电子吧唧。','A tiny cat for your everyday.','pixel','companion','published'],
    ['sample-focus','桌面专注时钟','Focus clock','把时间，留给眼前这一件事。','A little time for just one thing.','focus','time','draft'],
    ['sample-music','随身音乐屏','Pocket music','让小小的屏幕，跟着音乐转动。','A screen that moves with your music.','vinyl','music','published'],
    ['sample-weather','天气小站','Weather station','出门前，抬眼看看今天的天气。','A quick glance at the day ahead.','weather','data','review'],
    ['sample-stars','星空表盘','Starry dial','把一小片星空，装进口袋。','Carry a small patch of the night sky.','stars','time','changes'],
    ['sample-face','表情徽章','Mood badge','今天的心情，用表情告诉世界。','A little expression of how you feel.','face','companion','draft']
  ];
const sampleFields = {
  content: [defaultContent, '## Screen idea\nA study for the round Button display.\n\n## Controls\nTap to start or pause. Hold to return.\n\n## Test notes\nScreen concept for the browser. Hardware testing is pending.'],
  revision: ['圆屏徽章 · 示例硬件', 'Round badge · sample hardware'],
  requirements: ['无需额外配件；此处为模拟说明。', 'Browser preview. No accessories required.'],
  testing: ['界面演示，未进行真机测试。', 'Screen concept. Hardware testing is pending.'],
  releaseNotes: ['首个界面演示版本。', 'First screen study.']
};
export function samplePlays(){
  const fields = Object.fromEntries(Object.entries(sampleFields).map(([key,values])=>[key,values[0]]));
  return samples.map(([id,title,enTitle,summary,enSummary,cover,category,status])=>({...blankPlay(),...fields,id,title,enTitle,summary,enSummary,cover,category,status,device:'round',firmware:{name:'demo-firmware.bin',bytes:1048576,demo:true}}));
}
export function localizeSample(play, useEnglish) {
  const sample = samples.find(row => row[0] === play?.id);
  if (!sample) return play;
  const translated = {...play};
  const fields = {...sampleFields, title:[sample[1],sample[2]], summary:[sample[3],sample[4]]};
  for (const [key, values] of Object.entries(fields)) {
    if (values.includes(play[key])) translated[key] = values[useEnglish ? 1 : 0];
  }
  return translated;
}
function validPlay(p) {
  return p && typeof p.id === 'string' && typeof p.title === 'string' && typeof p.summary === 'string' && typeof p.cover === 'string';
}

let templates;
function migrateDrafts(records) {
  templates ||= samplePlays();
  return records.filter(validPlay).flatMap(record => {
    const template = templates.find(p => p.id === record.id);
    if (template && record.firmware?.demo) {
      const untouched = [template, localizeSample(template, true)].some(sample =>
        Object.keys(sample).every(key => ['updated', 'firmware'].includes(key) || record[key] === sample[key])
      );
      if (untouched) return [];
    }
    if (record.release?.id && record.release?.ownerToken) return [record];
    return [{...record, status:'draft', firmware:record.firmware?.demo ? null : record.firmware}];
  });
}

export function createPlayStore(storage) {
  if (!storage) { try { storage = globalThis.localStorage; } catch {} }
  let entries = [], persistent = true;
  function read() {
    if (!persistent) return entries;
    try {
      const raw = storage.getItem(STORAGE_KEY);
      entries = raw ? migrateDrafts(JSON.parse(raw)) : [];
    } catch { persistent = false; }
    return entries;
  }
  function commit(next) {
    try { storage.setItem(STORAGE_KEY, JSON.stringify(next)); persistent = true; }
    catch { persistent = false; }
    entries = next;
    return persistent;
  }
  return {
    all: () => structuredClone(read()),
    get: id => structuredClone(read().find(p => p.id === id) || null),
    save(play) {
      return commit([{...structuredClone(play), updated:new Date().toISOString()}, ...read().filter(p => p.id !== play.id)]);
    },
    remove: id => commit(read().filter(p => p.id !== id)),
    reset: () => commit([]),
    persistent: () => persistent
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
    if(play.source){try{const url=new URL(play.source);if(url.protocol!=='https:'||url.username||url.password)errors.source='sourceError';}catch{errors.source='sourceError';}}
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
