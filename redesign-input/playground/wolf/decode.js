
(() => {
  const waiters=[];let active=0;
  function next(){
    while(active<2&&waiters.length){
      const {job,yes,no}=waiters.shift();active++;
      Promise.resolve().then(job).then(yes,no).finally(()=>{active--;next();});
    }
  }
  window.wolfDecode=job=>new Promise((yes,no)=>{waiters.push({job,yes,no});next();});
})();
