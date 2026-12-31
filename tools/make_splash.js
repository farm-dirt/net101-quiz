#!/usr/bin/env node
// Draws the opening screens iPhones and iPads show while the Home Screen app starts (icons/splash/),
// and prints the <link> tags for src/index.html. Run after make_icons.js: node tools/make_splash.js
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const root=path.join(__dirname,'..'),dir=path.join(root,'icons','splash');fs.mkdirSync(dir,{recursive:true});
// [name, width, height in CSS pixels, pixel ratio]
const DEV=[['iphone-se',375,667,2],['iphone-11',414,896,2],['iphone-11-pro-max',414,896,3],['iphone-x',375,812,3],['iphone-14',390,844,3],
 ['iphone-14-plus',428,926,3],['iphone-16',393,852,3],['iphone-16-plus',430,932,3],['iphone-16-pro',402,874,3],['iphone-16-pro-max',440,956,3],['iphone-air',420,912,3],
 ['ipad-mini',744,1133,2],['ipad-9',810,1080,2],['ipad-a16',820,1180,2],['ipad-air-11',834,1194,2],['ipad-pro-11',834,1210,2],['ipad-13',1024,1366,2],['ipad-pro-13',1032,1376,2]];
const icon='data:image/png;base64,'+fs.readFileSync(path.join(root,'icons/icon-512.png')).toString('base64');
// the same stamp the app draws while it opens (.boot in src/css/13-motion.css), so there is no jump between the two
const css=fs.readFileSync(path.join(root,'src/css/01b-paper.css'),'utf8'),perf=css.slice(css.indexOf('.perf{'),css.indexOf('}',css.indexOf('.perf{'))+1);
const html=(w,h)=>`<html><head><style>html,body{margin:0;width:${w}px;height:${h}px;background:#d3dfcf;display:grid;place-content:center}.b{position:relative;width:150px;height:150px}.s{position:absolute;left:17px;top:10px;box-sizing:border-box;width:116px;height:128px;padding:10px;background:#fbf5e6;display:grid;place-items:center}img{width:96px;height:96px;border-radius:2px}${perf}</style></head><body><div class="b"><div class="s perf"><img src="${icon}"></div></div></body></html>`;
(async()=>{const b=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM,args:['--no-sandbox','--no-zygote','--in-process-gpu']}:{});const links=[];
 await Promise.all([0,1,2,3].map(async k=>{for(const[n,w,h,r]of DEV.filter((_,i)=>i%4===k))for(const land of[false,true]){const W=land?h:w,H=land?w:h,f=`${n}-${land?'landscape':'portrait'}.png`;
  const p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:r});await p.setContent(html(W,H));await p.evaluate(()=>document.images[0].decode());
  await p.screenshot({path:path.join(dir,f)});await p.close();
  links.push(`<link rel="apple-touch-startup-image" href="icons/splash/${f}" media="(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${r}) and (orientation: ${land?'landscape':'portrait'})">`)}}));
 fs.writeFileSync(path.join(dir,'links.html'),links.join('\n')+'\n');await b.close();console.log(links.length+' opening screens done')})();
