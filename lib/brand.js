// 모든 편의 고정 시작("아!! 큰일 났다!!")과 마무리(연구 노트 도장 + 채널 이름)
import {T,R,M,mesh,sph,cl,ez,mix,pop,mV,rr,gradTex,textSprite,BLACK,RED,TEAL,hero,lights,cam,RoundedBoxGeometry} from './kit.js';
const look=(p,l)=>{cam.fov=40;cam.updateProjectionMatrix();cam.position.set(...p);cam.lookAt(...l)};
const put=(g,s,x,y,mw)=>g.fillText(s,x,y,mw);
const canvasTex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
// ---- 시작
const O=new T.Scene();const oSun=lights(O,[2,5,6]);O.background=gradTex([[0,'#5a0f1c'],[1,'#b5202a']]);
const rays=mesh(new T.CircleGeometry(9,64),new T.MeshBasicMaterial({map:canvasTex(1024,1024,g=>{g.fillStyle='#c4242d';g.fillRect(0,0,1024,1024);g.fillStyle='#8c1622';for(let i=0;i<12;i++){g.beginPath();g.moveTo(512,512);g.arc(512,512,800,i*Math.PI/6,(i+.5)*Math.PI/6);g.fill()}}),toneMapped:false}),[0,1.3,-3],O);
const beacons=[-.82,.82].map(x=>{const g=new T.Group();g.position.set(x,1.98,-.2);O.add(g);mesh(new T.CylinderGeometry(.34,.38,.18,40),M(0x30343f,.4),[0,0,0],g);
 const dm=M(0xff2418,.15,{transparent:true,opacity:.78,emissive:0xff1808,emissiveIntensity:1,clearcoat:1});mesh(new T.CylinderGeometry(.28,.28,.26,40,1,true),dm,[0,.21,0],g);mesh(new T.SphereGeometry(.28,40,20,0,6.283,0,Math.PI/2),dm,[0,.34,0],g);
 const beam=new T.Group();beam.position.y=.26;g.add(beam);for(const s of[-1,1]){const b=mesh(new T.ConeGeometry(.42,2.4,32,1,true),new T.MeshBasicMaterial({color:0xffd0a0,transparent:true,opacity:.3,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}),[s*1.2,0,0],beam);b.rotation.z=s*Math.PI/2}
 const l=new T.PointLight(0xff3020,8,9);l.position.set(0,.3,.8);g.add(l);return{beam,dm,l}});
// 편마다 자기 장면 위에 얹는 경고등: const al=alarm(scene); al(t,true)
export function alarm(S,y=2.0,x=.92,s=.72){const L=[-x,x].map(px=>{const g=new T.Group();g.position.set(px,y,.2);g.scale.setScalar(s);S.add(g);mesh(new T.CylinderGeometry(.34,.38,.18,40),M(0x30343f,.4),[0,0,0],g);
 const dm=M(0xff2418,.15,{transparent:true,opacity:.8,emissive:0xff1808,emissiveIntensity:1,clearcoat:1});mesh(new T.CylinderGeometry(.28,.28,.26,40,1,true),dm,[0,.21,0],g);mesh(new T.SphereGeometry(.28,40,20,0,6.283,0,Math.PI/2),dm,[0,.34,0],g);const beam=new T.Group();beam.position.y=.26;g.add(beam);
 for(const k of[-1,1]){const b=mesh(new T.ConeGeometry(.42,2.4,32,1,true),new T.MeshBasicMaterial({color:0xffb090,transparent:true,opacity:.3,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}),[k*1.2,0,0],beam);b.rotation.z=k*Math.PI/2}const l=new T.PointLight(0xff3020,0,9);l.position.set(0,.3,.8);g.add(l);return{g,beam,dm,l}});
 return(t,on)=>{const f=.5+.5*Math.sin(t*20);L.forEach((b,i)=>{b.g.visible=on;b.beam.rotation.y=t*9+i*1.2;b.dm.emissiveIntensity=.5+2.2*f;b.l.intensity=on?4+16*f:0})}}
const ho=hero();O.add(ho);
export function opener(t,u,D,talk){const f=.5+.5*Math.sin(t*20),j=pop((u+.12)/.24),s=.035*Math.exp(-u*1.2);rays.rotation.z=t*.9;beacons.forEach((b,i)=>{b.beam.rotation.y=t*9+i*1.2;b.dm.emissiveIntensity=.5+2.2*f;b.l.intensity=5+22*f});oSun.intensity=1.6+.8*(1-f);
 ho.position.set(0,mix(-2.6,-.12,j),.6);ho.rotation.set(0,Math.sin(t*16)*.12,Math.sin(t*23)*.05);
 ho.pose({eye:1.32,look:[Math.sin(t*24)*.25,.1],brow:-.4,by:.12,talk:Math.max(talk,.55),al:[-2.75+Math.sin(t*30)*.2,0,-.4],ar:[-2.75+Math.cos(t*30)*.2,0,.4],lift:Math.abs(Math.sin(t*15))*.06});
 const z=ez(u/D);look([Math.sin(t*53)*s,1.35+Math.cos(t*47)*s,mix(5.3,4.5,z)],[0,mix(1.42,1.36,z),0]);R.render(O,cam)}
