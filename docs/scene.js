import * as T from 'three';
import {OrbitControls} from './vendor/OrbitControls.js';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';

const canvas = document.querySelector('canvas');
const status = document.querySelector('#status');
let renderer;
try {
  renderer = new T.WebGLRenderer({canvas, antialias:true});
} catch (error) {
  status.textContent = 'Trình duyệt cần hỗ trợ WebGL để hiển thị mô hình.';
  throw error;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene();
scene.background = new T.Color(0xe4eae3);
scene.fog = new T.FogExp2(0xe4eae3,.004);
const camera = new T.PerspectiveCamera(38,1,.2,450);
const controls = new OrbitControls(camera,canvas);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI*.485;
controls.minDistance = 18;
controls.maxDistance = 190;
controls.enablePan = false;
scene.add(new T.HemisphereLight(0xfffaf0,0xb0bcab,2));
const sun = new T.DirectionalLight(0xffe7c4,2.35);
sun.position.set(-38,65,40);
sun.castShadow = true;
Object.assign(sun.shadow.camera,{left:-62,right:62,top:62,bottom:-62,far:180});
sun.shadow.mapSize.set(2048,2048);
sun.shadow.normalBias = .035;
scene.add(sun);

// Batch the static architecture by finish so detailed mouldings remain inexpensive.
const batches = new Map();
function place(geometry,x,y,z,color,ry=0,rz=0) {
  geometry.rotateZ(rz).rotateY(ry).translate(x,y,z);
  const triangles = geometry.index ? geometry.toNonIndexed() : geometry;
  triangles.deleteAttribute('uv');
  if (!batches.has(color)) batches.set(color,[]);
  batches.get(color).push(triangles);
}
const box=(x,y,z,w,h,d,c,ry=0)=>place(new T.BoxGeometry(w,h,d),x,y,z,c,ry);
const pillar=(x,y,z,top,base,h,c,n=10)=>place(new T.CylinderGeometry(top,base,h,n),x,y,z,c);
const cream=0xefddbc, trim=0xffefd5, stone=0xb3a48c, tile=0xa75138, dark=0x454541;
function roof(x,y,z,w,d,rise,color,ry=0) {
  const shape=new T.Shape();
  shape.moveTo(-w/2,0); shape.lineTo(0,rise); shape.lineTo(w/2,0); shape.closePath();
  const g=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}).translate(0,0,-d/2);
  place(g,x,y,z,color,ry);
}
function arch(x,base,z,w,h,color,ry=0) {
  const s=new T.Shape(), r=w/2;
  s.moveTo(-r,0); s.lineTo(r,0); s.lineTo(r,h-r);
  s.absarc(0,h-r,r,0,Math.PI,false); s.closePath();
  place(new T.ShapeGeometry(s),x,base,z,color,ry);
}
function opening(x,y,z,w,h,ry=0,fill=dark) {
  arch(x,y,z,w,h,trim,ry);
  arch(x+.035*Math.sin(ry),y+.08,z+.035*Math.cos(ry),w*.73,h-.35,fill,ry);
}
function cross(x,y,z,size) {
  box(x,y+size*.5,z,size*.085,size,.13,dark);
  box(x,y+size*.66,z,size*.59,size*.082,.14,dark);
}
// Raised nave, lower side aisles and perpendicular transept.
box(0,.22,0,15,.44,30,stone);
box(0,4,0,8,8,29,cream);
roof(0,8,0,8.8,29.6,3.2,tile);
box(0,2.9,-6,17,5.8,6.5,cream);
roof(0,5.8,-6,7,17.5,2.45,tile,Math.PI/2);
for(const side of [-1,1]) {
  box(side*5.2,2.5,0,3.4,5,28,cream);
  roof(side*5.2,5,0,3.8,28.8,1.5,tile);
  for(const z of [-12,-1,3,7,11]) {
    opening(side*6.93,1.5,z,1.75,3,side*Math.PI/2);
    box(side*6.98,2.45,z-1.55,.5,4.9,.5,trim);
    opening(side*4.02,6.55,z,1.2,1.3,side*Math.PI/2);
  }
}
roof(0,8,14.58,8.4,.4,3.2,trim);
cross(0,11.1,14.6,1.5);
opening(0,.4,14.54,4.5,5.5,0,0x604b3b);
place(new T.TorusGeometry(.88,.16,8,32),0,7.1,14.62,trim);
place(new T.CircleGeometry(.78,32),0,7.1,14.6,0x526a68);
for(let i=0;i<3;i++) box(0,.09+i*.13,15.8-i*.42,5.7-i*.2,.18+i*.24,1.6,stone);
for(const x of [-5.5,5.5]) {
  const z=13;
  box(x,5.6,z,4.5,11.2,4.6,cream);
  box(x,13.1,z,3.94,4.2,4.05,cream);
  for(const y of [.5,5.9,10.9,11.3,15.15]) box(x,y,z,4.82,.28,4.9,trim);
  opening(x,.4,15.32,2.6,4.65,0,0x61503f);
  opening(x,6.6,15.32,2.25,3.55);
  for(let k=0;k<4;k++){
    const a=k*Math.PI/2;
    opening(x+2.04*Math.sin(a),11.65,z+2.04*Math.cos(a),2.1,3.25,a);
  }
  for(const dx of [-1.86,1.86]) for(const dz of [-1.88,1.88]) {
    box(x+dx,5.7,z+dz,.6,11.4,.64,trim);
    pillar(x+dx,13.25,z+dz,.23,.32,3.9,trim,8);
    pillar(x+dx,15.9,z+dz,0,.42,1.35,stone,8);
  }
  pillar(x,18.8,z,.12,2.45,7.2,tile,8);
  pillar(x,22.53,z,.26,.26,.34,stone);
  cross(x,22.7,z,1.65);
}

