window.SugarArcadeCatalog = Object.freeze([
  {id:'roof', name:'Roof Run', zh:'Night Shift', action:'Hold to charge. Release to jump.', genre:'Platformer', paper:'#c7b9c1', ink:'#312c40', accent:'#a93239',
   story:'Pip, the night-shift projectionist, wears a red cap bigger than his face. He has the final reel. The rooftop audience is waiting.',
   how:'Hold the screen to charge, then release to jump. Land in the center of a roof for bonus points. Cross three blocks to open the rooftop cinema.', keyHint:'Hold Space to charge. Release to jump.', commands:[['primary','Assisted jump']]},
  {id:'jelly',name:'Jelly Stack',zh:'Dessert Tower',action:'Tap to drop a jelly layer.',genre:'Stacking',paper:'#e4d8e8',ink:'#462c47',accent:'#8c3766',
   story:'The silver tray is ready. Pomelo, cherry and redcurrant wobble their way into a dessert tower.',
   how:'Tap to drop a layer. Overhanging edges slide off; a perfect landing keeps the whole slice. Stack ten layers to serve it with a cherry on top.',keyHint:'Press Space to drop a layer.',commands:[['primary','Drop layer'],['keep','Save dessert'],['view','My desserts']]},
  {id:'chain',name:'Snake Chain',zh:'Charm Collector',action:'Swipe to steer the silver chain.',genre:'Snake',paper:'#bccbc1',ink:'#193b31',accent:'#20674f',
   story:'A silver chain slithers across a green velvet tray. Every die, key and tiny lock you collect becomes a real charm on your chain.',
   how:'Swipe in the direction you want to go. Avoid the tray edge and your own chain. Collect all seven charms, or open My chain anytime to admire your design.',keyHint:'Use the arrow keys to steer.',commands:[['up','↑'],['left','←'],['down','↓'],['right','→'],['view','My chain']]},
  {id:'soda',name:'Soda Pinball',zh:'Cherry Fizz',action:'Release to launch. Tap the flippers.',genre:'Pinball',paper:'#ecc6be',ink:'#57272f',accent:'#a72e42',
   story:'A glass of black cherry soda becomes a pinball machine. Lemon peels are your flippers. Ice cubes, bottle caps and floating cherries all score points.',
   how:'Hold to charge, then release to launch the silver ball. Tap as it falls to flip both lemon peels. You get three balls per glass. Hit the cherry to make it move.',keyHint:'Hold and release Space to launch. Tap Space to flip.',commands:[['primary','Launch / Flip']]},
  {id:'socks',name:'Lost Pair',zh:'Laundry Lottery',action:'Match the pairs. Keep the odd sock.',genre:'Memory',paper:'#c5cee7',ink:'#2c3456',accent:'#4a5485',
   story:'This laundry has one strange rule: matched pairs go away. The odd sock is yours to keep.',
   how:'Memorize the patterns, then turn over two socks. Match three pairs to keep the odd sock in your closet. The next load adds a pair. Collect all ten patterns.',keyHint:'Use arrow keys to choose a sock. Press Space to flip.',commands:[['left','Previous sock'],['right','Next sock'],['primary','Flip'],['closet','Sock closet']]}
].map(Object.freeze));
