import { renderModel } from './logo-renderer.js';
import { createKeyInput } from './upstream/naresh/input.ts';
import { motionPermitted } from './section-techniques.js';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const { gsap } = window;
const visible = (node, enter, leave) => {
  new IntersectionObserver(([entry]) => entry.isIntersecting ? enter() : leave()).observe(node);
};

export function modelStage(holder, { controlled = false, isHero = false } = {}) {
  const canvas = $('[data-model-canvas]',holder);
  const fallback = $('img',holder);
  const status = $('[data-model-status]');
  const buttonKeys = $$('[data-camera]');
  const keyMap = ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'];
  const input = createKeyInput(keyMap.map(shortcut=>({nodeId:shortcut,skill:{shortcut}})),keyMap.length);
  const initial = { yaw:-.21, pitch:-.08, radius:7.9 };
  const goal = {...initial};
  const actual = {...initial};
  let model, view = false, dragging, started = false;

  const frame = time => {
    if (!view) return;
    for (const key of Object.keys(goal)) actual[key] += (goal[key]-actual[key]) * (motionPermitted() ? .16 : 1);
    const idle = motionPermitted() && !dragging ? Math.sin(time*.72)*.22 : 0;
    holder.style.setProperty('--object-yaw',`${Math.sin(actual.yaw+idle)*56}deg`);
    holder.style.setProperty('--object-pitch',`${actual.pitch*65}deg`);
    holder.style.setProperty('--object-scale',String(7.9/actual.radius));
    if (model) model.draw(actual.radius,actual.pitch,actual.yaw+idle,time);
  };
  visible(holder,async ()=>{
    view = true;
    if (started) return;
    started = true;
    try { model = await renderModel(canvas,isHero); } catch (error) { console.warn('Official logo:',error); }
    holder.classList.toggle('has-model',Boolean(model));
    if (status) status.textContent = model ? '3D mark ready' : 'Interactive mark ready';
    canvas.addEventListener('webglcontextlost',()=>{ model=null;holder.classList.remove('has-model');if(status) status.textContent='Interactive mark ready'; },{once:true});
    frame(0);
  },()=>{view=false;});
  gsap.ticker.add(frame);
  function apply(key) {
    if (key==='Home') Object.assign(goal,initial);
    if (key==='ArrowLeft') goal.yaw-=.28;
    if (key==='ArrowRight') goal.yaw+=.28;
    if (key==='ArrowUp') goal.radius=Math.max(4.8,goal.radius-.65);
    if (key==='ArrowDown') goal.radius=Math.min(11,goal.radius+.65);
  }
  if (controlled) holder.addEventListener('keydown',event=>{
    if (!keyMap.includes(event.key)) return;
    event.preventDefault();
    input.press('keyboard:'+event.key,event.key);
  });
  holder.addEventListener('keyup',event=>input.release('keyboard:'+event.key));
  holder.addEventListener('blur',()=>input.releaseAll?.());
  input.subscribe((key,pressed)=>{ if(pressed) apply(key.nodeId); });
  buttonKeys.forEach(button=>{
    button.addEventListener('pointerdown',event=>input.press('pointer:'+event.pointerId,button.dataset.camera));
    button.addEventListener('click',event=>{ if (event.detail===0) apply(button.dataset.camera); });
  });
  for (const type of ['pointerup','pointercancel']) window.addEventListener(type,event=>input.release('pointer:'+event.pointerId));
  holder.addEventListener('pointerdown',event=>{
    if (event.button!==0) return;
    dragging = {id:event.pointerId,x:event.clientX,y:event.clientY,yaw:goal.yaw,pitch:goal.pitch};
    holder.setPointerCapture(event.pointerId);
  });
  holder.addEventListener('pointermove',event=>{
    if (dragging?.id !== event.pointerId) return;
    goal.yaw=dragging.yaw+(event.clientX-dragging.x)*.016;
    goal.pitch=Math.max(-.6,Math.min(.6,dragging.pitch+(event.clientY-dragging.y)*.012));
  });
  for (const ending of ['pointerup','pointercancel','lostpointercapture']) holder.addEventListener(ending,()=>{dragging=null;});
  fallback.draggable=false;
}
