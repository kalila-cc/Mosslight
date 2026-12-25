// Run with: node --test tests/unit/life.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
global.window = global;
require('../../src/simulation/life.js');

const origin = 1765872000000, sun = {kind:'clear',daylight:1}, moon = {kind:'clear',daylight:0};
const mochi = {id:'mochi',name:'糯米',x:700,y:710,species:'cat',trait:'好奇'};
const food = {id:'food',name:'苹果筐',kind:'food',x:810,y:730,area:'果园'};
const play = {id:'toy',name:'小皮球',kind:'play',x:670,y:820,area:'果园'};
function simulate(options={}) {
  let now = options.now ?? origin;
  const effects = [];
  const town = TownLife.create({people:[mochi],places:[food,play],blocks:[],now,emit:e=>effects.push(e),...options});
  const advance = (seconds,conditions=sun,check=null) => {
    for (let i=0; i<Math.round(seconds*10); i++) {
      now += 100;
      town.tick(0.1,now,conditions);
      if (check) check(town.actors);
    }
  };
  return {...town,advance,effects,now:()=>now};
}
function navigable(a,blocks) {
  assert(a.x>=460 && a.x<=(blocks.some(b=>b.type==='sea')?5800:4840) && a.y>=410 && a.y<=2160);
  for (const w of blocks) {
    if (a.x>w.x && a.x<w.x+w.w && a.y>w.y && a.y<w.y+w.h) assert.fail('Walked through '+JSON.stringify(w)+' at '+a.x+','+a.y);
  }
}
test('opening glance and stroll are the same by night and day', () => {
  for (const weather of [moon,sun]) {
    const g = simulate(), a = g.actors[0];
    g.advance(4.9,weather);
    assert.equal(a.state,'idle');
    assert.equal(a.x,mochi.x);
    assert.equal(a.y,mochi.y);
    g.advance(0.3,weather);
    assert.equal(a.state,'walk');
    assert.equal(a.speed,25);
    assert.notEqual(a.x,mochi.x);
  }
});
test('moving animals detour around a house, an overlapping obstacle and a pond', () => {
  const blocks = [{x:780,y:630,w:130,h:145},{x:870,y:655,w:110,h:215},{x:1020,y:570,w:115,h:315}];
  const g = simulate({blocks});
  const a = g.actors[0];
  g.act('call',1210,710,a.id);
  const checkpoint = () => navigable(a,blocks);
  g.advance(8,sun,checkpoint);
  assert.equal(a.target.kind,'call');
  const restored = simulate({blocks,now:g.now(),saved:g.serialize()});
  const b = restored.actors[0];
  assert.deepEqual(b,a);
  for (let i=0; i<320 && b.target; i++) restored.advance(0.1,sun,()=>navigable(b,blocks));
  assert.equal(b.target,null);
  assert.equal(b.x,1210);
  assert.equal(b.y,710);
  restored.act('ball',831,650,b.id);
  navigable(b.target,blocks);
  assert.equal(b.target.y,625);
  restored.act('call',0,0,b.id);
  assert.deepEqual(b.target,{kind:'call',x:460,y:410});
});
test('a wall across the whole map cannot be crossed', () => {
  const g = simulate({blocks:[{x:980,y:0,w:100,h:2500}]});
  assert.match(g.act('call',1250,700,mochi.id),/没有/);
  assert.equal(g.actors[0].target,null);
});
test('every intervention leaves a personal memory and visible effects', () => {
  const g = simulate();
  const a = g.actors[0];
  g.act('pet',0,0,a.id);
  assert.match(g.inspect(a.id).memory,/摸/);
  g.act('snack',food.x,food.y,a.id);
  g.advance(4);
  assert.equal(a.state,'eat');
  assert.equal(g.inspect(a.id).favorite,food.name);
  g.act('ball',play.x,play.y,a.id);
  g.advance(5);
  assert.equal(a.state,'play');
  assert.equal(g.inspect(a.id).favorite,play.name);
  g.act('call',food.x,food.y,a.id);
  g.advance(5);
  assert.match(g.inspect(a.id).memory,/散步路线/);
  assert.equal(g.inspect(a.id).favorite,food.name);
  assert.equal(g.journal.length,4);
  for (const kind of ['heart','food','ball','spark']) assert(g.effects.some(e=>e.kind===kind));
  const restored = simulate({saved:g.serialize(),now:g.now()});
  assert.deepEqual(restored.inspect(a.id),g.inspect(a.id));
  assert.deepEqual(restored.actors,g.actors);
  assert.deepEqual(restored.journal,g.journal);
});
test('a visitor turns back towards the prop after walking out to either side', () => {
  const sides = new Set();
  for (let i=0; i<16; i++) {
    const basket = {...food,x:mochi.x,y:mochi.y,baseX:mochi.x-12};
    const g = simulate({places:[basket],now:origin+i*1000});
    assert(g.approach(mochi.id,basket.id));
    g.advance(2);
    const a = g.actors[0];
    assert.equal(a.state,'eat');
    sides.add(a.dir);
    assert.equal(a.dir,Math.sign(basket.baseX-a.x));
  }
  assert.equal(sides.size,2);
});
test('all three encounter types leave friendships, which survive reloads', () => {
  for (const species of [['cat','dog'],['cat','human'],['human','human']]) {
    const people = species.map((kind,i)=>({id:'a'+i,name:'角色'+i,species:kind,x:700+66*i,y:725,trait:'亲人'}));
    const g = simulate({people});
    g.advance(90);
    const info = g.inspect('a0');
    assert(info.friends.length>0,species.toString());
    assert.equal(info.friends[0].id,'a1');
    assert.equal(info.friends[0].score,g.inspect('a1').friends[0].score);
    assert(g.journal.some(n=>n.ids.length===2));
    assert.deepEqual(simulate({people,now:g.now(),saved:g.serialize()}).inspect('a0'),info);
  }
});
test('a saved face-to-face encounter resolves to a shared walk with distinct seats', () => {
  const people = [
    {id:'a',name:'阿爪',x:730,y:800,species:'dog',trait:'亲人'},
    {id:'b',name:'小蓝',x:730,y:835,species:'cat',trait:'亲人'}
  ];
  const places = [{id:'station',name:'小车站',x:790,y:920,kind:'play'}];
  const g = simulate({people,places,now:origin+10000});
  g.advance(3.4);
  assert(g.actors.every(a=>a.state==='chat' && a.moving));
  const resumed = simulate({people,places,saved:g.serialize(),now:g.now()});
  resumed.advance(1.5); g.advance(1.5);
  const [a,b] = resumed.actors;
  assert.deepEqual(resumed.actors,g.actors);
  assert(Math.abs(a.x-b.x)>=88);
  assert.equal(a.dir,-b.dir);
  assert.deepEqual(resumed.journal,g.journal);
  assert.equal(resumed.inspect('a').favorite,'小车站');
  resumed.advance(10);
  assert(resumed.actors.every(a=>a.state==='play'));
  assert(Math.abs(a.x-b.x)>70);
});
test('a long break does not flood the journal or emit old effects', () => {
  const people = Array.from({length:12},(_,i)=>({...mochi,id:i ? String(i) : 'mochi',x:700+90*(i%4),y:650+90*(i%3)}));
  const g = simulate({people});
  g.act('pet',0,0,'mochi');
  const before = g.serialize(), now = origin+86400000*120;
  const other = simulate({people,saved:before,now});
  other.tick(0,now,moon);
  assert(other.journal.length<=5);
  assert.deepEqual(other.journal.at(-1),before.journal.at(-1));
  assert.equal(other.effects.length,0);
  assert.notDeepEqual(other.actors[0],g.actors[0]);
  assert.equal(other.serialize().at,now);
  const snapshot = other.serialize();
  assert.deepEqual(snapshot,simulate({people,saved:snapshot,now}).serialize());
});

