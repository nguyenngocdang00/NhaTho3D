import * as T from 'three';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';

const canvas=document.querySelector('canvas');
const status=document.querySelector('#status');
let renderer;
try { renderer=new T.WebGLRenderer({canvas,antialias:true}); }
catch(error){status.textContent='Trình duyệt cần hỗ trợ WebGL để xem nội thất.';throw error}
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
const scene=new T.Scene();
scene.background=new T.Color(0xe8edf1);
scene.add(new T.HemisphereLight(0xfffbf0,0xe3d5cf,1.95));
const daylight=new T.DirectionalLight(0xfff3dc,1.15);
daylight.position.set(-7,13,5);scene.add(daylight);
const camera=new T.PerspectiveCamera(67,1,.045,80);
const batches=new Map();
const white=0xf1f0f1, gold=0xe7b451, marble=0xe5cbbb, cherry=0x603729, dark=0x42302d;
const silver=0xa1a6a5, glass=0xc1eef3, blue=0x769bb6;
function put(g,x,y,z,c,rx=0,ry=0,rz=0){
  g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x,y,z);
  const t=g.index?g.toNonIndexed():g;
  t.deleteAttribute('uv');
  if(!batches.has(c))batches.set(c,[]);
  batches.get(c).push(t);
}
const box=(x,y,z,w,h,d,c)=>put(new T.BoxGeometry(w,h,d),x,y,z,c);
const post=(x,y,z,r1,r2,h,c,n=12)=>put(new T.CylinderGeometry(r1,r2,h,n),x,y,z,c);
const oval=(x,y,z,a,b,d,c)=>put(new T.SphereGeometry(1,10,8).scale(a,b,d),x,y,z,c);
function tube(points,r,c){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  put(new T.TubeGeometry(curve,Math.max(4,points.length*2),r,6,false),0,0,0,c);
}
function ring(x,y,z,r,t,c,side=false){
  put(new T.TorusGeometry(r,t,6,36),x,y,z,c,0,side?Math.PI/2:0);
}
function rose(x,y,z,r,side=false){
  put(new T.CylinderGeometry(r,r,.08,40),x,y,z,glass,side?0:Math.PI/2,0,side?Math.PI/2:0);
  ring(x,y,z,r,.07,white,side);
  const frame=r>1?0x6b9fb7:white;
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,offset=Math.sin(a)*r*.43;
    ring(x+(side?-Math.sign(x)*.07:offset),y+Math.cos(a)*r*.43,z+(side?offset:-Math.sign(z)*.07),r*.37,r*.035,frame,side);
  }
}
function posArch(y,rise,z1,z2,x1,x2){
  return Array.from({length:23},(_,i)=>{
    const a=Math.PI*i/22,t=(1-Math.cos(a))/2;
    return [x1+(x2-x1)*t,y+rise*Math.sin(a),z1+(z2-z1)*t];
  });
}

