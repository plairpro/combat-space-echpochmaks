import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import worker from "./index.js";

const source = await readFile(new URL("./index.js", import.meta.url), "utf8");
const { beats, fighter, advance, arms, recordFight, mass } = new Function(
  source.slice(0, source.indexOf("const PAGE=")) +
  "\nreturn {beats,fighter,advance,arms,recordFight,mass};"
)();
assert.equal(beats(2, 0), true); // paper beats rock
assert.equal(beats(0, 1), true); // rock beats scissors
assert.equal(beats(1, 2), true); // scissors beat paper
for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
  if (a !== b) assert.notEqual(beats(a, b), beats(b, a));
}
const make = (name, order) => ({
  ...fighter(name.padEnd(24, "0"), name, "/avatar/0.webp", order),
  x: 500, y: 350, a: 0, vx: 0, vy: 0, va: 0, waiting: false
});
const now = Date.now();
for (const [aTip, bTip] of [[0,1],[1,2],[2,0],[1,0],[2,1],[0,2]]) {
  const a = make("A", [aTip,(aTip+1)%3,(aTip+2)%3]);
  const b = make("B", [bTip,(bTip+1)%3,(bTip+2)%3]);
  const state = {dead:{},events:[],battles:0};
  recordFight(state,a,b,0,0,arms(a)[0],arms(b)[0],now);
  assert.equal(state.events[0].w, beats(aTip,bTip) ? "A" : "B");
  assert.equal(a.hp+b.hp,10);
  assert.equal(a.shieldUntil,now+800);
  assert.equal(b.shieldUntil,now+800);
  assert.equal(a.shieldWin,!b.shieldWin);
  assert.ok(Math.abs(a.vx*mass(a)+b.vx*mass(b))<1e-8);
  assert.ok(Math.abs(a.vy*mass(a)+b.vy*mass(b))<1e-8);
}
function contact(aTip,bTip,shield=0) {
  const a=make("A",[aTip,(aTip+1)%3,(aTip+2)%3]);
  const b=make("B",[bTip,(bTip+1)%3,(bTip+2)%3]); b.a=Math.PI;
  const av=arms(a)[0],bv=arms(b)[0];
  b.x=a.x+av[0]-bv[0]+34;b.y=a.y+av[1]-bv[1];
  a.shieldUntil=shield;b.shieldUntil=shield;
  const others=Array.from({length:3},(_,i)=>({...make("C"+i,[0,1,2]),bot:true,pub:"bot"+i,x:850,y:100+i*170}));
  return {at:now-25,players:[a,b,...others],events:[],dead:{},battles:0};
}
let same=contact(0,0);advance(same,now);
assert.equal(same.events.length,0);assert.ok(same.rebounds.length>0);
let hit=contact(2,0);advance(hit,now);
assert.equal(hit.events[0]?.w,"A");assert.equal(hit.battles,1);
let guarded=contact(2,0,now+500);advance(guarded,now);
assert.equal(guarded.events.length,0);
for (const [origin, status] of [["https://plairpro.github.io",204],["https://example.com",403]]) {
  const r=await worker.fetch(new Request("https://example.com/api/join",{method:"OPTIONS",headers:{Origin:origin}}),{});
  assert.equal(r.status,status);
}
console.log("Rules, contact, cooldown, recoil and CORS OK");
