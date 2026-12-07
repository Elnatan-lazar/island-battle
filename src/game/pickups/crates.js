// Supply crates and the revive crate
/* supply crates */
const crates=[];let crateT=0;
const CR={repair:{c:'#3f9a3a',n:TT('תיקון')},ammo:{c:'#8a8040',n:TT('תחמושת')},shield:{c:'#2f6be0',n:TT('מגן')},revive:{c:'#e8b020',n:TT('החייאת כלי')}};
function makeCrate(forced){const t=MD.freeTile(forced?500:110);if(!t)return;const type=forced||['repair','repair','ammo','ammo','shield'][(rnd()*5)|0],g=new THREE.Group(),x=wx(t[0]),z=wx(t[1]);g.position.set(x,G+.6,z);
 bx(g,1.1,1.1,1.1,CR[type].c);if(type==='revive'){g.scale.setScalar(1.35);for(const r of[0,Math.PI/2]){const a=bx(g,.9,.08,.24,'#fff',0,.56,0);a.rotation.y=r+Math.PI/4}bx(g,1.13,.2,1.13,'#d83a2e',0,0,0);const b=new THREE.Mesh(beamG,new THREE.MeshBasicMaterial({color:'#ffe080',transparent:true,opacity:.18,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));b.rotation.x=Math.PI;b.scale.set(.8,9,.8);g.add(b)}
 else if(type==='repair'){bx(g,.75,.06,.22,'#fff',0,.56,0);bx(g,.22,.06,.75,'#fff',0,.56,0)}else if(type==='ammo'){bx(g,1.13,.22,1.13,'#e8c020',0,0,0)}
 else{const r=new THREE.Mesh(new THREE.TorusGeometry(.3,.06,6,16),M('#fff'));r.rotation.x=Math.PI/2;r.position.y=.56;g.add(r)}
 world.add(g);crates.push({g,x,z,type,ph:rnd()*6})}
function updateCrates(dt){crateT-=dt;if(crateT<=0&&!TUT.on){crateT=20;if(crates.filter(c=>c.type!=='revive').length<8)makeCrate()}
 for(let n=crates.length-1;n>=0;n--){const c=crates[n];c.g.rotation.y+=dt;c.g.position.y=G+.6+Math.sin(time*2+c.ph)*.12;
  if(!active())continue;const S=VEH[player.type];if(Math.hypot(player.x-c.x,player.z-c.z)>(S.air?3:S.r+1.1))continue;
  if(c.type==='revive'){revives++;toast(TT('ארגז החייאה! בבונקר תבחר איזה כלי הרוס להחזיר לחיים'));sfx.pick();for(let i=0;i<10;i++)emit(PM.heal,new V3(c.x,G+1,c.z),rv(2).add(new V3(0,3,0)),.6,.25,4);world.remove(c.g);crates.splice(n,1);continue}
  else if(c.type==='repair'){player.hp=Math.min(S.hp,player.hp+S.hp*.5);if(player.crip){player.crip=false;player.hp=S.hp*.3}}else if(c.type==='ammo'){player.ammo=Math.min(S.sn,player.ammo+2);if(S.air)player.flares=Math.min(8,player.flares+3);if(S.sq)player.squads=Math.min(S.sq,player.squads+1)}else player.shield=10;
  for(let i=0;i<10;i++)emit(PM.heal,new V3(c.x,G+1,c.z),rv(2).add(new V3(0,3,0)),.6,.25,4);toast(TT('אספת: ')+CR[c.type].n+(c.type==='shield'?TT(' ל-10 שניות'):''));sfx.pick();world.remove(c.g);crates.splice(n,1)}}

