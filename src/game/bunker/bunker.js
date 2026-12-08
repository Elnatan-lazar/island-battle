// The underground bunker: vehicle bays, rails, lift, crew, forklifts, launch/return
/* garage / lift flow */
/* garage: the underground bunker seen from above; each vehicle waits in a corner bay and rides a rail to the central lift */
const GR={orb:{yaw:0,pitch:0,zoom:1},scene:new THREE.Scene(),cam:new THREE.PerspectiveCamera(38,1,.1,400),bays:{},anim:null,hov:null,ray:new THREE.Raycaster(),fork:[]};
const GPOS={tank:[12.5,-5.5],apc:[-12.5,-5.5],jeep:[-12.5,6],heli:[12.5,6]},LIFTY=9,ease=k=>k*k*(3-2*k);
{const gs=GR.scene;gs.background=new THREE.Color('#121110');gs.add(new THREE.HemisphereLight('#fff3dc','#3a3328',.75));const dl=new THREE.DirectionalLight('#fff0d0',.5);dl.position.set(8,20,10);gs.add(dl);
 for(const[x,z]of Object.values(GPOS)){const pl=new THREE.PointLight('#ffd890',.5,22);pl.position.set(x*.8,7,z*.8);gs.add(pl)}
 const g=new THREE.Group();gs.add(g);const con='#4f4c46',dk='#34322e',yl='#e8c020';
 bx(g,48,.4,28,'#46433e',0,-.2,0);
 for(const[x,z]of Object.values(GPOS)){bx(g,8.4,.02,8.4,'#57524a',x,.01,z);for(const[a,b,w,d]of[[0,4.2,8.4,.16],[0,-4.2,8.4,.16],[4.2,0,.16,8.4],[-4.2,0,.16,8.4]])bx(g,w,.03,d,yl,x+a,.02,z+b)}
 bx(g,48,6,.8,con,0,3,-14);bx(g,.8,6,28,dk,-24,3,0);GR.east=bx(g,.8,6,28,dk,24,3,0);bx(g,48,1.2,.5,dk,0,.6,14);
 for(const x of[-16,-8,0,8,16]){bx(g,.9,6,.9,dk,x,3,-13.4);const l=new THREE.Mesh(BG(2.2,.18,.3),new THREE.MeshBasicMaterial({color:'#ffe9a8'}));l.position.set(x+(x?0:3.2),5.4,-13.5);g.add(l)}
 for(const z of[-8,0,8])for(const x of[-23.4,23.4]){const l=new THREE.Mesh(BG(.3,.18,2.2),new THREE.MeshBasicMaterial({color:'#ffe9a8'}));l.position.set(x,5.2,z);g.add(l)}
 for(let i=-23;i<=23;i+=2)bx(g,1,.6,.05,(i/2)%2?yl:'#222',i,.3,-13.58);
 bx(g,10.6,.06,10.6,'#111',0,.01,0);for(let i=-5;i<=5;i++)for(const s of[-1,1]){const c=(i+5)%2?yl:'#1a1a1a';bx(g,.95,.08,.36,c,i*.95,.04,s*5.1);bx(g,.36,.08,.95,c,s*5.1,.04,i*.95)}
 const lift=new THREE.Group();gs.add(lift);bx(lift,9.6,.3,9.6,'#6d6b66',0,.15,0);for(let i=-4;i<=4;i+=1.6)bx(lift,.25,.32,9.2,'#5e5c57',i,.16,0);GR.lift=lift;
 const pis=cy(gs,.6,.6,1,'#8c8a84',0,0,0,12);pis.visible=false;GR.pis=pis;
 for(const t in GPOS){const[x,z]=GPOS[t],L=Math.hypot(x,z),r=new THREE.Group();r.position.set(x,0,z);r.rotation.y=Math.atan2(-x,-z);g.add(r);
  const len=L-5.3;bx(r,2.7,.02,len,'#3b3934',0,.012,len/2);for(let k=.5;k<len;k+=.9)bx(r,2.3,.04,.26,'#5a5246',0,.03,k);for(const s of[-.95,.95]){bx(r,.16,.1,len,'#7d7a72',s,.08,len/2);bx(r,.1,.02,len,'#c4c0b4',s,.135,len/2)}}
 for(const x of[-5.5,0,5.5]){for(const s of[-1,1])for(const zz of[-12.4,-11.2])bx(g,.15,4,.15,'#555',x+s*2.3,2,zz);
  for(const y of[.3,1.6,2.9]){bx(g,4.8,.1,1.4,'#6b6b60',x,y,-11.8);for(let k=-1;k<=1;k++){if(rnd()<.2)continue;const c=rnd()<.5?'#5a6a3a':rnd()<.5?'#7a7a70':'#8a3a2a';bx(g,1.2,.9,1,c,x+k*1.5,y+.5,-11.8);if(c==='#5a6a3a')bx(g,1.22,.15,1.02,yl,x+k*1.5,y+.5,-11.8)}}}
 for(let k=0;k<8;k++){const x=(k<4?-18:18)+(rnd()-.5)*.8,z=-1.5+(k%4)*1.2;cy(g,.45,.45,1.2,k%3?'#8a2a20':'#2f5a8a',x,.6,z,10)}
 g.traverse(o=>{o.castShadow=false})}
