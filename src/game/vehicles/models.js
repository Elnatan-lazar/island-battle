// Vehicle stats and 3D models (player and enemy), first-person cockpits
/* ================= VEHICLES ================= */
const VEH={
 tank:{name:TT('טנק'),hp:220,speed:7,turn:1.6,acc:8,r:1.6,fire:1.7,eye:2.15,role:TT('שריון כבד. תותח במסלול קשתי (טווח 18) ומקלע – מחליפים ב-T. מיוחד: מסך עשן'),spec:TT('עשן'),sn:3,sec:TT('מקלע')},
 apc:{name:TT('נגמ"ש'),hp:150,speed:10.5,turn:2,acc:12,r:1.6,fire:.11,eye:1.9,role:TT('מקלע מסתובב, דורס חיילים. מיוחד: רחפן מתאבד. T: פורק חוליית קומנדו'),spec:TT('רחפן'),sn:3,sec:TT('חוליה'),sq:2},
 jeep:{name:TT("ג'יפ"),hp:80,speed:15,turn:2.6,acc:18,r:1.1,fire:.18,eye:1.75,role:TT('מהיר ושברירי. היחיד שלוקח את הדגל. מיוחד: רימונים. T: טורבו'),spec:TT('רימון'),sn:6,sec:TT('טורבו')},
 heli:{name:TT('מסוק'),hp:110,speed:13,turn:2.2,acc:10,r:1.4,fire:.09,eye:1.0,air:true,role:TT('עף מעל חומות. מקלע מסתובב, רקטות קדימה (V). מיוחד: טיל מונחה. T: חוליה. F: נורים'),spec:TT('טיל מונחה'),sn:4,sec:TT('חוליה'),sq:2}};
