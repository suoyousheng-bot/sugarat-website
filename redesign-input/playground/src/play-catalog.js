// All cases are fictional web demos, with no firmware or compatibility claims.
const daily = [
 ['minimal-clock','analog','指针时钟','Analog clock','经典指针与活动圆环，让时间一目了然。','A classic dial for a quieter day.'],
 ['activity-rings','activity','活动圆环','Activity rings','记录日常的每一次动起来。','A little more movement, a little more color.'],
 ['vinyl-player','vinyl','口袋黑胶','Pocket vinyl','把喜欢的歌，装进小屏幕。','Your favorite sounds, a little closer.'],
 ['weather-station','weather','天气小站','Weather station','抬眼看看天气，再轻松出门。','A little forecast for the day ahead.'],
 ['focus-timer','focus','番茄专注','Focus time','专注 25 分钟，把时间留给当下。','A little time for just one thing.'],
 ['sound-recorder','recorder','随手录音','Voice notes','声音与灵感，随手收录。','Catch a thought before it slips away.'],
 ['pixel-pet','pixel','像素伙伴','Pixel companion','一只陪伴你的小猫，简单又治愈。','A tiny companion for your everyday.'],
 ['light-control','light','光的开关','A softer light','随手调节光线，营造理想氛围。','Set the mood with a little light.'],
 ['music-player','music','随身音乐','Pocket music','把喜欢的旋律，装进小屏幕。','A small screen for your soundtrack.']
];
const games = [
 ['bubble-pop','bubbles','泡泡消除','Bubble pop','轻松解压的经典消除游戏。','Pop a little color into your day.'],
 ['number-merge','merge','2048 合成','2048 merge','滑动合并，挑战更高的分数。','Small numbers, bigger possibilities.'],
 ['block-stack','blocks','方块叠叠','Block stack','堆叠方块，挑战更高的层数。','Build a little tower, one block at a time.'],
 ['garden-grow','garden','口袋花园','Pocket garden','在小小花园里，种下属于你的风景。','Grow a little world of your own.'],
 ['memory-match','memory','记忆翻牌','Memory match','翻开卡牌，找到相同的图案。','A tiny workout for your memory.'],
 ['cat-fishing','fishing','小猫钓鱼','Cat fishing','和小猫一起钓鱼，收获小惊喜。','A quiet pond and a curious little cat.'],
 ['space-roam','space','星际漫游','Space explorer','驾驶小飞船，探索神秘的宇宙。','A tiny spaceship, a very big universe.'],
 ['mini-racer','racing','迷你赛车','Mini racer','操控小车，体验弯道的乐趣。','A little speed for your screen.'],
 ['pixel-town','town','像素小镇','Pixel town','建设你的小镇，发现更多故事。','A pocket-sized place to call home.'],
 ['tiny-snake','snake','贪吃小蛇','Little snake','绕过弯角，吃掉下一颗小果实。','One more apple, one more turn.'],
 ['brick-breaker','breakout','弹球破砖','Brick breaker','让小球反弹，把烦恼一起打散。','Bounce, break, and take a little break.'],
 ['reaction-tap','reaction','反应挑战','Quick tap','看见亮灯就点，测测你的手速。','How quick can your fingers be?'],
 ['lucky-dice','dice','幸运骰子','Lucky dice','轻轻一摇，让小骰子帮你决定。','Roll a little possibility.'],
 ['color-sort','colors','色彩整理师','Color sort','把颜色归位，让心情也变整齐。','A satisfying little color puzzle.'],
 ['maze-walk','maze','迷宫漫步','Maze wanderer','沿着小路，找到属于你的出口。','Take the scenic route through a maze.'],
 ['rhythm-tap','rhythm','节奏碰碰','Rhythm tap','跟着节拍，敲出自己的旋律。','A little rhythm at your fingertips.']
];
const business = [
 ['meeting-agenda','agenda','今日会议','Today’s meetings','查看今日议程，轻松把握安排。','Keep the next meeting in sight.'],
 ['world-clock','world','世界时钟','World clock','多地时间一目了然，出行更从容。','Stay in time across time zones.'],
 ['project-progress','project','项目进度','Project progress','跟踪任务进展，高效推进项目。','A clear view of what comes next.'],
 ['weekly-planner','planner','每周计划','Weekly planner','规划一周重点，让安排清晰不遗漏。','Make a little room for your priorities.'],
 ['desk-notes','notes','桌边便签','Desk notes','随手记下想法，重要的事不忘记。','A little note, right where you need it.'],
 ['idea-capture','memo','灵感速记','Quick capture','随时记录灵感，想法不再消失。','Keep the spark of a new idea.'],
 ['business-card','contact','电子名片','Hello card','把你的介绍，变成相识的开始。','A small introduction, a new connection.'],
 ['presentation-timer','present','演讲计时','Presentation timer','掌握发言节奏，让表达从容有序。','Give every idea its moment.'],
 ['meeting-status','availability','会议状态牌','Availability badge','专注、开会或空闲，一眼就知道。','A little signal for your working day.'],
 ['desk-dashboard','dashboard','工作仪表盘','Work dashboard','今天的重点，在桌边一眼看清。','Your working day at a glance.']
];
const learning = [
 ['word-flashcards','words','单词闪卡','Word flashcards','高效记忆单词，积累词汇量。','One new word at a time.'],
 ['reading-companion','reading','阅读伴侣','Reading companion','记录阅读进度，养成阅读习惯。','Keep your place, find your next page.'],
 ['math-sprint','math','数学速答','Math sprint','限时口算训练，快速提升计算力。','A quick little challenge for your mind.'],
 ['language-listening','listening','英语听力','Daily listening','每日一段听力，练习理解与表达。','A little English, every day.'],
 ['knowledge-quiz','quiz','知识问答','Knowledge quiz','趣味问答，拓展你的知识面。','Find something new to be curious about.'],
 ['habit-check','habit','习惯打卡','Daily habits','培养好习惯，见证坚持的力量。','A little progress, one day at a time.'],
 ['study-countdown','exam','考试倒计时','Study countdown','把备考目标，放在看得见的地方。','Keep a little focus on what matters.'],
 ['spaced-review','review','记忆复习','Spaced review','按自己的节奏，温习学过的知识。','Make a little knowledge stay longer.'],
 ['science-lab','science','科学小实验','Science explorer','用小小屏幕，探索世界的原理。','A small screen for a curious mind.'],
 ['study-plan','lesson','课程计划','Study planner','整理课程安排，让学习更有方向。','Give your next lesson a little space.']
];
const records=[...daily.map(p=>[...p,'daily']),...games.map(p=>[...p,'games']),...business.map(p=>[...p,'business']),...learning.map(p=>[...p,'learning'])];
const order=['bubble-pop','word-flashcards','meeting-agenda','pixel-pet','number-merge','reading-companion','vinyl-player','world-clock','block-stack','math-sprint','project-progress','garden-grow','memory-match','language-listening','focus-timer','weekly-planner','cat-fishing','knowledge-quiz','desk-notes','space-roam','mini-racer','habit-check','idea-capture','pixel-town'];
export const catalog=records.map(([id,cover,title,en,description,ed,category])=>({id,cover,category,'zh-CN':{title,description},en:{title:en,description:ed}})).sort((a,b)=>{
 const rank=id=>{const n=order.indexOf(id);return n<0?order.length+records.findIndex(r=>r[0]===id):n;};return rank(a.id)-rank(b.id);
});
export const communityCategories=[['all','全部','All'],['games','游戏','Games'],['business','商务','Work'],['learning','学习','Learning'],['daily','日常','Everyday']];
// Keep existing personal-draft category identifiers available in the editor.
export const categories=[...communityCategories,['time','时间与效率','Time & focus'],['companion','角色与陪伴','Companions'],['music','音乐与媒体','Music & media'],['data','数据与仪表','Data & tools']];
export const coverChoices=[...catalog.map(p=>[p.cover,p['zh-CN'].title,p.en.title]),['stars','星空表盘','Starry dial'],['face','表情徽章','Mood badge']];
