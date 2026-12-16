(() => {
  const viewer=document.getElementById('surround-canvas');
  if(!viewer)return;
  const frame=document.getElementById('vehicle-frame');
  const viewport=document.getElementById('surround-viewport');
  const modes=[...document.querySelectorAll('[data-camera-mode]')];
  const presets=[...document.querySelectorAll('[data-angle]')];
  const scenario=document.getElementById('camera-scenario');
  const status=document.getElementById('camera-status');
  const message=document.getElementById('camera-message');
  const angleLabel=document.getElementById('camera-angle');
  const diagram=viewer.querySelector('.bonnet-diagram');
  const unavailable=viewer.querySelector('.camera-unavailable');
  const photo=viewer.querySelector('.vehicle-photo');
  const count=39;
  let angle=55,zoom=1,mode='360',scene='clear',pointer=null,lastX=0;
  const path=n=>'assets/7xo/frame-'+String((n+count)%count).padStart(2,'0')+'.jpg';
  const cache=new Map();
  function warm(n){
    n=(n+count)%count;
    if(cache.has(n))return;
    const image=new Image();image.src=path(n);cache.set(n,image);
  }
  function update(){
    const deg=((angle%360)+360)%360;
    const n=Math.round(deg/360*count)%count;
    const src=path(n);
    if(!frame.src.endsWith(src))frame.src=src;
    frame.style.transform='scale('+zoom+')';
    angleLabel.textContent=Math.round(deg)+'°';
    presets.forEach(b=>{
      const diff=Math.abs(((deg-Number(b.dataset.angle)+540)%360)-180);
      b.setAttribute('aria-pressed',String(diff<3));
    });
    warm(n+1);warm(n+2);warm(n-1);warm(n-2);
  }
  function setMode(m){
    mode=m;
    viewport.classList.toggle('is-bonnet',m==='540');
    diagram.hidden=m!=='540'||scene==='blocked';
    modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cameraMode===m)));
    status.textContent=scene==='blocked'?'Camera unavailable':m==='540'?'540° · Virtual bonnet schematic':'XUV 7XO · Exterior photo spin';
  }
  modes.forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.cameraMode)));
  presets.forEach(b=>b.addEventListener('click',()=>{angle=Number(b.dataset.angle);update();}));
  function changeZoom(n){zoom=Math.max(1,Math.min(1.65,n));update();}
  document.getElementById('camera-minus').addEventListener('click',()=>changeZoom(zoom-.15));
  document.getElementById('camera-plus').addEventListener('click',()=>changeZoom(zoom+.15));
  document.getElementById('camera-reset').addEventListener('click',()=>{
    angle=55;zoom=1;scenario.value='clear';scenario.dispatchEvent(new Event('change'));setMode('360');update();
  });
  scenario.addEventListener('change',()=>{
    scene=scenario.value;
    viewport.classList.toggle('is-blocked',scene==='blocked');
    photo.hidden=scene==='blocked';unavailable.hidden=scene!=='blocked';
    viewer.querySelector('.diagram-obstacle').setAttribute('visibility',scene==='kerb'?'visible':'hidden');
    viewer.querySelector('.diagram-bollard').setAttribute('visibility',scene==='bollard'?'visible':'hidden');
    const copy={
      clear:'Sample scene · Check surroundings directly.',
      kerb:'Sample kerb near the left rear wheel. The 540° schematic marks its position.',
      bollard:'Sample bollard ahead. The 540° schematic marks its position.',
      blocked:'Camera unavailable · Previous imagery is hidden. Stop safely and check the surroundings directly.'
    };
    message.textContent=copy[scene];
    if(scene==='kerb'){angle=270;setMode('540');}
    if(scene==='bollard'){angle=0;setMode('540');}
    setMode(mode);update();
  });
  viewer.addEventListener('pointerdown',e=>{
    if(e.button!==0||scene==='blocked')return;
    pointer=e.pointerId;lastX=e.clientX;viewer.setPointerCapture(pointer);
  });
  viewer.addEventListener('pointermove',e=>{
    if(e.pointerId!==pointer)return;
    angle-=(e.clientX-lastX)*.65;lastX=e.clientX;update();
  });
  const release=()=>{pointer=null;};
  viewer.addEventListener('pointerup',release);
  viewer.addEventListener('pointercancel',release);
  viewer.addEventListener('lostpointercapture',release);
  viewer.addEventListener('keydown',e=>{
    const actions={ArrowLeft:()=>angle-=360/count,ArrowRight:()=>angle+=360/count,'+':()=>changeZoom(zoom+.15),'-':()=>changeZoom(zoom-.15)};
    if(actions[e.key]){e.preventDefault();actions[e.key]();update();}
  });
  frame.addEventListener('error',()=>{status.textContent='Exterior image unavailable · Reset to retry';});
  setMode('360');update();
})();
