(()=>{var{gsap:ze,ScrollTrigger:qe,Flip:Ne,SplitText:Ue}=window,Te=matchMedia("(prefers-reduced-motion: reduce)"),ie=()=>window.StudioMotion?.enabled?.()??(!Te.matches&&document.documentElement.dataset.motion!=="paused");function O(t,a,n,e){let i=n.getBoundingClientRect();t.width=Math.round(i.width*e),t.height=Math.round(i.height*e);let o=t.getContext("2d");o.setTransform(e,0,0,e,0,0),o.fillStyle=getComputedStyle(a).backgroundColor,o.fillRect(0,0,i.width,i.height);let l=document.createTreeWalker(a,NodeFilter.SHOW_TEXT),v=document.createRange();for(let h=l.nextNode();h;h=l.nextNode()){let s=h.textContent.trim();if(!s)continue;let r=getComputedStyle(h.parentElement);o.font=`${r.fontWeight} ${r.fontSize} ${r.fontFamily}`,o.fillStyle=r.color,v.selectNodeContents(h);let u=v.getBoundingClientRect();o.fillText(s,u.left-i.left,u.top-i.top+o.measureText(s).fontBoundingBoxAscent)}}var B=`#version 300 es
const vec2 corners[3] = vec2[](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
void main() {
  gl_Position = vec4(corners[gl_VertexID], 0.0, 1.0);
}`;function z(t){let a=document.createElement("canvas");a.className="look__canvas",a.setAttribute("aria-hidden","true");let n=a.getContext("webgl2",{antialias:!1});if(!n)throw new Error("WebGL 2 is not available");return t.querySelector(".look__img").after(a),n}function q(t,a,n){let e=t.createProgram();for(let[i,o]of[[t.VERTEX_SHADER,a],[t.FRAGMENT_SHADER,n]]){let l=t.createShader(i);if(t.shaderSource(l,o),t.compileShader(l),!t.getShaderParameter(l,t.COMPILE_STATUS))throw new Error(t.getShaderInfoLog(l));t.attachShader(e,l)}if(t.linkProgram(e),!t.getProgramParameter(e,t.LINK_STATUS))throw new Error(t.getProgramInfoLog(e));return e}function N(t,a){let n={},e=t.getProgramParameter(a,t.ACTIVE_UNIFORMS);for(let i=0;i<e;i++){let{name:o}=t.getActiveUniform(a,i);n[o.replace(/\[0\]$/,"")]=t.getUniformLocation(a,o)}return n}function _(t,a,n,{mipmaps:e=!1,tex:i=t.createTexture()}={}){return t.activeTexture(t.TEXTURE0+a),t.bindTexture(t.TEXTURE_2D,i),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!0),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,n),e&&t.generateMipmap(t.TEXTURE_2D),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,e?t.LINEAR_MIPMAP_LINEAR:t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),i}function ae(t,a,{data:n,w:e,h:i},{channels:o=1,tex:l=t.createTexture()}={}){t.activeTexture(t.TEXTURE0+a),t.bindTexture(t.TEXTURE_2D,l),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!1);let[v,h]=o===2?[t.RG16F,t.RG]:[t.R16F,t.RED];return t.texImage2D(t.TEXTURE_2D,0,v,e,i,0,h,t.FLOAT,n),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),l}var W=matchMedia("(prefers-reduced-motion: reduce)").matches?0:1,fe={left:[1,0,0],right:[-1,0,1],top:[0,-1,1],bottom:[0,1,0]};function $(t,a){let n=t.getBoundingClientRect(),e=gsap.utils.clamp(0,1,(a.clientX-n.left)/n.width),i=gsap.utils.clamp(0,1,(a.clientY-n.top)/n.height),o={left:e,right:1-e,top:i,bottom:1-i},l=Object.keys(o).reduce((v,h)=>o[h]<o[v]?h:v);return{x:e,y:i,side:l}}var pe=({x:t,y:a},n)=>({left:t,right:1-t,top:a,bottom:1-a})[n];function V(t,{duration:a,ease:n,easeReverse:e=n,start:i,update:o}){let l={p:0},v=!1,h=gsap.to(l,{p:1,duration:a*W,ease:n,easeReverse:e,paused:!0,onUpdate:o,onComplete:o,onReverseComplete:o}),s=u=>{v=!0,l.p===0&&i?.(u),h.play()},r=()=>{v=!1,h.reverse()};return t.addEventListener("pointerenter",u=>u.pointerType!=="touch"&&s(u)),t.addEventListener("pointerleave",u=>u.pointerType!=="touch"&&r()),t.addEventListener("pointerup",u=>{u.pointerType==="touch"&&(v?r():s(u))}),l}var I={duration:1.3,ease:"power3.out",easeReverse:"power3.out",edge:25,bend:.9,pull:44,pullBend:.65,fringe:.64,dome:.1,wobble:.1},Ee=`#version 300 es
precision highp float;

uniform sampler2D uPhoto; // the photograph, mipmapped
uniform sampler2D uCard; // the card, painted from the page
uniform vec2 uResolution;
uniform float uPixel; // canvas pixels to a CSS pixel
uniform vec2 uCenter; // the glass's middle, in CSS pixels, y up
uniform vec2 uHalf; // its half width and half height, the same
uniform float uRound; // how square it is: 2, a circle; higher, a squarer tile with round corners
uniform vec4 uBend; // how far in from the edge the glass bends the card and how strongly, then how far out it pulls the photograph in and how strongly
uniform float uFringe;
uniform float uDome; // how much the card is magnified now, 0 to 1
uniform float uWobble; // how much the outline wobbles now
uniform float uPhase;

out vec4 color;

// How far a point (CSS pixels) is outside the glass: below 0 inside it, and
// the outward direction of its outline there.
float glass(vec2 p, out vec2 outward) {
  vec2 q = p - uCenter;
  float angle = atan(q.y, q.x);
  vec2 half_ = uHalf * (1.0 + uWobble * (0.6 * sin(3.0 * angle + uPhase) + 0.4 * sin(5.0 * angle - 1.3 * uPhase)));
  vec2 a = max(abs(q / half_), vec2(1e-6));
  float g = pow(pow(a.x, uRound) + pow(a.y, uRound), 1.0 / uRound);
  vec2 grad = sign(q) * pow(a, vec2(uRound - 1.0)) * pow(g, 1.0 - uRound) / half_;
  float l = max(length(grad), 1e-6);
  outward = grad / l;
  return (g - 1.0) / l;
}

void main() {
  vec2 size = uResolution / uPixel;
  vec2 p = gl_FragCoord.xy / uPixel;
  float aa = 0.75 / uPixel;

  vec2 outward;
  float sd = glass(p, outward);
  float inside = 1.0 - smoothstep(-aa, aa, sd);

  // Inside: the card, magnified about the middle by the dome, and near the
  // edge seen from further in, most at the edge itself, so it's drawn out
  // towards it.
  float x = clamp(-sd / uBend.x, 0.0, 1.0); // 0 at the edge, 1 where the bending stops
  float off = -uBend.y * uBend.x * (1.0 - x) * (1.0 - x);

  // Outside: the photograph near the edge seen from further out, so it's
  // pulled in towards the drop; no bending beyond uBend.z, where the page's
  // own photograph shows.
  float y = clamp(sd / uBend.z, 0.0, 1.0); // 0 at the edge, 1 where the pull stops
  off = mix(off, uBend.w * uBend.z * (1.0 - y) * (1.0 - y), 1.0 - inside);

  // Red bends a little more than blue, so the colours split where it bends.
  vec3 c;
  for (int k = 0; k < 3; k++) {
    vec2 q = p + outward * off * (1.0 + uFringe * float(1 - k));
    vec3 card = texture(uCard, (uCenter + (q - uCenter) * (1.0 - uDome)) / size).rgb;
    vec3 photo = texture(uPhoto, q / size).rgb;
    c[k] = mix(photo, card, inside)[k];
  }

  // A young drop is a little milky.
  c = mix(c, vec3(1.0), 0.1 * uDome * inside);
  color = vec4(c, 1.0) * max(inside, 1.0 - step(1.0, y));
}`;function be(t){let a=t.querySelector(".look__img"),n=t.querySelector(".look__card"),e=z(t),i=q(e,B,Ee);e.useProgram(i);let o=N(e,i);_(e,0,a,{mipmaps:!0});let l=document.createElement("canvas"),v=e.createTexture();e.uniform1i(o.uPhoto,0),e.uniform1i(o.uCard,1),e.uniform1f(o.uFringe,I.fringe);let h={width:1,height:1},s=5,r=()=>{e.clear(e.COLOR_BUFFER_BIT);let{p:c}=u;if(c===0)return;let{width:d,height:m}=h,E=2**(1/s),f=[.5*d*E+I.edge+2,.5*m*E+I.edge+2],L=Math.min(...f)*c,T=[gsap.utils.interpolate(L,f[0],c*c),gsap.utils.interpolate(L,f[1],c*c)],R=Math.min(1,Math.min(...T)/I.pull);e.uniform2f(o.uCenter,d/2,m/2),e.uniform2f(o.uHalf,...T),e.uniform4f(o.uBend,I.edge*R,I.bend,I.pull*R,I.pullBend),e.uniform1f(o.uRound,gsap.utils.interpolate(2,s,c)),e.uniform1f(o.uDome,I.dome*(1-c)),e.uniform1f(o.uWobble,I.wobble*Math.sin(Math.PI*c)),e.uniform1f(o.uPhase,gsap.ticker.time*2),e.drawArrays(e.TRIANGLES,0,3)},u=V(t,{duration:I.duration,ease:I.ease,easeReverse:I.easeReverse,update:r});new ResizeObserver(()=>{let{width:c,height:d}=t.getBoundingClientRect();h={width:c,height:d};let m=Math.min(devicePixelRatio,2);e.canvas.width=Math.round(c*m),e.canvas.height=Math.round(d*m),e.viewport(0,0,e.canvas.width,e.canvas.height),e.uniform2f(o.uResolution,e.canvas.width,e.canvas.height),e.uniform1f(o.uPixel,e.canvas.width/c),O(l,n,t,e.canvas.width/c),_(e,1,l,{tex:v}),r()}).observe(t)}function se(t){t.forEach(be)}function ne(t,a){let n=Math.round(a*t.naturalHeight/t.naturalWidth),e=document.createElement("canvas");e.width=a,e.height=n;let i=e.getContext("2d",{willReadFrequently:!0});i.drawImage(t,0,0,a,n);let o=i.getImageData(0,0,a,n).data,l=new Float32Array(a*n);for(let r=0;r<n;r++)for(let u=0;u<a;u++){let c=((n-1-r)*a+u)*4;l[r*a+u]=(.2126*o[c]+.7152*o[c+1]+.0722*o[c+2])/255}let v=l.slice().sort(),h=v[Math.floor(v.length*.02)],s=v[Math.floor(v.length*.98)];for(let r=0;r<l.length;r++)l[r]=gsap.utils.clamp(0,1,(l[r]-h)/(s-h));return{data:l,w:a,h:n}}function me(t,a,n,e){let i=Math.ceil(e*3),o=new Float32Array(2*i+1);for(let r=-i;r<=i;r++)o[r+i]=Math.exp(-(r*r)/(2*e*e));let l=o.reduce((r,u)=>r+u);o.forEach((r,u)=>o[u]=r/l);let v=(r,u,c,d,m,E)=>{for(let f=0;f<d;f++){let L=f*E;for(let T=0;T<c;T++){let R=0;for(let A=-i;A<=i;A++){let x=T+A<0?0:T+A>=c?c-1:T+A;R+=r[L+x*m]*o[A+i]}u[L+T*m]=R}}},h=new Float32Array(a*n),s=new Float32Array(a*n);return v(t,h,a,n,1,a),v(h,s,n,a,a,1),s}var Q={duration:1.4,ease:"power2.inOut",stagger:.1,smooth:6},ge=1.02,Se=gsap.parseEase(Q.ease),Ce=t=>[0,1,2].map(a=>{let n=e=>Se(gsap.utils.clamp(0,1,(e-a*Q.stagger)/(1-2*Q.stagger)));return t<=1?ge*n(t):-ge*(1-n(t-1))}),Re=`#version 300 es
precision highp float;

uniform sampler2D uPhoto; // the photograph
uniform sampler2D uTones; // its tones, blurred, 0 to 1
uniform sampler2D uCard; // the card, painted from the page
uniform vec2 uResolution;
uniform vec3 uSweep; // d = dot(uv, uSweep.xy) + uSweep.z: 0 on the side the pointer came in by, 1 on the far side
uniform vec3 uShift; // how far the lights, the mid-tones and the shadows have slid towards the far side, as a share of the look (below 0: still to come in from the near side)
uniform vec2 uCuts; // the tones where the layers divide: shadows below x, lights above y

out vec4 color;

// How much of the photograph at uv belongs to a layer: tones from lo to
// hi, cut smoothly. Each layer reaches a little way under the one above it
// (lights over mid-tones over shadows), so no thread of card shows along
// the cuts while the layers are in place.
float layer(vec2 uv, float lo, float hi) {
  float t = texture(uTones, uv).r;
  float w = max(fwidth(t), 1e-5);
  return smoothstep(lo - w, lo + w, t) * (1.0 - smoothstep(hi + w, hi + 3.0 * w, t));
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec3 lo = vec3(uCuts.y, uCuts.x, -1.0);
  vec3 hi = vec3(2.0, uCuts.y, uCuts.x);

  // Lights on top, then mid-tones, then shadows, then the card: each layer
  // shows the photograph from where it was before it slid.
  vec4 c = vec4(0.0);
  for (int k = 0; k < 3; k++) {
    vec2 src = uv - uShift[k] * uSweep.xy;
    float inside = step(0.0, src.x) * step(src.x, 1.0) * step(0.0, src.y) * step(src.y, 1.0);
    float m = layer(src, lo[k], hi[k]) * inside;
    c += (1.0 - c.a) * vec4(texture(uPhoto, src).rgb, 1.0) * m;
  }
  color = c + (1.0 - c.a) * vec4(texture(uCard, uv).rgb, 1.0);
}`;function _e(t){let a=t.querySelector(".look__img"),n=t.querySelector(".look__card"),e=z(t),i=q(e,B,Re);e.useProgram(i);let o=N(e,i);_(e,0,a,{mipmaps:!0});let l=document.createElement("canvas"),v=e.createTexture();e.uniform1i(o.uPhoto,0),e.uniform1i(o.uTones,1),e.uniform1i(o.uCard,2);let{data:h,w:s,h:r}=ne(a,240),u=me(h,s,r,Q.smooth);ae(e,1,{data:u,w:s,h:r});let c=u.slice().sort();e.uniform2f(o.uCuts,c[Math.floor(c.length/3)],c[Math.floor(c.length*2/3)]);let d={p:0},m=null,E=!1,f=()=>{e.clear(e.COLOR_BUFFER_BIT),d.p!==0&&(e.uniform3f(o.uShift,...Ce(d.p)),e.drawArrays(e.TRIANGLES,0,3))},L=()=>{d.p===2&&(d.p=0),d.p===0&&(m=null),f()},T=x=>{gsap.to(d,{p:x,duration:Q.duration*Math.abs(x-d.p)*W,ease:"none",overwrite:!0,onUpdate:f,onComplete:L})},R=x=>{E=!0,m||(m=$(t,x).side,e.uniform3f(o.uSweep,...fe[m])),T(1)},A=x=>{E=!1,m&&T(d.p<=1&&pe($(t,x),m)<=.5?0:2)};t.addEventListener("pointerenter",x=>x.pointerType!=="touch"&&R(x)),t.addEventListener("pointerleave",x=>x.pointerType!=="touch"&&A(x)),t.addEventListener("pointerup",x=>{x.pointerType==="touch"&&(E?A(x):R(x))}),new ResizeObserver(()=>{let{width:x,height:Y}=t.getBoundingClientRect(),X=Math.min(devicePixelRatio,2);e.canvas.width=Math.round(x*X),e.canvas.height=Math.round(Y*X),e.viewport(0,0,e.canvas.width,e.canvas.height),e.uniform2f(o.uResolution,e.canvas.width,e.canvas.height),O(l,n,t,e.canvas.width/x),_(e,2,l,{tex:v}),f()}).observe(t)}function ce(t){t.forEach(_e)}var H={duration:1,ease:"power1.inOut",bands:[6,14],settle:.3,deals:4,grain:3,redraws:30,scatter:.25,photo:.6},Pe=`#version 300 es
precision highp float;

uniform sampler2D uPhoto; // the photograph
uniform sampler2D uCard; // the card, painted from the page
uniform vec2 uResolution;
uniform float uPixel; // canvas pixels to a CSS pixel
uniform float uChanged; // how far the change has gone, 0 to 1
uniform vec2 uBands;
uniform float uSettle;
uniform float uGrain;
uniform float uScatter;
uniform float uPhotoShare;
uniform float uDeal; // which deal of the bands this is: changes CONFIG.deals times a second
uniform float uFrame; // which drawing of the grain: changes CONFIG.redraws times a second

out vec4 color;

// A random number from 0 to 1 for every point.
float random(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;

  // This band's moment, from its wide band and its narrow one: it breaks up
  // once the change has gone that far, and settles into the card uSettle
  // later. The last band settles just as the change ends.
  float r = mix(random(vec2(floor(uv.y * uBands.x), uDeal)), random(vec2(floor(uv.y * uBands.y), uDeal + 3.1)), 0.5);
  float breaks = r * (1.0 - uSettle);
  float since = (uChanged - breaks) / uSettle; // below 0, still the photograph; 0 to 1, broken; past 1, the card
  float changed = step(0.0, since) * step(0.001, uChanged);

  // The grain: each one takes its colour from somewhere near, from the
  // photograph or from the card, and more of them settle on the card's own
  // colour at their own place the longer the band has been broken.
  vec2 grain = floor(gl_FragCoord.xy / uPixel / uGrain);
  vec2 jump = (vec2(random(grain + uFrame * 1.31), random(grain - uFrame * 2.07 + 9.2)) - 0.5) * uScatter;
  vec2 from = clamp(uv + jump, 0.0, 1.0);
  float pick = random(grain + uFrame * 0.73 + 4.4);
  vec3 scrambled = pick < uPhotoShare ? texture(uPhoto, from).rgb : texture(uCard, from).rgb;
  float settled = step(random(grain + uFrame * 3.9 + 1.7), since);
  vec3 card = texture(uCard, uv).rgb;

  color = vec4(mix(scrambled, card, settled), 1.0) * changed;
}`;function Me(t){let a=t.querySelector(".look__img"),n=t.querySelector(".look__card"),e=z(t),i=q(e,B,Pe);e.useProgram(i);let o=N(e,i);_(e,0,a,{mipmaps:!0});let l=document.createElement("canvas"),v=e.createTexture();e.uniform1i(o.uPhoto,0),e.uniform1i(o.uCard,1),e.uniform2f(o.uBands,...H.bands),e.uniform1f(o.uSettle,H.settle),e.uniform1f(o.uGrain,H.grain),e.uniform1f(o.uScatter,H.scatter),e.uniform1f(o.uPhotoShare,H.photo);let h=()=>{e.uniform1f(o.uChanged,s.p),e.uniform1f(o.uDeal,Math.floor(gsap.ticker.time*H.deals)%97),e.uniform1f(o.uFrame,Math.floor(gsap.ticker.time*H.redraws)%97),e.drawArrays(e.TRIANGLES,0,3)},s=V(t,{duration:H.duration,ease:H.ease,update:h});new ResizeObserver(()=>{let{width:r,height:u}=t.getBoundingClientRect(),c=Math.min(devicePixelRatio,2);e.canvas.width=Math.round(r*c),e.canvas.height=Math.round(u*c),e.viewport(0,0,e.canvas.width,e.canvas.height),e.uniform2f(o.uResolution,e.canvas.width,e.canvas.height),e.uniform1f(o.uPixel,e.canvas.width/r),O(l,n,t,e.canvas.width/r),_(e,1,l,{tex:v}),h()}).observe(t)}function ue(t){t.forEach(Me)}var F={size:.14,tail:3,stiffness:60,damping:12,flick:900,gather:1.2,flow:.0012,flood:1,floodEase:"power1.inOut",drain:.6,gloss:.1,lens:30,frost:[0,5],shadow:.05},Z=16,Fe=`#version 300 es
precision highp float;

uniform sampler2D uPhoto; // the photograph, mipmapped
uniform sampler2D uCard; // the card, painted from the page: its see-through veil and its type
uniform vec2 uResolution;
uniform float uPixel; // canvas pixels to a CSS pixel
uniform vec3 uDrops[${Z}]; // each drop's centre and radius, in CSS pixels, y up
uniform int uCount;
uniform float uSettle; // 1 once the liquid has flooded the look and lies flat
uniform float uGloss;
uniform float uLens;
uniform float uShadow;
uniform vec2 uFrost;
uniform float uTexels; // the photograph's pixels to a CSS pixel

out vec4 color;

// The photograph frosted r CSS pixels wide at p: the average of a ring of
// points around it, each read from a mip level blurred about half as wide
// (each level is half as sharp as the one before), so the ring fills in.
vec3 frosted(vec2 p, vec2 size, float r) {
  float lod = max(0.0, log2(r * uTexels) - 1.0);
  vec3 c = textureLod(uPhoto, p / size, lod).rgb;
  for (int k = 0; k < 8; k++) {
    float a = float(k) * 0.7854;
    c += textureLod(uPhoto, (p + r * vec2(cos(a), sin(a))) / size, lod).rgb;
  }
  return c / 9.0;
}

void main() {
  vec2 p = gl_FragCoord.xy / uPixel;
  vec2 size = uResolution / uPixel;

  // How much liquid there is here: each drop adds r\xB2 / d\xB2, so drops that
  // come close bulge towards each other and merge with a neck. Above 1 is
  // liquid.
  float field = 0.0;
  for (int i = 0; i < ${Z}; i++) {
    if (i >= uCount) break;
    vec2 d = p - uDrops[i].xy;
    field += uDrops[i].z * uDrops[i].z / (dot(d, d) + 1.0);
  }
  float w = max(fwidth(field), 1e-4);
  float inside = smoothstep(1.0 - w, 1.0 + w, field);

  // Its surface: flat in the deep middle, curving down to the rim.
  float height = 1.0 - exp(-(field - 1.0) * 1.5);
  vec2 slope = vec2(dFdx(height), dFdy(height)) * uPixel; // per CSS pixel
  vec3 normal = normalize(vec3(-slope * 24.0 * (1.0 - uSettle), 1.0));

  // Through the glass: the photograph under the card's veil and type, all
  // bent near the rim where the surface curves, with a highlight from the
  // upper left. Clear as a blob, it frosts as it floods.
  vec2 seen = p + normal.xy * uLens * (1.0 - clamp(height, 0.0, 1.0));
  vec4 card = texture(uCard, clamp(seen / size, 0.0, 1.0));
  vec3 glass = mix(frosted(seen, size, mix(uFrost.x, uFrost.y, uSettle)), card.rgb, card.a);
  vec3 light = normalize(vec3(-0.5, 0.6, 0.65));
  float spec = pow(max(dot(normal, normalize(light + vec3(0.0, 0.0, 1.0))), 0.0), 60.0);
  glass += uGloss * spec * (1.0 - uSettle);

  // A faint shadow on the photograph just outside it.
  float shadow = uShadow * smoothstep(0.55, 1.0, field) * (1.0 - inside) * (1.0 - uSettle);

  color = vec4(glass, 1.0) * inside + vec4(0.0, 0.0, 0.0, shadow);
}`;function Le(t){let a=t.querySelector(".look__img"),n=t.querySelector(".look__card"),e=z(t),i=q(e,B,Fe);e.useProgram(i);let o=N(e,i);_(e,0,a,{mipmaps:!0});let l=document.createElement("canvas"),v=e.createTexture();e.uniform1i(o.uPhoto,0),e.uniform1i(o.uCard,1),e.uniform1f(o.uGloss,F.gloss),e.uniform1f(o.uLens,F.lens),e.uniform1f(o.uShadow,F.shadow),e.uniform2f(o.uFrost,...F.frost);let h={width:1,height:1},s={x:0,y:0,vx:0,vy:0,t:0},r={x:0,y:0,vx:0,vy:0},u=[],c=[],d=0,m=!1,E=0,f={presence:0,flood:0},L=new Float32Array(Z*3),T=()=>{if(e.clear(e.COLOR_BUFFER_BIT),f.presence===0)return;let p=F.size*h.width*Math.sqrt(.35+d),M=Math.max(Math.hypot(r.x,r.y),Math.hypot(h.width-r.x,r.y),Math.hypot(r.x,h.height-r.y),Math.hypot(h.width-r.x,h.height-r.y)),g=gsap.parseEase(F.floodEase)(f.flood),k=gsap.utils.interpolate(p,M*1.6+20,g)*f.presence,S=0,b=(C,K,y)=>{S>=Z||y<=.5||(L.set([C,K,y],S*3),S++)};b(r.x,r.y,k),u.forEach((C,K)=>b(C.x,C.y,p*.72**(K+1)*f.presence*(1-g))),c.forEach(C=>b(C.x,C.y,C.r*f.presence)),e.uniform3fv(o.uDrops,L),e.uniform1i(o.uCount,S),e.uniform1f(o.uSettle,g*f.presence),e.drawArrays(e.TRIANGLES,0,3)},R=null,A=()=>{R=gsap.to(f,{flood:1,duration:F.flood*W,ease:"none"})},x=!1,Y=(p,M)=>{let g=Math.min(M/1e3,.03333333333333333);r.vx+=(s.x-r.x)*F.stiffness*g,r.vy+=(s.y-r.y)*F.stiffness*g;let k=Math.exp(-F.damping*g);r.vx*=k,r.vy*=k,r.x+=r.vx*g,r.y+=r.vy*g,u.forEach((y,j)=>{let oe=j?u[j-1]:r,re=1-Math.exp(-g/(.035*(j+1)));y.x+=(oe.x-y.x)*re,y.y+=(oe.y-y.y)*re});let S=Math.hypot(s.vx,s.vy);s.vx*=Math.exp(-g/.08),s.vy*=Math.exp(-g/.08),E-=g;let b=F.size*h.width*Math.sqrt(.35+d);if(m&&!R&&S>F.flick&&E<=0&&c.length<Z-1-F.tail){E=.06;let y=Math.atan2(s.vy,s.vx)+gsap.utils.random(-.5,.5);c.push({x:r.x+Math.cos(y)*b*.6,y:r.y+Math.sin(y)*b*.6,vx:s.vx*.6+gsap.utils.random(-120,120),vy:s.vy*.6+gsap.utils.random(-120,120),r:b*gsap.utils.random(.22,.38)})}c=c.filter(y=>{y.vx+=(r.x-y.x)*26*g,y.vy+=(r.y-y.y)*26*g;let j=Math.exp(-4*g);return y.vx*=j,y.vy*=j,y.x+=y.vx*g,y.y+=y.vy*g,Math.hypot(r.x-y.x,r.y-y.y)>b*.35}),m&&d<1&&(d=Math.min(1,d+g*(F.gather+F.flow*S)),d>=.85&&!R&&A()),T();let C=Math.hypot(r.vx,r.vy)<2&&!c.length;(m?f.flood===1:f.presence===0)&&C&&!gsap.isTweening(f)&&(gsap.ticker.remove(Y),x=!1)},X=()=>{x||(x=!0,gsap.ticker.add(Y))},J=p=>{let{x:M,y:g}=$(t,p),k=M*h.width,S=(1-g)*h.height,b=Math.max((p.timeStamp-s.t)/1e3,.008);s.t&&(s.vx=(k-s.x)/b,s.vy=(S-s.y)/b),s.x=k,s.y=S,s.t=p.timeStamp},w=p=>{if(m=!0,s.t=0,J(p),f.presence===0&&(Object.assign(r,{x:s.x,y:s.y,vx:0,vy:0}),u=Array.from({length:F.tail},()=>({x:s.x,y:s.y})),c=[],d=0,gsap.killTweensOf(f,"flood"),f.flood=0,R=null),!W){f.presence=1,f.flood=1,R=!0,T();return}gsap.to(f,{presence:1,duration:.35,ease:"power2.out",overwrite:"auto"}),X()},D=()=>{if(m=!1,!W){f.presence=0,T();return}gsap.to(f,{presence:0,duration:F.drain,ease:"power2.in",overwrite:"auto"}),X()};t.addEventListener("pointerenter",p=>p.pointerType!=="touch"&&w(p)),t.addEventListener("pointermove",p=>{p.pointerType==="touch"||!m||(J(p),f.flood<1&&X())}),t.addEventListener("pointerleave",p=>p.pointerType!=="touch"&&D()),t.addEventListener("pointerup",p=>{p.pointerType==="touch"&&(m?D():w(p))}),new ResizeObserver(()=>{let{width:p,height:M}=t.getBoundingClientRect();h={width:p,height:M};let g=Math.min(devicePixelRatio,2);e.canvas.width=Math.round(p*g),e.canvas.height=Math.round(M*g),e.viewport(0,0,e.canvas.width,e.canvas.height),e.uniform2f(o.uResolution,e.canvas.width,e.canvas.height),e.uniform1f(o.uPixel,e.canvas.width/p),e.uniform1f(o.uTexels,a.naturalWidth/p),O(l,n,t,e.canvas.width/p),_(e,1,l,{tex:v}),T()}).observe(t)}function le(t){t.forEach(Le)}var G={heat:30,reach:.2,spread:.2,soften:15,warm:[.8,1.6],cool:2,sag:.3,dark:0},P=48,U=60,ee=3,Ae=`#version 300 es
precision highp float;

uniform sampler2D uPhoto; // the photograph
uniform sampler2D uCard; // the card, painted from the page
uniform sampler2D uMelt; // r: how far the film has melted there, 0 to 3 (it tears at 1); g: how far it has sagged: how much it has stretched above, added up, 0 to 1
uniform vec2 uResolution;
uniform float uSag;

out vec4 color;

float random(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(random(i), random(i + vec2(1.0, 0.0)), f.x), mix(random(i + vec2(0.0, 1.0)), random(i + vec2(1.0, 1.0)), f.x), f.y);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;

  // Where the film seen here hung before it sagged: higher up, by how much
  // has melted above it (found by stepping back twice).
  vec2 from = uv;
  from.y = uv.y + uSag * texture(uMelt, from).g;
  from.y = uv.y + uSag * texture(uMelt, from).g;
  from.y = min(from.y, 1.0);

  // How far the film there has melted, roughened by its own grain so it
  // tears first in many small holes that grow and run together, drawn out
  // downwards into strands as it droops, and that travel down with it as it
  // sags.
  float grain = 0.5 * noise(from * vec2(10.0, 4.0)) + 0.3 * noise(from * vec2(26.0, 9.0)) + 0.2 * noise(from * vec2(60.0, 22.0));
  float melted = texture(uMelt, from).r * mix(0.35, 1.65, grain);
  float w = max(fwidth(melted), 1e-4);
  float film = 1.0 - smoothstep(1.0 - w, 1.0 + w, melted); // 1 where the film still holds

  // Just before it tears the film gathers into a darker, rounded rim that
  // catches the light, and lets a little of the card through.
  vec3 photo = texture(uPhoto, from).rgb;
  vec3 card = texture(uCard, uv).rgb;
  float rim = smoothstep(0.75, 1.0, melted);
  vec3 skin = mix(photo, card, 0.15 * rim) * mix(1.0, 0.62, rim);
  vec3 n = normalize(vec3(-dFdx(melted), -dFdy(melted), 0.06));
  float shine = rim * pow(max(dot(n, normalize(vec3(-0.5, 0.7, 0.5))), 0.0), 5.0);
  skin += shine * 0.9;

  color = vec4(mix(card, skin, film), 1.0);
}`;function De(t){let a=t.querySelector(".look__img"),n=t.querySelector(".look__card"),e=z(t),i=q(e,B,Ae);e.useProgram(i);let o=N(e,i);_(e,0,a,{mipmaps:!0});let l=document.createElement("canvas"),v=e.createTexture(),h=e.createTexture();e.uniform1i(o.uPhoto,0),e.uniform1i(o.uCard,1),e.uniform1i(o.uMelt,2),e.uniform1f(o.uSag,G.sag);let{data:s}=ne(a,P),r=Float32Array.from({length:P*U},(w,D)=>1+G.dark*(.5-s[Math.min(D,s.length-1)])),u=new Float32Array(P*U),c=new Float32Array(P*U),d=new Float32Array(P*U),m=new Float32Array(P*U*2),E={x:.5,y:.5},f=!1,L=0,T=()=>{if(e.clear(e.COLOR_BUFFER_BIT),!!d.some(w=>w>0)){for(let w=0;w<P;w++){let D=0;for(let p=U-1;p>=0;p--){let M=p*P+w;D+=(d[M]/ee)**2/U,m[M*2]=d[M],m[M*2+1]=D}}ae(e,2,{data:m,w:P,h:U},{channels:2,tex:h}),e.drawArrays(e.TRIANGLES,0,3)}},R=!1,A=(w,D)=>{let p=Math.min(D/1e3,.05),M=!1;if(f){L+=p;let g=gsap.utils.clamp(0,1,(L-G.warm[0])/(G.warm[1]-G.warm[0])),k=G.reach*P;for(let S=0;S<U;S++)for(let b=0;b<P;b++){let C=S*P+b,K=b-E.x*(P-1),y=S-E.y*(U-1),j=u[S*P+Math.max(b-1,0)],oe=u[S*P+Math.min(b+1,P-1)],re=u[Math.max(S-1,0)*P+b],ye=u[Math.min(S+1,U-1)*P+b];c[C]=u[C]+G.spread*(j+oe+re+ye-4*u[C])+G.heat*p*Math.exp(-(K*K+y*y)/(k*k)),d[C]=Math.min(ee,d[C]+p*(G.soften*c[C]*r[C]+2.5*ee*g*g)),d[C]<ee&&(M=!0)}[u,c]=[c,u]}else for(let g=0;g<d.length;g++)u[g]*=.9,d[g]=Math.max(0,d[g]-G.cool*p),d[g]>0&&(M=!0);T(),M||(gsap.ticker.remove(A),R=!1)},x=()=>{if(!W){d.fill(f?ee:0),u.fill(0),T();return}R||(R=!0,gsap.ticker.add(A))},Y=w=>{let{x:D,y:p}=$(t,w);E.x=D,E.y=1-p},X=w=>{f=!0,L=0,Y(w),x()},J=()=>{f=!1,x()};t.addEventListener("pointerenter",w=>w.pointerType!=="touch"&&X(w)),t.addEventListener("pointermove",w=>w.pointerType!=="touch"&&Y(w)),t.addEventListener("pointerleave",w=>w.pointerType!=="touch"&&J()),t.addEventListener("pointerup",w=>{w.pointerType==="touch"&&(f?J():X(w))}),new ResizeObserver(()=>{let{width:w,height:D}=t.getBoundingClientRect(),p=Math.min(devicePixelRatio,2);e.canvas.width=Math.round(w*p),e.canvas.height=Math.round(D*p),e.viewport(0,0,e.canvas.width,e.canvas.height),e.uniform2f(o.uResolution,e.canvas.width,e.canvas.height),O(l,n,t,e.canvas.width/w),_(e,1,l,{tex:v}),T()}).observe(t)}function he(t){t.forEach(De)}var te={duration:.7,ease:"power1.inOut",showThrough:.38,shadow:.35,shade:.6},Ie=`#version 300 es
precision highp float;

uniform sampler2D uPhoto; // the photograph
uniform sampler2D uCard; // the card, painted from the page
uniform vec2 uResolution;
uniform float uPixel; // canvas pixels to a CSS pixel
uniform vec2 uCorner; // the corner the print peels from, in CSS pixels, y up
uniform vec2 uNormal; // from that corner into the look, at right angles to the fold
uniform float uFold; // how far the fold has come from the corner, in CSS pixels
uniform vec3 uPaper; // the colour of the back of the print
uniform float uShowThrough;
uniform float uShadow;
uniform float uShade; // how dark the uncovered card still is, 0 to 1

out vec4 color;

// How far a point is outside a box from (0, 0) to size: below 0 inside it.
float box(vec2 p, vec2 size) {
  vec2 q = abs(p - 0.5 * size) - 0.5 * size;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
}

void main() {
  vec2 size = uResolution / uPixel;
  vec2 p = gl_FragCoord.xy / uPixel; // CSS pixels
  float aa = 0.75 / uPixel;

  // Past the fold (t below 0) the print has been turned back. The flap is
  // that part folded over: at a point beyond the fold, it shows the spot
  // that was mirrored across the fold, where that spot is part of the print.
  float t = dot(p - uCorner, uNormal) - uFold;
  vec2 was = p - 2.0 * t * uNormal;
  float outside = box(was, size);
  float turned = 1.0 - smoothstep(-aa, aa, t);
  float flap = smoothstep(-aa, aa, t) * (1.0 - smoothstep(-aa, aa, outside));

  // The card where the print has gone, still in the print's shade, more so
  // near the fold.
  vec3 card = texture(uCard, p / size).rgb * (1.0 - uShade) * (1.0 - 0.3 * (1.0 - smoothstep(0.0, 40.0, -t)));

  // The back of the print: paper, the photograph faint through it, lighter
  // where it bends at the fold.
  vec3 through = texture(uPhoto, was / size).rgb;
  vec3 back = mix(uPaper, through, uShowThrough) * mix(1.04, 0.88, smoothstep(0.0, 0.6 * size.x, t));

  // The flap's soft shadow on the photograph around it.
  float shadow = uShadow * (1.0 - smoothstep(0.0, 22.0, outside)) * step(0.0, outside);

  vec4 under = vec4(card, 1.0) * turned + vec4(0.0, 0.0, 0.0, shadow) * (1.0 - turned);
  vec4 top = vec4(back, 1.0) * flap;
  color = top + under * (1.0 - top.a);
}`,Oe=t=>t.match(/[\d.]+/g).slice(0,3).map(a=>a/255);function Be(t){let a=t.querySelector(".look__img"),n=t.querySelector(".look__card"),e=z(t),i=q(e,B,Ie);e.useProgram(i);let o=N(e,i);_(e,0,a,{mipmaps:!0});let l=document.createElement("canvas"),v=e.createTexture();e.uniform1i(o.uPhoto,0),e.uniform1i(o.uCard,1),e.uniform3f(o.uPaper,...Oe(getComputedStyle(n).color)),e.uniform1f(o.uShowThrough,te.showThrough),e.uniform1f(o.uShadow,te.shadow);let h={x:0,y:0},s={width:1,height:1},r=()=>{if(e.clear(e.COLOR_BUFFER_BIT),u.p===0)return;let c=h.x*s.width,d=h.y*s.height,m=s.width/2-c,E=s.height/2-d,f=Math.hypot(m,E);e.uniform2f(o.uCorner,c,d),e.uniform2f(o.uNormal,m/f,E/f),e.uniform1f(o.uFold,u.p*(2*f+2)),e.uniform1f(o.uShade,te.shade*(1-u.p)),e.drawArrays(e.TRIANGLES,0,3)},u=V(t,{duration:te.duration,ease:te.ease,start:c=>{let{x:d,y:m}=$(t,c);h.x=d<.5?0:1,h.y=m<.5?1:0},update:r});new ResizeObserver(()=>{let{width:c,height:d}=t.getBoundingClientRect();s={width:c,height:d};let m=Math.min(devicePixelRatio,2);e.canvas.width=Math.round(c*m),e.canvas.height=Math.round(d*m),e.viewport(0,0,e.canvas.width,e.canvas.height),e.uniform2f(o.uResolution,e.canvas.width,e.canvas.height),e.uniform1f(o.uPixel,e.canvas.width/c),O(l,n,t,e.canvas.width/c),_(e,1,l,{tex:v}),r()}).observe(t)}function de(t){t.forEach(Be)}var ve=[se,ce,ue,le,he,de],xe=!1,we=!1;location.protocol!=="file:"&&matchMedia("(hover:hover)").matches&&ie()&&[...document.querySelectorAll(".project-thumb")].forEach((t,a)=>{t.addEventListener("pointerenter",async()=>{if(!xe){xe=!0;let i=document.createElement("canvas").getContext("webgl2");we=!!i,i?.getExtension("WEBGL_lose_context")?.loseContext()}if(!we||!ie())return;let n=t.querySelector("img");if(await n.decode().catch(()=>{}),!n.naturalWidth)return;n.classList.add("look__img");let e=document.createElement("i");e.className="look__card",e.setAttribute("aria-hidden","true"),t.append(e);try{ve[a%ve.length]([t])}catch{e.remove(),t.querySelector(".look__canvas")?.remove()}},{once:!0,passive:!0})});})();
