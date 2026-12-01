// Usage: node scan-comments.mjs <repo-root> <out-file>
import {execSync} from 'node:child_process';
import fs from 'node:fs';
const root=process.argv[2]||process.cwd();
const outFile=process.argv[3]||'comments-full.txt';
const files=execSync("git ls-files '*.ts' '*.tsx'",{cwd:root,maxBuffer:1e9}).toString().split('\n').filter(f=>f&&!f.endsWith('.d.ts')&&!/node_modules|\.understand-anything|\.generated\.|\/generated\/|\.gen\.|routeTree|sst-env/.test(f));
const HIST=/\b(previously|formerly|used to|no longer|was changed|migration step|phase \d|scheduled for deletion|TODO remove after|temporary until)\b|\.claude\/plans\/|\bplan §/i;const LEG=/\blegacy\b/i;
const NARR=/^\s*(new|updated|added|fix:?|changed)\s*$|^-{2,}.*-{2,}$|^={3,}.*={3,}$|^[─━]{2,}.*[─━]*$|\bin case\b/i;
const CODE=/^\s*(const|let|import|return|await|export|if \(|for \(|function)\b[^.]*[;({=]/;
const out={leg:[],hist:[],narr:[],code:[],long:[]};
const pkg=f=>{const p=f.split('/');return (p[0]==='apps'||p[0]==='packages')?p[0]+'/'+p[1]:p[0]};
for(const f of files){
 let src;try{src=fs.readFileSync(root+'/'+f,'utf8')}catch{continue}
 const lines=src.split('\n');
 let i=0;
 while(i<lines.length){
  const t=lines[i].trim();
  if(t.startsWith('//')&&!t.startsWith('///')){
   let j=i;const blk=[];
   while(j<lines.length&&lines[j].trim().startsWith('//')){blk.push(lines[j].trim().replace(/^\/\/+\s?/,''));j++}
   const real=blk.filter(x=>!/^(biome-ignore|@ts-|eslint|prettier|istanbul|v8 |c8 |#region|#endregion)/.test(x));
   if(blk.length>2&&!/^\s*(biome-ignore|@ts-)/.test(blk[0])) out.long.push([f,i+1,blk.length,blk[0]]);
   blk.forEach((x,k)=>{
     if(HIST.test(x))out.hist.push([f,i+k+1,x]);else if(LEG.test(x))out.leg.push([f,i+k+1,x]);
     if(NARR.test(x))out.narr.push([f,i+k+1,x]);
     if(CODE.test(x))out.code.push([f,i+k+1,x]);
   });
   i=j;continue;
  }
  const tt=lines[i].trim();const s=(tt.startsWith('/*')||tt.startsWith('{/*'))?lines[i].indexOf('/*'):-1;
  if(s>=0){
   let j=i;
   if(!lines[i].includes('*/',s+2)){while(j<lines.length&&!lines[j].includes('*/'))j++}
   const blk=lines.slice(i,j+1).map(x=>x.replace(/^\s*\/?\*+\/?\s?/,'').replace(/\*\/\s*$/,'').trim());
   const content=blk.filter(x=>x!=='');
   if(content.length>2&&!/^(eslint|istanbul|@vitest|biome)/.test(content[0])) out.long.push([f,i+1,content.length,content[0]]);
   blk.forEach((x,k)=>{
     if(HIST.test(x))out.hist.push([f,i+k+1,x]);
     if(NARR.test(x))out.narr.push([f,i+k+1,x]);
   });
   i=j+1;continue;
  }
  i++;
 }
}
out.long.sort((a,b)=>b[2]-a[2]);
const cnt=(arr)=>{const m={};arr.forEach(r=>{const k=pkg(r[0]);m[k]=(m[k]||0)+1});return m};
let txt='FILES '+files.length+'\n';
for(const k of ['hist','leg','narr','code','long']){txt+=`\n## COUNT ${k} total=${out[k].length} ${JSON.stringify(cnt(out[k]))}\n`}
for(const k of ['hist','leg','narr','code']){txt+=`\n## ${k}\n`+out[k].map(r=>`${r[0]}:${r[1]} :: ${r[2]}`).join('\n')+'\n'}
txt+='\n## long\n'+out.long.map(r=>`${r[0]}:${r[1]} :: ${r[2]} lines :: ${r[3]}`).join('\n')+'\n';
fs.writeFileSync(outFile,txt);
console.log(txt.split('\n').filter(l=>l.startsWith('## COUNT')||l.startsWith('FILES')).join('\n'));