test('a clicked destination and the whole arrival pause survive company and reloads', () => {
  const people = [mochi,{...mochi,id:'dog',name:'吐司',x:994,trait:'亲人'}];
  const places = [{...food,x:1000}];
  for (const legacy of [false,true]) for (const kind of ['approach','ball','snack','call']) {
    let g = simulate({people,places});
    if (kind==='approach') assert(g.approach('mochi',food.id));
    else g.act(kind,1000,710,'mochi');
    function reload() {
      const saved = g.serialize();
      if (legacy) for (const r of saved.residents) delete r.brain.playerAction;
      Object.assign(saved.residents[1].brain,{wait:60,until:0});
      g = simulate({people,places,saved,now:g.now()});
    }
    reload();
    g.advance(4);
    reload();
    for (let i=0;i<120 && g.actors[0].moving;i++) g.advance(.1);
    assert.equal(g.actors[0].state,({approach:'eat',ball:'play',snack:'eat',call:'idle'})[kind]);
    reload();
    const before = g.serialize().residents[0];
    g.advance(Math.floor(before.brain.wait*10)/10-.1,sun,([a])=>assert.equal(a.state,before.state));
    g.advance(.3);
    assert.equal(g.serialize().residents[0].brain.playerAction,false);
  }
});
test('restored blooms register without awarding or diluting preferences', () => {
  const flower = {id:'g1',name:'花丛',x:710,y:710,kind:'flower'};
  const g = simulate();
  g.approach('mochi',food.id);
  g.addFlower(flower);
  const saved = g.serialize(), likes = saved.residents[0].brain.likes;
  assert.equal(likes.g1,25);
  const restored = simulate({saved});
  restored.addFlower(flower,true);
  assert.deepEqual(restored.serialize().residents[0].brain.likes,likes);
  assert(restored.approach('mochi',flower.id));
});

