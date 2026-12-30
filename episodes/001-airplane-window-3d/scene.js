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
  P.forEach(p=>{p.position.set(look[0]*.06,look[1]*.06,0);p.scale.setScalar(1/Math.sqrt(eye))});E.forEach(e=>e.scale.setScalar(eye));L.forEach(l=>l.visible=blink>.5);
  B.forEach((r,i)=>{r.rotation.z=Math.PI/2+(i?1:-1)*brow;r.position.y=.25+by});
  mo.scale.set(1+smile*.7-talk*.2,.18+talk*1.05,.3);mo.position.y=.79-talk*.02;
  arms[0].rotation.set(...al);arms[1].rotation.set(...ar);arms[1].f.visible=finger===true;arms[0].f.visible=finger==='l';legs[0].rotation.x=leg;legs[1].rotation.x=-leg;b.position.y=lift};
 return g}
function cloud(s=1){const g=new T.Group(),m=M(0xffffff,1,{emissive:0xbcd4ee,emissiveIntensity:.25});[[0,0,.6],[.6,-.08,.45],[-.6,-.1,.42],[.25,.3,.42],[-.28,.24,.36],[1,-.18,.28],[-1,-.18,.26]].forEach(([x,y,r])=>sph(r,m,[x,y,0],g));g.scale.setScalar(s);return g}
function lights(s,sun){s.environment=env;s.environmentIntensity=.5;const d=new T.DirectionalLight(0xfff1dc,2.4);d.position.set(...sun);d.castShadow=true;d.shadow.mapSize.set(1024,1024);d.shadow.radius=6;d.shadow.bias=-.0006;d.shadow.normalBias=.03;Object.assign(d.shadow.camera,{left:-4,right:4,top:5,bottom:-3});s.add(d);return d}
const cam=new T.PerspectiveCamera(40,W/H,.05,100);
// ---- 장면 A: 객실
const A=new T.Scene();lights(A,[2.5,5,6]);A.background=gradTex([[0,'#2f7fe0'],[1,'#bfe2ff']]);
const redL=new T.PointLight(0xff2a1a,0,12);redL.position.set(0,3.4,2.5);A.add(redL);
const wallS=rr(14,12,.1);wallS.holes.push((()=>{const h=rr(1.7,2.4,.8,T.Path);h.curves.forEach(c=>0);return h})());
const wall=mesh(new T.ExtrudeGeometry(wallS,{depth:.25,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,curveSegments:40}),M(0xe9e4dc,.7),[0,2,-.3],A);
const fr=rr(2.15,2.85,1.02);fr.holes.push(rr(1.62,2.32,.77,T.Path));mesh(new T.ExtrudeGeometry(fr,{depth:.1,bevelEnabled:true,bevelSize:.05,bevelThickness:.07,bevelSegments:8,curveSegments:40}),M(0xffffff,.35,{clearcoat:.5}),[0,2,-.03],A);
[-3.1,3.1].forEach(x=>{const f=mesh(new T.ExtrudeGeometry(fr,{depth:.1,bevelEnabled:true,bevelSize:.05,bevelThickness:.07,curveSegments:24}),M(0xffffff,.35),[x,2,-.03],A)});
mesh(new RoundedBoxGeometry(14,.22,.5,4,.08),M(0xcfd8e6,.6),[0,.15,.05],A);
mesh(new T.PlaneGeometry(14,6),M(0x34507c,.95),[0,-1.35,2],A).rotation.x=-Math.PI/2;
mesh(new RoundedBoxGeometry(3.3,.55,1.9,6,.2),M(0x3566c8,.8),[0,-.95,1.35],A);mesh(new RoundedBoxGeometry(.55,3.4,1.8,6,.22),M(0x2c58b2,.8),[-2.05,.5,1.35],A);
const cloudsA=[];[[-1.6,1.1,-7,1],[1.5,2.6,-9,1.1],[.4,.2,-6,.8],[3.6,1.4,-8,1],[-4,3,-9,1.2]].forEach(([x,y,z,s])=>{const c=cloud(s);c.position.set(x,y,z);A.add(c);cloudsA.push([c,x])});
const HOLE=[0,1.13,-.02];const holeG=new T.Group();holeG.position.set(...HOLE);A.add(holeG);
mesh(new T.CircleGeometry(.075,32),new T.MeshBasicMaterial({color:0x0d1830}),[0,0,.012],holeG);mesh(new T.TorusGeometry(.08,.016,12,40),M(0xf2f7ff,.2),[0,0,.014],holeG);
const hEyes=new T.Group();holeG.add(hEyes);for(const s of[-1,1]){sph(.06,WHITE,[s*.075,.16,.03],hEyes,[1,1.1,.6]);sph(.03,BLACK,[s*.07,.155,.062],hEyes,[1,1.1,.5])}
const helm=sph(.13,M(0xffc928,.35,{clearcoat:1}),[0,.2,.02],hEyes,[1.15,.75,.7]);helm.geometry=new T.SphereGeometry(.13,32,16,0,Math.PI*2,0,Math.PI/2);
const glass=mesh(new T.ShapeGeometry(rr(1.62,2.32,.77),30),M(0xdff1ff,.08,{transparent:true,opacity:.13}),[0,2,.02],A);
const fogM=new T.MeshBasicMaterial({color:0xe9f1f8,transparent:true,opacity:0});const fogC=document.createElement('canvas');fogC.width=256;fogC.height=366;const fg=fogC.getContext('2d'),fogT=new T.CanvasTexture(fogC);fogM.map=fogT;fogT.colorSpace=T.SRGBColorSpace;
const fogGeo=new T.ShapeGeometry(rr(1.62,2.32,.77),30);{const u=fogGeo.attributes.uv,p=fogGeo.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/1.62+.5,p.getY(i)/2.32+.5)}const fog=mesh(fogGeo,fogM,[0,2,.035],A);
const ring=mesh(new T.TorusGeometry(.2,.02,12,48),new T.MeshBasicMaterial({color:0xff3b2f}),[HOLE[0],HOLE[1],.08],A);
const ha=hero();A.add(ha);const qm=textSprite('?','#ffd640',.7),ex=textSprite('!','#ff4a3d',.7);A.add(qm,ex);
const papers=[...Array(16)].map((_,i)=>{const p=mesh(new T.PlaneGeometry(.2,.26),M([0xffffff,0xffe58a,0xbfe8ff][i%3],.8,{side:T.DoubleSide}),[0,0,0],A);return p});
const streak=[...Array(26)].map(()=>mesh(new T.CylinderGeometry(.007,.007,.7),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.65}),[0,0,0],A));
const spark=[...Array(22)].map((_,i)=>mesh(new T.OctahedronGeometry(.05),new T.MeshBasicMaterial({color:[0xffe06a,0x7df0e6,0xffffff][i%3]}),[0,0,0],A));
const rnd=i=>{const x=Math.sin(i*127.1+3.7)*43758.5;return x-Math.floor(x)};
// ---- 장면 B: 창문 속
const Bs=new T.Scene();lights(Bs,[-2,6,6]);Bs.background=gradTex([[0,'#ffcf94'],[.34,'#ffe3bd'],[.6,'#8cc6f5'],[1,'#174a9c']],true);
mesh(new RoundedBoxGeometry(9,.6,5,6,.15),M(0xf3f0ea,.5),[0,-.3,-.6],Bs);
[-1.55,.05,1.65].forEach(x=>mesh(new RoundedBoxGeometry(.62,.14,3.2,4,.05),M(0x55637c,.5),[x,.05,-.4],Bs));
const cloudsB=[];[[4.2,1.2,-5,.9],[5,3.6,-7,1.2],[3,4.8,-6,.7]].forEach(([x,y,z,s])=>{const c=cloud(s);c.position.set(x,y,z);Bs.add(c);cloudsB.push([c,x])});
function pane(x,col,hole){const g=new T.Group();g.position.set(x,.08,0);Bs.add(g);const s=rr(2.6,3.5,.35);if(hole){const h=new T.Path();h.absarc(.75,-.85,.27,0,Math.PI*2,true);s.holes.push(h)}
 const m=mesh(new T.ExtrudeGeometry(s,{depth:.2,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:5,curveSegments:30}),M(col,.08,{transparent:true,opacity:.42,clearcoat:1,depthWrite:false}),[-.1,1.78,-.4],g);m.rotation.y=Math.PI/2;m.position.x=-.1;
 const f=new T.Group();f.position.set(0,2.5,.98);g.add(f);const ey=[],pu=[],cz=[],br=[];
 for(const k of[-1,1]){ey.push(sph(.17,WHITE,[k*.18,0,0],f,[1,1.1,.6]));pu.push(sph(.08,BLACK,[k*.18,0,.09],f,[1,1.1,.4]));const c=mesh(new T.TorusGeometry(.12,.025,10,24,Math.PI),BLACK,[k*.18,.02,.08],f);c.rotation.z=Math.PI;cz.push(c);const b=mesh(new T.CapsuleGeometry(.03,.2,6,10),BLACK,[k*.19,.27,.06],f);b.rotation.z=Math.PI/2-k*-.45;br.push(b)}
 const mo=sph(.11,MOUTH,[0,-.32,.05],f,[1,.5,.4]);const arms=[-1,1].map(k=>{const a=new T.Group();a.position.set(k*.12,-.75,-.02);f.add(a);const c=M(col,.3);mesh(new T.CapsuleGeometry(.06,.45,6,12),c,[0,-.26,0],a);sph(.11,WHITE,[0,-.56,0],a);return a});
 g.face=(o)=>{ey.forEach(e=>e.visible=!o.sleep);pu.forEach(e=>e.visible=!o.sleep);cz.forEach(e=>e.visible=!!o.sleep);br.forEach(e=>e.visible=!!o.angry);mo.scale.set(o.mw??1,o.mh??.5,.4);arms[0].rotation.z=o.al??-.4;arms[1].rotation.z=o.ar??.4;f.visible=o.on!==false};g.f=f;return g}