const ORDER=['tank','apc','jeep','heli'];let revives=0,dockT=0,dockArm=false;
function wheel(p,x,y,z,r=.38){const w=cy(p,r,r,.32,'#262626',x,y,z,10);w.rotation.z=Math.PI/2;return w}
function buildVeh(type,team='blue',parent=world){const g=new THREE.Group(),P={};g.rotation.order='YXZ';const B=TEAM[team],E=team==='red';
 if(type==='tank'){const hc=E?'#7d6a4a':'#8d896c',dk=E?'#5d4e36':'#6b6853',tr='#2b2c27';
  // Merkava 4: long low hull with the engine up front, wedge turret set far back, big bustle with a chain curtain
  P.trk=[bx(g,.52,.62,4.5,tr,1.13,.33,-.02),bx(g,.52,.62,4.5,tr,-1.13,.33,-.02)];
  for(const s of[1,-1]){for(let k=0;k<6;k++){const w=cy(g,.27,.27,.2,'#3b3d36',s*1.13,.3,-1.75+k*.7,10);w.rotation.z=Math.PI/2}const sp=cy(g,.2,.2,.2,'#3b3d36',s*1.13,.48,2.05,8);sp.rotation.z=Math.PI/2}
  prism(g,[[-1.02,-2.15],[1.02,-2.15],[1.02,1.75],[-1.02,1.75]],[[-1.02,-2.3],[1.02,-2.3],[1.02,2.4],[-1.02,2.4]],.3,.76,dk);
  prism(g,[[-1.42,-2.3],[1.42,-2.3],[1.42,2.4],[-1.42,2.4]],[[-1.36,-2.22],[1.36,-2.22],[1.36,.85],[-1.36,.85]],.76,1.12,hc);
  for(const s of[1,-1]){bx(g,.08,.52,4.55,hc,s*1.47,.62,.02);for(let k=-2;k<=2;k++)bx(g,.09,.5,.04,dk,s*1.49,.62,k*.9);bx(g,.1,.06,4.55,dk,s*1.47,.9,.02)}
  bx(g,2.6,.42,.12,dk,0,.82,-2.3);bx(g,.8,.5,.06,'#555244',0,.78,-2.37);for(const s of[1,-1])bx(g,.7,.3,.4,'#4e4a3c',s*.95,1.25,-2.0);
  for(let k=0;k<5;k++)bx(g,.9,.03,.1,'#3a382f',.55,1.0+(k*.07),1.95-k*.28);bx(g,.42,.08,.42,'#56533f',-.6,1.0,1.55);
  for(const s of[1,-1])bx(g,.22,.12,.06,'#d8d4b8',s*1.05,.82,2.38);
  const t=new THREE.Group();t.position.set(0,1.12,-.45);g.add(t);
  prism(t,[[-.34,1.98],[.34,1.98],[.98,.5],[1.0,-1.45],[-1.0,-1.45],[-.98,.5]],[[-.2,1.15],[.2,1.15],[.82,.25],[.86,-1.4],[-.86,-1.4],[-.82,.25]],0,.52,hc);
  bx(t,1.8,.44,.78,dk,0,.24,-1.82);for(const s of[1,-1])bx(t,.06,.32,.75,'#4a473a',s*.92,.48,-1.8);bx(t,1.84,.04,.8,'#4a473a',0,.48,-1.8);
  for(let i=-7;i<=7;i++){bx(t,.03,.38,.03,'#2a2a26',i*.12,-.17,-2.2);bx(t,.08,.08,.08,'#2a2a26',i*.12,-.38,-2.2)}
  bx(t,1.0,.025,.7,B,0,.53,-.75);for(const s of[1,-1])bx(t,.05,.2,.5,B,s*.95,.26,-1.0);
  for(const s of[1,-1]){bx(t,.14,.3,.42,'#47463c',s*.98,.25,-.25);bx(t,.2,.16,.2,'#3d3c34',s*.72,.6,-1.1)}
  cy(t,.25,.28,.22,dk,.42,.62,-.55,10);cy(t,.2,.22,.08,'#45433a',-.42,.56,-.35,10);bx(t,.05,.06,.7,'#222',.42,.8,-.3);
  for(const s of[1,-1])for(let k=0;k<3;k++){const d=cy(t,.05,.05,.24,'#3a3a32',s*(.75+k*.06),.4,.15-k*.12,6);d.rotation.x=-1}
  bx(t,.42,.34,.32,dk,0,.24,2.02);
  const b1=cy(t,.105,.12,1.3,'#6e6b55',0,.24,2.8,10);b1.rotation.x=Math.PI/2;const fe=cy(t,.15,.15,.42,'#6e6b55',0,.24,3.15,10);fe.rotation.x=Math.PI/2;
  const b2=cy(t,.09,.09,.66,'#5e5b48',0,.24,3.68,10);b2.rotation.x=Math.PI/2;const mz=cy(t,.11,.11,.14,'#333',0,.24,4.0,10);mz.rotation.x=Math.PI/2;
  P.turret=t}
 else if(type==='apc'){bx(g,2,1.05,3.6,'#7b7e52',0,1.05,0);const f=bx(g,2,.7,1.1,'#7b7e52',0,1.1,1.85);f.rotation.x=.55;bx(g,2.02,.14,3.62,B,0,1.45,-.1);
  for(const z of[-1.2,-.4,.4,1.2]){wheel(g,1.05,.42,z,.42);wheel(g,-1.05,.42,z,.42)}
  const t=new THREE.Group();t.position.set(0,1.75,-.3);g.add(t);cy(t,.45,.5,.4,'#5f6340',0,0,0,8);bx(t,.12,.12,1.4,'#2a2a2a',0,.05,.8);P.turret=t}
 else if(type==='jeep'){const jc=E?'#9a8458':'#8c8a4c';bx(g,1.5,.55,2.6,jc,0,.75,0);bx(g,1.4,.3,.9,jc,0,1.05,.8);bx(g,1.4,.55,.07,'#3a3a32',0,1.35,.3);bx(g,1.52,.1,1.2,B,0,1.06,-.6);
  bx(g,.08,.8,.08,'#333',.7,1.4,-.7);bx(g,.08,.8,.08,'#333',-.7,1.4,-.7);bx(g,1.48,.08,.08,'#333',0,1.8,-.7);
  for(const z of[-.85,.85]){wheel(g,.82,.38,z);wheel(g,-.82,.38,z)}
  const t=new THREE.Group();t.position.set(0,1.5,-.9);g.add(t);bx(t,.12,.12,1.1,'#222',0,0,.5);bx(t,.25,.3,.3,'#333',0,-.1,0);P.turret=t}
 else{const hc=E?'#6a5a40':'#4f553a',dk=E?'#4d4130':'#3b402c',gl='#6fc4dc';
  bx(g,.95,1,3.1,hc,0,0,.05);const ns=bx(g,.78,.62,1.05,hc,0,-.14,1.95);ns.rotation.x=.28;bx(g,.97,.1,1.1,B,0,.12,-.6);
  bx(g,.74,.42,.85,gl,0,.42,1.4);bx(g,.8,.56,.85,gl,0,.66,.5);bx(g,.82,.06,.08,dk,0,.68,.95);bx(g,.06,.58,.06,dk,0,.67,.5);
  for(const s of[1,-1]){bx(g,.44,.5,1.5,dk,s*.66,.42,-.45);bx(g,.3,.3,.3,'#262622',s*.7,.45,-1.25);const pod=cy(g,.17,.17,.85,'#333',s*1.12,-.18,0,8);pod.rotation.x=Math.PI/2;bx(g,.22,.2,.8,'#5a5a4e',s*.76,-.2,0)}
  bx(g,2.6,.08,.55,dk,0,.08,-.05);
  for(const s of[1,-1]){bx(g,.08,.5,.08,'#333',s*.55,-.6,.75);wheel(g,s*.58,-.74,.75,.18)}
  const tail=new THREE.Group();tail.position.set(.32,.18,-1.45);g.add(tail);bx(tail,.42,.4,1.8,hc,-.32,0,-.85);bx(tail,.3,.3,1.6,hc,-.32,.05,-2.45);
  bx(tail,.1,1.15,.7,hc,-.32,.6,-3.25);bx(tail,1.3,.06,.42,dk,-.32,-.02,-3.05);bx(tail,.06,.32,.06,'#333',-.32,-.32,-2.95);
  const tr=new THREE.Group();tr.position.set(-.44,.85,-3.3);tail.add(tr);bx(tr,.05,1.3,.16,'#2b2b2b');bx(tr,.05,.16,1.3,'#2b2b2b');P.trot=tr;P.tail=tail;
  const cg=new THREE.Group();cg.position.set(0,-.52,1.75);g.add(cg);cy(cg,.15,.17,.22,dk,0,0,0,8);bx(cg,.07,.07,.85,'#1e1e1e',0,-.06,.42);P.turret=cg;
  cy(g,.12,.14,.5,'#333',0,.72,-.1,8);const r=new THREE.Group();r.position.set(0,.98,-.1);g.add(r);cy(r,.2,.2,.24,'#333',0,0,0,8);P.blades=[];
  for(let k=0;k<4;k++){const arm=new THREE.Group();arm.rotation.y=k*Math.PI/2+Math.PI/4;r.add(arm);const hg=new THREE.Group();hg.position.x=.2;arm.add(hg);bx(hg,3.6,.05,.26,'#2b2b2b',1.8,0,0);P.blades.push(hg)}P.rotor=r}
 if(type!=='heli'){const hl=new THREE.Group();hl.visible=false;g.add(hl);const fz=type==='tank'?2.42:type==='apc'?2.3:1.35,y=type==='tank'?.82:.9;
  for(const s of[-.5,.5]){const l=new THREE.Mesh(BG(.18,.14,.08),LAMP_Y);l.position.set(s,y,fz);hl.add(l)}const c=new THREE.Mesh(beamG,beamM);c.position.set(0,y,fz);c.rotation.x=-Math.PI/2+.18;c.scale.set(2.2,11,2.2);hl.add(c);P.hl=hl}
 parent.add(g);return{g,P}}