const toast={...mochi,id:'toast',name:'吐司',species:'dog',x:2810,y:722};
test('redirecting an invitation sprint brakes for a reversal but keeps forward momentum',()=>{
  for (const direction of [-1,1]) {
    const g=simulate({people:[mochi,{...toast,y:mochi.y}]}), [a,b]=g.actors;
    assert(g.invite(a.id,b.id).ok);
    g.advance(.7);
    const x=a.x;
    g.advance(.1);
    assert(Math.abs(a.x-x-9.4)<1e-6);
    const turn=a.x;
    g.act('call',turn+direction*160,a.y,a.id);
    assert.equal(g.invited(b.id),null);
    g.advance(.1);
    const first=(a.x-turn)*direction;
    assert(first>0);
    if(direction<0) assert(first<=a.speed*.035+1e-6);
    else assert(first>a.speed*.1);
    g.advance(6);
    assert.equal(a.x,turn+direction*160);
  }
});
test('one-sided sidesteps ease in and out while both greeting clocks stay together',()=>{
  const people=[
    {id:'a',name:'阿爪',x:460,y:800,species:'dog',trait:'亲人'},
    {id:'b',name:'小蓝',x:461,y:835,species:'cat',trait:'亲人'}
  ];
  let g=simulate({people,now:origin+10000});
  for(let i=0;i<50 && !g.meeting(g.actors[0]);i++) g.advance(.1);
  const steps=[];
  for(let i=0;i<40 && g.actors[1].moving;i++){
    const [a,b]=g.actors;
    assert(!a.moving);
    assert.equal(g.meeting(a).phase,0);
    assert.equal(g.meeting(b).phase,0);
    const x=b.x;
    g.advance(.1);
    steps.push(b.x-x);
    if(i===2){
      const saved=g.serialize();
      saved.residents[0].brain.wait-=.3; // Legacy partner advanced alone.
      g=simulate({people,saved,now:g.now()});
    }
  }
  const [a,b]=g.actors;
  assert.equal(b.x-a.x,94);
  assert(steps.every(d=>d>0) && steps[0]<steps[3] && steps.at(-1)<steps[3]);
  g.advance(1,sun,()=>assert.equal(g.meeting(a).phase,g.meeting(b).phase));
  assert(g.meeting(a).phase>0);
  g.advance(6);
  assert(!g.meeting(a) && !g.meeting(b));
});
test('a named pair leaves an occupied spot free for the resident already there',()=>{
  const third={...mochi,id:'baker',species:'human',x:850};
  const g=simulate({people:[mochi,{...toast,x:1000,y:mochi.y},third]});
  assert(g.invite('mochi','toast').ok);
  g.advance(3.5);
  const [a,b,c]=g.actors;
  assert.equal(g.meeting(a)?.partner,b);
  for (const p of [a,b]) assert(Math.hypot(c.x-p.x,c.y-p.y)>86);
});
test('a requested meeting travels around obstacles, resumes and makes one shared memory',()=>{
  const people=[mochi,toast], blocks=[{x:1430,y:520,w:520,h:390}];
  let g=simulate({people,blocks});
  const before=g.actors.map(({x,y})=>[x,y]);
  assert(g.invite('mochi','toast').ok);
  assert.deepEqual(g.actors.map(({x,y})=>[x,y]),before);
  let waiting=0;
  for (let i=0;i<200 && !g.meeting(g.actors[0]);i++) {
    if (i===32) g=simulate({people,blocks,saved:g.serialize(),now:g.now()});
    const last=g.actors.map(({x,y})=>({x,y}));
    g.advance(.1);
    for (const [j,a] of g.actors.entries()) {
      assert.equal(g.invited(a.id),people[1-j].id);
      navigable(a,blocks);
      assert(Math.hypot(last[j].x-a.x,last[j].y-a.y)<9.5);
    }
    if (g.actors.some(a=>!a.moving)) waiting++;
  }
  const [a,b]=g.actors;
  assert.equal(g.meeting(a).partner,b);
  assert(Math.abs(a.x-b.x)>=62);
  assert(waiting<25);
  assert.match(g.inspect(a.id).memory,/吐司/);
  assert.match(g.inspect(b.id).memory,/糯米/);
  assert.equal(g.journal.length,1);
  g=simulate({people,blocks,saved:g.serialize(),now:g.now()});
  assert.equal(g.invited(a.id),b.id);
  g.advance(7);
  assert.equal(g.invited(a.id),null);
  assert.equal(g.invited(b.id),null);
  assert.equal(g.journal.length,1);
});
test('invalid and blocked requests preserve existing plans, valid interruptions free both partners',()=>{
  const people=[mochi,toast,{...toast,id:'three',x:920},{...toast,id:'baker',species:'human'}];
  const blocks=[{x:1300,y:0,w:100,h:2400}];
  const g=simulate({people,blocks});
  assert(g.invite('mochi','three').ok);
  g.advance(.4);
  for (const id of ['mochi','toast','baker','missing']) {
    assert.equal(g.invite('mochi',id).ok,false);
    assert.equal(g.invited('mochi'),'three');
  }
  g.act('pet',0,0,'three');
  assert.equal(g.invited('mochi'),null);
  assert.equal(g.invited('three'),null);
  assert(!g.actors[0].moving);
  const next=simulate({people});
  next.invite('toast','three');
  next.invite('mochi','three');
  assert.equal(next.invited('toast'),null);
  next.advance(2);
  assert(next.meeting(next.actors[0]));
  assert(next.approach('mochi',food.id));
  assert.equal(next.invited('three'),null);
  assert.equal(next.meeting(next.actors[2]),null);
  assert.equal(next.actors[0].state,'walk');
});
const hostA={...mochi,id:'baker',name:'阿禾',species:'human',home:{x:650,y:710}};
const hostB={...toast,id:'artist',name:'小满',species:'human',home:{x:2850,y:722}};
const daytime={...sun,hour:12},late={...moon,hour:23};
test('either resident can invite an animal or another resident, including across a reload',()=>{
  for(const people of [[hostA,toast],[hostA,hostB]])for(const reverse of [false,true]){
    let g=simulate({people});
    const [first,second]=reverse?[people[1],people[0]]:people;
    g.tick(0,g.now(),daytime);
    assert(g.invite(first.id,second.id).ok);
    g.advance(1,daytime);
    const reload=()=>{g=simulate({people,saved:g.serialize(),now:g.now()});};
    reload();
    assert.equal(g.invited(first.id),second.id);
    assert.equal(g.invited(second.id),first.id);
    for(let i=0;i<300&&!g.meeting(g.actors[0]);i++)g.advance(.1,daytime);
    assert.equal(g.meeting(g.actors[0])?.partner,g.actors[1]);
    assert.equal(g.journal.length,1);
    reload();
    assert.equal(g.meeting(g.actors[1])?.partner,g.actors[0]);
    g.advance(1.2,daytime);
    assert(g.actors.every(a=>a.bubble));
    g.advance(6,daytime);
    assert(g.actors.every(a=>g.invited(a.id)===null));
    assert.equal(g.journal.length,1);
  }
});

