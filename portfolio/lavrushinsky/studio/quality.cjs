// Exercise the adaptive canvas policy, without pretending to measure a physical GPU.
const fs=require('node:fs'),assert=require('node:assert/strict');
const text=fs.readFileSync('controller.js','utf8');
const policy=text.slice(text.indexOf('  const floorPixels='),text.indexOf("  window.addEventListener('resize',resize)"));
const code=fs.readFileSync('engine.js','utf8');
const projection=code.slice(code.indexOf('function architecturalView'),code.indexOf('function getSceneContext'));
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const camera=eval(projection+';architecturalView');
for(let i=-125;i<=125;i++){
 const a=i/100,[b,off]=camera(a);
 assert(Math.abs(b-Math.atan(off)-a)<1e-8);
 if(Math.abs(a)<=.235)assert(Math.abs(b)<1e-8)
}
for(const [innerWidth,innerHeight,devicePixelRatio,compactGPU] of [[1920,1080,1,false],[390,844,3,true],[1440,900,2,false],[844,390,3,true],[3840,2160,1,false]]){
 let renderMode,dirty=false;
 const S={},canvas={},context={getParameter:()=>8192},localStorage={getItem(){},setItem(){}},els={quality:{setAttribute(){}},qualityHint:{}},$=id=>els[id];
 const resizeNow=eval(policy+';resize');
 resizeNow();
 const pixels=()=>canvas.width*canvas.height;
 const still=pixels();let now=100;
 for(let i=0;i<75;i++)renderMode(now+=60,true);
 const bottom=pixels();assert(bottom<still);
 for(let i=0;i<270;i++)renderMode(now+=16,true);
 const recovered=pixels();assert(recovered>bottom);
 renderMode(now+=330,false);assert.equal(pixels(),still);assert(!S.inMotion);
 els.quality.onclick();
 const locked=pixels();assert(locked>=still);
 for(let i=0;i<100;i++)renderMode(now+=80,true);
 assert.equal(pixels(),locked);
 els.quality.onclick();assert.equal(pixels(),still);
 console.log(innerWidth,innerHeight,{still,bottom,recovered,locked})
}
