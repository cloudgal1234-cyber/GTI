import {buildSync} from 'esbuild';import fs from 'fs';
const r=buildSync({entryPoints:['three-entry.js'],bundle:true,minify:true,format:'iife',globalName:'THREE',write:false,legalComments:'none',target:'es2020'});
const three='/* three.js — MIT License — https://threejs.org */\n'+r.outputFiles[0].text.replace(/<\/script/g,'<\\/script');
const f=(p)=>fs.readFileSync('node_modules/@fontsource/'+p).toString('base64');
const H='U+0590-05FF,U+200C-2010,U+20AA,U+FB1D-FB4F',L='U+0000-00FF,U+2000-206F,U+2190-2193';
const ff=(n,w,p,u)=>`@font-face{font-family:'${n}';font-weight:${w};src:url(data:font/woff2;base64,${f(p)}) format('woff2');unicode-range:${u}}`;
const fonts=[ff('Karantina',700,'karantina/files/karantina-hebrew-700-normal.woff2',H),ff('Karantina',700,'karantina/files/karantina-latin-700-normal.woff2',L),
ff('Assistant',400,'assistant/files/assistant-hebrew-400-normal.woff2',H),ff('Assistant',700,'assistant/files/assistant-hebrew-700-normal.woff2',H),
ff('Assistant',400,'assistant/files/assistant-latin-400-normal.woff2',L),ff('Assistant',700,'assistant/files/assistant-latin-700-normal.woff2',L)].join('\n');
const parts=fs.readdirSync('src').filter(x=>x.endsWith('.js')).sort();
const game="'use strict';\n(async()=>{\n"+parts.map(p=>`\n/* ═══════════ ${p} ═══════════ */\n`+fs.readFileSync('src/'+p,'utf8')).join('')+"\n})();";
let html=fs.readFileSync('src/index.html','utf8');
const put=(k,v)=>{html=html.split(k).join(v)};
put('/*CSS*/',fs.readFileSync('src/style.css','utf8'));put('/*FONTS*/',fonts);put('/*GAME*/',game);put('/*HUMANS*/',fs.readFileSync('humans.json','utf8'));put('/*THREE*/',three);
fs.writeFileSync('index.html',html);
console.log((html.length/1024|0)+'KB game '+(game.length/1024|0)+'KB');