test('a time change releases both ends of a walk, a one-sided wait or a greeting immediately',()=>{
  const child={...hostA,id:'lang',name:'阿浪'};
  const people=[child,toast];
  for(const phase of ['walk','waiting','chat']){
    const g=simulate({people});
    g.tick(0,g.now(),daytime);
    assert(g.invite(toast.id,child.id).ok);
    const reached=()=>phase==='walk'?g.actors.every(a=>a.moving):
      phase==='waiting'?g.actors.filter(a=>a.moving).length===1:!!g.meeting(g.actors[0]);
    for(let i=0;i<800&&!reached();i++)g.advance(.1,daytime);
    assert(reached(),phase);
    const saved=g.serialize();
    const restored=simulate({people,saved,now:g.now()});
    assert.equal(restored.invited(toast.id),child.id);
    const evening={...sun,hour:19};
    restored.tick(0,restored.now(),evening);
    for(const a of restored.actors){
      assert.equal(restored.invited(a.id),null);
      assert.equal(restored.meeting(a),null);
    }
    assert(restored.serialize().residents.every(r=>!r.brain.waiting&&!r.brain.goal?.rendezvous));
    assert(!restored.invite(child.id,toast.id).ok);
    assert(!restored.invite(toast.id,child.id).ok);
    restored.advance(.2,evening);
    assert(restored.serialize().residents[0].brain.goal?.home || restored.actors[0].state==='sleep');
    restored.act('call',1940,710,toast.id);
    assert(restored.actors[1].moving);
  }
  const g=simulate({people:[hostA,hostB]});
  g.tick(0,g.now(),daytime);
  assert(g.invite(hostA.id,hostB.id).ok);
  g.tick(0,g.now(),late);
  assert(g.actors.every(a=>g.invited(a.id)===null));
  assert(!g.invite(hostA.id,hostB.id).ok);
});

test('a missing partner or changed map releases an in-flight invitation on load',()=>{
  const people=[mochi,toast], g=simulate({people});
  g.invite('mochi','toast');
  g.advance(1);
  const saved=g.serialize();
  for (const options of [{people:[mochi]},{people,blocks:[{x:990,y:0,w:120,h:2500}]}]) {
    const restored=simulate({...options,saved,now:g.now()});
    for (const a of restored.actors) {
      assert.equal(restored.invited(a.id),null);
      assert.equal(a.state,'idle');
    }
  }
});
test('a legacy save can start and finish a meeting in a one-lane passage',()=>{
  const people=[mochi,{...toast,x:700,y:1060}];
  const blocks=[{x:460,y:410,w:215,h:1750},{x:725,y:410,w:4115,h:1750}];
  const saved=simulate({people,blocks}).serialize();
  for (const {brain} of saved.residents) {
    for (const key of ['partner','waiting','velocity']) delete brain[key];
  }
  const g=simulate({people,blocks,saved});
  const [a,b]=g.actors;
  assert(g.invite(a.id,b.id).ok);
  g.advance(4,sun,list=>{
    for (const actor of list) navigable(actor,blocks);
    assert(b.y-a.y>=60);
  });
  assert(g.meeting(a));
  g.advance(7);
  assert.equal(g.invited(a.id),null);
  assert.equal(g.invited(b.id),null);
});
test('walkers accelerate, pass a parked neighbour and slow before stopping',()=>{
  const people=[mochi,{...toast,x:850,y:710}];
  const saved=simulate({people}).serialize();
  saved.residents[1].brain.wait=30;
  const g=simulate({people,saved}), [a,b]=g.actors;
  g.act('call',1030,710,a.id);
  const steps=[];
  while (a.moving && steps.length<160) {
    const {x,y}=a;
    g.advance(.1);
    steps.push(Math.hypot(x-a.x,y-a.y));
    assert(Math.hypot(a.x-b.x,a.y-b.y)>48);
  }
  assert.equal(a.x,1030);
  assert(steps[0]<steps[3] && steps.at(-1)<steps[3]);
});
test('the weather hour drives the shift while journal time stays on the real clock',()=>{
  const people=[{...mochi,id:'baker',species:'human'}];
  const places=[{...food,name:'出炉的面包篮'}];
  const saved=simulate({people,places}).serialize();
  Object.assign(saved.residents[0].brain,{goal:{x:700,y:710,place:'food'}});
  for (const [hour,working] of [[0,false],[8,true]]) {
    const g=simulate({people,places,saved});
    g.advance(.1,{...(hour===0?moon:sun),hour});
    assert.equal(g.actors[0].state,'idle');
    assert.equal(g.actors[0].action==='把第一炉面包装好',working);
    assert.equal(g.serialize().at,origin+100);
  }
});

const baker={...mochi,id:'baker',species:'human',name:'阿禾'};
const bakery={...food,name:'出炉的面包篮'};
const bench={id:'seat',type:'bench',kind:'rest',name:'湖边长椅',x:700,y:710};
function onArrival(person,place,weather,seed=1){
  const options={people:[person],places:[place]};
  const saved=simulate(options).serialize();
  saved.seed=seed;
  saved.residents[0].brain.goal={x:person.x,y:person.y,place:place.id};
  const g=simulate({...options,saved});
  g.advance(.1,weather);
  assert.equal(g.serialize().residents[0].brain.lastPlace,place.id);
  return g;
}
const bakerAtHome={...baker,home:{x:baker.x,y:baker.y}};
test('only a resident at their own door can fall asleep at night',()=>{
  for(const [hour,daylight,sleep] of [
    [4,0,true],[5,0,false],[12,0,false],[21,0,false],
    [22,.32,false],[22,.31,true],[23,1,false],[0,0,true]
  ]){
    const weather={kind:'clear',hour,daylight};
    const g=simulate({people:[bakerAtHome]});
    g.advance(.1,weather);
    assert.equal(g.actors[0].state,sleep?'sleep':'idle',JSON.stringify({hour,daylight}));
    assert.notEqual(onArrival(baker,bakery,weather).actors[0].state,'sleep','a workplace is not a bed');
  }
});
test('switching from midnight to daytime wakes a sleeper on the first tick, including old saves',()=>{
  const g=simulate({people:[bakerAtHome]});
  g.advance(.1,{...moon,hour:0});
  assert.equal(g.actors[0].state,'sleep');
  const saved=g.serialize();
  delete saved.residents[0].brain.playerAction;
  const day={...sun,hour:12};
  g.advance(.1,day);
  assert.notEqual(g.actors[0].state,'sleep');
  const restored=simulate({people:[bakerAtHome],saved,now:saved.at});
  restored.tick(0,saved.at,day);
  assert.notEqual(restored.actors[0].state,'sleep');
  assert.equal(restored.serialize().at,saved.at);
});
test('humans stay awake on daytime walks and rest stops even in dark rain',()=>{
  const places=[bench,{...bench,id:'camp',type:'fire',name:'松果篝火'}];
  for(const kind of ['clear','cloud','rain','storm']){
    const weather={kind,daylight:kind==='clear'?1:.12,hour:13};
    for(const place of places){
      const g=onArrival(baker,place,weather);
      assert.equal(g.actors[0].state,'idle');
    }
    const g=simulate({people:[baker],places});
    g.advance(900,weather,([a])=>assert.notEqual(a.state,'sleep',kind));
  }
});
test('daytime animal naps at a bench are occasional and short',()=>{
  const weather={...sun,hour:13};
  let naps=0;
  for(let i=1;i<=128;i++){
    const g=onArrival(mochi,bench,weather,Math.imul(i,0x9e3779b9)>>>0);
    if(g.actors[0].state!=='sleep')continue;
    naps++;
    let elapsed=0;
    while(elapsed<400 && g.actors[0].state==='sleep'){
      g.advance(.1,weather);
      elapsed++;
    }
    assert(elapsed>=59 && elapsed<=141,'daytime nap must last about 6 to 14 seconds');
  }
  assert(naps>0 && naps<64,'expected occasional naps in 128 seeded visits, got '+naps);
});