const MDS={};function prism(p,bot,top,y0,y1,c,x=0,y=0,z=0){const v=[],q=(a,b,cc)=>v.push(...a,...b,...cc),n=bot.length,B=bot.map(([a,b])=>[a,y0,b]),T=top.map(([a,b])=>[a,y1,b]);
 for(let i=0;i<n;i++){const k=(i+1)%n;q(B[i],B[k],T[k]);q(B[i],T[k],T[i])}for(let i=1;i<n-1;i++){q(T[0],T[i],T[i+1]);q(B[0],B[i+1],B[i])}
 const gm=new THREE.BufferGeometry();gm.setAttribute('position',new THREE.Float32BufferAttribute(v,3));gm.computeVertexNormals();
 const m=new THREE.Mesh(gm,MDS[c]||(MDS[c]=new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide})));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m}
function setFold(P,f){if(P.blades)for(const b of P.blades)b.rotation.z=f*1.38;if(P.tail){P.tail.rotation.y=-f*2.75;P.tail.position.y=.18+f*.12}}

let cockpit=null;
const RET={
 tank:'<g stroke="#ffd34a" fill="none" stroke-width="1.6"><path d="M-12 9 L0 0 L12 9"/><line x1="-80" y1="0" x2="-22" y2="0"/><line x1="22" y1="0" x2="80" y2="0"/><line x1="0" y1="16" x2="0" y2="70"/><line x1="-8" y1="28" x2="8" y2="28"/><line x1="-6" y1="42" x2="6" y2="42"/><line x1="-4" y1="56" x2="4" y2="56"/><line x1="-80" y1="-6" x2="-80" y2="6"/><line x1="80" y1="-6" x2="80" y2="6"/></g><g fill="#ffd34a" font-size="9" font-family="sans-serif"><text x="11" y="31">4</text><text x="9" y="45">8</text><text x="7" y="59">12</text></g>',
 apc:'<g stroke="#e8f0e0" fill="none" stroke-width="1.6"><path d="M-26 -18 V-26 H-18 M18 -26 H26 V-18 M26 18 V26 H18 M-18 26 H-26 V18"/><circle r="2.5" fill="#e8f0e0"/><line x1="-60" y1="0" x2="-34" y2="0"/><line x1="34" y1="0" x2="60" y2="0"/></g>',
 jeep:'<g stroke="#ffffff" fill="none" stroke-width="1.6" opacity=".85"><circle r="9"/><circle r="1.5" fill="#fff"/></g>',
 heli:'<g stroke="#7dff8a" fill="none" stroke-width="1.6"><circle r="6"/><line x1="-16" y1="0" x2="-6" y2="0"/><line x1="6" y1="0" x2="16" y2="0"/><line x1="0" y1="-6" x2="0" y2="-12"/><path d="M-70 -40 H-30 V-34 M30 -34 V-40 H70"/><path d="M-70 40 H-30 V34 M30 34 V40 H70" stroke-dasharray="6 4"/><path d="M-90 0 H-74 M74 0 H90"/></g><g id="hLad" stroke="#7dff8a" fill="none" stroke-width="1.2" opacity=".75"><path d="M-60 0 H-22 M22 0 H60"/><path d="M-30 -30 H-12 M12 -30 H30 M-30 -60 H-12 M12 -60 H30"/><path d="M-30 30 H-12 M12 30 H30 M-30 60 H-12 M12 60 H30" stroke-dasharray="4 3"/></g><g stroke="#7dff8a" fill="none" stroke-width="1.2"><rect x="96" y="-50" width="7" height="100"/><rect x="-103" y="-50" width="7" height="100"/></g><rect id="hAltF" x="97.5" y="0" width="4" height="0" fill="#7dff8a"/><rect id="hSpdF" x="-101.5" y="0" width="4" height="0" fill="#7dff8a"/><g fill="#7dff8a" font-size="8" font-family="monospace"><text x="93" y="-55">ALT</text><text x="-106" y="-55">SPD</text></g>'};