function gPose(b,s,y){b.dolly.position.set(b.x*(1-s),y,b.z*(1-s));GR.lift.position.y=y;GR.pis.visible=y>.05;GR.pis.scale.y=Math.max(.01,y);GR.pis.position.y=y/2}
function gBay(t){let b=GR.bays[t];if(b)return b;const[x,z]=GPOS[t],ang=Math.atan2(-x,-z),grp=new THREE.Group();grp.position.set(x,0,z);grp.rotation.y=ang;GR.scene.add(grp);
 const ring=new THREE.Mesh(BG(8,.05,8),new THREE.MeshBasicMaterial({color:'#e8c020',transparent:true,opacity:0}));ring.position.y=.05;grp.add(ring);
 for(const s of[-1,1])bx(grp,.25,5,.25,'#5a5040',s*3.6,2.5,-3);bx(grp,7.5,.3,.3,'#e0a020',0,5,-3);const hook=new THREE.Group();hook.position.set(0,5,-3);grp.add(hook);const ch=bx(hook,.06,1,.06,'#222',0,-.5,0);bx(hook,.3,.22,.3,'#333',0,-1,0).userData.h=1;
 const stack=[];for(let k=0;k<3;k++)stack.push(bx(grp,1,.7,.8,k%2?'#5a6a3a':'#6a6a62',-3.4,.35+k*.72,2));
 const dolly=new THREE.Group();GR.scene.add(dolly);dolly.position.set(x,0,z);dolly.rotation.y=ang;bx(dolly,3,.25,4.6,'#5e5c57',0,.14,0);for(const s of[-.95,.95])for(const zz of[-1.7,1.7])bx(dolly,.3,.2,.3,'#222',s,.05,zz);
 const m=buildVeh(t,'blue',dolly);m.g.position.y=t==='heli'?1.22:.28;setFold(m.P,1);
 const wreck=new THREE.Group();grp.add(wreck);gCharred(t,wreck);
 grp.traverse(o=>{o.castShadow=false});b={t,grp,dolly,ring,veh:m,wreck,el:null,hook,ch,stack,ang,x,z,sup:3,lbl:gLabel(t,x,z)};GR.bays[t]=b;return b}
// a vehicle's label, painted on the floor between its pad and the side wall; it turns with the camera so it always reads upright
const LBL_W=6,LBL_H=6*300/512;
function gLabel(t,x,z){const cv=document.createElement('canvas');cv.width=512;cv.height=300;const tex=new THREE.CanvasTexture(cv);tex.anisotropy=4;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(LBL_W,LBL_H),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,depthTest:false}));m.rotation.x=-Math.PI/2;m.renderOrder=3;m.userData.t=t;
 const g=new THREE.Group();g.position.set(Math.sign(x)*20.4,.07,z);g.add(m);GR.scene.add(g);return{cv,ctx:cv.getContext('2d'),tex,g,m,info:null}}
