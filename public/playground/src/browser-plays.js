// Small independent browser previews for three studies in the catalog.
export const browserPlays = new Set(['focus-timer','lucky-dice','word-flashcards']);

export function mountBrowserPlay(root,id,t){
  const screen = root.querySelector('.pg-runtime-screen');
  const actions = root.querySelector('.pg-runtime-buttons');
  const add = (key, activate) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button secondary';
    button.textContent = t(key);
    button.addEventListener('click',activate);
    actions.append(button);
    return button;
  };
  if(id==='lucky-dice'){
    const faces = ['⚀','⚁','⚂','⚃','⚄','⚅'];
    const roll = () => {
      const n = Math.floor(Math.random()*6);
      screen.textContent = faces[n];
      screen.setAttribute('aria-label','Die face ' + (n+1));
    };
    add('rollDice',roll); roll();
  }else if(id==='word-flashcards'){
    const words = [['Selvedge','The finished edge of a woven fabric'],['Stitch','A loop of thread that joins fabric'],['Grain','The direction of threads in fabric']];
    let word = 0, reverse = false;
    const draw = () => { screen.textContent = words[word][Number(reverse)]; };
    add('flipWord',()=>{reverse=!reverse;draw();});
    add('nextWord',()=>{word=(word+1)%words.length;reverse=false;draw();});
    draw();
  }else if(id==='focus-timer'){
    let seconds = 25*60, endsAt = 0, handle = 0;
    const draw = () => { screen.textContent = String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0'); };
    const pause = () => {
      clearInterval(handle);handle=0;toggle.textContent=t('startTimer');
    };
    const update = () => {
      seconds = Math.max(0,Math.ceil((endsAt-Date.now())/1000));draw();
      if(!seconds) pause();
    };
    const toggle = add('startTimer',()=>{
      if(handle){update();pause();return;}
      if(!seconds)seconds=25*60;
      endsAt=Date.now()+seconds*1000;toggle.textContent=t('pauseTimer');
      handle=setInterval(update,200);update();
    });
    add('restartTimer',()=>{pause();seconds=25*60;draw();});
    root.closest('dialog').addEventListener('close',pause,{once:true});draw();
  }
}
