// Three.js renderer, scene, camera and base lights
/* ================= RENDERER ================= */
const canvas=$('c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:!isTouch||devicePixelRatio<2});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();scene.background=new THREE.Color('#2463c9');scene.fog=new THREE.Fog('#2463c9',110,240);
const camera=new THREE.PerspectiveCamera(50,1,0.05,500);scene.add(camera);
const hemi=new THREE.HemisphereLight('#ffffff','#6b8fc0',0.62);scene.add(hemi);
const sun=new THREE.DirectionalLight('#fff4dc',0.62);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-40,right:40,top:40,bottom:-40,near:1,far:160});sun.shadow.bias=-0.0008;
scene.add(sun,sun.target);
const matC={},geoC={};
const M=c=>matC[c]||(matC[c]=new THREE.MeshLambertMaterial({color:c}));
const BG=(w,h,d)=>{const k=w+','+h+','+d;return geoC[k]||(geoC[k]=new THREE.BoxGeometry(w,h,d))};
function bx(p,w,h,d,c,x=0,y=0,z=0){const m=new THREE.Mesh(BG(w,h,d),M(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m}
function cy(p,rt,rb,h,c,x=0,y=0,z=0,seg=8){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),M(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m}
const TEAM={red:'#d83a2e',blue:'#2f6be0'};

