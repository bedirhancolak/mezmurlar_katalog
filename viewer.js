'use strict';
(() => {
  const descriptions=[
  "Ön kapakta Mezmurlar Bitumen logosu ve 25 yılı aşan deneyimi simgeleyen yol amblemi yer alıyor. Ormanlık bir vadideki köprüden geçen bitüm tankerinin yanında “Yolları Bağlayan Güç” yazıyor.",
  "Neden Mezmurlar? Firma, proje ihtiyaçlarına göre ürün, ambalaj ve taşıma biçimini seçiyor. Numune alıp laboratuvar analizleriyle bitümün kalite kriterlerine uygunluğunu denetliyor.",
  "Mezmurlar, depolama, yükleme ve sevkiyatı birlikte planlıyor. Ürün taleplerini ve teslimat takvimini iş ortaklarıyla belirliyor. Gece aydınlatılmış limanda bir tır ve konteyner gemisi görülüyor.",
  "Denizde ilerleyen bir yük gemisinin güvertesinde konteynerlerle Mezmurlar adı yazılmış. Bitüm sektöründe 25 yılı aşkın deneyimi bulunan şirketin yıllık ticaret ve operasyon hacmi 200 bin ton.",
  "Mezmurlar, projelerin ihtiyaçlarına uygun bitümü güvenilir ve esnek teslimat seçenekleriyle sunmayı amaçlıyor. Amerika, Avrupa, Afrika ve Asya’da yeni pazarlara ulaşmayı ve uzun vadeli ortaklıklar kurmayı hedefliyor.",
  "“Ticaret Ağımız ve Uluslararası İlişkiler” bölümünün açılışı. Gün batımında renkli konteynerler taşıyan bir yük gemisi denizde ilerliyor.",
  "Mezmurlar, Afrika’da Kongo Demokratik Cumhuriyeti, Kamerun ve Senegal’de, Asya’da Malezya, Endonezya, Singapur ve Hindistan’da ticaret ağını genişletiyor. Amerika ve Avrupa’da yeni iş fırsatlarını değerlendiriyor.",
  "Bir forklift, tıra büyük çuvallar yüklüyor. Dört gösterge şirketin 25 yılı aşan deneyimini, yıllık 200 bin tonluk ticaret ve operasyon hacmini, üç teslimat seçeneğini ve dört kıtaya yönelik büyüme hedefini özetliyor.",
  "Dört fotoğraf, bitümün numune alımından ihracata kadar geçtiği aşamaları gösteriyor. Numuneler kontrollü koşullarda 100 dereceye kadar ısıtılıp laboratuvarda inceleniyor. Kalite kontrolü tamamlanan ürünler sevkiyata hazırlanıyor.",
  "Ürünlerimiz ve Teslimat Çözümlerimiz. Mezmurlar, bitüm seçiminde altyapı projelerinin teknik gereksinimlerini, uluslararası standartları ve müşteri beklentilerini dikkate alıyor.",
  "Üç teslimat seçeneği yan yana gösteriliyor. Varil ambalajlı sevkiyat için, Big Bag büyük çuvallarda taşıma ve depolama için, tankerle dökme teslimat ise proje hacmine ve sevkiyat planına göre kullanılıyor.",
  "Arka kapakta Mezmurlar Bitumen logosu ve bir yol fotoğrafının üzerinde “Bugün, Yarın, Daima” yazıyor. Şirketin adresi Cumhuriyet Mahallesi, Sakarya Caddesi, 13/75, Çankaya, Ankara. İnternet adresi www.mezmurlar.com."
];
  const sections=['Ön kapak','Neden Mezmurlar?','İş ortaklığı','Hakkımızda','Misyon ve vizyon','Ticaret ağımız','Uluslararası ilişkiler','Rakamlarla Mezmurlar','Kalite kontrol','Ürünlerimiz','Teslimat seçenekleri','Arka kapak'];
  const $=id=>document.getElementById(id);
  const canvas=$('book'),ctx=canvas.getContext('2d'),root=document.body;
  const compact=matchMedia('(max-width:760px) and (orientation:portrait), (max-width:560px)');
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const num=n=>String(n).padStart(2,'0'),clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
  const start=()=>clamp(Number(location.hash.match(/^#sayfa-(\d+)$/)?.[1])||2,1,12);
  const frames=[[0,1],[2,3],[4,5],[6,7],[8,9],[10,11],[12,0]];
  let page=start(),single=compact.matches,turn=null,active=null,setting=null,ready=false;
  let cx,cy,dpr,unit,zoom=1,panX=0,panY=0,sound=false,tour=false,timer,loadTimer,dirty;
  let opening=true;
  const sources=new Map(),mini={},cache=new Map(),strip=[],index=[];
  const snd=new Audio('assets/sayfa.mp3');
  snd.volume=.38;snd.preload='none';
  const spread=p=>frames[Math.floor(p/2)];
  const pair=p=>single?[0,p]:spread(p);
  const normalize=p=>single?p:(p===1?1:p-p%2);
  const step=d=>single?page+d:([1,2,4,6,8,10,12][Math.floor(page/2)+d]??0);
  const valid=p=>p>=1&&p<=12;
  const visible=()=>pair(page).filter(Boolean);
  const setIcon=(el,key,help,on)=>{
    el.querySelector('use').setAttribute('href','#i-'+key);
    el.dataset.tip=help;el.setAttribute('aria-label',help);
    if(on!==undefined)el.setAttribute('aria-pressed',on);
  };
  function clickSound(){
    if(!sound)return;
    snd.currentTime=0;
    snd.play().catch(()=>{});
  }
  function queryPage(p){
    if(!valid(p)||sources.has(p))return;
    const el=new Image();sources.set(p,el);el.decoding='async';
    el.fetchPriority=visible().includes(p)?'high':'low';
    el.onload=()=>{
      if(!turn&&visible().includes(p))refresh();
      else precache(p);
    };
    el.onerror=()=>{if(visible().includes(p)&&!mini[p].naturalWidth) failed()};
    el.src='pages/'+num(p)+'.webp';
  }
  // Prepare neighbouring sheets while idle so a grab tracks the pointer
  // immediately, including on slower devices.
  function precache(n){
    if(!window.requestIdleCallback||!sources.get(n)?.naturalWidth||!ready)return;
    requestIdleCallback(()=>{
      if(turn||drag||pinch||zoom!==1||!sources.has(n)||document.hidden)return;
      const [l,r]=pair(n);
      texture(n,r===n?1:-1,!l||!r);
    });
  }
  function failed(){
    clearTimeout(loadTimer);
    $('notice').textContent='Sayfa yüklenemedi. Lütfen sayfayı yenileyin.';
    $('notice').hidden=false;
  }
  function prepare(){
    const keep=new Set(visible());
    for(const d of [1,-1]){
      const n=step(d);
      if(valid(n))pair(n).filter(Boolean).forEach(x=>keep.add(x));
    }
    for(const n of keep){queryPage(n);if(!visible().includes(n))precache(n)}
    for(const k of sources.keys())if(!keep.has(k))sources.delete(k);
  }
  function refresh(){
    if(dirty)return;
    dirty=requestAnimationFrame(()=>{dirty=null;if(!turn){active=null;draw()}});
  }
  function texture(n,side,flat){
    if(!n)return null;
    queryPage(n);
    const img=sources.get(n)?.naturalWidth?sources.get(n):mini[n];
    if(!img?.naturalWidth)return null;
    const resolution=zoom>1.1?(zoom>2?2600:Math.min(2600,Math.round(unit*1.95))):Math.round(unit);
    const key=[n,side,flat,resolution,img.naturalWidth].join('-');
    if(!cache.has(key)){
      while(cache.size>=(zoom>1?2:6))cache.delete(cache.keys().next().value);
      cache.set(key,Paper.leaf(img,Math.max(220,resolution),side,flat));
    }
    return cache.get(key);
  }
  function scene(n) {
    const [l,r]=pair(n),flat=!l||!r;
    const a=texture(l,-1,flat),b=texture(r,1,flat);
    if((l&&!a)||(r&&!b))return null;
    return {a,b,l,r,center:!l ? -.5 : !r ? .5 : 0};
  }
  function clear(){ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height)}
  function place(center,scale){
    const x=Math.round(cx+panX*dpr+center*scale),y=Math.round(cy+panY*dpr-scale*Paper.H/2);
    ctx.setTransform(scale,0,0,scale,x,y);
  }
  function draw(){
    if(!unit)return;
    if(turn)return drawTurn();
    if(!active)active=scene(page);
    if(!active)return;
    const {a,b,l,r,center}=active;
    if(!active.base)active.base=Paper.base(a,b,l,r,unit);
    clear();place(center,unit*zoom);
    Paper.layBase(ctx,active.base);Paper.stamp(ctx,a);Paper.stamp(ctx,b);
    if(!ready){
      ready=true;
      clearTimeout(loadTimer);$('notice').hidden=true;
      if(!reduce.matches&&opening)canvas.animate([{opacity:.1,transform:'translateY(-6px) scale(1.008)'},{opacity:1,transform:'none'}],{duration:400,easing:'ease-out'});
      opening=false;
    }
  }
  function drawTurn(){
    const {past,next,dir,t,base,corner,back}=turn;
    clear();place(past.center+(next.center-past.center)*t,unit);
    Paper.layBase(ctx,base);
    if(single){
      const forwards=dir===1;
      const front=forwards?past.b:next.b;
      Paper.stamp(ctx,forwards?next.b:past.b);
      ctx.save();ctx.beginPath();ctx.rect(0,-.02,1,Paper.H+.04);ctx.clip();
      Paper.curl(ctx,front,back,forwards?t:1-t,corner,1,unit,true);
      ctx.restore();
    }else{
      const fromRight=dir===1;
      const front=fromRight?past.b:past.a;
      Paper.stamp(ctx,fromRight?past.a:next.a);
      Paper.stamp(ctx,fromRight?next.b:past.b);
      Paper.curl(ctx,front,back,t,corner,dir,unit,false);
    }
  }
  function startTurn(dest,corner=1){
    if(turn||!valid(dest)||normalize(dest)===normalize(page))return false;
    const dir=dest>page?1:-1;
    const past=active||scene(page),next=scene(dest);
    if(!past||!next)return false;
    const L=dir===1?past:next,R=dir===1?next:past;
    const base=Paper.base(L.a,R.b,L.l,R.r,unit);
    const back=single?texture(dir===1?dest:page,-1,true):(dir===1?next.a:next.b);
    if(!back)return false;
    turn={past,next,dir,corner,dest,t:0,base,back};
    return true;
  }
  function finish(dest){
    if(turn)cancelAnimationFrame(turn.frame);
    turn=null;active=null;page=dest;
    update();prepare();draw();
    if(tour)schedule();
  }
  function settle(forward=true){
    if(!turn)return;
    const data=turn;
    data.running=true;
    const from=data.t,to=forward?1:0;
    const time=performance.now(),duration=reduce.matches?0:clamp(790*Math.abs(to-from),180,790);
    if(forward)clickSound();
    function tick(now){
      if(turn!==data)return;
      const f=duration?clamp((now-time)/duration,0,1):1;
      if(f===1){finish(forward?data.dest:page);return}
      const progress=from===0?f*f*(3-2*f):1-Math.pow(1-f,2.35);
      data.t=from+(to-from)*progress;
      drawTurn(); data.frame=requestAnimationFrame(tick);
    }
    data.frame=requestAnimationFrame(tick);
  }
  function go(dest,auto=false,corner=1){
    if(!auto)stopTour();
    if(!valid(dest)||turn)return;
    if(zoom!==1)reset();
    if(normalize(page)===normalize(dest)){page=dest;update();return}
    if(!reduce.matches&&startTurn(dest,corner))settle();
    else {clickSound();finish(dest)}
  }
  function update(){
    const nums=visible();
    const label=nums.map(num).join('–');
    const name=nums.map(n=>sections[n-1]).join(' · ');
    $('current').textContent=label;
    $('announcer').textContent='Sayfa '+label+', toplam 12. '+name;
    canvas.setAttribute('aria-label','Sayfa '+label+' · '+name);
    $('details').textContent=nums.map(n=>descriptions[n-1]).join(' ');
    $('prev').disabled=!valid(step(-1));$('next').disabled=!valid(step(1));
    $('one').setAttribute('aria-pressed',String(single));
    $('two').setAttribute('aria-pressed',String(!single));
    setIcon($('mode'),single?'page':'book',single?'Çift sayfa göster':'Tek sayfa göster');
    strip.forEach((item,i)=>item.setAttribute('aria-current',String(i===Math.floor(page/2))));
    index.forEach((item,i)=>item.setAttribute('aria-current',String(nums.includes(i+1))));
    if(!opening&&start()!==page) {
      try{history.replaceState(null,'','#sayfa-'+page)}catch{}
    }
  }
  function makeIndex(){
    for(let n=1;n<=12;n++){
      const el=document.createElement('button'),im=new Image(),desc=document.createElement('span');
      im.alt='';im.draggable=false;mini[n]=im;
      im.onload=()=>{if(!turn&&visible().includes(n))refresh()};
      im.src='thumbs/'+num(n)+'.webp';
      desc.innerHTML='<b>'+num(n)+'</b>'+sections[n-1];
      el.append(im,desc);el.onclick=()=>{$('overview').close();go(n)};
      $('index').append(el);index.push(el);
    }
    for(const pair of frames){
      const el=document.createElement('button'),nums=pair.filter(Boolean);
      el.setAttribute('aria-label',nums.length===1?sections[nums[0]-1]:'Sayfa '+nums.join(' ve '));
      for(const n of nums)el.append(mini[n].cloneNode());
      el.onclick=event=>{
        const b=el.getBoundingClientRect();
        const right=single&&nums.length===2&&event.clientX>b.left+b.width/2;
        go(right?nums[1]:nums[0]);
      };
      $('previews').append(el);strip.push(el);
    }
  }
  function measure(){
    const rect=$('stage').getBoundingClientRect(),vw=innerWidth,vh=innerHeight;
    dpr=Math.min(Math.max(1.7,devicePixelRatio),Math.sqrt(5300000/(vw*vh)));
    canvas.width=Math.round(vw*dpr);canvas.height=Math.round(vh*dpr);
    cx=canvas.width/2;cy=Math.round((rect.top+rect.height/2)*dpr);
    unit=Math.max(50,Math.floor(dpr*Math.min(rect.width/(single?1:2),rect.height/Paper.H)));
    root.style.setProperty('--phone-buttons',Math.min(innerHeight-205,cy/dpr+unit/dpr*Paper.H/2+55)+'px');
    root.style.setProperty('--phone-mode',(cy/dpr-unit/dpr*Paper.H/2+68)/2+'px');
    active=null;
    if(turn){cancelAnimationFrame(turn.frame);turn=null}
    cache.clear();draw();
  }
  function constrain(){
    const count=visible().length;
    const mx=Math.max(0,(unit*count*zoom/dpr-innerWidth)/2+46);
    const my=Math.max(0,(unit*Paper.H*zoom/dpr-innerHeight)/2+118);
    panX=clamp(panX,-mx,mx);panY=clamp(panY,-my,my);
  }
  function fit(z,x=cx/dpr,y=cy/dpr){
    if(turn)return;
    stopTour();const before=zoom;
    const oldX=cx/dpr,oldY=cy/dpr,oldUnit=unit;
    zoom=clamp(z,1,4);
    if(zoom<1.015)zoom=1;
    if((before===1)!==(zoom===1)){
      root.classList.toggle('big',zoom>1);measure()
    }
    const ratio=unit*zoom/(oldUnit*before);
    panX=zoom===1?0:x-cx/dpr-(x-oldX-panX)*ratio;
    panY=zoom===1?0:y-cy/dpr-(y-oldY-panY)*ratio;
    if(zoom>1)constrain();
    if((before>1.1)!==(zoom>1.1)||(before>2)!==(zoom>2))active=null;
    $('level').textContent=Math.round(zoom*100)+'%';
    $('minus').disabled=zoom===1;$('plus').disabled=zoom===4;
    draw();
  }
  function reset(){if(zoom!==1)fit(1)}
  function flipMode(mode){
    stopTour();reset();single=mode;
    update();measure();prepare();
  }
  function stopTour(){
    clearTimeout(timer);
    if(!tour)return;
    tour=false;setIcon($('play'),'play','Otomatik oynat',false);
  }
  function schedule(){
    clearTimeout(timer);
    if(!tour)return;
    if(!valid(step(1))){stopTour();return}
    timer=setTimeout(()=>go(step(1),true),6500);
  }
  $('prev').onclick=()=>go(step(-1));$('next').onclick=()=>go(step(1));
  $('one').onclick=()=>{if(!turn&&!single)flipMode(true)};
  $('two').onclick=()=>{if(!turn&&single)flipMode(false)};
  $('mode').onclick=()=>{if(!turn)flipMode(!single)};
  $('sound').onclick=()=>{
    sound=!sound;
    setIcon($('sound'),sound?'sound':'mute',sound?'Sayfa sesini kapat':'Sayfa sesini aç',sound);
    if(sound)clickSound();else snd.pause();
  };
  $('play').onclick=()=>{
    if(tour){stopTour();return}
    if(turn)return;
    reset();tour=true;setIcon($('play'),'pause','Oynatmayı durdur',true);
    if(page===12)go(1,true);else schedule();
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopTour()});
  $('plus').onclick=()=>fit(zoom+.5);$('minus').onclick=()=>fit(zoom-.5);$('level').onclick=()=>fit(1);
  $('grid').onclick=()=>{
    if(turn)return;
    stopTour();$('overview').showModal();$('close').focus({preventScroll:true});
    index[visible()[0]-1].scrollIntoView({block:'center'});
  };
  $('close').onclick=()=>$('overview').close();
  $('overview').onclick=e=>{
    const r=e.currentTarget.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('overview').close();
  };
  function focusMode(on){
    root.classList.toggle('focus',on);
    setIcon($('expand'),on?'contract':'expand',on?'Tam ekrandan çık':'Tam ekran',on);
    measure();
  }
  function fullscreen(){
    if(turn)return;
    reset();
    if(document.fullscreenElement){document.exitFullscreen().catch(()=>focusMode(false));return}
    if(root.classList.contains('focus')){focusMode(false);return}
    if(document.fullscreenEnabled)document.documentElement.requestFullscreen().catch(()=>focusMode(true));
    else focusMode(true);
  }
  $('expand').onclick=fullscreen;
  document.addEventListener('fullscreenchange',()=>focusMode(Boolean(document.fullscreenElement)));
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||$('overview').open)return;
    if(zoom>1&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
      panX+=e.key==='ArrowLeft'?92:e.key==='ArrowRight'?-92:0;
      panY+=e.key==='ArrowUp'?84:e.key==='ArrowDown'?-84:0;
      constrain();queueDraw();e.preventDefault();return;
    }
    switch(e.key){
      case 'ArrowRight': case 'PageDown':go(step(1));break;
      case 'ArrowLeft': case 'PageUp':go(step(-1));break;
      case 'Home':go(1);break;
      case 'End':go(12);break;
      case '=':case '+':fit(zoom+.5);break;
      case '-':fit(zoom-.5);break;
      case '0':reset();break;
      case 'f': case 'F':fullscreen();break;
      case 'Escape':if(zoom>1)reset();else if(root.classList.contains('focus'))fullscreen();else stopTour();break;
      case ' ':if(e.target!==root)return;go(step(1));break;
      default:return;
    }
    e.preventDefault();
  });
  let drag=null,pinch=null,tap=null,moveFrame=0;
  const fingers=new Map();
  const distance=([p,q])=>Math.hypot(p.x-q.x,p.y-q.y);
  function hit(x,y){
    const wu=unit/dpr;
    return Math.abs(x-cx/dpr)<=wu*visible().length/2&&Math.abs(y-cy/dpr)<wu*.375;
  }
  function queueDraw(){
    if(moveFrame)return;
    moveFrame=requestAnimationFrame(()=>{moveFrame=0;draw()});
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0||turn?.running)return;
    if(zoom===1&&!hit(e.clientX,e.clientY)&&e.pointerType==='mouse')return;
    if(fingers.size>=2)return;
    stopTour();
    canvas.setPointerCapture(e.pointerId);
    const x=e.clientX,y=e.clientY;
    fingers.set(e.pointerId,{x,y});
    if(fingers.size===2){
      if(turn)turn=null;
      clearTimeout(tap);tap=0;drag=null;draw();
      pinch={gap:distance([...fingers.values()]),zoom};return;
    }
    drag={x,y,last:x,dx:0,dy:0,v:0,at:performance.now(),panX,panY,corner:y>=cy/dpr?1:-1};
  };
  canvas.onpointermove=e=>{
    const x=e.clientX,y=e.clientY;
    if(!fingers.has(e.pointerId)){
      canvas.style.cursor=hit(x,y)?'grab':'default';return;
    }
    fingers.set(e.pointerId,{x,y});
    if(pinch){
      const p=[...fingers.values()];
      if(p.length===2)fit(pinch.zoom*distance(p)/Math.max(1,pinch.gap),(p[0].x+p[1].x)/2,(p[0].y+p[1].y)/2);
      return;
    }
    if(!drag)return;
    const now=performance.now();
    const dx=drag.dx=x-drag.x,dy=drag.dy=y-drag.y;
    drag.v=(x-drag.last)/Math.max(1,now-drag.at);
    drag.at=now;drag.last=x;
    if(zoom>1){
      panX=drag.panX+dx;panY=drag.panY+dy;constrain();queueDraw();return;
    }
    if(!turn&&Math.abs(dx)>7&&Math.abs(dx)>Math.abs(dy)){
      const dir=dx<0?1:-1;
      if(valid(step(dir))&&!reduce.matches)startTurn(step(dir),drag.corner);
    }
    if(turn&&!turn.running){
      canvas.style.cursor='grabbing';
      turn.t=clamp(-dx*turn.dir*dpr/unit/(single?1.03:1.72),0,.998);
      turn.corner=clamp(drag.corner*.86-dy*dpr/unit*1.9,-1.25,1.25);
      queueDraw();
    }
  };
  function release(e){
    if(!fingers.has(e.pointerId))return;
    fingers.delete(e.pointerId);
    if(pinch){if(!fingers.size)pinch=null;return}
    if(!drag)return;
    const d=drag;drag=null;
    canvas.style.cursor=hit(e.clientX,e.clientY)?'grab':'default';
    const aborted=e.type!=='pointerup';
    if(turn&&!turn.running){
      const speed=(performance.now()-d.at<100)?-turn.dir*d.v:0;
      settle(!aborted&&speed>-.45&&(turn.t>.135||speed>.4));return;
    }
    if(aborted)return;
    if(Math.abs(d.dx)>32&&Math.abs(d.dy)<Math.abs(d.dx)&&zoom===1){
      go(step(d.dx<0?1:-1),false,d.corner);return;
    }
    if(Math.abs(d.dx)+Math.abs(d.dy)>8||(!hit(d.x,d.y)&&zoom===1))return;
    if(tap){
      clearTimeout(tap);tap=0;fit(zoom===1?2.25:1,d.x,d.y);return;
    }
    tap=setTimeout(()=>{
      tap=0;
      if(zoom>1||turn||drag||$('overview').open)return;
      go(step(page===1?1:page===12?-1:d.x>cx/dpr?1:-1),false,d.corner);
    },235);
  }
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release;
  canvas.addEventListener('wheel',e=>{
    if(turn||(!hit(e.clientX,e.clientY)&&zoom===1)||Math.abs(e.deltaY)<1)return;
    e.preventDefault();
    const delta=e.deltaY*(e.deltaMode===1?16:1);
    fit(zoom*Math.exp(-clamp(delta,-150,150)*(e.ctrlKey ? .009 : .0024)),e.clientX,e.clientY);
  },{passive:false});
  window.addEventListener('hashchange',()=>{if(start()!==page)go(start())});
  window.addEventListener('resize',()=>{
    if(setting!==compact.matches){setting=compact.matches;single=setting}
    if(zoom!==1)reset();
    fingers.clear();drag=pinch=null;
    update();measure();prepare();
    if(tour)schedule();
  });
  loadTimer=setTimeout(()=>{if(!ready)$('notice').hidden=false},550);
  setting=compact.matches;
  makeIndex();update();measure();prepare();$('minus').disabled=true;
})();