// Nave and side aisles share a sequence of six vaulted bays.
const width=8.3, nave=4.65, bay=5.7, start=-17.1, end=17.1;
box(0,-.13,0,width*2,.26,34.6,0xcdd0cc);
for(let z=-17;z<18;z+=1.15)box(0,.005,z,width*2,.009,.015,0xaeb2ad);
for(let x=-8;x<8;x+=1.15)box(x,.006,0,.015,.012,34.5,0xaeb2ad);
box(0,.02,0,2.06,.035,34.4,0x393633);
box(0,.043,0,1.73,.018,34.4,0x9c7168);
for(const s of [-1,1]){
  box(s*width,4.2,0,.2,8.4,34.6,white);
  box(s*width,.59,0,.26,1.18,34.5,cherry);
  box(s*width,1.2,0,.31,.1,34.5,0x956741);
}
for(const z of [start-.12,end+.12])box(0,6,z,16.7,12.2,.24,white);
function shaft(x,z){
  post(x,.18,z,.46,.52,.36,marble,8);
  post(x,2.38,z,.31,.36,4.12,marble,8);
  for(const [y,r,h] of [[.45,.42,.12],[4.43,.42,.16],[4.64,.51,.27],[4.86,.58,.17]])
    post(x,y,z,r,r*.94,h,marble,8);
}
function chandelier(z){
  post(0,10.62,z,.022,.022,2.4,dark);
  oval(0,9.39,z,.34,.18,.34,0xf6e5bb);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,x=Math.cos(a)*.56,d=Math.sin(a)*.56;
    tube([[0,9.52,z],[x*.72,9.28,z+d*.72],[x,9.56,z+d]],.033,0x967948);
    oval(x,9.65,z+d,.12,.1,.12,0xffefc8);
  }
}
for(let j=0;j<=6;j++){
  const z=start+j*bay;
  for(const s of [-1,1]){
    shaft(s*nave,z);
    box(s*nave,6.78,z,.31,3.7,.31,gold);
    box(s*nave,6.78,z,.36,3.7,.12,white);
    for(const y of [7.46,8.58])box(s*nave,y,z,.49,.16,.49,gold);
    tube(posArch(4.91,2.4,z,z,s*nave,s*width),.092,gold);
  }
  tube(posArch(8.55,3.36,z,z,-nave,nave),.10,gold);
}
// Curved plaster soffits, crossed gold ribs and arched spandrels.
function vault(x1,x2,y,rise,side=false){
  const g=new T.PlaneGeometry(1,1,40,side?120:1),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const a=(p.getX(i)+.5)*Math.PI,z=p.getY(i)*(end-start);
    const u=2*((z-start)/bay%1)-1;
    const groin=side?Math.sqrt(Math.max(0,1-u*u)):0;
    p.setXYZ(i,(x1+x2)/2-(x2-x1)*Math.cos(a)/2,y+rise*Math.max(Math.sin(a),groin),z);
  }
  g.computeVertexNormals();put(g,0,0,0,white);
}
vault(-nave,nave,8.64,3.36);
for(const s of [-1,1])vault(s*nave,s*width,4.99,2.54,true);
function arcade(x,z){
  const half=bay/2, shape=new T.Shape();
  shape.moveTo(-half,4.9);
  for(let i=0;i<=30;i++){const a=i*Math.PI/30;shape.lineTo(-half*Math.cos(a),4.9+2.42*Math.sin(a))}
  shape.lineTo(half,8.65);shape.lineTo(-half,8.65);shape.closePath();
  put(new T.ExtrudeGeometry(shape,{depth:.16,bevelEnabled:false}),x-.08,0,z,0xf0edef,0,Math.PI/2);
}
for(let j=0;j<6;j++){
  const a=start+j*bay,b=a+bay,m=(a+b)/2;
  chandelier(m);
  for(const s of [-1,1]){
    tube(posArch(8.55,3.36,a,b,s*nave,-s*nave),.083,gold);
    tube(posArch(4.91,2.42,a,b,s*nave,s*nave),.115,gold);
    tube(posArch(4.91,2.49,a,b,s*nave,s*width),.067,gold);
    tube(posArch(4.91,2.49,b,a,s*nave,s*width),.067,gold);
    arcade(s*nave,m);
    const x=s*(width-.15);
    box(x,1.69,m,.09,3.35,1.76,dark);
    for(let k=-3;k<=3;k++)box(x-s*.06,1.69,m+k*.21,.08,3.18,.055,0x8c7060);
    rose(x-s*.05,4.56,m,.61,true);
    // Small circular fans mounted on each column, below the springing of the arch.
    const fanX=s*(nave-.41),fanZ=a+.22;
    ring(fanX,2.41,fanZ,.28,.025,silver);
    for(let k=0;k<3;k++){
      const angle=k*Math.PI*2/3;
      put(new T.SphereGeometry(1,9,6).scale(.063,.117,.025),
        fanX-.105*Math.sin(angle),2.41+.105*Math.cos(angle),fanZ,0x527c85,0,0,angle);
    }
    oval(fanX,2.41,fanZ+.034,.045,.045,.04,dark);
    if(j===1||j===4){
      box(s*(nave-.49),3.21,fanZ,.91,.52,.09,dark);
      box(s*(nave-.49),3.21,fanZ+.05,.83,.44,.02,0x38454a);
    }
    for(let k=-2;k<=2;k++)box(s*(nave-.1),8.01,m+k*.35,.06,.81,.22,glass);
    for(let k=0;k<12;k++){
      const z=a+(k+.5)*bay/12;
      oval(s*(nave-.10),7.48+.055*Math.sin(k),z,.04,.07,.13,0x769668);
    }
  }
}

