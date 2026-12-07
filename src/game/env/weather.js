// Rain, snow, sand, lightning
/* ================= WEATHER ================= */
const WXN=1400,WXB=44;let WX=null,boltT=8;
const wxPos=new Float32Array(WXN*6),wxGeo=new THREE.BufferGeometry();wxGeo.setAttribute('position',new THREE.BufferAttribute(wxPos,3));
const wxLines=new THREE.LineSegments(wxGeo,new THREE.LineBasicMaterial({color:'#b8cde0',transparent:true,opacity:.55,fog:false}));
const wxPts=new THREE.Points(wxGeo,new THREE.PointsMaterial({color:'#ffffff',size:.28,transparent:true,opacity:.9}));
wxLines.visible=wxPts.visible=false;wxLines.frustumCulled=wxPts.frustumCulled=false;scene.add(wxLines,wxPts);
const WXT={rain:{n:TT('גשם'),fog:[38,125],fc:'#5b6a78',dim:.7,fall:22,wind:3},snow:{n:TT('סופת שלג'),fog:[26,100],fc:'#c9d6e2',dim:.85,fall:2.6,wind:2.5},
 sand:{n:TT('סופת חול'),fog:[22,90],fc:'#c99a5e',dim:.8,fall:1.2,wind:16,col:'#e0b070'},dust:{n:TT('סופת אבק'),fog:[26,100],fc:'#8f8a80',dim:.8,fall:1.2,wind:12,col:'#b8b2a4'}};
function applyWeather(){const th=MAPS[selMap].theme,want=GAME.mode==='online'||GAME.mode==='train'?false:GAME.mission?(GAME.mission.wx==='storm'):GAME.wx==='storm'?true:GAME.wx==='clear'?false:rnd()<.4;
 const kind=!want||TH.space?null:th==='snow'?'snow':th==='desert'?'sand':th==='ruins'?'dust':'rain';WX=kind?Object.assign({k:kind},WXT[kind]):null;
 wxLines.visible=kind==='rain';wxPts.visible=!!kind&&kind!=='rain';if(!WX)return;
 LB.fogN=WX.fog[0];LB.fogF=WX.fog[1];LB.fogC=new THREE.Color(WX.fc);LB.hi*=WX.dim;LB.si*=WX.dim*.8;if(WX.col)wxPts.material.color.set(WX.col);else wxPts.material.color.set('#ffffff');wxPts.material.size=kind==='snow'?.3:.16;
 for(let i=0;i<WXN;i++){const x=(rnd()-.5)*2*WXB,y=rnd()*30,z=(rnd()-.5)*2*WXB;wxPos.set([x,y,z,x,y-.9,z],i*6)}wxGeo.attributes.position.needsUpdate=true;
 toast(TT('מזג אוויר: ')+WX.n+TT(' · הראות מוגבלת'));boltT=6+rnd()*10}
function updateWeather(dt){if(!WX)return;const c=camera.position,p=wxPos,f=WX.fall,w=WX.wind,k=WX.k,tw=time;
 for(let i=0;i<WXN;i++){const o=i*6;let x=p[o],y=p[o+1],z=p[o+2];y-=f*dt*(k==='rain'?1:(.7+(i%5)*.12));x+=w*dt+(k==='snow'?Math.sin(tw*1.3+i)*dt*.8:0);
  if(y<G-1||x-c.x>WXB||x-c.x<-WXB||Math.abs(z-c.z)>WXB||y>c.y+30){x=c.x+(k==='rain'||k==='snow'?(rnd()-.5)*2*WXB:-WXB+rnd()*6);y=k==='rain'||k==='snow'?Math.max(c.y,G)+10+rnd()*16:G+rnd()*14;z=c.z+(rnd()-.5)*2*WXB;if(k!=='rain'&&k!=='snow'&&rnd()<.5){x=c.x+(rnd()-.5)*2*WXB}}
  p[o]=x;p[o+1]=y;p[o+2]=z;p[o+3]=x-w*.04;p[o+4]=y-(k==='rain'?.9:0);p[o+5]=z}
 wxGeo.attributes.position.needsUpdate=true;
 if(k==='rain'){boltT-=dt;if(boltT<=0){boltT=8+rnd()*14;flashL=1.6;setTimeout(()=>sfx.thunder(),500+rnd()*1200)}}}

