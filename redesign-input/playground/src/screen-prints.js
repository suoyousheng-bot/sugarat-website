// Frame counts and tap labels for the illustrated edition of the library.
export const screenPrints = new Map([
  ['bubbles', {count: 3, en: 'Pop a bubble', zh: '戳破气泡'}],
  ['words',   {count: 3, en: 'Turn the card', zh: '翻一张词卡'}],
  ['agenda',  {count: 2, en: 'Next meeting', zh: '看下一场会议'}],
  ['pixel',   {count: 3, en: 'Play with the cat', zh: '逗逗小猫'}],
  ['merge',   {count: 3, en: 'Merge the tiles', zh: '合并方块'}],
  ['reading', {count: 3, en: 'Turn the page', zh: '翻到下一页'}],
  ['vinyl',   {count: 3, en: 'Spin the record', zh: '转动唱片'}],
  ['world',   {count: 3, en: 'Next city', zh: '切换城市'}],
  ['blocks',  {count: 3, en: 'Drop a block', zh: '落下一块'}],
  ['math',    {count: 4, en: 'Turn the ticket', zh: '翻开速算票'}],
  ['project', {count: 3, en: 'Unroll the tape', zh: '展开卷尺'}],
  ['garden',  {count: 3, en: 'Watch it grow', zh: '看看长势'}],
  ['memory', {count: 3, en: "Turn a card", zh: "翻开一张牌"}],
  ['listening', {count: 3, en: "Next phrase", zh: "翻看下一句"}],
  ['focus', {count: 3, en: "Turn the timer", zh: "转一下计时器"}],
  ['planner', {count: 3, en: "Turn a day", zh: "翻看日计划"}],
  ['fishing', {count: 3, en: "Tug the line", zh: "拉一下鱼线"}],
  ['quiz', {count: 3, en: "Reveal the clue", zh: "翻看线索"}],
  ['notes', {count: 3, en: "Next note", zh: "换一张便签"}],
  ['space', {count: 3, en: "Follow the orbit", zh: "沿轨道前进"}],
  ['racing', {count: 3, en: "Take the bend", zh: "驶入弯道"}],
  ['habit', {count: 3, en: "Add a bead", zh: "再添一颗珠"}],
  ['memo', {count: 3, en: "Strike a match", zh: "划一根火柴"}],
  ['town', {count: 3, en: "Ride the tram", zh: "坐一站电车"}],
  ['analog', {count: 3, en: "Move the hands", zh: "转动指针"}],
  ['activity', {count: 3, en: "Run another lap", zh: "再跑一圈"}],
  ['weather', {count: 3, en: "Change the forecast", zh: "换一张天气邮票"}],
  ['recorder', {count: 3, en: "Advance the tape", zh: "走一段磁带"}],
  ['light', {count: 3, en: "Change the light", zh: "调一档灯光"}],
  ['music', {count: 3, en: "Next sleeve", zh: "翻下一张封面"}],
  ['snake', {count: 3, en: "Chase the fruit", zh: "追下一颗果子"}],
  ['breakout', {count: 3, en: "Follow the ball", zh: "追踪弹球"}],
  ['reaction', {count: 3, en: "Watch the signal", zh: "切换起跑灯"}],
  ['dice', {count: 3, en: "Roll the pair", zh: "掷双骰"}],
  ['colors', {count: 3, en: "Sort the beads", zh: "整理彩珠"}],
  ['maze', {count: 3, en: "Follow the trail", zh: "沿小径走"}],
  ['rhythm', {count: 3, en: "Play the next beat", zh: "敲下一拍"}],
  ['contact', {count: 3, en: "Turn the card", zh: "翻阅名片"}],
  ['present', {count: 3, en: "Skip to next cue", zh: "切换演讲提示"}],
  ['availability', {count: 3, en: "Turn the sign", zh: "换门牌"}],
  ['dashboard', {count: 3, en: "Switch readout", zh: "切换读数"}],
  ['exam', {count: 3, en: "Turn the calendar", zh: "翻开日历"}],
  ['review', {count: 3, en: "Turn the study card", zh: "翻开复习卡"}],
  ['science', {count: 3, en: "Trace the light", zh: "追踪光路"}],
  ['lesson', {count: 3, en: "Next stop", zh: "前往下一站"}]
]);

export function frameUrl(cover, index) {
  return '/playground/assets/screen-prints/' + cover + '-' + index + '.webp';
}

export function mountScreenPrint(stage, cover, english) {
  const print = screenPrints.get(cover);
  if (!print) return;
  stage.classList.add('has-screen-print');
  const face = stage.querySelector('.play-device img');
  const button = document.createElement('button');
  button.className = 'screen-advance';
  button.type = 'button';
  button.innerHTML = '<span class="screen-caption"><span class="screen-action"></span><span class="screen-count" aria-hidden="true"></span><span aria-hidden="true">↻</span></span>';
  button.querySelector('.screen-action').textContent = english ? print.en : print.zh;
  const count = button.querySelector('.screen-count');
  const status = document.createElement('span');
  status.className = 'sr-only';
  status.setAttribute('role', 'status');
  stage.append(button, status);

  let index = 0;
  function update() {
    count.textContent = (index + 1) + ' / ' + print.count;
    // Fetch just one frame ahead, and only while this study is open.
    new Image().src = frameUrl(cover, (index + 1) % print.count);
  }
  button.addEventListener('click', () => {
    index = (index + 1) % print.count;
    face.src = frameUrl(cover, index);
    update();
    status.textContent = (english ? 'Frame ' : '画面 ') + count.textContent;
  });
  update();
}