function pew(x,z,w,y=0){
  box(x,y+.48,z,w,.11,.44,cherry);
  box(x,y+.85,z+.2,w,.48,.095,cherry);
  box(x,y+1.11,z+.21,w+.08,.075,.13,0x865338);
  for(const side of [-1,1]){
    const leg=x+side*(w/2-.15);
    box(leg,y+.25,z,.12,.5,.34,dark);
    box(leg,y+.58,z+.17,.13,.98,.14,cherry);
    box(leg,y+.07,z,.2,.11,.6,cherry);
  }
}
for(let i=0;i<15;i++)for(const s of [-1,1]){
  const z=-7.6+i*1.39;
  pew(s*2.73,z,3.34);
  pew(s*6.32,z,2.32);
}
// Entrance, rear gallery, stepped choir stalls and pierced metal railing.
box(0,1.7,16.95,3.9,3.4,.13,dark);
for(const x of [-1.46,-.49,.49,1.46])for(const y of [.94,2.4])box(x,y,16.85,.78,1.22,.06,cherry);
box(0,3.65,15.28,16.3,.39,3.56,white);
box(0,3.77,13.49,16.3,.085,.15,gold);
for(const y of [4.02,4.84])box(0,y,13.54,16,.065,.065,silver);
for(let x=-7.9;x<8;x+=.48)box(x,4.42,13.54,.047,.89,.06,silver);
for(const s of [-1,1])for(let j=0;j<2;j++)pew(s*2.7,15.2+j,4.4,3.86+j*.17);
rose(0,8.15,16.92,1.48);

// Chancel, altar, tabernacle, wooden cross and floral arrangements.
for(let j=0;j<4;j++)box(0,.1+j*.17,-13.34-j*.2,15.7,.19,7.55-j*.4,0x785650);
box(0,.725,-13.93,15.6,.065,6.34,0xa95851);
for(let j=0;j<3;j++)box(0,.83+j*.18,-15.67-j*.15,8.8,.2,2.7-j*.3,cherry);
box(0,6.67,-16.91,4.65,9.24,.14,0xb3ccdc);
rose(0,10.43,-16.74,1.1);
box(0,6.73,-16.64,.26,3.75,.2,dark);
box(0,7.67,-16.64,2.33,.28,.22,dark);
for(const s of [-1,1])for(const u of [2.49,5.86]){
  const x=s*u;
  box(x,5.16,-16.74,.32,10.32,.35,white);
  for(const dx of [-.18,.18])box(x+dx,5.16,-16.53,.075,10.32,.12,gold);
}
for(const x of [-6.76,-3.9,3.9,6.76]){
  box(x,3.89,-16.76,1.04,2.65,.12,0xb7ced6);
  for(const dx of [-.59,.59])post(x+dx,3.77,-16.55,.074,.085,2.55,gold);
  tube(posArch(5,.67,-16.56,-16.56,x-.59,x+.59),.095,gold);
  box(x,2.48,-16.52,1.52,.18,.4,gold);
}
const gilt=0xcf9f50, crimson=0x973e36;
box(0,1.93,-15.82,4.13,1.33,.66,crimson);
for(let i=-2;i<=2;i++){
  const x=i*.8;
  box(x,2.47,-15.67,.72,1.53,.27,crimson);
  for(const dx of [-.38,.38])post(x+dx,2.42,-15.43,.047,.055,1.58,gilt);
  tube(posArch(3.13,.39,-15.47,-15.47,x-.38,x+.38),.067,gilt);
}
box(0,2.56,-15.3,4.38,.13,.74,gilt);
box(0,3,-15.29,.78,.86,.48,gilt);
post(0,3.63,-15.29,0,.54,.47,gilt,4);
for(const x of [-1.12,1.12])post(x,1.3,-13.73,.19,.28,1.12,white);
box(0,1.93,-13.73,3.37,.21,1.23,white);
box(-5.1,1.42,-11.86,.63,1.35,.55,marble);
box(-5.1,2.14,-11.86,1.08,.15,.83,white);
function bouquet(x,y,z,scale){
  post(x,y+.18*scale,z,.19*scale,.13*scale,.36*scale,0xc4ae91);
  for(let i=0;i<11;i++){
    const a=i*2.4,r=(i%3+1)*.11*scale;
    oval(x+r*Math.cos(a),y+.37*scale,z+r*Math.sin(a),.21*scale,.14*scale,.14*scale,0x587c4f);
    oval(x+r*Math.cos(a),y+(.55+.13*Math.sin(i))*scale,z+r*Math.sin(a),.12*scale,.11*scale,.12*scale,i%4?0xfaf2dd:gold);
  }
}
for(const x of [-1.65,0,1.65])bouquet(x,.76,-12.98,.93);
for(const s of [-1,1]){
  bouquet(s*1.68,2.65,-15.27,.76);
  for(let j=0;j<4;j++){
    const z=-12.3-j;
    box(s*6.37,1.25,z,.54,.12,.54,crimson);
    box(s*6.62,1.62,z,.095,.73,.56,crimson);
    for(const dx of [-.21,.21])for(const dz of [-.2,.2])post(s*6.37+dx,1,z+dz,.026,.026,.49,silver);
  }
}

