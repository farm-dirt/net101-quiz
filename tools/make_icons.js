#!/usr/bin/env node
// Draws the app icons into icons/ from the owl in index.html: a close-up of the owl's face, centered on paper.
// Run: node tools/make_icons.js
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const owl=html.match(/const OWL=`([\s\S]*?)`;/)[1]
 .replace('viewBox="0 0 120 130"','viewBox="VB"')          // crop to the face
 .replace(/<ellipse cx="60" cy="124"[^>]*\/>/,'');          // no ground shadow
const grain='data:image/png;base64,'+fs.readFileSync(path.join(root,'img/ui/grain.png')).toString('base64');
// face box in owl units: x from 14 to 106, y from 2 to 94 (square, so it stays centered)
const TOP=+(process.env.TOP||88);
const page=(fill)=>{
 return `<html><body style="margin:0"><div id="i" style="width:512px;height:512px;position:relative;overflow:hidden;
 background:radial-gradient(circle at 50% 42%,#fbf5e6 0%,#f1e6cb 62%,#e2d3ae 100%)">
 <div style="position:absolute;inset:0;background:url(${grain});opacity:.5"></div>
 <div style="position:absolute;left:50%;top:50%;width:${512*fill*1.08}px;height:${512*fill*1.08}px;transform:translate(-50%,-46%);border-radius:50%;background:radial-gradient(circle,rgba(196,154,67,.22),transparent 68%)"></div>
 <div style="position:absolute;left:${(512-512*fill)/2}px;width:${512*fill}px;top:${TOP*fill/.8}px;height:${512*fill*1.3}px">${owl.replace('VB','VBOX')}</div></div></body></html>`};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:512,height:512}});
 const vb=process.env.VB||'10 12 100 130';
 // name, size, how much of the tile the face fills
 const out=[['icon-512.png',512,.80],['icon-192.png',192,.80],['apple-touch-icon.png',180,.80],['favicon-32.png',32,.96],['icon-maskable-512.png',512,.58]];
 for(const[n,sz,fill]of out){await p.setContent(page(fill).replace('VBOX',vb));
  await p.addStyleTag({content:'.o-lids{transform:scaleY(0)!important;animation:none!important} .o-brows,.o-joy{display:none} .o-all{animation:none!important} .owl{width:100%;height:100%;display:block;overflow:visible}'});
  const buf=await p.locator('#i').screenshot();
  const q=await b.newPage({viewport:{width:sz,height:sz}});await q.setContent(`<img src="data:image/png;base64,${buf.toString('base64')}" style="width:${sz}px;height:${sz}px;display:block">`);
  await q.screenshot({path:path.join(root,'icons',n)});await q.close()}
 await b.close();console.log('icons done')})();
