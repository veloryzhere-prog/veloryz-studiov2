import * as THREE from 'three';
import { vertex, wakeFragment } from './shaders/veloryz-field.js';
import { motionPermitted } from './section-techniques.js';

// The studio shader uses a layered, pointer-driven treatment inspired by GIATS.
export function mountField(host, canvas, isHero) {
  if (!host || !canvas) return;
  const slider = isHero ? null : document.querySelector('[data-field-intensity]');
  const pointer = new THREE.Vector2();
  const history = Array.from({length:6},()=>new THREE.Vector2());
  const clock = window.VeloryzMotionClock;
  const token = Symbol('light field');
  let active = false;
  let gpu;
  function setPoint(event) {
    const bounds=host.getBoundingClientRect();
    const x=(event.clientX-bounds.left)/Math.max(1,bounds.width);
    const y=(event.clientY-bounds.top)/Math.max(1,bounds.height);
    pointer.set(x*2-1,(1-y)*2-1);
    host.style.setProperty('--field-x',(100*x).toFixed(2)+'%');
    host.style.setProperty('--field-y',(100*y).toFixed(2)+'%');
    if (gpu && active) clock.request(token,loop);
  }
  host.addEventListener('pointermove',setPoint,{passive:true});
  slider?.addEventListener('input',()=>{
    host.style.setProperty('--field-opacity',String(Number(slider.value)/100));
    if(gpu && active) clock.request(token,loop);
  });
  if (location.protocol==='file:' || (isHero && (!motionPermitted() || !matchMedia('(hover:hover)').matches))) return;
  function loop(time) {
    if (!active || !gpu) return;
    gpu.draw(time);
    if (motionPermitted() && !isHero) clock.request(token,loop);
  }
  const watch = new IntersectionObserver(([entry])=>{
    active=entry.isIntersecting;
    if(!active) {clock.cancel(token);return;}
    if(!gpu) {
      try {gpu=createRenderer();}
      catch {gpu=null;}
    }
    if(gpu) clock.request(token,loop);
  });
  watch.observe(host);
  function createRenderer() {
    const context=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:false,powerPreference:'low-power'});
    if(!context) {watch.disconnect();return null;}
    const renderer=new THREE.WebGLRenderer({canvas,context,alpha:true,premultipliedAlpha:false});
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,isHero?1.1:1.4));
    const camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,10);
    camera.position.z=1;
    const scene=new THREE.Scene();
    const uniforms={viewport:{value:new THREE.Vector2(1,1)},pointer:{value:new THREE.Vector2()},time:{value:0},wake:{value:history}};
    const material=new THREE.ShaderMaterial({vertexShader:vertex,fragmentShader:wakeFragment,uniforms,transparent:isHero});
    if(isHero) material.fragmentShader=wakeFragment.replace('gl_FragColor = vec4(color, 1.);','gl_FragColor = vec4(color, .42 * smoothstep(.08,.72,length(color)));');
    scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),material));
    const size=new ResizeObserver(()=>{
      const {clientWidth:w,clientHeight:h}=host;
      if(!w||!h)return;
      renderer.setSize(w,h,false);uniforms.viewport.value.set(w,h);
      if(active)clock.request(token,loop);
    });
    size.observe(host);
    host.classList.add('high-fidelity');
    canvas.addEventListener('webglcontextlost',()=>{gpu=null;size.disconnect();watch.disconnect();host.classList.remove('high-fidelity');},{once:true});
    return {draw(time){
      uniforms.time.value=motionPermitted()?time*.001:0;
      uniforms.pointer.value.lerp(pointer,isHero?.31:.14);
      for(const [i,mark] of history.entries()) mark.lerp(i?history[i-1]:pointer,.22-i*.017);
      renderer.render(scene,camera);
    }};
  }
}
