// Enemy submarine
/* submarine */
const sub={g:new THREE.Group(),state:'idle',t:0,fired:false};
{const g=sub.g,h=cy(g,1.1,1.1,9,'#3a4048',0,0,0,12);h.rotation.x=Math.PI/2;const n=new THREE.Mesh(new THREE.SphereGeometry(1.1,12,8),M('#3a4048'));n.position.z=4.5;g.add(n);
 bx(g,.8,1.7,2.2,'#2f343b',0,1.3,.6);bx(g,2.6,.12,.7,'#2f343b',0,1.6,.8);bx(g,.5,.5,.5,'#d83a2e',0,2.3,.8);g.position.y=-6;g.visible=false;scene.add(g)}