function buildCockpit(){if(cockpit){camera.remove(cockpit);cockpit=null}
 const ok=camMode===2&&!!player.g&&!['garage','gout','gin','dead'].includes(player.state),t=player.type;
 $('fpv').className='hud '+(ok?t:'');$('fpvRet').innerHTML=ok?RET[t]:'';if(!ok)return;
 const c=new THREE.Group(),hh=Math.tan(THREE.MathUtils.degToRad(camera.fov/2)),hw=hh*camera.aspect;
 const q=(w,h,d,col,x,y,z,rx=0,ry=0,rz=0)=>{const m=new THREE.Mesh(BG(w,h,d),M(col));m.position.set(x,y,z);m.rotation.set(rx,ry,rz);c.add(m);return m};
 const cyl=(r,len,col,x,y,z)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,10),M(col));m.position.set(x,y,z);m.rotation.x=Math.PI/2;c.add(m);return m};
 const fl=[],flash=(x,y,z,s)=>{const m=new THREE.Mesh(new THREE.IcosahedronGeometry(s,0),PM.fire);m.position.set(x,y,z);m.visible=false;c.add(m);fl.push(m)};
 if(t==='tank'){const g='#5f6c38',d='#4a5530';
  q(3.2,.08,2.4,g,0,-.95,-1.9);q(3.2,.25,.12,d,0,-.92,-3.05,.25);cyl(.1,3.6,d,0,-.68,-3.6);q(.28,.24,.5,'#3f4828',0,-.68,-5.45);q(.8,.4,.6,g,0,-.85,-1.75);
  cyl(.035,1.1,'#222',.34,-.72,-2.3);for(const s of[-1,1]){q(.22,.16,.2,'#333',s*.75,-.8,-1.15);q(.18,.07,.03,'#6fb8d6',s*.75,-.77,-1.26)}
  flash(0,-.68,-5.8,.32);flash(.34,-.72,-2.9,.1)}
 else if(t==='apc'){const g='#6b6e48',d='#4f5434';
  q(4,.08,2.4,'#7b7e52',0,-1.05,-2.2,-.12);q(.16,.13,.5,'#2a2a2a',0,-.5,-1.05);for(const s of[-1,1])cyl(.025,1.3,'#1d1d1d',s*.045,-.47,-1.85);q(.08,.08,.08,'#555',0,-.4,-.9);
  for(const s of[-1,1])q(.36,.4,.04,g,s*.36,-.56,-1.3,0,-s*.3,0);
  q(2*hw*1.2,.14,.2,d,0,-hh*.98,-1);flash(0,-.47,-2.55,.12)}
 else if(t==='jeep'){const k='#2f2f2a';
  const hood=q(1.55,.1,1.5,'#8c8a4c',0,-.72,-1.5,.05);q(1.5,.06,.06,'#6f6e3c',0,-.66,-2.2);q(.06,.06,1.4,'#6f6e3c',0,-.66,-1.5);
  q(2*hw*.8,.18,.3,k,0,-.5,-.62);for(const x of[-.12,.02,.16]){const g=new THREE.Mesh(new THREE.CircleGeometry(.035,12),M('#cfd8c0'));g.position.set(x,-.43,-.465);c.add(g)}
  const w=new THREE.Mesh(new THREE.TorusGeometry(.17,.022,6,18),M('#1d1d1d'));w.position.set(-.3,-.46,-.55);w.scale.setScalar(.8);w.rotation.set(-1.05,0,0);c.add(w);q(.3,.02,.02,'#1d1d1d',0,0,0).parent=w;
  for(const s of[-1,1]){q(.03,1.6,.03,k,s*.82,.1,-.95,-.15,0,s*-.08);q(.16,.1,.04,'#888',s*.92,-.18,-1.0)}q(1.7,.05,.05,k,0,.82,-.85);c.userData.wheel=w}
 else{const k='#2b2a25',pn='#34352c';
  // canopy: arched frame, centre post, side door frames, the rotor's shadow passing over the glass
  for(const s of[-1,1]){q(.05,2.6,.05,k,s*hw*.55,.15,-1.05,-.2,0,s*.34);q(.05,2.2,.05,k,s*hw*1.02,0,-.75,0,0,s*.1);q(.04,.04,1.1,k,s*hw*.98,hh*.25,-.5)}
  q(2*hw*1.05,.06,.05,k,0,hh*.86,-1);q(2*hw*.7,.05,.05,k,0,hh*.98,-.9);q(.05,.05,1.2,k,0,hh*.9,-.6);
  const rot=new THREE.Group();rot.position.set(0,hh*1.6,-.35);for(let i=0;i<4;i++){const b=new THREE.Mesh(BG(.09,.01,6),new THREE.MeshBasicMaterial({color:'#0b0d0a',transparent:true,opacity:.28,depthWrite:false}));b.rotation.y=i*Math.PI/2;b.position.set(Math.sin(i*Math.PI/2)*3,0,Math.cos(i*Math.PI/2)*3);rot.add(b)}c.add(rot);
  // glare shield and instrument panel with live screens
  q(2*hw*1.1,hh*.5,.12,'#22221f',0,-hh*.72,-1);q(2*hw*.92,.05,.1,'#1a1a17',0,-hh*.47,-1.02);
  const scr=(x,w,h)=>{const cv=document.createElement('canvas');cv.width=cv.height=128;const tx=new THREE.CanvasTexture(cv);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tx,fog:false}));m.position.set(x*hw,-hh*.617,-.935);c.add(m);q(w+.03,h+.03,.015,'#111',x*hw,-hh*.617,-.945);return{cv,tx}};
  const sw=Math.min(.2,hw*.17),sh=Math.min(.17,hh*.33);
  c.userData.mfd={radar:scr(-.42,sw,sh),adi:scr(0,sw*.8,sh),eng:scr(.42,sw,sh),t:0,sweep:0};
  for(const x of[-.7,-.62,.62,.7])q(.025,.025,.02,x<0?'#d24a2a':'#e0c040',x*hw,-hh*.82,-.94);
  // collective lever beside the seat
  q(.05,.05,.5,pn,-hw*.55,-hh*.95,-.6,-.5);q(.08,.09,.1,'#1d1d1d',-hw*.55,-hh*.86,-.8);
  c.userData.heli={rot}}
 c.userData.fl=fl;c.traverse(o=>{o.castShadow=o.receiveShadow=false});camera.add(c);cockpit=c}

