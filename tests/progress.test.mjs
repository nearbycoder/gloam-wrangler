import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fresh, ride, circle} from './sim.mjs';
import {drive,campaign} from './rider.mjs';

function checkState(g) {
  const p=g.p,r=p.ranch;
  assert.ok(g.numbers.every(Number.isFinite));
  assert.ok(p.length<=p.spool+.001&&p.length>=0);
  assert.ok(p.knots>=1&&p.knots<=320);
  assert.ok(p.hearts<=p.capacity);
  assert.equal(p.following,p.herd.slice(0,p.count).filter(a=>a.state===1||a.state>2).length);
  assert.equal(p.delivered,p.kinds.reduce((a,b)=>a+b));
  assert.equal(r.members,r.catches.reduce((a,b)=>a+b));
  assert.equal(r.light,r.lamps.filter(l=>l.lit).length);
  assert.equal(p.album.total,p.album.kept.reduce((a,b)=>a+b));
  assert.equal(p.album.tier,p.album.total===14?5:Math.floor(p.album.total/3));
}

test('an optional keepsake survives retry and cannot pay twice',()=>{
  const g=fresh(),p=g.p;
  g.order(0);
  circle(g,p.keepsake.x,p.keepsake.y,88);
  assert.equal(p.album.total,1);
  assert.equal(p.ranch.bank,4);
  assert.equal(p.found,1);
  assert.ok(g.order(1));
  assert.equal(p.found,0);
  circle(g,p.keepsake.x,p.keepsake.y,88);
  assert.equal(p.album.total,1);
  assert.equal(p.ranch.bank,4);
  const next=fresh();assert.ok(next.restore(g.snapshot()));
  assert.equal(next.p.album.kept[0],1);
  assert.equal(next.p.ranch.bank,4);
});

test('an actual fence shelters a rider beyond a post’s circular pool',()=>{
  const g=fresh(),p=g.p;
  g.order(0);
  circle(g,466,400,177);
  assert.equal(p.ranch.light,1);
  const old=JSON.stringify(p.ranch.lamps[0].fence);
  ride(g,320,400);
  assert.ok(477-p.player.pos.x>g.reach(0));
  assert.ok(p.player.pos.x-p.home.x>105);
  assert.equal(p.shelter,1);
  ride(g,147,400);g.order(0);
  assert.equal(JSON.stringify(p.ranch.lamps[0].fence),old);
});

test('turning off Easy trail immediately retracts surplus rope from the oldest end',()=>{
  const g=fresh(),p=g.p;
  g.order(3,1);g.order(0);
  for(const [x,y] of [[289,111],[1148,111],[1148,668]])ride(g,x,y);
  for(let n=0;n<30;n++)g.tick();
  const old=p.rope.slice(0,p.knots).map(q=>[q.x,q.y]);
  const previous=p.length;
  assert.ok(g.order(3,0));
  assert.ok(previous>p.spool);
  assert.ok(p.length>p.spool-10&&p.length<=p.spool);
  assert.ok(p.knots>1&&p.knots<old.length);
  assert.deepEqual(p.rope.slice(0,p.knots).map(q=>[q.x,q.y]),old.slice(-p.knots));
  assert.equal(p.corners,0);
  assert.equal(p.following,0);
  checkState(g);
});

test('assistance preserves wounds and cannot heal the normal lamp by toggling',()=>{
  const g=fresh(),p=g.p;
  g.order(0);
  // Skip the post in order to encounter the first unsheltered rift.
  circle(g,423,360,58);
  circle(g,739,304,110);
  ride(g,150,400);
  assert.equal(p.status,2);
  assert.equal(p.ranch.light,0);
  g.order(0);
  const cap=p.capacity;
  const risk=p.faults[0].pos;
  ride(g,risk.x,risk.y);
  for(let i=0;i<480&&p.hearts===cap;i++){
    const dx=risk.x-p.player.pos.x,dy=risk.y-p.player.pos.y;
    g.tick(dx/50,dy/50);
  }
  assert.equal(p.hearts,cap-1);
  for(let i=0;i<6;i++) {g.order(3,1);g.order(3,0);}
  assert.equal(p.capacity,cap);assert.equal(p.hearts,cap-1);
});

