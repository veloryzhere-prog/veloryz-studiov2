(()=>{var Ve=Object.defineProperty;var $=(e,n)=>{for(var c in n)Ve(e,c,{get:n[c],enumerable:!0})};var{gsap:ot,ScrollTrigger:rt,Flip:at,SplitText:nt}=window,$e=matchMedia("(prefers-reduced-motion: reduce)"),ye=()=>window.StudioMotion?.enabled?.()??(!$e.matches&&document.documentElement.dataset.motion!=="paused");var oe={};$(oe,{default:()=>Ee});var be=`#version 300 es
precision highp float;

uniform vec2 uSize;
uniform float uEdge;
uniform float uTravel;
uniform float uProgress;
uniform float uVelocity;
uniform sampler2D uHero;
uniform vec4 uHeroBox;
uniform vec4 uVeil;
uniform vec2 uHeroSpan;
uniform vec3 uPaper;

in vec2 vPx; // this pixel, in CSS px from the canvas's top-left, y down
out vec4 outColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

// Smooth value noise, 0 to 1.
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}

// Layered noise, 0 to 1, finer detail at each octave.
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.03 + 17.1;
    a *= 0.5;
  }
  return v / 0.97;
}

// How dark the veil over the photograph is at a height in the canvas, as
// the page's CSS lays it: from uVeil.x at the hero's top to uVeil.y at
// uVeil.z of the way down, then to uVeil.w at its bottom, and that below.
float veil(float y) {
  float t = clamp((y - uHeroSpan.x) / uHeroSpan.y, 0.0, 1.0);
  return t < uVeil.z ? mix(uVeil.x, uVeil.y, t / uVeil.z) : mix(uVeil.y, uVeil.w, (t - uVeil.z) / (1.0 - uVeil.z));
}

// The hero's photograph at a point, as the page draws it (cover, under its
// veil). Below the photograph's own bottom it repeats its last row, so
// whatever reaches down out of the hero carries its colours.
vec3 photo(vec2 px) {
  vec2 uv = clamp((px - uHeroBox.xy) / uHeroBox.zw, 0.0, 1.0);
  return texture(uHero, uv).rgb * (1.0 - veil(px.y));
}

// The seam's colour at a pixel, from how much of it belongs to the
// photograph (h, 0 to 1). The page under the canvas is the hero above
// uEdge and white below it, so only the difference is painted: white where
// the seam cuts up into the hero, the photograph (dark) where it reaches
// down into the page. Premultiplied alpha.
//
// Right at the edge, the canvas's pixels and the page's edge don't line up
// (the canvas is scaled, and the page moves by fractions of a pixel), so
// within a pixel of it the seam is painted outright.
vec4 paint(vec2 px, float h, vec3 dark) {
  float page = step(px.y, uEdge);
  float a = abs(h - page);
  float near = 1.0 - step(1.0, abs(px.y - uEdge));
  return mix(vec4(mix(dark, uPaper, page) * a, a), vec4(mix(uPaper, dark, h), 1.0), near);
}
`;var Ge=`#version 300 es
uniform vec2 uSize;
out vec2 vPx;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); // one triangle over the canvas
  vPx = vec2(p.x, 1.0 - p.y) * uSize;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,U=class{constructor(n,{above:c,below:s,fragment:o,uniforms:f={},textures:u={},bleed:x=!1,dpr:w=1.5}){this.seam=n,this.bleed=x,this.above=c,this.below=s,this.textures=u,this.maxDpr=w;let E=gsap.utils.splitColor(getComputedStyle(document.documentElement).getPropertyValue("--paper").trim()).map(b=>b/255);this.uniforms={uTravel:0,uProgress:0,uVelocity:0,uPaper:E,...f},this.canvas=document.createElement("canvas");let t=this.gl=this.canvas.getContext("webgl2",{premultipliedAlpha:!0,antialias:!1});if(!t)throw new Error("WebGL 2 is not available");n.el.append(this.canvas),this.program=this.compile(Ge,be+o),t.useProgram(this.program),this.locations={},t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,t.createTexture()),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,n.img),t.generateMipmap(t.TEXTURE_2D),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.uniform1i(t.getUniformLocation(this.program,"uHero"),0),Object.keys(u).forEach((b,y)=>{t.activeTexture(t.TEXTURE1+y),t.bindTexture(t.TEXTURE_2D,t.createTexture()),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.uniform1i(t.getUniformLocation(this.program,b),y+1)}),t.disable(t.DEPTH_TEST),this.resize(),addEventListener("resize",()=>{this.resize(),this.render()})}compile(n,c){let s=this.gl,o=(u,x)=>{let w=s.createShader(u);if(s.shaderSource(w,x),s.compileShader(w),!s.getShaderParameter(w,s.COMPILE_STATUS))throw new Error(s.getShaderInfoLog(w));return w},f=s.createProgram();if(s.attachShader(f,o(s.VERTEX_SHADER,n)),s.attachShader(f,o(s.FRAGMENT_SHADER,c)),s.linkProgram(f),!s.getProgramParameter(f,s.LINK_STATUS))throw new Error(s.getProgramInfoLog(f));return f}resize(){let n=Math.round(this.above()),c=Math.round(this.below());this.seam.el.style.setProperty("--above",`${n}px`),this.seam.el.style.setProperty("--below",`${c}px`);let s=this.seam.el.clientWidth,o=n+c,f=Math.min(this.maxDpr,devicePixelRatio||1);this.canvas.width=Math.round(s*f),this.canvas.height=Math.round(o*f),this.size=[s,o],this.bleed&&this.seam.photo.bleed(c);let u=this.seam.hero.offsetHeight,x=this.seam.photo.box();this.uniforms.uHeroBox=[x.x,x.y-(u-n),x.width,x.height],this.uniforms.uHeroSpan=[n-u,u],this.uniforms.uVeil=[...this.seam.veil],this.uniforms.uSize=this.size,this.uniforms.uEdge=n;let w=this.gl;Object.values(this.textures).forEach((E,t)=>{w.activeTexture(w.TEXTURE1+t),w.texImage2D(w.TEXTURE_2D,0,w.RGBA,w.RGBA,w.UNSIGNED_BYTE,E())})}set(n){Object.assign(this.uniforms,n)}render(){let n=this.gl;this.uniforms.uTravel=this.seam.travel,this.uniforms.uProgress=this.seam.progress,this.uniforms.uVelocity=this.seam.velocity,n.viewport(0,0,this.canvas.width,this.canvas.height),n.useProgram(this.program);for(let[c,s]of Object.entries(this.uniforms)){let o=this.locations[c]??=n.getUniformLocation(this.program,c);o!==null&&(typeof s=="number"?n.uniform1f(o,s):n[`uniform${s.length}fv`](o,s))}n.clearColor(0,0,0,0),n.clear(n.COLOR_BUFFER_BIT),n.drawArrays(n.TRIANGLES,0,3)}};function Ee(e){let{room:n}=e,c=new U(e,{above:n.up,below:()=>Math.min(n.down(),220),dpr:2,fragment:`
      const vec3 BROWN = vec3(0.62, 0.43, 0.27); // a survey map's contours
      const vec3 INDEX = vec3(0.42, 0.27, 0.15); // every fifth one, and the waterline
      const float LINES = 10.0; // contours across the photograph's range of tones
      const float FLOW = 240.0; // px the seam travels while each contour slides on to the next

      // The photograph's broad tones, from a small mipmap level, so the
      // contours follow its shapes rather than its grain.
      vec3 broad(vec2 px) {
        vec2 uv = clamp((px - uHeroBox.xy) / uHeroBox.zw, 0.0, 1.0);
        return textureLod(uHero, uv, 3.5).rgb;
      }

      void main() {
        vec2 px = vPx;
        float d = px.y - uEdge; // below the edge, positive
        float below = uSize.y - uEdge; // the room below it
        float tone = dot(broad(px), vec3(0.299, 0.587, 0.114));

        // Where the map is. Above the edge: wherever the water has risen
        // to, up from the edge and into the dark places first. Below it:
        // down to a ragged depth that grows with it.
        float level = uProgress * 1.4 - 0.25;
        float shore = -d / uEdge + 0.35 * (tone - 0.5) + 0.1 * (fbm(px / 120.0) - 0.5);
        float depth = uProgress * 1.6 * below * (0.7 + 0.6 * fbm(vec2(px.x / 140.0, 3.0)));

        // The ground the contours are drawn on: the photograph's tones,
        // roughened a little so the lines wander like real ones. Below the
        // edge, where the photograph runs out, its last tones carry on with
        // more and more hills and hollows of noise.
        float fade = clamp(d / below, 0.0, 1.0);
        float ground = tone + (fbm(px / 200.0 + 4.0) - 0.5) * fade + (fbm(px / 70.0) - 0.5) * 0.12;

        // The contours, every 1/LINES of the ground's range, flowing on as
        // the seam travels; every fifth heavier. Measured in px (fwidth), so
        // the lines keep one weight however steep the ground; measured
        // before any pixel leaves, as fwidth needs its neighbours.
        float g = ground * LINES + uTravel / FLOW;
        float dist = abs(fract(g + 0.5) - 0.5) / fwidth(g);
        float waterline = (level - shore) / fwidth(shore);
        if (d < 0.0 ? shore >= level : d >= depth) {
          outColor = vec4(0.0);
          return;
        }
        float index = mod(floor(g + 0.5), 5.0) == 0.0 ? 1.0 : 0.0;
        float weight = mix(0.45, 1.1, index);
        float line = 1.0 - smoothstep(weight - 0.5, weight + 0.5, dist);

        // The waterline, heaviest.
        float shoreline = d < 0.0 ? 1.0 - smoothstep(1.2, 2.2, waterline) : 0.0;
        index = max(index, shoreline);
        line = max(line, shoreline);

        // Survey colours: the contours in brown, every fifth one and the
        // waterline darker, thinning out into the page towards wherever the
        // map ends, so it never ends in a line, on white (over the page, its
        // own white).
        float thin = clamp(d / min(below, depth), 0.0, 1.0);
        line *= 1.0 - thin * thin;
        outColor = vec4(mix(uPaper, mix(BROWN, INDEX, index), line), 1.0);
      }`}),s=document.createElement("canvas");s.style.cssText="position: absolute; inset: 0; width: 100%; height: 100%;",e.el.append(s);let o=s.getContext("2d"),f=[],u=1,x=()=>{let t=e.el.clientWidth,b=e.el.clientHeight,y=Math.round(n.up());u=Math.min(2,devicePixelRatio||1),s.width=Math.round(t*u),s.height=Math.round(b*u);let k=e.photo.colours(e.hero.offsetHeight-y,y,24,8),d=(l,h)=>k(l,h).reduce((I,C)=>I+C,0)/765;f=[];for(let l=gsap.utils.random(60,160);l<t-60;l+=gsap.utils.random(180,300)){let h=gsap.utils.random(y*.4,Math.min(b-40,y+(b-y)*.6)),I=Math.min(23,Math.floor(l/t*24)),S=120+360*(h<y?d(I,Math.floor(h/y*8)):d(I,7))+(h<y?0:gsap.utils.random(-20,20));f.push({x:l,y:h,height:Math.round(gsap.utils.clamp(120,480,S))})}},w=()=>{let t=Math.round(n.up()),b=e.el.clientHeight-t,y=e.progress*1.4-.25;o.setTransform(1,0,0,1,0,0),o.clearRect(0,0,s.width,s.height),o.setTransform(u,0,0,u,0,0),o.font="500 10px 'Plus Jakarta Sans'",o.textBaseline="middle";for(let{x:k,y:d,height:l}of f){let h=d<t?(y-(t-d)/t-.05)/.08:(e.progress*1.6*b*.7-(d-t)-8)/20,I=gsap.utils.clamp(0,1,h);I&&(o.globalAlpha=I,o.fillStyle="rgb(107, 69, 38)",o.beginPath(),o.arc(k,d,1.6,0,Math.PI*2),o.fill(),o.fillText(String(l),k+5,d))}o.globalAlpha=1},E=()=>{c.render(),w()};x(),addEventListener("resize",()=>(x(),w())),e.onChange(E),E()}var re={};$(re,{default:()=>Me});var Xe=140,qe=14;function Me(e){let n=new U(e,{above:e.room.up,below:()=>2,dpr:2,fragment:`
      const float CELL = ${Xe.toFixed(1)};
      const float GAP = ${qe.toFixed(1)};

      vec2 jitter(vec2 c) {
        return 0.1 + 0.8 * vec2(hash(c), hash(c + 17.3));
      }

      // The plate a point is on (in cell units): its centre, an id, and how
      // far the point is from the plate's nearest border.
      void plate(vec2 p, out vec2 centre, out float id, out float border) {
        vec2 n = floor(p);
        vec2 f = fract(p);
        vec2 mg, mr;
        float md = 8.0;
        for (int j = -1; j <= 1; j++)
          for (int i = -1; i <= 1; i++) {
            vec2 g = vec2(i, j);
            vec2 r = g + jitter(n + g) - f;
            float d = dot(r, r);
            if (d < md) {
              md = d;
              mr = r;
              mg = g;
            }
          }
        border = 8.0;
        for (int j = -2; j <= 2; j++)
          for (int i = -2; i <= 2; i++) {
            vec2 g = mg + vec2(i, j);
            vec2 r = g + jitter(n + g) - f;
            if (dot(mr - r, mr - r) > 0.00001) border = min(border, dot(0.5 * (mr + r), normalize(r - mr)));
          }
        centre = n + mg + jitter(n + mg);
        id = hash(n + mg);
      }

      void main() {
        vec2 px = vPx;
        // The plates are found a little off where the point really is, so
        // the cracks between them wander instead of running straight.
        vec2 wander = (vec2(fbm(px / (0.83 * CELL)), fbm(px / (0.83 * CELL) + 7.7)) - 0.5) * 0.35 * CELL;
        vec2 centre;
        float id, border;
        plate((px + wander) / CELL, centre, id, border);
        centre *= CELL;
        border *= CELL;

        // How dry this plate is: the ones nearer the edge first, each a
        // little sooner or later than its neighbours, more as the seam
        // comes up; none at all before the page moves.
        float h = (uEdge - centre.y) / uEdge;
        float dry = clamp(uProgress * 1.7 - max(h, 0.0) * 1.3 + (id - 0.5) * 0.3 * min(uProgress * 10.0, 1.0), 0.0, 1.0);
        if (dry <= 0.0) {
          outColor = vec4(0.0);
          return;
        }

        // The crack around it widens until the plate is gone; the plate
        // shrinks and turns about its centre as it dries.
        // (Small plates shrink away to nothing; big ones only as far as GAP
        // lets their cracks open, so they hold together.)
        float open = min(0.52 * CELL, GAP);
        float give = open / (0.52 * CELL);
        float crack = dry * dry * open;
        float turn = (id - 0.5) * 0.5 * dry * give;
        mat2 r = mat2(cos(turn), sin(turn), -sin(turn), cos(turn));
        vec2 q = centre + r * (px + wander - centre) / (1.0 - 0.3 * dry * give) - wander;

        // The plate: the photograph (the page, below the edge), lighter
        // at its curled rim. The crack: the page, shadowed close to the
        // plates. Along the plate's broken edge, a line of gold, paler and
        // deeper where the light catches it, once the crack has opened. All
        // of it on the photograph only: the gold and the shadows stop at its
        // edge.
        float on = smoothstep(crack - 0.75, crack + 0.75, border);
        vec3 face = px.y < uEdge ? photo(q) : uPaper; // a piece shows the photograph all the way to the edge
        face = mix(face, uPaper, 0.18 * smoothstep(crack + 5.0, crack, border) * dry);
        vec3 gap = uPaper * (1.0 - 0.12 * smoothstep(crack - 6.0, crack, border));
        float edge = (1.0 - smoothstep(1.0, 2.4, abs(border - crack))) * smoothstep(0.0, 0.08, dry);
        vec3 gold = mix(vec3(0.72, 0.55, 0.24), vec3(0.95, 0.82, 0.5), noise(q / 14.0));
        outColor = vec4(mix(mix(gap, face, on), gold, edge), 1.0);
        if (px.y >= uEdge) outColor = vec4(uPaper, 1.0); // below the edge, the page's own white, nothing on it
      }`});e.onChange(()=>n.render()),n.render()}var ne={};$(ne,{default:()=>Te});gsap.registerPlugin(Physics2DPlugin);var ae=1200;function Te(e){let{room:n}=e,c=getComputedStyle(document.documentElement).getPropertyValue("--paper").trim(),s=document.createElement("canvas"),o=s.getContext("2d");e.el.append(s);let f=[],u=0,x=1,w=!0,E="",t=()=>{let k=e.el.clientWidth,d=Math.round(n.down()),l=Math.min(Math.round(gsap.utils.clamp(10,18,k/80)),Math.floor(n.up()/8)),h=l*4,I=[k,d,l].join();if(I===E)return;E=I,f.forEach(r=>r.tl?.kill()),u=h*2,e.el.style.setProperty("--above",`${u}px`),e.el.style.setProperty("--below",`${d}px`),x=Math.min(2,devicePixelRatio||1),s.width=Math.round(k*x),s.height=Math.round((u+d)*x);let C=e.photo.box(),S=e.hero.offsetHeight,L=e.img.naturalWidth/C.width,D=(r,p,g)=>({sx:(r-C.x)*L,sy:(S-u+p-C.y)*L,sw:g*L,veil:e.veil.at((S-u+p+g/2)/S)});f=[];let a=(r,p,g)=>{let M=(p+g)/u;if(g>l&&Math.random()<M-(g<h?.55:.3)){let v=g/2;[0,v].forEach(T=>[0,v].forEach(P=>a(r+P,p+T,v)))}else f.push({left:r,top:p,size:g,...D(r,p,g),x:0,y:0,rotation:0,opacity:1})};for(let r=0;r<u;r+=h)for(let p=0;p<k;p+=h)a(p,r,h);let i=f.map(r=>({square:r,depth:(r.top+r.size/2)/u})).filter(({depth:r})=>Math.random()<r**2).map(({square:r,depth:p})=>({square:r,order:-p+gsap.utils.random(-.12,.12)})).sort((r,p)=>r.order-p.order).map(({square:r})=>r);i.forEach((r,p)=>{r.at=(innerHeight+d)*(.04+.9*p/Math.max(1,i.length-1)),r.out=!1;let g=l/r.size,M=gsap.utils.random(.8,1.2)*(90+150*g),v=-90+gsap.utils.random(-30,30),T=M*Math.sin(v*Math.PI/180),P=r.top+r.size/2,m=(u+d-P-r.size*.71)*gsap.utils.random(.6,1),R=(-T+Math.sqrt(T*T+2*ae*m))/ae,A=gsap.utils.random([-1,1])*gsap.utils.random(40,120)*(.5+g);r.tl=gsap.timeline({paused:!0,onUpdate:()=>w=!0}).to(r,{physics2D:{velocity:M,angle:v,gravity:ae},duration:R,ease:"none"},0).to(r,{rotation:A,duration:R,ease:"power1.in"},0).to(r,{opacity:0,duration:R*.5,ease:"power1.in"},R*.5)}),b(!1)},b=(k=!0)=>{f.forEach(d=>{if(!d.tl)return;let l=e.travel>d.at;l!==d.out&&(d.out=l,k?l?d.tl.timeScale(1).play():d.tl.timeScale(2).reverse():d.tl.progress(l?1:0))}),w=!0},y=()=>{o.setTransform(1,0,0,1,0,0),o.clearRect(0,0,s.width,s.height),o.fillStyle=c,f.forEach(({tl:k,left:d,top:l,size:h})=>{if(!k?.time())return;let I=Math.round(d*x),C=Math.round(l*x),S=l+h>=u?u+2:l+h;o.fillRect(I,C,Math.round((d+h)*x)-I,Math.round(S*x)-C)}),o.fillStyle="#000",f.forEach(({tl:k,left:d,top:l,size:h,sx:I,sy:C,sw:S,veil:L,x:D,y:a,rotation:i,opacity:r})=>{!k?.time()||!r||(o.setTransform(x,0,0,x,(d+h/2+D)*x,(l+h/2+a)*x),o.rotate(i*Math.PI/180),o.globalAlpha=r,o.drawImage(e.img,I,C,S,S,-h/2,-h/2,h,h),o.globalAlpha=r*L,o.fillRect(-h/2,-h/2,h,h))}),o.globalAlpha=1};t(),addEventListener("resize",t),e.onChange(()=>b()),gsap.ticker.add(()=>{w&&(w=!1,y())})}var se={};$(se,{default:()=>Pe});var je=140,Ne=14,ze=40,Fe=9;function Pe(e){let{room:n}=e,c=new U(e,{above:()=>Math.min(n.up(),je),below:()=>Math.min(n.down(),200),uniforms:{uScreen:innerHeight,uFlutter:0},dpr:2,fragment:`
      uniform float uScreen; // the window's height, px
      uniform float uFlutter; // how far the fringe sways, px at the end of a long thread

      const float PITCH = 5.0; // px between warp threads
      const float ROW = 4.0; // px of weft pulled out at a time
      const float DROOP = 0.7; // px the freed threads hang below the hem, per px of weft pulled out

      // A warp thread's colour: the photograph's just above the hem, where
      // the thread is, softened to the yarn's colour, under the hero's veil.
      vec3 yarn(float x) {
        vec2 p = vec2(x, uEdge - 6.0);
        vec2 uv = clamp((p - uHeroBox.xy) / uHeroBox.zw, 0.0, 1.0);
        return textureLod(uHero, uv, 2.0).rgb * (1.0 - veil(p.y));
      }

      // How far up thread i's weft has gone, px above the edge: the rows
      // pulled out so far, a row or two more or less here and there, as a
      // hand-pulled edge comes out.
      float freed(float i, float pulled) {
        return max(pulled - floor(noise(vec2(i / 5.0, 1.3)) * 3.0) * ROW, 0.0);
      }

      void main() {
        vec2 px = vPx;
        float below = uSize.y - uEdge;

        // How much weft has been pulled out: none before the page moves,
        // all the frayed hem by the time the fringe has scrolled off the
        // top, a row at a time.
        float grow = clamp(uTravel / (uScreen + below), 0.0, 1.0);
        float pulled = min(floor(grow * 1.3 * uEdge / ROW) * ROW, uEdge);
        if (pulled <= 0.0) {
          outColor = vec4(0.0);
          return;
        }

        // Where the weave ends over this pixel: above it, the photograph,
        // untouched.
        float column = floor(px.x / PITCH);
        if (px.y < uEdge - freed(column, pulled)) {
          outColor = vec4(0.0);
          return;
        }

        // The nearest warp thread: each hangs from where its weft ends,
        // down past the hem, crinkled as wool is, swaying more towards its
        // end, and thinning at its tip.
        float best = 2.0;
        float id = column;
        float across = 0.0;
        for (int k = -3; k <= 3; k++) {
          float i = column + float(k);
          float n = hash(vec2(i, 7.0));
          float top = uEdge - freed(i, pulled);
          float end = uEdge + min(below - 4.0, (uEdge - top) * DROOP * (0.6 + 0.6 * hash(vec2(i, 3.1))));
          if (top >= uEdge || px.y < top || px.y > end) continue;
          float hang = px.y - top;
          float sway = uFlutter * pow(hang / 160.0, 1.5) * sin(i * PITCH / 170.0 + uTravel / 60.0 + n * 2.0);
          float crimp = (0.25 + 0.4 * n) * sin(px.y / (2.4 + 1.6 * n) + n * 20.0);
          float centre = (i + 0.5) * PITCH + sway + crimp;
          float girth = 1.5 * (1.0 - 0.6 * smoothstep(end - 8.0, end, px.y));
          float d = abs(px.x - centre) / girth;
          if (d < best) {
            best = d;
            id = i;
            across = (px.x - centre) / girth;
          }
        }

        // The thread, round (lit across its width) and plied (faint twists
        // along it), over white where the weave was (and a couple of px
        // past the edge, so no sliver of the hem shows), over the page below.
        float a = 1.0 - smoothstep(0.75, 1.15, best);
        float lit = 0.78 + 0.3 * sqrt(max(0.0, 1.0 - across * across));
        float ply = 0.95 + 0.05 * sin((px.y + across * 4.0) * 1.4);
        vec3 thread = yarn((id + 0.5) * PITCH) * lit * ply;
        if (px.y < uEdge + 2.0) {
          outColor = vec4(mix(uPaper, thread, a), 1.0);
        } else {
          outColor = vec4(thread * a, a);
        }
      }`}),s={amount:0,speed:0},o=!0;e.onChange(()=>o=!0),addEventListener("resize",()=>o=!0),gsap.ticker.add((f,u)=>{let x=e.inView?Math.min(Math.abs(e.velocity)/1500,1)*Ne:0,w=Math.min(u/1e3,1/30);s.speed+=((x-s.amount)*ze-s.speed*Fe)*w,s.amount+=s.speed*w,!x&&Math.abs(s.amount)<.05&&Math.abs(s.speed)<.05?(s.amount&&(o=!0),s.amount=0,s.speed=0):o=!0,o&&(o=!1,c.set({uScreen:innerHeight,uFlutter:s.amount}),c.render())})}var ie={};$(ie,{default:()=>Ce});function Ce(e){let{room:n}=e,c=new U(e,{above:n.up,below:n.down,bleed:!0,fragment:`
      void main() {
        // Before the page moves, the plain edge.
        if (uProgress <= 0.0) {
          outColor = vec4(0.0);
          return;
        }
        vec2 px = vPx;
        float d = px.y - uEdge; // below the hero's edge, positive
        float down = uSize.y - uEdge; // the room below the edge, px
        float up = uEdge; // the room above it

        // A warped noise field for the lobes, a fine one for the frayed
        // edge, and a few thin runs along the paper's fibres. Together: how
        // far the ink gets at each point (g), from about -0.5 (the paper
        // eats up into the photograph) to 1.6. The field drifts as the seam
        // travels, so the ink keeps reshaping until it's off the screen.
        vec2 q = (px + uTravel * vec2(0.08, 0.47)) / 300.0;
        vec2 w = vec2(fbm(q), fbm(q + vec2(5.2, 1.3)));
        float lobes = fbm(q * 1.2 + 2.2 * w);
        float fray = fbm(px / 24.0 + 3.0 * w);
        float runs = pow(fbm(vec2(px.x / 26.0, (px.y - uTravel * 0.16) / 140.0)), 3.0);
        float g = (lobes - 0.42) * 2.8 + (fray - 0.5) * 0.35 + runs * 0.9;

        // How far it has spread: most of the way within the first third of
        // the scroll, further while the page moves fast. Eased (tanh) so it
        // nears its room but never runs out of it.
        float spread = smoothstep(0.0, 0.35, uProgress) + min(abs(uVelocity) / 3000.0, 0.35);
        float reach = g > 0.0 ? down * tanh(g * spread * 0.9) : -up * tanh(-g * spread * 0.5);

        // The ink's edge is feathered, the more the faster the page moves,
        // but sharp while the ink has barely started, so the hero's edge
        // isn't softened before anything has bled.
        float s = d - reach; // in the ink where negative
        float soft = max((0.8 + min(abs(uVelocity) * 0.004, 8.0)) * smoothstep(0.0, 0.03, uProgress), 0.001);
        float h = 1.0 - smoothstep(-soft, soft, s);

        float rim = 1.0 - smoothstep(0.0, 14.0, -s);
        // The ink is the photograph itself: below the edge, the rest of the
        // picture, which the page covers until the ink bleeds through it.
        vec3 dark = photo(px) * (1.0 - 0.45 * rim * step(0.0, d));
        outColor = paint(px, h, dark);
      }`});e.onChange(()=>c.render()),c.render()}var le={};$(le,{default:()=>Se});function Se(e){let{room:n}=e,c=new U(e,{above:n.up,below:()=>Math.min(n.down(),200),dpr:2,fragment:`
      void main() {
        vec2 px = vPx;
        float d = px.y - uEdge; // below the edge, positive
        float below = uSize.y - uEdge;

        // How hard the comb has worked here: more as the seam comes up,
        // most at the edge, nothing at the box's top and bottom.
        float grown = smoothstep(0.0, 0.6, uProgress);
        float reach = smoothstep(-uEdge, 0.0, d) * (1.0 - smoothstep(0.0, below, d));
        float amount = grown * reach * reach;
        if (amount < 0.002) {
          outColor = vec4(0.0);
          return;
        }

        // Where this point's colour was combed from: a fine stroke across,
        // near the edge only (feathering), a wide one along (tongues up and
        // down), and noise. Drawn by hand with a stylus rather than a comb,
        // as ebru is: each stroke's spacing and depth wander, so no two
        // tongues match. Every stroke moves on as the seam travels.
        float t = uTravel / 160.0;
        vec2 q = px;
        float feather = 2.5 * noise(vec2(q.x / 80.0, q.y / 40.0)); // how far each fine stroke wanders
        q.x -= amount * (1.0 - smoothstep(30.0, 110.0, abs(d))) * 18.0 * sin(q.y / 6.0 - t * 1.3 + feather);
        float wander = 7.0 * noise(vec2(q.x / 150.0, 2.0 + t * 0.05)); // tongues closer here, wider there
        float swell = 0.3 + 1.4 * noise(vec2(q.x / 230.0, 1.0 + t * 0.05)); // and deeper or shallower
        q.y -= amount * 50.0 * swell * sin(q.x / 26.0 + wander + t);
        q += amount * 70.0 * (vec2(fbm(q / 170.0 + t * 0.1), fbm(q / 170.0 + 9.2 - t * 0.1)) - 0.5);

        // Before combing, the colours lie in bands along the edge, as
        // they're floated for marbling: the photograph, then stripes of it
        // and the page, the photograph's thinning out downwards, then the
        // page. The bands widen as the seam comes up.
        float s = (q.y - uEdge) / 16.0; // stripes down from the edge
        float bands = 4.0 * grown;
        float share = 0.5 - 0.5 * clamp(s / bands, -1.0, 1.0); // how much of each stripe is photograph
        float w = fwidth(s);
        float h = smoothstep(share + w, share - w, fract(s)) * step(abs(s), bands) + step(s, -bands);
        vec3 colour = mix(uPaper, photo(vec2(q.x, min(q.y, uEdge - 0.5))), h);

        // The box is painted outright where the comb has moved anything,
        // fading in from where it hasn't.
        outColor = vec4(colour, 1.0) * smoothstep(0.0, 0.02, amount);
      }`});e.onChange(()=>c.render()),c.render()}var he={};$(he,{default:()=>Ie});function Ie(e){let n=new U(e,{above:e.room.up,below:()=>2,dpr:2,fragment:`
      void main() {
        // Before the page moves, the plain edge.
        if (uProgress <= 0.0) {
          outColor = vec4(0.0);
          return;
        }
        vec2 px = vPx;
        float h = (uEdge - px.y) / uEdge; // up from the edge, 0 to 1

        // How far the mist has come: from a faint haze along the edge as
        // the page starts to move to its full height most of the way up,
        // slowly at first.
        float rise = smoothstep(0.0, 0.85, uProgress);

        // Three layers of fog, each a noise field folded into itself so
        // it curls, rising (and drifting a little sideways) as the seam
        // travels, the nearer layers larger and faster. Each reaches
        // higher as the mist rises, and is thickest at the edge.
        float clear = 1.0;
        for (int i = 0; i < 3; i++) {
          float layer = float(i);
          float size = 260.0 - layer * 70.0;
          vec2 q = (px + vec2(0.15, 0.6) * uTravel * (1.0 - layer * 0.3)) / size + layer * 13.1;
          vec2 fold = vec2(fbm(q), fbm(q + vec2(5.2, 1.3)));
          float wisp = fbm(q + 1.6 * fold);
          float reach = rise * 1.4 - 0.25 - h * (1.1 + layer * 0.35);
          float fog = smoothstep(0.0, 0.45, wisp + reach - 0.3) * (1.0 - layer * 0.25);
          clear *= 1.0 - fog;
        }

        // Thinning out to nothing at the box's top, and nothing at all
        // before the seam has moved.
        float wisps = (1.0 - clear) * smoothstep(1.0, 0.7, h) * smoothstep(0.0, 0.04, uProgress);

        // Under the wisps, a bank of fog lying along the edge, solid white
        // where it meets the page and thinning upwards, its height
        // wandering, so mist and page are one with no line between them.
        // It grows with the mist, from nothing.
        float bank = (20.0 + 70.0 * fbm(vec2(px.x / 180.0 + uTravel / 900.0, 2.0))) * sqrt(rise);
        float ground = 1.0 - smoothstep(0.0, max(bank, 0.001), uEdge - px.y);
        float a = 1.0 - (1.0 - wisps) * (1.0 - ground);
        if (px.y >= uEdge) a = 1.0; // below the edge, the page's own white
        outColor = vec4(uPaper * a, a);
      }`});e.onChange(()=>n.render()),n.render()}var ce={};$(ce,{default:()=>Re,letters:()=>Ye});var Ye=!0;function Re(e){let n=document.createElement("canvas"),c=n.getContext("2d");e.el.append(n);let s=getComputedStyle(document.documentElement).getPropertyValue("--ink").trim(),o=[],f=[],u=[],x=[],w=new Map,E=1,t="",b=0,y=0,k=1,d=()=>{let a=M=>M?M.offsetTop+a(M.offsetParent):0,i=e.el.getBoundingClientRect().left,r=a(e.el),p=document.createRange(),g=[];return e.next.querySelectorAll(".next__label, .next__text").forEach(M=>{let{fontWeight:v,fontSize:T,fontFamily:P}=getComputedStyle(M);c.font=`${v} ${T} ${P}`;let m=c.measureText("H"),R=null;for(let A of M.querySelectorAll(".next__char")){let _=A.getBoundingClientRect();if(R??=_,Math.abs(_.top-R.top)>R.height/2)break;let H=A.parentElement;p.selectNodeContents(A);let j=p.getBoundingClientRect().top-_.top+m.fontBoundingBoxAscent-m.actualBoundingBoxAscent;g.push({el:A,left:_.left-i,right:_.right-i,centre:(_.left+_.right)/2-i,top:a(H)+_.top-H.getBoundingClientRect().top+j-r,cap:j,height:m.actualBoundingBoxAscent})}}),g},l=a=>{let i=null;for(let r of u)(!i||Math.abs(r.centre-a)<Math.abs(i.centre-a))&&(i=r);return i},h=a=>{if(!u.length)return 2+y-6;let i=u.filter(r=>a>r.left-40&&a<r.right+40);return Math.min(...(i.length?i:u).map(r=>r.top))},I=(a,i,r,p,g,M,v,T)=>{let P=0,m=v,R=0;for(let A=0;A<M;A+=2){let _=l(i),H=gsap.utils.clamp(0,1,(r/(2+y)-.5)*2),B=_?Math.atan2(_.top-r,_.centre-i):Math.PI/2,j=Math.PI/2+(B-Math.PI/2)*H;P+=gsap.utils.random(-.06,.06),P*=.9,p=gsap.utils.clamp(Math.PI/2-1.1,Math.PI/2+1.1,p+P+(j-p)*.05);let W=i+Math.cos(p)*2,G=r+Math.sin(p)*2,N=g*(1-A/M)+.5;if(G>h(W)){let V=u.find(q=>W>=q.left&&W<=q.right);V&&(o.push({x:i,y:r,nx:W,ny:V.top,w:N,at:m,root:a}),T.push([W,V.top]),x.push({glyph:V,at:m,trail:T}));return}if(W<-20||W>b+20)return;if(o.push({x:i,y:r,nx:W,ny:G,w:N,at:m,root:a}),T.push([W,G]),N>1-.35*H&&Math.random()<.025+.02*H){let V=gsap.utils.random([-1,1]);I(a,W,G,p+V*gsap.utils.random(.4,1.1+.4*H),N*.6,(M-A)*gsap.utils.random(.3,.7),m,T.slice())}if(R-=2,N<1.2&&R<=0){R=gsap.utils.random(2,5);let V=p+gsap.utils.random([-1,1])*gsap.utils.random(.5,1),q=gsap.utils.random(1.5,3.5),K=W+Math.cos(V)*q;o.push({x:W,y:G,nx:K,ny:Math.min(G+Math.sin(V)*q,h(K)),w:.3,at:m+24,root:a+1})}m+=2*(1+2*H),i=W,r=G}},C=(a,i)=>{let r=T=>gsap.utils.shuffle(o.filter(P=>P.root===T&&P.ny>y*.4&&P.ny<y*.9)).slice(0,80),p=r(a),g=r(i),M=[];for(let T of p)for(let P of g)M.push({from:T,to:P,span:Math.hypot(P.nx-T.nx,P.ny-T.ny)});M.sort((T,P)=>T.span-P.span);let v=[];for(let T of M){if(v.length===2)break;let P=m=>Math.hypot(m.from.nx-T.from.nx,m.from.ny-T.from.ny)>20;v.every(P)&&v.push(T)}return v},S=()=>{w.forEach(({tween:a,glyph:i})=>{a.kill(),i.el.classList.remove("next__char--drunk"),i.el.style.removeProperty("--level"),i.el.style.removeProperty("--dry")}),w=new Map,x.forEach(({glyph:a,at:i})=>{if(w.has(a)&&w.get(a).at<=i)return;w.get(a)?.tween.kill();let r={level:0},p=gsap.to(r,{level:1,duration:1.2,ease:"power1.inOut",paused:!0,onUpdate:()=>{a.el.classList.toggle("next__char--drunk",r.level>0),a.el.style.setProperty("--level",`${a.cap+r.level*a.height}px`)}});w.set(a,{glyph:a,at:i,tween:p,drunk:!1})})},L=(a=!1)=>{let i=Math.round(e.room.down()),r=[e.el.clientWidth,i].join();if(r===t&&!a)return;t=r,b=e.el.clientWidth,e.el.style.setProperty("--above","2px"),u=d(),y=u.length?Math.max(...u.map(m=>m.top))-2:i,e.el.style.setProperty("--below",`${y}px`),k=Math.min(2,devicePixelRatio||1),n.width=Math.round(b*k),n.height=Math.round((2+y)*k),o=[],f=[],x=[];let p=[],g=gsap.utils.clamp(.6,1,b/1200),M=e.hero.offsetHeight,v=Math.ceil(b/8),T=e.photo.colours(M-16,16,v,1);for(let m=gsap.utils.random(0,60);m<b;m+=gsap.utils.random(50,120)){let[R,A,_]=T(Math.min(v-1,Math.floor(m/8)),0),H=f.length;p.push({root:H,tone:[R,A,_]}),f.push(`rgb(${R*.75}, ${A*.75}, ${_*.75})`,`rgba(${R}, ${A}, ${_}, 0.4)`);let B=gsap.utils.random(0,y*.8);I(H,m,0,Math.PI/2+gsap.utils.random(-.4,.4),gsap.utils.random(2,4.2)*g,y*gsap.utils.random(.8,1.4),B,[[m,0]])}let P=o.reduce((m,{at:R})=>Math.max(m,R),0);E=P/(1-.3);for(let m=0;m<p.length-1;m++){let[R,A,_]=p[m].tone.map((H,B)=>(H+p[m+1].tone[B])/2);for(let{from:H,to:B,span:j}of C(p[m].root,p[m+1].root)){if(j>140)continue;f.push(`rgba(${R}, ${A}, ${_}, 0.6)`);let W=f.length-1,G=P*gsap.utils.random(.9,1),N=gsap.utils.random(2,8),V=gsap.utils.random(0,10),q=Math.max(2,Math.ceil(j/2)),K=H.nx,ve=H.ny;for(let ee=1;ee<=q;ee++){let z=ee/q,te=H.nx+(B.nx-H.nx)*z,Ue=Math.sin(z*Math.PI)*N+(Math.sin(z*9+V)+.5*Math.sin(z*23+V*2))*1.5,xe=Math.min(H.ny+(B.ny-H.ny)*z+Ue,h(te)-1),We=G+(E-G)*z;o.push({x:K,y:ve,nx:te,ny:xe,w:.3,at:We,root:W}),K=te,ve=xe}}}o.sort((m,R)=>m.root-R.root||R.w-m.w),S(),D(!0)},D=(a=!1)=>{let i=gsap.utils.clamp(0,1,e.travel/(innerHeight+2+y))*E;c.setTransform(1,0,0,1,0,0),c.clearRect(0,0,n.width,n.height),c.setTransform(k,0,0,k,0,0),c.lineCap="round";let r=-1,p=-1;for(let{x:g,y:M,nx:v,ny:T,w:P,at:m,root:R}of o){if(m>i)continue;let A=Math.round(P*2)/2;(A!==r||R!==p)&&(r>0&&c.stroke(),r=A,p=R,c.lineWidth=r,c.strokeStyle=f[R],c.beginPath()),c.moveTo(g,M),c.lineTo(v,T)}r>0&&c.stroke(),w.forEach(g=>{let M=Math.round(gsap.utils.clamp(0,1,(i-g.at)/(E-g.at))*100)/100;M!==g.dry&&(g.dry=M,g.glyph.el.style.setProperty("--dry",M));let v=i>=g.at;v!==g.drunk&&(g.drunk=v,a?g.tween.progress(v?1:0):v?g.tween.play():g.tween.reverse())}),c.strokeStyle=s;for(let{at:g,trail:M}of x){let v=(i-g)/(.2*E);if(v<=0||v>=1)continue;let T=Math.round((1-v)*(M.length-1)),P=Math.min(M.length-1,T+7);for(let m=T;m<P;m++)c.lineWidth=3.4-2.4*(m-T)/(P-T),c.beginPath(),c.moveTo(...M[m]),c.lineTo(...M[m+1]),c.stroke()}};L(),addEventListener("resize",()=>L()),e.onSplit(()=>L(!0)),e.onChange(()=>D())}var ue={};$(ue,{default:()=>ke});gsap.registerPlugin(Physics2DPlugin);var O=4,F=16,de=900;function ke(e){let n=getComputedStyle(document.documentElement).getPropertyValue("--paper").trim(),c=document.createElement("canvas"),s=c.getContext("2d");e.el.append(c);let o=[],f=0,u=0,x=1,w=!0,E="",t=d=>{let l=e.hero.offsetHeight,h=e.photo.colours(l-F*O,F*O,Math.ceil(d/O),F);return(I,C)=>{let S=C%2?1.08:.9,[L,D,a]=h(I,F-1-C);return`rgb(${L*S}, ${D*S}, ${a*S})`}},b=()=>{let d=e.el.clientWidth,l=Math.round(e.room.down()),h=[d,l].join();if(h===E)return;E=h,o.forEach(a=>a.tl?.kill()),f=F*O,u=f+l,e.el.style.setProperty("--above",`${f}px`),e.el.style.setProperty("--below",`${l}px`),x=Math.min(2,devicePixelRatio||1),c.width=Math.round(d*x),c.height=Math.round((f+l)*x);let I=t(d),C=Math.ceil(d/O),S=[];for(let a=gsap.utils.random(4,40);a<C;a+=gsap.utils.random(22,55))S.push({col:a,opens:gsap.utils.random(0,10),pace:gsap.utils.random(.7,1.4),reach:gsap.utils.random(9,25)});o=[];for(let a=0;a<F;a++)for(let i=0;i<C;i++){let r=gsap.utils.random(.8,1.1),p=1/0;S.forEach(g=>{let M=Math.hypot(i-g.col,a*1.6);M<g.reach*r&&(p=Math.min(p,g.opens+M*g.pace))}),o.push({col:i,row:a,colour:I(i,a),order:p+gsap.utils.random(0,3),size:O*gsap.utils.random(.7,1.15),jx:gsap.utils.random(-1,1),jy:gsap.utils.random(-1,1),x:0,y:0})}o.sort((a,i)=>a.order-i.order);let L=o.filter(a=>a.order<1/0),D=new Array(C).fill(0);L.forEach((a,i)=>{a.at=(innerHeight+l)*(.04+.86*i/(L.length-1)),a.left=a.col*O,a.top=f-(a.row+1)*O;let r=gsap.utils.random(-6,6),p=gsap.utils.random(0,8),g=A=>(p+Math.sqrt(p*p+2*de*A))/de,M=A=>u-(D[A]+1)*O-a.top,v=gsap.utils.clamp(0,C-1,Math.round((a.left+r*g(M(a.col)))/O)),T=g(M(v));v=gsap.utils.clamp(0,C-1,Math.round((a.left+r*T)/O));let P={x:v*O-a.left,y:M(v)},m=v;for(;;){let A=Math.random()<.35?2:1,_=[m-1,m+1].filter(H=>H>=0&&H<C&&D[H]<D[m]-A);if(!_.length)break;m=gsap.utils.random(_)}let R={x:m*O-a.left,y:M(m)};D[m]++,a.tl=gsap.timeline({paused:!0,onUpdate:()=>w=!0}).to(a,{physics2D:{velocity:Math.hypot(r,p),angle:Math.atan2(-p,r)*180/Math.PI,gravity:de},duration:T,ease:"none"}).set(a,P).to(a,{...R,duration:.05*Math.abs(m-v),ease:"power1.in"}),a.out=!1}),y(!1)},y=(d=!0)=>{o.forEach(l=>{if(!l.tl)return;let h=e.travel>l.at;h!==l.out&&(l.out=h,d?h?l.tl.timeScale(1).play():l.tl.timeScale(2).reverse():l.tl.progress(h?1:0))}),w=!0},k=()=>{s.setTransform(1,0,0,1,0,0),s.clearRect(0,0,c.width,c.height),s.setTransform(x,0,0,x,0,0),s.fillStyle=n,o.forEach(({tl:d,left:l,top:h,row:I})=>{d?.time()&&s.fillRect(l,h,O,I?O:O+2)}),o.forEach(({tl:d,left:l,top:h,x:I,y:C,colour:S,size:L,jx:D,jy:a})=>{d?.time()&&(s.fillStyle=S,s.fillRect(l+I+D+(O-L)/2,h+C+a+(O-L)/2,L,L))})};b(),addEventListener("resize",b),e.onChange(()=>y()),gsap.ticker.add(()=>{w&&(w=!1,k())})}var fe={};$(fe,{default:()=>Ae});gsap.registerPlugin(Physics2DPlugin);var X=7,Ke=6,Y=3,Le=.55,pe=1200;function Ae(e){let{room:n}=e,c=getComputedStyle(document.documentElement).getPropertyValue("--paper").trim(),s=document.createElement("canvas"),o=s.getContext("2d");e.el.append(s);let f=[],u=0,x=1,w=!0,E="",t=(d,l)=>{let h=[],I=d.left+l,C=d.top+X/2,S=Math.PI;for(let L=0;L<=l;L+=Y){let D=Math.cos(S),a=Math.sin(S)*Le;h.push({x:I,y:C,turn:S,angle:Math.atan2(a,D)});let i=d.radius*Math.max(.4,1-.6*L/d.length);S-=Y/i,I+=Math.cos(S)*Y,C+=Math.sin(S)*Y*Le}return h},b=()=>{let d=e.el.clientWidth,l=Math.round(n.down()),h=Math.min(Ke,Math.floor((n.up()-4)/X)),I=[d,l,h].join();if(I===E)return;E=I,f.forEach(i=>i.tl?.kill()),u=h*X,e.el.style.setProperty("--above",`${u}px`),e.el.style.setProperty("--below",`${l}px`),x=Math.min(2,devicePixelRatio||1),s.width=Math.round(d*x),s.height=Math.round((u+l)*x);let C=e.photo.box(),S=e.hero.offsetHeight,L=e.img.naturalWidth/C.width;f=[];for(let i=0;i<h;i++){let r=u-(i+1)*X;for(let p=gsap.utils.random(-60,0);p<d;){let g=Math.round(gsap.utils.random(120,320));f.push({left:p,top:r,length:g,row:i,radius:gsap.utils.random(30,48),sy:(S-u+r-C.y)*L,toImage:L,box:C,veil:e.veil.at((S-u+r+X/2)/S),peel:0,x:0,y:0,rotation:0,order:i+p/d+gsap.utils.random(-.15,.15)}),p+=g}}f.sort((i,r)=>i.order-r.order);let D=u+l-4,a=new Array(Math.ceil(d/24)+1).fill(0);f.forEach((i,r)=>{i.at=(innerHeight+l)*(.04+.86*r/Math.max(1,f.length-1)),i.out=!1;let p=t(i,i.length),g=p.map(B=>B.x),M=p.map(B=>B.y),v={left:Math.min(...g),right:Math.max(...g),top:Math.min(...M),bottom:Math.max(...M)};i.centre={x:(v.left+v.right)/2,y:(v.top+v.bottom)/2};let T=Math.max(...p.map(B=>Math.hypot(B.x-i.centre.x,B.y-i.centre.y)))+X/2,P=gsap.utils.random(-40,40),m=a.slice(Math.max(0,Math.floor((v.left+P)/24)),Math.max(1,Math.ceil((v.right+P)/24))),R=Math.min(Math.max(0,...m),l*.45),A=Math.max(0,D-R-(i.centre.y+T));for(let B=Math.floor((v.left+P)/24);B<Math.ceil((v.right+P)/24);B++)B>=0&&B<a.length&&(a[B]=R+(v.bottom-v.top)*.5);let _=gsap.utils.random(20,60),H=(_+Math.sqrt(_*_+2*pe*A))/pe;i.tl=gsap.timeline({paused:!0,onUpdate:()=>w=!0}).to(i,{peel:1,duration:.4+i.length/700,ease:"none"}).to(i,{physics2D:{velocity:Math.hypot(P/H,_),angle:Math.atan2(-_,P/H)*180/Math.PI,gravity:pe},duration:H,ease:"none"}).to(i,{rotation:gsap.utils.random(-120,120),duration:H,ease:"power1.in"},"<").set(i,{x:P,y:A})}),y(!1)},y=(d=!0)=>{f.forEach(l=>{if(!l.tl)return;let h=e.travel>l.at;h!==l.out&&(l.out=h,d?h?l.tl.timeScale(1).play():l.tl.timeScale(2).reverse():l.tl.progress(h?1:0))}),w=!0},k=()=>{o.setTransform(1,0,0,1,0,0),o.clearRect(0,0,s.width,s.height),o.fillStyle=c,f.forEach(({tl:d,left:l,top:h,length:I,peel:C,row:S})=>{if(!d?.time())return;let L=Math.round(l*x),D=Math.round(h*x),a=S===0?u+2:h+X;o.fillRect(L,D,Math.round((l+I*C)*x)-L,Math.round(a*x)-D)}),o.fillStyle="#000",f.forEach(d=>{let{tl:l,peel:h,length:I,left:C,sy:S,toImage:L,box:D,veil:a,x:i,y:r,rotation:p,centre:g}=d;if(!l?.time())return;let M=I*h,v=t(d,M);for(let T=0;T<v.length-1;T++){let{angle:P,turn:m}=v[T],R=v[T+1],A=Math.hypot(R.x-v[T].x,R.y-v[T].y),_=X*(.45+.55*Math.abs(Math.cos(m))),H=C+M-(T+1)*Y;o.setTransform(x,0,0,x,0,0),o.translate(g.x+i,g.y+r),o.rotate(p*Math.PI/180),o.translate(R.x-g.x,R.y-g.y),o.rotate(P+Math.PI),o.globalAlpha=1,o.drawImage(e.img,(H-D.x)*L,S,Y*L,X*L,-.4,-_/2,A+.8,_);let B=.5+.5*(.5+.5*Math.cos(m-Math.PI));o.globalAlpha=1-(1-a)*B,o.fillRect(-.4,-_/2,A+.8,_)}}),o.globalAlpha=1};b(),addEventListener("resize",b),e.onChange(()=>y()),gsap.ticker.add(()=>{w&&(w=!1,k())})}var me={};$(me,{default:()=>_e,fonts:()=>Ze});var Je=["Afoot and light-hearted I take to the open road,","Healthy, free, the world before me,","The long brown path before me leading wherever I choose.","Henceforth I ask not good-fortune, I myself am good-fortune,","Henceforth I whimper no more, postpone no more, need nothing,","Done with indoor complaints, libraries, querulous criticisms,","Strong and content I travel the open road.","The earth, that is sufficient,","I do not want the constellations any nearer,","I know they are very well where they are,","I know they suffice for those who belong to them.","(Still here I carry my old delicious burdens,","I carry them, men and women, I carry them with me wherever I go,","I swear it is impossible for me to get rid of them,","I am fill\u2019d with them, and I will fill them in return.)","You air that serves me with breath to speak!","You objects that call from diffusion my meanings and give them shape!","You light that wraps me and all things in delicate equable showers!","You paths worn in the irregular hollows by the roadsides!","I believe you are latent with unseen existences, you are so dear to me.","You flagg\u2019d walks of the cities! you strong curbs at the edges!","You ferries! you planks and posts of wharves! you timber-lined side! you distant ships!","You rows of houses! you window-pierc\u2019d facades! you roofs!","You porches and entrances! you copings and iron guards!","You windows whose transparent shells might expose so much!","You doors and ascending steps! you arches!","You gray stones of interminable pavements! you trodden crossings!","From all that has touch\u2019d you I believe you have imparted to yourselves, and now would impart the same secretly to me,","From the living and the dead you have peopled your impassive surfaces, and the spirits thereof would be evident and amicable with me.","From this hour I ordain myself loos\u2019d of limits and imaginary lines,","Going where I list, my own master total and absolute,","Listening to others, considering well what they say,","Pausing, searching, receiving, contemplating,","Gently, but with undeniable will, divesting myself of the holds that would hold me.","I inhale great draughts of space,","The east and the west are mine, and the north and the south are mine.","I am larger, better than I thought,","I did not know I held so much goodness."],J=`${Je.join(" ")} `.toUpperCase().replaceAll("\u2019","'"),Q=[" ",...new Set(J.replaceAll(" ",""))].join(""),Qe=1,Ze=["1em 'Kode Mono'"];function _e(e){let{room:n}=e,c=document.createElement("canvas"),s=document.createElement("canvas");s.width=J.length,s.height=1;let o=s.getContext("2d"),f=o.createImageData(J.length,1);[...J].forEach((t,b)=>{f.data[b*4]=Q.indexOf(t),f.data[b*4+3]=255}),o.putImageData(f,0,0);let u={size:0,cell:[0,0],rows:0,below:0},x=()=>{let t=Math.round(gsap.utils.clamp(10,14,innerWidth/100)),b=c.getContext("2d");b.font=`${t}px 'Kode Mono'`;let y=[b.measureText("M").width,Math.round(t*1.3)];if(u.rows=Math.min(16,Math.floor(n.up()/y[1])),u.below=Math.min(Qe,Math.floor(n.down()/y[1])),t===u.size)return;u.size=t,u.cell=y;let k=2,d=Math.round(y[0]*k);c.width=d*Q.length,c.height=y[1]*k,b.font=`${t*k}px 'Kode Mono'`,b.textAlign="center",b.textBaseline="middle",b.fillStyle="#fff",[...Q].forEach((l,h)=>b.fillText(l,(h+.5)*d,c.height/2))},w=new U(e,{above:()=>(x(),u.rows*u.cell[1]),below:()=>u.below*u.cell[1],textures:{uType:()=>c,uText:()=>s},uniforms:{uGlyphs:Q.length,uLength:J.length,uInk:gsap.utils.splitColor(getComputedStyle(document.documentElement).getPropertyValue("--ink").trim()).map(t=>t/1255)},dpr:2,fragment:`
      uniform vec2 uCell; // a character's cell, px
      uniform float uRows; // rows of type above the edge
      uniform float uBelow; // rows below it
      uniform float uCols; // cells across
      uniform float uGlyphs; // characters in uType
      uniform sampler2D uType;
      uniform sampler2D uText; // the poem: each character's place in uType, in red
      uniform float uLength; // characters in the poem
      uniform vec3 uInk; // the page's text colour

      void main() {
        vec2 px = vPx;
        // Cells counted from the edge: row 0 is just above it, -1 just below.
        float col = floor(px.x / uCell.x);
        float row = floor((uEdge - px.y) / uCell.y);
        vec2 cell = vec2(col, row);
        vec2 inCell = vec2(fract(px.x / uCell.x), 1.0 - fract((uEdge - px.y) / uCell.y));

        // How many rows, up from the lowest, are type: more as the seam
        // comes up, all of them by two thirds of the way, the frontier
        // breaking up into clumps a few rows either way.
        float depth = row + uBelow;
        float reach = uProgress * (uRows + uBelow) * 1.5 + (noise(cell * vec2(0.35, 0.6) + 3.0) - 0.5) * 8.0 * smoothstep(0.0, 0.05, uProgress);
        if (depth >= reach) {
          outColor = vec4(0.0);
          return;
        }

        // The character: the poem's, in reading order, left to right and
        // down from the top row, starting again when it runs out. Towards
        // the page more and more cells are left blank, and while the page
        // moves some are swapped for random ones, more the faster it goes,
        // picked again every 32px it travels.
        float index = (uRows - 1.0 - row) * uCols + col;
        float glyph = floor(texelFetch(uText, ivec2(int(mod(index, uLength)), 0), 0).r * 255.0 + 0.5);
        float thin = clamp((depth + 1.0) / (uBelow + 3.0), 0.0, 1.0);
        float beat = floor(uTravel / 32.0);
        if (hash(cell + 4.3) >= thin) glyph = 0.0;
        if (hash(cell + beat * 0.37) < min(abs(uVelocity) / 4000.0, 0.6)) glyph = floor(hash(cell * 1.7 + beat) * uGlyphs);

        // Each character is the photograph's colour where it stands,
        // deepened a touch so the palest still read, on white (over the
        // page, its own white): dark where the picture is dark, faint where
        // it's light, so the picture shows through the poem.
        float a = texture(uType, vec2((glyph + inCell.x) / uGlyphs, inCell.y)).a;
        outColor = vec4(mix(uPaper, mix(photo(px), uInk, 0.15), a), 1.0);
      }`}),E=()=>{w.set({uCell:u.cell,uRows:u.rows,uBelow:u.below,uCols:Math.ceil(e.el.clientWidth/u.cell[0])}),w.render()};e.onChange(E),addEventListener("resize",E),E()}var ge={contour:oe,craquelure:re,crumble:ne,fray:se,ink:ie,marble:le,mist:he,roots:ce,sediment:ue,shavings:fe,typeset:me};function et(e){for(let n of e.querySelectorAll(".next__label,.next__text")){let c=n.textContent;n.children.length||(n.setAttribute("aria-label",c),n.replaceChildren(...Array.from(c,s=>{let o=document.createElement("span");return o.className="next__char",o.setAttribute("aria-hidden","true"),o.textContent=s,o})))}}async function He(e,n,c,s="marble"){if(!ye()||!n||!e||!c)return;let o=ge[s];if(!o||(await n.decode().catch(()=>{}),!n.naturalWidth))return;o.letters&&et(c);let f=document.createElement("div");f.className="scene-seam-strip",f.setAttribute("aria-hidden","true"),e.classList.add("seam-host"),e.append(f);let u=[],x=Object.assign([0,0,.5,0],{at(){return 0},gradient(E,t,b){let y=E.createLinearGradient(0,t,0,t+b);return y.addColorStop(0,"transparent"),y.addColorStop(1,"transparent"),y}}),w={el:f,hero:e,img:n,next:c,veil:x,progress:0,travel:0,velocity:0,inView:!1,room:{up:()=>Math.max(72,Math.min(160,e.clientHeight*.29)),down:()=>150},onChange(E){u.push(E)},onSplit(){},photo:{box(){let E=n.getBoundingClientRect(),t=e.getBoundingClientRect(),b=Math.max(E.width/n.naturalWidth,E.height/n.naturalHeight),y=n.naturalWidth*b,k=n.naturalHeight*b;return{x:E.left-t.left+(E.width-y)/2,y:E.top-t.top+(E.height-k)/2,width:y,height:k}},bleed(E){e.style.setProperty("--bleed",E+"px")},colours(E,t,b,y){let k=this.box(),d=n.naturalWidth/k.width,l=document.createElement("canvas");l.width=b,l.height=y;let h=l.getContext("2d",{willReadFrequently:!0});h.drawImage(n,-k.x*d,(E-k.y)*d,e.offsetWidth*d,t*d,0,0,b,y);let I=h.getImageData(0,0,b,y).data;return(C,S)=>[...I.slice((S*b+C)*4,(S*b+C)*4+3)]}}};try{o.default(w),new IntersectionObserver(([E])=>{w.inView=E.isIntersecting}).observe(f),window.ScrollTrigger.create({trigger:e,start:"bottom 94%",end:"bottom 19%",onUpdate(E){w.progress=E.progress,w.travel=E.progress*innerHeight,w.velocity=E.getVelocity(),u.forEach(t=>t())}}),e.dataset.seamEffect=s}catch{f.remove(),e.dataset.seamEffect="image"}}var we=document.querySelector("[data-seam-select]"),De=document.querySelector("[data-seam]"),Z=new URL(location.href),Be=Z.searchParams.get("effect"),Oe=Object.hasOwn(ge,Be)?Be:"marble";we.value=Oe;we.addEventListener("change",()=>{Z.searchParams.set("effect",we.value),Z.hash="seam-preview",location.assign(Z.href)});He(De,De.querySelector("img"),document.querySelector(".seam-after"),Oe);})();