// Optional integration test for this project's full map.
const entry = path.resolve(__dirname,'../../src/simulation/data.js');
function layout(){
  const out = require('esbuild').buildSync({entryPoints:[entry],bundle:true,write:false,format:'cjs'}).outputFiles[0].text;
  const data = {};
  new Function('module',out)(data);
  return data.exports;
}

test('camp: human and animal paths skirt the painted canvas and guy rope, even on reload',()=>{
  const {people,blocks,scenery}=layout(), tent=scenery.find(o=>o.type==='tent');
  // Independent measurements from the two bottom corners and the rope in scenery.js.
  // Do not derive these bounds from the navigation rectangles under test.
  function clearFeet(a){
    const x=(a.x-tent.x)/tent.k,y=(a.y-tent.y)/tent.k;
    assert(!(x>-142 && x<147 && y>-97 && y<15),'tent '+a.id+' at '+x+','+y);
    assert(!(x>119 && x<161 && y>-32 && y<5),'rope '+a.id+' at '+x+','+y);
  }
  const runs=[
    ['artist',1906,1752,1906,1964], // Previously walked straight through the tent peg.
    ['baker',1660,1750,1660,1992],
    ['honey',1770,1750,1770,1970],
    ['mochi',2028,1820,1510,1915],
    ['toast',1906,1964,1906,1752]
  ];
  for(const [id,x,y,gx,gy] of runs){
    const p=people.find(o=>o.id===id),goal={x:gx,y:gy};
    const saved={v:1,at:origin,seed:1270107,residents:[{id,x,y,speed:55,state:'walk',
      brain:{goal,pace:55,wait:0,playerAction:true}}]};
    let town=simulate({people:[p],places:[],blocks,saved});
    if(p.species!=='human')town.act('ball',gx,gy,id);
    for(let i=0;i<450&&town.actors[0].moving;i++){
      const prev={x:town.actors[0].x,y:town.actors[0].y};
      town.advance(.1);
      const a=town.actors[0];
      clearFeet(a);
      assert(Math.hypot(a.x-prev.x,a.y-prev.y)<6,id+' jumped');
      if(i===24){
        town=simulate({people:[p],places:[],blocks,now:town.now(),saved:town.serialize()});
        assert.equal(town.actors[0].x,a.x);
        assert.equal(town.actors[0].y,a.y);
      }
    }
    const a=town.actors[0];
    assert(Math.hypot(a.x-gx,a.y-gy)<.01,id+' did not reach the goal');
  }
  const legacy={v:1,at:origin,seed:1,residents:[{id:'mochi',x:1906,y:1902,state:'walk',
    brain:{goal:{x:1647,y:1905,command:'call'},trust:42,memory:'来过松果营地'}}]};
  const g=simulate({blocks,saved:legacy});
  const pet=g.actors[0];
  assert.equal(g.inspect(pet.id).memory,'来过松果营地');
  clearFeet(pet);clearFeet(pet.target);
  g.advance(16,sun,()=>clearFeet(pet));
});

test('the cat walks both ways on the right-bank jetty without stepping off either side',()=>{
  const {blocks,places,scenery}=layout(),pond=scenery.find(o=>o.type==='pond');
  const g=simulate({blocks,places,people:[{...mochi,x:1156,y:1605}]}),pet=g.actors[0];
  // Independent positions read from the wooden planks in the winter proof.
  for(const [x,y] of [[958,1588],[1130,1616],[968,1571],[1146,1590]]){
    g.act('call',x,y,pet.id);
    assert(pet.target);
    let deckSamples=0;
    for(let i=0;i<180&&pet.target;i++){
      g.advance(.1);
      const dx=(pet.x-pond.x)/pond.k,dy=(pet.y-pond.y)/pond.k;
      if(dx>=260)continue;
      deckSamples++;
      assert(dx>=141 && Math.abs(dy+134)<36,'off jetty at '+dx+','+dy);
    }
    assert(deckSamples>0);
    assert(Math.hypot(pet.x-x,pet.y-y)<.01);
  }
});