function gDrawLbl(b){const L=b.lbl,i=L.info;if(!i)return;const x=L.ctx,W=L.cv.width,H=L.cv.height,hov=GR.hov===b.t;x.clearRect(0,0,W,H);
 x.beginPath();x.moveTo(44,10);x.arcTo(W-10,10,W-10,H-10,36);x.arcTo(W-10,H-10,10,H-10,36);x.arcTo(10,H-10,10,10,36);x.arcTo(10,10,W-10,10,36);x.closePath();
 x.fillStyle=i.cls==='rev'?'rgba(150,110,10,.94)':i.cls==='dead'?'rgba(120,30,20,.9)':'rgba(30,38,22,.9)';x.fill();
 x.lineWidth=hov?16:8;x.strokeStyle=hov||i.cls==='rev'?'#ffd34a':'rgba(255,255,255,.45)';x.stroke();
 x.direction=document.documentElement.dir==='ltr'?'ltr':'rtl';x.textAlign='center';x.textBaseline='alphabetic';
 x.fillStyle='#fff';x.font="96px 'Secular One',Rubik,sans-serif";x.fillText(i.name,W/2,110,W-60);
 // the note, on up to two lines
 x.font="600 56px Rubik,sans-serif";const words=i.note.split(' '),lines=[''];for(const w of words){const t=lines[lines.length-1]?lines[lines.length-1]+' '+w:w;if(x.measureText(t).width>W-70&&lines[lines.length-1]&&lines.length<2)lines.push(w);else lines[lines.length-1]=t}
 x.fillStyle=i.cls?'#ffd6c8':'#a8e07a';lines.forEach((l,k)=>x.fillText(l,W/2,(i.key?172:188)+k*58,W-60));
 if(i.key){x.font='40px Rubik,sans-serif';x.fillStyle='rgba(255,255,255,.7)';x.fillText(i.key,W/2,H-30)}
 L.tex.needsUpdate=true}
document.fonts?.ready.then(()=>{for(const t of ORDER)if(GR.bays[t])gDrawLbl(GR.bays[t])});
function gRefresh(){const out=player.state==='gout'||player.state==='gin'?player.type:null;
 for(const t of ORDER){const b=gBay(t),f=fleet[t];b.veh.g.visible=f.alive;b.dolly.visible=f.alive;b.wreck.visible=!f.alive;if(t!==out)gPose(b,0,0)}
 const info=ORDER.map((t,n)=>{const f=fleet[t];return{t,name:VEH[t].name,cls:f.alive?'':reviveOK(t)?'rev':'dead',off:!f.alive&&!reviveOK(t),
  note:f.alive?(f.note||TT('מוכן לקרב')):reviveOK(t)?TT('גע כדי להחיות (ארגז החייאה)'):GAME.regenOn?TT('בתיקון · עוד {0}',mmss(f.rt||RT[t])):revives>0?TT("קודם מחיים את הג'יפ"):crates.some(c=>c.type==='revive')?TT('הושמד – השג ארגז החייאה'):TT('כלי מושבת'),
  key:isTouch?'':TT('מקש {0}',n+1)}});
 for(const i of info){const b=GR.bays[i.t];b.lbl.info=i;gDrawLbl(b)}
 $('gLabels').innerHTML=info.map(i=>`<button class="gb${i.cls==='rev'?' dead rev':i.cls?' dead':''}" data-t="${i.t}" ${i.off?'disabled':''}><b>${i.name}</b><small>${i.note}</small><kbd class="only-desk">${i.key}</kbd></button>`).join('');
 $('gLabels').querySelectorAll('.gb').forEach(el=>{GR.bays[el.dataset.t].el=el;el.onclick=()=>chooseVeh(el.dataset.t);el.onpointerenter=()=>gHover(el.dataset.t)});gHover(null)}
function gHover(t){const was=GR.hov;GR.hov=t;for(const k of ORDER){const b=GR.bays[k];if(!b)continue;b.ring.material.opacity=k===t?.5:0;b.el&&b.el.classList.toggle('hov',k===t);if(k===t||k===was)gDrawLbl(b)}
 $('gInfo').textContent=t?VEH[t].name+': '+VEH[t].role:(isTouch?TT('גע בכלי כדי לצאת לקרב'):TT('לחץ על כלי (או מקשים 1-4) כדי לצאת לקרב'))}