const pI=pane(-1.55,0xaee6ff),pM=pane(.05,0x8ff0d2,true),pO=pane(1.65,0x7db4ff);
const band=mesh(new T.TorusGeometry(.33,.045,10,40),RED,[0,.24,-.12],pM.f);band.rotation.x=Math.PI/2;band.scale.set(1.15,.75,1.6);
const hr=mesh(new T.TorusGeometry(.33,.035,12,48),M(0xffd23c,.3,{emissive:0xffb400,emissiveIntensity:.7}),[.05-.0,1.01,-.75],Bs);hr.rotation.y=Math.PI/2;
// 구멍은 앞쪽(카메라 쪽)에 오도록 z 반영
const HB=[.05,1.01,-.75];const air=[...Array(46)].map((_,i)=>sph(.05,M(0xff9a3c,.4,{emissive:0xff7a1a,emissiveIntensity:.5}),[0,0,0],Bs));
const arrows=[...Array(4)].map((_,i)=>{const g=new T.Group(),m=M(0xff3f33,.35,{emissive:0xff2010,emissiveIntensity:.35});const c=mesh(new T.CylinderGeometry(.075,.075,.42,20),m,[-.2,0,0],g);c.rotation.z=Math.PI/2;const k=mesh(new T.ConeGeometry(.18,.3,24),m,[.13,0,0],g);k.rotation.z=-Math.PI/2;Bs.add(g);return g});
const sweat=[...Array(5)].map(()=>sph(.055,M(0x6fd0ff,.1,{clearcoat:1}),[0,0,0],Bs,[1,1.4,1]));
const zz=[0,1,2].map(i=>{const z=textSprite('Z','#ffffff',.4);Bs.add(z);return z});
const hb=hero();Bs.add(hb);hb.scale.setScalar(.8);
const look=(p,l,f=40)=>{cam.fov=f;cam.updateProjectionMatrix();cam.position.set(...p);cam.lookAt(...l)};
function fogDraw(op,wipe){fg.clearRect(0,0,256,366);fg.fillStyle='rgba(255,255,255,.93)';fg.fillRect(0,0,256,366);fg.globalCompositeOperation='destination-out';if(wipe>0){fg.lineWidth=46;fg.lineCap='round';fg.strokeStyle='#000';fg.beginPath();const n=60*wipe;for(let i=0;i<=n;i++){const k=i/60;fg.lineTo(128+70*Math.sin(k*13),300-k*130)}fg.stroke()}fg.globalCompositeOperation='source-over';fogT.needsUpdate=true;fogM.opacity=op}
window.frame=(t,Ts,amp)=>{let k=0;for(let i=0;i<9;i++)if(t>=Ts[i])k=i;const u=t-Ts[k],D=Ts[k+1]-Ts[k],p=u/D,talk=cl(amp),blink=(t%2.7)<.1?1:0;let S=A;
 [qm,ex,ring,hEyes].forEach(o=>o.visible=false);papers.concat(streak,spark).forEach(o=>o.visible=false);redL.intensity=0;ha.visible=true;fog.visible=false;ha.scale.setScalar(1);ha.rotation.set(0,0,0);
 cloudsA.forEach(([c,x],i)=>c.position.x=((x-t*.45+30)%9)-4.5);cloudsB.forEach(([c,x])=>c.position.x=x-t*.06);
 const sh=(a)=>[Math.sin(t*47)*a,Math.cos(t*39)*a,0];
 if(k==0){const z=ez((u-1.0)/.7),s=sh(.02*(1-p*.5));redL.intensity=26*(.5+.5*Math.sin(t*11));ha.position.set(-.62,-.68,1.15);ha.rotation.y=mix(.35,.5,z);ring.visible=true;ring.scale.setScalar(1+.18*Math.sin(t*12));ex.visible=true;ex.position.set(-.05,1.3+.05*Math.sin(t*14),1.5);ex.scale.setScalar(.55*pop(u/.25));
  ha.pose({look:[Math.sin(t*20)*.15+.4,.25],eye:1.2,brow:-.35,by:.09,talk,al:[-2.7+Math.sin(t*26)*.25,0,-.35],ar:[-2.7+Math.cos(t*26)*.25,0,.35],lift:Math.abs(Math.sin(t*13))*.07});
  look([mix(-.1,.15,z)+s[0],mix(1.0,1.5,z)+s[1],mix(4.9,6.6,z)],[mix(-.33,-.15,z),mix(1.05,1.45,z),0]);}
 else if(k==1){const f=ez((u-.55)/.5),s=sh(.03*f);redL.intensity=14*(.5+.5*Math.sin(t*11));papers.forEach((q,i)=>{q.visible=f>.1;const c=((t*1.1+rnd(i))%1),a=rnd(i+40)*6.28+c*5,r=1.9*(1-c);q.position.set(HOLE[0]+Math.cos(a)*r,HOLE[1]+Math.sin(a)*r+.2*r,3.2*(1-c)+.1);q.rotation.set(t*7+i,t*5,i);q.scale.setScalar(.15+.85*(1-c))});
  streak.forEach((q,i)=>{q.visible=f>.2;const c=(t*1.9+rnd(i+9))%1,a=rnd(i+70)*6.28,r=2.2*(1-c)+.03;q.position.set(HOLE[0]+Math.cos(a)*r,HOLE[1]+Math.sin(a)*r,4*(1-c));q.lookAt(HOLE[0],HOLE[1],0);q.rotateX(Math.PI/2)});
  ha.position.set(...mV([-.62,-.68,1.15],[-.15,1.05,.75],f));ha.position.x+=Math.sin(t*31)*.03*f;ha.rotation.set(1.0*f,.3*(1-f),.16*Math.sin(t*9)*f-.02*f);ha.scale.set(1-.12*f,1+.22*f,1-.12*f);
  ha.pose({look:[Math.sin(t*15)*.6,-.1],eye:1.28,brow:-.4,by:.1,talk:Math.max(talk,.35*f),al:[-1.2-f+Math.sin(t*30)*.3,0,-.9*f],ar:[-1.2-f+Math.cos(t*30)*.3,0,.9*f],leg:Math.sin(t*28)*.8*f});
  look([.15+s[0],1.9+s[1],mix(6.6,5.7,f)],[-.05,1.45,0]);}
 else if(k==2){const q=ez((p-.52)/.08),z=ez(u/.4),j=Math.abs(Math.sin(t*9))*.07*(1-q);ha.position.set(mix(-.66,-.45,q),mix(.38,-.4,q),mix(.62,.98,q));ha.rotation.y=mix(1.95,.55,q);ha.rotation.z=-.16*q;ring.visible=q<.5;ring.scale.setScalar(.9+.5*((t*2.2)%1));
  ha.pose({look:[mix(.2,.5,q),q*.5],eye:1+.12*q,brow:mix(.25,-.25,q),by:.06*q,talk,al:q<.5?[-1.75+Math.sin(t*18)*.14,0,0]:[-.9,0,-.3],ar:q<.5?[-.3,0,-.2]:[-2.5,0,.45],finger:q<.5?'l':true,blink});
  qm.visible=q>.3;qm.position.set(-.3,1.55+.05*Math.sin(t*6),1.4);qm.scale.setScalar(.6*pop((p-.55)/.08)+.001);look([mix(.15,.75,z),1.5,mix(5.7,4.7,z)],[-.1,1.12,0]);}
 else if(k==3){const s=ez((u-.35)/.8),j=ez((p-.55)/.33);ha.scale.setScalar(mix(1,.13,s));const a=[-.42,-.4+s*.75,1.0],b=[HOLE[0],HOLE[1]-.1,.12];ha.position.set(mix(a[0],b[0],j),mix(a[1],b[1],j)+Math.sin(j*Math.PI)*.5,mix(a[2],b[2],j));ha.rotation.y=s*12.5+.4;if(j>.05)ha.rotation.x=-j*6.28;
  ha.pose({look:[.2,.2],eye:1.1,brow:.1,by:.05,talk,smile:.5,al:[0,0,-1.6],ar:[0,0,1.6]});spark.forEach((q,i)=>{const e=((u*1.5+rnd(i))%1),an=rnd(i+5)*6.28;q.visible=u>.2&&j<.2;q.position.set(ha.position.x+Math.cos(an)*e*.8*(1.1-s*.6),ha.position.y+.6*(1-s)+Math.sin(an)*e*.8*(1.1-s*.6),ha.position.z+.2);q.scale.setScalar(1.3*(1-e));q.rotation.set(t*5,i,0)});
  const c=ez((p-.42)/.55);look([mix(.75,0,c),mix(1.5,1.15,c),mix(4.7,.62,c)],[mix(-.1,0,c),mix(1.12,1.13,c),0]);}
 else if(k<=6){S=Bs;const hop=o=>Math.abs(Math.sin(t*o));let c0=[3.4,2.6,9.4],l0=[.05,1.95,0];
  hr.visible=k==4&&p>.5||k==6&&p<.5;hr.scale.setScalar(1+.12*Math.sin(t*10));band.visible=false;arrows.concat(sweat).forEach(o=>o.visible=false);zz.forEach(o=>o.visible=false);
  air.forEach((q,i)=>{const r=rnd(i+3);if(i<18&&k>=5){const c=(t*.55+r)%1,x=mix(-1.25,1.35,c),w=Math.pow(Math.abs(x-.05)/1.3,1.2);q.position.set(x,HB[1]+(rnd(i+60)-.4)*2.2*w,HB[2]+(rnd(i+90)-.5)*1.3*w)}else q.position.set((i%2?-.75:.85)+(rnd(i+8)-.5)*.95+Math.sin(t*1.3+i)*.05,.4+rnd(i+30)*2.9+Math.sin(t+i)*.08,(rnd(i+50)-.6)*1.6)});
  pI.face({on:false});pI.position.x=-1.55;pO.rotation.z=0;pM.rotation.z=0;pO.position.x=1.65;hb.rotation.set(0,.3,0);
  const zs=t=>zz.forEach((z,i)=>{const c=((t*.45+i/3)%1);z.visible=true;z.position.set(.42+c*.5,2.62+c*.5,1.1);z.scale.setScalar(.18+.2*c);z.material.opacity=1-c*c});
  if(k==4){const f=ez(u/.55);hb.position.set(-.72,mix(4.4,.12,f*f),.55);const a=p>.5;pM.face({sleep:true,mh:.2});pO.face({angry:true,mh:.2,mw:1.2});hb.rotation.y=a?1.0:.3+Math.sin(u*5)*.7*(1-p);
   hb.pose({look:[a?.6:Math.sin(u*6)*.8,a?.1:.3],eye:1.2,by:.08,brow:-.1,talk,al:[a?-.3:-2.6,0,-.4],ar:a?[-1.4,0,.35]:[-2.6,0,.4],finger:a,lift:hop(6)*.05,blink});const z=ez((p-.5)/.15);look(mV([4.0,3.0,10.6],[2.4,2.0,7.0],z),mV([.05,1.95,0],[-.2,1.6,-.2],z));}
  if(k==5){const s=.03*Math.sin(t*38);pO.position.x=1.65+s+.05;pO.rotation.z=-.05+s*.4;pM.face({sleep:true,mh:.25+.15*Math.sin(t*3)});zs(t);pO.face({angry:true,mw:1.5,mh:.55+.15*Math.sin(t*25),al:-1.9+s*3,ar:-1.6+s*3});arrows.forEach((g,i)=>{g.visible=true;const c=(t*1.5+i*.27)%1;g.position.set(mix(.55,1.22,ez(c)),.65+i*.72,.35-i*.22);g.scale.setScalar(.55+.45*Math.sin(c*Math.PI))});
   sweat.forEach((q,i)=>{const c=(t*1.3+i/5)%1;q.visible=true;q.position.set(1.65+(rnd(i)-.3)*1.1*c+.1,3.0+.6*c-1.8*c*c,1.05)});hb.position.set(-.72,.12,.55);hb.rotation.y=.9;hb.pose({look:[.7,.35],eye:1.22,by:.1,brow:-.3,talk,al:[-2.2,0,-.2],ar:[-2.2,0,.2],lift:hop(5)*.03,blink});const z=ez(u/.5);look(mV([2.4,2.0,7.0],[2.9,2.6,9.2],z),mV([-.2,1.6,-.2],[.5,2.1,0],z));}
  if(k==6){const w=p>.56,b=pop((p-.56)/.06);pO.face({angry:true,mw:1.3,mh:.35,al:-1.9,ar:-1.6});pO.position.x=1.68+.015*Math.sin(t*38);if(!w)zs(t);pM.face(w?{mw:1.7,mh:.45,al:-2.5+.2*Math.sin(t*12),ar:.9,angry:true}:{sleep:true,mh:.25+.15*Math.sin(t*3)});band.visible=w;pM.rotation.z=w?Math.sin(t*12)*.03:0;hb.position.set(-.72,.12,.55);hb.rotation.y=w?.35:.9;
   hb.pose({look:[.6,.4],eye:1.05,by:.05,talk,smile:.6,brow:.1,al:w?[-2.8+Math.sin(t*15)*.2,0,-.4]:[0,0,-.2],ar:w?[-2.8-Math.sin(t*15)*.2,0,.4]:[-1.5,0,.4],finger:!w,lift:w?hop(8)*.12:0,blink});const z=ez(u/.5),y=ez((p-.52)/.08);look(mV(mV([2.9,2.6,9.2],[1.9,2.0,7.3],z),[1.7,2.7,7.5],y),mV(mV([.5,2.1,0],[-.15,1.95,-.2],z),[-.1,2.25,0],y));}
 }
 else if(k==7){fog.visible=true;const f=ez((u-.2)/1.1);const w=ez((p-.55)/.4),tn=ez((p-.45)/.1);ha.position.set(mix(-.55,-.78,tn),mix(-.3,.15,tn),mix(.9,.65,tn));fogDraw(f*.97,w);ha.rotation.y=mix(.45,1.95,tn);holeG.visible=false;ha.pose({look:[.5,.4],eye:1.12,by:.02,brow:-.4,talk,ar:[-.4,0,0],al:p>.5?[-1.95+.35*Math.cos(t*13),0,.25*Math.sin(t*13)]:[-.6,0,-.2],lift:0,blink});qm.visible=p<.45;qm.position.set(-.1,1.45,1.4);qm.scale.setScalar(.5);look([.35,1.65,mix(6.2,5.4,p)],[-.05,1.5,0]);}
 else{fog.visible=false;hEyes.visible=true;holeG.scale.setScalar(1);const s=pop((u-.25)/.35);hEyes.scale.setScalar(cl(s,.001,1.3));holeG.scale.setScalar(1.9);ha.position.set(-.55,-.6,.95);ha.rotation.y=.35;ha.pose({look:[.4,.2],eye:1.05,by:.04,brow:.12,talk,smile:1,al:[-.2,0,-.5],ar:[-2.75,0,.35+.1*Math.sin(t*10)],lift:Math.abs(Math.sin(t*7))*.05,blink});spark.forEach((q,i)=>{const e=((u*.8+rnd(i))%1),an=rnd(i+5)*6.28;q.visible=u>.4;q.position.set(Math.cos(an)*(.3+e*.6),HOLE[1]+.1+Math.sin(an)*(.3+e*.6),.3);q.scale.setScalar(.8*(1-e))});const z=ez(u/2.5);look([mix(.3,.1,z),mix(1.6,1.45,z),mix(6.2,5.3,z)],[-.15,mix(1.5,1.3,z),0]);}
 if(k!=7)holeG.visible=true;if(k!=8)holeG.scale.setScalar(1);
 R.render(S,cam);return R.domElement.toDataURL('image/jpeg',.93)};
window.ready=true;
