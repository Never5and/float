/* 浮光 · Transparent 2D performance engine. No page, storage or media access. */
(function (host) {
  'use strict';
  const TAU = Math.PI * 2, {sin,cos,abs,min,max,pow,sqrt} = Math;
  const mix = (a,b,k)=>a+(b-a)*k;
  const sat = x=>max(0,min(1,x));
  const smooth = x=> (x=sat(x), x*x*(3-2*x));
  const fraction = x=>x-Math.floor(x);
  const hash = i=>fraction(sin(i*23.472+45.145)*43758.5453);
  const shapes = new Map();
  function ink(c,d,fill,stroke,width=1.6) {
    let p=shapes.get(d);
    if (!p) { p=new Path2D(d); shapes.set(d,p); }
    if (fill) { c.fillStyle=fill; c.fill(p); }
    if (stroke) { c.lineWidth=width; c.strokeStyle=stroke; c.stroke(p); }
  }
  function oval(c,x,y,w,h,fill,stroke,width=1,tilt=0) {
    if(w<=0||h<=0)return;
    c.beginPath(); c.ellipse(x,y,w,h,tilt,0,TAU);
    if(fill) { c.fillStyle=fill; c.fill(); }
    if(stroke){ c.strokeStyle=stroke; c.lineWidth=width; c.stroke(); }
  }
  function line(c,x,y,u,v,color,width=1){
    c.beginPath(); c.moveTo(x,y); c.lineTo(u,v); c.lineWidth=width; c.strokeStyle=color; c.stroke();
  }
  function grad(c,x,y,a,b,...colors) {
    const g=c.createLinearGradient(x,y,a,b);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  function glow(c,x,y,r,color,alpha){
    if (r<=0||alpha<=0) return;
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color); g.addColorStop(1,color+'00');
    const a=c.globalAlpha; c.globalAlpha*=alpha;
    c.fillStyle=g; c.fillRect(x-r,y-r,r*2,r*2); c.globalAlpha=a;
  }
  function star(c,x,y,r,color,rot=0){
    c.save(); c.translate(x,y);c.rotate(rot);c.scale(r,r);
    ink(c,'M0 -1 Q.08 -.09 .67 0 Q.08 .085 0 1 Q-.08 .085 -.67 0 Q-.08 -.09 0 -1',color);
    c.restore();
  }
  const dark='#172136',gold='#ffda89';
  const jade={ ink:'#13293b', light:'#aefff5', mid:'#48f1ec', rich:'#0bbfc2', cloth:'#08838a', shade:'#115063', tunic:'#f7fae5', rim:'#baf6ff', core:'#ffffff', fur:'#fcf8df', fire:false };
  const ember={ ink:'#251829', light:'#ffe6a3', mid:'#ff9c41', rich:'#ff4b2b', cloth:'#c82828', shade:'#6b1d2e', tunic:'#37293c', rim:'#ffd894', core:'#fffeec', fur:'#302c41', fire:true };

  function iris(c,x,y,k,p,blink) {
    c.save();c.translate(x,y);c.scale(k,1);
    const eye=p.fire?'#ffbd41':'#22a6aa';
    if(blink<.85) {
      c.save();c.scale(1,1-blink);
      oval(c,0,0,4.8,7.1,'#100e20');
      oval(c,.45,2.9,3.35,3.4,eye);
      oval(c,.75,-1,2.4,5,'#131423');
      oval(c,1.85,-3.2,1.5,1.8,'white');
      oval(c,-1,3.2,.96,.78,p.light);
      c.restore();
    }
    c.save(); c.translate(0,mix(-5,.45,blink));
    ink(c,'M-7 -4 Q-4 -1 6 .8 L3 2 Q-4 2 -7 -4',p.fire?'#ffc071':dark);
    c.restore();c.restore();
  }

  function face(c,p,t,v,blink) {
    const fire=p.fire, border=p.ink;
    c.save();
    // The ears swivel and trail the head independently.
    if(!fire) {
      c.save();c.translate(6,-18);c.rotate(-.22-.32*v+.12*sin(t*4.3));
      ink(c,'M-7 2 C-9 -13 -8 -36 0 -36 C9 -36 10 -14 5 0 Z','#d4e8e2',border,2.1);
      ink(c,'M-3 -3 C-5 -19 -2 -32 1 -32 Q6 -31 2 -5 Z','#f0a496');c.restore();
      c.save();c.translate(-13,-17);c.rotate(-.69-.45*v+.15*sin(t*4.3+.8));
      ink(c,'M-7 3 C-11 -14 -12 -42 0 -41 C11 -41 8 -17 5 2 Z',grad(c,0,-40,0,-2,'#fffce9','#e9fcf4','#86cccd'),border,2.1);
      ink(c,'M-4 -4 C-6 -21 -6 -37 0 -37 Q7 -34 1 -10 L-1 -6 Z','#f3a699');
      ink(c,'M-7 -12 L5 -14 M-7 -9 L5 -11',null,'#d99d46',2);c.restore();
    } else {
      ink(c,'M5 -18 Q14 -34 25 -36 Q29 -26 23 -9 Z','#30293a',border,2);
      ink(c,'M13 -19 L23 -32 L21 -16 Z','#e96a46');
      c.save();c.translate(-14,-13);c.rotate(-.12*v+.05*sin(5*t));
      ink(c,'M-11 7 Q-18 -12 -15 -25 Q-3 -23 10 -8 L7 0 Z',grad(c,-10,-25,2,0,'#141526','#443248','#4c3841'),border,2.2);
      ink(c,'M-9 2 Q-12 -12 -12 -20 Q-2 -16 4 -7 L-5 -9 L-3 -5 L-9 -8 Z','#de5742');
      ink(c,'M-13 -17 L-16 -24 L-6 -21',null,gold,1.4);
      oval(c,-12,-6,3.4,4,null,gold,1.7);c.restore();
    }
    // Silhouettes, cheeks and head markings.
    if (!fire) {
      ink(c,'M-28 1 C-29 -17 -15 -25 0 -24 C17 -26 27 -15 27 -1 Q34 9 25 16 C14 26 -11 27 -24 18 Q-34 13 -28 1 Z',
        grad(c,0,-19,0,23,'#fffde7','#fffaea','#b8d4d1'),border,2.2);
      ink(c,'M-25 -6 Q-18 -21 1 -21 Q19 -23 24 -10 Q20 -14 14 -15 L19 -9 L8 -15 L10 -10 Q0 -16 -7 -13 L-4 -17 Q-17 -15 -25 -6','#ffffff');
      ink(c,'M-29 4 Q-26 19 -11 19 Q18 23 29 6 Q27 21 6 23 Q-22 25 -29 11 Z','#94c4c6');
      ink(c,'M-28 -6 Q-17 -12 -5 -9 L-8 -13 Q4 -10 11 -14 Q21 -13 26 -7 Q25 -14 20 -16 Q6 -20 -4 -18 Q-22 -19 -28 -6','#228387');
      ink(c,'M-23 -11 Q-9 -16 8 -15 L16 -15',null,p.mid,1.7);
      ink(c,'M8 -13 Q15 -12 17 -17 Q17 -11 13 -10 Q8 -8 6 -14 Z',gold);
      oval(c,-15,11,6,2.5,'#fb9b7d99'); oval(c,24,9,3,2,'#f88a7777');
      ink(c,'M-17 10 L-15 8 M-13 10 L-11 8',null,'#c16b60',.86);
    } else {
      ink(c,'M-28 -3 Q-27 -21 -8 -22 L-13 -27 Q-4 -26 3 -22 Q21 -24 26 -10 L31 1 L27 1 L32 8 L28 8 L30 12 Q22 22 5 24 Q-18 26 -31 11 L-27 10 L-34 4 L-28 4 L-31 -1 Z',
        grad(c,0,-23,0,21,'#5e4961','#252437','#16182a'),border,2.2);
      ink(c,'M-28 2 L-20 7 Q-9 14 2 10 L11 6 Q19 10 27 5 L30 10 Q17 26 -4 22 Q-20 20 -28 10 L-23 11 Z',grad(c,0,3,0,23,'#fef9d7','#edba8b'));
      ink(c,'M-24 -8 Q-17 -18 -4 -18 L-9 -23 L2 -19 L9 -20 L5 -17 Q16 -19 22 -11 L7 -12 L-5 -11 Z','#725066');
      ink(c,'M-28 -8 Q-8 -18 23 -14 L26 -9 Q6 -13 -27 -1 Z',p.cloth);
      ink(c,'M-26 -7 Q-11 -14 2 -13',null,p.mid,1.7);
      ink(c,'M6 -14 L11 -19 L16 -14 L11 -7 Z',gold,border,1.1);
      ink(c,'M8 -14 L11 -17 L14 -14 L11 -10 Z','#b52d29');
      ink(c,'M-23 -1 L-13 3 L-22 3 L-16 6 L-21 6 Z M25 -4 L30 -7 L27 -2 Z','#fb7f40');
    }
    iris(c,-3,3,1,p,blink);iris(c,19,2,-.8,p,blink);
    ink(c,'M7 9 Q10 8 13 9 Q11 13 9 11 Z',fire?'#51282a':'#854339');
    ink(c,'M10 11 Q10 15 6 13 M10 11 Q11 14 14 12',null,'#623337',1.05);
    if(!fire) {
      oval(c,-25,0,3.65,3.65,gold,'#6b5337',1);
      line(c,-25,3,-26,12,gold,1.5);
      ink(c,'M-26 7 L-23 12 L-27 18 L-29 12 Z',p.rich,dark,.7);
    }
    ink(c,'M-12 21 Q3 26 17 20',null,p.light,1.15);
    c.restore();
  }

  function sash(c,p,t,v,lower) {
    const length=(lower ? 51:73) + v*26;
    const n=15;
    c.beginPath();
    for(let k=0;k<=2*n;k++) {
      const a=k<=n?k/n:(2*n-k)/n;
      const wave=sin(t*6-a*5+(lower?2.2:0));
      const y=a*(lower?6:-12) + (6.5+a*4)*wave*a + 8*sin(a*3.6+t*2.65)*a -v*8*a;
      const edge=(k<n?-1:1)*(1-pow(a,5))*(lower?3:5);
      const x=-a*length;
      if(!k)c.moveTo(x,y+edge);else c.lineTo(x,y+edge);
    }
    c.closePath();c.fillStyle=grad(c,-length,0,0,0,p.mid,p.rich,p.cloth); c.fill();
    c.lineWidth=1.1;c.strokeStyle=lower?p.shade:p.light; c.stroke();
  }
  function blade(c,p,angle,attack) {
    c.save(); c.rotate(angle);
    // The blade is held on the local X axis. Its changing angle comes from the wrist.
    if(attack>0) {
      c.save(); c.globalAlpha*=sat(attack)*.74;
      for(let i=0;i<3;i++) {
        c.beginPath();
        const r=78+i*3;
        c.arc(0,0,r,-1.88+.2*i,0);
        c.arc(0,0,r-6-i*3,0,-1.25+.15*i,true);c.closePath();
        c.fillStyle=grad(c,-18,-67,65,0,p.mid+'00',p.rich+'77',p.mid+'cc',p.core);c.fill();
      }
      c.restore();
    }
    ink(c,'M-15 -2 L8 -2 L10 2 L-16 2 Z',p.shade,p.ink,1.4);
    for(let i=-14;i<-2;i+=4)line(c,i,-1.6,i+2,1.6,gold,1.4);
    ink(c,'M8 -3 Q55 -1 83 -9 Q77 0 54 2 Q30 5 8 3 Z',grad(c,0,-4,0,4,p.mid,p.light,p.core),p.ink,1.45);
    ink(c,'M12 2 Q58 4 82 -8',null,'white',1.9);
    ink(c,'M15 -.8 Q43 1 66 -4',null,p.rich,1.25);
    ink(c,'M5 -9 Q15 -8 10 -3 L10 4 Q13 8 5 9 L7 3 L7 -4 Z',gold,'#583130',1.28);
    star(c,12,0,4,p.core); c.restore();
  }

  function actor(c,p,a,t) {
    const v=a.run, jump=sat(a.y/46), crouch=a.low;
    const hop=sin(t*4.1+(p.fire?1:0));
    c.save();
    c.translate(0,-29+crouch*9+hop*1.5);
    // Bent, planted knees counter-rotate as a performer leans or lands.
    const stride=11+v*12+crouch*6, floor=28-crouch*9-hop*1.5;
    if(p.fire) {
      c.save(); c.translate(-8,-4);c.rotate(.16*sin(t*4)+.22-v*.24);
      ink(c,'M0 -3 C-26 3 -25 -20 -52 -22 Q-42 -16 -43 -10 L-49 -14 Q-43 18 -5 10 Z',
        grad(c,-48,-15,-3,5,'#f58a4b','#522e42','#292336'),p.ink,1.95);
      ink(c,'M-51 -22 Q-41 -16 -43 -10 L-49 -14 Q-45 0 -34 4 L-38 -6 L-32 -2 L-30 -9 Q-38 -19 -51 -22','#ffe0aa');
      c.restore();
    }
    for(const dir of [-1,1]){
      const x=dir*stride-jump*11, y=floor-jump*(dir<0?16:7)-v*(dir<0?7:0);
      const kx=dir*.73*stride+5,ky=floor*.4-jump*6;
      for(const w of [13,9]){
        c.beginPath();c.moveTo(dir*5,4);c.lineTo(kx,ky);c.lineTo(x,y-4);
        c.lineWidth=w;c.strokeStyle=w===13?p.ink:(dir===1?'#404357':'#21273d');c.stroke();
      }
      c.save();c.translate(x,y-4); c.rotate(jump*.6*(dir===1?1:-1));
      ink(c,'M-5 -6 L4 -6 L5 -2 Q13 -2 10 4 L-6 4 Z','#192035',p.ink,1.4);
      line(c,-4,-5,4,-4,p.light,1.8); line(c,-5,3,9,3,'#bc8848',1.35); c.restore();
    }
    c.rotate(a.lean);
    c.translate(0,hop*.38);
    c.save();c.translate(-5,-21); sash(c,p,t,v,true);sash(c,p,t,v,false);c.restore();
    c.save();c.rotate(.1*sin(t*3)+.35*jump);
    ink(c,'M-12 -9 L-37 2 L-26 1 L-34 10 Q-18 13 7 4 L14 0 Z',p.cloth,p.ink,1.65);
    ink(c,'M-24 7 L-12 1 L4 3',null,gold,1.45);c.restore();
    c.save();c.translate(-9,-13); c.rotate(.15+v*.9-.48*jump);
    ink(c,'M4 -3 L-7 -5 L-19 6 L-12 14 L4 7 Z',p.tunic,p.ink,2);
    oval(c,-15,11,5,4,'#45384a',p.ink,1.8); line(c,-18,6,-11,13,p.rich,2.3);c.restore();
    ink(c,'M-11 -23 Q0 -29 12 -21 L11 -6 L18 10 L4 12 L-1 8 L-5 12 L-20 7 L-12 -6 Z',
      grad(c,-14,0,16,0,p.shade,p.tunic,p.tunic),p.ink,2);
    ink(c,'M-9 -22 L3 -8 L11 -20 L4 -5 Z',p.cloth,p.ink,1.2);
    ink(c,'M-13 -6 Q-5 -3 13 -6 L13 -1 Q1 3 -14 -1 Z',p.shade,p.ink,1.3);
    ink(c,'M-4 -3 L0 -7 L5 -3 L0 .7 Z',gold,p.ink,1);
    ink(c,'M-18 5 L-7 8 L-4 4 M5 8 L14 6',null,gold,1.2);
    c.save(); c.translate(0,-41+hop*.65+crouch*2);
    c.rotate(-a.lean*.48+.042*sin(t*3.8)+.12*crouch);
    const blink=sat(1-abs((t+(p.fire?.2:.8))%3.88-1.34)*14);
    face(c,p,t,v,blink); c.restore();
    ink(c,'M-19 -25 Q-4 -17 15 -23 L12 -14 Q-6 -11 -16 -17 Z',
      grad(c,0,-23,0,-13,p.mid,p.rich,p.cloth),p.ink,1.6);
    ink(c,'M-17 -21 Q-6 -15 12 -19',null,p.light,1.4);
    const wx=19+v*7+8*a.hit-4*crouch, wy=-9+7*sin(a.angle)-jump*4;
    line(c,-5,-13,wx,wy,p.ink,13);line(c,-5,-13,wx,wy,p.tunic,9.7);
    line(c,wx-9,wy-4,wx-12,wy+4,p.rich,3.15);
    c.save(); c.translate(wx,wy); blade(c,p,a.angle-a.lean,a.trail);
    oval(c,0,0,6.1,5.6,'#333447',p.ink,1.5);line(c,-3,-3,3,-3,gold,1.1);c.restore();
    c.restore();
  }

  // Times, horizontal positions, jump heights, blade angles, crouch, lean.
  // Short anticipation, two clashing blades, a feint and a crossing leap.
  const keys=[
    [0,-110,111,0,0,-.47,-.56,0,.04,.06],
    [.79,-102,105,0,0,-.62,-.38,0,.04,.03],
    [1.22,-135,129,0,0,-1.55,-1.36,1,.21,.21],
    [1.64,-97,91,4,6,-1.48,-1.42,.56,.29,.32],
    [1.79,-72,72,0,0,-.86,-.86,.32,.19,.19],
    [1.98,-73,73,0,0,-.78,-.8,.29,.16,.15],
    [2.23,-110,98,18,11,-1.84,-1.47,0,-.12,-.08],
    [2.45,-78,75,2,0,-.62,-.7,.45,.26,.2],
    [2.58,-78,75,0,0,-.62,-.7,.32,.2,.21],
    [3.04,-145,109,0,0,.08,-.41,.61,-.16,.06],
    [3.45,-136,92,0,0,-.64,-.45,0,.15,.12],
    [3.96,-114,105,0,0,-1.15,-1.54,.9,.29,.27],
    [4.23,-96,91,53,0,-1.36,-1.24,.35,.33,.05],
    [4.47,-65,76,59,0,.09,-.87,.18,.22,-.08],
    [4.63,-35,65,91,0,.44,-.28,.34,.08,.06],
    [4.83,28,27,115,0,-.14,.24,.64,-.12,.33],
    [5.06,112,-26,55,0,-.67,.05,.23,.18,.28],
    [5.29,140,-46,0,0,-.18,-.68,.8,.25,.21],
    [5.64,128,-61,0,0,-.51,-.5,.09,.06,.07],
    [6.22,103,-87,0,0,-.76,-.64,.17,.12,.16],
    [6.68,102,-67,0,0,-.37,-.82,0,.02,.09],
    [7.15,132,-112,0,0,-1.27,-1.69,1,.2,.22],
    [7.47,71,-71,21,20,-1.04,-1.06,0,.28,.28],
    [7.63,71,-71,23,22,-.83,-.85,0,.23,.23],
    [7.95,113,-105,32,26,.17,.09,0,-.14,-.15],
    [8.28,137,-112,0,0,-.15,-.24,.87,.19,.18],
    [8.98,106,-97,0,0,-.51,-.62,0,.01,.08],
    [9.43,114,-134,0,0,-1.1,-1.84,.85,.2,.31],
    [9.74,80,-73,0,4,-.76,-.72,.34,.15,.25],
    [9.98,83,-75,0,0,-.71,-.66,.18,.06,.12],
    [10.29,124,-116,12,19,-.16,-1.04,0,-.06,-.12],
    [10.59,135,-124,0,0,-.04,-.36,.77,.24,.16],
    [11.27,102,-107,0,0,-.32,-.6,0,.06,.12],
    [12,110,-111,0,0,-.47,-.56,0,.04,.06]
  ];
  const impacts=[[1.79,0,-81],[2.45,0,-67],[4.47,6,-94],[7.56,0,-102],[9.79,3,-73]];
  function choreography(t) {
    const cycle=Math.floor(t/12), s=t%12, mirror=cycle%2?-1:1;
    let j=1;
    while(j<keys.length-1 && keys[j][0]<s)j++;
    const a=keys[j-1],b=keys[j];
    const raw=(s-a[0])/(b[0]-a[0]), k=mix(raw,smooth(raw),.79);
    const at=i=>mix(a[i],b[i],k);
    const people=[0,1].map(i=>{
      const dir=mirror*(i===0?1:-1)*(s<(i===0?4.93:5.13)?1:-1);
      let run=0,hit=0,trail=0;
      for(const event of impacts){
        let d=s-event[0];
        run=max(run,1-abs(d+.13)*2.45); hit=max(hit,1-abs(d+.01)*5.1);
        trail=max(trail,(1-abs(d+.04)*3.4)*(i===1&&event[0]===4.47?.34:1));
      }
      return {x:mirror*at(1+i),y:at(3+i),angle:at(5+i),low:at(7),lean:at(8+i),dir,run,hit,trail};
    });
    return {s,mirror,people};
  }
  function crash(c,x,y,elapsed,index) {
    if(elapsed<0||elapsed>.6)return;
    const k=elapsed/.6, strength=1-k;
    c.save();c.translate(x,y);
    c.globalAlpha*=strength;
    if(k<.38){
      const f=1-k/.38;glow(c,0,0,64*f,'#ffb248',.85);glow(c,0,0,38*f,'#fffde0',.96);
      star(c,0,0,62*f,'#fffdea',.62);star(c,0,0,49*f,'#ffec99',-.84);
    }
    for(let i=0;i<23;i++){
      const a=hash(i*3+index)*TAU, r=(1-strength*strength)*(28+hash(i+25)*76),len=(4+hash(i+13)*16)*strength;
      const gravity=k*k*36;
      line(c,cos(a)*r,sin(a)*r+gravity,cos(a)*(r+len),sin(a)*(r+len)+gravity,i%4?i%2?'#ffdf79':'#fffde3':'#bcffff',.7+strength*1.8);
    }
    c.restore();
  }
  function duel(c,t,box,reflections) {
    const {s,mirror,people}=choreography(t);
    const scale=min(box.h*.00179*box.size,box.w/510,box.y/246,(box.h-box.y)/50);
    c.save();c.translate(box.x,box.y);c.scale(scale,scale);
    for(let i=0;i<2;i++) {
      const a=people[i],p=i?ember:jade;
      c.save();c.translate(a.x,0);
      oval(c,0,1,36-a.y*.11,4,'#06132362');
      for(let j=0;j<3;j++){
        const k=fraction(t*1.17+j/3);
        c.save();c.globalAlpha*=(1-k)*.76;
        oval(c,0,2,16+k*(36+18*a.run),2+k*5,null,p.light,.85);
        c.restore();
      }
      if(reflections){
        c.save(); c.translate(0,5+a.y*.44);c.scale(a.dir,-.38);c.globalAlpha*=.135;
        actor(c,p,a,t); c.restore();
      }
      if(a.run>.1){
        c.save();c.scale(a.dir,1);c.globalAlpha*=a.run*.71;
        for(let j=0;j<8;j++){
          const q=fraction(t*4+hash(j));
          const x=-15-j*2-q*(47+hash(j)*50), y=-2-q*(hash(j+19)*27+a.y*.3);
          line(c,x,y,x+7*(1-q),y+q*3,p.light,1.8*(1-q)+.3);
        }
        for(let j=0;j<4;j++){
          const x=-35-16*j,y=-22-j*11-a.y;
          const g=grad(c,x-48,y,x+37,y,p.mid+'00',p.rich+'99',p.light);
          line(c,x-48,y+3,x+37,y,g,1.1+j*.51);
        }
        c.restore();
      }
      c.restore();
    }
    const order=s>4&&s<5.45?[1,0]:[0,1];
    for(const i of order) {
      const a=people[i];c.save();c.translate(a.x,-a.y);c.scale(a.dir,1);
      actor(c,i?ember:jade,a,t); c.restore();
    }
    impacts.forEach(([event,x,y],i)=>crash(c,mirror*x,y,s-event,i));
    c.restore();
  }

  // Two swimming fish. Curved spine sections carry every scale, fin and tail.
  function koi(c,t,box) {
    const u=min(box.w/490,box.h/570*box.size);
    const rx=min(box.w*.31,u*158), ry=min(box.h*.153,u*64);
    for(let i=0;i<2;i++){
      const q=t*.47+i*Math.PI, white=i===1;
      const x=box.x+rx*sin(q), y=box.y-u*41+ry*sin(q*2+.15+i*1.12);
      const vx=rx*cos(q),vy=2*ry*cos(q*2+.15+i*1.12);
      const a=Math.atan2(vy,vx), scale=u*(white?.85:1.08);
      const wave=(d)=>sin(t*4.4-d*6.5+i*4.2)*d*d*14;
      const spine=[],width=[];
      let px=15,py=0;
      for(let n=0;n<=25;n++){
        const f=n/25;
        const theta=sin(t*4.15-f*6+i)*(.05+f*f*.78);
        px-=cos(theta)*3.75;py-=sin(theta)*3.75;
        spine.push({x:px,y:py,theta});width.push(2.5+15*pow(1-f,1.45)*min(1,sqrt(f*5.8)));
      }
      const fg=white?'#fffaed':'#ff773a',edge=white?'#fff4be':'#ffdd98';
      c.save();c.translate(x,y);c.rotate(a);c.scale(scale,scale);
      glow(c,-21,0,58,white?'#74e4f4':'#ff9424',.22);
      for(let z=0;z<12;z++){
        const f=fraction(t*.66+z*.247);
        oval(c,-85-f*57,wave(.99)*(1-f)+(hash(z+17)-.5)*(12+f*42),.7+hash(z)*1.1,1.3,'#fffac785');
      }
      for (const j of [-1,1]){
        c.save();c.translate(spine[24].x,spine[24].y);c.rotate(spine[24].theta);
        c.scale(1,j);c.rotate(.15*sin(t*4));
        ink(c,'M5 2 Q-16 8 -27 18 Q-45 25 -53 12 Q-34 15 -27 7 Q-13 -1 4 -3 Z',
          grad(c,-47,8,4,0,'#fff2d57a',white?'#c8e5ebce':'#ffd174e0',fg),edge,.7);
        ink(c,'M4 0 Q-32 16 -40 16 M-2 2 Q-25 15 -34 19',null,'#ffffe39c',.55);c.restore();
        for(const m of [7,16]){
          const b=spine[m];
          c.save(); c.translate(b.x,b.y);c.rotate(b.theta);c.scale(m===7?1:.57,j*(m===7?1:.61));
          c.rotate(.17*sin(t*4.9+i));
          ink(c,'M4 8 Q-4 32 -28 28 Q-14 20 -12 6 Z',
            grad(c,0,8,-17,30,fg,'#fff4c578'),edge,.9);
          ink(c,'M-5 11 L-13 23 M-2 11 L-10 21',null,'#ffffd57c',.6);c.restore();
        }
      }
      c.beginPath();c.moveTo(14,0);
      for(let k=0;k<=25;k++)c.lineTo(spine[k].x,spine[k].y-width[k]);
      for(let k=25;k>=0;k--)c.lineTo(spine[k].x,spine[k].y+width[k]);
      c.closePath();
      c.fillStyle=grad(c,-5,-14,0,15,white?'#9fc8cf':'#ed7439',fg,white?'#ffffff':'#ffcb52',fg,white?'#bcc8ca':'#c93617');
      c.fill();c.strokeStyle=edge;c.lineWidth=1.15;c.stroke();
      c.save();c.clip();
      for(const m of [3,10,12,18,21]){
        const b=spine[m];c.save();c.translate(b.x,b.y);c.rotate(b.theta);
        oval(c,0,m%2?2:-5,5+(m%3),.94*width[m],white?(m===18?'#272f46':'#ef452b'):(m===10?'#e9371e':'#ffe8ae'),null,0,.58);
        c.restore();
      }
      for(let m=5;m<23;m++){
        const b=spine[m];c.save();c.translate(b.x,b.y);c.rotate(b.theta);
        for(let n=-2;n<=2;n++){
          c.beginPath();c.arc(m%2?2:1,n*4+(m%2)*2,2.6,1.94,4.3);c.strokeStyle='#fff9dc80';c.lineWidth=.63;c.stroke();
        }
        c.restore();
      }
      c.restore();
      for(const sign of [-1,1]){
        oval(c,6,sign*8,2.6,2.15,'#172636',edge,.96); oval(c,7,sign*8,.78,.8,'white');
        c.save();c.scale(1,sign);ink(c,'M12 3 Q21 5 19 10 Q18 13 14 12',null,edge,.7);c.restore();
      }
      c.restore();
      const ripple=fraction(t*.54+i*.5);
      c.save();c.globalAlpha*=.55*(1-ripple);
      oval(c,x+16*u*cos(a),y+16*u*sin(a),u*(4+42*ripple),u*(1+11*ripple),null,'#fffddd',1);
      c.restore();
    }
  }

  function blossom(c,t,box){
    const count=Math.round(min(104,34+19*box.w/box.h));
    const u=min(box.h/680,box.w/510)*box.size;
    for(let i=0;i<count;i++){
      const seed=hash(i+1), z=hash(i*7+1);
      const f=fraction(seed+t*(.044+.077*z));
      const y=box.h*(f*1.18-.09);
      const x=box.x+box.w*(fraction(hash(i+53)+.33*f+.074*sin(8*f+11*seed)+sin(t*.38)*.04)-.5);
      const w=u*(2+z*z*8.4);
      c.save();c.translate(x,y); c.rotate(seed*4+t*(.47+z*.81)+sin(f*10));
      c.globalAlpha*=sat(5*f)*sat(5-5*f)*(.52+z*.48);
      c.scale(w,w*(.23+.77*abs(cos(t*1.94+17*i))));
      const flower=i%8===0;
      if(flower)c.scale(1.22,1.22);
      for(let j=0;j<(flower?5:1);j++) {
        if(flower)c.rotate(TAU/5);
        ink(c,'M0 0 C-1.25 -1 -1.04 -2.29 -.25 -2.05 L0 -1.74 L.24 -2.05 C1.19 -2.19 .9 -.48 0 0',
          grad(c,0,-2,0,0,'#fff9e8',i%2?'#ffa0a8':'#ffccd1','#ff6373'),'#fcd5c9',.036);
        ink(c,'M0 -.05 Q-.18 -.7 -.07 -1.22',null,'#fff9d9',.07);
      }
      if(flower)oval(c,0,0,.28,.28,'#fff8ab');
      c.restore();
    }
  }

  function lanterns(c,t,box) {
    const u=min(box.h/690,box.w/520)*box.size;
    const count=Math.round(min(44,10+box.w/box.h*6.5));
    for(let i=0;i<count;i++){
      const z=pow((i+1)/count,1.35), seed=hash(i+21);
      const f=fraction(seed+t*(.027+z*.054));
      const x=box.x+box.w*(hash(i*3+2)-.5)+u*26*sin(i*17+t*.77),y=box.h*(1.13-f*1.27);
      const size=u*(.21+z*.84);
      c.save();c.translate(x,y);c.scale(size,size);c.rotate(.09*sin(i+t*1.2));
      c.globalAlpha*=sat(f*7)*sat(7-7*f)*(.64+.36*z);
      glow(c,0,1,69,'#ff8b2d',.37+.08*sin(t*3.9+i));
      ink(c,'M-21 -22 Q0 -30 21 -22 Q25 -13 14 20 Q0 26 -14 20 Q-25 -13 -21 -22',
         grad(c,0,-26,0,22,'#cf492d','#fe8642','#ffd976','#fff4ab'),'#ffdb89',1.2);
      ink(c,'M-21 -21 Q-11 -16 19 -21 M-9 -24 L-6 21 M9 -24 L6 21',null,'#9a462e83',1);
      ink(c,'M-20 -19 L-13 16 M19 -17 L14 16',null,'#ffe89499',1.38);
      oval(c,0,20,14,3.7,'#944325','#feae4e',1.6);
      glow(c,0,17,19,'#fff294',.94);
      oval(c,0,18,3,6+sin(t*10+i)*2,'#ffffcc');
      for(let k=0;k<5;k++){
        const m=fraction(t*.68+k*.2);
        star(c,(8+32*m)*sin(5*k+i+t),21+78*m,3.5*(1-m),'#ffdf8b',t*.23);
      }
      c.restore();
    }
  }
  function paint(c,w,h,t,o) {
    c.clearRect(0,0,w,h);
    c.save();c.lineJoin='round';c.lineCap='round';
    c.globalAlpha=sat(o.opacity/100);
    const wide=w/h>=2.42, twins=wide&&o.zone==='both';
    const filtered=wide&&['left','right'].includes(o.zone);
    const partition=twins||filtered;
    const unit=partition?w/2:w;
    const center=partition?(o.zone==='right'?w*.75:w*.25):w*.5;
    for(const x of twins?[w*.25,w*.75]:[center]){
      c.save();
      const baseX=x-unit/2;
      c.beginPath();c.rect(baseX,0,unit,h);c.clip();
      const scale=o.scale/100;
      const margin=min(unit*.5,h*scale*(o.scene==='duel'?.437:.499));
      const shift=((o.pos==null?50:o.pos)/100-.5)*(unit-2*margin);
      const centerX=o.scene==='duel'||o.scene==='koi'?x+shift:x;
      const box={x:centerX,y:h*(o.height/100),w:unit,h,size:scale};
      if (o.scene==='duel')duel(c,t,box,o.lake);
      else if(o.scene==='koi')koi(c,t,box);
      else if(o.scene==='petal')blossom(c,t,box);
      else if(o.scene==='lantern')lanterns(c,t,box);
      c.restore();
    }
    c.restore();
  }
  host.FloatingStage=Object.freeze({paint:paint, hash:hash, glow:glow, star:star, oval:oval});
})(window);
