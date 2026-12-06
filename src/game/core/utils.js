// Shared helpers: DOM lookup, math, grid ↔ world coordinates, seeded random
const $=id=>document.getElementById(id);
const V3=THREE.Vector3;
const isTouch=matchMedia('(pointer:coarse)').matches||'ontouchstart' in window;
if(isTouch)document.body.classList.add('touch');
const T=2,G=0.6,HOFF=-0.09;let W=96,H=96;
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const wrap=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a};
const idx=(i,j)=>j*W+i, inG=(i,j)=>i>=0&&j>=0&&i<W&&j<H;
const wx=i=>(i-W/2+0.5)*T, ti=x=>Math.floor(x/T+W/2);

