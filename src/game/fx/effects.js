// Particles, explosions, scorch marks, smoke screens
/* ================= EFFECTS ================= */
const pGeo=new THREE.BoxGeometry(1,1,1);
const PM={fire:new THREE.MeshBasicMaterial({color:'#ffb020'}),hot:new THREE.MeshBasicMaterial({color:'#ff5a1a'}),spark:new THREE.MeshBasicMaterial({color:'#fff3a0'}),
 smoke:new THREE.MeshLambertMaterial({color:'#4a4a4a',transparent:true,opacity:.7,depthWrite:false}),lsmoke:new THREE.MeshLambertMaterial({color:'#bdbdbd',transparent:true,opacity:.55,depthWrite:false}),
 debris:M('#3a352c'),dust:new THREE.MeshLambertMaterial({color:'#d9b778',transparent:true,opacity:.7,depthWrite:false}),water:new THREE.MeshLambertMaterial({color:'#eaf8ff',transparent:true,opacity:.85}),
 heal:new THREE.MeshBasicMaterial({color:'#8cff7a'})};
const parts=[];let pNext=0;for(let i=0;i<360;i++){const m=new THREE.Mesh(pGeo,PM.fire);m.visible=false;scene.add(m);parts.push({m,v:new V3(),life:0,max:1,s:1,gr:0,grow:0})}
function emit(mat,pos,v,life,s,gr=0,grow=0){const p=parts[pNext];pNext=(pNext+1)%parts.length;p.m.material=mat;p.m.position.copy(pos);p.v.copy(v);p.life=p.max=life;p.s=s;p.gr=gr;p.grow=grow;p.m.visible=true;p.m.scale.setScalar(s);p.m.rotation.set(rnd()*3,rnd()*3,0)}
const rv=k=>new V3(rnd()-.5,rnd()-.5,rnd()-.5).multiplyScalar(2*k);
const scorchG=new THREE.CircleGeometry(1,9),scorchM=new THREE.MeshBasicMaterial({color:'#1a1712',transparent:true,opacity:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
const scorches=[];
function scorch(x,z,r){let m;if(scorches.length>80){m=scorches.shift()}else{m=new THREE.Mesh(scorchG,scorchM);m.rotation.x=-Math.PI/2;world.add(m)}m.position.set(x,G+.02+(scorches.length%40)*.0004,z);m.scale.setScalar(r*(.8+rnd()*.4));m.rotation.z=rnd()*6;scorches.push(m)}
let shake=0;
function explode(pos,size){const water=!TH.space&&!isLand(pos.x,pos.z)&&pos.y<G+.6;
 if(water){for(let i=0;i<10*size;i++)emit(PM.water,pos,new V3((rnd()-.5)*3,4+rnd()*6*size,(rnd()-.5)*3),.8,.35*size,14)}
 else{for(let i=0;i<9*size;i++)emit(rnd()<.5?PM.fire:PM.hot,pos,rv(5*size).add(new V3(0,2,0)),.45+rnd()*.3,.5*size+rnd()*.4);
  for(let i=0;i<5*size;i++)emit(PM.smoke,pos.clone().add(rv(.8)),new V3((rnd()-.5)*1.5,1.5+rnd()*2,(rnd()-.5)*1.5),1.4+rnd(),.6*size,0,1.2);
  for(let i=0;i<5*size;i++)emit(PM.debris,pos,rv(5).add(new V3(0,5,0)),1.2,.25,16);
  if(pos.y<G+2&&size>.6)scorch(pos.x,pos.z,1.1*size)}
 const d=Math.hypot(pos.x-player.x,pos.z-player.z);shake=Math.max(shake,size*.35*clamp(1-d/40,0,1));sfx.boom(size,d)}
function rubble(x,z,n=6){const rub=new THREE.Group();rub.position.set(x,G,z);for(let i=0;i<n;i++){const b=bx(rub,.5+rnd()*.8,.3+rnd()*.5,.5+rnd()*.8,rnd()<.5?'#4a463e':'#5f5a4c',(rnd()-.5)*2,.2,(rnd()-.5)*2);b.rotation.set(rnd(),rnd()*3,rnd())}world.add(rub);return rub}

/* smoke screens */
const clouds=[];const cloudG=new THREE.IcosahedronGeometry(1,2),cloudM=[new THREE.MeshLambertMaterial({color:'#e2e2dc',transparent:true,opacity:.62,depthWrite:false}),new THREE.MeshLambertMaterial({color:'#c9c9c2',transparent:true,opacity:.55,depthWrite:false})];
function makeCloud(x,z){const g=new THREE.Group();g.position.set(x,G,z);const bl=[];for(let i=0;i<16;i++){const a=rnd()*6.28,r=Math.sqrt(rnd())*2.1,m=new THREE.Mesh(cloudG,cloudM[i%2]);
  m.position.set(Math.cos(a)*r,.35+rnd()*1.7,Math.sin(a)*r);m.userData.s=.55+rnd()*.75;m.userData.d=new V3((rnd()-.5)*.5,.08+rnd()*.15,(rnd()-.5)*.5);m.userData.w=rnd()*.5;m.scale.setScalar(.05);g.add(m);bl.push(m)}
 world.add(g);clouds.push({g,bl,x,z,r:3,life:12,age:0})}
function updateClouds(dt){const wd=WX?WX.wind*.05:.15;for(let n=clouds.length-1;n>=0;n--){const c=clouds[n];c.life-=dt;c.age+=dt;const k=Math.min(1,c.age/(.5+0))*Math.min(1,c.life/2.5);
 c.bl.forEach((m,i)=>{const u=m.userData,del=Math.max(0,c.age-u.w),gk=Math.min(1,del/.9);m.scale.setScalar(Math.max(.01,u.s*gk*k*(1+c.age*.05)*(1+.07*Math.sin(time*1.7+i))));m.position.addScaledVector(u.d,dt);m.position.x+=wd*dt;m.rotation.y+=dt*.2});
 if(c.life>2&&rnd()<dt*3)emit(PM.lsmoke,new V3(c.x+(rnd()-.5)*3,G+.6+rnd()*1.5,c.z+(rnd()-.5)*3),new V3(wd*3,.5,0),2,.35,0,1.4);
 if(c.life<=0){world.remove(c.g);clouds.splice(n,1)}}}
const hiddenAt=(x,z)=>clouds.some(c=>c.life>1&&(c.x-x)**2+(c.z-z)**2<c.r*c.r);
const playerHidden=()=>!VEH[player.type].air&&hiddenAt(player.x,player.z);

