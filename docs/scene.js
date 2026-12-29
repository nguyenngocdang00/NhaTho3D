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
scene.background = new T.Color(0xd7e5f1);
scene.fog = new T.FogExp2(0xd7e5f1,.004);
const camera = new T.PerspectiveCamera(38,1,.2,450);
const controls = new OrbitControls(camera,canvas);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI*.485;
controls.minDistance = 18;
controls.maxDistance = 190;
controls.enablePan = false;
scene.add(new T.HemisphereLight(0xfffaf0,0xa4b1af,1.72));
const sun = new T.DirectionalLight(0xfff0df,1.85);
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
  if(color===tile){
    const uv=triangles.attributes.uv, p=triangles.attributes.position, n=triangles.attributes.normal;
    for(let i=0;i<p.count;i++){
      const along=Math.abs(n.getX(i))>Math.abs(n.getZ(i))?p.getZ(i):p.getX(i);
      uv.setXY(i,along,p.getY(i)*1.5);
    }
  }else triangles.deleteAttribute('uv');
  if (!batches.has(color)) batches.set(color,[]);
  batches.get(color).push(triangles);
}
const box=(x,y,z,w,h,d,c,ry=0)=>place(new T.BoxGeometry(w,h,d),x,y,z,c,ry);
const pillar=(x,y,z,top,base,h,c,n=10)=>place(new T.CylinderGeometry(top,base,h,n),x,y,z,c);
function roof(x,y,z,w,d,rise,color,ry=0) {
  const shape=new T.Shape();
  shape.moveTo(-w/2,0); shape.lineTo(0,rise); shape.lineTo(w/2,0); shape.closePath();
  const g=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}).translate(0,0,-d/2);
  place(g,x,y,z,color,ry);
}
const wall=0xc4d7e6, white=0xf0f2ef, mould=0x95aec3, tile=0xc16644, wood=0x683b32;
const brass=0x997746, iron=0x493b32;
function dome(x,y,z,r,color,scale=[1,1,1]){
  place(new T.SphereGeometry(r,12,8).scale(...scale),x,y,z,color);
}
function rib(x,y,z,r,t,color,ry=0,angle=Math.PI*2){
  place(new T.TorusGeometry(r,t,5,32,angle),x,y,z,color,ry);
}
function bar(a,b,r,color){
  const start=new T.Vector3(...a), end=new T.Vector3(...b), delta=end.clone().sub(start);
  const g=new T.CylinderGeometry(r,r,delta.length(),6);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize()));
  const mid=start.lerp(end,.5); place(g,mid.x,mid.y,mid.z,color);
}
function arch(x,y,z,w,h,c,a=0){
  const s=new T.Shape(),r=w/2;
  s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,h-r);s.absarc(0,h-r,r,0,Math.PI);s.closePath();
  place(new T.ShapeGeometry(s),x,y,z,c,a);
}
// Local facade coordinates allow the same carved surrounds on all four elevations.
function panel(x,y,z,w,h,a,shutters=true){
  const dx=Math.sin(a),dz=Math.cos(a);
  arch(x,y,z,w,h,mould,a);
  arch(x+.03*dx,y+.09,z+.03*dz,w-.17,h-.22,white,a);
  arch(x+.06*dx,y+.18,z+.06*dz,w-.44,h-.45,shutters?0xcad6db:wood,a);
  if(shutters){
    for(let j=.35;j<h-w*.55;j+=.33)
      box(x+.085*dx,y+j,z+.085*dz,w-.5,.18,.11,white,a);
    box(x+.14*dx,y+h*.42,z+.14*dz,.1,h*.74,.09,white,a);
  }
}
function rose(x,y,z,r,a=0){
  const dx=Math.sin(a),dz=Math.cos(a);
  place(new T.CircleGeometry(r,20),x,y,z,0x546976,a);
  rib(x+dx*.03,y,z+dz*.03,r,.085,white,a);
  for(let i=0;i<6;i++){
    const t=i*Math.PI/3,u=Math.cos(t)*r*.49;
    rib(x+u*Math.cos(a)+dx*.055,y+Math.sin(t)*r*.49,z-u*Math.sin(a)+dz*.055,r*.29,r*.065,white,a);
  }
}
function cross(x,y,z,size){
  box(x,y+size*.5,z,size*.075,size,.095,white);
  box(x,y+size*.62,z,size*.57,size*.075,.1,white);
}
box(0,7.2,-1,9.4,14.4,30,wall);
roof(0,14.4,-1,9.9,30.6,3.8,tile);
box(0,7.2,-13,16.6,14.4,6.6,wall);
roof(0,14.4,-13,7,17,3.6,tile,Math.PI/2);
pillar(0,7.1,-16,4.25,4.25,14.2,wall,8);
pillar(0,15.8,-16,.1,4.55,3.4,tile,8);
for(const s of [-1,1]){
  // Single sloping aisle roofs tuck under the clerestory.
  box(s*6.2,3.85,1.9,3.2,7.7,23.4,wall);
  place(new T.BoxGeometry(4.15,.24,23.9),s*6.15,8.88,1.9,tile,0,-s*.61);
  for(let z=-8.1;z<13;z+=3.55){
    panel(s*7.82,.45,z,2,4.25,s*Math.PI/2,false);
    rose(s*7.84,5.75,z,.55,s*Math.PI/2);
    rib(s*7.84,5.6,z,1.52,.12,white,s*Math.PI/2,Math.PI);
    box(s*7.85,3.25,z-1.59,.42,6.5,.34,mould);
    panel(s*4.72,10.65,z,2.05,3.2,s*Math.PI/2);
    rib(s*4.75,12.42,z,1.58,.12,white,s*Math.PI/2,Math.PI);
  }
  for(const z of [-14.8,-11.4]) panel(s*8.32,9.4,z,2.2,4.4,s*Math.PI/2);
}
roof(0,14.4,14.27,9.6,.14,3.6,wall);
for(const s of [-1,1])bar([0,18.12,14.36],[s*4.85,14.45,14.36],.13,white);
// The front photograph shows a quatrefoil behind the outstretched arms,
// surrounded by a round moulding. The bracket drops almost to the porch roof.
const medallionY=13.38;
box(0,medallionY,14.39,8.18,.11,.15,mould);
box(0,16.27,14.39,.13,3.28,.14,mould);
place(new T.CircleGeometry(1.57,72),0,medallionY,14.5,wall);
rib(0,medallionY,14.52,1.56,.085,mould);
rib(0,medallionY,14.57,1.47,.055,white);
const quatrefoil=new T.Shape();
const outline=[];
for(let i=0;i<=128;i++){
  const a=i*Math.PI/64,r=.87+.19*Math.cos(4*a);
  const x=r*Math.cos(a),y=r*Math.sin(a);
  if(i===0)quatrefoil.moveTo(x,y);else quatrefoil.lineTo(x,y);
  outline.push(new T.Vector3(x,y,0));
}
place(new T.ShapeGeometry(quatrefoil),0,medallionY,14.59,0x778d9a);
place(new T.TubeGeometry(new T.CatmullRomCurve3(outline.slice(0,-1),true),96,.075,8,true),0,medallionY,14.64,white);
for(const x of [-2.51,2.51])for(const y of [11.74,15.04])rose(x,y,14.4,.27);
cross(0,17.9,14.18,1.2);
const stoneLight=0xede8db, stoneShadow=0xc6c5bd, statueZ=15.02;
pillar(0,9.88,14.72,.31,.14,1.22,mould,8);
pillar(0,10.69,14.77,.49,.29,.42,white,8);
pillar(0,10.99,14.83,.58,.46,.19,mould,8);
pillar(0,11.17,14.84,.51,.57,.17,white,8);
// Elliptical courses vary the hem, knees, waist and shoulders. Low relief
// folds remain visible around the back when the visitor orbits the figure.
function drapery(courses,folds,amplitude){
  const vertices=[],indices=[],segments=56;
  for(let row=0;row<courses.length;row++){
    const [y,rx,rz,cx,cz]=courses[row];
    for(let i=0;i<segments;i++){
      const a=i*2*Math.PI/segments;
      const ripple=1+amplitude*Math.cos(folds*a+y*.95);
      vertices.push(cx+rx*ripple*Math.cos(a),y,cz+rz*ripple*Math.sin(a));
      if(row===0)continue;
      const b=row*segments+i,n=row*segments+(i+1)%segments;
      indices.push(b-segments,b,n,n,n-segments,b-segments);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setIndex(indices);g.computeVertexNormals();return g;
}
const robe=drapery([[0,.32,.21,.01,0],[.08,.34,.21,0,0],[.26,.29,.19,.015,0],
  [.61,.23,.17,.026,.008],[.98,.21,.145,.016,0],[1.18,.205,.14,0,0],
  [1.38,.265,.17,0,0],[1.56,.33,.16,0,-.01],[1.64,.24,.14,0,0],
  [1.7,.11,.095,0,0]],10,.105);
place(robe,0,11.29,statueZ,stoneLight);
function detail(points,r,color){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  place(new T.TubeGeometry(curve,16,r,7,false),0,11.29,statueZ,color);
}
for(const s of [-1,1]){
  dome(s*.14,11.32,statueZ+.12,.12,stoneLight,[1,.48,1.33]);
  // Bell sleeves widen toward the wrist, with a narrow hand beyond each cuff.
  const sleeve=drapery([[0,.16,.14,0,0],[.16,.176,.15,0,0],[.42,.14,.12,0,0],
    [.65,.125,.112,0,0],[.73,.17,.14,0,0]],7,.065);
  place(sleeve,s*.22,12.83,statueZ,stoneLight,0,-s*1.38);
  dome(s*.997,12.987,statueZ+.014,.115,stoneLight,[1.25,.51,.69]);
  for(let k=0;k<4;k++)detail([[s*1.035,1.699+k*.011,.06-k*.027],
    [s*(1.16-.018*Math.abs(k-1)),1.72+k*.012,.059-k*.026]],.014,stoneLight);
  detail([[s*.99,1.71,.076],[s*1.045,1.785,.109]],.025,stoneLight);
}
// Modelling the hair and beard in the same pale stone keeps the face legible in raking light.
dome(0,13.03,statueZ,.119,stoneLight,[.81,1.15,.81]);
dome(0,13.225,statueZ-.034,.187,stoneShadow,[.91,1.22,.79]);
dome(0,13.215,statueZ+.061,.153,stoneLight,[.9,1.22,.76]);
for(const s of [-1,1]){
  dome(s*.132,13.15,statueZ+.012,.077,stoneShadow,[.6,1.9,.86]);
  detail([[s*.022,1.954,.17],[s*.064,1.968,.168],[s*.098,1.955,.146]],.012,stoneShadow);
  detail([[s*.027,1.931,.174],[s*.057,1.94,.176],[s*.084,1.934,.158]],.006,stoneShadow);
  detail([[s*.054,2.116,.104],[s*.119,2.064,.088],[s*.143,1.97,.074],
    [s*.135,1.876,.076],[s*.161,1.812,.045]],.017,stoneShadow);
  detail([[s*.108,1.935,.116],[s*.103,1.858,.137],[s*.066,1.81,.154],[0,1.78,.139]],.022,stoneShadow);
}
dome(0,13.195,statueZ+.171,.035,stoneLight,[.74,1.36,.94]);
dome(0,13.098,statueZ+.115,.093,stoneShadow,[1,.85,.54]);
detail([[-.042,1.857,.163],[0,1.851,.177],[.042,1.857,.163]],.007,stoneLight);
detail([[-.21,1.57,.12],[-.085,1.33,.169],[.12,1.16,.127],[.19,1.11,.06]],.036,white);
detail([[.18,1.1,.071],[.09,.81,.173],[-.08,.47,.176],[-.2,.12,.161]],.026,white);
for(let i=0;i<5;i++)box(0,.10+i*.17,17,16.55-i*.38,.19,8.8-i*.42,0x899599);
box(0,.91,16.95,14.95,.17,7.14,0xac6049);
for(const x of [-2.68,0,2.68])panel(x,.97,14.04,2.4,4.95,0,false);
for(const x of [-3.9,-1.8,1.8,3.9]){
  box(x,3.16,16.4,.42,4.5,.55,wall);
  box(x,1.18,16.4,.58,.55,.73,brass);
  box(x,5.35,16.4,.59,.3,.73,white);
}
box(0,5.62,15.3,8.65,.43,2.95,white);
const vault=new T.CylinderGeometry(2.45,2.45,2.85,28,1,true,0,Math.PI).rotateZ(Math.PI/2).rotateY(Math.PI/2);
place(vault,0,5.8,15.44,wall);
rib(0,5.8,16.91,2.46,.16,white,0,Math.PI);
for(const radius of [1.02,1.23])rib(0,5.82,14.22,radius,.065,white,0,Math.PI);
for(let i=1;i<8;i++){
  const a=i*Math.PI/8;
  bar([0,5.82,14.26],[1.2*Math.cos(a),5.82+1.2*Math.sin(a),14.26],.035,white);
}
for(const x of [-5.94,5.94]){
  const z=13.08,w=3.6;
  box(x,12.55,z,w,25.1,w,wall);
  for(const y of [.45,4.2,9.65,14.85,20,25.05]){
    box(x,y,z,w+.35,.21,w+.35,mould);
    box(x,y+.14,z,w+.48,.13,w+.48,white);
  }
  for(const a of [0,Math.PI/2,Math.PI,-Math.PI/2]){
    const dx=Math.sin(a),dz=Math.cos(a),fx=x+1.82*dx,fz=z+1.82*dz;
    panel(fx,.38,fz,1.67,2.8,a,false);
    rose(fx+.04*dx,3.55,fz+.04*dz,.4,a);
    for(const y of [4.7,10.18,15.4,20.56]){
      panel(fx,y,fz,2.18,4.06,a);
      rose(fx+.12*dx,y+3.39,fz+.12*dz,.24,a);
    }
    for(const u of [-1.5,1.5]){
      const px=fx+u*dz,pz=fz-u*dx;
      box(px,12.65,pz,.23,24.8,.22,mould,a);
    }
  }
  // Open lantern, corner pinnacles and orange octagonal spire.
  for(const dx of [-1.42,1.42])for(const dz of [-1.42,1.42]){
    pillar(x+dx,26.65,z+dz,.25,.32,3.1,white,8);
    pillar(x+dx,28.91,z+dz,0,.39,1.5,mould,8);
  }
  for(const a of [0,Math.PI/2,Math.PI,-Math.PI/2]){
    const fx=x+1.3*Math.sin(a),fz=z+1.3*Math.cos(a);
    arch(x+1.92*Math.sin(a),25.34,z+1.92*Math.cos(a),1.36,2.73,0x454746,a);
    rib(x+1.94*Math.sin(a),27.38,z+1.94*Math.cos(a),.68,.14,white,a,Math.PI);
    for(const u of [-.68,.68])pillar(x+1.94*Math.sin(a)+u*Math.cos(a),26.37,z+1.94*Math.cos(a)-u*Math.sin(a),.115,.15,2.02,white);
    rib(fx,27.3,fz,.8,.16,white,a,Math.PI);
    for(const u of [-.8,.8])pillar(fx+u*Math.cos(a),26.28,fz-u*Math.sin(a),.15,.18,2.1,white);
  }
  pillar(x,26.9,z,.75,.45,.78,0x695e51);
  pillar(x,30.68,z,.19,1.96,8.4,tile,8);
  dome(x,35.2,z,.44,0xc0c1b9);
  cross(x,35.52,z,2.44);
}
let seed=831;
function random(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
const pick=values=>values[Math.floor(random()*values.length)];
box(0,-.3,0,175,.55,157,0x839678);
box(2,.01,7,26,.14,53,0xbabbb4);
box(-10.6,.04,-1,2.3,.15,65,0x969995);
box(0,.04,34,175,.16,3.4,0x969995);
for(const x of [-55,-31,27,59])box(x,.01,0,2.35,.11,157,0x989d9b);
for(const z of [-48,-21,50])box(0,.01,z,175,.11,2.3,0x989d9b);
function tree(x,z,h){
  const bark=0x716554;
  pillar(x,h*.27,z,.13,.27,h*.54,bark);
  for(let i=0;i<8;i++){
    const a=random()*Math.PI*2,spread=h*(.07+random()*.19);
    const tx=x+Math.cos(a)*spread,tz=z+Math.sin(a)*spread,ty=h*(.64+random()*.27);
    if(i<4)bar([x,h*.37,z],[tx,ty,tz],.12,bark);
    const g=new T.IcosahedronGeometry(h*(.17+random()*.084),1).scale(1.1,.92,1);
    place(g,tx,ty,tz,pick([0x456c47,0x587e47,0x709154,0x507542]));
  }
}
for(const [x,z,h] of [[-7.7,29.5,7],[8.5,30.4,8.3],[-9.6,23.5,5.5],[12,7.1,6.1],[12,-8.2,5],[11,-16.2,4.8],[-10,6.4,4.3]])tree(x,z,h);
const gateZ=32.14;
for(const s of [-1,1]){
  const end=s<0?10:14;
  box(s*(end+2.8)/2,.36,gateZ,end-2.8,.7,.28,0xbd907d);
  box(s*(end+2.8)/2,1.55,gateZ,end-2.8,.11,.15,iron);
  for(let u=2.85;u<end;u+=.31)box(s*u,1.14,gateZ,.06,.89,.08,brass);
  for(const u of [2.8,end]){
    box(s*u,1.1,gateZ,.46,2.2,.47,0xd2b79a);
    dome(s*u,2.32,gateZ,.2,white);
  }
}
for(const radius of [2.62,2.87]){
  rib(0,1.56,gateZ,radius,.1,iron,0,Math.PI);
}
for(let i=0;i<19;i++){
  const a=i*Math.PI/18;
  dome(Math.cos(a)*2.76,1.56+Math.sin(a)*2.76,gateZ,.095,brass);
}
// Festival pennants follow the lines visible above the entrance court.
for(const end of [-8,0,8]){
  const start=[0,16.3,14.7],finish=[end,2.7,31.7];
  bar(start,finish,.018,0x838077);
  for(let i=1;i<22;i++){
    const t=i/22,v=new T.Vector3(...start).lerp(new T.Vector3(...finish),t);
    const g=new T.ConeGeometry(.13,.32,3).rotateZ(Math.PI);
    place(g,v.x,v.y-.12,v.z,pick([0xb34b41,0xd5ab46,0xe5ded0,0x587e88]));
  }
}
const plaster=[0xe0ded4,0xcad3d0,0xcebeb7,0xf0e7d6,0xb6c9c7];
const metal=[0x719299,0x889592,0x687b83,0x8e9d94];
function house(x,z,w,d,h,style,color=pick(plaster)){
  box(x,h/2,z,w,h,d,color);
  if(style==='flat'){
    box(x,h+.13,z,w+.28,.26,d+.28,0xb4bfbd);
    for(const s of [-1,1])box(x+s*w*.49,h+.38,z,.14,.5,d, color);
    pillar(x+w*.25,h+.64,z-d*.22,.5,.5,1.1,0xb2c2c3,12);
  }else roof(x,h,z,w+.42,d+.42,Math.min(2.3,w*.33),style==='tile'?tile:pick(metal));
  const floors=Math.max(1,Math.round(h/2.8));
  for(let f=0;f<floors;f++){
    const y=(f+.48)*h/floors;
    for(const u of [-.29,0,.29])box(x+w*u,y,z+d*.5+.025,w*.18,1.28,.08,0x55767a);
    for(const u of [-.29,.08,.33])box(x+w*.5+.025,y,z+d*u,.08,1.16,.85,0x768f90);
    if(f>0){
      box(x,f*h/floors+.05,z+d*.5,w+.23,.19,1,white);
      box(x,f*h/floors+.63,z+d*.5+.43,w,.14,.09,white);
      for(const u of [-.45,-.2,0,.2,.45])box(x+w*u,f*h/floors+.39,z+d*.5+.43,.08,.6,.08,white);
    }
  }
}
// Forecourt landmarks placed individually from the two overhead photographs.
house(-15.6,10.6,7.6,8.6,9.5,'flat',0xc8dca8);
box(-15.6,9.75,10.6,7,.18,8,0xb14e43);
house(17.1,23.4,4.4,17.1,4.9,'tile',0xe6ded0);
house(22.4,24.4,4.5,13.7,6.3,'tile');
house(18.8,-17.6,6.7,13.2,9.9,'tile');
box(18.8,6.3,-2.8,7.5,12.6,13.6,0xad8e81);
for(let level=0;level<=4;level++){
  box(18.8,level*3.15+.1,-2.8,7.9,.27,13.95,0xc3c1b9);
  if(level===4)break;
  for(const z of [-8.35,-5.5,-2.65,.2,3]){
    arch(15.02,level*3.15+.37,z,2.35,2.55,0x615d59,-Math.PI/2);
    box(15.01,level*3.15+1.6,z-1.27,.23,3.2,.27,0xc8c5ba);
  }
}
for(const x of [10.5,14.05])for(const z of [-14.1,-2.1])pillar(x,1.8,z,.065,.065,3.6,white);
roof(12.27,3.6,-8.1,4.6,13.6,1.15,0xc5cbd0);
for(const x of [-72,-61,-49,-37,-26,-15,0,10,20,31,42,53,65,76]){
  for(const z of [-67,-54,-40,-28,-15,-2,11,24,43,56,69]){
    if(x>=-19&&x<=24&&z>=-20&&z<=32)continue;
    const hx=x+random()*2-1,hz=z+random()*2-1,w=4+random()*3.6,d=6+random()*4.3;
    house(hx,hz,w,d,2.7+Math.floor(random()*3)*2.7,pick(['flat','flat','tile','tile','metal']));
    if(random()>.55)tree(hx+w*.65,hz-d*.33,3.8+random()*2.7);
  }
}
for(const [x,z] of [[-15,-15],[-17,-3],[-16,23]])house(x,z,5.3,8.2,3.8,'tile');
for(let x=-160;x<160;x+=13)for(let z=-162;z<-80;z+=9)
  box(x,-.17,z,12.7,.21,8.7,pick([0xa3ab67,0x849c62,0xc3bb7d,0x97ab77]));
for(let i=0;i<24;i++){
  const a=i*Math.PI/12,r=210+random()*24;
  const g=new T.IcosahedronGeometry(1,2).scale(54+random()*28,7+random()*11,38);
  place(g,Math.sin(a)*r,-8,Math.cos(a)*r,0x91a6ac);
}
const swatch=document.createElement('canvas');
swatch.width=swatch.height=96;
const paint=swatch.getContext('2d');
paint.fillStyle='#b88671';paint.fillRect(0,0,96,96);
for(let row=0;row<6;row++)for(let col=-1;col<6;col++){
  const tone=Math.floor(212+random()*38);
  paint.fillStyle='rgb('+tone+','+(tone-11)+','+(tone-18)+')';
  paint.fillRect(col*16+(row%2)*8,row*16,15,14);
}
const clay=new T.CanvasTexture(swatch);
clay.wrapS=clay.wrapT=T.RepeatWrapping;
clay.colorSpace=T.SRGBColorSpace;
clay.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
for(const [color,parts] of batches){
  const mesh=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({color,map:color===tile?clay:null,roughness:.92,flatShading:color!==stoneLight&&color!==stoneShadow}));
  mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);
  parts.forEach(g=>g.dispose());
}
batches.clear();
const floor=new T.Mesh(new T.PlaneGeometry(1500,1500),new T.MeshStandardMaterial({color:0xd5dfd2}));
floor.rotation.x=-Math.PI/2;floor.position.y=-.63;floor.receiveShadow=true;scene.add(floor);
const views={overview:[35,37,76],front:[0,26,89],top:[.1,97,15],statue:[.72,13.05,21.8]};
function view(name){
  controls.target.set(0,name==='top'?4:14,name==='front'?14:5);
  if(name==='front')controls.target.y=17.4;
  controls.minDistance=name==='statue'?2.15:18;
  if(name==='statue')controls.target.set(0,12.75,14.95);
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