// live parts of the helicopter cockpit: rotor shadow, stick, and the three screens (radar, horizon, engine)
function cockpitTick(dt){const h=cockpit&&cockpit.userData.heli;if(!h)return;const u=cockpit.userData.mfd;
 h.rot.rotation.y+=dt*(player.state==='active'?26:8);
 u.sweep+=dt*2.4;u.t-=dt;if(u.t>0)return;u.t=.08;const G_='#7dff8a';
 {const g=u.radar.cv.getContext('2d');g.fillStyle='#04140a';g.fillRect(0,0,128,128);g.strokeStyle='#1f6b33';g.lineWidth=1;
  for(const r of[20,40,60]){g.beginPath();g.arc(64,64,r,0,7);g.stroke()}g.beginPath();g.moveTo(64,4);g.lineTo(64,124);g.moveTo(4,64);g.lineTo(124,64);g.stroke();
  g.strokeStyle=G_;g.lineWidth=2;g.beginPath();g.moveTo(64,64);g.lineTo(64+Math.sin(u.sweep)*60,64-Math.cos(u.sweep)*60);g.stroke();
  const ch=Math.cos(player.h),sh=Math.sin(player.h),R=60/70,dot=(x,z,col,sz)=>{const dx=x-player.x,dz=z-player.z,rx=-(dx*ch-dz*sh),rz=dx*sh+dz*ch;
   const px=64+rx*R,py=64-rz*R;if(Math.hypot(px-64,py-64)<60){g.fillStyle=col;g.fillRect(px-sz/2,py-sz/2,sz,sz)}};
  for(const e of evs)if(e.alive)dot(e.x,e.z,e.air?'#ffd34a':'#ff4a3a',5);for(const a of allies)if(a.alive)dot(a.x,a.z,'#6fb8ff',3);
  g.fillStyle=G_;g.beginPath();g.moveTo(64,58);g.lineTo(60,68);g.lineTo(68,68);g.fill();g.font='bold 11px monospace';g.fillText('RDR',4,13);u.radar.tx.needsUpdate=true}
 {const g=u.adi.cv.getContext('2d'),roll=player.turnIn*.16,pt=(camCfg[2].pitch-.22)*60;g.save();g.fillStyle='#111';g.fillRect(0,0,128,128);
  g.translate(64,64);g.rotate(roll);g.fillStyle='#2f78c4';g.fillRect(-100,-200+pt,200,200);g.fillStyle='#7a5228';g.fillRect(-100,pt,200,200);
  g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(-90,pt);g.lineTo(90,pt);for(const k of[-30,-15,15,30]){g.moveTo(-14,pt+k);g.lineTo(14,pt+k)}g.stroke();g.restore();
  g.strokeStyle='#ffd34a';g.lineWidth=3;g.beginPath();g.moveTo(30,64);g.lineTo(54,64);g.lineTo(64,72);g.lineTo(74,64);g.lineTo(98,64);g.stroke();u.adi.tx.needsUpdate=true}
 {const g=u.eng.cv.getContext('2d'),S=VEH[player.type],trq=clamp(.55+Math.abs(player.v)/(S.speed||10)*.35+.05*Math.sin(time*7),0,1),hp=clamp(player.hp/S.hp,0,1);
  g.fillStyle='#0a0f14';g.fillRect(0,0,128,128);g.font='bold 11px monospace';g.fillStyle=G_;g.fillText('TRQ',8,14);g.fillText('HP',52,14);g.fillText('ALT',92,14);
  const bar=(x,f,col)=>{g.strokeStyle='#3a4a40';g.strokeRect(x,22,24,96);g.fillStyle=col;g.fillRect(x+2,22+94*(1-f),20,94*f)};
  bar(10,trq,trq>.9?'#ff4a3a':G_);bar(52,hp,hp<.3?'#ff4a3a':hp<.6?'#ffd34a':G_);bar(94,clamp((player.y-G)/14,0,1),'#6fb8ff');u.eng.tx.needsUpdate=true}}

