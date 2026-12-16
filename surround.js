(() => {
  const canvas = document.getElementById('surround-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const viewport = document.getElementById('surround-viewport');
  const modes = [...document.querySelectorAll('[data-camera-mode]')];
  const presets = [...document.querySelectorAll('[data-angle]')];
  const scenario = document.getElementById('camera-scenario');
  const status = document.getElementById('camera-status');
  const message = document.getElementById('camera-message');
  const angleLabel = document.getElementById('camera-angle');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!ctx) { status.textContent = '3D view unavailable in this browser'; return; }
  const V = (x,y,z) => [x,y,z];
  const sub = (a,b) => a.map((v,i) => v-b[i]);
  const dot = (a,b) => a.reduce((s,v,i) => s+v*b[i],0);
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const unit = a => {const l=Math.hypot(...a)||1;return a.map(v=>v/l);};
  const faces = [];
  const face = (p,color,kind='solid',stroke=null) => faces.push({p,color,kind,stroke});
  const line = (p,color,width=1) => faces.push({p,color,kind:'line',width});
  function box(x,y,z,w,h,l,color,kind='solid') {
    const a=[V(x-w/2,y-h/2,z-l/2),V(x+w/2,y-h/2,z-l/2),V(x+w/2,y+h/2,z-l/2),V(x-w/2,y+h/2,z-l/2)];
    const b=a.map(p=>V(p[0],p[1],p[2]+l));
    face(a,color,kind);face(b,color,kind);
    for(let i=0;i<4;i++) face([a[i],a[(i+1)%4],b[(i+1)%4],b[i]],color,kind);
  }
  const paint='#ad805b', glass='#394044', trim='#302a25', chrome='#bcac97', rubber='#272422';
  // Longitudinal body sections create the sculpted bonnet and shoulder line.
  const profile=[
    [-2.34,.83,1.04],[-2.16,.94,1.18],[-1.55,.98,1.24],[-.7,.96,1.25],
    [.55,.96,1.24],[1.5,.98,1.19],[2.15,.94,1.12],[2.36,.84,1.02]
  ];
  const zs=[...profile.map(v=>v[0])];
  for(const centre of [-1.48,1.48]) for(let i=0;i<=12;i++) zs.push(centre-.47+i*.94/12);
  const sections=[...new Set(zs)].sort((a,b)=>a-b).map(z=>{
    let j=0;while(j<profile.length-2 && profile[j+1][0]<z)j++;
    const a=profile[j],b=profile[j+1],t=(z-a[0])/(b[0]-a[0]);
    return [z,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
  });
  const rings=sections.map(([z,w,t])=>{
    let arch=.43;
    for(const centre of [-1.48,1.48]){
      const d=z-centre;if(Math.abs(d)<.46)arch=Math.max(arch,.43+Math.sqrt(.46*.46-d*d));
    }
    const bottom=Math.max(.46,arch),side=Math.max(.66,arch);
    return [V(-w*.80,bottom,z),V(-w,side,z),V(-w,t-.13,z),V(-w*.83,t,z),
      V(w*.83,t,z),V(w,t-.13,z),V(w,side,z),V(w*.80,bottom,z)];
  });
  face(rings[0],paint,'body');face(rings[rings.length-1],paint,'body');
  for(let j=0;j<rings.length-1;j++) for(let i=0;i<8;i++)
    face([rings[j][i],rings[j][(i+1)%8],rings[j+1][(i+1)%8],rings[j+1][i]],paint,'body');
  // Glasshouse, roof and pillars.
  const low=[V(-.81,1.22,-1.99),V(.81,1.22,-1.99),V(.81,1.22,.93),V(-.81,1.22,.93)];
  const high=[V(-.68,1.76,-1.61),V(.68,1.76,-1.61),V(.68,1.76,.36),V(-.68,1.76,.36)];
  face(high,trim,'roof');
  for(let i=0;i<4;i++){
    face([low[i],low[(i+1)%4],high[(i+1)%4],high[i]],glass,'glass');
    line([low[i],high[i]],'#b59a7c',2);
    line([low[i],low[(i+1)%4]],'#c7ac8d',1.6);
    line([high[i],high[(i+1)%4]],'#76604c',2);
  }
  for(const s of [-1,1]){
    for(const centre of [-1.48,1.48]){
      for(let i=0;i<20;i++){
        const a=-.03+i*(Math.PI+.06)/20,b=-.03+(i+1)*(Math.PI+.06)/20;
        const pt=(t,r)=>V(s*.992,.43+Math.sin(t)*r,centre+Math.cos(t)*r);
        face([pt(a,.46),pt(b,.46),pt(b,.515),pt(a,.515)],'#49392d','metal');
      }
    }
    for(const z of [-1.12,-.22]){
      line([V(s*.812,1.23,z),V(s*.686,1.76,z-.08)],'#2b2723',5);
    }
    line([V(s*.69,1.82,-1.48),V(s*.69,1.84,.22)],'#aa947c',3);
    line([V(s*.97,.67,-1.94),V(s*.97,.67,1.88)],'#594638',2);
    for(const z of [-1.13,-.22,.94]){
      line([V(s*.963,.66,z),V(s*.972,1.10,z),V(s*.82,1.23,z)],'#604633',1);
    }
    for(const z of [-.95,.22]) box(s*.971,1.10,z,.035,.038,.21,chrome,'metal');
    box(s*.98,1.30,.76,.22,.13,.25,paint,'body');
    box(s*.90,.47,0,.16,.07,2.12,trim,'metal');
  }
  // Grille, lamp signatures and bumper details.
  box(0,.83,2.365,1.22,.29,.035,trim,'metal');
  for(let i=-4;i<=4;i++) box(i*.125,.84,2.39,.025,.22,.024,'#a08a72','metal');
  box(0,.55,2.34,1.58,.10,.08,trim,'metal');
  for(const s of [-1,1]){
    box(s*.73,.99,2.33,.29,.15,.08,'#d9cab1','lamp');
    line([V(s*.60,1.03,2.39),V(s*.83,1.03,2.39),V(s*.85,.93,2.39)],'#fff0cf',3);
    box(s*.67,.99,-2.32,.35,.21,.06,'#ae4e34','lamp');
    line([V(s*.50,1.05,-2.37),V(s*.81,1.05,-2.37),V(s*.81,.87,-2.37)],'#e18d66',3);
  }
  // Wheels are actual 3D cylinders with alloy rings and spokes.
  function wheel(s,z){
    const x=s*.91, y=.43, r=.40, n=32;
    const ring=(xx,rr)=>Array.from({length:n},(_,i)=>{
      const a=i*2*Math.PI/n;return V(xx,y+Math.cos(a)*rr,z+Math.sin(a)*rr);
    });
    const inner=ring(x-s*.13,r),outer=ring(x+s*.14,r);
    for(let i=0;i<n;i++) face([inner[i],inner[(i+1)%n],outer[(i+1)%n],outer[i]],rubber);
    face(outer,rubber);
    const detailStart=faces.length;
    const rim=ring(x+s*.146,.285),hub=ring(x+s*.15,.078);
    face(rim,'#776c5e','metal');
    face(ring(x+s*.152,.244),'#393630','metal');
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      line([V(x+s*.157,y+Math.cos(a)*.065,z+Math.sin(a)*.065),
        V(x+s*.157,y+Math.cos(a+.13)*.24,z+Math.sin(a+.13)*.24)],'#b7aa96',4);
    }
    face(hub,chrome,'metal');
    line([...ring(x+s*.15,.32),ring(x+s*.15,.32)[0]],'#544a3e',1);
    for(let i=detailStart;i<faces.length;i++)faces[i].wheelSide=s;
  }
  for(const s of [-1,1]) for(const z of [-1.48,1.48]) wheel(s,z);
  const exteriorCount=faces.length;
  // Underbody components are visible in the transparent-bonnet simulation.
  box(0,.42,0,1.47,.10,3.9,'#52483a','under');
  for(const x of [-.55,.55]) box(x,.34,0,.13,.10,3.65,'#77634c','under');
  for(const z of [-1.48,1.48]) box(0,.34,z,1.82,.12,.15,'#80735d','under');
  box(.14,.31,-.32,.12,.08,2.7,'#a19479','under');
  box(.14,.30,-1.6,.34,.13,.47,'#968367','under');
  const exterior=faces.slice(0,exteriorCount), underside=faces.slice(exteriorCount);
  let angle=55,pitch=24,zoom=1,mode='360',scene='clear',frame=0,w=0,h=0,dpr=1,visible=true;
  const rad=Math.PI/180;
  const obstacles = {
    kerb:()=>box(-1.42,.13,-.9,.22,.26,2.2,'#91806b','solid'),
    bollard:()=>{
      box(.38,.045,3.04,.44,.09,.44,'#756452','solid');
      box(.38,.43,3.04,.20,.72,.20,'#ad6942','solid');
      box(.38,.61,3.04,.205,.10,.205,'#e0c49b','lamp');
    }
  };
  function requestDraw(){if(!frame && visible) frame=requestAnimationFrame(()=>{frame=0;draw();});}
  function draw(){
    if(!w||!h)return;
    ctx.clearRect(0,0,w,h);
    const a=angle*rad,p=pitch*rad,sa=Math.sin(a),ca=Math.cos(a),sp=Math.sin(p),cp=Math.cos(p);
    const right=V(ca,0,-sa),up=V(-sa*sp,cp,-ca*sp),dir=V(sa*cp,sp,ca*cp);
    const distance=8.8/zoom, focal=Math.min(w*1.06,h*1.90);
    function project(v){
      const q=sub(v,V(0,.78,0)),depth=distance-dot(q,dir),scale=focal/Math.max(depth,1);
      return [w/2+dot(q,right)*scale,h*.50-dot(q,up)*scale,depth];
    }
    function path(points){
      ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);
      points.slice(1).forEach(v=>ctx.lineTo(v[0],v[1]));
    }
    // Ground grid and soft contact shadow.
    for(let i=-7;i<=7;i++) for(const axis of [0,1]){
      const q=axis?[V(-7,0,i),V(7,0,i)]:[V(i,0,-7),V(i,0,7)];
      path(q.map(project));ctx.strokeStyle='rgba(200,160,119,'+(Math.abs(i)%2===0?.19:.10)+')';ctx.lineWidth=1;ctx.stroke();
    }
    const shadow=Array.from({length:48},(_,i)=>{
      const t=i*Math.PI/24;return project(V(Math.cos(t)*1.16,.012,Math.sin(t)*2.55));
    });
    path(shadow);ctx.closePath();ctx.fillStyle='rgba(20,13,9,.52)';ctx.fill();
    // Camera coverage is a schematic overlay, never a detection guarantee.
    if(mode==='540'){
      const border=[V(-1.17,.018,-2.55),V(1.17,.018,-2.55),V(1.17,.018,2.55),V(-1.17,.018,2.55)].map(project);
      path(border);ctx.closePath();ctx.fillStyle='rgba(215,174,119,.12)';ctx.fill();
      ctx.strokeStyle='#d4a874';ctx.setLineDash([5,5]);ctx.lineWidth=1.5;ctx.stroke();ctx.setLineDash([]);
    }
    if(scene==='blocked'){
      ctx.fillStyle='rgba(34,23,17,.9)';ctx.fillRect(0,0,w,h);
      ctx.fillStyle='#f0d7ba';ctx.textAlign='center';ctx.font='600 18px system-ui';ctx.fillText('Camera view unavailable',w/2,h/2-8);
      ctx.font='13px system-ui';ctx.fillText('Check surroundings directly',w/2,h/2+18);return;
    }
    let extra=[];
    if(obstacles[scene]){
      const start=faces.length;obstacles[scene]();extra=faces.splice(start);
    }
    const objects=[...exterior,...(mode==='540'?underside:[]),...extra];
    const ordered=objects.map(f=>{
      const p2=f.p.map(project);
      const detailBias=f.wheelSide && f.wheelSide*dir[0]>0 ? .25 : 0;
      return {...f,p2,depth:p2.reduce((s,v)=>s+v[2],0)/p2.length-detailBias};
    }).sort((a,b)=>b.depth-a.depth);
    const light=unit(V(-.45,.85,.35));
    for(const f of ordered){
      if(f.kind==='line'){
        path(f.p2);ctx.strokeStyle=f.color;ctx.lineWidth=f.width;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();continue;
      }
      const normal=unit(cross(sub(f.p[1],f.p[0]),sub(f.p[2],f.p[0])));
      const facing=dot(normal,dir)<0?normal.map(v=>-v):normal;
      const brightness=.65+.39*Math.max(0,dot(facing,light))+.08*Math.max(0,facing[1]);
      const hex=f.color.replace('#','');
      const rgb=[0,2,4].map(i=>Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*brightness)));
      const alpha=mode==='540' && ['body','glass','roof'].includes(f.kind)? .20 : 1;
      path(f.p2);ctx.closePath();
      if(f.kind==='body'||f.kind==='glass'){
        const grad=ctx.createLinearGradient(0,h*.18,0,h*.85);
        const shade=(factor)=>'rgba('+rgb.map(v=>Math.min(255,Math.round(v*factor))).join(',')+','+alpha+')';
        grad.addColorStop(0,shade(1.16));grad.addColorStop(.36,shade(1.04));
        grad.addColorStop(.49,shade(1.17));grad.addColorStop(.58,shade(.93));grad.addColorStop(1,shade(.72));
        ctx.fillStyle=grad;
      }else ctx.fillStyle='rgba('+rgb.join(',')+','+alpha+')';
      ctx.fill();
      if((f.kind==='body'||f.kind==='glass') && mode==='360'){
        ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.8;ctx.stroke();
      }
      if(f.kind!=='body' && f.kind!=='glass' && f.kind!=='roof'){
        ctx.strokeStyle='rgba('+rgb.join(',')+','+alpha+')';ctx.lineWidth=.55;ctx.stroke();
      }
    }
  }
  function resize(){
    const r=canvas.getBoundingClientRect();w=r.width;h=r.height;dpr=Math.min(window.devicePixelRatio||1,2);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);requestDraw();
  }
  function update(){
    const deg=((Math.round(angle)%360)+360)%360;
    angleLabel.textContent=deg+'°';
    presets.forEach(b=>b.setAttribute('aria-pressed',String(Math.abs(((deg-Number(b.dataset.angle)+540)%360)-180)<3)));
    requestDraw();
  }
  function setMode(m){
    mode=m;pitch=m==='540'?49:24;
    modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cameraMode===m)));
    status.textContent=scene==='blocked'?'Camera unavailable':m==='540'?'540° · Virtual bonnet':'Surround simulation · Clear';
    if(scene!=='clear'&&scene!=='blocked') status.textContent=m==='540'?'540° · Virtual bonnet':'Surround simulation · Sample scene';
    requestDraw();
  }
  modes.forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.cameraMode)));
  presets.forEach(b=>b.addEventListener('click',()=>{angle=Number(b.dataset.angle);update();}));
  function changeZoom(n){zoom=Math.max(.72,Math.min(1.35,n));requestDraw();}
  document.getElementById('camera-minus').addEventListener('click',()=>changeZoom(zoom-.12));
  document.getElementById('camera-plus').addEventListener('click',()=>changeZoom(zoom+.12));
  document.getElementById('camera-reset').addEventListener('click',()=>{
    angle=55;zoom=1;scenario.value='clear';scenario.dispatchEvent(new Event('change'));setMode('360');update();
  });
  scenario.addEventListener('change',()=>{
    scene=scenario.value;viewport.classList.toggle('is-blocked',scene==='blocked');
    const copy={
      clear:'Sample scene · Surround view available. Check surroundings directly.',
      kerb:'Sample kerb near the left rear wheel. Select Left for a closer view.',
      bollard:'Sample bollard ahead. Select Front to inspect the forward view.',
      blocked:'Camera unavailable · Previous imagery is hidden. Stop safely and check the surroundings directly.'
    };
    message.textContent=copy[scene];
    if(scene==='kerb') angle=270;
    if(scene==='bollard') angle=0;
    setMode(mode);update();
  });
  let pointer=null,lastX=0,lastY=0;
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0||scene==='blocked')return;
    pointer=e.pointerId;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(pointer);
  });
  canvas.addEventListener('pointermove',e=>{
    if(e.pointerId!==pointer)return;
    angle-=(e.clientX-lastX)*.48;pitch=Math.max(12,Math.min(72,pitch+(e.clientY-lastY)*.28));
    lastX=e.clientX;lastY=e.clientY;update();
  });
  const release=()=>{pointer=null;};
  canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('lostpointercapture',release);
  canvas.addEventListener('keydown',e=>{
    const actions={ArrowLeft:()=>angle-=15,ArrowRight:()=>angle+=15,ArrowUp:()=>pitch=Math.min(72,pitch+5),ArrowDown:()=>pitch=Math.max(12,pitch-5),'+':()=>changeZoom(zoom+.12),'-':()=>changeZoom(zoom-.12)};
    if(actions[e.key]){e.preventDefault();actions[e.key]();update();}
  });
  if('ResizeObserver' in window) new ResizeObserver(resize).observe(viewport);
  else window.addEventListener('resize',resize);
  if('IntersectionObserver' in window) new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;if(visible)requestDraw();
  }).observe(viewport);
  resize();update();
})();