// Village blocks surround a paved forecourt and planted parish garden.
box(0,-1.35,0,86,2.2,80,0xb8a588);
box(0,-.22,0,86,.42,80,0x93aa79);
box(0,.01,6,29,.1,48,0xc7b6a1);
for(const x of [-18,18]) box(x,.01,0,3,.12,79,0xa7a79c);
for(const z of [-23,31]) box(0,.02,z,85.8,.12,3.4,0xa7a79c);
let seed=315;
function random(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
function tree(x,z,s) {
  pillar(x,s*1.2,z,.14*s,.23*s,2.4*s,0x806a4d);
  const foliage=[0x648657,0x80985e,0x557e5e];
  for(let k=0;k<3;k++){
    const g=new T.IcosahedronGeometry(s*(1.15+random()*.45),1);
    g.scale(1,1.25,.94);
    place(g,x+Math.cos(k*2)*s*.6,s*(2.5+k*.33),z+Math.sin(k*2)*s*.6,foliage[Math.floor(random()*3)]);
  }
}
for(const x of [-12,12]) for(let z=-15;z<=26;z+=8){
  box(x,.13,z,3.8,.22,5.5,0x829367);
  tree(x,z,1.05+random()*.35);
}
const roofs=[0xa95f49,0x7b8883,0x748f91,0x9a6552];
for(const x of [-36,-25,-12,0,12,25,36]) for(const z of [-32,-15,-3,10,22]){
  if(Math.abs(x)<20 && z>-20) continue;
  const w=4+random()*2.4,d=5+random()*2.8,h=2.6+random()*2.8;
  box(x,h/2,z,w,h,d,random()>.5?0xe2d6b9:0xe0ded1);
  roof(x,h,z,w+.5,d+.5,1.7,roofs[Math.floor(random()*4)]);
  box(x,h*.3,z+d/2+.02,.95,h*.6,.1,0x776b57);
  for(const side of [-1,1]) box(x+side*w*.31,h*.55,z+d/2+.02,.85,1,.1,0x6a817e);
  tree(x+3.6,z+3.5,.83+random()*.38);
}
for(const x of [-14.6,14.6]) box(x,.46,5,.32,.92,49,cream);
for(const side of [-1,1]){
  box(side*9.4,.45,29.5,10.4,.9,.38,cream);
  for(const x of [4,14.6]){box(side*x,1,29.5,.72,2,.72,trim);pillar(side*x,2.1,29.5,.12,.53,.35,tile,4)}
}
for(const [color,parts] of batches){
  const mesh=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({color,roughness:.92,flatShading:true}));
  mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);
  parts.forEach(g=>g.dispose());
}
batches.clear();
const floor=new T.Mesh(new T.PlaneGeometry(1500,1500),new T.MeshStandardMaterial({color:0xd5dfd2}));
floor.rotation.x=-Math.PI/2;floor.position.y=-2.49;floor.receiveShadow=true;scene.add(floor);
const views={overview:[49,43,69],front:[6,14,55],top:[1,100,15]};
function view(name){
  controls.target.set(0,name==='front'?9:3,name==='front'?11:0);
  camera.position.fromArray(views[name]);
  if(canvas.clientWidth<canvas.clientHeight) camera.position.sub(controls.target).multiplyScalar(1.38).add(controls.target);
  controls.update();
  document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===name)));
}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>view(b.dataset.view));
controls.addEventListener('start',()=>document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed','false')));
function zoom(factor){
  const v=camera.position.clone().sub(controls.target);
  camera.position.copy(controls.target).add(v.setLength(T.MathUtils.clamp(v.length()*factor,controls.minDistance,controls.maxDistance)));
  controls.update();
}
document.querySelector('#in').onclick=()=>zoom(.82);
document.querySelector('#out').onclick=()=>zoom(1.22);
new ResizeObserver(()=>{renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);camera.aspect=canvas.clientWidth/canvas.clientHeight;camera.updateProjectionMatrix()}).observe(canvas);
view('overview');
renderer.setAnimationLoop(()=>{controls.update();renderer.render(scene,camera);status.hidden=true});
