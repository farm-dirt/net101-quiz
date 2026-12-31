// Draws every outfit in items.json as a big flat picture in raw/. puff.py then turns those into soft 3D ones.
import fs from 'fs';import {createRequire} from 'module';
const {chromium}=createRequire(process.env.PLAYWRIGHT||'/opt/npm-tools/node_modules/')('playwright');
const art=JSON.parse(fs.readFileSync('items.json','utf8'));fs.mkdirSync('raw',{recursive:true});
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1500,height:1500}});
for(const [id,a] of Object.entries(art)){const g=a.replace(/stroke="#3a2f27" stroke-width="(\.\d+|1)"( stroke-linejoin="round")?/g,'');
 await p.setContent(`<body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" width="1500" height="1500" viewBox="-62 -70 125 125">${g}</svg>`);
 await p.screenshot({path:`raw/${id.replace(':','-')}.png`,omitBackground:true})}
await b.close();