const player={type:'tank',state:'off',x:0,z:0,y:G,h:Math.PI/2,v:0,hp:1,cool:0,scool:0,fcool:0,ammo:0,flares:0,shield:0,tYaw:Math.PI/2,g:null,P:null,pod:1,t:0,lift:null,squads:0,mcool:0,turbo:0,tcool:0,deploy:null,fold:0,rs:1,turnIn:0,flashT:0,wpn:'shell',rcool:0,aimYaw:0,aimDist:12,aimIdle:9,wet:0,sinkT:0};
const fleet={};let carrying=false,revealed=false,flagHut=null,flagPos={x:0,z:0},kills=0,skills=0,vkills=0,startTime=0,D=DIFF[1];
const active=()=>player.state==='active';
function placePlayer(turn,dt){const g=player.g;if(!g)return;g.position.set(player.x,player.y,player.z);g.rotation.y=player.h;
 if(VEH[player.type].air){g.position.y+=1;g.rotation.x+=((player.v/13)*.28-g.rotation.x)*Math.min(1,dt*4);g.rotation.z+=(-turn*.3-g.rotation.z)*Math.min(1,dt*4)}
 else if(player.type==='jeep')g.position.y+=Math.abs(Math.sin(time*18))*.04*Math.min(1,Math.abs(player.v)/5);
 else if(player.crip)g.rotation.z=-.07}
const shieldM=new THREE.Mesh(new THREE.SphereGeometry(2.4,16,10),new THREE.MeshBasicMaterial({color:'#6fb8ff',transparent:true,opacity:.25,depthWrite:false}));shieldM.visible=false;scene.add(shieldM);

