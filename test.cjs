const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const html=fs.readFileSync(__dirname+'/index.html','utf8'),code=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const sandbox={module:{exports:{}}};vm.runInNewContext(code,sandbox);
const {LEVELS,init,move,activate}=sandbox.module.exports;
const clone=s=>JSON.parse(JSON.stringify(s)), dirs=[[0,-1],[0,1],[-1,0],[1,0]];
function solve(i){let start=init(i),q=[[start,[]]],best=new Map();for(let j=0;j<q.length;j++){let [s,path]=q[j];if(s.phase==='complete'||s.phase==='won')return {moves:s.steps,energy:s.energy,path};if(s.phase!=='playing')continue;let key=[s.x,s.y,s.shield,s.tiles.map(x=>x.join('')).join('')].join('|');if((best.get(key)??-1)>=s.energy)continue;best.set(key,s.energy);if(s.shield==='ready'){let n=clone(s);activate(n);q.push([n,[...path,'shield']])}for(const [x,y] of dirs){let n=clone(s);if(move(n,x,y))q.push([n,[...path,[x,y]]]);}}throw Error('No solution for '+i)}
let s=init(0);assert.equal(move(s,0,-1),false);assert.equal(s.energy,32);assert.equal(move(s,1,1),false);assert.equal(move(s,0.5,0.5),false);assert.equal(move(s,NaN,1),false);assert.equal(activate(s),true);assert.equal(activate(s),false);assert.equal(move(s,1,0),true);assert.equal(s.energy,31);
s=init(0);s.x=5;s.y=3;activate(s);move(s,1,0);assert.equal(s.energy,31);assert.equal(s.shield,'spent');s=init(0);s.x=5;s.y=3;move(s,1,0);assert.equal(s.energy,27);
s=init(0);s.x=6;s.y=5;s.energy=20;move(s,1,0);assert.equal(s.energy,27);assert.equal(s.tiles[5][7],'.');s.x=6;s.y=5;move(s,1,0);assert.equal(s.energy,26);
s=init(0);s.x=9;s.y=6;assert.equal(move(s,1,0),false);s.parts=s.total;assert.equal(move(s,1,0),true);assert.equal(s.phase,'complete');
s=init(0);s.energy=1;move(s,1,0);assert.equal(s.phase,'lost');assert.equal(move(s,1,0),false);
s=init(0);s.x=1;s.y=5;move(s,1,0);assert.equal(s.parts,1);assert.equal(s.tiles[5][2],'.');
s=init(0);s.x=6;s.y=5;s.energy=31;move(s,1,0);assert.equal(s.energy,32);
s=init(0);s.x=1;s.y=5;move(s,1,0);move(s,-1,0);move(s,1,0);assert.equal(s.parts,1);assert.equal(init(0).parts,0);assert.equal(init(0).tiles[5][2],'M');assert.equal(init(0).shield,'ready');
console.log('PASS: wall, invalid move, energy, shield, hazard, charge (cap and reuse), module (reuse), gate, loss, reset');
LEVELS.forEach((l,i)=>{assert.equal(l.rows.length,8);assert(l.rows.every(r=>r.length===12));assert.equal(l.rows.join('').split('S').length-1,1);assert.equal(l.rows.join('').split('E').length-1,1);assert.equal(l.rows.join('').split('M').length-1,i===0?2:3);assert.equal(l.rows[0], '############');assert.equal(l.rows[7], '############');let solved=solve(i);let state=init(i);for(let a of solved.path){if(a==='shield')activate(state);else move(state,...a)}assert.equal(state.phase,i===2?'won':'complete');console.log(l.name,JSON.stringify(solved))});
