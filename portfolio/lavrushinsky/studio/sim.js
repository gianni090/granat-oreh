let frames=0,visited=new Set(),lowest=9999;
jump(0);play();
let worst=0,prev;
for(let i=0;i<18000;i++){
 prev=[S.x,S.y];let dt=.032;
 routeStep(dt);
 if(goal!==null&&!walk)visited.add(goal);
 if(!walkable[cell(S.x,S.y)]){console.log('out of bounds',S.x,S.y);process.exit(1)}
 worst=Math.max(worst,hypot(S.x-prev[0],S.y-prev[1])/dt);
 lowest=Math.min(lowest,clear[cell(S.x,S.y)]);
 frames++;
 if(auto<0)break;
}
console.log('route stops',visited.size,visited,'time',frames*.032,'speed',worst,'min',lowest);
assert(visited.size===stops.length);
for(let s of stops)assert.strictEqual(roomAt(s[2],s[3]),s[1]);