function gPick(e){const r=canvas.getBoundingClientRect(),v=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);GR.ray.setFromCamera(v,GR.cam);
 const hit=GR.ray.intersectObjects(ORDER.map(t=>GR.bays[t]&&GR.bays[t].lbl.m).filter(Boolean));if(hit.length)return hit[0].object.userData.t;
 for(const t of ORDER){const[x,z]=GPOS[t];if(GR.ray.ray.intersectsBox(new THREE.Box3(new V3(x-4.2,0,z-4.2),new V3(x+4.2,4,z+4.2))))return t}return null}
/* bunker crew: mechanics repair and re-arm; frantic crews around charred wrecks; forklifts haul ammo and parts */
const GP=[];function initGP(){if(GP.length)return;const gm=new THREE.BoxGeometry(1,1,1);for(let i=0;i<110;i++){const m=new THREE.Mesh(gm,PM.spark);m.visible=false;GR.scene.add(m);GP.push({m,v:new V3(),life:0,max:1,s:1,gr:0,grow:0})}}
let gpN=0;function gEmit(mat,x,y,z,v,life,s,gr=0,grow=0){const p=GP[gpN];gpN=(gpN+1)%GP.length;p.m.material=mat;p.m.position.set(x,y,z);p.v.copy(v);p.life=p.max=life;p.s=s;p.gr=gr;p.grow=grow;p.m.visible=true;p.m.scale.setScalar(s)}
function gParts(dt){for(const p of GP){if(!p.m.visible)continue;p.life-=dt;if(p.life<=0){p.m.visible=false;continue}p.v.y-=p.gr*dt;p.m.position.addScaledVector(p.v,dt);if(p.m.position.y<.05&&p.gr){p.m.position.y=.05;p.v.multiplyScalar(.4)}
 const k=p.life/p.max;p.m.scale.setScalar(Math.max(.001,p.grow?p.s*(1+(1-k)*p.grow*2):p.s*k))}}
const SPOTS=[[-2.4,-1.3],[2.4,-1.3],[-2.4,1.2],[2.4,1.2],[-1.3,-3.1],[1.3,-3.1],[0,3.3],[-2.8,2.6]];
function mechanic(){const g=new THREE.Group(),L=[],A=[];
 for(const a of[-.12,.12]){const lp=new THREE.Group();lp.position.set(a,.55,0);g.add(lp);const l=new THREE.Mesh(BG(.16,.55,.18),M('#2f3a4a'));l.position.y=-.27;lp.add(l);L.push(lp)}
 bx(g,.46,.55,.28,'#e07a22',0,.82,0);bx(g,.26,.26,.26,'#e0b48a',0,1.24,0);bx(g,.32,.12,.32,'#f2c418',0,1.42,0);
 for(const a of[-.3,.3]){const ap=new THREE.Group();ap.position.set(a,1.04,0);g.add(ap);const m=new THREE.Mesh(BG(.12,.48,.14),M('#e07a22'));m.position.y=-.22;ap.add(m);A.push(ap)}
 bx(A[1],.06,.06,.34,'#888',0,-.46,.14);const box=bx(g,.42,.28,.3,'#6b7a40',0,.95,.32);box.visible=false;
 g.traverse(o=>o.castShadow=false);g.scale.setScalar(1.2);return{g,L,A,box}}
function gCrew(b){if(b.crew)return;b.crew=[];for(let k=0;k<4;k++){const m=mechanic(),sp=SPOTS[(k*2+1)%SPOTS.length];m.g.position.set(sp[0],0,sp[1]);b.grp.add(m.g);
  b.crew.push(Object.assign(m,{x:sp[0],z:sp[1],tx:sp[0],tz:sp[1],work:rnd()*2,walk:0,h:0}))}}
