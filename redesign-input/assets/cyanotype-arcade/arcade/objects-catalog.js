(() => {
  'use strict';
  // These IDs and command names are shared by Studio, Button and the round-screen player.
  const editions = [
    {
      id:'who', name:'Who Am I?', zh:'Identity Game', category:'party', genre:'Guessing game', action:'One secret identity. Five questions.',
      paper:'#efe59a', ink:'#302a32', accent:'#a12c3e', subject:'A pigeon in sunglasses',
      story:'There might be a pigeon behind those sunglasses. Everyone in the room knows who you are—except you.',
      steps:['Have a friend browse the identity cards, tap the center to seal one, then hand you the Button.','Face the screen outward before revealing the card. Ask up to five questions. Your friend taps left for Yes or right for No.','Say your guess, then reveal the answer. Record a hit or miss and swap roles.'],
      keyHint:'Use Left / Right to choose a card or answer. Press Space to seal or reveal.', commands:[['left','Previous / Yes'],['primary','Seal / Reveal'],['right','Next / No']]
    },
    {
      id:'half', name:'Half Cut', zh:'The Perfect Split', category:'arcade', genre:'Precision', action:'One slice. Two equal pieces.',
      paper:'#e8bbbd', ink:'#552335', accent:'#a9324f', subject:'Black cherry and redcurrant cake',
      story:'The pastry chef makes one black cherry cake a day. Who gets the last redcurrant? Your slice decides.',
      steps:['Study the cake and choose a line you think will split it evenly.','Hold at one edge and swipe all the way across. Or adjust the cutting line and press Slice.','Check the percentage of each piece. Tap to pass the same cake to a friend and see who gets closest to 50%.'],
      keyHint:'Left / Right move the line; Up / Down rotate it. Space slices or retries.', commands:[['rotateLeft','Rotate left'],['rotateRight','Rotate right'],['left','Shift −'],['right','Shift +'],['primary','Slice / Retry']]
    },
    {
      id:'guest', name:'Guest List', zh:'At the Door', category:'arcade', genre:'Spot the detail', action:'You decide who gets in.',
      paper:'#c4a3ba', ink:'#462a3d', accent:'#8f456e', subject:'A scarlet-uniformed bellhop at an ice-blue Paris hotel',
      story:'The ice-blue Paris hotel lights up. A bellhop in scarlet is ready to hand over the door. Six guests are yours to welcome tonight.',
      steps:['Read the door policy. Tonight it might be sunglasses, bows or silver tickets.','Inspect each guest. Swipe right to admit anyone who fits the policy; swipe left to turn them away.','After six guests, open the group photo. Only the guests you admitted will appear.'],
      keyHint:'Left turns a guest away; Right lets them in. Use Left / Right to browse the album.', commands:[['left','Turn away / Previous'],['right','Admit / Next'],['primary','Admit / Next night'],['view','Photo album']]
    },
    {
      id:'ink', name:'Flash Sheet', zh:'Ink to Share', category:'make', genre:'Draw and share', action:'Draw a line. Pass on a tattoo.',
      paper:'#e3cfac', ink:'#303e51', accent:'#92514a', subject:'A hand-drawn tattoo flash book',
      story:'An old-school tattoo shop lives inside your screen. Start with a lightning bolt or a star, then make it yours with every stroke.',
      steps:['Browse the flash designs with Left / Right. Tap to start.','Start at the red dot and trace the dotted outline in one stroke. Release to save your drawing to the flash book.','Send your design. Hand the Button to a friend to open, or share between two connected screens.'],
      keyHint:'Left / Right change designs. Space starts. Press Space four times for assisted tracing.', commands:[['left','Previous'],['right','Next'],['primary','Start / Assist'],['send','Send / Inbox'],['view','Flash book']]
    },
    {
      id:'rally', name:'Pocket Rally', zh:'Across the Table', category:'arcade', genre:'Table tennis', action:'Send the ball to the other screen.',
      paper:'#afcad5', ink:'#263e53', accent:'#41657c', subject:'A silver paddle on an ice-blue table',
      story:'Two Buttons make one table. With just one screen, a practice partner takes the other side.',
      steps:['Tap to serve. Practice solo or join the same two-screen room as a friend.','Drag the silver paddle left or right. Hit with either edge to change the angle of your return.','Miss a ball and the other side scores. First to three wins. Tap to play another match.'],
      keyHint:'Left / Right move the paddle. Space serves or assists a return.', commands:[['left','Move left'],['right','Move right'],['primary','Serve / Assist']]
    },
    {
      id:'fold', name:'Fold Club', zh:'Pass the Paper', category:'make', genre:'Collaborative drawing', action:'Three people. One strange character.',
      paper:'#e6c66e', ink:'#383122', accent:'#325595', subject:'Blue ink on a folded drawing sheet',
      story:'One sheet, three folds. Each person sees only two dots left by the last. No one knows who will walk off the page.',
      steps:['The first player draws the head. Tap Done / Fold to hide it, then pass to the second player.','Open your section and draw the body from the two connection points. Fold again for the third player to add legs.','Unfold all three sections and watch your character walk. Tap Save to album to keep your collaboration.'],
      keyHint:'Use Inspire to add a line, or Undo and Clear. Space finishes a section or accepts the handoff.', commands:[['preset','Inspire'],['undo','Undo'],['clear','Clear'],['primary','Done / Fold'],['keep','Save to album'],['view','View album'],['left','Previous'],['right','Next'],['remove','Remove drawing']]
    },
    {
      id:'secret', name:'Secret Pin', zh:'A Little Secret', category:'party', genre:'Secret mission', action:'Wear a secret out into the world.',
      paper:'#bac6ac', ink:'#2d4239', accent:'#50705f', subject:'A pin badge with a secret mission inside',
      story:'Your friends see a pin badge. Inside is a little mission only you know about.',
      steps:['Keep the screen to yourself. Browse for a mission you want to complete in secret.','Tap the center to seal it and wear your badge. Let your mission unfold naturally in conversation.','When you finish, tap Ready to reveal, then Right to confirm. Turn the screen toward your friends and share your secret.'],
      keyHint:'Left / Right choose a mission. Space seals it or prepares the reveal. Right confirms; Left cancels.', commands:[['left','Previous / Cancel'],['primary','Seal / Reveal'],['right','Next / Confirm']]
    },
    {
      id:'pop', name:'Pop Off', zh:'Hot Potato Hair', category:'party', genre:'Pass-it-on party', action:'Pass the hot kernel.',
      paper:'#e9aa8e', ink:'#542a28', accent:'#9a3e39', subject:'A butter-popcorn hair salon',
      story:'This salon uses a single corn kernel as a hair dryer. Whoever holds it when it pops gets the hairstyle.',
      steps:['The first player holds the kernel for at least half a second to heat it.','Release and pass to the next player. They tap to take it, then hold to heat it again.','Keep passing. Whoever makes it pop wins a surprise hairstyle. Open the style rack to view your collection.'],
      keyHint:'Heat / Take over can heat one turn for you. Use Left / Right to browse the style rack.', commands:[['primary','Heat / Take over'],['view','Style rack'],['left','Previous style'],['right','Next style']]
    },
    {
      id:'zoom', name:'Lost & Zoom', zh:'Night Market Hunt', category:'arcade', genre:'Hidden objects', action:'Find your friend in the night market.',
      paper:'#a9c7b5', ink:'#233e3e', accent:'#426f68', subject:'A night market packed with stalls and people',
      story:'The night market is open. A roll of film, an upside-down umbrella, a fishbowl—little details help you find your friends in the crowd.',
      steps:['Read the clue at the top. Remember who you are looking for and what they are carrying.','Drag to explore the street. Tap the magnifier for a closer look. Tap the person when you find them.','After a correct match, tap for the next clue. Find all three and take another walk through the market.'],
      keyHint:'Arrow keys move the view. Space checks the person at the center. Zoom / Reset changes magnification.', commands:[['left','Left'],['up','Up'],['down','Down'],['right','Right'],['magnify','Zoom / Reset'],['primary','Check / Next']]
    },
    {
      id:'bar', name:'Last Bar', zh:'Social Battery', category:'wear', genre:'Wearable status', action:'Wear your social battery.',
      paper:'#c5c0d4', ink:'#393747', accent:'#625b77', subject:'A character wearing their social battery',
      story:'Let your battery speak for you. One bar means quiet time. Five means come say hello. Three moods in between are yours to choose.',
      steps:['Tap the five bars at the bottom, or swipe the dial, to set your social battery.','Tap the character to wear your status. Tap the center again whenever your mood changes.','Start a 15-minute break for some quiet time. Your previous level returns when the timer ends, or you can end it early.'],
      keyHint:'Left / Right adjust the level. Space wears or edits it. You can end a 15-minute break early.', commands:[['left','Battery −'],['right','Battery +'],['primary','Wear / Edit'],['break','15-min break / End break']]
    }
  ].map(edition => Object.freeze({
    ...edition, steps:Object.freeze(edition.steps), commands:Object.freeze(edition.commands.map(Object.freeze)),
    how:edition.steps.join(' '), cover:'arcade/art/'+edition.id+'.webp'
  }));
  window.SugarObjectsCatalog = Object.freeze(editions);
  const ids = new Set(editions.map(edition => edition.id));
  window.SugarArcadeCatalog = Object.freeze([...(window.SugarArcadeCatalog || []).filter(edition => !ids.has(edition.id)), ...editions]);
})();
