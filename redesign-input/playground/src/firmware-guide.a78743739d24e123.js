import {initPlayPage, english, t, showFlash} from '/playground/src/play-ui.c25e620f56b47bac.js';
import {catalog} from './play-catalog.js';

const copy = {
  en:{
    title:'Before you flash',
    rows:[
      ['Hardware target','Check the device family and board revision against the release. “Round badge” and “Desk display” in the simulator are two example targets.'],
      ['Firmware file','The editor accepts .bin, .uf2 and .zip files up to 32 MB. Submit the build for review before it appears in The Collection.'],
      ['Version & release notes','Give the build a version such as 1.0.0. Document what changed, required services or accessories and checks on the actual board.'],
      ['Source & permissions','Attach an HTTPS source link when available, select the sharing license and confirm that the project is yours to share.']
    ],
    demo:'Rehearse an install',steps:['Pick a play and select a sample device.','Start the simulated connection and firmware check.','Watch the write sequence or cancel it. The simulator reports completion in the browser.'],
    action:'Try the simulator',editor:'Submit a firmware release',status:'Device builds',detail:'Approved player releases appear in The Collection with their build and target revision.'
  },
  zh:{
    title:'烧录前核对',
    rows:[
      ['目标设备','将设备系列和主板版本与固件发布信息核对。模拟器中的“圆屏徽章”和“桌面信息屏”是两个演示目标。'],
      ['固件文件','编辑器接受不超过 32 MB 的 .bin、.uf2 和 .zip 文件。提交固件，审核通过后会自动加入 The Collection。'],
      ['版本和更新说明','填写类似 1.0.0 的版本号，说明变更、所需服务或配件，以及真机测试情况。'],
      ['源码与权限','如有公开源码，可附上 HTTPS 链接；同时选择分享许可，确认有权分享。']
    ],
    demo:'演练安装流程',steps:['选择一个玩法和示例设备。','开始模拟连接与固件检查。','观察模拟写入进度，或随时取消。模拟器在浏览器中报告结果。'],
    action:'试用模拟器',editor:'提交固件审核',status:'可用设备固件',detail:'审核通过的玩家作品会在 The Collection 展示，同时提供固件和适配硬件版本。'
  }
};
function render(){
  const c = copy[english()?'en':'zh'];
  const root = document.querySelector('#guide-content');
  root.innerHTML = `<section class="guide-data"><h2>${c.title}</h2><dl>${c.rows.map(([key,body])=>`<div><dt>${key}</dt><dd>${body}</dd></div>`).join('')}</dl></section>
    <section class="guide-data"><h2>${c.demo}</h2><div><ol>${c.steps.map(line=>`<li>${line}</li>`).join('')}</ol><button class="button primary" id="guide-flash">${c.action}</button></div></section>
    <section class="guide-data"><h2>${c.status}</h2><div><p>${c.detail}</p><a class="button secondary" href="/playground/play-editor.html?upload=1">${c.editor}</a></div></section>`;
  root.querySelector('#guide-flash').addEventListener('click',()=>showFlash(catalog.find(p=>p.id==='focus-timer')));
}
initPlayPage(render,'guideHeading');
document.title = t('guideHeading') + ' — Sugar At';