function gCharred(t,plat){const m=buildVeh(t,'blue',plat),pal=[M('#1d1a17'),M('#2b2520'),M('#3b2f25'),M('#4a3a2c')];
 m.g.traverse(o=>{if(o.isMesh){o.material=pal[(rnd()*pal.length)|0];if(rnd()<.14&&o.parent!==m.g)o.visible=false}});
 m.g.rotation.order='YXZ';m.g.rotation.set(t==='heli'?.18:.06,(rnd()-.5)*.4,t==='heli'?.32:.12);m.g.position.set(0,t==='heli'?.95:.25,0);if(m.P.tail)m.P.tail.rotation.y=-.7;if(m.P.blades)m.P.blades.forEach((b,i)=>{b.rotation.z=i%2?-.5:.9;b.scale.x=.4+rnd()*.5});
 for(let i=0;i<7;i++){const p=bx(plat,.3+rnd()*.5,.12,.3+rnd()*.5,'#2a2420',(rnd()-.5)*5,.06,(rnd()-.5)*5.5);p.rotation.y=rnd()*3}return m}
const _gv=new V3();
function updateCrew(dt){initGP();gParts(dt);
 for(const t of ORDER){const b=GR.bays[t];if(!b)continue;gCrew(b);const dead=!fleet[t]?.alive;
  b.ch.scale.y=dead?2.6+Math.sin(time*2)*.3:1;b.ch.position.y=-b.ch.scale.y/2;b.hook.children[1].position.y=-b.ch.scale.y;
  b.stack.forEach((s,i)=>s.visible=i<b.sup);
  b.crew.forEach((m,k)=>{const sp=dead?4.4:1.7;m.work-=dt;const dx=m.tx-m.x,dz=m.tz-m.z,d=Math.hypot(dx,dz);
   if(d>.08){m.x+=dx/d*Math.min(d,sp*dt);m.z+=dz/d*Math.min(d,sp*dt);m.h=Math.atan2(dx,dz);m.walk+=dt*(dead?16:9);const s=Math.sin(m.walk)*.7;m.L[0].rotation.x=s;m.L[1].rotation.x=-s;
    m.A[0].rotation.x=dead?-2.4+Math.sin(m.walk*1.3)*.8:-s*.6;m.A[1].rotation.x=dead?-2.2-Math.sin(m.walk)*.8:s*.6;m.box.visible=!dead&&k%2===0&&b.sup>0;if(m.box.visible){m.A[0].rotation.x=m.A[1].rotation.x=-1.2}}
   else{m.L[0].rotation.x=m.L[1].rotation.x=0;m.h=Math.atan2(-m.x,-m.z);m.box.visible=false;
    const hit=Math.sin(time*(dead?22:9)+k);m.A[1].rotation.x=-1.2+hit*.7;m.A[0].rotation.x=dead?-1.6+Math.sin(time*17+k)*.9:-.4;
    if(hit>.9&&rnd()<(dead?.9:.35)){_gv.set(m.x+Math.sin(m.h)*.6,1,m.z+Math.cos(m.h)*.6);b.grp.localToWorld(_gv);for(let i=0;i<(dead?6:3);i++)gEmit(PM.spark,_gv.x,_gv.y,_gv.z,new V3((rnd()-.5)*3,1+rnd()*2.5,(rnd()-.5)*3),.35,.08,9)}
    if(m.work<=0){m.work=dead?.5+rnd()*.9:2+rnd()*3;const s=SPOTS[(rnd()*SPOTS.length)|0];m.tx=s[0]+(rnd()-.5)*.4;m.tz=s[1]+(rnd()-.5)*.3}}
   if(dead&&rnd()<dt*1.5){m.g.position.y=.3}else m.g.position.y=Math.max(0,m.g.position.y-dt*1.5);
   m.g.position.x=m.x;m.g.position.z=m.z;m.g.rotation.y=m.h});
  if(dead){if(rnd()<dt*9){_gv.set((rnd()-.5)*2,1.2,(rnd()-.5)*2);b.grp.localToWorld(_gv);gEmit(PM.smoke,_gv.x,_gv.y,_gv.z,new V3((rnd()-.5)*.4,1.4,(rnd()-.5)*.4),2.4,.5,0,1.3)}
   if(rnd()<dt*14){_gv.set((rnd()-.5)*2.2,.6+rnd()*.6,(rnd()-.5)*2);b.grp.localToWorld(_gv);gEmit(rnd()<.5?PM.fire:PM.hot,_gv.x,_gv.y,_gv.z,new V3(0,1.2,0),.4,.35)}}}}
