const fs=require('fs'),assert=require('assert');
const scene=unpack(new Uint8Array(require('zlib').gunzipSync(fs.readFileSync('walk/scene.gz'))));
assert(Buffer.from(scene.v).equals(fs.readFileSync('v.bin')));
assert(Buffer.from(scene.idx.buffer).equals(fs.readFileSync('i.bin')));
let old=stops.map(s=>s.slice(2,4));preparePaths(scene.clear);
let n=0,fails=0;
for(let i=0;i<stops.length;i++){
 let s=stops[i],p=s.slice(2,4);
 console.log(i,s[0],...p,dist(old[i],p).toFixed(2),clear[cell(...p)]);
 for(let t of stops){
  let r=pathfind(...p,cell(t[2],t[3]));if(!r){fails++;continue}
  for(let j=1;j<r.length;j++){assert(line(r[j-1],r[j]))} n++
 }
}
console.log(n,'paths',fails,'failures');