test('fishing reserves the right pier, survives a save and yields to a new command or weather',()=>{
  const {blocks,places,people}=layout(),pier=places.find(p=>p.kind==='angling');
  const [fisher,teacher,kitty]=['fisher','book','mochi'].map((id,i)=>({...people.find(p=>p.id===id),x:1135+i*114,y:1610+i*168}));
  let sim=simulate({blocks,places,people:[fisher,teacher,kitty]});
  const actor=()=>sim.actors[0],day={...sun,hour:10};
  const go=id=>sim.approach(id,pier.id);
  assert(go('fisher'));
  assert.equal(go('book'),false);
  assert.equal(go('mochi'),false);
  for(let i=0;i<300&&!actor().activity;i++)sim.advance(.1,day);
  assert.equal(actor().activity,'fishing');
  assert(Math.hypot(actor().x-pier.x,actor().y-pier.y)<.02);
  assert.equal(actor().dir,-1);
  sim.advance(6,day);
  const cast=sim.fishing(actor());
  assert(cast.age>=5.99&&cast.age<=6.11);
  assert.equal(go('book'),false);
  sim=simulate({blocks,places,people:[fisher,teacher,kitty],saved:sim.serialize(),now:sim.now()});
  assert.deepEqual(sim.fishing(actor()),cast);
  sim.advance(.1,day);
  assert(go('fisher'));
  assert(sim.fishing(actor()).remaining<=2.36);
  sim.advance(2.5,day);
  assert(!sim.fishing(actor()));
  assert(go('fisher'));
  sim.advance(.6,day);
  assert(sim.fishing(actor()));
  sim.advance(.3,{...day,kind:'rain'});
  assert(sim.fishing(actor()).remaining<2.36);
  sim.advance(2.4,{...day,kind:'rain'});
  assert(!sim.fishing(actor()));
  assert.equal(go('fisher'),false);
  sim.advance(.3,day);
  assert(go('fisher'));
  sim.advance(.3,day);
  sim.act('call',1160,1670,'fisher');
  assert(!sim.fishing(actor()));
  assert(go('mochi'));
  for(let i=0;i<700&&!sim.actors[2].activity;i++)sim.advance(.1,day);
  assert.equal(sim.actors[2].activity,'watch-fish');
  assert(!sim.fishing(sim.actors[2]));
});

test('the boatman fishes of his own accord, returns the fish once, and goes home for the night',()=>{
  const {blocks,places,people}=layout(),pier=places.find(p=>p.kind==='angling');
  const fisher=people.find(p=>p.id==='fisher'),day={...sun,hour:9};
  const sim=simulate({blocks,places,people:[fisher]});
  const actor=sim.actors[0];
  for(let i=0;i<600&&!sim.fishing(actor);i++)sim.advance(.5,day);
  assert.equal(actor.activity,'fishing');
  const saved=sim.serialize();
  saved.residents[0].brain.bite=true;
  const back=simulate({blocks,places,people:[fisher],saved,now:sim.now()});
  const a=back.actors[0];
  back.advance(28,day);
  assert.equal(back.journal.filter(i=>i.text.includes('钓到一条小鱼')).length,1);
  assert(back.approach(a.id,pier.id));
  for(let i=0;i<300&&!back.fishing(a);i++)back.advance(.1,day);
  assert.equal(a.activity,'fishing');
  back.advance(100,{...moon,hour:23});
  assert.equal(a.state,'sleep');
  assert(Math.hypot(a.x-fisher.home.x,a.y-fisher.home.y)<76);
});

test('pasture rails form a closed loop with solid corners and an unobstructed approach',()=>{
  const {scenery,blocks}=layout();
  const spans=scenery.filter(o=>o.type==='sideRail'||o.type==='fence'&&o.span&&o.y>1400);
  const walls=blocks.filter(b=>b.type==='paddock'),ends=new Map();
  for(const o of spans){
    const {a,b}=o.span;
    for(const p of [a,b]){
      const key=[o.x+p[0],o.y+p[1]].join(',');
      ends.set(key,(ends.get(key)||0)+1);
    }
    for(let i=0;i<=24;i++){
      const x=o.x+a[0]+(b[0]-a[0])*i/24,y=o.y+a[1]+(b[1]-a[1])*i/24;
      assert(walls.some(w=>x>=w.x&&x<=w.x+w.w&&y>=w.y&&y<=w.y+w.h),'unblocked rail at '+x+','+y);
    }
  }
  assert.equal(spans.length,20);
  for(const [end,count] of ends)assert.equal(count,2,'disconnected rail at '+end);
  for(const [x,y] of [[3588,1520],[4430,1886],[4010,1462],[4000,1978]]){
    assert(!walls.some(w=>x>w.x-w.rx&&x<w.x+w.w+w.rx&&y>w.y-w.ry&&y<w.y+w.h+w.ry),'blocked path at '+x+','+y);
  }
});

test('town ground: solid bases block shortcuts, doorsteps, pier and props stay reachable',()=>{
  const {blocks,scenery,places}=layout();
  const g=simulate({blocks,places}),pet=g.actors[0];
  const call=(x,y)=>{g.act('call',x,y,pet.id);assert(pet.target);return Math.hypot(pet.target.x-x,pet.target.y-y)};
  for(const p of places){
    assert(g.approach(pet.id,p.id),'unreachable '+p.name);
    const goal=g.serialize().residents[0].brain.goal;
    assert(Math.hypot(goal.x-p.x,goal.y-p.y)<100,p.name);
  }
  const solids=new Set(['parasol','baySign','sandcastle','shell','seaRock','mill','stall','watering','crop','shop','tent','fence','tree','lamp','bench','basket','stump','bowl','mail','cart','sign','fire','ball']);
  for(const o of scenery){
    if(o.x<460||o.x>(blocks.some(b=>b.type==='sea')?5800:4840)||o.y<410||o.y>2160)continue;
    if(solids.has(o.type))assert(call(o.x,o.y)>9,o.type+' '+o.x+','+o.y);
    if(o.type==='flags')for(const dx of [-190,190])assert(call(o.x+dx*o.k,o.y)>10,'flag pole');
    if(o.type==='shop')assert.equal(call(o.x,o.y+42),0,'shop front');
  }
  assert(call(1906,1902)>20);
  assert(call(1648,1908)>18);
  assert(call(968,1644)>10);
  assert.equal(call(1734.5,1954),0,'tent door');
  assert(call(784,1618)>80,'old jetty is open water');
  assert.equal(call(968,1585),0,'east jetty');
  for(let i=0;i<800&&pet.target;i++)g.advance(.1);
  assert.equal(pet.target,null);
  assert(Math.hypot(pet.x-968,pet.y-1585)<.01,'walk onto jetty');
});


