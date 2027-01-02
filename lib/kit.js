// 모든 편이 함께 쓰는 도구: 렌더러, 재질, 꼬마 연구원(hero), 구름, 조명, 카메라
import * as T from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const W=window.RW||720,H=window.RH||1280;
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(W,H);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=.92;document.body.append(R.domElement);
const env=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;
const M=(c,r=.55,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:r,...o});
const mesh=(g,m,p=[0,0,0],par)=>{const x=new T.Mesh(g,m);x.position.set(...p);x.castShadow=!m.transparent;x.receiveShadow=!m.transparent;par&&par.add(x);return x};
const sph=(r,m,p,par,s=[1,1,1])=>{const x=mesh(new T.SphereGeometry(r,32,24),m,p,par);x.scale.set(...s);return x};
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ez=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k,pop=x=>{x=cl(x);return 1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2)};
const mV=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
function rr(w,h,r,P=T.Shape){const s=new P(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-Math.PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,Math.PI/2);s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,Math.PI/2,Math.PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,Math.PI,1.5*Math.PI);return s}
function gradTex(stops,horiz){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),q=horiz?g.createLinearGradient(0,0,256,0):g.createLinearGradient(0,0,0,256);stops.forEach(([a,b])=>q.addColorStop(a,b));g.fillStyle=q;g.fillRect(0,0,256,256);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
function textSprite(s,c,z=1){const k=document.createElement('canvas');k.width=k.height=256;const g=k.getContext('2d');g.font='900 200px Hans';g.textAlign='center';g.textBaseline='middle';g.lineWidth=26;g.strokeStyle='#101626';g.lineJoin='round';g.strokeText(s,128,135);g.fillStyle=c;g.fillText(s,128,135);const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;const p=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false}));p.scale.set(z,z,1);p.renderOrder=9;return p}
const WHITE=M(0xffffff,.35,{clearcoat:.6}),BLACK=M(0x15161c,.2,{clearcoat:1}),SKIN=M(0xffa52e,.5,{sheen:1,sheenColor:new T.Color(0xffe0a0)}),COAT=M(0xf6f8ff,.75),RED=M(0xe5483f,.5),MOUTH=M(0x7a1f2b,.6),PINK=M(0xff7f7a,.6),TEAL=M(0x22b8b0,.45);
// ---- 연구원 캐릭터
function hero(){const g=new T.Group(),b=new T.Group();g.add(b);
 sph(.5,SKIN,[0,.92,0],b,[1,1.02,.94]);
 const pts=[];for(let i=0;i<=16;i++){const k=i/16;pts.push(new T.Vector2(mix(.47,.36,Math.pow(k,1.6)),k*.55+.2))}
 mesh(new T.LatheGeometry(pts,40),(()=>{const m=COAT.clone();m.side=T.DoubleSide;return m})(),[0,0,0],b);
 sph(.44,SKIN,[0,.4,0],b,[.92,.6,.92]);
 [.32,.46,.6].forEach(y=>sph(.028,TEAL,[0,y,.475-(y-.3)*.17],b));
 const tie=mesh(new T.ConeGeometry(.07,.2,4),RED,[0,.68,.41],b);tie.rotation.x=.2;
 const E=[],P=[],B=[],L=[];
 for(const s of[-1,1]){const e=new T.Group();e.position.set(s*.19,1.02,.4);b.add(e);sph(.155,WHITE,[0,0,0],e,[1,1.12,.6]);const p=new T.Group();e.add(p);sph(.075,BLACK,[0,0,.075],p,[1,1.1,.5]);sph(.024,M(0xffffff,.1,{emissive:0xffffff,emissiveIntensity:.6}),[.025,.035,.115],p);
  const ring=mesh(new T.TorusGeometry(.185,.022,12,40),BLACK,[0,0,.07],e);const br=mesh(new T.CapsuleGeometry(.024,.15,6,12),M(0x7a4313),[0,.25,.07],e);br.rotation.z=Math.PI/2;const lid=sph(.162,SKIN,[0,0,0],e,[1,1.12,.62]);lid.visible=false;E.push(e);P.push(p);B.push(br);L.push(lid);
  sph(.07,PINK,[s*.34,.85,.33],b,[1,.6,.4])}
 mesh(new T.CylinderGeometry(.018,.018,.05),BLACK,[0,1.02,.49],b).rotation.z=Math.PI/2;
 const mo=sph(.1,MOUTH,[0,.8,.455],b,[1,.5,.3]);
 const hair=new T.Group();hair.position.set(0,1.4,0);b.add(hair);[-.5,0,.5].forEach(a=>{const h=mesh(new T.ConeGeometry(.06,.28,12),M(0x7a4313),[a*.12,.08,0],hair);h.rotation.z=-a});
 const arms=[];for(const s of[-1,1]){const a=new T.Group();a.position.set(s*.4,.62,.05);b.add(a);mesh(new T.CapsuleGeometry(.075,.28,8,16),COAT,[0,-.18,0],a);sph(.095,SKIN,[0,-.4,0],a);const f=mesh(new T.CapsuleGeometry(.035,.12,6,12),SKIN,[0,-.52,0],a);f.visible=false;a.f=f;arms.push(a)}
 const legs=[];for(const s of[-1,1]){const l=new T.Group();l.position.set(s*.17,.2,0);b.add(l);mesh(new T.CapsuleGeometry(.07,.12,8,16),SKIN,[0,-.08,0],l);sph(.11,TEAL,[0,-.18,.05],l,[1,.6,1.4]);legs.push(l)}
 g.pose=o=>{const{look=[0,0],eye=1,brow=0,by=0,talk=0,smile=0,al=[0,0,.25],ar=[0,0,-.25],lift=0,blink=0,leg=0,finger=false}=o;
  P.forEach(p=>{p.position.set(look[0]*.06,look[1]*.06,0);p.scale.setScalar(1/Math.sqrt(eye));p.visible=blink<=.5});E.forEach(e=>e.scale.setScalar(eye));L.forEach(l=>l.visible=blink>.5);
  B.forEach((r,i)=>{r.rotation.z=Math.PI/2+(i?1:-1)*brow;r.position.y=.25+by});
  mo.scale.set(1+smile*.7-talk*.2,.18+talk*1.05,.3);mo.position.y=.79-talk*.02;
  arms[0].rotation.set(...al);arms[1].rotation.set(...ar);arms[1].f.visible=finger===true;arms[0].f.visible=finger==='l';legs[0].rotation.x=leg;legs[1].rotation.x=-leg;b.position.y=lift};
 g.arms=arms;return g}
function cloud(s=1){const g=new T.Group(),m=M(0xffffff,1,{emissive:0xbcd4ee,emissiveIntensity:.25});[[0,0,.6],[.6,-.08,.45],[-.6,-.1,.42],[.25,.3,.42],[-.28,.24,.36],[1,-.18,.28],[-1,-.18,.26]].forEach(([x,y,r])=>sph(r,m,[x,y,0],g));g.scale.setScalar(s);return g}
function lights(s,sun){s.environment=env;s.environmentIntensity=.5;const d=new T.DirectionalLight(0xfff1dc,2.4);d.position.set(...sun);d.castShadow=true;d.shadow.mapSize.set(1024,1024);d.shadow.radius=6;d.shadow.bias=-.0006;d.shadow.normalBias=.03;Object.assign(d.shadow.camera,{left:-4,right:4,top:5,bottom:-3});s.add(d);return d}
const cam=new T.PerspectiveCamera(40,W/H,.05,100);
export {T,W,H,R,M,mesh,sph,cl,ez,mix,pop,mV,rr,gradTex,textSprite,WHITE,BLACK,SKIN,COAT,RED,MOUTH,PINK,TEAL,hero,cloud,lights,cam,RoundedBoxGeometry};
