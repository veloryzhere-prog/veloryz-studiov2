import * as THREE from 'three';
import { doorGlance } from './upstream/itom/door-glance.js';
import { motionPermitted } from './section-techniques.js';
import { canRunHeavyMotion } from './motion-budget.js';

const route = document.querySelector('.corridor');
if (route) {
  const {ScrollTrigger,VeloryzMotionClock,gsap} = window;
  gsap.registerPlugin(ScrollTrigger);
  VeloryzMotionClock.subscribeScroll(ScrollTrigger.update);
  const frame = route.querySelector('.corridor-frame');
  const canvas = frame.querySelector('canvas');
  const preview = frame.querySelector('.corridor-preview');
  const choices = [...route.querySelectorAll('[data-room-slide]')];
  const position = route.querySelector('.corridor-position');
  const visit = route.querySelector('.corridor-visit');
  const rooms = choices.map((button,i)=>({ z:-15-i*12,side:i%2===0?-1:1,button }));
  const cameraKey=Symbol('corridor frame');
  let selected=0, cameraZ=-4, goal=cameraZ, point=0, swipe, manualY;
  let scene;
  let visible=false;

  function draw() {
    if (!visible || !scene) return;
    cameraZ += (goal-cameraZ)*(motionPermitted()?.09:1);
    scene.draw(cameraZ, doorGlance(cameraZ,rooms) + point*.13);
    if (Math.abs(cameraZ-goal)>.007) VeloryzMotionClock.request(cameraKey,draw);
  }
  function select(index,fromScroll=false) {
    selected=Math.max(0,Math.min(rooms.length-1,index));
    const room=rooms[selected];
    for(const [i,option] of choices.entries()) option.setAttribute('aria-pressed',String(i===selected));
    const {image,title,href}=room.button.dataset;
    preview.src=image;
    preview.alt=title+' source preview';
    position.textContent=title;
    visit.href=href;
    if(!fromScroll) {goal=room.z+6;manualY=scrollY;}
    VeloryzMotionClock.request(cameraKey, draw);
  }
  choices.forEach((option,index)=>option.addEventListener('click',()=>select(index)));
  for (const button of route.querySelectorAll('[data-room-step]')) button.addEventListener('click',()=>select(selected+Number(button.dataset.roomStep)));
  frame.addEventListener('pointerdown',event=>{ if (event.button===0) swipe={id:event.pointerId,x:event.clientX,y:event.clientY}; });
  frame.addEventListener('pointerup',event=>{
    if(swipe?.id !== event.pointerId) return;
    const dx=event.clientX-swipe.x;
    if(Math.abs(dx)>32 && Math.abs(dx)>Math.abs(event.clientY-swipe.y)*1.2) select(selected+(dx<0?1:-1));
    swipe=null;
  });
  frame.addEventListener('pointercancel',()=>{swipe=null;});
  frame.addEventListener('pointermove',event=>{
    if(event.pointerType!=='mouse'||!motionPermitted()) return;
    const box=frame.getBoundingClientRect();
    point=(event.clientX-box.left)/box.width*2-1;
    VeloryzMotionClock.request(cameraKey,draw);
  },{passive:true});
  frame.addEventListener('pointerleave',()=>{point=0;VeloryzMotionClock.request(cameraKey,draw);});
  frame.addEventListener('keydown',event=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    select(selected+(['ArrowRight','ArrowDown'].includes(event.key)?1:-1));
  });
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if (visible) VeloryzMotionClock.request(cameraKey,draw);
    else VeloryzMotionClock.cancel(cameraKey);
  }).observe(frame);
  select(0,true);

  if (canRunHeavyMotion()) {
    let last=-1;
    ScrollTrigger.create({
      trigger:route,start:'top 95%',end:'bottom 40%',
      onUpdate(trigger){
        if (!visible || (manualY!==undefined && Math.abs(scrollY-manualY)<85)) return;
        goal=-4-trigger.progress*43;
        const index=Math.min(3,Math.floor(trigger.progress*4));
        if(index!==last){last=index;select(index,true);}
        VeloryzMotionClock.request(cameraKey,draw);
      },
    });
  }

  function galleryScene() {
    const gl=canvas.getContext('webgl2',{antialias:true,powerPreference:'low-power'});
    if(!gl) return;
    const render=new THREE.WebGLRenderer({canvas,context:gl,antialias:true});
    render.setPixelRatio(Math.min(devicePixelRatio,1.45));
    render.outputColorSpace=THREE.SRGBColorSpace;
    const world=new THREE.Scene();
    world.background=new THREE.Color('#21142c');
    world.fog=new THREE.Fog('#21142c',26,66);
    const camera=new THREE.PerspectiveCamera(54,1,.05,90);
    const lamp=new THREE.HemisphereLight('#ebd4fb','#331e44',2.15);
    world.add(lamp);
    const wall=new THREE.MeshStandardMaterial({color:'#5b4268',roughness:.82});
    const floor=new THREE.MeshStandardMaterial({color:'#473351',roughness:.64});
    const brass=new THREE.MeshStandardMaterial({color:'#d99973',metalness:.36,roughness:.45});
    function plane(w,h,material,x,y,z,rx=0,ry=0){
      const model=new THREE.Mesh(new THREE.PlaneGeometry(w,h),material);
      model.position.set(x,y,z);model.rotation.set(rx,ry,0);world.add(model);return model;
    }
    plane(9,76,floor,0,0,-32,-Math.PI/2);
    plane(9,6,wall,0,3,-70);
    plane(76,6,wall,-4.5,3,-32,0,Math.PI/2);
    plane(76,6,wall,4.5,3,-32,0,-Math.PI/2);
    const loader=new THREE.TextureLoader();
    for(const {z,side,button} of rooms){
      const pic=new THREE.MeshBasicMaterial({color:'#c2a4cf'});
      const angle=-side*Math.PI/2;
      plane(6.1,3.55,brass,side*4.42,2.65,z,0,angle);
      plane(5.95,3.36,pic,side*4.39,2.65,z,0,angle);
      for(const x of [-3.7,3.7]) plane(.06,11,brass,x,.035,z,-Math.PI/2);
      loader.load(button.dataset.image,texture=>{
        texture.colorSpace=THREE.SRGBColorSpace;pic.map=texture;pic.color.set('#fff');pic.needsUpdate=true;
        VeloryzMotionClock.request(cameraKey,draw);
      },undefined,()=>{});
    }
    const resize=new ResizeObserver(()=>{
      const width=frame.clientWidth,height=frame.clientHeight;
      if(!width||!height) return;
      render.setSize(width,height,false);
      camera.aspect=width/height;camera.updateProjectionMatrix();
      VeloryzMotionClock.request(cameraKey,draw);
    });
    resize.observe(frame);
    return {draw(z,turn){
      if(gl.isContextLost()) return;
      camera.position.set(0,2.1,z);
      camera.rotation.set(-.025,-turn,0);
      render.render(world,camera);
    }};
  }
  try {
    scene=location.protocol!=='file:' && canRunHeavyMotion() && galleryScene();
    if(scene) frame.classList.add('corridor-webgl');
  } catch(error) { console.warn('Corridor preview:',error); }
  canvas.addEventListener('webglcontextlost',()=>frame.classList.remove('corridor-webgl'),{once:true});
}
