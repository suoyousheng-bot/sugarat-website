// All cases are fictional web demos, with no firmware or compatibility claims.
const daily = [
 ['minimal-clock','analog','Analog clock','A classic dial for a quieter day.'],
 ['activity-rings','activity','Activity rings','A little more movement, a little more color.'],
 ['vinyl-player','vinyl','Pocket vinyl','Your favorite sounds, a little closer.'],
 ['weather-station','weather','Weather station','A little forecast for the day ahead.'],
 ['focus-timer','focus','Focus time','A little time for just one thing.'],
 ['sound-recorder','recorder','Voice notes','Catch a thought before it slips away.'],
 ['pixel-pet','pixel','Pixel companion','A tiny companion for your everyday.'],
 ['light-control','light','A softer light','Set the mood with a little light.'],
 ['music-player','music','Pocket music','A small screen for your soundtrack.']
];
const games = [
 ['bubble-pop','bubbles','Bubble pop','Pop a little color into your day.'],
 ['number-merge','merge','2048 merge','Small numbers, bigger possibilities.'],
 ['block-stack','blocks','Block stack','Build a little tower, one block at a time.'],
 ['garden-grow','garden','Pocket garden','Grow a little world of your own.'],
 ['memory-match','memory','Memory match','A tiny workout for your memory.'],
 ['cat-fishing','fishing','Cat fishing','A quiet pond and a curious little cat.'],
 ['space-roam','space','Space explorer','A tiny spaceship, a very big universe.'],
 ['mini-racer','racing','Mini racer','A little speed for your screen.'],
 ['pixel-town','town','Pixel town','A pocket-sized place to call home.'],
 ['tiny-snake','snake','Little snake','One more apple, one more turn.'],
 ['brick-breaker','breakout','Brick breaker','Bounce, break, and take a little break.'],
 ['reaction-tap','reaction','Quick tap','How quick can your fingers be?'],
 ['lucky-dice','dice','Lucky dice','Roll a little possibility.'],
 ['color-sort','colors','Color sort','A satisfying little color puzzle.'],
 ['maze-walk','maze','Maze wanderer','Take the scenic route through a maze.'],
 ['rhythm-tap','rhythm','Rhythm tap','A little rhythm at your fingertips.']
];
const business = [
 ['meeting-agenda','agenda','Today’s meetings','Keep the next meeting in sight.'],
 ['world-clock','world','World clock','Stay in time across time zones.'],
 ['project-progress','project','Project progress','A clear view of what comes next.'],
 ['weekly-planner','planner','Weekly planner','Make a little room for your priorities.'],
 ['desk-notes','notes','Desk notes','A little note, right where you need it.'],
 ['idea-capture','memo','Quick capture','Keep the spark of a new idea.'],
 ['business-card','contact','Hello card','A small introduction, a new connection.'],
 ['presentation-timer','present','Presentation timer','Give every idea its moment.'],
 ['meeting-status','availability','Availability badge','A little signal for your working day.'],
 ['desk-dashboard','dashboard','Work dashboard','Your working day at a glance.']
];
const learning = [
 ['word-flashcards','words','Word flashcards','One new word at a time.'],
 ['reading-companion','reading','Reading companion','Keep your place, find your next page.'],
 ['math-sprint','math','Math sprint','A quick little challenge for your mind.'],
 ['language-listening','listening','Daily listening','A little English, every day.'],
 ['knowledge-quiz','quiz','Knowledge quiz','Find something new to be curious about.'],
 ['habit-check','habit','Daily habits','A little progress, one day at a time.'],
 ['study-countdown','exam','Study countdown','Keep a little focus on what matters.'],
 ['spaced-review','review','Spaced review','Make a little knowledge stay longer.'],
 ['science-lab','science','Science explorer','A small screen for a curious mind.'],
 ['study-plan','lesson','Study planner','Give your next lesson a little space.']
];
const records=[...daily.map(p=>[...p,'daily']),...games.map(p=>[...p,'games']),...business.map(p=>[...p,'business']),...learning.map(p=>[...p,'learning'])];
const order=['bubble-pop','word-flashcards','meeting-agenda','pixel-pet','number-merge','reading-companion','vinyl-player','world-clock','block-stack','math-sprint','project-progress','garden-grow','memory-match','language-listening','focus-timer','weekly-planner','cat-fishing','knowledge-quiz','desk-notes','space-roam','mini-racer','habit-check','idea-capture','pixel-town'];
export const catalog=records.map(([id,cover,title,description,category])=>({id,cover,category,en:{title,description}})).sort((a,b)=>{
 const rank=id=>{const n=order.indexOf(id);return n<0?order.length+records.findIndex(r=>r[0]===id):n;};return rank(a.id)-rank(b.id);
});
export const communityCategories=[['all','All'],['games','Games'],['business','Work'],['learning','Learning'],['daily','Everyday']];
// Keep existing personal-draft category identifiers available in the editor.
export const categories=[...communityCategories,['time','Time & focus'],['companion','Companions'],['music','Music & media'],['data','Data & tools']];
export const coverChoices=[...catalog.map(p=>[p.cover,p.en.title]),['stars','Starry dial'],['face','Mood badge']];
