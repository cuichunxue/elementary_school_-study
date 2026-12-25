// 3Dモデルと世界。すべて E の形を組み合わせて描く。前は +z
const X = (() => {
  const { box, rb, sph, dome, cyl, hex, cone, gem, tor, push, pop, tr, rx, ry, rz, sc } = E;
  const S = Math.sin, C = Math.cos, PI = Math.PI, GL = { g: .8 }, MT = { g: 1 }, NO = { o: 0 }, EM = { e: .85 }, EN = { e: .9, o: 0 };
  const SKIN = 0xffd9b8, INK = 0x1c1838, GOLD = 0xffc928;
  let seed = 1; const rnd = () => (seed = (seed*16807)%2147483647)/2147483647;

  const RAR = { N: { n: 'ノーマル', c: '#5b6b8c', w: 50 }, R: { n: 'レア', c: '#1677e0', w: 30 }, SR: { n: 'スーパーレア', c: '#c02bd0', w: 15 }, SSR: { n: 'でんせつ', c: '#e07a00', w: 5 } };
  const ITEMS = [
    ['w0','weapon','木のけん','N'],['w1','weapon','てつのけん','N'],['w2','weapon','こおりのつえ','R'],['w3','weapon','ほのおのけん','R'],['w4','weapon','かみなりハンマー','SR'],['w5','weapon','王のたいけん','SSR'],
    ['p0','pet','ぷるぷるスライム','N'],['p1','pet','ひよこ先生','N'],['p2','pet','くろねこ','R'],['p3','pet','ミニロボ','R'],['p4','pet','ちびドラゴン','SR'],['p5','pet','星のようせい','SSR'],
    ['v0','car','赤いカート','N'],['v1','car','青いレーサー','N'],['v2','car','とらじまカー','R'],['v3','car','ロケットカー','SR'],['v4','car','黄金のUFO','SSR'],
    ['c0','suit','たびびとの服','N'],['c1','suit','赤いにんじゃ服','R'],['c2','suit','森のかりうど','N'],['c3','suit','宇宙スーツ','SR'],['c4','suit','王のしょうぞく','SSR']
  ].map(([id, k, n, r]) => ({ id, k, n, r }));
  const STAGES = [[1,'みならい'],[4,'見習いけんし'],[9,'きし'],[16,'えいゆう'],[25,'暗算キング']];
  const stageOf = lv => STAGES.reduce((a, s, i) => lv >= s[0] ? i : a, 0);

  function weapon(id, t = 0) {
    if (id === 'w4') { cyl(0,.45,0,.1,1.1,.1,0x7a4a2a); rb(0,1.05,0,.75,.42,.42,0x8a96b8,MT); box(0,1.05,0,.2,.46,.46,0xffe14a,EM); return; }
    if (id === 'w2') { cyl(0,.4,0,.08,1.2,.08,0x3f6fc0); gem(0,1.2,0,.42,.62,.42,0x9ff0ff,{ g:1,e:.35 }); tor(0,1.02,0,.34,.34,.34,0xffffff); return; }
    const c = { w0:[0xc98a4a,0x8a5a2a,.95,.13], w1:[0xdfe8f5,0x3c62c8,1.1,.15], w3:[0xff7a2a,0x9a1f2a,1.2,.18], w5:[0xfff2a8,0xffb000,1.5,.26] }[id] || [0xdfe8f5,0x3c62c8,1.1,.15];
    cyl(0,.02,0,.09,.34,.09,0x5a3520); rb(0,.2,0,.42,.1,.14,c[1],GL); sph(0,-.17,0,.14,.14,.14,c[1]);
    box(0,.22+c[2]/2,0,c[3],c[2],.06,c[0],{ g:id==='w0'?0:1, e:id==='w3'?.4:id==='w5'?.3:0 }); push(); tr(0,.22+c[2],0); rz(PI/4); box(0,0,0,c[3]*.7,c[3]*.7,.058,c[0],{ g:1, o:.6, e:id==='w3'?.4:id==='w5'?.3:0 }); pop();
    if (id === 'w5') gem(0,.24,.08,.16,.2,.12,0xff3355,{ g:1,e:.4 });
  }
  const SUIT = { c0:[0x2f7bff,0xffffff,0x5a3520,0x2b3a78], c1:[0xe0283c,0x2a2440,0x2a2440,0x3a1420], c2:[0x3aa84a,0xffe08a,0x7a4a2a,0x6a4a2a], c3:[0xf4f7ff,0xff7a1a,0x8a96b8,0xc8d4ee], c4:[0xc01c4a,GOLD,0x5a1030,0x7a1238] };

  const HAIR = [['ちゃ',0x6a3818],['くろ',0x2a2440],['きん',0xffc23a],['もも',0xff7ab0],['そら',0x3aa8ff],['みどり',0x3ab86a]], HSTY = ['つんつん','ツインテール','ボブ'];
  // 主人公。o: t, run(0-1), atk(0-1), cheer, sit, stage, w, c, hold
  function hero(o) {
    const t = o.t||0, st = o.stage||0, u = SUIT[o.c] || SUIT.c0, run = o.run||0, ph = t*13, bob = run ? Math.abs(S(ph))*.09*run : S(t*2.6)*.02, sit = o.sit;
    push(); tr(0, bob, 0); if (run) rx(.12*run);
    if (!sit) for (const s of [-1,1]) { push(); tr(s*.17,.42,0); rx(run ? S(ph+(s>0?PI:0))*.95*run : (o.jump||0)*(s>0?-.8:.6)); cyl(0,-.15,0,.22,.34,.22,u[3]); rb(0,-.34,.05,.27,.2,.4,u[2]); pop(); }
    rb(0,.72,0,.62,.62,.44,u[0]); cyl(0,.5,0,.6,.1,.46,u[2]); rb(0,.5,.21,.15,.13,.08,GOLD,GL); rb(0,.86,.2,.22,.24,.08,u[1]);
    if (st >= 1) for (const s of [-1,1]) sph(s*.38,.96,0,.34,.27,.34, st >= 4 ? GOLD : st >= 2 ? 0xd4def2 : 0xb87a3a, MT);
    if (st >= 2 || o.c === 'c4') { push(); tr(0,.98,-.2); rx(.18+run*.5+S(t*3)*.05); rb(0,-.4,-.06,.72,.86,.06, st >= 4 ? 0xb8143c : 0x5a30c8); if (st >= 4) box(0,-.82,-.06,.74,.09,.08,0xffffff); pop(); }
    if (o.c === 'c1') { push(); tr(0,1.02,.05); ry(.3); rb(0,0,0,.55,.16,.5,0xffe14a); pop(); push(); tr(-.12,1,-.28); rx(.5+S(t*5)*.2); rb(0,-.25,0,.14,.55,.05,0xffe14a); pop(); }
    // うで
    const atk = o.atk||0, ch = o.cheer||0;
    for (const s of [-1,1]) { push(); tr(s*.39,.92,0);
      let a = run ? S(ph+(s>0?0:PI))*.9*run : S(t*2.6+s)*.06, z = s*.14;
      if (s < 0 && atk) a = atk < .35 ? -2.9*(atk/.35) : -2.9+2.5*Math.min(1,(atk-.35)/.25); else if (s < 0 && !run && !ch && !sit) a = -.55;
      if (ch) { a = -2.75+S(t*10)*.15; z = s*.62; } if (sit) { a = -1.25; z = -s*.12; } if (o.pray) { a = -1.15; z = -s*.5; }
      rx(a); rz(z); cyl(0,-.17,0,.19,.38,.19,u[0]); sph(0,-.4,0,.24,.24,.24, st >= 2 ? 0xffffff : SKIN);
      if (s < 0 && o.w && !sit && !o.pray) { push(); tr(0,-.42,.04); rx(ch ? 2.9 : 1.35); weapon(o.w, t); pop(); } pop(); }
    // 頭
    push(); tr(0,1.44,0); rx((o.nod||0)+S(t*2.6+.6)*.02); ry(o.look||0);
    sph(0,0,0,.98,.9,.9,SKIN,{e:.3});
    if (o.c === 'c3') { sph(0,.02,-.03,1.18,1.12,1.1,0xaee8ff,{ a:.28,g:1,o:0 }); tor(0,-.36,0,.86,1.2,.86,0xffffff,MT); }
    const bl = (t%3.7) < .13 ? .12 : 1;
    for (const s of [-1,1]) { sph(s*.2,-.03,.4,.15,.23*bl,.1,INK,{ o:0 }); if (bl === 1) { sph(s*.2+.03,.03,.445,.06,.075,.04,0xffffff,EN); sph(s*.2-.02,-.08,.445,.03,.035,.02,0xffffff,EN); } sph(s*.31,-.17,.35,.16,.08,.06,0xff9a8a,NO); push(); tr(s*.2,.14,.42); rz(s*(atk||run ? .3 : -.1)); box(0,0,0,.17,.035,.04,0x3a2010,NO); pop(); sph(s*.48,-.03,0,.16,.2,.14,SKIN); }
    if (ch || o.happy) sph(0,-.21,.405,.18,.13,.06,0xc02838,NO); else box(0,-.2,.42,.12,.03,.03,0x8a3020,NO);
    const H = o.c === 'c1' ? 0x2a2440 : HAIR[(X.hair||{}).c||0][1], hs = (X.hair||{}).s||0;
    if (o.c === 'c1') { sph(0,.06,-.05,1.05,.98,.96,0xe0283c); rb(0,.17,.36,.66,.16,.2,0xdfe8f5,MT); push(); tr(.1,.16,-.48); rx(.5); rz(.3+S(t*6)*.2); rb(0,-.22,0,.13,.5,.05,0xe0283c); pop(); sph(0,-.04,.12,.86,.62,.72,SKIN,NO); }
    else { dome(0,.02,-.05,1.08,.98,1.04,H); sph(0,-.02,-.2,1.02,.9,.72,H); for (let i = 0; i < 5; i++) { push(); tr(-.34+i*.17,.3,.34-Math.abs(i-2)*.05); rz((i-2)*-.28); rx(2.5); cone(0,.02,0,.23,.34,.17,H); pop(); } if (hs === 1) for (const s of [-1,1]) { push(); tr(s*.5,.2,-.2); sph(0,.03,0,.2,.2,.2,0xff3d5a); rz(s*(.35+S(t*3)*.06)); for (let i = 0; i < 4; i++) sph(s*.06,-.14-i*.17,-.03*i,.34-i*.045,.36,.34-i*.045,H); pop(); } if (hs === 2) { for (const s of [-1,1]) sph(s*.42,-.2,-.06,.3,.62,.62,H); sph(0,-.24,-.32,.86,.6,.4,H); push(); tr(.36,.34,.24); rz(-.5); for (const s of [-1,1]) sph(s*.1,0,0,.18,.14,.1,0xffd21f); pop(); } if (!hs) for (const [x,y,z,a,b] of [[0,.52,-.05,-.2,0],[-.25,.45,-.1,-.1,.5],[.25,.45,-.1,-.1,-.5],[0,.36,-.42,-1,0]]) { push(); tr(x,y,z); rz(b); rx(a); cone(0,.08,0,.28,.4,.28,H); pop(); } }
    if (st >= 4 || o.c === 'c4') { cyl(0,.5,0,.56,.16,.56,GOLD,MT); for (let i = 0; i < 6; i++) { const a = i/6*PI*2; cone(S(a)*.24,.65,C(a)*.24,.17,.26,.13,GOLD,MT); sph(S(a)*.26,.78,C(a)*.26,.08,.08,.08,i%2?0xff3355:0x36c8ff,EM); } }
    else if (st === 3) { rb(0,.24,.38,.4,.12,.12,GOLD,MT); gem(0,.28,.46,.16,.24,.1,0x36c8ff,{ e:.5,g:1 }); }
    pop(); pop();
  }

  const eyes = (y, z, d, s, mad, c = INK) => { for (const k of [-1,1]) { sph(k*d,y,z,s*1.25,s*1.5,s*.6,0xffffff,{ o:.5 }); sph(k*d*.94,y-s*.08,z+s*.24,s*.62,s*.86,s*.35,c,NO); sph(k*d*.94+s*.14,y+s*.22,z+s*.42,s*.22,s*.26,s*.1,0xffffff,EN); if (mad) { push(); tr(k*d,y+s*.85,z+s*.14); rz(k*.42); box(0,0,0,s*1.6,s*.36,s*.5,c,NO); pop(); } } };
  // モンスター。p: t, atk, k(色)
  const MON = {
    slime(p) { const q = S(p.t*4)*.07; push(); sph(0,.68-q*.5,0,1.7+q,1.36-q*2,1.6+q,p.k,{ g:1 }); push(); tr(0,1.3-q*1.5,0); rz(S(p.t*3)*.15); cone(0,.12,0,.46,.62,.46,p.k,{ g:1 }); pop(); eyes(.78-q,.72,.3,.24,p.atk); if (!p.atk) sph(0,.5-q*.6,.8,.2,.09,.06,0x5a1030,NO); else rb(0,.42-q*.6,.75,.42,.17,.12,0x5a1030,NO); if (p.atk) for (const s of [-1,1]) box(s*.12,.47-q*.6,.82,.09,.09,.05,0xffffff,NO); pop(); },
    bat(p) { push(); tr(0,1.25+S(p.t*4)*.16,0); sph(0,0,0,1.2,1.12,1.1,p.k); for (const s of [-1,1]) { cone(s*.36,.6,0,.36,.6,.22,p.k); cone(s*.36,.57,.06,.2,.4,.14,0xff9ac0,NO); push(); tr(s*.5,.1,-.1); rz(s*(.3+S(p.t*13)*.55)); for (let i = 0; i < 3; i++) { push(); tr(s*(.36+i*.36),.06-i*.05,0); rz(s*-.2); rb(0,-.12,0,.42,.72-i*.14,.09,i%2?0x4a2a80:0x5a34a0); pop(); } pop(); } eyes(.1,.45,.24,.22,1); for (const s of [-1,1]) { push(); tr(s*.13,-.26,.5); rx(PI); cone(0,0,0,.12,.22,.1,0xffffff,{ o:.5 }); pop(); } pop(); },
    shroom(p) { const w = S(p.t*3)*.06; push(); rz(w); cyl(0,.5,0,.98,.95,.98,0xfff0d4,{e:.35}); dome(0,.92,-.08,1.9,1.5,1.9,p.k,GL); for (const [a,h,r] of [[0,.55,.34],[1.3,.35,.28],[2.5,.5,.32],[3.8,.38,.3],[5,.56,.3]]) { const q = Math.sqrt(1-h*h)*.96; sph(S(a)*q,.86+h*.75,C(a)*q,r,r*.8,r,0xffffff,{ o:.5 }); } eyes(.5,.44,.2,.22,p.atk); sph(0,.27,.43,.16,.08,.06,0x8a3020,NO); for (const s of [-1,1]) rb(s*.25,.08,.1,.36,.2,.5,0x8a5a3a); pop(); },
    ghost(p) { push(); tr(0,1.05+S(p.t*2.4)*.14,0); sph(0,.2,0,1.35,1.4,1.2,p.k,{ g:.5 }); for (let i = 0; i < 6; i++) { const a = i/6*PI*2; sph(S(a)*.42,-.42+S(p.t*5+i*1.5)*.07,C(a)*.36,.5,.62,.46,p.k); } eyes(.26,.5,.25,.23,p.atk); sph(0,-.12,.55,.24,.3,.12,0x3a1450,NO); for (const s of [-1,1]) { push(); tr(s*.72,.1,.15); rz(s*(.6+S(p.t*4)*.25)); sph(0,0,0,.5,.3,.3,p.k); pop(); } push(); tr(.1,.98,0); rz(-.2); cyl(0,-.08,0,.85,.07,.85,0x5a30c8); cone(0,.3,0,.6,.85,.6,0x5a30c8); tor(0,0,0,.62,.8,.62,GOLD,GL); pop(); pop(); },
    golem(p) { const a = S(p.t*2.4); push(); rb(0,1.05,0,1.5,1.15,1,p.k); rb(0,1.88,.1,.95,.72,.8,p.k); for (const s of [-1,1]) { rb(s*.4,.26,.05,.55,.56,.66,0x6a6478); push(); tr(s*.92,1.35,0); rx(p.atk ? -2*p.atk : a*s*.2); sph(0,0,0,.62,.62,.62,0x6a6478); rb(0,-.55,.1,.6,.78,.66,p.k); pop(); box(s*.22,1.93,.51,.2,.14,.06,0xffe14a,EN); } gem(0,1.12,.52,.44,.6,.24,0x46e8ff,{ e:.7,g:1 }); dome(-.45,1.55,.05,.6,.35,.6,0x4fae4a); dome(.2,2.2,.05,.7,.26,.6,0x4fae4a); pop(); },
    dragon(p) { const b = S(p.t*1.8)*.08, k = p.k; push(); sc(1.25); rb(0,1.25+b*.4,-.2,1.7,1.7,1.5,k); sph(0,1.1+b*.4,.42,1.25,1.5,.85,0xffe2a0,NO);
      for (const s of [-1,1]) { rb(s*.68,.34,.1,.62,.7,.95,k); for (let i = -1; i < 2; i++) cone(s*.68+i*.17,.1,.62,.14,.3,.14,0xffffff,{ o:.5 }); push(); tr(s*.88,1.6,.25); rx(-.9-(p.atk||0)*1.1); cyl(0,-.3,0,.34,.66,.34,k); sph(0,-.66,0,.42,.36,.42,k); pop();
        push(); tr(s*.6,2,-.75); ry(s*-.35); rz(s*(.45+S(p.t*3)*.28)); for (let i = 0; i < 4; i++) { rb(s*(.35+i*.46),.1-i*.09,0,.52,1.15-i*.2,.09,i%2?0xff9a4a:0xffb45a); } cyl(s*.95,.62,0,.12,.12,.12,k); push(); tr(s*.95,.52,0); rz(PI/2+s*-.18); cyl(0,0,0,.15,2.1,.15,k); pop(); pop(); }
      push(); tr(0,.6,-.9); for (let i = 0; i < 6; i++) { ry(S(p.t*2+i*.5)*.16); tr(0,-.02,-.36); sph(0,0,0,.8-i*.11,.7-i*.1,.7,k); cone(0,.42-i*.04,0,.2,.32,.2,0xffe14a); } pop();
      push(); tr(0,2.25+b,.25); rx(-.1+b); cyl(0,-.18,-.1,.85,.8,.8,k); rb(0,.42,.1,1.15,.95,1.05,k); rb(0,.25,.78,.88,.46,.72,k); push(); tr(0,.02,.55); rx(.2+(p.atk||0)*.5); rb(0,-.09,.2,.78,.2,.8,k); box(0,.02,.2,.6,.05,.66,0xc02838,NO); pop(); for (let i = 0; i < 5; i++) { push(); tr(-.3+i*.15,.0,1.08); rx(PI); cone(0,0,0,.12,.2,.1,0xffffff,{ o:.4 }); pop(); } for (const s of [-1,1]) { sph(s*.2,.42,1.1,.12,.1,.1,0x5a1020,NO); push(); tr(s*.42,.9,-.2); rx(-.6); rz(-s*.35); cone(0,.3,0,.3,.9,.3,0xfff0c8); pop(); push(); tr(s*.62,.45,-.2); rz(-s*1.1); cone(0,.2,0,.3,.55,.14,k); pop(); } push(); tr(0,.6,.5); eyes(0,.06,.32,.27,1,0x7a1010); pop(); pop();
      for (let i = 0; i < 4; i++) cone(0,2.1-i*.42,-.95+(i?-.05*i:0),.24,.46,.34,0xffe14a); pop(); },
    robot(p) { const b = S(p.t*3)*.03, k = p.k, M2 = 0x5a6484; push(); sc(1.2); rb(0,1.7+b,0,1.9,1.35,1.2,k,GL); rb(0,.98+b,0,1.1,.35,.8,M2); rb(0,1.75+b,.6,1.15,.72,.12,0x18203a);
      for (let i = 0; i < 3; i++) box(-.36+i*.36,1.75+b,.68,.24,.16+Math.abs(S(p.t*5+i))*.34,.05,[0xff4a5a,0xffe14a,0x46ff9a][i],EN);
      for (const s of [-1,1]) { cyl(s*.48,.66,0,.36,.6,.36,M2); rb(s*.5,.24,.14,.72,.48,1.05,k,GL); push(); tr(s*1.16,2.1+b,0); rx(p.atk ? -1.5*p.atk : S(p.t*2+s)*.14); sph(0,0,0,.74,.74,.74,M2,MT); cyl(0,-.45,0,.3,.6,.3,M2); rb(0,-1,.05,.66,.74,.7,k,GL); for (const q of [-1,1]) rb(q*.18,-1.45,.05,.2,.3,.42,M2); pop(); push(); tr(s*.66,2.45+b,-.1); rx(-.5); cyl(0,.2,0,.24,.55,.24,0xff7a1a); pop(); }
      push(); tr(0,2.75+b,0); ry(S(p.t*1.4)*.2); rb(0,0,0,1.15,.75,.9,k,GL); rb(0,.02,.42,.92,.36,.14,0x18203a); for (const s of [-1,1]) { box(s*.22,.03,.51,.24,.16,.04,p.atk?0xff3a3a:0x46e8ff,EN); cyl(s*.64,0,0,.2,.3,.3,M2); } box(0,-.28,.46,.5,.07,.06,M2,NO); cyl(0,.52,0,.07,.4,.07,M2); sph(0,.76,0,.2,.2,.2,0xff3a3a,{ e:.4+.4*S(p.t*6) }); pop(); pop(); }
  };

  function pet(id, t, o) {
    if (id[1] === ':') return X.friend(id.slice(2), t, o);
    const y = Math.abs(S(t*5))*.12;
    if (id === 'p0') { push(); sc(.34); MON.slime({ t, k: 0x4ad8a0 }); pop(); return; }
    if (id === 'p4') { push(); tr(0,.25+S(t*3)*.08,0); sc(.24); MON.dragon({ t: t*2, k: 0xff6a8a }); pop(); return; }
    push(); tr(0, y, 0);
    if (id === 'p1') { sph(0,.32,0,.56,.56,.54,0xffdc3a); sph(0,.62,.05,.42,.4,.4,0xffdc3a); push(); tr(0,.6,.28); rx(PI/2); cone(0,0,0,.13,.16,.09,0xff8a1a); pop(); for (const s of [-1,1]) { sph(s*.11,.67,.22,.07,.09,.04,INK,NO); sph(s*.28,.34,0,.14,.3,.32,0xffc81a); tor(s*.11,.67,.24,.01,.01,.01,INK); } box(0,.86,0,.4,.04,.4,INK); cyl(0,.81,0,.26,.08,.26,INK); }
    else if (id === 'p2') { sph(0,.3,-.05,.42,.42,.6,0x2c2848); sph(0,.6,.16,.5,.44,.42,0x2c2848); for (const s of [-1,1]) { cone(s*.16,.84,.14,.18,.24,.12,0x2c2848); sph(s*.12,.62,.34,.1,.12,.05,0xffe14a,EN); sph(s*.12,.62,.37,.035,.09,.03,INK,NO); cyl(s*.12,.09,.12,.12,.18,.12,0x2c2848); } push(); tr(0,.36,-.32); rx(-.7); rz(S(t*4)*.35); cyl(0,.22,0,.09,.5,.09,0x2c2848); pop(); tor(0,.43,.12,.34,.5,.34,0xff3d5a); }
    else if (id === 'p3') { push(); sc(.27); MON.robot({ t, k: 0x46c8ff }); pop(); }
    else if (id === 'p5') { push(); tr(0,.45,0); ry(t*1.6); for (let i = 0; i < 5; i++) { push(); rz(i/5*PI*2); cone(0,.18,0,.26,.36,.18,0xffe14a,{ e:.45,g:1 }); pop(); } sph(0,0,0,.34,.34,.26,0xffe14a,{ e:.45 }); pop(); for (const s of [-1,1]) { sph(s*.08,.48,.15,.06,.09,.04,INK,NO); push(); tr(s*.25,.52,-.12); rz(-s*(.8+S(t*14)*.4)); sph(0,.2,0,.2,.46,.05,0xd8f4ff,{ a:.7,o:0 }); pop(); } }
    pop();
  }

  // 車。前は +z
  function car(id, t, o = {}) {
    const k = o.k, sp = o.sp||0; push(); tr(0, S(t*30)*.012*Math.min(1,sp), 0);
    const wh = (x,z,r) => { push(); tr(x,r/2,z); rz(PI/2); cyl(0,0,0,r,.34,r,0x26223c); cyl(0,(x>0?-1:1)*.02,0,r*.55,.4,r*.55,0xe8ecf8,MT); rx(0); pop(); };
    if (id === 'v4') { tr(0,.35+S(t*4)*.06,0); sph(0,.3,0,2.7,.7,2.7,GOLD,MT); tor(0,.3,0,2.9,2.2,2.9,0xff9a1a,GL); for (let i = 0; i < 8; i++) { const a = i/8*PI*2+t*2; sph(S(a)*1.12,.44,C(a)*1.12,.2,.2,.2,[0xff4a6a,0x46e8ff,0x7aff6a][i%3],EN); } dome(0,.5,0,1.5,1.9,1.5,0xaee8ff,{ a:.35,g:1,o:0 }); cyl(0,-.06,0,1.2,.16,1.2,0x46e8ff,EN); pop(); return; }
    const c = k || { v0:0xf0283c, v1:0x2468ff, v2:0xffb01a, v3:0xf6f8ff }[id] || 0xf0283c, l = 0x26223c;
    rb(0,.42,0,1.5,.42,2.7,c,GL); rb(0,.5,1.15,1.15,.34,.95,c,GL); box(0,.24,0,1.62,.14,2.5,l); rb(0,.76,-.72,1.25,.5,.85,c,GL); rb(0,.8,.42,1,.3,.16,0xaee8ff,{ g:1 });
    for (const s of [-1,1]) { wh(s*.86,.95,.64); wh(s*.88,-.9,.78); sph(s*.42,.52,1.56,.26,.2,.16,0xfff6c0,EM); box(s*.4,.56,-1.36,.3,.12,.06,0xff3a3a,EM); push(); tr(s*.38,.36,-1.42); rx(PI/2); cyl(0,0,0,.24,.3,.24,0x9aa4c0,MT); pop(); }
    box(0,1.22,-1.25,1.7,.09,.44,id==='v3'?0xff4a1a:l); for (const s of [-1,1]) box(s*.6,1.02,-1.2,.09,.42,.26,l);
    box(0,.655,.95,.32,.04,.95,id==='v2'?l:0xffffff,NO); if (id === 'v2') for (let i = 0; i < 3; i++) box(0,.44,-.6+i*.62,1.53,.3,.2,l,NO);
    if (id === 'v3') for (const s of [-1,1]) { push(); tr(s*.55,.95,-1); rx(PI/2); cyl(0,0,0,.44,1.3,.44,0xff4a1a,GL); cone(0,.85,0,.44,.5,.44,0xffffff,GL); pop(); }
    pop();
  }

  function chest(t, open, dials, rar) {
    const w = 0x9a5428, g = GOLD, k = [0x9a5428,0x2468c8,0x9a2ac0,0xd8860a][rar||0];
    rb(0,.62,0,2.5,1.2,1.6,k||w,{ p:4 }); box(0,.08,0,2.62,.2,1.72,g,MT); box(0,1.16,0,2.6,.16,1.7,g,MT); for (const s of [-1,1]) box(s*1.12,.62,0,.22,1.24,1.7,g,MT);
    push(); tr(0,1.24,-.8); rx(-open*1.9); push(); tr(0,0,.8); rz(PI/2); cyl(0,0,0,1.5,2.46,1.62,k||w,{ p:4 }); for (const s of [-1,0,1]) cyl(0,s*1.12,0,1.62,.24,1.74,g,MT); pop(); pop();
    if (open > .1) { sph(0,1.15,0,2.1,.5,1.3,0xffe88a,{ e:1,o:0 }); for (let i = 0; i < 7; i++) gem(-.8+i*.27,1.28+S(i*3)*.08,.1*C(i*5),.28,.34,.28,[0xff4a6a,0x46e8ff,0x7aff6a,GOLD][i%4],{ g:1,e:.4 }); }
    else for (let i = 0; i < 3; i++) { push(); tr(-.72+i*.72,.72,.86); rx(PI/2); cyl(0,0,0,.6,.24,.6,dials > i ? 0x2ad07a : 0x3a3458,GL); cyl(0,.1,0,.46,.12,.46,0xfff6dc); pop(); }
  }

  // ---------- 世界 ----------
  const WORLDS = [
    { n: 'はじまりの草原', gr: 0x7ed04a, env: { top:0x2a86f0, mid:0x74c8ff, low:0xe4f8ff, cl:0xffffff, cloud:1, star:0, sun:[.5,.75,.55], sunC:0xfff0cc, amb:0xa4bce8, gnd:0x70846a, fog:0xc6ebff }, tree: 0x3fae48, mt: 0x6fb0d8 },
    { n: '炎の火山', gr: 0x6a4450, env: { top:0x4a1040, mid:0xc83a3a, low:0xffb05a, cl:0xffc88a, cloud:.7, star:0, sun:[-.5,.5,.5], sunC:0xffd0a0, amb:0xb890b0, gnd:0x8a4a40, fog:0xf08a50 }, tree: 0x3a2838, mt: 0x5a2038 },
    { n: '氷の王国', gr: 0xe4f2ff, env: { top:0x3a5ad8, mid:0x8ab4ff, low:0xf4e8ff, cl:0xffffff, cloud:.8, star:0, sun:[.55,.5,.5], sunC:0xfff0e8, amb:0xa8b8f0, gnd:0x8a9ad0, fog:0xdce8ff }, tree: 0x4a8ab0, mt: 0xa8c0f0 },
    { n: '星の宇宙', gr: 0x7a68c8, env: { top:0x120a38, mid:0x3a1e80, low:0xa84ac8, cl:0xff8ae0, cloud:.45, star:1, sun:[.4,.7,.6], sunC:0xf4e4ff, amb:0x9a90e8, gnd:0x5a4aa0, fog:0x7a3ab0 }, tree: 0xff6ab8, mt: 0x4a2a90 }
  ];
  const DUSK = { top:0x2a1a6a, mid:0xd8508a, low:0xffc070, cl:0xffb0a0, cloud:.9, star:.5, sun:[-.45,.42,-.75], sunC:0xffe0b0, amb:0xb0a0e0, gnd:0x705080, fog:0xf0906a };
  const CAVE = { top:0x120c2c, mid:0x2a1c50, low:0x4a2c70, cl:0, cloud:0, star:0, sun:[.35,.8,.6], sunC:0xffe6b0, amb:0x8878c0, gnd:0x604870, fog:0x2c1c50 };
  const NIGHT = { top:0x06103a, mid:0x123a8a, low:0x2ab0c8, cl:0x6ae0ff, cloud:.35, star:1, sun:[.3,.8,.6], sunC:0xe8f4ff, amb:0x90a8f0, gnd:0x3a5aa0, fog:0x1a5aa0 };
  const setEnv = (e, o = {}) => Object.assign(E.env, { bend:[0,0,0], focus:[0,0,0], area:11, f0:30, f1:95, scroll:0, ink:0x1a1740 }, e, o);

  const deco = WORLDS.map((w, wi) => { seed = 77+wi*31; const l = []; for (let i = 0; i < 46; i++) { const a = rnd()*PI*2, r = 9+rnd()*26; l.push([S(a)*r, C(a)*r, .8+rnd()*.9, Math.floor(rnd()*4), rnd()*6]); } return l; });
  seed = 991; const grass = []; for (let i = 0; i < 230; i++) { const a = rnd()*PI*2, r = 2.8+rnd()*11; grass.push([S(a)*r, C(a)*r-1.5, .8+rnd()*.7, rnd(), rnd()*6]); }
  function tree(wi, k, s, t, v) {
    const w = WORLDS[wi]; push(); sc(s);
    if (k === 3) { rb(0,.3,0,1.3,.9,1,wi === 1 ? 0x4a3040 : wi === 2 ? 0xb8d8ff : 0x9a98a8); rb(.6,.16,.3,.7,.5,.6,wi === 1 ? 0x5a3a48 : 0x8a88a0); }
    else if (wi === 0) { cyl(0,.6,0,.36,1.3,.36,0x8a5a30); push(); tr(0,1.2,0); rz(S(t+v)*.03); sph(0,.55,0,1.9,1.7,1.8,w.tree); sph(-.55,.2,.35,1.2,1.05,1.1,0x54c052); sph(.55,.95,-.1,1.2,1.1,1.1,0x66d058); if (k === 1) for (let i = 0; i < 4; i++) sph(S(i*1.7)*.8,.5+C(i*2.1)*.3,.72,.24,.24,.24,0xff4a3a,GL); pop(); }
    else if (wi === 1) { if (k === 0) { cyl(0,.7,0,.34,1.5,.34,0x2a1c28); push(); tr(0,1.2,0); rz(.7); cyl(0,.4,0,.18,.9,.18,0x2a1c28); pop(); push(); tr(0,1.1,0); rz(-.8); cyl(0,.35,0,.16,.8,.16,0x2a1c28); pop(); } else { cone(0,.9,0,1.2,2.2,1.2,0x4a2c3c); sph(0,1.95,0,.4,.3,.4,0xff7a1a,EN); } }
    else if (wi === 2) { if (k === 1) { gem(0,1,0,1,2.4,1,0x9ae4ff,{ g:1,e:.15 }); gem(.6,.5,.3,.6,1.3,.6,0xc4f0ff,{ g:1,e:.15 }); } else { cyl(0,.3,0,.3,.7,.3,0x6a4a3a); for (let i = 0; i < 3; i++) { cone(0,1+i*.6,0,1.8-i*.42,1.1,1.8-i*.42,w.tree); cone(0,1.2+i*.6,0,1.5-i*.4,.76,1.5-i*.4,0xffffff,{ o:0 }); } } }
    else { if (k < 2) { cyl(0,.8,0,.2,1.7,.2,0xd8c8ff); sph(0,1.9,0,1.2,1.2,1.2,k ? 0x46e8ff : w.tree,{ e:.45,g:1 }); } else { gem(0,1.1,0,.9,2.5,.9,0xb46aff,{ g:1,e:.35 }); gem(-.55,.55,.2,.5,1.4,.5,0xff8ae0,{ g:1,e:.35 }); } }
    pop();
  }
  function castle(x, y, z, s) { push(); tr(x,y,z); sc(s); const w = 0xfdf6ff, r = 0x4a5ae8; rb(0,2,0,6,4,4,w); for (const [a,h] of [[-3,5],[3,5],[-1.4,7],[1.4,7.6]]) { cyl(a,h/2,Math.abs(a)>2?1:0,1.7,h,1.7,w); cone(a,h+1.1,Math.abs(a)>2?1:0,2.2,2.4,2.2,r); box(a+.4,h+2.6,Math.abs(a)>2?1:0,.8,.4,.06,0xff3d5a); } rb(0,1.1,2,1.6,2.2,.3,0x6a4020); for (const a of [-1.8,1.8]) box(a,2.6,2,.5,.9,.1,0x5a7ad8); pop(); }
  function field(wi, t, o = {}) {
    const w = WORLDS[wi], cl = o.clear||4.6; cyl(0,-1,0,150,2,150,w.gr,{ o:0,p:1 });
    if (o.arena) { cyl(0,.03,0,o.arena*2,.14,o.arena*2,wi === 1 ? 0x8a5a5a : wi === 2 ? 0xbcd4f4 : wi === 3 ? 0x9a84e8 : 0xd8c090,{ p:2 }); }
    for (const [x,z,s,k,v] of deco[wi]) { if (Math.hypot(x,z) < cl+4 || (Math.abs(x) < cl && z > -8) || (o.back && z > 2)) continue; push(); tr(x,0,z); ry(v); tree(wi,k,s,t,v); pop(); }
    for (const [x,z,s,k,v] of grass) { if (Math.hypot(x,z) < (o.arena||2.6)+.35) continue; push(); tr(x,0,z); ry(v); if (wi === 0) { rz(S(t*2+x)*.16); if (k > .16) { E.blade(0,.2*s,0,.13,.46*s,.05,0x5cc038,NO); E.blade(.13,.15*s,.04,.1,.34*s,.05,0x92e05a,NO); } else { cyl(0,.17,0,.04,.34,.04,0x4a9a3a,NO); for (let i = 0; i < 4; i++) sph(S(i*1.57)*.09,.37,C(i*1.57)*.09,.14,.08,.14,[0xffffff,0xff8ac0,0xffe14a][Math.floor(v)%3],NO); sph(0,.39,0,.09,.09,.09,0xffb01a,NO); } } else if (wi === 1) { if (k < .4) E.gem(0,.06,0,.2*s,.3*s,.2*s,k < .14 ? 0xff7a1a : 0x4a2c3c,k < .14 ? EN : NO); } else if (wi === 2) { if (k < .5) E.gem(0,.12,0,.12*s,.5*s,.12*s,0xb8ecff,{ g:1,e:.2,o:0 }); } else if (k < .5) { E.gem(0,.14,0,.14*s,.46*s,.14*s,k < .25 ? 0xff8ae0 : 0x7ae8ff,{ e:.6,o:0 }); } pop(); }
    for (let i = 0; i < 11; i++) { const a = -1.5+i*.3, h = 9+S(i*7)*5+(wi === 1 && i === 5 ? 12 : 0); const x = S(a)*62, z = -C(a)*62; cone(x,h/2-1,z,24+S(i*3)*6,h*1.5,18,w.mt,{ o:0 }); if (wi === 0 || wi === 2) cone(x,h*1.02,z,8+S(i*3)*2,h*.5,6,0xffffff,{ o:0 }); if (wi === 1 && i === 5) sph(x,h*1.2,z,5,2,4,0xffb03a,EN); }
    if (wi === 0) castle(15,0,-36,1.35); if (wi === 1) for (let i = 0; i < 4; i++) cyl(S(i*2+1)*15,.02,-10-i*6,9,.1,5,0xff6a1a,{ e:.8,o:0,p:3 }); if (wi === 3) { push(); tr(-26,24,-60); sph(0,0,0,16,16,16,0xffa85a); rz(.4); tor(0,0,0,27,8,27,0xffe0a8); pop(); sph(24,30,-70,7,7,7,0x6ae0d8); }
  }
  // ふわふわ飛ぶ背景の粒
  function ambient(wi, dt) { if (Math.random() > dt*9) return; const r = () => (Math.random()-.5)*16; if (wi === 1) E.spawn({ x:r(),y:0,z:r()-3,vy:1.2,vx:.3,s:.14,l:4,c:0xff9a3a }); else if (wi === 2) E.spawn({ x:r(),y:7,z:r()-3,vy:-1.1,vx:.4,s:.13,l:6,c:0xffffff,k:4,a:.9 }); else if (wi === 3) E.spawn({ x:r(),y:Math.random()*5,z:r()-3,vy:.2,s:.3,l:3,c:0xffc8ff,k:1 }); else E.spawn({ x:r(),y:5,z:r()-3,vy:-.5,vx:.9,s:.16,l:7,c:0xffb8d8,k:4,vr:2,a:.9 }); }

  return { hero, weapon, MON, pet, car, chest, field, castle, tree, ambient, setEnv, WORLDS, DUSK, CAVE, NIGHT, ITEMS, RAR, STAGES, stageOf, GOLD, INK, eyes, HAIR, HSTY };
})();
