/* 苔灯日和 · 居民、足迹与相遇。距离使用地图单位，时间步使用秒。 */
(() => {
  'use strict';

  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const seatTypes=new Set(['bench','swing','parasol','fishing']);
  const isSeat=p=>p?.baseX!=null && seatTypes.has(p.type);
  const human = a => a.species === 'human';
  const copy = value => JSON.parse(JSON.stringify(value));
  const finite = (n, fallback) => Number.isFinite(n) ? n : fallback;

  // Feet occupy an ellipse on the ground. A character can still be
  // drawn in front of a neighbour without standing on the same point.
  const depthScale=1.44, clearance=68, hedgeLine=2130;
  const gapSq=(a,b)=>(a.x-b.x)**2+((a.y-b.y)*depthScale)**2;
  function cutsAcross(a,b,c,space=clearance) {
    const x=c.x-a.x,y=(c.y-a.y)*depthScale;
    const dx=b.x-a.x,dy=(b.y-a.y)*depthScale;
    const dot=x*dx+y*dy;
    if (dot<=0) return false; // An old overlap may always open outwards.
    const t=Math.min(1,dot/(dx*dx+dy*dy));
    return (x-t*dx)**2+(y-t*dy)**2<space*space-1e-6;
  }

  // Obstacles are grown by a small margin so following a perimeter keeps feet
  // on the ground. Only the static corners need a visibility graph.
  const oldEast = 4840;
  const beachPlace = p => ['shell','sandcastle','ferry'].includes(p.kind);
  function navigation(blocks,extra=0,bounds) {
    // Only maps supplying the shoreline can safely open the eastern edge.
    const {x0,x1,y0,y1}=bounds||{x0:460,x1:blocks.some(b=>b.type==='sea' && b.w>0 && b.h>0)?5800:oldEast,y0:410,y1:2160};
    const walls = blocks.filter(b => b.w > 0 && b.h > 0)
      .map(b => {
        // Even a shortcut, a side step or a restored route must fit the
        // walker's feet. Only the extra rounding room is optional.
        const dx=(b.rx??5)+extra, dy=(b.ry??5)+extra;
        return {l:b.x-dx,r:b.x+b.w+dx,t:b.y-dy,b:b.y+b.h+dy};
      });
    function inside(x,y) {
      return x >= x0 && x <= x1 && y >= y0 && y <= y1 &&
        !walls.some(w => x > w.l && x < w.r && y > w.t && y < w.b);
    }
    function clear(a,b) {
      const dx = b.x - a.x, dy = b.y - a.y;
      for (const w of walls) {
        if ((a.x <= w.l && b.x <= w.l) || (a.x >= w.r && b.x >= w.r) ||
            (a.y <= w.t && b.y <= w.t) || (a.y >= w.b && b.y >= w.b)) continue;
        const startX = dx ? ((dx > 0 ? w.l : w.r) - a.x) / dx : 0;
        const endX = dx ? ((dx > 0 ? w.r : w.l) - a.x) / dx : 1;
        const startY = dy ? ((dy > 0 ? w.t : w.b) - a.y) / dy : 0;
        const endY = dy ? ((dy > 0 ? w.b : w.t) - a.y) / dy : 1;
        if (Math.max(startX,startY,0) < Math.min(endX,endY,1) - 1e-9) return false;
      }
      return true;
    }
    const corners = [];
    for (const w of walls) {
      for (const x of [w.l,w.r]) for (const y of [w.t,w.b]) {
        if (inside(x,y) && !corners.some(p => p.x === x && p.y === y)) corners.push({x,y});
      }
    }
    function nearest(x,y) {
      const p = {x:clamp(x,x0,x1), y:clamp(y,y0,y1)};
      if (inside(p.x,p.y)) return p;
      let best, cost = Infinity;
      function test(x,y) {
        const d = (p.x-x)**2 + (p.y-y)**2;
        if (d < cost && inside(x,y)) { best = {x,y}; cost = d; }
      }
      for (const w of walls) {
        const xx = clamp(p.x,w.l,w.r), yy = clamp(p.y,w.t,w.b);
        test(w.l, yy); test(w.r, yy); test(xx,w.t); test(xx,w.b);
      }
      for (const c of corners) test(c.x,c.y);
      return best || {x:x0,y:y0};
    }
    // A visibility bit refers to a pair of obstacle corners, never to an
    // actor or its destination. Only an exact match can reuse packaged data.
    // Custom layouts and unbundled source use the live intersection test.
    const tables=typeof MOSS_WALK_EDGES==='undefined'?null:MOSS_WALK_EDGES;
    const key=tables && JSON.stringify([x0,x1,y0,y1,...walls.map(w=>[w.l,w.t,w.r,w.b])]);
    const bits=tables?.[key] && atob(tables[key]);
    const graph = corners.map(() => []);
    let pair=0;
    for (let i = 0; i < corners.length; i++) for (let j = 0; j < i; j++,pair++) {
      const visible=bits ? bits.charCodeAt(pair>>>3)&(1<<(pair&7)) : clear(corners[i],corners[j]);
      if (!visible) continue;
      const d = dist(corners[i],corners[j]);
      graph[i].push([j,d]); graph[j].push([i,d]);
    }
    tables?.record?.(key,graph);
    // A* with transient start/end points. A blocked click snaps to the bank
    // or doorstep, while an inaccessible district is never reached by teleporting.
    function path(a,goal,avoid) {
      const open=(p,q)=>!avoid || !avoid.some(b=>cutsAcross(p,q,b));
      if (clear(a,goal) && open(a,goal)) return [goal];
      // Keep the static graph. Only add temporary waypoints for the
      // residents in this part of the street, connected lazily by A*.
      const points=avoid?corners.slice():corners;
      if(avoid) for(const b of avoid){
        // The chords of the twelve-sided ring lie outside the footprint.
        for(let i=0;i<12;i++){
          const t=i*Math.PI/6, r=clearance*1.065;
          const p={x:b.x+r*Math.cos(t),y:b.y+r*Math.sin(t)/depthScale};
          if(inside(p.x,p.y) && !avoid.some(q=>gapSq(p,q)<clearance**2)) points.push(p);
        }
      }
      // A dense foreground hedge borders the south edge. Prefer the open
      // side of a group when both routes fit, but keep the edge passable.
      const effort=(p,d)=>avoid && p.y>hedgeLine && goal.y<hedgeLine && a.y<hedgeLine ? d+48 : d;
      const n = points.length, cost = [], estimate = [], prev = [], done = [];
      for (let i = 0; i < n; i++) {
        cost[i] = open(a,points[i]) && clear(a,points[i]) ? effort(points[i],dist(a,points[i])) : Infinity;
        estimate[i] = dist(points[i],goal);
        prev[i] = -1;
      }
      while (true) {
        let u = -1, best = Infinity;
        for (let i = 0; i < n; i++) {
          if (!done[i] && cost[i]+estimate[i] < best) { u = i; best = cost[i]+estimate[i]; }
        }
        if (u < 0) return null;
        if (open(points[u],goal) && clear(points[u],goal)) {
          const result = [goal];
          for (let i = u; i !== -1; i = prev[i]) result.push(points[i]);
          return result.reverse();
        }
        done[u] = true;
        const relax=(v,d,known)=>{
          d=effort(points[v],d);
          if (!done[v] && cost[u]+d<cost[v] && open(points[u],points[v]) && (known || clear(points[u],points[v]))) {
            cost[v] = cost[u]+d; prev[v] = u;
          }
        };
        if (graph[u]) for(const [v,d] of graph[u]) relax(v,d,true);
        if (avoid) for(let v=graph[u]?corners.length:0;v<n;v++){
          if(!done[v]) relax(v,dist(points[u],points[v]),false);
        }
      }
    }
    return {nearest,path,clear,inside};
  }

  function lengthFrom(start,route) {
    let total=0;
    for (const p of route) { total+=dist(start,p); start=p; }
    return total;
  }
  const mix = (a,b,t) => ({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
  function walkingMap(blocks,bounds) {
    const nav = navigation(blocks,0,bounds), wide = navigation(blocks,19,bounds);
    // Preserve tight alleys and exact clicked endpoints. When there's room,
    // leave enough clearance for a quadratic arc around each hard corner.
    function path(start,end,avoid) {
      if(avoid?.length) return nav.path(start,end,avoid);
      if (!wide.inside(start.x,start.y) || !wide.inside(end.x,end.y)) return nav.path(start,end);
      const route=wide.path(start,end);
      if (!route) return nav.path(start,end);
      if (route.length===1) return route;
      if (lengthFrom(start,route)>dist(start,end)*1.3+65) {
        const narrow=nav.path(start,end);
        if (narrow && lengthFrom(start,narrow)+65<lengthFrom(start,route)) return narrow;
      }
      const result=[];
      for (let i=0;i<route.length-1;i++) {
        const a=route[i-1]||start, p=route[i], b=route[i+1];
        const left=dist(a,p), right=dist(p,b), radius=Math.min(50,left*.45,right*.45);
        if (radius<3) { result.push(p); continue; }
        const u=mix(p,a,radius/left), v=mix(p,b,radius/right);
        const arc=[u];
        for (let j=1;j<=6;j++) {
          const t=j/6;
          arc.push(mix(mix(u,p,t),mix(p,v,t),t));
        }
        if (arc.every((q,j)=>!j || nav.clear(arc[j-1],q))) result.push(...arc);
        else result.push(p);
      }
      result.push(end);
      return result;
    }
    return {...nav,path};
  }

  // Actions describe what we see. Only the short, spoken lines go into bubbles.
  const objectActions = {
    shell: ['idle','闻闻贝壳','弯腰拾贝壳','一枚粉贝壳'],
    sandcastle:['play','刨沙筑小塔','堆沙堡','一粒海玻璃'],
    ferry: ['idle','朝小船打招呼','向小船挥手','一片浮木'],
    mill:  ['idle','仰头看风车','听磨盘转动','一小穗麦子'],
    market:['eat','尝一口菜园的收成','帮忙摆菜','一颗南瓜籽'],
    watch: ['idle','看小羊低头吃草','给牧场添草料','一绺软羊毛'],
    tend:  ['idle','闻闻菜籽的味道','看看架上的菜籽','一小包菜籽'],
    crop:  ['idle','凑近闻闻菜叶','弯腰看看地里的菜','一片嫩叶'],
    food:  ['eat','小口尝鲜','分装点心','一枚麦穗'],
    play:  ['play','绕着玩具打转','整理玩具','一颗彩珠'],
    rest:  ['idle','伸伸懒腰','坐下歇脚','一片心形叶'],
    water: ['idle','盯着水纹发呆','看水里的倒影','一颗小石子'],
    flower:['idle','闻闻花香','照料花草','一朵小野花'],
    mail:  ['idle','听信箱里的动静','整理信件','一张旧邮票']
  };
  // Keep the poses used by the renderer separate from the conversation.
  const encounters = {
    animals: [
      ['一起走吗？','等我一下','招呼玩伴','轻轻点头','约着一起散步'],
      ['听见了吗？','沙沙沙……','竖起耳朵','听风吹树叶','听了好一会儿树叶的响声'],
      ['挨着坐吧','嗯，好暖和','蹭蹭伙伴','靠近伙伴','凑到一起，轻轻蹭了蹭'],
      null // Notice something along this part of the walk.
    ],
    mixed: [
      ['坐我旁边吧','好呀','俯身打招呼','试着亲近','挨着坐了一会儿'],
      ['去散步吗？','我来带路','停下脚步','开心地转圈','商量着下一次散步去哪里'],
      ['舒服吗？','再摸摸嘛','轻轻摸头','眯眼享受','在路边停了停，一个摸摸头，一个眯起眼'],
      ['这儿有脚印','谁的呀？','指向草丛','探头张望','一起发现了草丛里的小脚印']
    ],
    humans: [
      ['家里来信了？','嗯，写了好几页','打听近况','聊起远方','聊起了家书里的趣事'],
      ['饼干怎么烤的？','我教你呀','讨教食谱','分享食谱','交换了烤小饼干的秘诀'],
      ['花苗冒头了','给我留两棵吧','聊起花园','挑选花苗','聊起了刚冒头的小花苗'],
      null // A passing remark about the weather or the time of day.
    ]
  };

  function create({people = [],places = [],blocks = [],bounds,local,journal:sharedJournal,farm,onHarvest,onWater,onHomeTrip,saved,now = Date.now(),emit} = {}) {
    let nav = walkingMap(blocks,bounds);
    const placeById = new Map(places.map(p => [p.id,p]));
    const town = !local || local.id==='town';
    const beach = places.filter(beachPlace);
    const pool = places.find(p=>p.kind==='bath' && p.spa);
    const shade = places.find(p=>p.type==='parasol');
    const pier = places.find(p=>p.kind==='angling');
    const telescope = places.find(p=>p.type==='scope' && p.scope);
    let observation=null;
    let clock = finite(+now,Date.now());
    const prior = saved && saved.v === 1 && Array.isArray(saved.residents) ? copy(saved) : null;
    const previous = new Map((prior?.residents || []).filter(Boolean).map(a => [a.id,a]));
    let seed = ((prior?.seed ?? clock) >>> 0) || 0x15ab3c;
    function random() {
      seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5;
      return (seed >>> 0) / 4294967296;
    }
    const range = (a,b) => a + random() * (b - a);
    const pick = list => list[Math.floor(random()*list.length)];
    function weighted(list,weight) {
      let result, total = 0;
      for (const item of list) {
        const w = weight(item);
        if (w > 0 && random() * (total += w) < w) result = item;
      }
      return result;
    }
    const journal = sharedJournal || (Array.isArray(prior?.journal) ? prior.journal : [])
      .filter(j => j && typeof j.text === 'string' && Array.isArray(j.ids)).slice(0,80);
    let weather = {kind:'clear',daylight:1};
    let offline = false, pendingNotes = [];
    let last = Math.min(clock,finite(prior?.at,clock)), firstTick = true;
    let nextSocial = finite(prior?.nextSocial,1.4);
    const stateById = new Map();
    const mind = a => stateById.get(a.id);
    const reactionSeconds = {pet:2.8,snack:4.8,ball:3.5,call:2};
    function syncReaction(a,kind,remaining) {
      const duration=reactionSeconds[kind];
      if (!Number.isFinite(duration) || remaining<=0) { a.reaction=null;return; }
      const time=clamp(duration-remaining,0,duration);
      a.reaction={kind,duration,time,progress:time/duration,dir:a.dir};
    }
    const visitRadius=174, movedVisits=[];
    const actors = people.map((p,i) => {
      const s = previous.get(p.id);
      const x=finite(s?.x,p.x),y=finite(s?.y,p.y);
      // Recover the occupied side before nearest-ground projection can
      // turn a saved in-water pose into an ordinary stop beside the tub.
      const spa=pool?.spa;
      const soaking=spa&&s?.activity==='bath'&&!human(p)&&x!==spa.x&&
        Math.abs(x-spa.x)<=spa.foot.half&&y>=spa.bank-spa.foot.back&&y<=spa.bank+spa.foot.front;
      const pos=soaking?bathFoot(p,Math.sign(x-spa.x)):nav.nearest(x,y);
      const m = s?.brain || {};
      const speed = finite(s?.speed,0) || range(27,39) + (p.trait === '活泼' ? 5 : 0);
      const a = {...p,...pos,speed,dir:s?.dir === -1 ? -1 : s?.dir === 1 ? 1 : (i%2 ? -1 : 1),
        moving:false,state:s?.state || 'idle',action:s?.action || '打量四周',
        bubble:s?.bubble || '',...(s?.activity?{activity:s.activity}:{}),...(s?.seat?{seat:s.seat}:{}),target:null};
      const opening = !s && p.id === 'mochi';
      const brain = {
        pace:finite(m.pace,speed),wait:finite(m.wait,-1),speech:finite(m.speech,0),
        dwell:a.activity?finite(m.dwell,m.wait+2):undefined,
        lastCast:m.lastCast,bite:a.activity==='fishing'?!!m.bite:undefined,
        until:finite(m.until,0),opening:m.opening ?? (opening ? 1 : 0),
        hunger:finite(m.hunger,-1),trust:finite(m.trust,0),play:finite(m.play,0),
        meeting:m.meeting || null,lastGift:m.lastGift || null,dayNap:!!m.dayNap,
        partner:m.partner ?? null,waiting:!!m.waiting,velocity:finite(m.velocity,0),
        memory:m.memory || '',likes:m.likes || {},bonds:m.bonds || {},met:m.met || {},
        keepsake:m.keepsake || null,spot:m.spot || null,plan:m.plan || null,
        seatCooldown:m.seatCooldown,lastPlace:m.lastPlace ?? null,soakedAt:m.soakedAt,goal:m.goal || null,route:[],stepAside:null,
        // Legacy saves don't distinguish clicked places from autonomous visits.
        // Honour the current visit or remaining pause once, until decide().
        playerAction:m.playerAction ?? !!(m.goal?.command || m.goal?.place ||
          (m.wait>0 && !m.goal && a.state!=='chat' && !m.opening)),
        nightOwl:p.id === 'mochi' || (!human(p) && i%4 === 1)
      };
      if (brain.spot) Object.assign(brain.spot,nav.nearest(brain.spot.x,brain.spot.y));
      if (brain.wait < 0) brain.wait = opening ? 5 : range(1.8,7);
      if (brain.hunger < 0) brain.hunger = range(0.05,0.72);
      if (!s) brain.until = clock + (opening ? 11000 : range(1000,3200));
      stateById.set(p.id,brain);
      if (brain.goal && Number.isFinite(brain.goal.x) && Number.isFinite(brain.goal.y)) {
        const g = brain.goal, place=placeById.get(g.place);
        // The old stopping point may still be walkable after the prop moved.
        // Reserve a fresh one once everyone's position and goal are known.
        if(place?.spots?.length && dist(place,g)>visitRadius){
          movedVisits.push([a,place]);
          return a;
        }
        if(pool&&g.place===pool.id&&g.bathSide)Object.assign(g,bathFoot(a,g.bathSide));
        Object.assign(g, nav.nearest(g.x,g.y));
        // Re-plan on load so a map update cannot leave an old path through a house.
        brain.route = nav.path(a,g) || [];
        if (brain.route.length) {
          a.moving = true; a.state = 'walk';
          if (g.command) a.target = {kind:g.command,x:g.x,y:g.y};
        } else { brain.goal = null; a.state = 'idle'; a.action = '环顾四周'; }
      } else if (a.state === 'chat' && m.stepAside && nav.inside(m.stepAside.x,m.stepAside.y) && nav.clear(a,m.stepAside)) {
        brain.stepAside = m.stepAside; a.moving = true;
      }
      if (human(a) && s?.reaction && a.state==='idle' && !a.moving)
        syncReaction(a,s.reaction,brain.wait);
      return a;
    });
    const byId = new Map(actors.map(a => [a.id,a]));
    let lang = town && byId.get('lang');
    // Keep the child's pace in step with the foreshortened sole tracks in
    // stride.js. A step into the scene covers less screen space than a
    // sideways step, but takes just as long.
    const beachPace=30;
    function walkingLimit(a,p,d,speed){
      if(a!==lang)return speed*(local?.pace(a,p,weather)??1);
      const y=d>0?(p.y-a.y)/d:0;
      return Math.min(speed,wet()||dark()?27:beachPace)/Math.sqrt(1+(1/.515**2-1)*y*y);
    }
    if (lang) {
      const m=mind(lang), old=previous.get(lang.id)?.brain;
      m.nextKick=finite(old?.nextKick,0);
      lang.ball=old?.ball || null;
      // A saved 1.7.0 sprint keeps its destination, not its old velocity.
      m.pace=beachPace;
      lang.speed=Math.min(beachPace,lang.speed);
      if(m.goal?.jog!==undefined){
        m.goal.stroll=true;delete m.goal.jog;
        lang.action='沿着海边散步';
      }
      m.velocity=Math.min(m.velocity,lang.speed);
      if(!old)m.wait=1.6;
    }
    const invited = id => stateById.get(id)?.partner ?? null;
    // A resident or a path can disappear across map revisions.
    for (const a of actors) {
      // Old saves could advance one partner's greeting during a sidestep.
      const m=mind(a), other=m.meeting && stateById.get(m.meeting.other);
      if (other?.meeting?.other===a.id) m.wait=other.wait=Math.max(m.wait,other.wait);
      if (invited(a.id)===null) {
        if(m.waiting || m.goal?.rendezvous)leave(a);
        continue;
      }
      const b=byId.get(invited(a.id));
      const valid = c => mind(c).goal?.rendezvous || mind(c).waiting;
      if (!b || b===a || invited(b.id)!==a.id ||
          (!meeting(a) && (!valid(a) || !valid(b))) ||
          !canMeet(mind(a).goal||a,mind(b).goal||b)) leave(a);
    }
    // Repair old stacked saves before the first frame. Leave the sleeping
    // or seated resident in place, and re-plan any displaced walk.
    if(prior){
      const settled=[];
      const priority=a=>a.activity==='bath'||a.seat?-1:a.moving?2:a.state==='sleep'?0:1;
      for(const a of [...actors].sort((a,b)=>priority(a)-priority(b))){
        const m=mind(a);
        // A bank side can only be held by one guest, regardless of
        // whether their feet use the outer steps or the inner trough.
        if(pool&&a.activity==='bath'){
          const side=Math.sign(a.x-pool.x);
          const p=bathFoot(a,side);
          if(!side||dist(a,p)>1||settled.some(b=>bathSide(b)===side)){
            hold(a,'idle','看看池里的水汽',1);
          }
        }
        if(a.seat){
          const {place,slot}=a.seat,p=placeById.get(place);
          if(!isSeat(p)||a.activity!==p.type+'-seat'||a.moving||
            !(p.type==='bench'?Math.abs(slot)===1:slot===0)||dist(a,seatFoot(p,slot))>4||
            settled.some(b=>b.seat?.place===place&&b.seat.slot===slot)){
            hold(a,'idle','看了看四周',1);
          }
        }
        const fits=p=>settled.every(b=>m.meeting?.other===b.id || m.partner===b.id || gapSq(p,b)>=clearance**2);
        if(!fits(a)){
          const spot=nearbySpot(a,a,fits,210);
          if(spot){
            Object.assign(a,spot);
            if(m.goal){
              const route=nav.path(a,m.goal);
              if(route)m.route=route;
              else leave(a);
            }else if(m.stepAside && !nav.clear(a,m.stepAside)){
              m.stepAside=null; m.velocity=0; a.moving=false;
            }
          }
        }
        settled.push(a);
      }
    }
    const wet = () => weather.kind === 'rain' || weather.kind === 'storm';
    const dark = () => weather.daylight < 0.32;
    const hourAt = ms => Number.isFinite(weather.hour) ? weather.hour : new Date(ms).getHours();
    function bedtime(ms=clock) {
      const h=hourAt(ms);
      return dark() && (h>=22 || h<5);
    }
    function homeTime(a,ms=clock) {
      if(a.id!=='lang')return bedtime(ms);
      const h=hourAt(ms);
      return h>=19 || h<6;
    }
    const wantsHome = (a,ms=clock) => !!a.home && homeTime(a,ms);
    function animalNight(ms=clock) {
      if (!Number.isFinite(weather.hour)) return dark();
      const h=hourAt(ms);
      return dark() && (h>=19 || h<6);
    }
    function effect(kind,p,text) {
      if (!offline && typeof emit === 'function') emit({kind,x:p.x,y:p.y,...(text ? {text} : {})});
    }
    function record(text, ...members) {
      const row = {time:Math.round(clock),text,ids:members.map(a => a.id)};
      if(local)row.region=local.id;
      if (offline) { pendingNotes.unshift(row); pendingNotes.length = Math.min(4,pendingNotes.length); }
      else { journal.unshift(row); if (journal.length > 80) journal.pop(); }
    }
    function say(a,text,seconds=3.5) {
      a.bubble = text;
      mind(a).speech = seconds;
    }
    function endReaction(a){
      if(a.reaction)a.reaction=null;
      if(a===lang && a.ball){
        const receiver=byId.get(a.ball.friend);
        a.ball=null;
        if(receiver?.action==='把球推回给阿浪')hold(receiver,'idle','看看阿浪',1.2);
      }
    }
    function hold(a,state,action,seconds) {
      if(observation?.actor===a)observation=null;
      const m = mind(a);
      endReaction(a);
      delete a.activity;delete a.seat;delete m.dwell;delete m.bite;
      a.state = state; a.action = action; a.moving = false; a.target = null;
      m.goal = null; m.route = []; m.stepAside = null; m.wait = seconds; a.speed = m.pace;
      m.velocity=0; m.dayNap=false;
    }
    // An invitation reserves both stopping places until the greeting ends.
    // Passers-by can still cross the lane and explicit player actions win.
    function reserved(p) {
      return actors.some(c=>mind(c).partner!=null && dist(mind(c).goal||c,p)<86);
    }
    // Reserve actual standing room as well as destinations. In particular,
    // different visitors can be projected to the same point by a wall.
    function vacant(a,p,space=clearance+6,except) {
      for(const b of actors){
        if(a===b || b===except || b.journey==='ride')continue;
        const m=mind(b),q=m.stepAside||m.goal||b;
        if(gapSq(p,q)<space*space) return false;
      }
      return true;
    }
    function nearbySpot(a,center,available,limit=148){
      let best,cost=Infinity;
      for(const radius of [38,62,78,96,120,146,174,210]){
        if(radius>limit)break;
        for(let i=0;i<16;i++){
          const t=i*Math.PI/8;
          const p={x:center.x+radius*Math.cos(t),y:center.y+radius*Math.sin(t)/depthScale};
          const score=dist(p,center)+.3*dist(a,p);
          if(score<cost && nav.inside(p.x,p.y) && available(p) && nav.clear(center,p)){
            best=p; cost=score;
          }
        }
        if(best && radius>=96)break;
      }
      return best;
    }
    function go(a,p,goal,action,speed,explicit=false) {
      let dest = nav.nearest(p.x,p.y);
      if(!goal.command && !vacant(a,dest)){
        dest=nearbySpot(a,dest,q=>vacant(a,q));
        if(!dest)return false;
      }
      if (!explicit && !goal.command && reserved(dest)) return false;
      const route = nav.path(a,dest);
      if (!route) return false;
      depart(a,dest,route,goal,action,speed);
      return true;
    }
    function depart(a,dest,route,goal,action,speed) {
      if(observation?.actor===a)observation=null;
      const m = mind(a);
      retryAt.delete(a); blockedAt.delete(a); reconsider.delete(a);
      // Keep only the forward component of an interrupted walk. A fresh
      // command behind the walker must not inherit a sprint in reverse.
      if (m.velocity>0) {
        const from=m.route.find(p=>dist(a,p)>0), to=route.find(p=>dist(a,p)>0);
        const dot=from && to ? (from.x-a.x)*(to.x-a.x)+(from.y-a.y)*(to.y-a.y) : 0;
        m.velocity=dot>0 ? m.velocity*clamp(dot/(dist(a,from)*dist(a,to)),0,1) : 0;
      }
      endReaction(a);
      delete a.activity;delete a.seat;delete m.dwell;delete m.bite;
      m.route = route; m.goal = {...goal,...dest}; m.stepAside = null; m.wait = 0;
      a.state = 'walk'; a.action = action; a.moving = true; a.speed = speed || m.pace;
      if(a===lang)a.speed=Math.min(a.speed,beachPace);
      a.target = goal.command ? {kind:goal.command,...dest} : null;
    }
    function leave(a,keepAction=false) {
      const b = byId.get(invited(a.id) ?? mind(a).meeting?.other);
      function reset(c,keep) {
        const m=mind(c);
        m.partner=null; m.waiting=false; m.meeting=null; m.plan=null;
        if (!keep) {
          hold(c,'idle','看看四周',1.5);
          m.playerAction=false;
          say(c,'',0);
        }
      }
      if (b && (invited(b.id)===a.id || mind(b).meeting?.other===a.id)) reset(b,false);
      reset(a,keepAction);
    }
    function canMeet(a,b) {
      const gap=dist(a,b);
      return gap>=60 && gap<=104 && nav.clear(a,b);
    }
    function invite(firstId,secondId) {
      const a=byId.get(firstId), b=byId.get(secondId);
      if (!a || !b || a===b)
        return {ok:false,message:'请选择两位不同的伙伴'};
      if (firstTick && last<clock) tick(0,clock,weather);
      const reason=unavailable(a)||unavailable(b);
      if(reason)return {ok:false,message:reason};
      if (invited(a.id)===b.id) return {ok:true,message:a.name+'和'+b.name+'已经约好啦'};
      const route=nav.path(a,b);
      const failed={ok:false,message:'两位伙伴之间暂时没有能走通的路'};
      if (!route) return failed;
      const length=lengthFrom(a,route);
      let start=a, remaining=length/2;
      for (const p of route) {
        const d=dist(start,p);
        if (remaining<=d) { start=mix(start,p,remaining/(d||1)); break; }
        start=p; remaining-=d;
      }
      // Prefer facing seats in sight of one another. Try both sides of a
      // corner before settling for a narrower or vertical meeting place.
      let best;
      const crowd=actors.filter(c=>c!==a && c!==b);
      for (const [dx,dy] of [[47,0],[35,0],[0,36]]) {
        for (const [offset,shift] of [[0,0],[1,0],[-1,0],[0,104],[0,-104],[2,-95],[-2,-95],[2,95],[-2,95],[0,-165],[0,165],[-4,0],[4,0],[-5,-80],[5,-80],[-5,-150],[5,-150]]) {
          const seats=[-1,1].map(s=>nav.nearest(start.x+(offset+s)*dx,start.y+(offset+s)*dy+shift));
          if (!canMeet(...seats)) continue;
          if (crowd.some(c=>seats.some(p=>gapSq(mind(c).goal||c,p)<clearance**2 || gapSq(c,p)<clearance**2))) continue;
          if (dx ? a.x>b.x : a.y>b.y) seats.reverse();
          if(best && Math.max(dist(a,seats[0]),dist(b,seats[1]))>=best.cost) continue;
          // A temporary crowd can close off the whole lane. Keep a static
          // fallback only when no readily accessible meeting point exists.
          let blocked=false;
          const paths=[a,b].map((c,i)=>{
            const local=crowd.filter(other=>dist(other,c)<295 || dist(other,seats[i])<220);
            const route=nav.path(c,seats[i],local);
            if(route)return route;
            blocked=true;
            return nav.path(c,seats[i]);
          });
          if (!paths.every(Boolean)) continue;
          const lengths=[lengthFrom(a,paths[0]),lengthFrom(b,paths[1])];
          const longest=Math.max(...lengths);
          const crowded=actors.some(c=>c!==a && c!==b && seats.some(p=>dist(c,p)<87 || (mind(c).goal && dist(mind(c).goal,p)<87)));
          const cost=longest+(seats.some(p=>p.y>hedgeLine)?300:0)+(blocked?550:0)+(crowded?148:0)+(shift?6:0)+(dx===47?0:dx?25:70);
          if (!best || cost<best.cost) best={seats,paths,lengths,longest,cost};
          if (cost<=length/2+10) break;
        }
        if (best && best.cost<=length/2+32) break;
      }
      if (!best) return failed;
      leave(a); leave(b);
      const pace=clamp(44+best.longest*.055,44,94);
      for (const [i,c,other] of [[0,a,b],[1,b,a]]) {
        const m=mind(c);
        m.partner=other.id; m.opening=0; m.playerAction=true;
        depart(c,best.seats[i],best.paths[i],{rendezvous:true},'去找'+other.name,
          Math.max(34,pace*best.lengths[i]/(best.longest||1)));
        say(c,i?'这就来':human(c)?'一起走走？':'一起玩吧',2.4);
      }
      return {ok:true,message:a.name+'和'+b.name+'正赶去见面'};
    }
    function closest(a,kind) {
      let best, min = Infinity;
      for (const p of places) {
        if (kind && p.kind !== kind) continue;
        const d = dist(a,p);
        if (d < min) { min = d; best = p; }
      }
      return best;
    }
    function like(a,p,change) {
      if (!p) return;
      const likes = mind(a).likes;
      // A new favourite can displace an old one without losing all history.
      // Otherwise a wallpaper left running indefinitely makes every place 100.
      for (const id of Object.keys(likes)) {
        if (id !== String(p.id)) likes[id] = Math.max(1,Math.round(likes[id]*98)/100);
      }
      likes[p.id] = clamp((likes[p.id] || 0)+change,0,100);
    }
    function prefer(a,p) {
      const m = mind(a);
      if(p===pier || p===pool&&recentBath(m) || isSeat(p)&&(seatClosed(p)||recentSeat(m,p)))return 0;
      let weight = 1;
      switch (p.kind) {
        case 'market': case 'food': weight = (0.6 + m.hunger*5) * (a.trait === '贪吃' ? 2.4 : 1); break;
        case 'play': weight = (a.trait === '活泼' ? 2.5 : 1) * (1 + m.play/25); break;
        case 'rest':
          if (wet() && p.type==='fire') return 0;
          weight = (wet() ? 6 : dark() ? 3 : 1) * (a.trait === '慢热' ? 1.7 : 1);
          if(weather.season==='winter' && p.type==='fire')weight*=2;
          break;
        case 'flower': weight = (a.trait === '温柔' ? 2.3 : 1); break;
        case 'water': weight = (weather.kind === 'clear' ? 1.6 : 0.8); break;
        case 'crop': weight = a.id==='farmer'?1.8:.27; break;
        case 'shell': weight = a.trait==='好奇' ? 2.3 : 1; break;
        case 'sandcastle': weight = wet() ? 0 : a.trait==='活泼' ? 2.5 : 1; break;
        case 'ferry': weight = wet() ? 0 : a.id==='fisher' ? 4 : 1; break;
        case 'watch': weight = human(a)?1:2.1; break;
        case 'mail': weight = (human(a) || a.trait === '好奇') ? 2.6 : 0.8; break;
      }
      const distance = dist(a,p);
      let visitors = 0;
      for (const b of actors) {
        if (a !== b && (mind(b).goal?.place === p.id || (!b.moving && dist(b,p)<120))) visitors++;
      }
      weight*=local?.preference(a,p,weather)??1;
      const radius = a.trait === '好奇' ? 490 : 330;
      return weight * (1 + (m.likes[p.id] || 0)/13) / ((1 + (distance / radius)**3) * (1 + visitors*visitors*0.45))
        * (m.lastPlace === p.id ? 0.06 : 1);
    }
    // Claims live in the walk destination or in the occupied bank position.
    // Dropping a walk, boarding a train and restoring a save therefore
    // cannot strand a lock. Long-distance callers only join the line on arrival.
    function recentBath(m){return m.soakedAt!=null&&clock<m.soakedAt+240000;}
    function bathSide(a){
      if(a.activity==='bath')return Math.sign(a.x-pool.x);
      return mind(a).goal?.bathSide||0;
    }
    function bathFoot(a,side){
      const {entry,paw,bank}=pool.spa,person=human(a);
      return {x:pool.x+side*(person?entry:paw),y:person?bank:pool.y};
    }
    function enterBath(a,preferred=0){
      if(weather.kind==='storm')return false;
      const side=preferred||Math.sign(a.x-pool.x)||1;
      for(const d of [side,-side]){
        const p=bathFoot(a,d);
        if(actors.some(b=>a!==b && (bathSide(b)===d || gapSq(b,p)<clearance**2)) || !vacant(a,p) || reserved(p))continue;
        const route=nav.inside(p.x,p.y)&&nav.path(a,p);
        if(!route)continue;
        depart(a,p,route,{place:pool.id,bathSide:d},'去暖石温泉');
        return true;
      }
      return false;
    }
    function visitBath(a,side){
      if(weather.kind==='storm')return false;
      if(dist(a,pool)<266 && !actors.some(b=>b.activity==='bath-wait') && enterBath(a,side))return true;
      // A new arrival can occupy the usual waiting spot. Look for the
      // nearest free patch on dry land before crossing the whole entrance.
      const near=side||Math.sign(a.x-pool.x)||1,spots=[];
      for(const [width,dy] of [[177,68],[96,107],[265,38],[265,111]]){
        for(const d of [near,-near]){
          const p={x:pool.x+width*d,y:pool.spa.bank+dy};
          if(nav.inside(p.x,p.y)&&vacant(a,p,80)&&!reserved(p))spots.push(p);
        }
      }
      for(const p of spots.sort((l,r)=>dist(a,l)-dist(a,r))){
        const route=nav.path(a,p);
        if(!route)continue;
        depart(a,p,route,{place:pool.id,bank:true},'去暖石温泉');
        return true;
      }
      return false;
    }
    function queueBath(a){
      hold(a,'idle','在池边等个空位',120);
      a.activity='bath-wait';
      mind(a).lastPlace=pool.id;
      a.dir=Math.sign(pool.x-a.x)||a.dir;
    }
    function finishBath(a){
      // Reversing a partly completed entry must start at precisely the
      // current stair, even when the player changes time/weather.
      const m=mind(a),age=m.dwell-m.wait;
      m.wait=Math.max(0,Math.min(m.wait,age,human(a)?pool.spa.steps:.84));
      m.dwell=age+m.wait;
      say(a,'',0);
    }
    function bathing(a,m,dt){
      if(a.activity==='bath-wait'){
        if(weather.kind==='storm'||m.wait<=0||wantsHome(a)){
          hold(a,'idle','离开池边',.3);return;
        }
        // Earlier arrivals get the first opportunity to take a free lane.
        m.wait-=dt;
        if(!actors.some(b=>b!==a&&b.activity==='bath-wait'&&mind(b).wait<m.wait))enterBath(a);
        return;
      }
      const age=m.dwell-m.wait,{steps,change}=pool.spa;
      const end=human(a)?steps:.84;
      if((weather.kind==='storm'||wantsHome(a))&&m.wait>end)finishBath(a);
      m.wait-=dt;
      if(m.wait<=0){
        hold(a,'idle',human(a)?'理好衣领':'甩了甩爪子',1.05);
        m.lastPlace=pool.id;
        m.soakedAt=clock;
      }else if(human(a)){
        const u=Math.min(age+dt,m.wait);
        a.action=u>=steps?'在暖石温泉泡汤':m.wait<=age+dt?
          (u<change+.48?'换回外衣':'慢慢走上石阶'):(u<change+.48?'叠好衣服':'慢慢走进温泉');
        if(age<steps+.55&&age+dt>=steps+.55&&m.wait>steps){
          const friend=actors.find(b=>b!==a&&human(b)&&b.activity==='bath'&&
            mind(b).wait>steps && mind(b).dwell-mind(b).wait>=steps+.55);
          if(friend){
            const other=mind(friend),score=Math.min(100,(m.bonds[friend.id]||0)+4);
            strengthen(a,friend,score);strengthen(friend,a,score);
            const text=a.name+'和'+friend.name+'一起泡了温泉。';
            m.memory='和'+friend.name+'一起泡了温泉。';
            other.memory='和'+a.name+'一起泡了温泉。';
            record(text,a,friend);
            if(!friend.bubble)say(a,'一起泡会儿吧',2.6);
          }else say(a,weather.season==='winter'?'暖和多了':'水温刚好',2.8);
        }
      }
    }
    // A view belongs to one deliberate walk. A normal visit to the lookout
    // (or a restored save) must never open a window over the wallpaper.
    const scopeFoot=a=>a.id==='lang'?telescope.scope.child:telescope.scope.adult;
    function scopeAction(a){
      if(!a||!human(a))return {blocked:true,label:'先跟随一位居民，再来用望远镜吧'};
      if(observation?.actor===a)return {cancel:true,label:a.moving?'取消前往望远镜':'离开望远镜'};
      const busy=actionBlocked(a);
      if(busy)return {blocked:true,label:busy};
      if(!telescope||observation||!vacant(a,scopeFoot(a))||reserved(scopeFoot(a)))
        return {blocked:true,label:'望远镜前有人，稍等一会儿吧'};
      return {label:'去用望远镜'};
    }
    function visitScope(a){
      const dest=scopeFoot(a);
      if(!nav.inside(dest.x,dest.y))return false;
      const route=nav.path(a,dest);
      if(!route)return false;
      depart(a,dest,route,{place:telescope.id,eyepiece:true},'走向望远镜');
      observation={actor:a,open:false};
      return true;
    }
    function atScope(a,m){
      const visit=observation;
      if(dist(a,scopeFoot(a))>1){hold(a,'idle','在旁边看风景',1.2);return;}
      hold(a,'idle',telescope.kind==='summit'?'用望远镜看远山':'用望远镜看海',5);
      observation=visit;
      a.dir=1;
      a.activity='observing';
      m.dwell=m.wait;
      say(a,'',0);
    }
    function enterScope(){
      if(!observation||observation.open)return false;
      const a=observation.actor,m=mind(a);
      if(a.activity!=='observing'||m.dwell-m.wait<1.85)return false;
      observation.open=true;
      return true;
    }
    function endScope(){
      if(!observation)return;
      const a=observation.actor,m=mind(a);
      observation=null;
      if(a.activity==='observing'){
        const age=m.dwell-m.wait;
        m.wait=.88;m.dwell=age+m.wait;
        a.action='从望远镜前直起身';
      }else if(m.goal?.eyepiece)hold(a,'idle','停下脚步',1.2);
    }

    // A cast belongs to a single dry spot, including the walk out to it.
    // Its reservation follows the normal goal/activity lifetime, so changing
    // plans or boarding a ferry cannot leave a permanently occupied pier.
    const onPier=a=>a.activity==='fishing'||a.activity==='watch-fish';
    const headingToPier=a=>pier&&mind(a).goal?.place===pier.id;
    function pierBusy(a){
      return !pier||!vacant(a,pier)||actors.some(b=>b!==a&&(onPier(b)||headingToPier(b)));
    }
    function pierAction(a){
      if(onPier(a))return {label:human(a)?'收竿':'不看鱼了'};
      if(headingToPier(a))return {label:'取消前往木台'};
      if(wet())return {blocked:true,label:weather.kind==='storm'?'雷雨时先别去水边':'等雨停了再来吧'};
      if(pierBusy(a))return {blocked:true,label:'木台上已经有人了'};
      return {start:true,label:human(a)?'去木台钓鱼':'去木台看鱼'};
    }
    function visitPier(a){
      if(wet()||pierBusy(a)||!nav.inside(pier.x,pier.y)||reserved(pier))return false;
      const dest={x:pier.x,y:pier.y},route=nav.path(a,dest);
      if(!route)return false;
      depart(a,dest,route,{place:pier.id},human(a)?'去睡莲塘钓鱼':'去木台看鱼');
      return true;
    }
    function castLine(a,m){
      if(wet()||dist(a,pier)>4||pierBusy(a)){
        hold(a,'idle',wet()?'等雨停一停':'在岸边看看水面',1.4);
        return;
      }
      a.dir=-1;
      if(!human(a)){
        hold(a,'idle','在木台边看鱼',range(8,14));
        a.activity='watch-fish';
      }else{
        hold(a,'idle','在木台上坐下',range(17,26));
        a.activity='fishing';
        m.lastCast=clock;
        m.bite=random()<(['fisher','netter'].includes(a.id)?.86:.67);
      }
      m.dwell=m.wait;
      say(a,'',0);
    }
    function windUp(a,m){
      if(a.activity==='fishing'){
        // If a fish is already out of the water, let it splash back first.
        // Shorten only the wait. Preserve elapsed time so the pose stays put.
        if(m.wait<=2.36||m.bite&&m.wait<=4.7)return;
        m.dwell=m.dwell-m.wait+2.36;
        m.wait=2.36;
        m.bite=false;
        a.action='慢慢收线';
      }else hold(a,'idle','看了看四周',.75);
      say(a,'',0);
    }
    function fishing(a){
      if(a.activity!=='fishing')return;
      const m=mind(a);
      return {age:Math.max(0,m.dwell-m.wait),remaining:m.wait,bite:m.bite};
    }
    function fishingStep(a,m,before){
      const {age,remaining,bite}=fishing(a);
      if(bite&&before>1.74&&remaining<=1.74){
        m.memory='在睡莲塘钓到一条小鱼，又把它放回了水里。';
        record(a.name+m.memory,a);
        like(a,pier,3);
      }
      a.action=remaining<.94?'起身收好折凳':remaining<1.6?'收好鱼竿':bite&&remaining<2.9?'把小鱼放回水里':
        remaining<(bite?4.7:2.5)?'慢慢收线':bite&&remaining<6?'浮漂动了':
        age<1.1?'在木台上坐下':age<2.36?'往水面抛竿':'在睡莲塘钓鱼';
    }
    // A seat is claimed by the walk, then by its rider. Cancelling either
    // frees just that place, including when a journey changes the map.
    function claimed(a,p,slot) {
      return actors.some(b=>{
        if(b===a)return false;
        const dest=mind(b).goal;
        return b.seat?.place===p.id && b.seat.slot===slot ||
          dest?.place===p.id && dest.slot===slot;
      });
    }
    function recentSeat(m,p){
      return m.lastPlace===p.id && m.seatCooldown>clock;
    }
    function seatClosed(p){
      return wet() && (p.type!=='parasol'||weather.kind==='storm');
    }
    function seatAction(a,p) {
      if(!isSeat(p))return;
      if(a.seat?.place===p.id)return {exit:true,label:p.type==='swing'?'从秋千上下来':'起身'};
      if(mind(a).goal?.place===p.id)return {cancel:true,label:'取消前往'};
      if(seatClosed(p))return {blocked:true,label:weather.kind==='storm'?'等雷雨过去再来吧':'等雨停了再坐吧'};
      const full=p.type==='bench'?claimed(a,p,-1)&&claimed(a,p,1):claimed(a,p,0);
      if(full)return {blocked:true,label:p.type==='bench'?'长椅上坐满了':p.type==='swing'?'秋千有人在用':'这里有人坐了'};
      return {start:true,label:p.type==='swing'?'去荡秋千':'坐一会儿'};
    }
    function seatFoot(p,slot){
      // Both visitors can approach without sharing the same standing spot.
      const x=p.baseX+(p.type==='parasol'?5:slot*Math.max(40,40*p.k));
      return {x,y:p.baseY+28};
    }
    function visitSeat(a,p,side=0){
      if(seatClosed(p))return false;
      const first=side||Math.sign(a.x-p.baseX)||1;
      for(const slot of p.type==='bench'?[first,-first]:[0]){
        if(claimed(a,p,slot))continue;
        const foot=seatFoot(p,slot);
        if(!nav.inside(foot.x,foot.y)||reserved(foot)||!vacant(a,foot,clearance+2))continue;
        const route=nav.path(a,foot);
        if(!route)continue;
        depart(a,foot,route,{place:p.id,slot},p.type==='swing'?'去荡秋千':'去'+p.name);
        return true;
      }
      return false;
    }
    function sitDown(a,p,m){
      const slot=m.goal?.slot;
      if(slot==null||seatClosed(p)||claimed(a,p,slot)||dist(a,seatFoot(p,slot))>4){
        hold(a,'idle','看了看四周',1.2);
        return;
      }
      const swing=p.type==='swing',other=actors.find(b=>b!==a&&b.seat?.place===p.id);
      const action=swing?'坐在秋千上看海':p.type==='parasol'?(wet()?'在伞下听雨':'在躺椅上歇脚'):p.type==='fishing'?'坐在湖边看鱼':
        p.kind==='watch'?'坐在长椅上看小羊':human(a)?'坐在长椅上歇脚':'坐在长椅上看风景';
      const nap=!m.playerAction && !human(a) && p.type==='bench' && !other && !wet() &&
        (animalNight()?random()<.48:!actors.some(b=>b.state==='sleep'&&!human(b))&&random()<.06);
      // Leave time to switch the camera and bring a second friend over.
      const duration=m.playerAction?(p.type==='bench'?range(62,92):range(32,48)):
        nap?range(7,14):swing?range(15,25):range(17,29);
      hold(a,nap?'sleep':'idle',nap?'在长椅上打个盹':action,duration);
      m.dayNap=nap&&!animalNight();
      a.activity=p.type+'-seat';
      a.seat={place:p.id,slot};
      m.dwell=m.wait;
      a.dir=-slot||a.dir;
      say(a,'',0);
      if(other&&other.state!=='sleep'){
        const score=Math.min(100,(m.bonds[other.id]||0)+2);
        strengthen(a,other,score);strengthen(other,a,score);
        if(!m.memory||random()<.23)m.memory='和'+other.name+'一起坐在'+p.name+'上，听了一会儿风声。';
      }
    }
    function standUp(a,m){
      // Match sittingPose's transfer. If interrupted on the first step,
      // reverse only the part already taken, without finishing the climb.
      const age=m.dwell-m.wait;
      const progress=clamp((age-.1)/(human(a)?1.24:.88),0,1);
      m.wait=Math.min(m.wait,progress*.84);
      m.dwell=age+m.wait;
      a.action=a.activity==='swing-seat'?'从秋千上下来':'慢慢起身';
      if(a.state==='sleep'){a.state='idle';m.dayNap=false;}
      say(a,'',0);
    }
    function visit(a,p,side=0,explicit=false) {
      if(isSeat(p))return (explicit||!recentSeat(mind(a),p))&&visitSeat(a,p,side);
      if(p===pier)return visitPier(a);
      if(p===telescope&&explicit)return visitScope(a);
      if(p===pool)return (explicit||!recentBath(mind(a)))&&visitBath(a,side);
      // Reserve a little space around the prop for other visitors.
      const dir = side || (random()<0.5 ? -1 : 1);
      let point, best = Infinity;
      const spots=p.kind==='tend'?[[dir*117,-20],[-dir*117,-20],[0,66]]:
        p.kind==='perch'&&a.species==='panda'?[[42,0],[0,0]]:p.spots||[[dir*43,7],[-dir*43,7],[0,81],[dir*92,57],[-dir*92,57],[dir*119,0],[-dir*119,0],[dir*96,-60],[-dir*96,-60],[0,-91]];
      for (const [dx,dy] of spots) {
        const candidate = nav.nearest(p.x+dx,p.y+dy);
        if(!vacant(a,candidate) || (!explicit && reserved(candidate)))continue;
        // Prefer the near side when both spots fit. A group should not
        // criss-cross the prop or congregate behind the foreground hedge.
        const cost = dist(candidate,p) + .34*dist(a,candidate) +
          (candidate.y>hedgeLine?45:0) + (side && side*dx<0?38:0);
        if (cost<best) { point = candidate; best = cost; }
      }
      if(!point) point=nearbySpot(a,p,q=>vacant(a,q),visitRadius);
      if(!point)return false;
      const action = (side ? '结伴去' : '去') + p.name;
      return go(a,point,{place:p.id},action,undefined,explicit);
    }
    function wander(a,opening) {
      const m = mind(a);
      for (let i=0; i<5; i++) {
        const angle = range(-Math.PI,Math.PI);
        const distance = opening ? range(132,185) : range(112,a.trait === '好奇' ? 480 : 328);
        const p = nav.nearest(a.x+Math.cos(angle)*distance,a.y+Math.sin(angle)*distance*0.72);
        if (dist(a,p) < 60 || (opening && !nav.clear(a,p))) continue;
        const action = opening ? '慢慢散步' : p.x>oldEast ?
          (p.x>5450 ? '沿着栈桥走' : '在沙滩上留下一串脚印') : wet() ? '踩着雨点走' : weather.kind === 'fog' ?
          '沿着雾中的小路走' : weather.kind === 'snow' ?
          '留下一串脚印' : dark() ? '在灯下散步' : pick(['四处逛逛','跟着风走','慢悠悠散步']);
        if (go(a,p,{},action,opening || weather.kind === 'fog' ? 25 : m.pace)) return;
      }
      hold(a,'idle','看着远处',3);
    }
    // A shift changes destinations, but a gift or a promise is still honoured first.
    const shifts = {
      farmer: ['浇水壶','清晨菜摊','牧场长椅'],
      baker: ['出炉的面包篮','邮差的点心袋','野餐篮'],
      post: ['山风邮筒','小红信箱','阅报长椅'],
      gardener: ['晚香花床','花房的雨水盆','蜂蜜花坡'],
      book: ['阅报长椅','木头长椅','松果篝火'],
      artist: ['红苹果筐','铃兰花田','看水长椅'],
      fisher: ['泉水石碗','野餐篮','看水长椅']
    };
    const workLines = {
      farmer: ['整理工具架','把蔬菜摆上摊','给小羊添干草'],
      baker: ['把第一炉面包装好','给邮差留一份面包','给晚归的人留点心'],
      post: ['分好今天的信件','取走小镇的信','读家里的来信'],
      gardener: ['数刚开的花','看看盆里还有多少水','等最后一只蜜蜂回家'],
      book: ['读早报','准备明天的故事','讲星星的故事'],
      artist: ['调一抹苹果红','画下铃兰的影子','画水里的落日'],
      fisher: ['沿池塘散步','吃午饭','收好小船的缆绳']
    };
    function job(a) {
      const duty=local?.job(a,weather);
      if(duty){
        const p=placeById.get(duty.id);
        if(p)return {...duty,p};
      }
      if (!town || !shifts[a.id]) return null;
      const hour = hourAt(clock);
      if(bedtime())return null;
      const period = hour<11 ? 0 : hour<17 ? 1 : 2;
      const name=shifts[a.id][period];
      const p=places.find(q=>q.name===(wet() && name==='松果篝火'?'阅报长椅':name));
      let line=workLines[a.id][period];
      if(weather.season==='winter'){
        if(a.id==='gardener')line=['看看枝头的花苞','给花盆掸雪','检查花房的门窗'][period]||line;
        if(a.id==='artist' && period===1)line='画下雪地里的脚印';
      }
      if(wet() && a.id==='gardener' && period===1)line='看看盆里接了多少雨水';
      if(wet() && a.id==='book' && period===2)line='听雨点敲在伞上';
      return p && {p,period,line};
    }
    // One worker handles both kinds of field work. Associate each request
    // with a planting so a save or a new crop cannot inherit yesterday's job.
    const rack=places.find(p=>p.kind==='tend');
    const availableWorker=()=>farm && ['farmer','gardener'].map(id=>byId.get(id)).find(a=>a && human(a) && !a.journey);
    let worker=availableWorker();
    if(farm && prior?.harvestBy==='gardener' && byId.has('gardener'))worker=byId.get('gardener');
    const orders=[],duration=4.8;
    let retryField=0,nextRound=finite(prior?.nextRound,0);
    const working=a=>a===worker && (orders.length>0 || !!a.watering);
    // A request may interrupt a stroll or a casual conversation. A real
    // commitment to a field, or a night at home, takes precedence.
    const onGangway=(a,now=clock)=>local?.onGangway?.(a,now);
    function unavailable(a,ms=clock,gesture=false){
      if(a?.journey)return a.name+'正在旅途中';
      if(gesture && a && onGangway(a,ms))return a.name+'正在下船，稍等一下吧';
      if(pool && a?.activity==='bath')return a.name+'正在泡温泉，再点一下水面就能上岸';
      if(!a || !human(a))return '';
      if(wantsHome(a,ms))return a.name+(a.state==='sleep'?'已经睡了，明早再来吧':'正要回家，明早再见吧');
      // The walk to the rack can pause for a player interaction. Keep
      // the job reserved so travel and other work cannot take it over.
      if(gesture&&a===worker&&orders[0]?.water&&!a.watering)return '';
      if(working(a))return a.name+(a.watering||orders[0]?.water?'正在照看菜地，等忙完再来吧':'正忙着收菜，等收完再来吧');
      return '';
    }
    const actionBlocked=a=>unavailable(a,clock,true);
    function orderIndex(b){
      return b ? orders.findIndex(q=>q.plot===b.id && q.sown===b.sown) : -1;
    }
    function harvestPending(b){const q=orders[orderIndex(b)];return !!q&&!q.water;}
    function harvester(b){return harvestPending(b)?worker:null;}
    function fieldStatus(b){
      const i=orderIndex(b);
      if(i<0)return null;
      const q=orders[i],w=worker.watering,g=mind(worker).goal;
      const phase=homeTime(worker)?'night':i>0?'waiting':q.water?
        w?.stage==='pour'&&w.plot===b.id?'watering':g?.water===b.id?'walking':
        g?.rack==='take'||w?.stage==='take'?'fetching':'waiting':
        worker.harvest?.plot===b.id?'picking':g?.harvest===b.id?'walking':'waiting';
      return {worker,position:i+1,phase,...(q.water?{water:true}:{})};
    }
    function queueField(b,water){
      if(!worker || !b || farm.find(b.id)!==b || orderIndex(b)>=0)return false;
      if(water ? !rack||wet()||farm.ready(b)||farm.moist(b) : !farm.ready(b))return false;
      orders.push({plot:b.id,sown:b.sown,...(water?{water:true}:{})});
      return true;
    }
    const requestHarvest=b=>queueField(b,false);
    const requestWater=b=>queueField(b,true);
    function dryBed(){
      if(!worker||!rack||wet())return;
      return farm.beds.filter(b=>!farm.ready(b)&&!farm.moist(b)&&orderIndex(b)<0)
        .sort((a,b)=>a.drinks-b.drinks||dist(a,rack)-dist(b,rack))[0];
    }
    function startRound(a,b){
      if(a!==worker||offline||dark()||working(a)||wantsHome(a)||clock<nextRound)return false;
      if(!requestWater(b||dryBed()))return false;
      hold(a,'idle','看看哪儿需要浇水',.5);
      return true;
    }
    function inReach(a,b){
      return Math.abs(a.x-b.x)<=118 && a.y>=b.y+17 && a.y<=b.y+40;
    }
    function startPicking(a,b,time=0){
      hold(a,'idle','采摘'+b.name,duration-time);
      a.dir=Math.sign(b.x-a.x)||a.dir;
      a.harvest={plot:b.id,time,duration,progress:time/duration,dir:a.dir};
      if(!time)say(a,'该收菜了',2.2);
    }
    function refreshStaff(){
      lang=town && byId.get('lang');
      if(!worker || !working(worker) || !byId.has(worker.id) || worker.journey)worker=availableWorker();
      farm?.setHarvestRequester?.(worker?requestHarvest:null);
    }
    const atRack=a=>rack&&Math.abs(a.x-rack.baseX)<=38&&Math.abs(a.y-rack.baseY-17)<2;
    const canPour=(a,b)=>inReach(a,b)&&a.y<=b.y+20&&Math.abs(a.x-b.x)>=50;
    function handleCan(a,stage,b){
      const previous=a.watering;
      const dir=Math.sign((b?.x??rack.baseX)-a.x)||a.dir;
      const duration=stage==='pour'?5.6:1.55;
      a.dir=dir;
      hold(a,'idle',b?'给'+b.name+'浇水':stage==='take'?'拿起浇水壶':'放回浇水壶',duration);
      a.watering={stage,dir,hand:previous?.hand??-dir,time:0,duration,progress:0,
        plot:b?.id,x:(b?.x??rack.baseX)-a.x,y:(b?.y??rack.baseY)-a.y};
    }
    function carry(a){
      const {hand,dir}=a.watering;
      a.watering={stage:'carry',dir,hand};
    }
    // If the weather or the shift changes, reverse a pickup on the spot.
    // A tilted can still has to come down before the worker starts walking.
    function stopWatering(a){
      const w=a.watering;
      if(w?.stage==='take'){
        w.stage='put';
        w.progress=1-w.progress;
        w.time=w.progress*w.duration;
        hold(a,'idle','整理浇水壶',w.duration-w.time);
      }else if(w?.stage==='pour'){
        w.stage='lower';w.release=0;
        hold(a,'idle','收起浇水壶',.85);
      }
    }
    if(worker && Array.isArray(prior?.orders)){
      for(const q of prior.orders){
        const b=farm.find(q?.plot);
        if(b && q.sown===b.sown)queueField(b,!!q.water);
      }
      const b=farm.find(orders[0]?.plot);
      const old=previous.get(worker.id),can=old?.watering;
      if(b && !orders[0].water && old?.harvest?.plot===b.id && worker.state==='idle' && inReach(worker,b))
        startPicking(worker,b,clamp(finite(old.harvest.time,0),0,duration));
      else if(rack && can && ['take','pour','put','carry','lower'].includes(can.stage) && worker.state!=='sleep'){
        worker.watering={hand:can.hand===1?1:-1,dir:can.dir===-1?-1:1};
        const bed=farm.find(can.plot);
        const pouring=(can.stage==='pour'||can.stage==='lower')&&bed&&canPour(worker,bed);
        if(pouring || ((can.stage==='take'||can.stage==='put')&&atRack(worker))){
          handleCan(worker,pouring?'pour':can.stage,pouring?bed:null);
          const w=worker.watering;
          w.time=clamp(finite(can.time,0),0,w.duration);
          w.progress=w.time/w.duration;
          if(can.stage==='lower'||!orders[0]?.water||pouring&&bed!==b){
            stopWatering(worker);
            if(can.stage==='lower')w.release=clamp(finite(can.release,0),0,1);
          }
        }else carry(worker);
      }
    }
    refreshStaff();
    function fieldRoute(a,p,goal,action){
      if(!nav.inside(p.x,p.y)||!vacant(a,p)||reserved(p))return false;
      const route=nav.path(a,p);
      if(!route)return false;
      depart(a,p,route,goal,action,42);
      return true;
    }
    function sendToField(a,b,water){
      // A watering can reaches over the front lip, not across a whole bed.
      // Pick a free corner and aim back at the first row. Harvesting is
      // possible at any point along the front, including the centre.
      const side=water?-a.watering.dir:a.x<b.x?-1:1;
      const offsets=water?[81,-81,108,-108,54,-54]:[52,-52,110,-110,0];
      for(const dx of offsets){
        const p={x:b.x+side*dx,y:b.y+(water?18:19)};
        if(fieldRoute(a,p,water?{water:b.id}:{harvest:b.id},water?'去给'+b.name+'浇水':'去采收'+b.name))return true;
      }
      return false;
    }
    function fetchOrReturn(a,m,stage){
      if(m.goal?.rack===stage && clock-(blockedAt.get(a)??clock)<5000)return false;
      if(clock<retryField)return true;
      if(atRack(a)){handleCan(a,stage);return true;}
      for(const dx of [-34,34]){
        const p={x:rack.baseX+dx,y:rack.baseY+17};
        if(fieldRoute(a,p,{rack:stage},stage==='take'?'去拿浇水壶':'去放回浇水壶'))return false;
      }
      hold(a,'idle','等工具架前的小路空出来',2);
      retryField=clock+2000;
      return true;
    }
    // Rain supplies the water itself. Discard only the superseded jobs,
    // even when a different plot is being harvested or the worker is asleep.
    function reconcileWater(){
      if(!worker||!orders.length)return;
      const a=worker,m=mind(a);
      for(let i=orders.length-1;i>=0;i--){
        const q=orders[i];
        if(!q.water)continue;
        const b=farm.find(q.plot);
        if(b&&b.sown===q.sown&&!farm.ready(b)&&!farm.moist(b)&&!wet())continue;
        orders.splice(i,1);
        if(i!==0)continue;
        stopWatering(a);
        if(m.goal?.water||m.goal?.rack==='take')hold(a,'idle',wet()?'看了看天色':'看看菜地',1);
        retryField=0;
        refreshStaff();
      }
    }
    function moveCan(a,m,dt,b){
      const w=a.watering;
      if(w.stage==='lower'){
        w.release=Math.min(1,w.release+dt/.85);
        if(w.release>=1)carry(a);
        return;
      }
      w.time=Math.min(w.duration,w.time+dt);
      w.progress=w.time/w.duration;
      m.wait=w.duration-w.time;
      if(w.time<w.duration)return;
      if(w.stage==='put'){
        delete a.watering;
        hold(a,'idle','理了理袖口',1.2);
        refreshStaff();
        return;
      }
      carry(a);
      if(w.stage!=='pour')return;
      // Credit the planting once, after the water has actually landed.
      if(b && w.plot===b.id && canPour(a,b) && !wet() && farm.water(b)){
        orders.shift();
        nextRound=clock+240000;
        record(a.name+'给'+b.name+'浇了水。',a);
        onWater?.(b,a);
      }
    }
    function workField(a,m,dt){
      const q=orders[0],b=farm.find(q?.plot);
      const w=a.watering,night=homeTime(a);
      if(w && w.stage!=='carry'){
        if(night)stopWatering(a);
        moveCan(a,m,dt,b);
        return true;
      }
      if(w && (night||!q?.water))return fetchOrReturn(a,m,'put');
      if(night || !q)return false;
      if(q.water && !w){
        if(a.reaction||m.goal?.command)return false;
        return fetchOrReturn(a,m,'take');
      }
      if(!b || b.sown!==q.sown || !q.water&&!farm.ready(b)){
        orders.shift();a.harvest=null;
        refreshStaff();
        hold(a,'idle','看看菜地',1);
        return true;
      }
      if(a.harvest){
        const h=a.harvest;
        h.time=Math.min(duration,h.time+dt);
        h.progress=h.time/duration;
        m.wait=duration-h.time;
        if(h.time<duration)return true;
        const old=b.stock,amount=farm.harvest(b);
        orders.shift();a.harvest=null;
        refreshStaff();
        hold(a,'idle','收好菜篮',1.5);
        say(a,'收好了',1.5);
        if(amount)onHarvest?.(b,amount,amount-(b.stock-old),a);
        return true;
      }
      if((q.water?m.goal?.water:m.goal?.harvest)===b.id && clock-(blockedAt.get(a)??clock)<5000)return false;
      if(clock<retryField)return true;
      if(!sendToField(a,b,q.water)){
        // Visitors can occupy all the front seats. Try another bed first.
        orders.push(orders.shift());
        hold(a,'idle','等田边的小路空出来',2);
        retryField=clock+2000;
        return true;
      }
      return false;
    }
    // A resident has a real doorstep. Reuse the walking graph on the way
    // home (including at midnight after a time change). A blocked door
    // may be approached from either side, never through the rear wall.
    // A doorway is in its owner's native map. Matching coordinates in
    // another region are never a place to sleep.
    const away = a => local && a.native && a.native!==local.id;
    const atDoor = a => a.home && !away(a) && dist(a,a.home)<76 && nav.clear(a,a.home);
    function sleepAtHome(a) {
      hold(a,'sleep','在家里睡觉',3600);
      say(a,'',0);
      mind(a).playerAction=false;
    }
    function goHome(a) {
      const m=mind(a);
      if(a.harvest)a.harvest=null;
      m.playerAction=false;
      m.meeting=null;
      say(a,'',0);
      if(away(a)){
        if(onHomeTrip?.(a,clock))return;
        hold(a,'idle','等路口空一空',2);
        m.homeRetry=clock+1850;
        return;
      }
      const door=a.home;
      if (atDoor(a) && (dist(a,door)<9 || !vacant(a,door,clearance))) {
        sleepAtHome(a);
        return;
      }
      const points=[door,...[-1,1].map(d=>({x:door.x+d*68,y:door.y+8})),{x:door.x,y:door.y+51}];
      for (const p of points) {
        if (!nav.inside(p.x,p.y) || !nav.clear(p,door) || !vacant(a,p,clearance)) continue;
        const route=nav.path(a,p);
        if (!route)continue;
        depart(a,{x:p.x,y:p.y},route,{home:true},wet()?'撑着伞回家':'沿着小路回家');
        return;
      }
      hold(a,'idle','在等门前的小路空出来',2);
      m.homeRetry=clock+1850;
    }
    // Keep the whole pass on the open band of dry sand, away from the deck.
    const drySand=p=>p.x>=5040 && p.x<=5340 && p.y>=890 && p.y<=1930 && nav.inside(p.x,p.y);
    function laneFree(a,p,friend) {
      return drySand(a) && drySand(p) && nav.clear(a,p) &&
        !actors.some(b=>b!==a && b!==friend && cutsAcross(a,p,b,44));
    }
    function kick(a) {
      const m=mind(a);
      if(wet() || dark() || clock<m.nextKick || !drySand(a))return false;
      const friend=actors.find(b=>{
        const n=mind(b);
        return !human(b) && !b.seat && n.goal?.slot==null && !n.playerAction && !n.opening && !n.partner && !n.meeting &&
          (b.state==='idle' || b.state==='walk') && !b.target && !n.plan &&
          Math.abs(b.x-a.x)>78 && Math.abs(b.y-a.y)*3<Math.abs(b.x-a.x) && dist(a,b)<195 && laneFree(a,b,b);
      });
      const side=a.x>5190?-1:1;
      const end=friend || [side,-side].map(s=>({x:a.x+s*range(72,116),y:a.y+range(-15,15)}))
        .find(p=>laneFree(a,p));
      if(!end)return false;
      const duration=range(5.4,8.6);
      hold(a,'play',friend?'和'+friend.name+'传球':'轻轻踢球再接住',duration);
      a.dir=Math.sign(end.x-a.x);
      a.ball={time:0,duration,x:end.x,y:end.y,friend:friend?.id??null};
      m.until=clock+duration*1000+500;
      m.nextKick=m.until+range(4,9)*1000;
      if(friend){
        const n=mind(friend),score=Math.min(100,(m.bonds[friend.id]||0)+6);
        hold(friend,'play','把球推回给阿浪',duration);
        friend.dir=-a.dir;
        n.until=m.until;
        strengthen(a,friend,score);strengthen(friend,a,score);
        say(a,pick(['接住啦！','传给你！']));
        if(score===6)record(a.name+'和'+friend.name+'在沙滩上玩起了传球。',a,friend);
      }else if(random()<.32)say(a,pick(['看我的！','再来一次！']));
      return true;
    }
    function playOnBeach(a) {
      if(kick(a))return;
      // Meet a new visitor at the entrance before taking another lap.
      const visitor=actors.find(b=>b!==a && b.x>4820 && b.state!=='sleep' && !mind(a).bonds[b.id] && dist(a,b)<740);
      if(visitor && dist(a,visitor)>104 && go(a,{x:visitor.x<5200?visitor.x+90:visitor.x-90,y:visitor.y},
        {friend:visitor.id},'去和'+visitor.name+'打招呼'))return;
      if(beach.length && random()<(wet()?.66:.27)){
        const p=weighted(shade?[...beach,shade]:beach,p=>p===shade?(wet()?14:1.6):prefer(a,p));
        if(p?.kind==='shell' && !wet() && !dark() && random()<.58){
          // Leave room for the crabs to walk out of the surf without
          // immediately scaring them away. Stay off the sandcastle's base.
          const spot=p.y>1450?{x:5300,y:1662}:{x:5270,y:1155};
          if(go(a,spot,{tide:true},'去潮线边找小螃蟹'))return;
        }
        if(p && visit(a,p))return;
      }
      // Prefer an open stretch of sand for the next stroll.
      const direct=drySand(a);
      for(let i=0;i<7;i++){
        const p={x:range(5050,5320),y:range(945,1870)};
        if(!drySand(p) || dist(a,p)<135 || (direct && !nav.clear(a,p)))continue;
        if(go(a,p,{stroll:true},'沿着海边散步'))return;
      }
      hold(a,'idle','看看浪花',1.8);
    }
    function decide(a) {
      const m = mind(a);
      const leaving=a.seat;
      m.meeting=null;delete a.activity;delete a.seat;delete m.dwell;delete m.bite;m.partner=null;
      m.playerAction = false;
      if(wantsHome(a)){goHome(a);return;}
      if(leaving){
        // Step out of the approach lane. A deliberate click can always
        // claim the same place again, but the next idle choice cannot.
        m.seatCooldown=clock+45000;
        const side=leaving.slot||a.dir;
        for(const [dx,dy] of [[29,64],[82,29],[-74,42]]){
          const p={x:a.x+dx*side,y:a.y+dy};
          if(nav.inside(p.x,p.y)&&nav.clear(a,p)&&vacant(a,p)&&freeStep(a,p)&&go(a,p,{},'往旁边走了几步'))return;
        }
      }
      if (m.opening === 1) { m.opening = 2; wander(a,true); return; }
      if (m.plan) {
        const p = placeById.get(m.plan.id), side = m.plan.side;
        m.plan = null;
        if (p && visit(a,p,side)) return;
      }
      if(a===lang){playOnBeach(a);return;}
      // The boatman and the island fisherman often stop here. A few
      // neighbours join in when they happen to be near the water.
      if(pier && !dark() && !wet() && (!m.lastCast||clock-m.lastCast>240000)){
        const keen=a.id==='fisher'||a.id==='netter';
        if((keen||a.id==='artist'||a.id==='book')&&dist(a,pier)<(keen?1250:780)
          &&random()<(keen?.39:.075)&&visitPier(a))return;
      }
      const shift=job(a);
      if (shift && random() < (shift.chance??(a.id==='farmer' ? 0.60 : 0.36))) {
        if(a===worker && shift.period===0 && startRound(a))return;
        if (!isSeat(shift.p) && dist(a,shift.p)<104 && nav.clear(a,shift.p)) {
          if(shift.chance){enjoy(a,shift.p);return;}
          hold(a,'idle',shift.line,range(14,29));
          return;
        }
        if(visit(a,shift.p))return;
      }
      // Occasionally take the lane east even when the new district is
      // too far away to compete with a familiar neighbourhood favourite.
      if (town && !dark() && a.x<3150 && a.x>2030 && !wet() && random()<.095){
        const spot=pick(places.filter(p=>['mill','market','watch'].includes(p.kind)));
        if(spot && visit(a,spot))return;
      }
      if (lang && !human(a) && a.x>3300 && a.x<4840 && !wet() && !dark() && !mind(lang).bonds[a.id] &&
          !actors.some(b=>mind(b).goal?.friend==='lang') && !homeTime(lang) && drySand(lang) &&
          go(a,{x:lang.x-92,y:lang.y},{friend:'lang'},'去海边找阿浪玩'))return;
      if (beach.length && a.x>3600 && a.x<=oldEast && !wet() && !dark() && random()<.09) {
        const p=weighted(beach,p=>prefer(a,p));
        if (p && visit(a,p)) return;
      }
      if (m.spot && dist(a,m.spot)>90 && random() < 0.21) {
        if (go(a,m.spot,{revisit:true},'回老地方看看')) return;
      }
      const social = 0.13 + m.trust/800 + m.play/800 + (a.trait === '亲人' ? 0.13 : 0);
      if (random() < social) {
        const friend = weighted(actors,b => {
          if (b === a || b.journey || mind(b).partner!=null || b.state === 'sleep' || dist(a,b)<100 || mind(a).met[b.id]>clock) return 0;
          const familiarity = m.bonds[b.id] || 0;
          const curiosity = human(b) ? m.trust/5 + (a.trait === '亲人' ? 15 : 0) : 0;
          return (familiarity + curiosity) / (1 + (dist(a,b)/600)**2);
        });
        if (friend && go(a,{x:friend.x+(a.x > friend.x ? 66 : -66),y:friend.y},
            {friend:friend.id},'去找'+friend.name)) return;
      }
      const sleepOdds = human(a) ? 0
        : animalNight() ? (m.nightOwl ? 0.04 : 0.25) : 0;
      if (random() < sleepOdds) {
        hold(a,'sleep','做着小小的梦',range(14,m.nightOwl ? 26 : 54));
        return;
      }
      if (places.length && random() < (wet() ? 0.79 : 0.64)) {
        const p = weighted(places,p => prefer(a,p));
        if (p && visit(a,p)) return;
      }
      wander(a,false);
    }
    function placeLine(a,p) {
      switch (p.kind) {
        case 'shell': return human(a) ? '这枚有条纹' : '有股海水味儿';
        case 'sandcastle': return pick(['再堆高一点','给它挖条小河吧']);
        case 'ferry': return pick(['好想出海呀','浪打到船边了']);
        case 'food': return '好香啊';
        case 'watch': return human(a) ? '慢点吃呀' : '小羊，过来呀';
        case 'play': return p.type==='ball' && !human(a) ? '再玩一会儿吧' : '';
        case 'rest': return p.type==='parasol' ? (wet()?'听，雨点落伞上了':'风吹着真舒服') : p.type==='fire' && !wet() ? '真暖和' : '';
        case 'mail': return human(a) ? '' : '有我的信吗？';
        case 'flower': return weather.season==='winter' && p.type==='flowers' ? '' : human(a) ? '这朵开得好' : '好香……';
        case 'crop': {
          const bed = farm?.find(p.plot);
          return bed && farm.ready(bed) ? bed.name+'长得不错' : '';
        }
        default: return '';
      }
    }
    function enjoy(a,p) {
      const m = mind(a);
      // The reserved standing point can be on the far side of the prop.
      a.dir = p.kind==='ferry' && a!==lang ? (town?1:-1) : Math.sign((p.baseX ?? p.x) - a.x) || a.dir;
      const [state,animalAction,humanAction,item] = objectActions[p.kind] || objectActions.rest;
      m.lastPlace = p.id;
      like(a,p,2);
      if (p.kind === 'food'||p.kind==='market') m.hunger = 0;
      if(farm && a===worker && (p.plot||p.kind==='tend') && startRound(a,farm.find(p.plot)))return;
      if(farm && !offline && p.kind==='market' && !human(a)){
        const vegetable=farm.serve();
        if(vegetable){
          hold(a,'eat','品尝新烤的'+vegetable+'面包',8);
          say(a,'面包还热着呢');
          m.memory='记得菜摊上那块还有点热的'+vegetable+'面包。';
          like(a,p,12);effect('heart',a);
          record(a.name+'在清晨菜摊尝到了新收的'+vegetable+'做的面包。',a);
          return;
        }
      }
      if(wantsHome(a)){goHome(a);return;}
      if(p===pier){castLine(a,m);return;}
      if(p===telescope&&observation?.actor===a&&m.goal?.eyepiece){atScope(a,m);return;}
      if(isSeat(p)){sitDown(a,p,m);return;}
      const duty = job(a);
      const scene=local?.enjoy(a,p,weather,m,random,duty?.p===p?duty:null,clock);
      if(scene){
        if(scene.seat && actors.some(b=>b!==a && b.activity===scene.pose)){
          hold(a,'idle','在旁边陪着朋友',range(6,12));
          return;
        }
        hold(a,scene.state||'idle',scene.action,scene.duration||range(9,17));
        a.activity=scene.pose||p.kind;
        m.dwell=m.wait;
        if(scene.food)m.hunger=0;
        if(scene.line && (m.playerAction||random()<.45))say(a,scene.line);
        if(scene.gift)m.keepsake={item:scene.gift,place:p.id};
        if(scene.memory){m.memory=scene.memory;record(a.name+scene.memory,a);}
        if(scene.effect)effect(scene.effect,a);
        return;
      }
      if (duty?.line && duty.p===p) {
        hold(a,'idle',duty.line,range(18,32));
        if (random()<.35 &&
            actors.some(b=>b!==a && b.state!=='sleep' && b.state!=='chat' && dist(a,b)<125 && nav.clear(a,b))) {
          say(a,['早呀','嗨','路上慢点'][duty.period]);
        }
        return;
      }
      // A daytime rest for humans is sitting or watching the pond. Only
      // an animal at a rest spot can take a short daytime nap.
      const night=human(a) ? bedtime() : animalNight();
      const nap = !human(a) && p.kind==='rest' && !wet() && (night ? random()<0.6 :
        !actors.some(b=>b.state==='sleep' && !human(b)) && random()<0.08);
      if (nap) {
        hold(a,'sleep','安心地打个盹',night ? range(14,37) : range(6,14));
        m.dayNap=!night;
      } else {
        const action = wet() && p.kind === 'rest' ? '听着雨声歇脚' :
          human(a) ? humanAction : animalAction;
        const seaside=beachPlace(p);
        hold(a,human(a) ? 'idle' : state,action,range(6,seaside ? 11 : 14));
        if (seaside && p.kind!=='shell') effect(p.kind==='ferry'?'note':'spark',a);
        if ((seaside && m.playerAction) || random()<(seaside ? .65 : .4)) {
          const line=placeLine(a,p);
          if (line) say(a,line);
        }
      }
      if (!nap && !m.keepsake && random() < (a.trait === '好奇' ? 0.23 : 0.13)) {
        m.keepsake = {item,place:p.id};
        const spot = p.kind==='shell'?'沙滩上':p.kind==='ferry'?'栈桥边':p.kind==='sandcastle'?'沙堡旁':p.type==='parasol'?'阳伞下':p.name;
        m.memory = '在'+spot+'捡到'+item+'，想送给下一个朋友。';
        like(a,p,9);
        say(a,'给谁好呢？');
        record(a.name+m.memory,a);
        effect('spark',a);
      }
    }
    function respond(a,kind,action,line){
      hold(a,'idle',action,reactionSeconds[kind]);
      syncReaction(a,kind,mind(a).wait);
      if(line)say(a,line,Math.min(2.8,reactionSeconds[kind]));
    }
    function finishCommand(a,kind) {
      const m = mind(a);
      // A shared snack is handed over here, not a destination to revisit.
      if(kind!=='snack'||!human(a))m.spot = {x:a.x,y:a.y,kind};
      const nearby = closest(a);
      const landmark = nearby && dist(nearby,a)<155 ? nearby : null;
      const where = landmark ? landmark.name+'附近' : '这里';
      let note;
      if (kind === 'snack') {
        m.hunger = 0;
        m.trust = clamp(m.trust+6,0,100);
        like(a,closest(a,'food'),14);
        if(human(a)){
          respond(a,kind,'尝一口点心',a.id==='baker'?'挺松软的':pick(['谢谢你','刚好有点饿了','真香']));
          note='在'+where+'和你分了一块面包。';
        }else{
          hold(a,'eat','小口吃着点心',7);
          say(a,'好香啊');
          note = '记住了'+where+'的点心香，下次还会来闻闻。';
        }
      } else if (kind === 'ball') {
        m.play = clamp(m.play+30,0,100);
        like(a,closest(a,'play'),16);
        if(human(a)){
          respond(a,kind,'把球踢回来',a===lang?'看我的！':'传给你！');
          note='在'+where+'陪你踢了一会儿球。';
        }else{
          hold(a,'play','抱住小球玩耍',8);
          say(a,'接住啦！');
          note = '在'+where+'接住了小球，开始期待下一场游戏。';
        }
      } else {
        if(human(a))respond(a,'call','停下脚步，朝你招手','');
        else hold(a,'idle','好奇地四处张望',4);
        note = '把'+where+'记进了自己的散步路线。';
      }
      like(a,landmark,kind === 'call' ? 19 : 7);
      m.memory = note;
      m.until = clock + (kind === 'call' ? 1200 : 4500);
      record(a.name+note,a);
      effect(kind === 'snack' ? 'heart' : 'spark',a);
    }
    function arrive(a) {
      const m = mind(a), g = m.goal;
      m.opening = 0;
      if(g.departure && a.journey){
        hold(a,'idle','在站台等候',3600);
        a.journey='wait';
        a.action=g.departure==='bay-ferry'||g.departure==='shell-port'?'在栈桥等船':'在站台等车';
        return;
      }
      if(g.home && a.home){
        if(!homeTime(a))hold(a,'idle','推开家门',1);
        else if(atDoor(a))sleepAtHome(a);
        else goHome(a);
        return;
      }
      if(g.rack){
        if(a===worker && atRack(a) && (g.rack==='take'?orders[0]?.water:a.watering))handleCan(a,g.rack);
        else hold(a,'idle','看看工具架',1);
        return;
      }
      if(g.water){
        const b=farm?.find(g.water);
        if(a===worker && a.watering && b && orders[0]?.water && orders[0].plot===b.id && canPour(a,b))handleCan(a,'pour',b);
        else hold(a,'idle','看看菜地',1);
        return;
      }
      if(g.harvest){
        const b=farm?.find(g.harvest);
        if(a===worker && b && orders[0]?.plot===b.id && inReach(a,b))startPicking(a,b);
        else hold(a,'idle','找个下脚的地方',1);
        return;
      }
      if (g.rendezvous) {
        const b=byId.get(m.partner);
        hold(a,'idle','等'+b.name+'过来',0);
        m.waiting=true;
        a.dir=Math.sign(b.x-a.x)||a.dir;
        return;
      }
      if (g.command) { finishCommand(a,g.command); return; }
      if(a===lang && g.tide){
        a.dir=1;
        hold(a,'idle',wet()?'听雨打在伞上':dark()?'听海浪声':'低头找小螃蟹',range(6,10));
        return;
      }
      if(a===lang && g.stroll){
        if(!kick(a))hold(a,'idle',wet()?'听雨打在伞上':'停下来看海',range(1.2,3.2));
        return;
      }
      const place = placeById.get(g.place);
      if(pool && place===pool){
        if(weather.kind==='storm'){hold(a,'idle','等雷雨过去',.5);return;}
        if(!g.bathSide||dist(a,bathFoot(a,g.bathSide))>1||actors.some(b=>b!==a&&bathSide(b)===g.bathSide)){
          queueBath(a);return;
        }
      }
      if (place) { enjoy(a,place); return; }
      if (g.revisit) {
        const spot=m.spot;
        const snack=spot?.kind==='snack', ball=spot?.kind==='ball';
        hold(a,'idle',snack ? (human(a)?'停下脚步歇一歇':'低头闻了闻') : ball ? '四处找小球' : '在老地方等一等',range(6,10));
        // Remember the place without announcing it on every visit. A new
        // treat or throw replaces the spot and gives it a new first visit.
        if ((snack || ball) && !spot.asked) {
          say(a,snack ? '还有一块吗？' : '小球呢？',2.8);
          spot.asked=true;
        }
        effect('heart',a);
      } else if (byId.has(g.friend)) {
        hold(a,'idle','等一等老朋友',5);
      } else {
        const action = a.x>oldEast ? pick(['听海浪拍岸','望着海面发呆','看海鸥乘风滑翔']) :
          dark() ? '看看灯火' : wet() ? '听雨落下来' :
          weather.kind === 'snow' ? '接住一片雪花' :
          weather.season==='winter' ? '看看雪地里的脚印' :
          weather.season==='autumn' ? '数着飘落的叶子' : pick(['晒晒太阳','看云飘过','歇歇脚','闻闻青草']);
        hold(a,'idle',action,range(3,8));
        if (random() < 0.13) effect('note',a);
      }
    }
    // Look through short bend segments as well as long ones. Route around a
    // group in one pass instead of following a blind arc around its first member.
    const retryAt = new WeakMap(), blockedAt = new WeakMap(), reconsider = new WeakMap();
    function passBy(a,m) {
      if ((retryAt.get(a)||0)>clock) return;
      // An opening may appear as a crowd disperses. Don't commit to
      // circling a whole building for the sake of a temporary obstacle.
      if(reconsider.has(a) && clock>=reconsider.get(a)){
        reconsider.delete(a);
        const path=nav.path(a,m.goal);
        if(path && lengthFrom(a,path)+115<lengthFrom(a,m.route))m.route=path;
      }
      let start=a, horizon=110, conflict=false;
      const neighbours=actors.filter(b=>a!==b && b.journey!=='ride' && Math.abs(b.x-a.x)<270 && Math.abs(b.y-a.y)<210);
      if (!neighbours.length) return;
      for (const p of m.route) {
        const d=dist(start,p),end=d<=horizon?p:mix(start,p,horizon/d);
        if(neighbours.some(b=>cutsAcross(start,end,b,b.id===m.partner?58:clearance))){
          conflict=true;break;
        }
        if(d>=horizon)break;
        horizon-=d;start=p;
      }
      if(!conflict)return;
      retryAt.set(a,clock+375);
      const goal=m.goal, place=goal.place && placeById.get(goal.place);
      const waiting=clock-(blockedAt.get(a)??clock);
      const taken=neighbours.some(b=>(!b.moving || waiting>750) && gapSq(b,goal)<clearance**2);
      if(!place && !goal.harvest && !goal.water && !goal.rack && !goal.rendezvous && !goal.departure && (taken || (waiting>1400 && !goal.command))){
        const free=p=>vacant(a,p) && neighbours.every(b=>gapSq(p,b)>=clearance**2);
        const spot=nearbySpot(a,goal,free);
        const path=spot && nav.path(a,spot);
        if(path){
          Object.assign(goal,spot);
          if(a.target)Object.assign(a.target,spot);
          m.route=path;
        }
      }
      // A walker crossing the destination is transient. Keep it in the
      // per-step check without making the entire route unreachable.
      const avoid=neighbours.filter(b=>gapSq(goal,b)>=clearance**2);
      const route=avoid.length?nav.path(a,goal,avoid):null;
      const length=route?lengthFrom(a,route):Infinity;
      // When the far side of a busy food basket closes off, take a free
      // spot on this side instead of circling the entire group.
      if(goal.departure && dist(a,goal)<169 && waiting>1100){
        const spot=nearbySpot(a,goal,p=>vacant(a,p) && nav.clear(a,p) && freeStep(a,p),174);
        if(spot){Object.assign(goal,spot);m.route=[spot];return;}
      }
      if(goal.bathSide && waiting>2300 && taken && visitBath(a,-goal.bathSide))return;
      if(goal.eyepiece && waiting>3200 && taken){
        hold(a,'idle','在旁边让一让',1.8);return;
      }
      if(place && place===pier && waiting>3200 && taken){
        hold(a,'idle','在岸边让一让',1.8);return;
      }
      if(goal.slot!=null && taken && waiting>1600 && place?.type==='bench' && visitSeat(a,place,-goal.slot))return;
      if(place && place!==pier && !goal.eyepiece && goal.slot==null && !goal.bathSide && dist(a,place)<270 && (taken || waiting>900 || length>dist(a,place)+135)){
        const spot=nearbySpot(a,place,p=>vacant(a,p) && nav.clear(a,p) && freeStep(a,p),146);
        if(spot){ Object.assign(goal,spot);m.route=[spot];return; }
      }
      if(route && (waiting>2500 || length<lengthFrom(a,m.route)+320)) {
        if(length>dist(a,goal)+150)reconsider.set(a,clock+1750);
        m.route=route;
        return;
      }
      // Back out of a narrow gap if two walkers meet head-on.
      if(waiting>950){
        const smallStep=waiting>1800;
        const side=nearbySpot(a,a,p=>(smallStep || gapSq(a,p)>58**2) && vacant(a,p) &&
          neighbours.every(b=>gapSq(p,b)>(smallStep?71:83)**2) && freeStep(a,p),96);
        if(side){
          const onwards=nav.path(side,goal);
          if(onwards){m.route=[side,...onwards];retryAt.set(a,clock+1200);}
        }
      }
    }
    // Check the swept feet on every actual movement, including corners,
    // short approaches and large catch-up steps. Never push a sleeper.
    function freeStep(a,to) {
      const partner=mind(a).partner;
      for (const b of actors) {
        if (a===b || b.journey==='ride')continue;
        if (cutsAcross(a,to,b,b.id===partner?58:clearance))return false;
      }
      return true;
    }
    function stepAside(a,m,dt) {
      const p=m.stepAside, d=dist(a,p);
      // Accelerate out of the greeting and brake over the last few steps.
      // Velocity already survives a save, including a mid-step reload.
      const limit=walkingLimit(a,p,d,48);
      m.velocity=Math.min(limit,m.velocity+dt*180,Math.sqrt(360*d));
      const step=dt*m.velocity;
      const to=d>step?mix(a,p,step/d):p;
      if(!freeStep(a,to)){m.velocity=0;m.stepAside=null;a.moving=false;return;}
      if (d>step) {
        a.x=to.x; a.y=to.y;
      } else {
        a.x=p.x; a.y=p.y; a.moving=false; m.stepAside=null; m.velocity=0;
        if(p.face)a.dir=p.face;
      }
    }
    function update(a,dt) {
      const m = mind(a);
      m.hunger = Math.min(1,m.hunger+dt/380);
      if (m.stepAside || (m.meeting && stateById.get(m.meeting.other)?.stepAside)) return;
      if (m.speech>0 && (m.speech -= dt)<=0) { m.speech = 0; a.bubble = ''; }
      if (m.waiting) return;
      // Don't start a connection, night walk or crop errand before both
      // feet have reached the reserved place on the pier.
      if(onGangway(a))return;
      if(a.journey && a.journey!=='walk')return;
      if(pool && (a.activity==='bath'||a.activity==='bath-wait')){bathing(a,m,dt);return;}
      if(a.seat && (seatClosed(placeById.get(a.seat.place))||wantsHome(a)))standUp(a,m);
      if(m.goal?.slot!=null && seatClosed(placeById.get(m.goal.place))){
        hold(a,'idle','看了看天色',.9);return;
      }
      // Keep the stance only for a live view. Saves contain a finite pause.
      if(observation?.open&&observation.actor===a)return;
      const angling=a.activity==='fishing';
      if(angling&&(wet()||wantsHome(a)))windUp(a,m);
      if (!angling && !a.seat && !a.journey && !a.watering && wantsHome(a) && a.state!=='chat') {
        if (a.state==='sleep' && atDoor(a)) return;
        if(!m.goal?.home && !(m.homeRetry>clock)){goHome(a);return;}
      }
      if(pier&&(onPier(a)||headingToPier(a))&&((wet()&&!angling)||onPier(a)&&dist(a,pier)>4)){
        hold(a,'idle',wet()?'等雨停一停':'看了看水面',1.25);say(a,'',0);return;
      }
      if (working(a) && (!homeTime(a)||a.watering) && a.state!=='chat' && workField(a,m,dt))return;
      if (!a.moving) {
        const before = m.wait;
        m.wait -= dt;
        if(a.activity==='fishing')fishingStep(a,m,before);
        if(a.reaction)syncReaction(a,a.reaction.kind,m.wait);
        if (a.state==='chat' && m.meeting?.reply) {
          const {duration,item,reply}=m.meeting;
          const delay=item ? duration*.64 : .95;
          const elapsed=duration-m.wait-delay;
          if (elapsed>=0) {
            // A long tick may cross the cue. Keep the same end time at any FPS.
            const remaining=Math.min(m.wait,3.2-elapsed);
            if (remaining>0) say(a,reply,remaining);
            delete m.meeting.reply;
          }
        }
        if (m.opening === 1 && (before>3.35 && m.wait<=3.35 || before>1.5 && m.wait<=1.5)) a.dir *= -1;
        if (m.wait<=0) decide(a);
        return;
      }
      passBy(a,m);
      const [next,after]=m.route, remaining=dist(a,next);
      let limit=walkingLimit(a,next,remaining,a.speed);
      if(a===lang)m.velocity=Math.min(m.velocity,limit);
      // Slow down before a tight corner and ease into the final footfall.
      if (!after) limit=Math.min(limit,Math.sqrt(2*a.speed*3.5*remaining)+2);
      else if (remaining>0 && remaining<a.speed*.32) {
        const dot=(next.x-a.x)*(after.x-next.x)+(next.y-a.y)*(after.y-next.y);
        if (dot<.7*remaining*dist(next,after)) limit*=.56;
      }
      const change=dt*a.speed*3.5;
      m.velocity=clamp(limit,m.velocity-change,m.velocity+change);
      let step = dt * m.velocity;
      while (m.route.length) {
        const p = m.route[0], d = dist(a,p);
        if (Math.abs(p.x-a.x)>Math.max(.8,d*.17)) a.dir = p.x>a.x ? 1 : -1;
        const to=d>step?mix(a,p,step/d):p;
        if (!freeStep(a,to)) {
          if(!blockedAt.has(a)) blockedAt.set(a,clock);
          m.velocity=0;return;
        }
        if (d>0 && step>0) blockedAt.delete(a);
        if (d > step) { a.x=to.x; a.y=to.y; return; }
        a.x = p.x; a.y = p.y; step -= d; m.route.shift();
      }
      arrive(a);
    }

    function makeRoom(a,b) {
      // When paths cross vertically, take a small step apart before chatting,
      // keeping both faces visible. Never move through the edge of a building.
      const [left,right] = a.x<b.x ? [a,b] : [b,a];
      for (const space of [94,78,64]) {
        const gap = space - (right.x-left.x);
        if (gap <= 0) return;
        for (const ratio of [0.5,0,1]) {
          const l = nav.nearest(left.x-gap*ratio,left.y);
          const r = nav.nearest(right.x+gap*(1-ratio),right.y);
          if (!vacant(left,l,clearance,right) || !vacant(right,r,clearance,left) || reserved(l) || reserved(r) || r.x-l.x < space-0.5 || !nav.clear(left,l) || !nav.clear(right,r)) continue;
          for (const [actor,p] of [[left,l],[right,r]]) {
            if (dist(actor,p)>0.5) { mind(actor).stepAside = p; actor.moving = true; }
          }
          return;
        }
      }
    }
    function strengthen(a,b,score) {
      // Keep the friendship graph symmetric and allow the most frequently
      // visited friends to change over weeks of uninterrupted play.
      for (const c of actors) {
        if (c===a || c===b) continue;
        const other = mind(a).bonds[c.id];
        if (other>22) mind(a).bonds[c.id] = mind(c).bonds[a.id] = other-1;
      }
      mind(a).bonds[b.id] = score;
    }
    function onTheTrail(midpoint) {
      if (midpoint.x>oldEast) return ['听，哗啦啦……','浪又来了','竖起耳朵','望向海面','一起听了一会儿海浪'];
      const food=closest(midpoint,'food'), flowers=closest(midpoint,'flower');
      const nearFood=food && dist(food,midpoint)<230;
      const nearFlowers=flowers && dist(flowers,midpoint)<230;
      if (nearFood && (!nearFlowers || dist(food,midpoint)<dist(flowers,midpoint))) {
        const scent = food.name.includes('面包') ? '面包' : food.name.includes('苹果') ? '苹果' :
          food.name.includes('草莓') ? '草莓' : food.name.includes('饼干') ? '饼干' : '点心';
        return ['好香啊……','是'+scent+'的味道','分享新发现','认真闻一闻','闻到了'+scent+'的香气'];
      }
      if (nearFlowers) return ['什么味道呀？','是花香','分享新发现','认真闻一闻','闻到了风里的花香'];
      if (dark()) return ['困了吗？','有一点……','蹭蹭伙伴','靠近伙伴','靠在一起打了个哈欠'];
      return ['走累啦？','歇一小会儿','招呼玩伴','轻轻点头','停下来歇了一会儿'];
    }
    function smallTalk() {
      const [line,reply,story] = wet() ? ['路滑，慢点走','你也当心呀','提醒彼此小心脚下的水洼'] :
        weather.kind==='snow' ? ['下雪了','落我手上了','伸手接了几片雪花'] :
        weather.kind==='fog' ? ['雾好大呀','一起走吧','约好在雾里结伴走'] :
        dark() ? ['还没睡呀？','再逛一会儿','在灯下聊了几句'] :
        weather.season==='winter' ? ['手冷吗？','揣兜里就暖了','边走边聊起了雪地里的小脚印'] :
        weather.season==='autumn' ? ['这片叶子真好看','夹进书里吧','捡了片落叶，打算拿来当书签'] :
        weather.season==='summer' ? ['树荫下凉快','去那儿歇会儿？','聊起了镇上最凉快的树荫'] :
        ['一起走走？','正想叫你呢','在路口聊起了各自的去处'];
      return [line,reply,'驻足寒暄','聊上几句',story];
    }
    function exchange(first,second,line,reply) {
      say(first,line,3.1);
      say(second,'',0);
      // Carry the answer with the encounter so saves and interruptions
      // follow the same timeline as the gestures and the passing gift.
      mind(first).meeting.partnerChars=reply.length;
      mind(second).meeting.partnerChars=line.length;
      mind(second).meeting.reply=reply;
    }
    function meet(a,b,requested=false) {
      if (human(b) && !human(a)) [a,b] = [b,a];
      const ma = mind(a), mb = mind(b);
      const type = !human(a) ? 'animals' : human(b) ? 'humans' : 'mixed';
      const midpoint = {x:(a.x+b.x)/2,y:(a.y+b.y)/2};
      const [lineA,lineB,poseA,poseB,story] = local?.chat(a,b,weather,random) || pick(encounters[type]) ||
        (type==='animals' ? onTheTrail(midpoint) : smallTalk());
      const fondness = ma.bonds[b.id] || 0;
      const present = ma.keepsake || mb.keepsake;
      const remember = requested || !!present || random() < 0.41 + fondness*0.002;
      const score = Math.min(100,fondness + (remember ? 16 : 3));
      strengthen(a,b,score); strengthen(b,a,score);
      ma.met[b.id] = mb.met[a.id] = clock + range(90,210)*1000;
      const duration = range(4.2,6.3);
      hold(a,'chat',poseA,duration); hold(b,'chat',poseB,duration);
      ma.waiting=mb.waiting=false;
      ma.meeting = {other:b.id,duration,item:present?.item||''};
      mb.meeting = {other:a.id,duration,item:present?.item||''};
      ma.until = mb.until = clock+range(16,31)*1000;
      a.dir = a.x<b.x ? 1 : -1; b.dir = -a.dir;
      if (!requested) makeRoom(a,b);
      if (!present) exchange(a,b,lineA,lineB);
      const phrase = a.name+'和'+b.name+story;
      if (present) {
        const [giver,receiver] = ma.keepsake ? [a,b] : [b,a];
        const foundAt = placeById.get(present.place);
        mind(receiver).lastGift = {item:present.item,from:giver.id,place:present.place};
        mind(giver).keepsake = null;
        mind(giver).memory = '把'+present.item+'送给了'+receiver.name+'。';
        mind(receiver).memory = '收到了'+giver.name+'送的'+present.item+'。';
        like(receiver,foundAt,21);
        local?.gift(giver,receiver,present);
        exchange(giver,receiver,'这个给你','谢谢呀');
        giver.action = '送出小礼物'; receiver.action = '收下心意';
        record(giver.name+mind(giver).memory+(foundAt ? '从此，'+receiver.name+'也喜欢去'+foundAt.name+'。' : ''),giver,receiver);
      } else if (remember) {
        // A place one resident already loves is more likely to become a shared
        // destination. Two approach points keep the pair side by side.
        const p = weighted(a===lang || b===lang ? beach : places,p => (prefer(a,p)+prefer(b,p)) / (1+(dist(p,midpoint)/300)**2));
        if (p) {
          ma.plan = {id:p.id,side:a.x<b.x ? -1 : 1};
          mb.plan = {id:p.id,side:-ma.plan.side};
          like(a,p,12); like(b,p,12);
          ma.memory = '和'+b.name+'约好一起去'+p.name+'。';
          mb.memory = '和'+a.name+'约好一起去'+p.name+'。';
          record(phrase+'，决定一起去'+p.name+'。',a,b);
        } else {
          ma.memory = '曾和'+b.name+story+'。'; mb.memory = '曾和'+a.name+story+'。';
          record(phrase+'。',a,b);
        }
      } else if (fondness<3 || random()<0.22) record(phrase+'。',a,b);
      effect(remember ? 'heart' : 'note',midpoint);
    }
    function social() {
      const available = a => !a.seat && mind(a).goal?.slot==null && !onPier(a) && !headingToPier(a) && a.activity!=='bath' && a.activity!=='bath-wait' && !a.journey && !working(a) && !wantsHome(a) && a.state !== 'sleep' && a.state !== 'chat' && !a.target &&
        !mind(a).playerAction && !mind(a).opening && mind(a).until<=clock && !reserved(a) && !onGangway(a);
      for (let i=0; i<actors.length; i++) {
        const a = actors[i];
        if (!available(a)) continue;
        for (let j=i+1; j<actors.length; j++) {
          const b = actors[j];
          if (Math.abs(a.x-b.x)>104 || Math.abs(a.y-b.y)>78 || !available(b)) continue;
          const ma = mind(a), mb = mind(b);
          if (ma.met[b.id]>clock || dist(a,b)>104 || !nav.clear(a,b)) continue;
          const outgoing = a => a.trait === '慢热' ? -0.13 : a.trait === '亲人' ? 0.09 : 0;
          const trust = human(a) ? mb.trust : human(b) ? ma.trust : 0;
          const p = 0.48 + outgoing(a)+outgoing(b)+(ma.bonds[b.id] || 0)/400 + trust/500;
          if (random() < p || ma.goal?.friend===b.id || mb.goal?.friend===a.id) {
            meet(a,b);
            break;
          }
        }
      }
    }
    function updateSport() {
      const m=mind(lang),ball=lang.ball;
      if(lang.moving && (wet() || dark())){
        lang.speed=Math.min(lang.speed,27);
        m.velocity=Math.min(m.velocity,lang.speed);
      }
      if(!ball)return;
      const b=byId.get(ball.friend);
      if(wet() || dark() || !laneFree(lang,ball,b) ||
         (ball.friend && (!b || b.state!=='play' || dist(b,ball)>1))){
        hold(lang,'idle','收好皮球',1.2);
        if(b?.state==='play')hold(b,'idle','甩甩爪子',1.2);
      }else ball.time=ball.duration-m.wait;
    }
    // An early arriver is waiting outside update()'s normal idle timer.
    // Release both partners before a home or field route takes its place.
    function releaseBusyPairs(ms){
      for(const a of actors){
        if(!human(a) || (invited(a.id)===null && !mind(a).meeting))continue;
        if(unavailable(a,ms))leave(a);
      }
    }
    function step(dt) {
      releaseBusyPairs(clock);
      // Settle both seats before either countdown advances, independent of actor order.
      for (const a of actors) {
        const m=mind(a);
        if (m.stepAside) stepAside(a,m,dt);
      }
      for (const a of actors) update(a,dt);
      for (const a of actors) if (mind(a).waiting) {
        const b=byId.get(invited(a.id));
        if (!b || invited(b.id)!==a.id) leave(a);
        else if (mind(b).waiting) meet(a,b,true);
      }
      if ((nextSocial -= dt) <= 0) { nextSocial = range(0.66,1.07); social(); }
      if(lang)updateSport();
    }
    // Resume compactly even after a long absence. Absolute cooldowns expire on
    // wall time. Replay at most 3 minutes and retain at most four new entries.
    function elapsed(seconds,end,quiet) {
      const budget = Math.min(180,seconds);
      if (seconds>budget) {
        for (const a of actors) {
          const m = mind(a);
          m.hunger = Math.min(1,m.hunger+(seconds-budget)/380);
          if (a.state === 'sleep') m.wait = 0;
        }
      }
      offline = quiet;
      let remaining = budget;
      while (remaining>1e-8) {
        const part = Math.min(remaining,0.4);
        remaining -= part;
        clock = end-remaining*1000;
        step(part);
      }
      clock = last = end;
      if (pendingNotes.length) {
        journal.unshift(...pendingNotes);
        journal.length = Math.min(journal.length,80);
        pendingNotes = [];
      }
      offline = false;
    }
    function tick(dt,nowMs = Date.now(),conditions) {
      const end = finite(+nowMs,clock);
      if (conditions) weather = conditions;
      reconcileWater();
      releaseBusyPairs(end);
      // In older saves a person could still be walking to a dropped snack.
      if(firstTick && prior)for(const a of actors){
        if(!human(a)||mind(a).goal?.command!=='snack')continue;
        if(unavailable(a,end))hold(a,'idle','看看四周',0);
        else finishCommand(a,'snack');
      }
      // Reconcile before the first rendered frame too. A time jump does
      // not have to wait out a previous night's 130-second rest timer.
      const wakeAnimals=!animalNight(end);
      for(const a of actors){
        if(!human(a)||a.journey)continue;
        const m=mind(a),due=wantsHome(a,end);
        // Rebuild a stale night walk from the saved feet, including a save
        // at a former host's door. Never jump to the destination on load.
        if((a.state==='sleep' && !atDoor(a)) || (m.goal?.home && away(a))){
          if(due)goHome(a);
          else leave(a);
        }else if(!due && m.goal?.home)hold(a,'idle','看了看天色',1.2);
        else if(firstTick && due && a.state==='sleep')sleepAtHome(a);
      }
      for (const a of actors) {
        if (a.state!=='sleep') continue;
        const m=mind(a);
        if (human(a) ? !homeTime(a,end) : wakeAnimals && !m.dayNap) {
          hold(a,'idle',human(a)?'理了理衣领':'伸个懒腰',range(1.2,3.2));
          m.playerAction=false;
          say(a,'',0);
        }
      }
      const wall = (end-last)/1000;
      const resume = firstTick && !!prior || wall>1.5;
      const seconds = Math.max(0,resume ? Math.max(wall,finite(dt,0)) : finite(dt,wall));
      firstTick = false;
      elapsed(seconds,end,resume && seconds>1.5);
      if(lang && seconds<=1e-8)updateSport();
    }
    function act(kind,x,y,id) {
      const a = byId.get(id);
      if (!a) return '先选一位主角吧';
      if (!['pet','snack','ball','call'].includes(kind)) return '暂时还不会这个动作';
      if (firstTick && last<clock) tick(0,clock,weather);
      const busy=actionBlocked(a);
      if(busy)return busy;
      const m = mind(a);
      if (kind==='snack' && human(a)) {
        if(a.reaction?.kind==='snack')return a.name+'正吃着呢';
        finishCommand(a,kind);
      } else if (kind === 'pet') {
        m.trust = clamp(m.trust+18,0,100);
        if(human(a)){
          const greeting=hourAt(clock)<11?'早呀':hourAt(clock)<18?'你好呀':'晚上好';
          respond(a,kind,'朝你挥挥手',m.trust>45?'又见面了':greeting);
          m.memory='停下来，笑着朝你挥了挥手。';
        }else{
          hold(a,'idle','舒服地眯起眼',4.8);
          say(a,m.trust>45 ? '再摸摸嘛' : '好舒服……');
          m.memory = '记得你轻轻摸过头，更愿意主动靠近人了。';
        }
        m.until = clock+m.wait*1000+100;
        effect('heart',a);
        record(a.name+m.memory,a);
      } else {
        const p = {x:finite(x,a.x+a.dir*(kind === 'ball' ? 175 : 88)),y:finite(y,a.y+22)};
        const label = human(a)?{ball:'去接皮球',call:'朝你走来'}[kind]:
          {snack:'奔向点心',ball:'追着小球跑',call:'循着呼唤走来'}[kind];
        if (!go(a,p,{command:kind},label,human(a)?m.pace:kind === 'ball' ? 46 : Math.max(36,m.pace))) return '那里没有能走过去的路';
        say(a,kind === 'snack' ? '闻到了' : kind === 'ball' ? '我来接！' : '来啦',2.7);
        effect(kind === 'snack' ? 'food' : kind === 'ball' ? 'ball' : 'spark',a.target);
      }
      if (m.partner!==null || m.meeting) leave(a,true);
      m.opening = 0; m.plan = null; m.playerAction = true;
      if(human(a))return a.name+({pet:'也向你挥了挥手',snack:'接过了点心',ball:'去接球了',call:'正在赶来'}[kind]);
      return a.name+({pet:'安心地眯起了眼',snack:'闻到了点心的香味',ball:'跑去追小球了',call:'正在赶来'}[kind]);
    }
    function inspect(id) {
      const a = byId.get(id);
      if (!a) return {memory:'',friends:[],favorite:''};
      const m = mind(a);
      const friends = Object.entries(m.bonds).filter(([,score])=>score>0).map(([id,score])=>({id,score}))
        .sort((a,b) => b.score-a.score);
      let favorite = '', best = 0;
      for (const p of places) {
        if (m.likes[p.id]>best) { best = m.likes[p.id]; favorite = p.name; }
      }
      return {memory:m.memory || '今天的散步刚刚开始。',friends,favorite,lastGift:m.lastGift};
    }
    function serialize() {
      const residents = actors.map(a => {
        const {route,...brain} = mind(a);
        if(a===lang)brain.ball=a.ball;
        const {id,x,y,speed,dir,state,action,bubble} = a;
        return {id,x,y,speed,dir,state,action,bubble,brain,waitingAtStop:a.journey==='wait'||undefined,activity:a.activity,seat:a.seat,reaction:a.reaction?.kind,harvest:a.harvest||undefined,watering:a.watering};
      });
      return copy({v:1,at:last,seed:seed>>>0,nextSocial,residents,journal,orders,nextRound,harvestBy:worker&&working(worker)?worker.id:undefined});
    }
    function addFlower(p, restored=false) {
      if (placeById.has(p.id)) return;
      placeById.set(p.id,p); places.push(p);
      if (restored) return;
      for(const a of actors) if(dist(a,p)<340) like(a,p,25);
    }
    function approach(id,placeId,side=0) {
      const a=byId.get(id),p=placeById.get(placeId);
      if(!a||!p)return false;
      if(p===telescope){
        const action=scopeAction(a);
        if(action.blocked)return false;
        if(action.cancel){endScope();return true;}
      }
      const seat=seatAction(a,p);
      if(seat?.exit){standUp(a,mind(a));return true;}
      if(seat?.cancel){hold(a,'idle','停下脚步',1.5);say(a,'',0);return true;}
      if(seat?.blocked)return false;
      if(p===pier&&(onPier(a)||headingToPier(a))){
        windUp(a,mind(a));return true;
      }
      if(p===pool){
        if(a.activity==='bath'){finishBath(a);return true;}
        if(a.activity==='bath-wait'||mind(a).goal?.place===p.id)return true;
      }
      if(unavailable(a)||!visit(a,p,seat?Math.sign(side):0,true))return false;
      const m=mind(a);
      if (m.partner!==null || m.meeting) leave(a,true);
      m.opening=0;m.plan=null;m.playerAction=true;like(a,p,8);
      say(a,p===pier||p===telescope||seat?'':p===pool?'去泡一会儿':'去看看',2);effect('spark',p);return true;
    }
    function meeting(a) {
      if (a.state !== 'chat') return null;
      const m = mind(a), e = m.meeting;
      if (!e) return null;
      const b = byId.get(e.other);
      if (!b || b.state !== 'chat' || mind(b).meeting?.other !== a.id) return null;
      return {partner:b,item:e.item,partnerChars:e.partnerChars,phase:clamp(1-m.wait/e.duration,0,1)};
    }
    // A passenger walks to the platform with the same navigator as a
    // regular stroll. Transfer the actual actor and their mind together,
    // only after a free landing point has been found at the other end.
    function platformSpace(stop,free,count) {
      const origin=nav.nearest(stop.x,stop.y);
      // A ground-space gap in depth is much smaller on screen than a gap
      // along the platform. Keep the companions side by side if possible.
      const side=stop.x<1800?1:-1;
      const berth=count===1?[0,88*side,-88*side]:[-44,44,0];
      const spaces=stop.berthY?[...berth,131*side,-131*side,214*side,-214*side]:[0,94*side,-94*side,178*side,-178*side];
      for(const dx of spaces){
        const p={x:origin.x+dx,y:origin.y};
        if(nav.inside(p.x,p.y)&&free(p)&&nav.clear(origin,p))return p;
      }
      return nearbySpot(origin,origin,free,210);
    }
    function travel(id,stop,mode='walk',confirmed=false,count=1){
      const a=byId.get(id);
      if(!a || (!confirmed && !a.journey && unavailable(a)))return false;
      if(a===worker && !['farmer','gardener'].some(k=>k!==id && byId.has(k)&&!byId.get(k).journey))return false;
      const m=mind(a);
      if(mode==='walk'){
        const free=p=>vacant(a,p) && actors.every(b=>b===a || b.journey==='ride' || gapSq(p,b)>=clearance**2);
        const dest=platformSpace(stop,free,count);
        const path=dest && nav.path(a,dest);
        if(!path)return false;
        leave(a);
        depart(a,dest,path,{departure:stop.point},'前往'+stop.name);
      }else{
        leave(a);
        hold(a,'idle',mode==='ride'?'在旅途中':'在'+stop.name+'等候',3600);
      }
      a.journey=mode;
      m.opening=0;m.playerAction=true;m.plan=null;m.waiting=false;
      refreshStaff();
      return true;
    }
    function cancelTravel(id){
      const a=byId.get(id);
      if(!a?.journey)return;
      delete a.journey;
      leave(a);
      refreshStaff();
    }
    // A return party walks aside as the incoming boat approaches. Use
    // ordinary foot collision checks, including for an interrupted arrival.
    function clearGangway(stop){
      for(const a of actors){
        if(a.journey!=='wait'||Math.abs(a.x-stop.x)>88||Math.abs(a.y-stop.y)>60)continue;
        const m=mind(a);
        if(m.stepAside)continue;
        const right=a.x>stop.x;
        for(const i of right?[1,0]:[0,1]){
          const p={x:stop.x+stop.queue[i],y:stop.y-17,face:i?-1:1};
          if(!nav.inside(p.x,p.y)||!nav.clear(a,p)||!vacant(a,p)||!freeStep(a,p))continue;
          m.stepAside=p;
          a.moving=true;
          break;
        }
      }
    }
    function landings(stop,count){
      const seats=[];
      const free=p=>actors.every(a=>a.journey==='ride' || gapSq(a,p)>clearance**2 && gapSq(mind(a).goal||a,p)>clearance**2) &&
        seats.every(s=>gapSq(s,p)>clearance**2);
      // Leave space behind the arrivals for the next party to approach.
      if(stop.queue&&actors.some(a=>a.journey==='wait'&&gapSq(a,stop)<180**2)){
        const exit=(count===1?[0]:[-40,40]).map(dx=>({x:stop.x+stop.exitX+dx,y:stop.y+48}));
        if(exit.every(p=>nav.inside(p.x,p.y)&&nav.clear(stop,p)&&free(p)))return exit;
      }
      for(let i=0;i<count;i++){
        const q=platformSpace(stop,free,count);
        if(!q)return null;
        seats.push(q);
      }
      return seats;
    }
    function resumeTravel(id,stop,stage){
      const a=byId.get(id);
      if(!a)return false;
      // A shared ticket is still walking while the first passenger is
      // already waiting. Keep that passenger on their chosen mark on load.
      if(stage==='walk' && previous.get(id)?.waitingAtStop)stage='wait';
      if(stage==='walk' && mind(a).goal?.departure){
        a.journey=stage;
        refreshStaff();return true;
      }
      return travel(id,stop,stage,true);
    }
    function reconsiderWeather(){
      for(const a of actors)if(!a.journey && !a.moving && !a.seat && a.activity && a.activity!=='fishing' && a.activity!=='observing' && a.activity!=='bath' && a.activity!=='bath-wait' && a.state!=='chat'){
        hold(a,'idle','看了看天色',.7);
        say(a,'',0);
      }
    }
    function embark(id){
      const a=byId.get(id);
      if(!a?.journey)return;
      leave(a);
      const m=mind(a);
      actors.splice(actors.indexOf(a),1);
      byId.delete(id);stateById.delete(id);
      delete a.journey;
      refreshStaff();
      return {a,m};
    }
    function receive({a,m},position,entry){
      a.x=position.x;a.y=position.y;
      m.spot=null;m.lastPlace=null;m.nextKick=clock+12000;m.plan=null;m.meeting=null;
      actors.push(a);byId.set(a.id,a);stateById.set(a.id,m);
      hold(a,'idle',entry,3.5);
      m.until=clock+6000;m.playerAction=false;
      refreshStaff();
    }
    // Updated at discrete tide contours, with the dry side rounded inwards.
    // Replan a walk before any submerged corner can be used. On a large
    // clock jump settle feet on the nearest exposed sand, never offshore.
    function changeGround(next){
      nav=walkingMap(next,bounds);
      for(const a of actors){
        const m=mind(a);
        if(!nav.inside(a.x,a.y)){
          const dry=nav.nearest(a.x,a.y);
          const fits=p=>actors.every(b=>a===b || gapSq(p,b)>=clearance**2);
          const safe=fits(dry)?dry:nearbySpot(a,dry,fits,210)||dry;
          Object.assign(a,safe);
          if(m.meeting || m.partner!=null)leave(a);
        }
        if(m.stepAside && (!nav.inside(m.stepAside.x,m.stepAside.y)||!nav.clear(a,m.stepAside))){
          m.stepAside=null;a.moving=false;m.velocity=0;
        }
        if(!m.goal)continue;
        const g=m.goal;
        Object.assign(g,nav.nearest(g.x,g.y));
        const route=nav.path(a,g);
        if(!route){leave(a);continue;}
        m.route=route;
        if(a.target)Object.assign(a.target,{x:g.x,y:g.y});
      }
    }
    for(const [a,place] of movedVisits){
      if(!visit(a,place,0,mind(a).playerAction))leave(a);
    }
    return {actors,tick,act,actionBlocked,unavailable,wantsHome,seatAction,pierAction,fishing,journal,travel,cancelTravel,resumeTravel,clearGangway,landings,embark,receive,changeGround,reconsiderWeather,
      get observation(){return observation;},scopeAction,enterScope,endScope,
      activityAge:a=>a.activity&&Number.isFinite(mind(a).dwell)?Math.max(0,mind(a).dwell-mind(a).wait):undefined,
      remaining:a=>mind(a).wait,ground:()=>nav,inspect,serialize,addFlower,approach,meeting,invite,invited,requestHarvest,requestWater,dryBed,harvestPending,harvester,fieldStatus,fieldWorker:()=>worker};
  }
  window.TownLife = {create};
})();
