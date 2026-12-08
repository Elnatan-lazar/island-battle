// Keyboard, mouse, touch joysticks, camera controls
/* ================= INPUT ================= */
const keys={};let mdown=false,tfire=false,tsec=false;const joy={id:null,x:0,y:0,ox:0,oy:0};
addEventListener('keydown',e=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.repeat)return;keys[e.code]=true;
 const c=e.code;if(c==='Equal'||c==='NumpadAdd'){camZoom(1/1.15);return}if(c==='Minus'||c==='NumpadSubtract'){camZoom(1.15);return}if(c==='Escape'||c==='KeyP'){if(paused)closeSettings();else if(started)openSettings();return}
 if(!started||paused)return;
 if(player.state==='garage'&&/^Digit[1-4]$/.test(c)){chooseVeh(ORDER[+c.slice(5)-1]);return}
 if(c==='KeyC')cycleCam();if(c==='KeyF')dropFlares();if(c==='KeyG')special();if(c==='KeyT')secondary();if(c==='KeyV')heliRockets();if(c==='KeyE')dock();if(c==='KeyL')toggleLock();if(c==='KeyO')resetCam()});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;mdown=tfire=tsec=false});
addEventListener('contextmenu',e=>e.preventDefault());
const camCfg=[{yaw:0,pitch:1.05,dist:30},{yaw:0,pitch:.42,dist:11},{yaw:0,pitch:0,dist:0}],camDef=JSON.parse(JSON.stringify(camCfg));
const PL=[[.45,1.5],[.05,1.25],[-.7,.55]],DL=[[14,80],[5,30],[0,0]],ZL=[[30,45,62],[11,17,25]];
let camLocked=false;const drags=new Map();let pinch=0;
function camTurn(dyaw,dpitch){if(camLocked)return;const c=camCfg[camMode];c.yaw=wrap(c.yaw+dyaw);c.pitch=clamp(c.pitch+dpitch,...PL[camMode])}
function camZoom(f){if(camMode===2)return;const c=camCfg[camMode];c.dist=clamp(c.dist*f,...DL[camMode]);zoomLbl()}
function zoomLbl(){const z=camMode===2?1:camCfg[camMode].dist/camDef[camMode].dist;$('bZoom').innerHTML='🔍<small>'+(camMode===2?'—':'x'+z.toFixed(1).replace('.0',''))+'</small>'}
function zoomStep(){if(camMode===2){toast(TT('זום זמין במבט מלמעלה ומאחור'));return}const L=ZL[camMode],c=camCfg[camMode],i=L.findIndex(v=>v>c.dist+.5);c.dist=i<0?L[0]:L[i];zoomLbl();toast(c.dist>L[0]?TT('זום החוצה – רואים רחוק יותר'):TT('זום רגיל'))}
// in the bunker: drag turns it, pinch or wheel zooms, a tap without a drag picks a vehicle
let gTap=null;
canvas.addEventListener('pointerdown',e=>{if(player.state==='garage'&&!paused){canvas.setPointerCapture(e.pointerId);drags.set(e.pointerId,{x:e.clientX,y:e.clientY});gTap=drags.size===1?{x:e.clientX,y:e.clientY}:null;if(drags.size===2){const[a,b]=[...drags.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y)}return}if(e.pointerType==='mouse'&&e.button===0){mdown=true;return}if(e.pointerType==='mouse'&&e.button===2)rclick={x:e.clientX,y:e.clientY,t:performance.now()};canvas.setPointerCapture(e.pointerId);drags.set(e.pointerId,{x:e.clientX,y:e.clientY});if(drags.size===2){const[a,b]=[...drags.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y)}});
canvas.addEventListener('pointermove',e=>{if(player.state==='garage'&&e.pointerType==='mouse'){const t=gPick(e);if(t!==GR.hov)gHover(t)}const d=drags.get(e.pointerId);if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;d.x=e.clientX;d.y=e.clientY;
 if(player.state==='garage'){const O=GR.orb;if(gTap&&Math.hypot(e.clientX-gTap.x,e.clientY-gTap.y)>8)gTap=null;if(drags.size===1&&!gTap){O.yaw-=dx*.006;O.pitch=clamp(O.pitch+dy*.004,-.58,.5)}else if(drags.size===2){gTap=null;const[a,b]=[...drags.values()],n=Math.hypot(a.x-b.x,a.y-b.y);if(pinch>0&&n>0)O.zoom=clamp(O.zoom*pinch/n,.5,1.15);pinch=n}return}
 if(drags.size===1)camTurn(-dx*.007,(camMode===2?-1:1)*dy*.005);else if(drags.size===2){const[a,b]=[...drags.values()],n=Math.hypot(a.x-b.x,a.y-b.y);if(pinch>0&&n>0)camZoom(pinch/n);pinch=n}});