test('the complete town stays navigable and produces keepsake exchanges', {skip:!fs.existsSync(entry)}, () => {
  const {people,places,blocks} = layout();
  const g = simulate({people,places,blocks});
  const stats = {moves:0,sleeps:0,gifts:0,appointments:0,notes:0};
  const check = list => {
    for (const a of list) {
      navigable(a,blocks);
      if(a.action==='送出小礼物'){
        const meeting = g.meeting(a);
        if (meeting) {
          assert(meeting.item);
          const gift = g.inspect(meeting.partner.id).lastGift;
          assert.equal(gift.item,meeting.item);
          assert.equal(gift.from,a.id);
          assert(meeting.phase>=0 && meeting.phase<=1);
        }
      }
      if (a.moving) stats.moves++;
      if (a.state==='sleep') stats.sleeps++;
      assert(a.bubble.length<=8);
    }
    if (g.journal[0]?.time === g.now()) {
      if (g.journal[0].text.includes('送给了')) stats.gifts++;
      if (g.journal[0].text.includes('决定一起去')) stats.appointments++;
      stats.notes++;
    }
  };
  for (const conditions of [sun,moon,{kind:'rain',daylight:0.4},{kind:'snow',daylight:0.7}]) {
    g.advance(300,conditions,check);
  }
  for (const [key,value] of Object.entries(stats)) assert(value>0,key);
  const snapshot=g.serialize();
  const after=simulate({people,places,blocks,saved:snapshot});
  assert(people.some(p=>g.inspect(p.id).lastGift));
  for (const actor of people) assert.deepEqual(g.inspect(actor.id).lastGift,after.inspect(actor.id).lastGift);
  assert(g.journal.length <= 80);
  assert(g.journal.every((n,i) => i===0 || n.time<=g.journal[i-1].time));
  assert(g.actors.every(a=>g.inspect(a.id).friends.length>0));
});


// Reproduce the crowded picnic spot and check both the original walker
// and other residents entering the same area.
function checkSpacing(list){
  for(let i=0;i<list.length;i++)for(let j=0;j<i;j++){
    const a=list[i],b=list[j];
    assert(Math.hypot((a.x-b.x)/58,(a.y-b.y)/42)>=1,a.id+' overlaps '+b.id);
  }
}
test('camp: Ginger skirts two neighbours without moving the sleeper, even during catch-up', {skip:!fs.existsSync(entry)},()=>{
  const map=layout();
  const people=['ginger','yuki','pepper'].map((id,i)=>({...map.people.find(p=>p.id===id),
    x:[1815,1724,1638][i],y:i===0?2115:2108}));
  const opts={people,blocks:map.blocks,places:map.places};
  const saved=simulate(opts).serialize();
  for (const r of saved.residents.slice(1)){
    r.state=r.id==='pepper'?'sleep':'eat';
    Object.assign(r.brain,{dayNap:r.state==='sleep',playerAction:true,wait:90});
  }
  for (const dt of [.4,.033]){
    const g=simulate({...opts,saved}),[dog,rabbit,sleeper]=g.actors;
    g.act('call',1450,2110,dog.id);
    for (let k=1;k*dt<24&&dog.target;k++){
      const old={x:dog.x,y:dog.y,speed:dog.speed};
      g.tick(dt,origin+k*dt*1000,sun);
      checkSpacing(g.actors);
      navigable(dog,map.blocks);
      assert(Math.hypot(dog.x-old.x,dog.y-old.y)<=old.speed*dt+.01);
      assert.deepEqual([sleeper.x,sleeper.y,sleeper.state,rabbit.x,rabbit.y],[1638,2108,'sleep',1724,2108]);
    }
    assert.deepEqual([dog.x,dog.y,dog.target],[1450,2110,null]);
  }
});

test('camp: separate old duplicates before the first frame and keep a saved walk', {skip:!fs.existsSync(entry)},()=>{
  const {people:all,blocks,places}=layout();
  const people=['yuki','chestnut','pepper','ginger'].map((id,i)=>({...all.find(p=>p.id===id),
    x:[1724,1724,1638,1657.127][i],y:i===3?2109.47:2108}));
  const opts={people,blocks,places};
  const saved=simulate(opts).serialize();
  for (const r of saved.residents){
    const nap=r.id==='pepper',walk=r.id==='ginger';
    r.state=nap?'sleep':walk?'walk':'eat';
    Object.assign(r.brain,{wait:walk?0:35,dayNap:nap,playerAction:true,goal:walk?{command:'call',x:1480,y:2108}:null});
  }
  const g=simulate({...opts,saved}),[,,pepper,ginger]=g.actors;
  checkSpacing(g.actors);
  assert.deepEqual([pepper.x,pepper.y],[1638,2108]);
  assert(ginger.target);
  for(let k=0;k<220 && ginger.target;k++)g.advance(.1,sun,checkSpacing);
  assert.deepEqual([ginger.x,ginger.y],[1480,2108]);
  assert.equal(pepper.state,'sleep');
});

test('crossing requests keep their exact destinations when the other walker is leaving',()=>{
  const people=[{...mochi,x:1600,y:1200},{...toast,x:1920,y:1200}];
  const g=simulate({people,places:[]});
  for(const [i,a] of g.actors.entries())g.act('call',people[1-i].x,1200,a.id);
  const arrived=new Set();
  for(let i=0;i<160&&arrived.size<2;i++)g.advance(.1,sun,list=>{
    checkSpacing(list);
    list.forEach((a,j)=>{
      if(!a.target&&!arrived.has(a.id)){
        assert.deepEqual([a.x,a.y],[people[1-j].x,1200]);
        arrived.add(a.id);
      }
    });
  });
  assert.equal(arrived.size,2);
});