function forklift(){const g=new THREE.Group(),yl='#e8b020';bx(g,1.2,.55,1.7,yl,0,.5,-.1);bx(g,1.2,.6,.5,'#3a3a36',0,.55,-.95);
 for(const[a,b]of[[.5,-.7],[-.5,-.7],[.5,.55],[-.5,.55]])bx(g,.1,1.3,.1,'#333',a,1.4,b);bx(g,1.25,.08,1.45,'#333',0,2.05,-.08);
 bx(g,.26,.26,.26,'#e0b48a',0,1.25,-.25);bx(g,.32,.12,.32,'#f2c418',0,1.43,-.25);bx(g,.46,.4,.28,'#2f5a8a',0,.95,-.25);
 for(const[a,b]of[[.55,.55],[-.55,.55],[.55,-.6],[-.55,-.6]]){const w=cy(g,.25,.25,.2,'#1d1d1d',a,.25,b,10);w.rotation.z=Math.PI/2}
 for(const s of[-.35,.35])bx(g,.1,2.3,.1,'#444',s,1.15,.82);
 const car=new THREE.Group();car.position.set(0,.15,.92);g.add(car);for(const s of[-.3,.3])bx(car,.12,.05,1.1,'#555',s,0,.55);bx(car,.9,.5,.06,'#444',0,.25,0);
 const crate=bx(car,1,.7,.9,'#5a6a3a',0,.42,.55);bx(crate,1.02,.15,.92,'#e8c020',0,0,0);crate.visible=false;
 g.traverse(o=>o.castShadow=false);GR.scene.add(g);return{g,car,crate,x:0,z:-9,h:Math.PI,st:'toShelf',t:0,tx:0,tz:-9.4,tgt:null}}
function updateForks(dt){if(!GR.fork.length){GR.fork.push(forklift(),forklift());Object.assign(GR.fork[1],{x:5.5,z:-2,tx:5.5})}
 for(const f of GR.fork){const dx=f.tx-f.x,dz=f.tz-f.z,d=Math.hypot(dx,dz);
  if(f.st==='load'||f.st==='unload'){f.t+=dt;const k=Math.min(1,f.t/1.5);f.car.position.y=.15+Math.sin(k*Math.PI)*(f.st==='load'?1.1:.5);
   if(f.t>1.5){f.t=0;if(f.st==='load'){f.crate.visible=true;const dead=ORDER.filter(t=>!fleet[t]?.alive);f.tgt=dead.length&&rnd()<.6?dead[(rnd()*dead.length)|0]:ORDER[(rnd()*4)|0];
     const b=gBay(f.tgt);_gv.set(-2.6,0,3.9);b.grp.localToWorld(_gv);f.tx=_gv.x;f.tz=_gv.z;f.st='toBay';f.crate.material=M(dead.includes(f.tgt)?'#7a7a70':'#5a6a3a')}
    else{f.crate.visible=false;const b=GR.bays[f.tgt];if(b)b.sup=Math.min(3,b.sup+1);f.st='toShelf';f.tx=[-5.5,0,5.5][(rnd()*3)|0];f.tz=-9.4}}}
  else if(d<.15){f.st=f.st==='toShelf'?'load':'unload';f.t=0}
  else{const want=Math.atan2(dx,dz),df=wrap(want-f.h);f.h+=clamp(df,-2.6*dt,2.6*dt);const sp=Math.abs(df)<.5?3.4:.9,st=Math.min(d,sp*dt);f.x+=dx/d*st;f.z+=dz/d*st;
   f.g.position.y=0;if(f.st==='toShelf'&&d<2)f.h+=clamp(wrap(Math.PI-f.h),-2*dt,2*dt)}
  f.g.position.set(f.x,0,f.z);f.g.rotation.y=f.h}
 for(const t of ORDER){const b=GR.bays[t];if(b&&b.sup>0&&rnd()<dt*.12)b.sup--}}
