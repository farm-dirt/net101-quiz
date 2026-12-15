#!/usr/bin/env node
// Draws the app icons into icons/ from the owl in index.html. Run: node tools/make_icons.js
const fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const root=path.join(__dirname,'..');
const owl=fs.readFileSync(path.join(root,'index.html'),'utf8').match(/const OWL=`([\s\S]*?)`;/)[1];
const page=(pad,round)=>`<html><body style="margin:0"><div id="i" style="width:512px;height:512px;${round?'border-radius:112px;':''}overflow:hidden;background:linear-gradient(#d8e0dc,#ece4d1);position:relative">
<svg viewBox="0 0 1200 420" style="position:absolute;left:-40%;bottom:-6%;width:180%"><path d="M0 250q160-60 330-20t330-10q170-40 300 0t240 0V420H0z" fill="#b9c4b4"/><path d="M0 300q190-50 380-8t420-6q210-40 400 0V420H0z" fill="#9fae94"/></svg>
<div style="position:absolute;inset:${pad}px">${owl}</div></div></body></html>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:512,height:512}});
 const out=[['icon-512.png',512,40,false],['icon-192.png',192,40,false],['apple-touch-icon.png',180,40,false],['favicon-32.png',32,10,false],['icon-maskable-512.png',512,110,false]];
 for(const[n,sz,pad]of out){await p.setContent(page(pad,false));await p.addStyleTag({content:'.o-lids{transform:scaleY(0)} .owl{width:100%;height:100%}'});
  await p.setViewportSize({width:512,height:512});const buf=await p.locator('#i').screenshot();
  const q=await b.newPage({viewport:{width:sz,height:sz}});await q.setContent(`<img src="data:image/png;base64,${buf.toString('base64')}" style="width:${sz}px;height:${sz}px;display:block">`);
  await q.screenshot({path:path.join(root,'icons',n)});await q.close()}
 await b.close();console.log('icons done')})();
