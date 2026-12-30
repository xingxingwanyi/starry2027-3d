(function () {
  'use strict';
  const $=s=>document.getElementById(s);
  const scene=$('scene'), sky=window.nightSky||{reduced:true,mode(){},pause(){},tick(){},soundSwitch(){return false;}};
  const motion=(el,frames,opts)=>!sky.reduced&&el.animate?el.animate(frames,opts):null;
  const blessing=$('blessing');
  const play=$('play'), write=$('write'), exit=$('exit'), share=$('share'), voice=$('sound');
  const veil=$('veil'), editor=$('editor'), sharing=$('sharing'), words=$('words');
  const target=Date.parse('2027-01-01T00:00:00+08:00');
  const local=location.protocol==='file:'||location.protocol==='blob:'||location.protocol==='data:';
  const wishes=[
    '新的一年，愿你有盼头，有奔头，也有随时停下来看看烟花的自由。',
    '愿你想见的人，抬头就在身边。想去的地方，今年都能抵达。',
    '祝你有很多个笑到停不下来的晚上，也有一觉睡到自然醒的早晨。',
    '很高兴，去年的故事里有你。新的一年，也请多多关照。',
    '把这一整片星空送给你。新的一年，记得多为自己许几个愿。',
    '愿你穿过忙碌的日常，依然能为一场晚霞、一朵烟花心动。',
    '希望明年的今天，我们还能一起说，幸好这一年也有你。'
  ];
  const everyday={to:'',words:'愿新岁有光，所行皆坦途。',from:''};
  let preset=0, draft=null, opened=null, focusBefore=null, toastId;
  let hintMotion,personalOpen=false;
  const clean=(v,max)=>typeof v!=='string'?'':v.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim().slice(0,max).replace(/[\ud800-\udbff]$/,'');
  function encode(data){
    const a=new TextEncoder().encode(JSON.stringify([data.to,data.words,data.from]));
    return btoa(String.fromCharCode.apply(null,a)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  }
  function decode(s){
    if(!s||s.length>900||!/^[\w-]+$/.test(s))return null;
    try{
      const raw=atob(s.replace(/-/g,'+').replace(/_/g,'/'));
      const a=JSON.parse(new TextDecoder().decode(Uint8Array.from(raw,c=>c.charCodeAt(0))));
      if(!Array.isArray(a)||a.length!==3)return null;
      const data={to:clean(a[0],12),words:clean(a[1],46),from:clean(a[2],12)};
      return data.words?data:null;
    }catch(_){return null;}
  }
  const query=new URLSearchParams(location.search).get('w')||document.documentElement.dataset.card;
  const received=decode(query);
  if(received)personalOpen=true;
  function notice(text){
    $('notice').textContent=text;$('notice').classList.add('on');clearTimeout(toastId);
    toastId=setTimeout(()=>$('notice').classList.remove('on'),2600);
  }
  function say(to,msg,from,obj){
    to.textContent=obj.to?'致 '+obj.to:'新年快乐';
    msg.textContent=obj.words;
    from.textContent=obj.from?'— '+obj.from:'';
  }
function home(){
    const isNew=Date.now()>=target, featured=personalOpen||isNew;
    scene.dataset.mode=featured?'show':'home';
    $('brand').textContent=personalOpen?'新年贺卡':'星河共此夜';
    $('motto').textContent=featured?'新年快乐':'烟火起，照人间';
    share.hidden=personalOpen;exit.hidden=!personalOpen;
    if(personalOpen){
      say($('to'),$('message'),$('from'),received);
      if(!received.to)$('to').textContent=received.from?'送给你':'2027 · 元旦';
    }else{
      $('to').textContent=featured?'2027 · 元旦':'新年快乐';
      $('message').textContent=everyday.words;$('from').textContent='';
    }
    blessing.classList.toggle('long-text',personalOpen&&(received.words.length>23||received.to.length>7||received.from.length>7));
    sky.mode(featured?'show':'home');
    if(featured){
      motion($('flare'),[{opacity:0},{opacity:.35,offset:.2},{opacity:0}],{duration:950});
      motion(blessing,[{opacity:.82,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:880,easing:'ease-out'});
    }
  }
  function returnHome(){personalOpen=false;home();}
  let midnightTimer;
  function scheduleMidnight(){
    clearTimeout(midnightTimer);
    const until=target-Date.now();
    if(until>0){
      midnightTimer=setTimeout(()=>{
        if(Date.now()>=target){
          if(!$('terrace').hidden)window.terrace.finale();
          home();
        }else scheduleMidnight();
      },Math.min(until+6,2147483000));
    }
  }
  window.addEventListener('pageshow',()=>{
    if(Date.now()>=target&&scene.dataset.mode==='home')home();
  });
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden&&Date.now()>=target&&scene.dataset.mode==='home')home();
  });
  play.addEventListener('click',()=>{
    if(hintMotion)hintMotion.cancel();
    window.terrace.enter();
  });
  exit.addEventListener('click',returnHome);

    voice.addEventListener('click',()=>{
    const turnOn=voice.getAttribute('aria-pressed')!=='true';
    const on=sky.soundSwitch(turnOn);
    voice.setAttribute('aria-pressed',String(on));voice.title=on?'关闭现场声音':'开启现场声音';
    voice.setAttribute('aria-label',voice.title);
    if(on)sky.tick();
    notice(on?'现场声音已开启':turnOn?'当前浏览器暂不支持音效':'已静音');
  });
  // No visitor service or analytics. A greeting is encoded into its own link.
  function openModal(view,title){
    if(veil.hidden){focusBefore=document.activeElement;sky.pause(true);}
    veil.hidden=false;editor.hidden=view!=='write';sharing.hidden=view!=='share';
    scene.setAttribute('inert','');$('sheetTitle').textContent=title;
    $('manual').hidden=true;
    veil.scrollTop=0;veil.querySelector('.sheet').scrollTop=0;
    $('close').focus({preventScroll:true});
  }
  function closeModal(restore=true){
    if(veil.hidden)return;
    veil.hidden=true;scene.removeAttribute('inert');sky.pause(false);
    if(restore&&focusBefore&&focusBefore.focus)focusBefore.focus({preventScroll:true});
  }
  function lengthHint(){
    $('length').textContent=words.value.length+' / 46';
    words.setCustomValidity('');
  }
  function edit(){
    if(!words.value)words.value=wishes[preset];
    lengthHint();
    if(local)$('privacy').textContent='祝福会保存在你的贺卡文件中。';
    openModal('write','写下新年祝福');
  }
  function showCard(data){
    opened=data;
    openModal('share',data?'专属新年贺卡':'分享跨年烟花');
    say($('cardTo'),$('cardMessage'),$('cardFrom'),data||everyday);
    $('revise').textContent=data&&data===draft?'修改祝福':'写一份专属祝福';
    $('how').textContent=local?'当前是离线版，可将贺卡保存为网页文件。':'复制链接，粘贴到微信或 QQ 聊天里。';
    $('copy').querySelector('span').textContent=local?'保存贺卡网页':data?'复制祝福链接':'复制链接';
  }
  write.addEventListener('click',edit);
  share.addEventListener('click',()=>showCard(received));
  $('close').addEventListener('click',()=>closeModal());
  veil.addEventListener('click',e=>{if(e.target===veil)closeModal();});
  $('revise').addEventListener('click',edit);
  words.addEventListener('input',lengthHint);
  $('another').addEventListener('click',()=>{
    preset=(preset+1)%wishes.length;words.value=wishes[preset];lengthHint();
  });
  editor.addEventListener('submit',e=>{
    e.preventDefault();
    const value=clean(words.value,46);
    if(!value){words.setCustomValidity('请写一句祝福');words.reportValidity();return;}
    draft={to:clean($('recipient').value,12),words:value,from:clean($('sender').value,12)};
    showCard(draft);
  });
  function offlineGift(obj){
    const clone=document.documentElement.cloneNode(true);
    const sel=s=>clone.querySelector(s);
    clone.dataset.card=encode(obj||everyday);
    clone.removeAttribute('style');sel('.card-year').removeAttribute('src');
    sel('#terrace').hidden=true;sel('#terrace').className='';sel('#print').removeAttribute('src');sel('#keepsake').hidden=true;
    sel('#veil').hidden=true;sel('#scene').removeAttribute('inert');
    sel('#notice').textContent='';sel('#notice').className='';
    sel('#sound').setAttribute('aria-pressed','true');
    sel('#sound').setAttribute('aria-label','开启现场声音');sel('#sound').title='开启现场声音';
    ['#recipient','#sender','#manual','#words'].forEach(k=>{sel(k).removeAttribute('value');sel(k).textContent='';});
    ['#from','#to','#message','#cardTo','#cardFrom','#cardMessage'].forEach(k=>sel(k).textContent='');
    const url=URL.createObjectURL(new Blob(['<!doctype html>\n',clone.outerHTML],{type:'text/html;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='新年快乐-2027.html';document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),25000);
  }
  function manualCopy(s){
    const field=$('manual');field.hidden=false;field.value=s;
    field.focus();field.select();field.setSelectionRange(0,s.length);
    try{if(document.execCommand('copy')){field.hidden=true;return true;}}catch(_){}
    $('how').textContent='请长按下方链接，选择全选并复制。';
    field.scrollIntoView({block:'nearest'});return false;
  }
  $('copy').addEventListener('click',async()=>{
    if(local){offlineGift(opened);return;}
    const base=new URL(location.href);
    base.hash='';base.search='';
    if(opened)base.searchParams.set('w',encode(opened));
    let ok=false;
    try{await navigator.clipboard.writeText(base.href);ok=true;}catch(_){ok=manualCopy(base.href);}
    if(ok){
      $('how').textContent='已复制，去微信或 QQ 粘贴发送吧。';
      notice('链接已复制');
    }
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      if(!veil.hidden)closeModal();else if(!$('terrace').hidden)window.terrace.closeTop();else if(!exit.hidden)returnHome();
    }
    if(e.key==='Tab'&&!veil.hidden){
      const list=[...veil.querySelectorAll('button,input,textarea')].filter(x=>x.getClientRects().length);
      const first=list[0],end=list[list.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();end.focus();}
      if(!e.shiftKey&&document.activeElement===end){e.preventDefault();first.focus();}
    }
  });
  if(query&&!received)notice('没能读出这封祝福，先送你一场烟花');
  home();
  scheduleMidnight();
  if(!personalOpen){
    motion(document.querySelector('.gold'),[{opacity:.94,transform:'translateY(3px) scale(.98)'},{opacity:1,transform:'none'}],{duration:1070,easing:'cubic-bezier(.21,.64,.22,1)'});
    hintMotion=motion($('hint'),[{opacity:0},{opacity:.94,offset:.22},{opacity:.94,offset:.72},{opacity:0}],{duration:3600,delay:2900});
  }
})();