function updateGarage(dt){updateCrew(dt);updateForks(dt);const asp=innerWidth/innerHeight,c=GR.cam,tn=Math.tan(THREE.MathUtils.degToRad(c.fov/2));const d=Math.max(15.5/tn,23/(tn*asp));let zoom=0;
 if(player.state==='gout'||player.state==='gin'){const a=GR.anim,b=gBay(a.type);a.t+=dt;let s,y;
  if(player.state==='gout'){const k1=ease(clamp(a.t/1.6,0,1)),k2=ease(clamp((a.t-1.6)/1.4,0,1));s=k1;y=k2*LIFTY;zoom=k2;gPose(b,s,y);if(a.t>=3){launchVeh(a.type);return}}
  else{const k1=ease(clamp(a.t/1.2,0,1)),k2=ease(clamp((a.t-1.2)/1.6,0,1));y=(1-k1)*LIFTY;s=1-k2;zoom=1-k1;gPose(b,s,y);if(a.t>=2.8){player.state='garage';$('gLabels').style.display='block';gRefresh()}}}
 const port=asp<.9;GR.east.scale.y=port?.15:1;GR.east.position.y=port?.45:3;$('garage').classList.toggle('port',port);
 // the player turns the bunker (GR.orb: drag, wheel, pinch); the base angle is the old fixed view
 const O=GR.orb,dist=(port?Math.max(19.5/tn,15/(tn*asp))*.98:d)*(1-zoom*.22)*O.zoom,tx=port?1.5:0,tz=port?0:1;
 const yaw=(port?Math.PI/2:0)+O.yaw+Math.sin(time*.15)*.03,pitch=clamp((port?1.044:.999)+O.pitch,.42,1.5);
 c.position.set(tx+Math.sin(yaw)*Math.cos(pitch)*dist,Math.sin(pitch)*dist,tz+Math.cos(yaw)*Math.cos(pitch)*dist);c.aspect=asp;c.lookAt(tx,zoom*3,tz);
 for(const t of ORDER){const b=GR.bays[t];if(!b)continue;b.lbl.g.rotation.y=yaw;b.lbl.g.scale.setScalar(port?1.3:1);b.lbl.g.visible=player.state==='garage'}c.updateProjectionMatrix();
 if(player.state==='garage')gPlaceLabels(c)}
function openGarage(back){player.state='garage';if(player.g){world.remove(player.g);player.g=null}player.x=LIFT.x;player.z=LIFT.z;player.y=G;player.shield=0;player.deploy=null;buildCockpit();
 $('garage').style.display='block';$('gLabels').style.display='block';
 if(back&&fleet[back].alive){player.type=back;player.state='gin';GR.anim={type:back,t:0};$('gLabels').style.display='none'}
 if(!ORDER.some(t=>fleet[t].alive)&&revives>0){revives--;fleet.jeep.alive=true;fleet.jeep.note=TT('הוחזר לחיים!');toast(TT("כל הכלים הושמדו – ארגז ההחייאה החזיר את הג'יפ"))}
 gRefresh();if(player.state==='gin')$('gLabels').style.display='none'}
// endless respawn: a destroyed vehicle is rebuilt after RT[type] seconds
const mmss=s=>Math.floor(s/60)+':'+String(Math.ceil(s)%60).padStart(2,'0');let regenLbl=0;
function updateRegen(dt){if(!GAME.regenOn)return;let ch=false;
 for(const t of ORDER){const f=fleet[t];if(f.alive){f.rt=0;continue}if(!f.rt)f.rt=RT[t];f.rt-=dt;if(f.rt<=0){f.alive=true;f.rt=0;f.note=TT('תוקן – מוכן לקרב');ch=true;toast(VEH[t].name+TT(' תוקן וזמין בבונקר'))}}
 regenLbl-=dt;if(player.state==='garage'&&(ch||regenLbl<=0)){regenLbl=1;if(ch)gRefresh();else for(const t of ORDER){const b=GR.bays[t];if(b&&b.el&&!fleet[t].alive){const sm=b.el.querySelector('small');if(sm)sm.textContent=TT('בתיקון · עוד ')+mmss(fleet[t].rt)}}}}