test('a meadow harvests unattended, while a relay passes a collared shadow',()=>{
  for(const trade of [1,2]){
    const g=fresh(),p=g.p;
    g.order(0);circle(g,466,400,172);ride(g,149,400);
    assert.equal(p.status,2);
    assert.ok(g.order(7,trade));assert.ok(g.order(8,0));
    assert.ok(g.order(4,0));
    if(trade===1) {
      g.tick(0,0,2);
      for(let n=0;n<690;n++)g.tick();
      assert.ok(p.passive>=1);
    } else {
      circle(g,466,400,164);
      ride(g,470,403);
      for(let n=0;n<50;n++)g.tick();
      assert.ok(p.following<=1);
    }
    assert.ok(p.pastured>=1);
    assert.equal(p.pastured,p.delivered);
    checkState(g);
  }
});

test('journal replays still pay without skipping an unseen roundup',()=>{
  const {game:g}=campaign(false,11),r=g.p.ranch;
  assert.equal(g.quote(5),11);
  const bank=r.bank;
  assert.ok(g.order(4,10));
  assert.ok(drive(g));
  assert.ok(r.bank>bank);
  assert.equal(r.records[10].rides,2);
  assert.equal(r.roundups,2);
  const resumed=fresh();
  assert.ok(resumed.restore(g.snapshot()));
  for(let i=11;i<14;i++){
    assert.equal(resumed.quote(5),i);
    assert.ok(resumed.order(0));
    assert.equal(resumed.p.stage,i);
    assert.ok(drive(resumed));
  }
  assert.ok(resumed.p.ranch.records.every(row=>row.rides>0));
});

test('long roundup rotation, roster jobs, full training and replay stay consistent',()=>{
  const {game:g}=campaign(false);
  const p=g.p,r=p.ranch;
  let trained=0;
  for(let loop=0;loop<36;loop++){
    for(let seat=0;seat<7;seat++){
      assert.ok(g.order(7,seat*3+(seat+loop)%3));
      if(g.order(8,seat))trained++;
    }
    for(let i=0;i<5;i++)g.order(2,i);
    const before=r.roundups;
    assert.equal(g.quote(5),10+before%4);
    let ok=false,frames=0;
    for(let k=0;k<6&&!ok;k++){
      g.order(k?1:0);
      assert.ok(p.weather>0);
      ok=drive(g,()=>{if(++frames%75===0)checkState(g);},k);
    }
    assert.ok(ok,'roundup '+before);
    assert.equal(r.roundups,before+1);
    assert.ok(fresh().restore(g.snapshot()));
    checkState(g);
  }
  assert.equal(trained,28);
  assert.ok(r.veteran.every(rank=>rank===4)&&r.lamps.every(l=>l.rank===4));
  assert.ok(r.kit.every(k=>k===2));
  assert.ok(r.grazed>0&&r.carried>0);
  assert.equal(r.roundups,40);
  const bank=r.bank;
  for(let i=0;i<7;i++)assert.equal(g.order(8,i),false);
  assert.equal(r.bank,bank);
  assert.ok(g.order(4,0));
  assert.ok(drive(g));
  assert.equal(r.roundups,40);
  checkState(g);
});

test('every lost article is reachable on ordinary journal replays',()=>{
  const {game:g}=campaign(false);
  const p=g.p;
  g.order(3,1);
  for(let i=0;i<14;i++){
    assert.ok(g.order(4,i));
    const {x,y}=p.keepsake;
    for(let k=0;k<6&&!p.album.kept[i];k++){
      g.tick(0,0,4);
      circle(g,x,y,95,Math.PI*k/3);
      if(p.status!==1)g.order(4,i);
    }
    assert.equal(p.album.kept[i],1);
    if(p.status===1)g.order(6);
  }
  assert.equal(p.album.total,14);
  assert.equal(p.album.tier,5);
  const resumed=fresh();
  assert.ok(resumed.restore(g.snapshot()));
  assert.equal(resumed.p.album.total,14);
  checkState(resumed);
});
