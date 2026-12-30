// node render.js <out dir> <timing json> [every N] : 프레임을 JPEG로 저장
const {chromium}=require('playwright'),fs=require('fs'),[,,out,tj,ev='1',w='1080',h='1920']=process.argv;
(async()=>{const d=JSON.parse(fs.readFileSync(tj)),N=d.amp.length,ids=[...Array(N).keys()].filter(i=>i%ev==0&&i>=(process.env.FROM||0)&&i<(process.env.TO||1e9));fs.mkdirSync(out,{recursive:true});
const font=fs.readFileSync('dl/fonts/bh.ttf').toString('base64'),js=fs.readFileSync('work/3d/bundle.js','utf8');
await Promise.all([0,1,2,3].map(async n=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>m.type()=='error'&&console.log(m.text()));
await p.setContent(`<style>@font-face{font-family:Hans;src:url(data:font/ttf;base64,${font})}</style><body>`);await p.evaluate(async([w,h])=>{await document.fonts.load('900 20px Hans');window.RW=+w;window.RH=+h},[w,h]);await p.addScriptTag({content:js});
for(let i=n;i<ids.length;i+=4){const f=ids[i],u=await p.evaluate(([t,T,a])=>frame(t,T,a),[f/d.fps,d.T,d.amp[f]]);fs.writeFileSync(`${out}/${String(f).padStart(5,'0')}.jpg`,Buffer.from(u.split(',')[1],'base64'))}await b.close()}))})();