const reviveOK=t=>!fleet[t].alive&&revives>0&&(t==='jeep'||fleet.jeep.alive);
function reviveVeh(t){revives--;fleet[t].alive=true;fleet[t].note=TT('הוחזר לחיים!');toast(VEH[t].name+TT(' הוחזר לחיים!'));sfx.pick();gRefresh()}
function chooseVeh(type){if(player.state!=='garage')return;if(reviveOK(type))reviveVeh(type);if(!fleet[type].alive)return;for(const t of ORDER)fleet[t].note='';player.type=type;player.state='gout';GR.anim={type,t:0};$('gLabels').style.display='none';gHover(type);sfx.lift()}
function launchVeh(type){$('garage').style.display='none';gPose(gBay(type),0,0);
 const S=VEH[type],m=buildVeh(type),L=S.air?liftH:liftG;
 Object.assign(player,{type,g:m.g,P:m.P,x:L.x,z:L.z,h:Math.PI/2,tYaw:Math.PI/2,v:0,hp:S.hp,cool:0,scool:0,fcool:0,mcool:0,turbo:0,tcool:0,deploy:null,ammo:S.sn,squads:S.sq||0,flares:S.air?8:0,wpn:'shell',rcool:0,aimYaw:Math.PI/2,aimIdle:9,wet:0,sinkT:0,crip:false,rhp:0,state:'rising',t:0,lift:L,fold:1,rs:0});
 setFold(m.P,1);L.pad.position.y=G-5;player.y=L.pad.position.y+(S.air?HOFF:0);m.g.visible=camMode!==2;camSnap=true;placePlayer(0,0);buildCockpit();sfx.lift();dockArm=false;dockT=0;toast(TT('יוצא מהבונקר: ')+S.name)}
function canDock(){if(!active())return false;const S=VEH[player.type],L=S.air?liftH:liftG;return Math.hypot(player.x-L.x,player.z-L.z)<(S.air?3.5:2.2)&&Math.abs(player.v)<4}
function dock(){if(!canDock()||player.deploy)return;const S=VEH[player.type];player.state='docking';player.t=0;player.lift=S.air?liftH:liftG;player.v=0;player.sx=player.x;player.sz=player.z;player.sy=player.y;sfx.lift()}
function updateLift(dt){const L=player.lift;player.t+=dt;const S=VEH[player.type],off=S.air?HOFF:0;
 if(player.state==='docking'){const d=S.air?1.8:.7,k=Math.min(1,player.t/d),e=k*k*(3-2*k);player.x=player.sx+(L.x-player.sx)*e;player.z=player.sz+(L.z-player.sz)*e;
  player.y=S.air?player.sy+(G+off-player.sy)*e:G;if(player.P.rotor)player.P.rotor.userData.slow=k;if(k>=1){player.state='sinking';player.t=0}}
 else if(player.state==='sinking'){const k=Math.min(1,player.t/1.6);L.pad.position.y=G-k*5;player.y=L.pad.position.y+off;
  if(k>=1){L.pad.position.y=G;const wasHurt=player.hp<S.hp;fleet[player.type].note=wasHurt?TT('תוקן וחומש'):TT('חומש');if(wasHurt)toast(S.name+TT(' תוקן'));if(carrying){carrying=false}openGarage(player.type)}}
 else if(player.state==='rising'){const k=Math.min(1,player.t/1.6);L.pad.position.y=G-5+k*5;player.y=L.pad.position.y+off;if(k>=1){L.pad.position.y=G;player.state='active';player.y=G+off}}
 placePlayer(0,dt)}
// Each vehicle's (invisible) button covers its floor label on the screen
const _lv=new V3();
function gPlaceLabels(c){for(const t of ORDER){const b=GR.bays[t];if(!b||!b.el)continue;b.lbl.g.updateMatrixWorld();let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
 for(const[dx,dy]of[[-1,-1],[1,-1],[-1,1],[1,1]]){_lv.set(dx*LBL_W/2,dy*LBL_H/2,0);b.lbl.m.localToWorld(_lv).project(c);const px=(_lv.x+1)/2*innerWidth,py=(1-_lv.y)/2*innerHeight;x0=Math.min(x0,px);x1=Math.max(x1,px);y0=Math.min(y0,py);y1=Math.max(y1,py)}
 const s=b.el.style;s.left=x0+'px';s.top=y0+'px';s.width=(x1-x0)+'px';s.height=(y1-y0)+'px'}}