// a short right click (no drag) fires the second weapon; a right drag still turns the camera
let rclick=null;
const endDrag=e=>{if(gTap&&e.type==='pointerup'&&player.state==='garage'&&!paused){const t=gPick(e);if(t)chooseVeh(t)}gTap=null;drags.delete(e.pointerId);pinch=0;if(e.pointerType==='mouse'&&e.button===2&&rclick){if(Math.hypot(e.clientX-rclick.x,e.clientY-rclick.y)<8&&performance.now()-rclick.t<450&&started&&!paused)mouseAlt();rclick=null}};canvas.addEventListener('pointerup',endDrag);canvas.addEventListener('pointercancel',endDrag);
addEventListener('mouseup',e=>{if(e.button===0)mdown=false});
canvas.addEventListener('wheel',e=>{e.preventDefault();if(player.state==='garage'){GR.orb.zoom=clamp(GR.orb.zoom*(e.deltaY>0?1.1:1/1.1),.5,1.15);return}camZoom(e.deltaY>0?1.1:1/1.1)},{passive:false});
function toggleLock(){camLocked=!camLocked;$('bLock').textContent=camLocked?'🔒':'🔓';$('bLock').classList.toggle('on',camLocked);toast(camLocked?TT('הזווית ננעלה במצב הנוכחי'):TT('הזווית שוחררה'))}
function resetCam(){if(player.state==='garage'){Object.assign(GR.orb,{yaw:0,pitch:0,zoom:1});toast(TT('הזווית אופסה'));return}Object.assign(camCfg[camMode],camDef[camMode]);zoomLbl();toast(TT('הזווית אופסה'))}
const jz=$('jz'),jb=$('jbase'),jk=$('jknob');
jz.addEventListener('pointerdown',e=>{joy.id=e.pointerId;jz.setPointerCapture(e.pointerId);const r=jz.getBoundingClientRect();joy.ox=clamp(e.clientX,r.left+60,Math.max(r.left+60,r.right-60));joy.oy=clamp(e.clientY,r.top+60,Math.max(r.top+60,r.bottom-60));
 jb.style.left=(joy.ox-60)+'px';jb.style.bottom=(innerHeight-joy.oy-60)+'px';jz.classList.add('hint');moveJoy(e)});
jz.addEventListener('pointermove',e=>{if(e.pointerId===joy.id)moveJoy(e)});
const endJoy=e=>{if(e.pointerId!==joy.id)return;joy.id=null;jz.classList.remove('hint');joy.x=joy.y=0;jk.style.transform='';jb.style.left='calc(28px + var(--sl))';jb.style.bottom='calc(28px + var(--sb))'};
jz.addEventListener('pointerup',endJoy);jz.addEventListener('pointercancel',endJoy);
function moveJoy(e){let dx=e.clientX-joy.ox,dy=e.clientY-joy.oy;const l=Math.hypot(dx,dy),R=50;if(l>R){dx*=R/l;dy*=R/l}joy.x=dx/R;joy.y=dy/R;jk.style.transform=`translate(${dx}px,${dy}px)`}
const ab=$('abase'),ak=$('aknob');
function moveAim(e){const r=ab.getBoundingClientRect();let dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);const l=Math.hypot(dx,dy),R_=50;if(l>R_){dx*=R_/l;dy*=R_/l}aim.x=dx/R_;aim.y=dy/R_;aim.m=Math.min(1,l/R_);ak.style.transform=`translate(${dx}px,${dy}px)`}
ab.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();aim.id=e.pointerId;ab.setPointerCapture(e.pointerId);tfire=true;ab.classList.add('on');moveAim(e)});
ab.addEventListener('pointermove',e=>{if(e.pointerId===aim.id)moveAim(e)});
const endAim=e=>{if(e.pointerId!==aim.id)return;aim.id=null;aim.x=aim.y=aim.m=0;tfire=false;ak.style.transform='';ab.classList.remove('on')};
ab.addEventListener('pointerup',endAim);ab.addEventListener('pointercancel',endAim);
canvas.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=canvas.getBoundingClientRect();mouse.x=(e.clientX-r.left)/r.width*2-1;mouse.y=-(e.clientY-r.top)/r.height*2+1;mouse.has=true});
// pointerdown (not click): a click is never fired while another finger holds the joystick
const tap=(id,fn)=>$(id).addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(started&&!paused)fn()});
tap('bSpec',special);tap('bFlare',dropFlares);tap('bRkt',heliRockets);tap('bDock',dock);tap('bSec',()=>{tsec=true;$('bSec').classList.add('on');secondary()});
for(const ev of['pointerup','pointercancel','pointerleave'])$('bSec').addEventListener(ev,()=>{tsec=false;$('bSec').classList.remove('on')});
$('bCam').addEventListener('click',()=>cycleCam());if(isTouch)$('vpanel').classList.add('min');$('vpanel').addEventListener('click',()=>$('vpanel').classList.toggle('min'));$('bLock').addEventListener('click',toggleLock);$('bZoom').addEventListener('click',zoomStep);$('bReset').addEventListener('click',resetCam);
let camMode=0;const CAMS=[TT('מלמעלה'),TT('גוף שלישי'),TT('גוף ראשון')],CAMS_S=[TT('מעל'),TT('גב'),TT('ראשון')];
function cycleCam(){camMode=(camMode+1)%3;tutEv('cam');$('bCam').innerHTML='🎥<small>'+CAMS_S[camMode]+'</small>';toast(TT('מצלמה: ')+CAMS[camMode]);if(player.g&&player.state!=='dead')player.g.visible=camMode!==2;camera.fov=[50,62,72][camMode];camera.updateProjectionMatrix();camSnap=true;zoomLbl();
 if(camMode===2)Object.assign(camCfg[2],camDef[2]);buildCockpit()}