for(const [color,parts] of batches){
  const material=new T.MeshStandardMaterial({color,roughness:.68,side:T.DoubleSide});
  if(color===glass){material.emissive.setHex(0xc7f7ff);material.emissiveIntensity=.45}
  // All geometry is batched in room coordinates. Grain therefore continues across each board.
  if([cherry,marble,0x9c7168,0xb3ccdc].includes(color)){
    const pattern=color===cherry
      ? 'float g=sin(p.y*110.0+3.0*sin(p.x*1.8+p.z))*0.04; diffuseColor.rgb*=1.0+g;'
      : color===0xb3ccdc
      ? 'float cloud=sin(p.x*3.2+sin(p.y*1.5))+sin(p.y*5.1+p.x*1.4+sin(p.x*2.6))+0.6*sin(p.y*10.0+p.x*7.0); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.96),smoothstep(-1.6,2.1,cloud)*0.65+0.16);'
      : 'float v=sin(p.x*11.0+p.z*6.0+p.y*3.8+2.2*sin(p.x*3.1+p.y+p.z)); diffuseColor.rgb*=0.95+0.05*v-0.065*smoothstep(0.94,1.0,v);';
    material.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 roomPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nroomPoint=position;');
      shader.fragmentShader='varying vec3 roomPoint;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec3 p=roomPoint;'+pattern);
    };
    material.customProgramCacheKey=()=>String(color);
  }
  scene.add(new T.Mesh(mergeGeometries(parts),material));
  parts.forEach(g=>g.dispose());
}
batches.clear();
let yaw=0,pitch=0,placeName='door';
const views={door:[0,1.72,13.15,.13],altar:[0,1.75,-6.1,.31],choir:[0,5.55,14.12,-.095]};
function draw(){
  camera.rotation.order='YXZ';camera.rotation.set(pitch,yaw,0,'YXZ');
  renderer.render(scene,camera);
}
function select(name){
  placeName=name;
  const [x,y,z,tilt]=views[name];
  camera.position.set(x,y,z);yaw=0;pitch=tilt;
  document.querySelectorAll('[data-place]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.place===name)));
  draw();
}
function walk(amount){
  if(placeName==='choir')select('door');
  camera.position.z=T.MathUtils.clamp(camera.position.z+amount,-9.35,15.85);
  document.querySelectorAll('[data-place]').forEach(b=>b.setAttribute('aria-pressed','false'));
  draw();
}
document.querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>select(b.dataset.place));
document.querySelector('#forward').onclick=()=>walk(-1.25);
document.querySelector('#back').onclick=()=>walk(1.25);
window.addEventListener('keydown',e=>{
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();
  if(e.key==='ArrowUp'||e.key==='ArrowDown')walk(e.key==='ArrowUp'?-.48:.48);
  else{yaw+=e.key==='ArrowLeft'?.09:-.09;draw()}
});
let drag;
canvas.onpointerdown=e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  yaw-=(e.clientX-drag.x)*.005;
  pitch=T.MathUtils.clamp(pitch-(e.clientY-drag.y)*.005,-1.45,1.48);
  drag.x=e.clientX;drag.y=e.clientY;draw();
};
canvas.onlostpointercapture=()=>{drag=null};
function resize(){
  renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
  camera.aspect=canvas.clientWidth/canvas.clientHeight;camera.updateProjectionMatrix();draw();
}
select('door');resize();new ResizeObserver(resize).observe(canvas);
status.hidden=true;
