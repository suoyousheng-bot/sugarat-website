// Frame counts and tap labels for the illustrated edition of the library.
export const screenPrints = new Map([
  ['bubbles', {count: 3, en: 'Pop a bubble'}],
  ['words',   {count: 3, en: 'Turn the card'}],
  ['agenda',  {count: 2, en: 'Next meeting'}],
  ['pixel',   {count: 3, en: 'Play with the cat'}],
  ['merge',   {count: 3, en: 'Merge the tiles'}],
  ['reading', {count: 3, en: 'Turn the page'}],
  ['vinyl',   {count: 3, en: 'Spin the record'}],
  ['world',   {count: 3, en: 'Next city'}],
  ['blocks',  {count: 3, en: 'Drop a block'}],
  ['math',    {count: 4, en: 'Turn the ticket'}],
  ['project', {count: 3, en: 'Unroll the tape'}],
  ['garden',  {count: 3, en: 'Watch it grow'}],
  ['memory', {count: 3, en: "Turn a card"}],
  ['listening', {count: 3, en: "Next phrase"}],
  ['focus', {count: 3, en: "Turn the timer"}],
  ['planner', {count: 3, en: "Turn a day"}],
  ['fishing', {count: 3, en: "Tug the line"}],
  ['quiz', {count: 3, en: "Reveal the clue"}],
  ['notes', {count: 3, en: "Next note"}],
  ['space', {count: 3, en: "Follow the orbit"}],
  ['racing', {count: 3, en: "Take the bend"}],
  ['habit', {count: 3, en: "Add a bead"}],
  ['memo', {count: 3, en: "Strike a match"}],
  ['town', {count: 3, en: "Ride the tram"}],
  ['analog', {count: 3, en: "Move the hands"}],
  ['activity', {count: 3, en: "Run another lap"}],
  ['weather', {count: 3, en: "Change the forecast"}],
  ['recorder', {count: 3, en: "Advance the tape"}],
  ['light', {count: 3, en: "Change the light"}],
  ['music', {count: 3, en: "Next sleeve"}],
  ['snake', {count: 3, en: "Chase the fruit"}],
  ['breakout', {count: 3, en: "Follow the ball"}],
  ['reaction', {count: 3, en: "Watch the signal"}],
  ['dice', {count: 3, en: "Roll the pair"}],
  ['colors', {count: 3, en: "Sort the beads"}],
  ['maze', {count: 3, en: "Follow the trail"}],
  ['rhythm', {count: 3, en: "Play the next beat"}],
  ['contact', {count: 3, en: "Turn the card"}],
  ['present', {count: 3, en: "Skip to next cue"}],
  ['availability', {count: 3, en: "Turn the sign"}],
  ['dashboard', {count: 3, en: "Switch readout"}],
  ['exam', {count: 3, en: "Turn the calendar"}],
  ['review', {count: 3, en: "Turn the study card"}],
  ['science', {count: 3, en: "Trace the light"}],
  ['lesson', {count: 3, en: "Next stop"}]
]);

export function frameUrl(cover, index) {
  return '/playground/assets/screen-prints/' + cover + '-' + index + '.webp';
}

export function mountScreenPrint(stage, cover) {
  const print = screenPrints.get(cover);
  if (!print) return;
  stage.classList.add('has-screen-print');
  const face = stage.querySelector('.play-device img');
  const button = document.createElement('button');
  button.className = 'screen-advance';
  button.type = 'button';
  button.innerHTML = '<span class="screen-caption"><span class="screen-action"></span><span class="screen-count" aria-hidden="true"></span><span aria-hidden="true">↻</span></span>';
  button.querySelector('.screen-action').textContent = print.en;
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
    status.textContent = ('Frame ') + count.textContent;
  });
  update();
}