// ---- 마무리
let N=null;
function buildNote(o){const S=new T.Scene();lights(S,[-2.5,6,5]);S.background=gradTex([[0,'#17324f'],[1,'#2f7f8f']]);
 mesh(new RoundedBoxGeometry(9,.4,4,4,.1),M(0xb97a45,.6),[0,-.2,0],S);
 const nb=new T.Group();nb.position.set(0,1.38,.35);nb.scale.setScalar(.86);nb.rotation.x=-.16;S.add(nb);mesh(new RoundedBoxGeometry(2.5,2.3,.12,6,.05),M(0x1d8f8a,.5),[0,0,-.08],nb);mesh(new RoundedBoxGeometry(2.34,2.16,.06,4,.02),M(0xfffdf4,.85),[0,0,0],nb);
 mesh(new T.PlaneGeometry(2.3,2.12),new T.MeshBasicMaterial({map:canvasTex(1150,1060,(g,w,h)=>{g.fillStyle='#fffdf4';g.fillRect(0,0,w,h);g.strokeStyle='#cfe3ef';g.lineWidth=3;for(let y=190;y<h;y+=86){g.beginPath();g.moveTo(40,y);g.lineTo(w-40,y);g.stroke()}g.textBaseline='middle';g.textAlign='left';g.fillStyle='#1d8f8a';g.font='83px Jua';put(g,`연구 노트 No.${o.no}`,60,100);g.fillStyle='#22304a';g.font='69px Jua';o.lines.forEach((l,i)=>put(g,l,60,235+i*86));g.save();o.doodle&&o.doodle(g);g.restore()})}),[0,0,.034],nb);
 for(let i=0;i<9;i++)mesh(new T.TorusGeometry(.07,.017,10,24),M(0xd5dbe6,.2,{metalness:.8}),[-1+i*.25,1.12,0],nb).rotation.y=Math.PI/2;
 const mark=mesh(new T.PlaneGeometry(1.35,1.35),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:canvasTex(700,700,g=>{g.translate(350,350);g.strokeStyle=g.fillStyle='#e0202c';g.lineWidth=24;g.beginPath();g.arc(0,0,320,0,7);g.stroke();g.lineWidth=8;g.beginPath();g.arc(0,0,288,0,7);g.stroke();g.textAlign='center';g.textBaseline='middle';g.font='177px Jua';put(g,'다 알아',0,-95,500);put(g,'냈다!',0,70,500);g.font='65px Jua';put(g,'다알아연구소',0,195)})}),[.38,-.36,.06],nb);mark.rotation.z=.2;
 const st=new T.Group();nb.add(st);const c=mesh(new T.CylinderGeometry(.66,.66,.16,48),RED,[0,0,.1],st);c.rotation.x=Math.PI/2;const h=mesh(new T.CylinderGeometry(.13,.2,.55,32),M(0x7a4313,.4,{clearcoat:.6}),[0,0,.42],st);h.rotation.x=Math.PI/2;sph(.23,M(0x7a4313,.4,{clearcoat:.6}),[0,0,.76],st);
 const h2=hero();S.add(h2);
 const sign=new T.Group();sign.position.set(0,.2,1.45);S.add(sign);mesh(new RoundedBoxGeometry(2.25,.56,.14,6,.07),M(0xffc928,.4,{clearcoat:.7}),[0,0,0],sign);mesh(new T.PlaneGeometry(2.1,.46),new T.MeshBasicMaterial({transparent:true,map:canvasTex(1050,230,g=>{g.textAlign='center';g.textBaseline='middle';g.fillStyle='#22304a';g.font='190px Jua';put(g,'다알아연구소',525,122,980)})}),[0,0,.075],sign);
 const conf=[...Array(40)].map((_,i)=>mesh(new T.PlaneGeometry(.08,.12),new T.MeshBasicMaterial({color:[0xffd23c,0x35d0c4,0xff5a4d,0xffffff][i%4],side:T.DoubleSide}),[0,0,0],S));return{S,mark,st,h2,sign,conf,nb}}
export const STAMP=.38; // 마무리 시작 후 도장이 찍히는 시각(초). lib/brand.py와 같아야 한다
export function ending(t,u,D,talk,o){N??=buildNote(o);const a=u<STAMP,q=cl(u/STAMP),d=u-STAMP,r=i=>{const x=Math.sin(i*91.7+1.3)*43758.5;return x-Math.floor(x)};
 N.mark.visible=!a;N.st.position.set(.38+(a?0:ez((d-.12)/.35)*1.7),-.36+(a?.5*(1-q*q):ez((d-.12)/.35)*1.2),a?mix(1.7,0,q*q*q):ez((d-.06)/.3)*1.3);N.st.rotation.set(a?-.75*(1-q*q):-.5*cl(d/.3),a?.45*(1-q*q):0,.2);N.st.visible=a||d<.6;
 const imp=a?0:Math.exp(-d*9)*Math.sin(d*60)*.05;N.nb.position.y=1.38+imp;N.sign.scale.setScalar(Math.max(.001,.84*pop((d-.08)/.2)));
 N.h2.position.set(-.42,1.52+(a?0:Math.abs(Math.sin(d*9))*.16*Math.exp(-d*.8)),-.45);N.h2.scale.setScalar(1.0);N.h2.rotation.z=a?0:Math.sin(d*9)*.06;
 N.h2.pose({look:a?[.35,-.6]:[0,.05],eye:a?1.05:1.1,brow:.1,by:.05,talk,smile:1,al:a?[-1.2,0,-.3]:[-2.8,0,-.5],ar:a?[mix(-2.9,-1.2,q*q),0,.3]:[-2.8,0,.5],blink:(t%2.3)<.09?1:0});
 N.conf.forEach((c,i)=>{c.visible=!a;const an=r(i)*6.283,v=1.2+r(i+50)*1.8,x=cl(d,0,3);c.position.set(Math.cos(an)*v*x*.9,1.7+Math.sin(an)*v*x+.9*x-1.7*x*x,.9+r(i+9)*.6);c.rotation.set(t*6+i,t*4+i,i)});
 const z=ez(u/D);look([imp,1.75,mix(7.4,6.9,z)],[0,1.62,0]);R.render(N.S,cam)}
