#!/usr/bin/env node
// Draws the opening screens iPhones and iPads show while the Home Screen app starts (icons/splash/),
// and prints the <link> tags for index.html. Run after make_icons.js: node tools/make_splash.js
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const root=path.join(__dirname,'..'),dir=path.join(root,'icons','splash');fs.mkdirSync(dir,{recursive:true});
// [name, width, height in CSS pixels, pixel ratio]
const DEV=[['iphone-se',375,667,2],['iphone-11',414,896,2],['iphone-11-pro-max',414,896,3],['iphone-x',375,812,3],['iphone-14',390,844,3],
 ['iphone-14-plus',428,926,3],['iphone-16',393,852,3],['iphone-16-plus',430,932,3],['iphone-16-pro',402,874,3],['iphone-16-pro-max',440,956,3],['iphone-air',420,912,3],
 ['ipad-mini',744,1133,2],['ipad-9',810,1080,2],['ipad-a16',820,1180,2],['ipad-air-11',834,1194,2],['ipad-pro-11',834,1210,2],['ipad-13',1024,1366,2],['ipad-pro-13',1032,1376,2]];
const icon='data:image/png;base64,'+fs.readFileSync(path.join(root,'icons/icon-512.png')).toString('base64');
const font='data:font/woff2;base64,'+fs.readFileSync(path.join(root,'fonts/imfell-latin.woff2')).toString('base64');
const html=(w,h)=>{const s=Math.min(w,h);return `<html><head><style>@font-face{font-family:Fell;src:url(${font}) format('woff2')}
html,body{margin:0;width:${w}px;height:${h}px;background:#f6eedb;display:grid;place-content:center;justify-items:center;gap:${Math.round(s*.05)}px}
img{width:${Math.round(s*.33)}px;height:${Math.round(s*.33)}px;border-radius:${Math.round(s*.075)}px;box-shadow:0 18px 40px -16px rgba(60,40,20,.55)}
p{margin:0;font-family:Fell,Georgia,serif;font-size:${Math.round(s*.085)}px;color:#2e2a26}</style></head><body><img src="${icon}"><p>Study Guide</p></body></html>`};
(async()=>{const b=await chromium.launch();const links=[];
 for(const[n,w,h,r]of DEV)for(const land of[false,true]){const W=land?h:w,H=land?w:h,f=`${n}-${land?'landscape':'portrait'}.png`;
  const p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:r});await p.setContent(html(W,H));await p.evaluate(()=>document.fonts.ready);
  await p.screenshot({path:path.join(dir,f)});await p.close();
  links.push(`<link rel="apple-touch-startup-image" href="icons/splash/${f}" media="(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${r}) and (orientation: ${land?'landscape':'portrait'})">`)}
 fs.writeFileSync(path.join(dir,'links.html'),links.join('\n')+'\n');await b.close();console.log(links.length+' opening screens done')})();