test('eight visitors can share the biscuit basket without stacking or losing a visit', {skip:!fs.existsSync(entry)},()=>{
  const {people:all,blocks,places}=layout();
  const basket=places.find(p=>p.name==='露营饼干篮');
  const starts=[[1430,2070],[1900,2110],[1520,2030],[1820,1990],[1480,2150],[1950,2010],[1330,2140],[2020,2150]];
  const people=['ginger','tea','yuki','chestnut','mochi','toast','honey','pea'].map((id,i)=>({
    ...all.find(p=>p.id===id),x:starts[i][0],y:starts[i][1]
  }));
  const g=simulate({people,blocks,places}), diners=new Set();
  for(const a of g.actors)assert(g.approach(a.id,basket.id));
  const seats=g.serialize().residents.map(r=>r.brain.goal);
  checkSpacing(seats);
  for(let k=1;k<=600 && diners.size<people.length;k++){
    g.tick(1/15,origin+k*1000/15,{...sun,hour:12});
    checkSpacing(g.actors);
    for(const a of g.actors){
      navigable(a,blocks);
      if(a.state==='eat' && Math.hypot(a.x-basket.baseX,a.y-basket.baseY)<180)diners.add(a.id);
    }
  }
  assert.equal(diners.size,people.length);
});

test('residents respond in place to greetings and shared snacks, travel for balls and calls, and resume after reload',()=>{
  const sky={...sun,hour:12}
  for(const id of ['baker','post','farmer','book','artist','gardener','fisher','lang']){
    for(const kind of ['pet','snack','ball','call']){
      const people=[{...baker,id}]
      const g=simulate({people}),a=g.actors[0]
      g.advance(.1,sky)
      g.act(kind,820,710,id)
      if(kind==='pet'||kind==='snack'){
        assert.deepEqual([a.x,a.y,a.moving],[people[0].x,people[0].y,false])
        assert(!g.effects.some(e=>e.kind==='food'))
      }else{
        assert.equal(a.target.kind,kind)
        assert(!a.reaction)
        for(let n=0;n<90&&!a.reaction;n++)g.advance(.1,sky)
        assert(Math.abs(a.x-820)<1)
      }
      assert.equal(a.reaction.kind,kind)
      assert.equal(a.state,'idle')
      assert.equal(a.target,null)
      g.advance(.8,sky)
      const old=g.serialize(),resume=simulate({people,saved:old,now:g.now()})
      const r=resume.actors[0]
      assert.equal(r.reaction.progress,a.reaction.progress)
      assert.equal(resume.journal.length,1)
      assert(!/摸过头|来闻闻/.test(resume.inspect(id).memory))
      resume.advance(r.reaction.duration,sky)
      assert(!r.reaction)
      assert.equal(resume.journal.length,1)
    }
  }
})

test('people can be redirected, visit props and still go home when their day ends',()=>{
  const person={...baker,home:{x:712,y:710}}
  const g=simulate({people:[person]}),a=g.actors[0]
  const noon={...sun,hour:12},night={...moon,hour:23}
  g.advance(.1,noon)
  g.act('ball',910,770,a.id)
  g.act('call',800,755,a.id)
  assert.equal(a.target.kind,'call')
  assert(g.approach(a.id,'food'))
  assert(!a.target)
  g.advance(5,noon)
  assert.equal(g.serialize().residents[0].brain.lastPlace,'food')
  g.act('pet',0,0,a.id)
  assert(a.reaction)
  g.advance(10,night)
  assert.equal(a.state,'sleep')
  assert(!a.reaction)
  assert(!g.approach(a.id,'food'))
  for(const k of ['call','ball','snack','pet']){
    assert.match(g.act(k,860,755,a.id),/睡了/)
    assert.equal(a.state,'sleep')
    assert(!a.target)
  }
  g.advance(.2,noon)
  g.act('pet',0,0,a.id)
  assert.equal(a.reaction.kind,'pet')
})

test('a shared snack interrupts a walk without a toss, step, duplicate credit or new destination',()=>{
  const sky={...sun,hour:12}
  const g=simulate({people:[baker]}),a=g.actors[0]
  g.act('call',910,780,a.id)
  g.advance(.8,sky)
  assert(a.moving)
  const start=[a.x,a.y]
  g.act('snack',1210,760,a.id)
  assert.equal(a.reaction.kind,'snack')
  assert.equal(a.target,null)
  assert(!a.moving)
  g.advance(1,sky)
  const progress=a.reaction.progress
  g.act('snack',undefined,undefined,a.id)
  assert.equal(a.reaction.progress,progress)
  assert.equal(g.journal.length,1)
  assert.equal(g.serialize().residents[0].brain.spot,null)
  g.advance(3.5,sky)
  assert.deepEqual([a.x,a.y],start)
  assert(!g.effects.some(e=>e.kind==='food'))
})

test('load a previous dropped snack as an in-hand snack only for people',()=>{
  const sky={...sun,hour:12}
  for(const p of [baker,mochi]){
    const saved=simulate({people:[p]}).serialize()
    const before=saved.residents[0]
    Object.assign(before.brain,{goal:{command:'snack',x:985,y:725},playerAction:true,opening:0})
    const g=simulate({people:[p],saved}),a=g.actors[0]
    g.tick(0,g.now(),sky)
    if(p===mochi){
      assert.equal(a.target.kind,'snack')
      assert(a.moving)
    }else{
      assert.equal(a.reaction.kind,'snack')
      assert.equal(a.target,null)
      assert(!a.moving)
      assert.deepEqual([a.x,a.y],[p.x,p.y])
    }
  }
})
