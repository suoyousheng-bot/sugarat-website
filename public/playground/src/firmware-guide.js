import {initPlayPage, t, showFlash} from './play-ui.js';
import {catalog} from './play-catalog.js';

const copy = {
  title:'Before you flash',
  rows:[
    ['Hardware target','Check the device family and board revision against the release. “Round badge” and “Desk display” in the simulator are two example targets.'],
    ['Firmware file','The editor accepts .bin, .uf2 and .zip files up to 32 MB. It records the filename and size locally.'],
    ['Version & release notes','Give the build a version such as 1.0.0. Document what changed, required services or accessories and checks on the actual board.'],
    ['Source & permissions','Attach an HTTPS source link when available, select the sharing license and confirm that the project is yours to share.']
  ],
  demo:'Rehearse an install',steps:['Pick a play and select a sample device.','Start the simulated connection and firmware check.','Watch the write sequence or cancel it. The simulator reports completion in the browser.'],
  action:'Try the simulator',editor:'Prepare a firmware draft',status:'Device builds',detail:'Verified public builds for physical hardware will need a release, target revision and installation method for that board. The current library contains screen studies.'
};
function render(){
  const c = copy;
  const root = document.querySelector('#guide-content');
  root.innerHTML = `<section class="guide-data"><h2>${c.title}</h2><dl>${c.rows.map(([key,body])=>`<div><dt>${key}</dt><dd>${body}</dd></div>`).join('')}</dl></section>
    <section class="guide-data"><h2>${c.demo}</h2><div><ol>${c.steps.map(line=>`<li>${line}</li>`).join('')}</ol><button class="button primary" id="guide-flash">${c.action}</button></div></section>
    <section class="guide-data"><h2>${c.status}</h2><div><p>${c.detail}</p><a class="button secondary" href="/playground/play-editor.html?upload=1">${c.editor}</a></div></section>`;
  root.querySelector('#guide-flash').addEventListener('click',()=>showFlash(catalog.find(p=>p.id==='focus-timer')));
}
initPlayPage(render,'guideHeading');
document.title = t('guideHeading') + ' — Sugar At';
