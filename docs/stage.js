(function(){
 'use strict';
 const $=id=>document.getElementById(id);
 const all=selector=>Array.from(document.querySelectorAll(selector));
 const root=document.documentElement, body=document.body;
 const FX=window.FloatingStage, {sin,cos,floor,abs,min,max,round,PI}=Math;
 const params=new URLSearchParams(location.search);
 const defaults={scene:'duel',height:71,pos:50,opacity:100,scale:100,speed:100,zone:'center',device:'auto'};
 const builtin=['duel','koi','petal','lantern'];
 const ranges=['height','pos','opacity','scale','speed'];
 const storageKey='fg.motion.v1';
 const bound=(v,a,b)=>min(b,max(a,v));
 const fract=v=>v-floor(v);
 const pad=n=>('0'+n).slice(-2);
 const embedded=params.get('view')==='overlay';
 let stored={},pair=params.get('panel');
 if(!embedded){
   try{stored=JSON.parse(localStorage.getItem(storageKey))||{};}catch(e){}
   try{if(!pair)pair=sessionStorage.getItem('fg.screen.v1')}catch(e){}
 }
 if(!['left','right'].includes(pair))pair='single';
 const o=Object.assign({},defaults);
 function accept(key,values) {
   const value=params.get(key)||stored[key];
   if(values.includes(value))o[key]=value;
 }
 accept('scene',builtin);accept('device',['auto','l8','l9']);accept('zone',['center','left','right','both']);
 ranges.forEach(key=>{
    const el=$(key), v=Number(params.get(key)||stored[key]);
    if(Number.isFinite(v)) o[key]=bound(v,+el.min,+el.max);
 });
 const motionPref=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 let paused=!!motionPref&&!embedded&&!params.has('scene'), dirty=true, mode='lake', sheet='', quiet=false;
 let t=.22,bgT=0,w=0,h=0,wide=false,frameRequest=0,lastDraw=-1,prevBg=-1;
 let startTime=0,elapsed=0,running=false,readSecond=-1,readTenth=-1;
 const actors=$('actors'),ctx=actors.getContext('2d',{alpha:true});
 const water=$('water'),wc=water.getContext('2d',{alpha:true});
 const board=$('board'),bc=board.getContext('2d',{alpha:true});
 const ripples=[], strokes=[], touches=new Map();
 let pen='#fff1c3',fileURL='',fileReady=false,customSize=1;
 let stream=null, pendingId=0,frameName='',noticeId=0,resizeId=0,testId=0,wasPaused=false;
 let seen='none',timerEnd=0,previousFocus=null,touchesSeen=-1;
 const labels={lake:'网页桌面',board:'指尖画板',frame:'嵌入网页',capture:'实时共享',clear:'透明背景',probe:'透明测试',embed:'动画层'};
 const titles={settings:'调节动效',layers:'底层画面',probe:'实车检测',result:'刚才看到了什么？',custom:'自选素材',frame:'叠加到网页',capture:'实时共享画面',pip:'画中画小窗'};
 function save() {
   if(embedded)return;
   try{localStorage.setItem(storageKey,JSON.stringify(Object.assign({},o,{scene:builtin.includes(o.scene)?o.scene:'duel'})));}catch(e){}
   try{sessionStorage.setItem('fg.screen.v1',pair)}catch(e){}
 }
 // The two browsers do not have to share storage, a socket, or an account.
 // Matching clock, viewport shape and motion settings produce matching halves.
 function joined(){return o.device==='l9'&&pair!=='single'&&!wide&&w/h>=1.16&&o.scene!=='custom'&&mode!=='probe'}
 function clockPhase(){return Date.now()/1000*(o.speed/100)}
 function announce(text,ms=2500) {
   if(embedded)return;
   clearTimeout(noticeId);$('notice').textContent=text;$('notice').hidden=false;
   noticeId=setTimeout(()=>$('notice').hidden=true,ms);
 }
 function sizing(canvas,c,maxPixels,limit){
   const dpr=min(limit,window.devicePixelRatio||1,Math.sqrt(maxPixels/(w*h)),4800/w,2640/h);
   const W=max(1,round(w*dpr)),H=max(1,round(h*dpr));
   if(canvas.width!==W)canvas.width=W;
   if(canvas.height!==H)canvas.height=H;
   c.setTransform(W/w,0,0,H/h,0,0); c.lineJoin='round';c.lineCap='round';
 }
 function viewport(){
   const visual=window.visualViewport;
   return [max(1,round(visual&&abs(visual.scale-1)<.015?min(innerWidth,visual.width):innerWidth)),
           max(1,round(visual&&abs(visual.scale-1)<.015?min(innerHeight,visual.height):innerHeight))];
 }
 function resize() {
   [w,h]=viewport();wide=w/h>=2.42&&w>=840;
   const fz=bound(min(h/46,w/(wide?87:76)),w<390?12.5:w<740?13:14,34);
   root.style.setProperty('--fz',fz.toFixed(2)+'px');
   root.dataset.wide=String(wide);root.dataset.device=o.device;
   sizing(actors,ctx,3300000,2);
   if(!embedded){
     sizing(water,wc,1250000,1.3);
     if(mode==='board'){sizing(board,bc,3500000,2);paintAll();}
   }
   adjust();refreshReport();dirty=true;prevBg=-1;
   if(paused)repaint();
 }
 function scheduleResize(){
   if(!resizeId)resizeId=requestAnimationFrame(()=>{resizeId=0;resize()});
 }
 // Only the interactive lake uses the illustrated backdrop. The overlay is cleared every frame.
 function weather(){
   wc.clearRect(0,0,w,h);
   const joint=joined(),span=joint?w*2:w,offset=joint&&pair==='right'?w:0;
   const u=min(span/1060,h/643),k=bgT;
   const aspect=1983/793,iw=max(span,h*aspect),ih=iw/aspect;
   const left=(span-iw)*(!joint&&matchMedia('(max-width:640px)').matches?.58:.64)-offset,top=(h-ih)*.4;
   const moon=left+iw*.644, horizon=top+ih*.588;
   const yMoon=top+ih*.293;
   FX.glow(wc,moon,yMoon,ih*.154,'#ffd58c',.10+sin(k*1.09)*.044);
   for(let j=1;j<69;j++){
     const q=FX.hash(j*2.437);
     const x=moon+(FX.hash(j+248)-.5)*ih*(.08+.25*q)+sin(k*(.65+q)+j)*ih*.019;
     const y=horizon+ih*.30*q+3*u*sin(k*.5+j);
     const flash=.5+.5*sin(k*(1.1+q)+j*3.57);
     wc.globalAlpha=flash*.68*(1-q*.77);
     FX.oval(wc,x,y,ih*(.002+flash*.016)*FX.hash(j+160),max(.55,u*.65),'#ffe29a');
   }
   const n=min(85,floor(25+span/h*16));
   for(let j=0;j<n;j++){
     const r=FX.hash(j+555),q=FX.hash(j*11+72);
     const x=span*fract(r+k*(.0032+.0055*q))+u*12*sin(k*.57+j*7.1)-offset;
     const y=h*(.06+.8*FX.hash(j+318))+u*(sin(k*(.24+q*.4)+j*1.8)*22);
     const alpha=(.5+.5*cos(k*(.6+q)+j))*.88;
     wc.globalAlpha=alpha;
     const s=u*(1.15+q*1.84);
     if(j%7===0)FX.star(wc,x,y,s*1.77,'#fff6d8',.23);
     else{FX.glow(wc,x,y,s*3,'#ffb849',.45);FX.oval(wc,x,y,s*.55,s*.56,'#fff3b8');}
   }
   wc.globalAlpha=1;
   rings();
 }
 function rings(){
   const now=performance.now();
   for(let i=ripples.length-1;i>=0;i--){
     const p=ripples[i],f=(now-p.at)/1350;
     if(f>=1){ripples.splice(i,1);continue;}
     const r=(1-(1-f)*(1-f))*min(152,h*.14);
     wc.save();wc.translate(p.x*w,p.y*h);wc.globalAlpha=1-f;
     for(let j=0;j<3;j++){
       const s=r-j*11;
       if(s>0) FX.oval(wc,0,j*2,s,s*.285,null,j===0?'#ffdfa8':'#fffaea99',2-f);
     }
     for(let n=0;n<10;n++){
       const a=n*.6283+p.x*15;
       const x=cos(a)*r*.71,y=sin(a)*r*.26-sin(PI*min(1,f*1.4))*(28+21*FX.hash(n));
       FX.star(wc,x,y,4*(1-f),'#fff4c9',a+f);
     }
     wc.restore();
   }
 }
 $('lake').addEventListener('pointerdown',e=>{
   if(mode!=='lake'||e.target!==$('lake'))return;
   if(ripples.length>=14)ripples.shift();
   ripples.push({at:performance.now(),x:e.clientX/w,y:e.clientY/h});
   prevBg=-1;
 });
 function clocks(now){
   const date=new Date();
   const seconds=floor(date.getTime()/1000);
   if(seconds!==readSecond){
     $('hours').textContent=pad(date.getHours());$('minutes').textContent=pad(date.getMinutes());
     $('calendar').textContent=(date.getMonth()+1)+'月'+date.getDate()+'日　星期'+'日一二三四五六'[date.getDay()];
     readSecond=seconds;
   }
   const tenth=floor((elapsed+(running?now-startTime:0))/100);
   if(tenth!==readTenth){
     const mins=floor(tenth/600);
     $('watchTime').textContent=(mins<100?pad(mins):mins)+':'+pad(floor(tenth/10)%60)+'.'+tenth%10;
     readTenth=tenth;
   }
 }
 $('timepiece').onclick=()=>{$('timepiece').hidden=true;$('watch').hidden=false;clocks(performance.now())};
 $('watchClose').onclick=()=>{$('timepiece').hidden=false;$('watch').hidden=true};
 $('watchGo').onclick=()=>{
   const now=performance.now();
   if(!running)startTime=now;else elapsed+=now-startTime;
   running=!running;$('watchGo').textContent=running?'暂停':'继续';clocks(now);
 };
 $('watchReset').onclick=()=>{running=false;elapsed=0;$('watchGo').textContent='开始';clocks(performance.now())};
 function point(e){return [bound(e.clientX/w,0,1),bound(e.clientY/h,0,1)];}
 function trace(stroke,from){
   const pts=stroke.pts;cWidth();
   function cWidth(){
     bc.strokeStyle=stroke.color;bc.lineWidth=bound(h*.0062,3.3,10);
     bc.shadowBlur=5;bc.shadowColor=stroke.color+'64';bc.lineCap='round';bc.lineJoin='round';
   }
   bc.beginPath();bc.moveTo(pts[from][0]*w,pts[from][1]*h);
   if(pts.length===1)bc.lineTo(pts[0][0]*w+.02,pts[0][1]*h);
   for(let i=from+1;i<pts.length;i++)bc.lineTo(pts[i][0]*w,pts[i][1]*h);
   bc.stroke();bc.shadowBlur=0;
 }
 function paintAll(){
   bc.clearRect(0,0,w,h);strokes.forEach(stroke=>trace(stroke,0));
   $('undo').disabled=$('erase').disabled=strokes.length===0;
 }
 function brush(e){
   const stroke=touches.get(e.pointerId);if(!stroke)return;
   const last=stroke.pts[stroke.pts.length-1],pt=point(e);
   if(abs(last[0]-pt[0])*w+abs(last[1]-pt[1])*h<.6)return;
   if(stroke.pts.length>=4000){finish(e);return;}
   stroke.pts.push(pt);trace(stroke,stroke.pts.length-2);
 }
 function finish(e){touches.delete(e.pointerId)}
 board.addEventListener('pointerdown',e=>{
   if(mode!=='board'||e.button!==0)return;
   if(strokes.length>=125){strokes.shift();paintAll();}
   const s={color:pen,pts:[point(e)]};
   strokes.push(s);touches.set(e.pointerId,s);trace(s,0);
   $('undo').disabled=$('erase').disabled=false;
   try{board.setPointerCapture(e.pointerId)}catch(err){}
 });
 board.addEventListener('pointermove',brush);
 board.addEventListener('pointerup',e=>{brush(e);finish(e)});
 board.addEventListener('pointercancel',finish);
 board.addEventListener('lostpointercapture',finish);
 // A tap immediately following a drag can arrive without a synthesized click.
 // Use the primary touch release on this toolbar and suppress only its matching click.
 function boardCommand(button,fn){
   let finger=null,receipt=-Infinity;
   button.addEventListener('pointerdown',e=>{
     if(e.pointerType==='touch'&&e.isPrimary&&e.button===0){
       finger={id:e.pointerId,x:e.clientX,y:e.clientY};
     }
   });
   button.addEventListener('pointercancel',()=>{finger=null});
   button.addEventListener('pointerup',e=>{
     if(!finger||finger.id!==e.pointerId)return;
     const start=finger;finger=null;
     receipt=performance.now();
     if(Math.hypot(e.clientX-start.x,e.clientY-start.y)>16||button.disabled)return;
     if(button.contains(document.elementFromPoint(e.clientX,e.clientY)))fn();
   });
   button.addEventListener('click',e=>{
     if(e.detail!==0&&e.pointerType!=='mouse'&&performance.now()-receipt<800)return;
     fn();
   });
 }
 all('[data-color]').forEach(btn=>{
   btn.style.setProperty('--color',btn.dataset.color);
   boardCommand(btn,()=>{pen=btn.dataset.color;all('[data-color]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)))});
 });
 boardCommand($('undo'),()=>{touches.clear();strokes.pop();paintAll()});
 boardCommand($('erase'),()=>{touches.clear();strokes.length=0;paintAll()});
 boardCommand($('endBoard'),()=>source('lake'));
 $('sketch').onclick=()=>source('board');

 function statusForCapture(){
   if(!window.isSecureContext) return '需要 HTTPS 环境';
   if(!navigator.mediaDevices||typeof navigator.mediaDevices.getDisplayMedia!=='function')return '浏览器未开放';
   try{
     const rules=document.permissionsPolicy||document.featurePolicy;
     if(rules&&typeof rules.allowsFeature==='function'&&!rules.allowsFeature('display-capture'))return '页面权限受限';
   }catch(e){}
   return '有接口，待授权';
 }
 function refreshReport(){
   const status=statusForCapture(),api=status==='有接口，待授权';
   $('pipResult').textContent=pipActive()?'已打开':canPip()?'有接口，待开启':'未检测到';
   $('pipInfo').textContent=canPip()?'用系统小窗播放短片，实车支持情况待测':'可尝试车机播放器自带的小窗功能';
   $('captureInfo').textContent=api?'需授权，只能观看，不能反向操作':status;
   $('captureState').textContent=api?'浏览器提供了实时共享接口。授权后可以把另一个窗口的画面放到动效下方。能否选择原车桌面取决于系统。':status+'。无法通过网页获取实时窗口画面。你仍可在「底层画面」中选择可交互网页。';
   $('startCapture').disabled=!api;
   $('metrics').textContent=w+' × '+h+' · '+(window.devicePixelRatio||1).toFixed(2)+'×';
   $('layoutResult').textContent=(joined()?(pair==='left'?'拼接左屏':'拼接右屏'):(wide?'大连屏视图':'单窗口视图'))+' · '+({auto:'自动',l9:'L9',l8:'L8 Livis'})[o.device];
   $('apiResult').textContent=status;
   $('seenResult').textContent=({none:'待目测',live:'目测可见',blank:'目测不可见',unsure:'目测不确定'})[seen];
   $('modelInfo').textContent=o.device==='l9'?'23 款 L9 两屏各开同一网址。'+(wide||w/h<1.16?'在两块独立的横屏上才能选择拼接。':'可独立播放，也可拼成一幅画。'):o.device==='l8'?'26 款 L8 Livis 随分屏宽度调整，进入宽屏后可选左右两侧。':(wide?'检测到大连屏宽度，提供左右分区。':'按当前窗口完整显示。选 L9 可设置双屏拼接。');
   $('hitResult').textContent=touchesSeen<0?'未测试':touchesSeen?'网页收到 '+touchesSeen+' 次':'未收到，无法判断';
   $('reportText').value=['浮光 · 浏览器检测',...['metrics','layoutResult','apiResult','pipResult','seenResult','hitResult'].map((id,i)=>['窗口','布局','共享','画中画','桌面透视','测试区点按'][i]+'　'+$(id).textContent),'原车应用触摸未验证'].join('\n');
 }
 function resetViews(){
   $('notice').hidden=true;
   $('urlError').hidden=true;
   $('captureError').hidden=true;
   $('fileError').hidden=true;
   $('reportText').hidden=true;
 }
 function show(name){
   if(embedded||mode==='probe'||!titles[name])return;
   if(sheet==='pip'&&name!=='pip')releaseClip();
   if(!sheet)previousFocus=document.activeElement;
   if(sheet==='capture'&&name!=='capture'&&!stream)pendingId++;
   sheet=name;resetViews();refreshReport();adjust();
   $('heading').textContent=titles[name];
   all('#panelBody>section').forEach(el=>el.hidden=el.id!=='p-'+name);
   $('mask').hidden=false;$('panel').hidden=false;
   if(name==='pip')prepareClip(pipActive()?currentClip:(builtin.includes(o.scene)?o.scene:'duel'));
   $('panelBody').scrollTop=0;
   $('dismiss').focus({preventScroll:true});
 }
 function dismiss(){
   if(sheet==='capture'&&!stream)pendingId++;
   if(sheet==='pip')releaseClip();
   if(!sheet)return;
   sheet='';$('panel').hidden=$('mask').hidden=true;
   if(previousFocus&&previousFocus.focus)previousFocus.focus({preventScroll:true});
   previousFocus=null;
 }
 all('[data-open]').forEach(btn=>btn.onclick=()=>show(btn.dataset.open));
 $('dismiss').onclick=$('mask').onclick=$('done').onclick=dismiss;
 $('settings').onclick=()=>show('settings');
 $('brand').onclick=$('layers').onclick=()=>show('layers');
 $('probe').onclick=()=>show('probe');
 function collapse(flag){
   quiet=flag;body.classList.toggle('quiet',flag);$('reveal').hidden=!flag;
   if(!flag)setCorner(false);
 }
 function setCorner(right){
   body.classList.toggle('right-corner',right);
   $('flip').innerHTML=svgIcon(right?'back':'next');
 }
 $('flip').onclick=()=>setCorner(!body.classList.contains('right-corner'));
 $('hide').onclick=()=>collapse(true);$('reveal').onclick=()=>collapse(false);
 function adjust(){
   root.dataset.device=o.device;
   root.dataset.joined=joined()?pair:'no';
   $('pairRow').hidden=o.device!=='l9'||wide||w/h<1.16;
   $('pairNote').textContent=o.scene==='custom'?'自选素材仅支持独立播放。切回内置动效可用拼接。':'两边分别选左右屏，保持同样的动效、速度和窗口比例。拼接用设备时钟对齐，设置各自独立。';
   all('[data-pair]').forEach(btn=>{
     btn.setAttribute('aria-pressed',String((o.scene==='custom'?'single':pair)===btn.dataset.pair));
     btn.disabled=o.scene==='custom'&&btn.dataset.pair!=='single';
   });
   $('noteText').textContent=joined()?(pair==='left'?'网页左屏':'网页右屏'):labels[mode];
   all('[data-scene]').forEach(btn=>btn.setAttribute('aria-pressed',String(o.scene===btn.dataset.scene)));
   all('[data-zone]').forEach(btn=>btn.setAttribute('aria-pressed',String(o.zone===btn.dataset.zone)));
   all('button[data-device]').forEach(btn=>btn.setAttribute('aria-pressed',String(o.device===btn.dataset.device)));
   $('heightRow').hidden=['petal','lantern'].includes(o.scene);
   $('posRow').hidden=$('heightRow').hidden||joined()||w/h<.95;
   document.querySelector('label[for=speed]').textContent=o.scene==='custom'?'移动速度':'速度';
   $('zoneRow').hidden=!wide;
   $('zoneInfo').textContent='仅调整本窗口内的动效范围。';
   const both=document.querySelector('[data-zone=both]');
   both.disabled=o.scene==='custom';
   if(wide&&o.scene==='custom')$('zoneInfo').textContent='自选素材一次显示一份。';
   for(const key of ranges){
     const el=$(key);el.value=o[key];
     el.style.setProperty('--fill',((o[key]-el.min)/(el.max-el.min)*100)+'%');
     el.nextElementSibling.textContent=key==='speed'?+(o[key]/100).toFixed(2)+'×':o[key]+'%';
   }
   const pause=$('pause');
   pause.firstElementChild.innerHTML=svgIcon(paused?'play':'pause');
   pause.lastElementChild.textContent=paused?'播放':'暂停';
   $('sticker').hidden=!(fileReady&&!paused&&o.scene==='custom');
   $('still').hidden=!(fileReady&&paused&&o.scene==='custom');
   if(fileReady&&o.scene==='custom')locate();
 }
 function change(scene){
   if(scene==='custom'&&!fileReady){show('custom');return;}
   if(scene==='custom'&&o.zone==='both')o.zone='center';
   o.scene=scene;t=.19;paused=false;dirty=true;
   adjust();save();
 }
 all('[data-scene]').forEach(btn=>btn.onclick=()=>btn.dataset.scene==='custom'?show('custom'):change(btn.dataset.scene));
 all('button[data-device]').forEach(btn=>btn.onclick=()=>{o.device=btn.dataset.device;resize();save()});
 all('button[data-pair]').forEach(btn=>btn.onclick=()=>{pair=btn.dataset.pair;adjust();refreshReport();dirty=true;prevBg=-1;save()});
 all('[data-zone]').forEach(btn=>btn.onclick=()=>{o.zone=btn.dataset.zone;adjust();dirty=true;save()});
 ranges.forEach(key=>{
   $(key).oninput=()=>{o[key]=+$(key).value;dirty=true;adjust()};
   $(key).onchange=save;
 });
 $('reset').onclick=()=>{Object.assign(o,defaults);pair='single';dirty=true;paused=false;resize();save()};
 function pause(){
   paused=!paused;dirty=true;
   if(paused&&o.scene==='custom')freezeSticker();
   adjust();
 }
 $('pause').onclick=pause;
 const fullscreen=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
 function refreshFull(){
   const active=fullscreen();
   $('full').innerHTML=svgIcon(active?'shrink':'expand');
   $('full').setAttribute('aria-label',active?'退出全屏':'全屏');
   $('full').title=active?'退出全屏':'全屏';
   scheduleResize();
 }
 $('full').hidden=!(root.requestFullscreen||root.webkitRequestFullscreen||root.webkitRequestFullScreen);
 $('full').onclick=async()=>{
   try{
     if(fullscreen())await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
     else await (root.requestFullscreen||root.webkitRequestFullscreen||root.webkitRequestFullScreen).call(root);
   }catch(e){announce('浏览器未允许全屏，可用「收起」隐藏工具栏')}
   refreshFull();
 };
 ['fullscreenchange','webkitfullscreenchange'].forEach(type=>document.addEventListener(type,refreshFull));

 function unload(){
   pendingId++;
   const current=stream;stream=null;
   if(current)current.getTracks().forEach(track=>track.stop());
   const video=$('stream');
   if(video.srcObject){video.pause();video.srcObject=null}
   $('frameWrap').textContent='';frameName='';
   touches.clear();
 }
 function renderMode(name){
   mode=name;root.dataset.mode=name;
   const isLake=name==='lake'||name==='board';
   $('lake').hidden=!isLake;
   $('board').hidden=$('paintTools').hidden=name!=='board';
   $('mirror').hidden=name!=='capture';
   $('frameWrap').hidden=name!=='frame';
   $('context').hidden=!['capture','frame','clear'].includes(name);
   $('flip').hidden=!['frame','clear'].includes(name);
   $('srcName').textContent=frameName||labels[name];
   $('stopSrc').textContent=name==='capture'?'停止共享':name==='frame'?'关闭网页':'退出透明';
   $('noteText').textContent=joined()?(pair==='left'?'网页左屏':'网页右屏'):labels[name];
   root.dataset.joined=joined()?pair:'no';
   $('testing').hidden=name!=='probe';
   if(name==='board'){sizing(board,bc,3500000,2);paintAll()}
   if(!isLake){wc.clearRect(0,0,w,h);ripples.length=0}
   dirty=true;prevBg=-1;
 }
 function source(name){
   dismiss();unload();collapse(false);renderMode(name);
 }
 $('srcBack').onclick=$('stopSrc').onclick=()=>source('lake');
 all('[data-source]').forEach(btn=>btn.onclick=()=>{
   const n=btn.dataset.source;
   if(n==='lake'||n==='board')source(n);
   else if(n==='capture'&&mode==='capture'){dismiss();announce('已在共享，点左上角可停止')}
   else show(n);
 });
 function invalidURL(text){
   $('urlError').textContent=text;$('urlError').hidden=false;
 }
 function openFrame(){
   let addr=$('target').value.trim(),url;
   try{
     if(!addr||addr.length>2048||/\s/.test(addr))throw Error();
     if(!/^[a-z][a-z0-9+.-]*:/i.test(addr))addr='https://'+addr;
     url=new URL(addr);
     if(url.protocol!=='https:'||url.username||url.password||!url.hostname.includes('.'))throw Error();
   }catch(err){invalidURL('请输入有效的 HTTPS 网页地址。');return;}
   if(location.origin===url.origin&&url.pathname.replace(/index\.html$/,'')===location.pathname.replace(/index\.html$/,'')){
     invalidURL('请换一个网页，避免在本页中重复打开自己。');return;
   }
   const f=document.createElement('iframe');
   f.title='底层网页 '+url.hostname;
   f.setAttribute('sandbox','allow-scripts');
   f.setAttribute('allow',"camera 'none'; microphone 'none'; geolocation 'none'; display-capture 'none'; payment 'none'; fullscreen 'none'; autoplay 'none'");
   f.referrerPolicy='no-referrer';f.src=url.href;
   source('frame');frameName=url.hostname;
   $('srcName').textContent=frameName;
   $('frameWrap').appendChild(f);
   collapse(true);
   announce('如页面空白或拒绝连接，请关闭后换一个网址。',4400);
 }
 $('target').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();openFrame()}};
 $('startFrame').onclick=openFrame;

 // Screen frames are used as a local <video> only. No read-back, recording or network sink.
 function reportCaptureError(e) {
   const msg=({NotAllowedError:'未获得共享授权。',NotFoundError:'没有可共享的窗口。',NotReadableError:'系统未允许读取所选画面。',AbortError:'已取消共享。',InvalidStateError:'请在当前页面重新点击选择。',NotSupportedError:'当前浏览器不支持共享。'})[e.name];
   $('captureError').textContent=msg||'浏览器未能提供可用的画面。';$('captureError').hidden=false;
 }
 $('startCapture').onclick=async()=>{
   if(statusForCapture()!=='有接口，待授权')return;
   $('captureError').hidden=true;
   const btn=$('startCapture'), id=++pendingId;
   btn.disabled=true;
   let candidate;
   try{
     candidate=await navigator.mediaDevices.getDisplayMedia({
       video:{frameRate:{ideal:24,max:30}},audio:false,selfBrowserSurface:'exclude',surfaceSwitching:'exclude'
     });
     if(id!==pendingId||sheet!=='capture'){candidate.getTracks().forEach(track=>track.stop());return;}
     const track=candidate.getVideoTracks()[0];
     if(!track||track.readyState==='ended')throw {name:'NotFoundError'};
     source('capture');stream=candidate;const video=$('stream');
     track.addEventListener('ended',()=>{
       if(stream===candidate){source('lake');announce('共享已结束')}
     },{once:true});
     video.srcObject=stream;video.muted=true;
     await video.play();
     if(stream===candidate)collapse(true);
   }catch(e){
     if(candidate)candidate.getTracks().forEach(track=>track.stop());
     if(stream&&stream===candidate){source('lake');show('capture');reportCaptureError(e)}
     else if(sheet==='capture'&&id===pendingId)reportCaptureError(e);
   }finally{btn.disabled=statusForCapture()!=='有接口，待授权'}
 };
 // Video PiP is a separate, explicitly requested window. No browser API makes it click-through.
 const clip=$('clip'), floatBtn=$('floatClip');
 let currentClip='',pipStarting=false;
 function canPip(){
   return Boolean((document.pictureInPictureEnabled && clip.requestPictureInPicture)||
     (clip.webkitSupportsPresentationMode&&clip.webkitSupportsPresentationMode('picture-in-picture')));
 }
 function pipActive(){return document.pictureInPictureElement===clip||clip.webkitPresentationMode==='picture-in-picture'}
 function syncPip(){
   const active=pipActive();
   const supported=canPip();
   $('pipState').textContent=active?'小窗已打开。可以返回桌面，查看小窗能否继续播放。':
      supported?'浏览器提供画中画接口。打开后回到原车桌面，看看小窗能否保留。':
      '未检测到画中画接口。可点播放器试播，查看车机是否提供小窗按钮。';
   floatBtn.textContent=active?'关闭小窗':!supported?(clip.paused?'播放短片':'暂停短片'):clip.readyState<1&&!clip.error?'加载短片中…':'打开画中画';
   floatBtn.disabled=!!(pipStarting||clip.error||(supported&&!active&&clip.readyState<1));
   all('[data-clip]').forEach(b=>{
     b.setAttribute('aria-pressed',String(b.dataset.clip===currentClip));
     b.disabled=active||pipStarting;
   });
   refreshReport();
 }
 function prepareClip(scene){
   $('pipError').hidden=true;
   if(!pipActive()&&scene!==currentClip){
     currentClip=scene;clip.muted=true;clip.preload='metadata';
     clip.src=(window.FLOAT_LOOPS&&window.FLOAT_LOOPS[scene])||('loops/'+scene+'.mp4');
     clip.load();
   }
   syncPip();
 }
 function releaseClip(){
   if(pipActive()||pipStarting||!currentClip)return;
   currentClip='';clip.pause();clip.removeAttribute('src');clip.load();
 }
 all('[data-clip]').forEach(btn=>btn.onclick=()=>prepareClip(btn.dataset.clip));
 ['loadedmetadata','canplay','play','pause','enterpictureinpicture','webkitpresentationmodechanged'].forEach(ev=>clip.addEventListener(ev,syncPip));
 clip.addEventListener('leavepictureinpicture',()=>{
   clip.pause();syncPip();if(sheet!=='pip')releaseClip();
 });
 clip.addEventListener('error',()=>{
   if(!currentClip)return;
   $('pipError').hidden=false;$('pipError').textContent='短片加载失败。请检查网络或切换短片后重试。';syncPip();
 });
 floatBtn.onclick=async()=>{
   if(pipStarting)return;
   pipStarting=true;$('pipError').hidden=true;
   try{
     if(pipActive()){
       if(document.pictureInPictureElement===clip)await document.exitPictureInPicture();
       else clip.webkitSetPresentationMode('inline');
       clip.pause();
     }else if(!canPip()){
       if(clip.paused)await clip.play();else clip.pause();
     }else{
       const play=clip.play();if(play)play.catch(()=>{});
       if(clip.requestPictureInPicture&&document.pictureInPictureEnabled)await clip.requestPictureInPicture();
       else clip.webkitSetPresentationMode('picture-in-picture');
     }
   }catch(err){
     $('pipError').hidden=false;$('pipError').textContent='系统没有打开小窗。可以检查播放器自带的画中画按钮。';
   }finally{pipStarting=false;syncPip();if(sheet!=='pip')releaseClip()}
 };
 // The browser can observe its own events only. Receiving no events does not prove pass-through.
 window.addEventListener('pointerdown',e=>{
   if(mode!=='probe'||$('testing').contains(e.target)||!e.isTrusted)return;
   touchesSeen++;$('touchLabel').textContent='网页收到 '+touchesSeen+' 次';
 },true);
 function finishProbe(skip){
   clearInterval(testId);testId=0;
   if(mode!=='probe')return;
   source('lake');paused=wasPaused;if(paused&&o.scene==='custom')freezeSticker();adjust();
   $('touchSummary').textContent=(touchesSeen>0?'测试区的 '+touchesSeen+' 次点按由网页收到了。':'网页没有收到测试区点按，无法判断触控去向。')+'请按实际看到的背景选择。';
   if(!skip)show('result');
 }
 function test(){
   if(testId||embedded)return;
   wasPaused=paused;paused=false;
   seen='none';touchesSeen=0;$('touchLabel').textContent='观察原车桌面';
   source('probe');adjust();
   timerEnd=performance.now()+12000;
   function countdown(){
     const left=Math.ceil((timerEnd-performance.now())/1000);
     if(left<=0){finishProbe(false);return;}
     $('count').textContent=left+' 秒';
   }
   countdown();testId=setInterval(countdown,150);
 }
 $('beginTest').onclick=test;
 $('testDone').onclick=()=>finishProbe(false);
 all('[data-seen]').forEach(btn=>btn.onclick=()=>{
   seen=btn.dataset.seen;
   if(seen==='live'){source('clear');collapse(true);announce('已保留透明背景。未验证原车触控。',4000)}
   if(seen==='blank'){source('lake');announce('本次未透出原车桌面，已恢复网页桌面。',3800)}
   if(seen==='unsure')show('probe');
   refreshReport();
 });
 $('copyReport').onclick=async()=>{
   const text=$('reportText');
   refreshReport();
   try{await navigator.clipboard.writeText(text.value);announce('检测信息已复制')}
   catch(e){text.hidden=false;text.focus();text.select();announce('请长按复制检测信息')}
 };
 // Local sticker. An object URL stays in this tab until replacement, removal or closing.
 const file=$('file'), sticker=$('sticker'), still=$('still'), sample=$('sample');
 let fileGen=0;
 function imageError(message){$('fileError').hidden=false;$('fileError').textContent=message}
 function fileUI(){
   $('preview').hidden=!fileReady;
   $('removeFile').disabled=$('useFile').disabled=!fileReady;
   $('pickText').textContent=fileReady?'换一张':'从本机选择';
 }
 document.querySelector('label[for=file]').onkeydown=e=>{
   if(e.key==='Enter'||e.key===' '){e.preventDefault();file.click()}
 };
 file.onchange=()=>{
   const item=file.files[0];if(!item)return;
   file.value='';const gen=++fileGen;
   $('fileError').hidden=true;
   if(!['image/png','image/webp','image/gif'].includes(item.type)||item.size>12*1024*1024){
     imageError('请选 12 MB 以内的 PNG、WebP 或 GIF 图片。');return;
   }
   const url=URL.createObjectURL(item),img=new Image();
   img.onerror=()=>{URL.revokeObjectURL(url);if(gen===fileGen)imageError('无法识别这张图片，请换一张。')};
   img.onload=()=>{
     if(gen!==fileGen){URL.revokeObjectURL(url);return;}
     if(!img.naturalWidth||!img.naturalHeight||img.naturalWidth*img.naturalHeight>16777216){
       URL.revokeObjectURL(url);imageError('图片像素过多，请使用 1600 万像素以内的素材。');return;
     }
     if(fileURL)URL.revokeObjectURL(fileURL);
     fileURL=url;fileReady=true;customSize=img.naturalWidth/img.naturalHeight;
     sticker.onload=()=>{if(paused)freezeSticker()};sticker.src=url;sample.src=url;
     fileUI();adjust();
   };img.src=url;
 };
 $('removeFile').onclick=()=>{
   fileGen++;if(fileURL)URL.revokeObjectURL(fileURL);
   fileURL='';fileReady=false;sample.removeAttribute('src');sticker.removeAttribute('src');
   still.width=still.height=1;fileUI();
   if(o.scene==='custom')change('duel');
 };
 $('useFile').onclick=()=>{if(fileReady){change('custom');dismiss()}};
 function freezeSticker(){
   if(!sticker.naturalWidth)return;
   const k=min(1,1200/max(sticker.naturalWidth,sticker.naturalHeight));
   still.width=max(1,round(sticker.naturalWidth*k));still.height=max(1,round(sticker.naturalHeight*k));
   still.getContext('2d').drawImage(sticker,0,0,still.width,still.height);
 }
 function locate(){
   const img=paused?still:sticker;
   const side=wide&&['left','right'].includes(o.zone);
   const area=side?w*.5:w;
   const cx=side?w*(o.zone==='left'?.25:.75):w*.5;
   const width=min(h*.239*o.scale/100*min(1,customSize),area*.46,h*.44*customSize);
   const travel=min(area*.22,h*.28);
   const x=cx+sin(.74*t)*travel+(area-width-2*travel)*((w/h<.95?.5:o.pos/100)-.5);
   const y=bound(h*o.height/100+sin(3*t)*h*.012,width/customSize,h);
   img.style.width=width+'px';img.style.height=(width/customSize)+'px';img.style.opacity=o.opacity/100;
   img.style.left=x+'px';img.style.top=y+'px';
 }
 function repaint(){
   const split=joined();
   ctx.save();
   if(split&&pair==='right')ctx.translate(-w,0);
   FX.paint(ctx,split?2*w:w,h,t,{scene:o.scene,height:o.height,pos:split||w/h<.95?50:o.pos,opacity:o.opacity,scale:o.scale,zone:wide?o.zone:'center',lake:mode==='lake'});
   ctx.restore();
   if(o.scene==='custom'&&fileReady)locate();
   dirty=false;
 }
 function tick(now){
   frameRequest=0;
   if(document.hidden)return;
   const dt=lastDraw<0?0:bound(now-lastDraw,0,85);
   if(!paused&&(!lastDraw||lastDraw<0||dt>=15.3)){
     const sec=dt/1000;
     if(joined()){t=clockPhase();bgT=Date.now()/1000}
     else {t+=sec*o.speed/100;bgT+=sec}
     dirty=true;lastDraw=now;
   }else if(paused)lastDraw=now;
   if(dirty)repaint();
   if(mode==='lake'||mode==='board'){
     if(prevBg<0||(!paused||ripples.length>0)&&now-prevBg>32){weather();prevBg=now}
     clocks(now);
   }
   frameRequest=requestAnimationFrame(tick);
 }
 function resume(){
   lastDraw=-1;dirty=true;
   if(!frameRequest&&!document.hidden)frameRequest=requestAnimationFrame(tick);
 }
 function suspend(){
   if(frameRequest)cancelAnimationFrame(frameRequest);
   frameRequest=0;
   if(mode==='probe')finishProbe(true);
   if(stream)source('lake');
   if(sheet==='capture')pendingId++;
 }
 document.addEventListener('visibilitychange',()=>document.hidden?suspend():resume());
 window.addEventListener('pagehide',()=>{suspend();if(mode==='frame'||mode==='clear')source('lake')});
 window.addEventListener('pageshow',()=>{scheduleResize();resume()});
 window.addEventListener('resize',scheduleResize);
 window.addEventListener('orientationchange',()=>{scheduleResize();setTimeout(scheduleResize,300)});
 if(window.visualViewport)window.visualViewport.addEventListener('resize',scheduleResize);
 if(window.ResizeObserver)new ResizeObserver(scheduleResize).observe(body);
 document.addEventListener('keydown',e=>{
   if(embedded)return;
   if(e.key==='Escape'){
     if(mode==='probe')finishProbe(false);
     else if(sheet)dismiss();
     else if(quiet)collapse(false);
     else if(mode!=='lake')source('lake');
     else if(!$('watch').hidden)$('watchClose').click();
     return;
   }
   if(sheet&&e.key==='Tab'){
     const focusable=Array.from($('panel').querySelectorAll('button:not(:disabled),input,textarea,[tabindex="0"]')).filter(el=>el.getClientRects().length);
     const first=focusable[0],last=focusable[focusable.length-1];
     if(e.shiftKey&&document.activeElement===first){last.focus();e.preventDefault()}
     else if(!e.shiftKey&&document.activeElement===last){first.focus();e.preventDefault()}
     return;
   }
   if(sheet||mode==='probe'||e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
   if(e.code==='Space'&&document.activeElement===body){e.preventDefault();pause()}
   if(e.code==='KeyH')collapse(!quiet);
   if(e.code==='KeyF'&&!$('full').hidden)$('full').click();
   if(/^[1-4]$/.test(e.key))change(builtin[Number(e.key)-1]);
 });
 renderMode(embedded?'embed':'lake');resize();clocks(performance.now());resume();
 if(!embedded){
   if(params.get('view')==='probe')show('probe');
   else if(params.get('view')==='pip')show('pip');
   else if(params.get('view')==='board')source('board');
   else if(params.get('view')==='frame')show('frame');
   else if(params.get('view')==='clear'){source('clear');collapse(true)}
   else if(params.get('quiet')==='1')collapse(true);
 }
})();
