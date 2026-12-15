#!/usr/bin/env node
// Draws the app icons into icons/: a bold cream owl on deep brown.
// It is a simple light shape on a dark tile, so the iPad's clear and tinted icon looks turn it into clean white glass.
// Run: node tools/make_icons.js
const path=require('path');const {chromium}=require('playwright');
const root=path.join(__dirname,'..');
const C='#f4ead3',D='#33291f';
const owl=`
<path d="M29 33 L23 13 L41 25 Z M71 33 L77 13 L59 25 Z" fill="${C}"/>
<path d="M50 21 C67 21 76 32 76 47 L76 63 C76 78 64 87 50 87 C36 87 24 78 24 63 L24 47 C24 32 33 21 50 21 Z" fill="${C}"/>
<path d="M30 28 Q50 13 70 28 L70 33 Q50 25 30 33 Z" fill="${D}" opacity=".9"/>
<circle cx="50" cy="20.5" r="2.6" fill="${D}" opacity=".9"/>
<circle cx="39.5" cy="47" r="10.5" fill="${D}"/><circle cx="60.5" cy="47" r="10.5" fill="${D}"/>
<circle cx="39.5" cy="47" r="7.2" fill="${C}"/><circle cx="60.5" cy="47" r="7.2" fill="${C}"/>
<circle cx="40.5" cy="48" r="4.3" fill="${D}"/><circle cx="61.5" cy="48" r="4.3" fill="${D}"/>
<circle cx="42" cy="46.3" r="1.4" fill="${C}"/><circle cx="63" cy="46.3" r="1.4" fill="${C}"/>
<path d="M46 55 L54 55 L50 61.5 Z" fill="${D}"/>
<path d="M41 68 q3 3.2 6 0 M47 68 q3 3.2 6 0 M53 68 q3 3.2 6 0 M44 75 q3 3.2 6 0 M50 75 q3 3.2 6 0" stroke="${D}" stroke-width="2.8" fill="none" stroke-linecap="round"/>
<path d="M27 56 q-2 14 6 24 M73 56 q2 14 -6 24" stroke="${D}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
const page=(scale,mono)=>mono?`<html><body style="margin:0;background:transparent"><svg id="i" style="display:block" width="512" height="512" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><g transform="translate(50 52) scale(${scale}) translate(-50 -50)">${owl.replaceAll(C,'#ffffff').replaceAll(D,'#000000')}</g></svg></body></html>`:`<html style="background:#2a211a"><body style="margin:0;background:#2a211a"><svg id="i" style="display:block" width="512" height="512" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
<defs><radialGradient id="bg" cx="50%" cy="32%" r="80%"><stop offset="0" stop-color="#5b4836"/><stop offset=".65" stop-color="#3a2f24"/><stop offset="1" stop-color="#2a211a"/></radialGradient></defs>
<rect x="-2" y="-2" width="104" height="104" fill="url(#bg)"/>
<g transform="translate(50 52) scale(${scale}) translate(-50 -50)">${owl}</g></svg></body></html>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:512,height:512}});
 // name, size in pixels, owl size, monochrome (white owl on clear, for Android themed icons)
 const out=[['icon-512.png',512,.92],['icon-384.png',384,.92],['icon-256.png',256,.92],['icon-192.png',192,.92],['icon-144.png',144,.92],['icon-128.png',128,.92],['icon-96.png',96,.92],['icon-72.png',72,.95],['icon-48.png',48,1],
  ['apple-touch-icon.png',180,.92],['apple-touch-icon-167.png',167,.92],['apple-touch-icon-152.png',152,.92],['apple-touch-icon-120.png',120,.92],
  ['favicon-32.png',32,1.05],['favicon-16.png',16,1.1],['icon-maskable-512.png',512,.7],['icon-maskable-192.png',192,.7],['icon-monochrome-512.png',512,.7,true]];
 for(const[n,sz,sc,mono]of out){await p.setContent(page(sc,mono));const buf=await p.locator('#i').screenshot({omitBackground:!!mono});
  const q=await b.newPage({viewport:{width:sz,height:sz}});await q.setContent(`<body style="margin:0;background:transparent"><img src="data:image/png;base64,${buf.toString('base64')}" style="width:${sz}px;height:${sz}px;display:block">`);
  await q.screenshot({path:path.join(root,'icons',n),omitBackground:!!mono});await q.close()}
 await b.close();console.log('icons done')})();
// Android themed icon: keep only the light owl shape, with the dark marks cut out.
process.on('beforeExit',()=>{if(globalThis._monoDone)return;globalThis._monoDone=1;require('child_process').execSync(`python3 -c "
from PIL import Image,ImageChops
im=Image.open('icons/icon-monochrome-512.png').convert('RGBA');r,g,b,a=im.split()
out=Image.new('RGBA',im.size,(255,255,255,0));out.putalpha(ImageChops.multiply(a,r));out.save('icons/icon-monochrome-512.png')"`,{cwd:root})});
