(()=>{var ki=Object.defineProperty;var se=(t,e)=>{for(var r in e)ki(t,r,{get:e[r],enumerable:!0})};var{gsap:qt,ScrollTrigger:Xs,Flip:Gt,SplitText:Ws}=window,Ui=matchMedia("(prefers-reduced-motion: reduce)"),W=()=>window.StudioMotion?.enabled?.()??(!Ui.matches&&document.documentElement.dataset.motion!=="paused");function Xt(t,e){let r=W()?Gt.getState(t,{props:"opacity"}):null;e(),r?Gt.from(r,{absolute:!1,scale:!0,duration:.55,ease:"power2.inOut",onComplete:window.refreshScroll}):window.refreshScroll?.()}function Wt(t){if(matchMedia("(hover: hover) and (pointer: fine)").matches)for(let e of t){let r=qt.quickTo(e,"x",{duration:.52,ease:"power3.out"}),i=qt.quickTo(e,"y",{duration:.52,ease:"power3.out"});e.addEventListener("pointermove",s=>{if(!W())return;let n=e.getBoundingClientRect();r((s.clientX-n.left-n.width/2)*.13),i((s.clientY-n.top-n.height/2)*.19)}),e.addEventListener("pointerleave",()=>{r(0),i(0)}),e.addEventListener("blur",()=>{r(0),i(0)})}}function de(t){let e=t[0],r=t[1],i=t[2];return Math.sqrt(e*e+r*r+i*i)}function ze(t,e){return t[0]=e[0],t[1]=e[1],t[2]=e[2],t}function Ht(t,e,r,i){return t[0]=e,t[1]=r,t[2]=i,t}function Ze(t,e,r){return t[0]=e[0]+r[0],t[1]=e[1]+r[1],t[2]=e[2]+r[2],t}function Je(t,e,r){return t[0]=e[0]-r[0],t[1]=e[1]-r[1],t[2]=e[2]-r[2],t}function jt(t,e,r){return t[0]=e[0]*r[0],t[1]=e[1]*r[1],t[2]=e[2]*r[2],t}function Yt(t,e,r){return t[0]=e[0]/r[0],t[1]=e[1]/r[1],t[2]=e[2]/r[2],t}function De(t,e,r){return t[0]=e[0]*r,t[1]=e[1]*r,t[2]=e[2]*r,t}function $t(t,e){let r=e[0]-t[0],i=e[1]-t[1],s=e[2]-t[2];return Math.sqrt(r*r+i*i+s*s)}function Qt(t,e){let r=e[0]-t[0],i=e[1]-t[1],s=e[2]-t[2];return r*r+i*i+s*s}function et(t){let e=t[0],r=t[1],i=t[2];return e*e+r*r+i*i}function Kt(t,e){return t[0]=-e[0],t[1]=-e[1],t[2]=-e[2],t}function Zt(t,e){return t[0]=1/e[0],t[1]=1/e[1],t[2]=1/e[2],t}function Oe(t,e){let r=e[0],i=e[1],s=e[2],n=r*r+i*i+s*s;return n>0&&(n=1/Math.sqrt(n)),t[0]=e[0]*n,t[1]=e[1]*n,t[2]=e[2]*n,t}function tt(t,e){return t[0]*e[0]+t[1]*e[1]+t[2]*e[2]}function rt(t,e,r){let i=e[0],s=e[1],n=e[2],o=r[0],a=r[1],h=r[2];return t[0]=s*h-n*a,t[1]=n*o-i*h,t[2]=i*a-s*o,t}function Jt(t,e,r,i){let s=e[0],n=e[1],o=e[2];return t[0]=s+i*(r[0]-s),t[1]=n+i*(r[1]-n),t[2]=o+i*(r[2]-o),t}function er(t,e,r,i,s){let n=Math.exp(-i*s),o=e[0],a=e[1],h=e[2];return t[0]=r[0]+(o-r[0])*n,t[1]=r[1]+(a-r[1])*n,t[2]=r[2]+(h-r[2])*n,t}function tr(t,e,r){let i=e[0],s=e[1],n=e[2],o=r[3]*i+r[7]*s+r[11]*n+r[15];return o=o||1,t[0]=(r[0]*i+r[4]*s+r[8]*n+r[12])/o,t[1]=(r[1]*i+r[5]*s+r[9]*n+r[13])/o,t[2]=(r[2]*i+r[6]*s+r[10]*n+r[14])/o,t}function rr(t,e,r){let i=e[0],s=e[1],n=e[2],o=r[3]*i+r[7]*s+r[11]*n+r[15];return o=o||1,t[0]=(r[0]*i+r[4]*s+r[8]*n)/o,t[1]=(r[1]*i+r[5]*s+r[9]*n)/o,t[2]=(r[2]*i+r[6]*s+r[10]*n)/o,t}function ir(t,e,r){let i=e[0],s=e[1],n=e[2];return t[0]=i*r[0]+s*r[3]+n*r[6],t[1]=i*r[1]+s*r[4]+n*r[7],t[2]=i*r[2]+s*r[5]+n*r[8],t}function sr(t,e,r){let i=e[0],s=e[1],n=e[2],o=r[0],a=r[1],h=r[2],c=r[3],l=a*n-h*s,d=h*i-o*n,u=o*s-a*i,f=a*u-h*d,p=h*l-o*u,g=o*d-a*l,m=c*2;return l*=m,d*=m,u*=m,f*=2,p*=2,g*=2,t[0]=i+l+f,t[1]=s+d+p,t[2]=n+u+g,t}var nr=(function(){let t=[0,0,0],e=[0,0,0];return function(r,i){ze(t,r),ze(e,i),Oe(t,t),Oe(e,e);let s=tt(t,e);return s>1?0:s<-1?Math.PI:Math.acos(s)}})();function or(t,e){return t[0]===e[0]&&t[1]===e[1]&&t[2]===e[2]}var k=class t extends Array{constructor(e=0,r=e,i=e){return super(e,r,i),this}get x(){return this[0]}get y(){return this[1]}get z(){return this[2]}set x(e){this[0]=e}set y(e){this[1]=e}set z(e){this[2]=e}set(e,r=e,i=e){return e.length?this.copy(e):(Ht(this,e,r,i),this)}copy(e){return ze(this,e),this}add(e,r){return r?Ze(this,e,r):Ze(this,this,e),this}sub(e,r){return r?Je(this,e,r):Je(this,this,e),this}multiply(e){return e.length?jt(this,this,e):De(this,this,e),this}divide(e){return e.length?Yt(this,this,e):De(this,this,1/e),this}inverse(e=this){return Zt(this,e),this}len(){return de(this)}distance(e){return e?$t(this,e):de(this)}squaredLen(){return et(this)}squaredDistance(e){return e?Qt(this,e):et(this)}negate(e=this){return Kt(this,e),this}cross(e,r){return r?rt(this,e,r):rt(this,this,e),this}scale(e){return De(this,this,e),this}normalize(){return Oe(this,this),this}dot(e){return tt(this,e)}equals(e){return or(this,e)}applyMatrix3(e){return ir(this,this,e),this}applyMatrix4(e){return tr(this,this,e),this}scaleRotateMatrix4(e){return rr(this,this,e),this}applyQuaternion(e){return sr(this,this,e),this}angle(e){return nr(this,e)}lerp(e,r){return Jt(this,this,e,r),this}smoothLerp(e,r,i){return er(this,this,e,r,i),this}clone(){return new t(this[0],this[1],this[2])}fromArray(e,r=0){return this[0]=e[r],this[1]=e[r+1],this[2]=e[r+2],this}toArray(e=[],r=0){return e[r]=this[0],e[r+1]=this[1],e[r+2]=this[2],e}transformDirection(e){let r=this[0],i=this[1],s=this[2];return this[0]=e[0]*r+e[4]*i+e[8]*s,this[1]=e[1]*r+e[5]*i+e[9]*s,this[2]=e[2]*r+e[6]*i+e[10]*s,this.normalize()}};var hr=new k,Bi=1,Ni=1,lr=!1,ke=class{constructor(e,r={}){e.canvas||console.error("gl not passed as first argument to Geometry"),this.gl=e,this.attributes=r,this.id=Bi++,this.VAOs={},this.drawRange={start:0,count:0},this.instancedCount=0,this.gl.renderer.bindVertexArray(null),this.gl.renderer.currentGeometry=null,this.glState=this.gl.renderer.state;for(let i in r)this.addAttribute(i,r[i])}addAttribute(e,r){if(this.attributes[e]=r,r.id=Ni++,r.size=r.size||1,r.type=r.type||(r.data.constructor===Float32Array?this.gl.FLOAT:r.data.constructor===Uint16Array?this.gl.UNSIGNED_SHORT:this.gl.UNSIGNED_INT),r.target=e==="index"?this.gl.ELEMENT_ARRAY_BUFFER:this.gl.ARRAY_BUFFER,r.normalized=r.normalized||!1,r.stride=r.stride||0,r.offset=r.offset||0,r.count=r.count||(r.stride?r.data.byteLength/r.stride:r.data.length/r.size),r.divisor=r.instanced||0,r.needsUpdate=!1,r.usage=r.usage||this.gl.STATIC_DRAW,r.buffer||this.updateAttribute(r),r.divisor){if(this.isInstanced=!0,this.instancedCount&&this.instancedCount!==r.count*r.divisor)return console.warn("geometry has multiple instanced buffers of different length"),this.instancedCount=Math.min(this.instancedCount,r.count*r.divisor);this.instancedCount=r.count*r.divisor}else e==="index"?this.drawRange.count=r.count:this.attributes.index||(this.drawRange.count=Math.max(this.drawRange.count,r.count))}updateAttribute(e){let r=!e.buffer;r&&(e.buffer=this.gl.createBuffer()),this.glState.boundBuffer!==e.buffer&&(this.gl.bindBuffer(e.target,e.buffer),this.glState.boundBuffer=e.buffer),r?this.gl.bufferData(e.target,e.data,e.usage):this.gl.bufferSubData(e.target,0,e.data),e.needsUpdate=!1}setIndex(e){this.addAttribute("index",e)}setDrawRange(e,r){this.drawRange.start=e,this.drawRange.count=r}setInstancedCount(e){this.instancedCount=e}createVAO(e){this.VAOs[e.attributeOrder]=this.gl.renderer.createVertexArray(),this.gl.renderer.bindVertexArray(this.VAOs[e.attributeOrder]),this.bindAttributes(e)}bindAttributes(e){e.attributeLocations.forEach((r,{name:i,type:s})=>{if(!this.attributes[i]){console.warn(`active attribute ${i} not being supplied`);return}let n=this.attributes[i];this.gl.bindBuffer(n.target,n.buffer),this.glState.boundBuffer=n.buffer;let o=1;s===35674&&(o=2),s===35675&&(o=3),s===35676&&(o=4);let a=n.size/o,h=o===1?0:o*o*4,c=o===1?0:o*4;for(let l=0;l<o;l++)this.gl.vertexAttribPointer(r+l,a,n.type,n.normalized,n.stride+h,n.offset+l*c),this.gl.enableVertexAttribArray(r+l),this.gl.renderer.vertexAttribDivisor(r+l,n.divisor)}),this.attributes.index&&this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER,this.attributes.index.buffer)}draw({program:e,mode:r=this.gl.TRIANGLES}){this.gl.renderer.currentGeometry!==`${this.id}_${e.attributeOrder}`&&(this.VAOs[e.attributeOrder]||this.createVAO(e),this.gl.renderer.bindVertexArray(this.VAOs[e.attributeOrder]),this.gl.renderer.currentGeometry=`${this.id}_${e.attributeOrder}`),e.attributeLocations.forEach((s,{name:n})=>{let o=this.attributes[n];o.needsUpdate&&this.updateAttribute(o)});let i=2;this.attributes.index?.type===this.gl.UNSIGNED_INT&&(i=4),this.isInstanced?this.attributes.index?this.gl.renderer.drawElementsInstanced(r,this.drawRange.count,this.attributes.index.type,this.attributes.index.offset+this.drawRange.start*i,this.instancedCount):this.gl.renderer.drawArraysInstanced(r,this.drawRange.start,this.drawRange.count,this.instancedCount):this.attributes.index?this.gl.drawElements(r,this.drawRange.count,this.attributes.index.type,this.attributes.index.offset+this.drawRange.start*i):this.gl.drawArrays(r,this.drawRange.start,this.drawRange.count)}getPosition(){let e=this.attributes.position;if(e.data)return e;if(!lr)return console.warn("No position buffer data found to compute bounds"),lr=!0}computeBoundingBox(e){e||(e=this.getPosition());let r=e.data,i=e.size;this.bounds||(this.bounds={min:new k,max:new k,center:new k,scale:new k,radius:1/0});let s=this.bounds.min,n=this.bounds.max,o=this.bounds.center,a=this.bounds.scale;s.set(1/0),n.set(-1/0);for(let h=0,c=r.length;h<c;h+=i){let l=r[h],d=r[h+1],u=r[h+2];s.x=Math.min(l,s.x),s.y=Math.min(d,s.y),s.z=Math.min(u,s.z),n.x=Math.max(l,n.x),n.y=Math.max(d,n.y),n.z=Math.max(u,n.z)}a.sub(n,s),o.add(s,n).divide(2)}computeBoundingSphere(e){e||(e=this.getPosition());let r=e.data,i=e.size;this.bounds||this.computeBoundingBox(e);let s=0;for(let n=0,o=r.length;n<o;n+=i)hr.fromArray(r,n),s=Math.max(s,this.bounds.center.squaredDistance(hr));this.bounds.radius=Math.sqrt(s)}remove(){for(let e in this.VAOs)this.gl.renderer.deleteVertexArray(this.VAOs[e]),delete this.VAOs[e];for(let e in this.attributes)this.gl.deleteBuffer(this.attributes[e].buffer),delete this.attributes[e]}};var Vi=1,cr={},pe=class{constructor(e,{vertex:r,fragment:i,uniforms:s={},transparent:n=!1,cullFace:o=e.BACK,frontFace:a=e.CCW,depthTest:h=!0,depthWrite:c=!0,depthFunc:l=e.LEQUAL}={}){e.canvas||console.error("gl not passed as first argument to Program"),this.gl=e,this.uniforms=s,this.id=Vi++,r||console.warn("vertex shader not supplied"),i||console.warn("fragment shader not supplied"),this.transparent=n,this.cullFace=o,this.frontFace=a,this.depthTest=h,this.depthWrite=c,this.depthFunc=l,this.blendFunc={},this.blendEquation={},this.stencilFunc={},this.stencilOp={},this.transparent&&!this.blendFunc.src&&(this.gl.renderer.premultipliedAlpha?this.setBlendFunc(this.gl.ONE,this.gl.ONE_MINUS_SRC_ALPHA):this.setBlendFunc(this.gl.SRC_ALPHA,this.gl.ONE_MINUS_SRC_ALPHA)),this.vertexShader=e.createShader(e.VERTEX_SHADER),this.fragmentShader=e.createShader(e.FRAGMENT_SHADER),this.program=e.createProgram(),e.attachShader(this.program,this.vertexShader),e.attachShader(this.program,this.fragmentShader),this.setShaders({vertex:r,fragment:i})}setShaders({vertex:e,fragment:r}){if(e&&(this.gl.shaderSource(this.vertexShader,e),this.gl.compileShader(this.vertexShader),this.gl.getShaderInfoLog(this.vertexShader)!==""&&console.warn(`${this.gl.getShaderInfoLog(this.vertexShader)}
Vertex Shader
${ur(e)}`)),r&&(this.gl.shaderSource(this.fragmentShader,r),this.gl.compileShader(this.fragmentShader),this.gl.getShaderInfoLog(this.fragmentShader)!==""&&console.warn(`${this.gl.getShaderInfoLog(this.fragmentShader)}
Fragment Shader
${ur(r)}`)),this.gl.linkProgram(this.program),!this.gl.getProgramParameter(this.program,this.gl.LINK_STATUS))return console.warn(this.gl.getProgramInfoLog(this.program));this.uniformLocations=new Map;let i=this.gl.getProgramParameter(this.program,this.gl.ACTIVE_UNIFORMS);for(let o=0;o<i;o++){let a=this.gl.getActiveUniform(this.program,o);this.uniformLocations.set(a,this.gl.getUniformLocation(this.program,a.name));let h=a.name.match(/(\w+)/g);a.uniformName=h[0],a.nameComponents=h.slice(1)}this.attributeLocations=new Map;let s=[],n=this.gl.getProgramParameter(this.program,this.gl.ACTIVE_ATTRIBUTES);for(let o=0;o<n;o++){let a=this.gl.getActiveAttrib(this.program,o),h=this.gl.getAttribLocation(this.program,a.name);h!==-1&&(s[h]=a.name,this.attributeLocations.set(a,h))}this.attributeOrder=s.join("")}setBlendFunc(e,r,i,s){this.blendFunc.src=e,this.blendFunc.dst=r,this.blendFunc.srcAlpha=i,this.blendFunc.dstAlpha=s,e&&(this.transparent=!0)}setBlendEquation(e,r){this.blendEquation.modeRGB=e,this.blendEquation.modeAlpha=r}setStencilFunc(e,r,i){this.stencilRef=r,this.stencilFunc.func=e,this.stencilFunc.ref=r,this.stencilFunc.mask=i}setStencilOp(e,r,i){this.stencilOp.stencilFail=e,this.stencilOp.depthFail=r,this.stencilOp.depthPass=i}applyState(){this.depthTest?this.gl.renderer.enable(this.gl.DEPTH_TEST):this.gl.renderer.disable(this.gl.DEPTH_TEST),this.cullFace?this.gl.renderer.enable(this.gl.CULL_FACE):this.gl.renderer.disable(this.gl.CULL_FACE),this.blendFunc.src?this.gl.renderer.enable(this.gl.BLEND):this.gl.renderer.disable(this.gl.BLEND),this.cullFace&&this.gl.renderer.setCullFace(this.cullFace),this.gl.renderer.setFrontFace(this.frontFace),this.gl.renderer.setDepthMask(this.depthWrite),this.gl.renderer.setDepthFunc(this.depthFunc),this.blendFunc.src&&this.gl.renderer.setBlendFunc(this.blendFunc.src,this.blendFunc.dst,this.blendFunc.srcAlpha,this.blendFunc.dstAlpha),this.gl.renderer.setBlendEquation(this.blendEquation.modeRGB,this.blendEquation.modeAlpha),this.stencilFunc.func||this.stencilOp.stencilFail?this.gl.renderer.enable(this.gl.STENCIL_TEST):this.gl.renderer.disable(this.gl.STENCIL_TEST),this.gl.renderer.setStencilFunc(this.stencilFunc.func,this.stencilFunc.ref,this.stencilFunc.mask),this.gl.renderer.setStencilOp(this.stencilOp.stencilFail,this.stencilOp.depthFail,this.stencilOp.depthPass)}use({flipFaces:e=!1}={}){let r=-1;this.gl.renderer.state.currentProgram===this.id||(this.gl.useProgram(this.program),this.gl.renderer.state.currentProgram=this.id),this.uniformLocations.forEach((s,n)=>{let o=this.uniforms[n.uniformName];for(let a of n.nameComponents){if(!o)break;if(a in o)o=o[a];else{if(Array.isArray(o.value))break;o=void 0;break}}if(!o)return dr(`Active uniform ${n.name} has not been supplied`);if(o&&o.value===void 0)return dr(`${n.name} uniform is missing a value parameter`);if(o.value.texture)return r=r+1,o.value.update(r),it(this.gl,n.type,s,r);if(o.value.length&&o.value[0].texture){let a=[];return o.value.forEach(h=>{r=r+1,h.update(r),a.push(r)}),it(this.gl,n.type,s,a)}it(this.gl,n.type,s,o.value)}),this.applyState(),e&&this.gl.renderer.setFrontFace(this.frontFace===this.gl.CCW?this.gl.CW:this.gl.CCW)}remove(){this.gl.deleteProgram(this.program)}};function it(t,e,r,i){i=i.length?qi(i):i;let s=t.renderer.state.uniformLocations.get(r);if(i.length)if(s===void 0||s.length!==i.length)t.renderer.state.uniformLocations.set(r,i.slice(0));else{if(Gi(s,i))return;s.set?s.set(i):Xi(s,i),t.renderer.state.uniformLocations.set(r,s)}else{if(s===i)return;t.renderer.state.uniformLocations.set(r,i)}switch(e){case 5126:return i.length?t.uniform1fv(r,i):t.uniform1f(r,i);case 35664:return t.uniform2fv(r,i);case 35665:return t.uniform3fv(r,i);case 35666:return t.uniform4fv(r,i);case 35670:case 5124:case 35678:case 36306:case 35680:case 36289:return i.length?t.uniform1iv(r,i):t.uniform1i(r,i);case 35671:case 35667:return t.uniform2iv(r,i);case 35672:case 35668:return t.uniform3iv(r,i);case 35673:case 35669:return t.uniform4iv(r,i);case 35674:return t.uniformMatrix2fv(r,!1,i);case 35675:return t.uniformMatrix3fv(r,!1,i);case 35676:return t.uniformMatrix4fv(r,!1,i)}}function ur(t){let e=t.split(`
`);for(let r=0;r<e.length;r++)e[r]=r+1+": "+e[r];return e.join(`
`)}function qi(t){let e=t.length,r=t[0].length;if(r===void 0)return t;let i=e*r,s=cr[i];s||(cr[i]=s=new Float32Array(i));for(let n=0;n<e;n++)s.set(t[n],n*r);return s}function Gi(t,e){if(t.length!==e.length)return!1;for(let r=0,i=t.length;r<i;r++)if(t[r]!==e[r])return!1;return!0}function Xi(t,e){for(let r=0,i=t.length;r<i;r++)t[r]=e[r]}var st=0;function dr(t){st>100||(console.warn(t),st++,st>100&&console.warn("More than 100 program warnings - stopping logs."))}var nt=new k,Wi=1,fe=class{constructor({canvas:e=document.createElement("canvas"),width:r=300,height:i=150,dpr:s=1,alpha:n=!1,depth:o=!0,stencil:a=!1,antialias:h=!1,premultipliedAlpha:c=!1,preserveDrawingBuffer:l=!1,powerPreference:d="default",autoClear:u=!0,webgl:f=2}={}){let p={alpha:n,depth:o,stencil:a,antialias:h,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:d};this.dpr=s,this.alpha=n,this.color=!0,this.depth=o,this.stencil=a,this.premultipliedAlpha=c,this.autoClear=u,this.id=Wi++,f===2&&(this.gl=e.getContext("webgl2",p)),this.isWebgl2=!!this.gl,this.gl||(this.gl=e.getContext("webgl",p)),this.gl||console.error("unable to create webgl context"),this.gl.renderer=this,this.setSize(r,i),this.state={},this.state.blendFunc={src:this.gl.ONE,dst:this.gl.ZERO},this.state.blendEquation={modeRGB:this.gl.FUNC_ADD},this.state.cullFace=!1,this.state.frontFace=this.gl.CCW,this.state.depthMask=!0,this.state.depthFunc=this.gl.LEQUAL,this.state.premultiplyAlpha=!1,this.state.flipY=!1,this.state.unpackAlignment=4,this.state.framebuffer=null,this.state.viewport={x:0,y:0,width:null,height:null},this.state.textureUnits=[],this.state.activeTextureUnit=0,this.state.boundBuffer=null,this.state.uniformLocations=new Map,this.state.currentProgram=null,this.extensions={},this.isWebgl2?(this.getExtension("EXT_color_buffer_float"),this.getExtension("OES_texture_float_linear")):(this.getExtension("OES_texture_float"),this.getExtension("OES_texture_float_linear"),this.getExtension("OES_texture_half_float"),this.getExtension("OES_texture_half_float_linear"),this.getExtension("OES_element_index_uint"),this.getExtension("OES_standard_derivatives"),this.getExtension("EXT_sRGB"),this.getExtension("WEBGL_depth_texture"),this.getExtension("WEBGL_draw_buffers")),this.getExtension("WEBGL_compressed_texture_astc"),this.getExtension("EXT_texture_compression_bptc"),this.getExtension("WEBGL_compressed_texture_s3tc"),this.getExtension("WEBGL_compressed_texture_etc1"),this.getExtension("WEBGL_compressed_texture_pvrtc"),this.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc"),this.vertexAttribDivisor=this.getExtension("ANGLE_instanced_arrays","vertexAttribDivisor","vertexAttribDivisorANGLE"),this.drawArraysInstanced=this.getExtension("ANGLE_instanced_arrays","drawArraysInstanced","drawArraysInstancedANGLE"),this.drawElementsInstanced=this.getExtension("ANGLE_instanced_arrays","drawElementsInstanced","drawElementsInstancedANGLE"),this.createVertexArray=this.getExtension("OES_vertex_array_object","createVertexArray","createVertexArrayOES"),this.bindVertexArray=this.getExtension("OES_vertex_array_object","bindVertexArray","bindVertexArrayOES"),this.deleteVertexArray=this.getExtension("OES_vertex_array_object","deleteVertexArray","deleteVertexArrayOES"),this.drawBuffers=this.getExtension("WEBGL_draw_buffers","drawBuffers","drawBuffersWEBGL"),this.parameters={},this.parameters.maxTextureUnits=this.gl.getParameter(this.gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS),this.parameters.maxAnisotropy=this.getExtension("EXT_texture_filter_anisotropic")?this.gl.getParameter(this.getExtension("EXT_texture_filter_anisotropic").MAX_TEXTURE_MAX_ANISOTROPY_EXT):0}setSize(e,r){this.width=e,this.height=r,this.gl.canvas.width=e*this.dpr,this.gl.canvas.height=r*this.dpr,this.gl.canvas.style&&Object.assign(this.gl.canvas.style,{width:e+"px",height:r+"px"})}setViewport(e,r,i=0,s=0){this.state.viewport.width===e&&this.state.viewport.height===r||(this.state.viewport.width=e,this.state.viewport.height=r,this.state.viewport.x=i,this.state.viewport.y=s,this.gl.viewport(i,s,e,r))}setScissor(e,r,i=0,s=0){this.gl.scissor(i,s,e,r)}enable(e){this.state[e]!==!0&&(this.gl.enable(e),this.state[e]=!0)}disable(e){this.state[e]!==!1&&(this.gl.disable(e),this.state[e]=!1)}setBlendFunc(e,r,i,s){this.state.blendFunc.src===e&&this.state.blendFunc.dst===r&&this.state.blendFunc.srcAlpha===i&&this.state.blendFunc.dstAlpha===s||(this.state.blendFunc.src=e,this.state.blendFunc.dst=r,this.state.blendFunc.srcAlpha=i,this.state.blendFunc.dstAlpha=s,i!==void 0?this.gl.blendFuncSeparate(e,r,i,s):this.gl.blendFunc(e,r))}setBlendEquation(e,r){e=e||this.gl.FUNC_ADD,!(this.state.blendEquation.modeRGB===e&&this.state.blendEquation.modeAlpha===r)&&(this.state.blendEquation.modeRGB=e,this.state.blendEquation.modeAlpha=r,r!==void 0?this.gl.blendEquationSeparate(e,r):this.gl.blendEquation(e))}setCullFace(e){this.state.cullFace!==e&&(this.state.cullFace=e,this.gl.cullFace(e))}setFrontFace(e){this.state.frontFace!==e&&(this.state.frontFace=e,this.gl.frontFace(e))}setDepthMask(e){this.state.depthMask!==e&&(this.state.depthMask=e,this.gl.depthMask(e))}setDepthFunc(e){this.state.depthFunc!==e&&(this.state.depthFunc=e,this.gl.depthFunc(e))}setStencilMask(e){this.state.stencilMask!==e&&(this.state.stencilMask=e,this.gl.stencilMask(e))}setStencilFunc(e,r,i){this.state.stencilFunc===e&&this.state.stencilRef===r&&this.state.stencilFuncMask===i||(this.state.stencilFunc=e||this.gl.ALWAYS,this.state.stencilRef=r||0,this.state.stencilFuncMask=i||0,this.gl.stencilFunc(e||this.gl.ALWAYS,r||0,i||0))}setStencilOp(e,r,i){this.state.stencilFail===e&&this.state.stencilDepthFail===r&&this.state.stencilDepthPass===i||(this.state.stencilFail=e,this.state.stencilDepthFail=r,this.state.stencilDepthPass=i,this.gl.stencilOp(e,r,i))}activeTexture(e){this.state.activeTextureUnit!==e&&(this.state.activeTextureUnit=e,this.gl.activeTexture(this.gl.TEXTURE0+e))}bindFramebuffer({target:e=this.gl.FRAMEBUFFER,buffer:r=null}={}){this.state.framebuffer!==r&&(this.state.framebuffer=r,this.gl.bindFramebuffer(e,r))}getExtension(e,r,i){return r&&this.gl[r]?this.gl[r].bind(this.gl):(this.extensions[e]||(this.extensions[e]=this.gl.getExtension(e)),r?this.extensions[e]?this.extensions[e][i].bind(this.extensions[e]):null:this.extensions[e])}sortOpaque(e,r){return e.renderOrder!==r.renderOrder?e.renderOrder-r.renderOrder:e.program.id!==r.program.id?e.program.id-r.program.id:e.zDepth!==r.zDepth?e.zDepth-r.zDepth:r.id-e.id}sortTransparent(e,r){return e.renderOrder!==r.renderOrder?e.renderOrder-r.renderOrder:e.zDepth!==r.zDepth?r.zDepth-e.zDepth:r.id-e.id}sortUI(e,r){return e.renderOrder!==r.renderOrder?e.renderOrder-r.renderOrder:e.program.id!==r.program.id?e.program.id-r.program.id:r.id-e.id}getRenderList({scene:e,camera:r,frustumCull:i,sort:s}){let n=[];if(r&&i&&r.updateFrustum(),e.traverse(o=>{if(!o.visible)return!0;o.draw&&(i&&o.frustumCulled&&r&&!r.frustumIntersectsMesh(o)||n.push(o))}),s){let o=[],a=[],h=[];n.forEach(c=>{c.program.transparent?c.program.depthTest?a.push(c):h.push(c):o.push(c),c.zDepth=0,!(c.renderOrder!==0||!c.program.depthTest||!r)&&(c.worldMatrix.getTranslation(nt),nt.applyMatrix4(r.projectionViewMatrix),c.zDepth=nt.z)}),o.sort(this.sortOpaque),a.sort(this.sortTransparent),h.sort(this.sortUI),n=o.concat(a,h)}return n}render({scene:e,camera:r,target:i=null,update:s=!0,sort:n=!0,frustumCull:o=!0,clear:a}){i===null?(this.bindFramebuffer(),this.setViewport(this.width*this.dpr,this.height*this.dpr)):(this.bindFramebuffer(i),this.setViewport(i.width,i.height)),(a||this.autoClear&&a!==!1)&&(this.depth&&(!i||i.depth)&&(this.enable(this.gl.DEPTH_TEST),this.setDepthMask(!0)),(this.stencil||!i||i.stencil)&&(this.enable(this.gl.STENCIL_TEST),this.setStencilMask(255)),this.gl.clear((this.color?this.gl.COLOR_BUFFER_BIT:0)|(this.depth?this.gl.DEPTH_BUFFER_BIT:0)|(this.stencil?this.gl.STENCIL_BUFFER_BIT:0))),s&&e.updateMatrixWorld(),r&&r.updateMatrixWorld(),this.getRenderList({scene:e,camera:r,frustumCull:o,sort:n}).forEach(c=>{c.draw({camera:r})})}};function pr(t,e){return t[0]=e[0],t[1]=e[1],t[2]=e[2],t[3]=e[3],t}function fr(t,e,r,i,s){return t[0]=e,t[1]=r,t[2]=i,t[3]=s,t}function mr(t,e){let r=e[0],i=e[1],s=e[2],n=e[3],o=r*r+i*i+s*s+n*n;return o>0&&(o=1/Math.sqrt(o)),t[0]=r*o,t[1]=i*o,t[2]=s*o,t[3]=n*o,t}function gr(t,e){return t[0]*e[0]+t[1]*e[1]+t[2]*e[2]+t[3]*e[3]}function xr(t){return t[0]=0,t[1]=0,t[2]=0,t[3]=1,t}function wr(t,e,r){r=r*.5;let i=Math.sin(r);return t[0]=i*e[0],t[1]=i*e[1],t[2]=i*e[2],t[3]=Math.cos(r),t}function ot(t,e,r){let i=e[0],s=e[1],n=e[2],o=e[3],a=r[0],h=r[1],c=r[2],l=r[3];return t[0]=i*l+o*a+s*c-n*h,t[1]=s*l+o*h+n*a-i*c,t[2]=n*l+o*c+i*h-s*a,t[3]=o*l-i*a-s*h-n*c,t}function vr(t,e,r){r*=.5;let i=e[0],s=e[1],n=e[2],o=e[3],a=Math.sin(r),h=Math.cos(r);return t[0]=i*h+o*a,t[1]=s*h+n*a,t[2]=n*h-s*a,t[3]=o*h-i*a,t}function yr(t,e,r){r*=.5;let i=e[0],s=e[1],n=e[2],o=e[3],a=Math.sin(r),h=Math.cos(r);return t[0]=i*h-n*a,t[1]=s*h+o*a,t[2]=n*h+i*a,t[3]=o*h-s*a,t}function Er(t,e,r){r*=.5;let i=e[0],s=e[1],n=e[2],o=e[3],a=Math.sin(r),h=Math.cos(r);return t[0]=i*h+s*a,t[1]=s*h-i*a,t[2]=n*h+o*a,t[3]=o*h-n*a,t}function br(t,e,r,i){let s=e[0],n=e[1],o=e[2],a=e[3],h=r[0],c=r[1],l=r[2],d=r[3],u,f,p,g,m;return f=s*h+n*c+o*l+a*d,f<0&&(f=-f,h=-h,c=-c,l=-l,d=-d),1-f>1e-6?(u=Math.acos(f),p=Math.sin(u),g=Math.sin((1-i)*u)/p,m=Math.sin(i*u)/p):(g=1-i,m=i),t[0]=g*s+m*h,t[1]=g*n+m*c,t[2]=g*o+m*l,t[3]=g*a+m*d,t}function Mr(t,e){let r=e[0],i=e[1],s=e[2],n=e[3],o=r*r+i*i+s*s+n*n,a=o?1/o:0;return t[0]=-r*a,t[1]=-i*a,t[2]=-s*a,t[3]=n*a,t}function Tr(t,e){return t[0]=-e[0],t[1]=-e[1],t[2]=-e[2],t[3]=e[3],t}function Sr(t,e){let r=e[0]+e[4]+e[8],i;if(r>0)i=Math.sqrt(r+1),t[3]=.5*i,i=.5/i,t[0]=(e[5]-e[7])*i,t[1]=(e[6]-e[2])*i,t[2]=(e[1]-e[3])*i;else{let s=0;e[4]>e[0]&&(s=1),e[8]>e[s*3+s]&&(s=2);let n=(s+1)%3,o=(s+2)%3;i=Math.sqrt(e[s*3+s]-e[n*3+n]-e[o*3+o]+1),t[s]=.5*i,i=.5/i,t[3]=(e[n*3+o]-e[o*3+n])*i,t[n]=(e[n*3+s]+e[s*3+n])*i,t[o]=(e[o*3+s]+e[s*3+o])*i}return t}function _r(t,e,r="YXZ"){let i=Math.sin(e[0]*.5),s=Math.cos(e[0]*.5),n=Math.sin(e[1]*.5),o=Math.cos(e[1]*.5),a=Math.sin(e[2]*.5),h=Math.cos(e[2]*.5);return r==="XYZ"?(t[0]=i*o*h+s*n*a,t[1]=s*n*h-i*o*a,t[2]=s*o*a+i*n*h,t[3]=s*o*h-i*n*a):r==="YXZ"?(t[0]=i*o*h+s*n*a,t[1]=s*n*h-i*o*a,t[2]=s*o*a-i*n*h,t[3]=s*o*h+i*n*a):r==="ZXY"?(t[0]=i*o*h-s*n*a,t[1]=s*n*h+i*o*a,t[2]=s*o*a+i*n*h,t[3]=s*o*h-i*n*a):r==="ZYX"?(t[0]=i*o*h-s*n*a,t[1]=s*n*h+i*o*a,t[2]=s*o*a-i*n*h,t[3]=s*o*h+i*n*a):r==="YZX"?(t[0]=i*o*h+s*n*a,t[1]=s*n*h+i*o*a,t[2]=s*o*a-i*n*h,t[3]=s*o*h-i*n*a):r==="XZY"&&(t[0]=i*o*h-s*n*a,t[1]=s*n*h-i*o*a,t[2]=s*o*a+i*n*h,t[3]=s*o*h+i*n*a),t}var Pr=pr,Cr=fr;var Rr=gr;var Ar=mr;var Ue=class extends Array{constructor(e=0,r=0,i=0,s=1){super(e,r,i,s),this.onChange=()=>{},this._target=this;let n=["0","1","2","3"];return new Proxy(this,{set(o,a){let h=Reflect.set(...arguments);return h&&n.includes(a)&&o.onChange(),h}})}get x(){return this[0]}get y(){return this[1]}get z(){return this[2]}get w(){return this[3]}set x(e){this._target[0]=e,this.onChange()}set y(e){this._target[1]=e,this.onChange()}set z(e){this._target[2]=e,this.onChange()}set w(e){this._target[3]=e,this.onChange()}identity(){return xr(this._target),this.onChange(),this}set(e,r,i,s){return e.length?this.copy(e):(Cr(this._target,e,r,i,s),this.onChange(),this)}rotateX(e){return vr(this._target,this._target,e),this.onChange(),this}rotateY(e){return yr(this._target,this._target,e),this.onChange(),this}rotateZ(e){return Er(this._target,this._target,e),this.onChange(),this}inverse(e=this._target){return Mr(this._target,e),this.onChange(),this}conjugate(e=this._target){return Tr(this._target,e),this.onChange(),this}copy(e){return Pr(this._target,e),this.onChange(),this}normalize(e=this._target){return Ar(this._target,e),this.onChange(),this}multiply(e,r){return r?ot(this._target,e,r):ot(this._target,this._target,e),this.onChange(),this}dot(e){return Rr(this._target,e)}fromMatrix3(e){return Sr(this._target,e),this.onChange(),this}fromEuler(e,r){return _r(this._target,e,e.order),r||this.onChange(),this}fromAxisAngle(e,r){return wr(this._target,e,r),this.onChange(),this}slerp(e,r){return br(this._target,this._target,e,r),this.onChange(),this}fromArray(e,r=0){return this._target[0]=e[r],this._target[1]=e[r+1],this._target[2]=e[r+2],this._target[3]=e[r+3],this.onChange(),this}toArray(e=[],r=0){return e[r]=this[0],e[r+1]=this[1],e[r+2]=this[2],e[r+3]=this[3],e}};var Yi=1e-6;function Fr(t,e){return t[0]=e[0],t[1]=e[1],t[2]=e[2],t[3]=e[3],t[4]=e[4],t[5]=e[5],t[6]=e[6],t[7]=e[7],t[8]=e[8],t[9]=e[9],t[10]=e[10],t[11]=e[11],t[12]=e[12],t[13]=e[13],t[14]=e[14],t[15]=e[15],t}function Ir(t,e,r,i,s,n,o,a,h,c,l,d,u,f,p,g,m){return t[0]=e,t[1]=r,t[2]=i,t[3]=s,t[4]=n,t[5]=o,t[6]=a,t[7]=h,t[8]=c,t[9]=l,t[10]=d,t[11]=u,t[12]=f,t[13]=p,t[14]=g,t[15]=m,t}function Lr(t){return t[0]=1,t[1]=0,t[2]=0,t[3]=0,t[4]=0,t[5]=1,t[6]=0,t[7]=0,t[8]=0,t[9]=0,t[10]=1,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,t}function zr(t,e){let r=e[0],i=e[1],s=e[2],n=e[3],o=e[4],a=e[5],h=e[6],c=e[7],l=e[8],d=e[9],u=e[10],f=e[11],p=e[12],g=e[13],m=e[14],w=e[15],v=r*a-i*o,y=r*h-s*o,E=r*c-n*o,S=i*h-s*a,x=i*c-n*a,M=s*c-n*h,b=l*g-d*p,T=l*m-u*p,C=l*w-f*p,_=d*m-u*g,R=d*w-f*g,P=u*w-f*m,A=v*P-y*R+E*_+S*C-x*T+M*b;return A?(A=1/A,t[0]=(a*P-h*R+c*_)*A,t[1]=(s*R-i*P-n*_)*A,t[2]=(g*M-m*x+w*S)*A,t[3]=(u*x-d*M-f*S)*A,t[4]=(h*C-o*P-c*T)*A,t[5]=(r*P-s*C+n*T)*A,t[6]=(m*E-p*M-w*y)*A,t[7]=(l*M-u*E+f*y)*A,t[8]=(o*R-a*C+c*b)*A,t[9]=(i*C-r*R-n*b)*A,t[10]=(p*x-g*E+w*v)*A,t[11]=(d*E-l*x-f*v)*A,t[12]=(a*T-o*_-h*b)*A,t[13]=(r*_-i*T+s*b)*A,t[14]=(g*y-p*S-m*v)*A,t[15]=(l*S-d*y+u*v)*A,t):null}function at(t){let e=t[0],r=t[1],i=t[2],s=t[3],n=t[4],o=t[5],a=t[6],h=t[7],c=t[8],l=t[9],d=t[10],u=t[11],f=t[12],p=t[13],g=t[14],m=t[15],w=e*o-r*n,v=e*a-i*n,y=e*h-s*n,E=r*a-i*o,S=r*h-s*o,x=i*h-s*a,M=c*p-l*f,b=c*g-d*f,T=c*m-u*f,C=l*g-d*p,_=l*m-u*p,R=d*m-u*g;return w*R-v*_+y*C+E*T-S*b+x*M}function ht(t,e,r){let i=e[0],s=e[1],n=e[2],o=e[3],a=e[4],h=e[5],c=e[6],l=e[7],d=e[8],u=e[9],f=e[10],p=e[11],g=e[12],m=e[13],w=e[14],v=e[15],y=r[0],E=r[1],S=r[2],x=r[3];return t[0]=y*i+E*a+S*d+x*g,t[1]=y*s+E*h+S*u+x*m,t[2]=y*n+E*c+S*f+x*w,t[3]=y*o+E*l+S*p+x*v,y=r[4],E=r[5],S=r[6],x=r[7],t[4]=y*i+E*a+S*d+x*g,t[5]=y*s+E*h+S*u+x*m,t[6]=y*n+E*c+S*f+x*w,t[7]=y*o+E*l+S*p+x*v,y=r[8],E=r[9],S=r[10],x=r[11],t[8]=y*i+E*a+S*d+x*g,t[9]=y*s+E*h+S*u+x*m,t[10]=y*n+E*c+S*f+x*w,t[11]=y*o+E*l+S*p+x*v,y=r[12],E=r[13],S=r[14],x=r[15],t[12]=y*i+E*a+S*d+x*g,t[13]=y*s+E*h+S*u+x*m,t[14]=y*n+E*c+S*f+x*w,t[15]=y*o+E*l+S*p+x*v,t}function Or(t,e,r){let i=r[0],s=r[1],n=r[2],o,a,h,c,l,d,u,f,p,g,m,w;return e===t?(t[12]=e[0]*i+e[4]*s+e[8]*n+e[12],t[13]=e[1]*i+e[5]*s+e[9]*n+e[13],t[14]=e[2]*i+e[6]*s+e[10]*n+e[14],t[15]=e[3]*i+e[7]*s+e[11]*n+e[15]):(o=e[0],a=e[1],h=e[2],c=e[3],l=e[4],d=e[5],u=e[6],f=e[7],p=e[8],g=e[9],m=e[10],w=e[11],t[0]=o,t[1]=a,t[2]=h,t[3]=c,t[4]=l,t[5]=d,t[6]=u,t[7]=f,t[8]=p,t[9]=g,t[10]=m,t[11]=w,t[12]=o*i+l*s+p*n+e[12],t[13]=a*i+d*s+g*n+e[13],t[14]=h*i+u*s+m*n+e[14],t[15]=c*i+f*s+w*n+e[15]),t}function Dr(t,e,r){let i=r[0],s=r[1],n=r[2];return t[0]=e[0]*i,t[1]=e[1]*i,t[2]=e[2]*i,t[3]=e[3]*i,t[4]=e[4]*s,t[5]=e[5]*s,t[6]=e[6]*s,t[7]=e[7]*s,t[8]=e[8]*n,t[9]=e[9]*n,t[10]=e[10]*n,t[11]=e[11]*n,t[12]=e[12],t[13]=e[13],t[14]=e[14],t[15]=e[15],t}function kr(t,e,r,i){let s=i[0],n=i[1],o=i[2],a=Math.hypot(s,n,o),h,c,l,d,u,f,p,g,m,w,v,y,E,S,x,M,b,T,C,_,R,P,A,F;return Math.abs(a)<Yi?null:(a=1/a,s*=a,n*=a,o*=a,h=Math.sin(r),c=Math.cos(r),l=1-c,d=e[0],u=e[1],f=e[2],p=e[3],g=e[4],m=e[5],w=e[6],v=e[7],y=e[8],E=e[9],S=e[10],x=e[11],M=s*s*l+c,b=n*s*l+o*h,T=o*s*l-n*h,C=s*n*l-o*h,_=n*n*l+c,R=o*n*l+s*h,P=s*o*l+n*h,A=n*o*l-s*h,F=o*o*l+c,t[0]=d*M+g*b+y*T,t[1]=u*M+m*b+E*T,t[2]=f*M+w*b+S*T,t[3]=p*M+v*b+x*T,t[4]=d*C+g*_+y*R,t[5]=u*C+m*_+E*R,t[6]=f*C+w*_+S*R,t[7]=p*C+v*_+x*R,t[8]=d*P+g*A+y*F,t[9]=u*P+m*A+E*F,t[10]=f*P+w*A+S*F,t[11]=p*P+v*A+x*F,e!==t&&(t[12]=e[12],t[13]=e[13],t[14]=e[14],t[15]=e[15]),t)}function Ur(t,e){return t[0]=e[12],t[1]=e[13],t[2]=e[14],t}function lt(t,e){let r=e[0],i=e[1],s=e[2],n=e[4],o=e[5],a=e[6],h=e[8],c=e[9],l=e[10];return t[0]=Math.hypot(r,i,s),t[1]=Math.hypot(n,o,a),t[2]=Math.hypot(h,c,l),t}function Br(t){let e=t[0],r=t[1],i=t[2],s=t[4],n=t[5],o=t[6],a=t[8],h=t[9],c=t[10],l=e*e+r*r+i*i,d=s*s+n*n+o*o,u=a*a+h*h+c*c;return Math.sqrt(Math.max(l,d,u))}var ct=(function(){let t=[1,1,1];return function(e,r){let i=t;lt(i,r);let s=1/i[0],n=1/i[1],o=1/i[2],a=r[0]*s,h=r[1]*n,c=r[2]*o,l=r[4]*s,d=r[5]*n,u=r[6]*o,f=r[8]*s,p=r[9]*n,g=r[10]*o,m=a+d+g,w=0;return m>0?(w=Math.sqrt(m+1)*2,e[3]=.25*w,e[0]=(u-p)/w,e[1]=(f-c)/w,e[2]=(h-l)/w):a>d&&a>g?(w=Math.sqrt(1+a-d-g)*2,e[3]=(u-p)/w,e[0]=.25*w,e[1]=(h+l)/w,e[2]=(f+c)/w):d>g?(w=Math.sqrt(1+d-a-g)*2,e[3]=(f-c)/w,e[0]=(h+l)/w,e[1]=.25*w,e[2]=(u+p)/w):(w=Math.sqrt(1+g-a-d)*2,e[3]=(h-l)/w,e[0]=(f+c)/w,e[1]=(u+p)/w,e[2]=.25*w),e}})();function Nr(t,e,r,i){let s=de([t[0],t[1],t[2]]),n=de([t[4],t[5],t[6]]),o=de([t[8],t[9],t[10]]);at(t)<0&&(s=-s),r[0]=t[12],r[1]=t[13],r[2]=t[14];let h=t.slice(),c=1/s,l=1/n,d=1/o;h[0]*=c,h[1]*=c,h[2]*=c,h[4]*=l,h[5]*=l,h[6]*=l,h[8]*=d,h[9]*=d,h[10]*=d,ct(e,h),i[0]=s,i[1]=n,i[2]=o}function Vr(t,e,r,i){let s=t,n=e[0],o=e[1],a=e[2],h=e[3],c=n+n,l=o+o,d=a+a,u=n*c,f=n*l,p=n*d,g=o*l,m=o*d,w=a*d,v=h*c,y=h*l,E=h*d,S=i[0],x=i[1],M=i[2];return s[0]=(1-(g+w))*S,s[1]=(f+E)*S,s[2]=(p-y)*S,s[3]=0,s[4]=(f-E)*x,s[5]=(1-(u+w))*x,s[6]=(m+v)*x,s[7]=0,s[8]=(p+y)*M,s[9]=(m-v)*M,s[10]=(1-(u+g))*M,s[11]=0,s[12]=r[0],s[13]=r[1],s[14]=r[2],s[15]=1,s}function qr(t,e){let r=e[0],i=e[1],s=e[2],n=e[3],o=r+r,a=i+i,h=s+s,c=r*o,l=i*o,d=i*a,u=s*o,f=s*a,p=s*h,g=n*o,m=n*a,w=n*h;return t[0]=1-d-p,t[1]=l+w,t[2]=u-m,t[3]=0,t[4]=l-w,t[5]=1-c-p,t[6]=f+g,t[7]=0,t[8]=u+m,t[9]=f-g,t[10]=1-c-d,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,t}function Gr(t,e,r,i,s){let n=1/Math.tan(e/2),o=1/(i-s);return t[0]=n/r,t[1]=0,t[2]=0,t[3]=0,t[4]=0,t[5]=n,t[6]=0,t[7]=0,t[8]=0,t[9]=0,t[10]=(s+i)*o,t[11]=-1,t[12]=0,t[13]=0,t[14]=2*s*i*o,t[15]=0,t}function Xr(t,e,r,i,s,n,o){let a=1/(e-r),h=1/(i-s),c=1/(n-o);return t[0]=-2*a,t[1]=0,t[2]=0,t[3]=0,t[4]=0,t[5]=-2*h,t[6]=0,t[7]=0,t[8]=0,t[9]=0,t[10]=2*c,t[11]=0,t[12]=(e+r)*a,t[13]=(s+i)*h,t[14]=(o+n)*c,t[15]=1,t}function Wr(t,e,r,i){let s=e[0],n=e[1],o=e[2],a=i[0],h=i[1],c=i[2],l=s-r[0],d=n-r[1],u=o-r[2],f=l*l+d*d+u*u;f===0?u=1:(f=1/Math.sqrt(f),l*=f,d*=f,u*=f);let p=h*u-c*d,g=c*l-a*u,m=a*d-h*l;return f=p*p+g*g+m*m,f===0&&(c?a+=1e-6:h?c+=1e-6:h+=1e-6,p=h*u-c*d,g=c*l-a*u,m=a*d-h*l,f=p*p+g*g+m*m),f=1/Math.sqrt(f),p*=f,g*=f,m*=f,t[0]=p,t[1]=g,t[2]=m,t[3]=0,t[4]=d*m-u*g,t[5]=u*p-l*m,t[6]=l*g-d*p,t[7]=0,t[8]=l,t[9]=d,t[10]=u,t[11]=0,t[12]=s,t[13]=n,t[14]=o,t[15]=1,t}function ut(t,e,r){return t[0]=e[0]+r[0],t[1]=e[1]+r[1],t[2]=e[2]+r[2],t[3]=e[3]+r[3],t[4]=e[4]+r[4],t[5]=e[5]+r[5],t[6]=e[6]+r[6],t[7]=e[7]+r[7],t[8]=e[8]+r[8],t[9]=e[9]+r[9],t[10]=e[10]+r[10],t[11]=e[11]+r[11],t[12]=e[12]+r[12],t[13]=e[13]+r[13],t[14]=e[14]+r[14],t[15]=e[15]+r[15],t}function dt(t,e,r){return t[0]=e[0]-r[0],t[1]=e[1]-r[1],t[2]=e[2]-r[2],t[3]=e[3]-r[3],t[4]=e[4]-r[4],t[5]=e[5]-r[5],t[6]=e[6]-r[6],t[7]=e[7]-r[7],t[8]=e[8]-r[8],t[9]=e[9]-r[9],t[10]=e[10]-r[10],t[11]=e[11]-r[11],t[12]=e[12]-r[12],t[13]=e[13]-r[13],t[14]=e[14]-r[14],t[15]=e[15]-r[15],t}function Hr(t,e,r){return t[0]=e[0]*r,t[1]=e[1]*r,t[2]=e[2]*r,t[3]=e[3]*r,t[4]=e[4]*r,t[5]=e[5]*r,t[6]=e[6]*r,t[7]=e[7]*r,t[8]=e[8]*r,t[9]=e[9]*r,t[10]=e[10]*r,t[11]=e[11]*r,t[12]=e[12]*r,t[13]=e[13]*r,t[14]=e[14]*r,t[15]=e[15]*r,t}var j=class extends Array{constructor(e=1,r=0,i=0,s=0,n=0,o=1,a=0,h=0,c=0,l=0,d=1,u=0,f=0,p=0,g=0,m=1){return super(e,r,i,s,n,o,a,h,c,l,d,u,f,p,g,m),this}get x(){return this[12]}get y(){return this[13]}get z(){return this[14]}get w(){return this[15]}set x(e){this[12]=e}set y(e){this[13]=e}set z(e){this[14]=e}set w(e){this[15]=e}set(e,r,i,s,n,o,a,h,c,l,d,u,f,p,g,m){return e.length?this.copy(e):(Ir(this,e,r,i,s,n,o,a,h,c,l,d,u,f,p,g,m),this)}translate(e,r=this){return Or(this,r,e),this}rotate(e,r,i=this){return kr(this,i,e,r),this}scale(e,r=this){return Dr(this,r,typeof e=="number"?[e,e,e]:e),this}add(e,r){return r?ut(this,e,r):ut(this,this,e),this}sub(e,r){return r?dt(this,e,r):dt(this,this,e),this}multiply(e,r){return e.length?r?ht(this,e,r):ht(this,this,e):Hr(this,this,e),this}identity(){return Lr(this),this}copy(e){return Fr(this,e),this}fromPerspective({fov:e,aspect:r,near:i,far:s}={}){return Gr(this,e,r,i,s),this}fromOrthogonal({left:e,right:r,bottom:i,top:s,near:n,far:o}){return Xr(this,e,r,i,s,n,o),this}fromQuaternion(e){return qr(this,e),this}setPosition(e){return this.x=e[0],this.y=e[1],this.z=e[2],this}inverse(e=this){return zr(this,e),this}compose(e,r,i){return Vr(this,e,r,i),this}decompose(e,r,i){return Nr(this,e,r,i),this}getRotation(e){return ct(e,this),this}getTranslation(e){return Ur(e,this),this}getScaling(e){return lt(e,this),this}getMaxScaleOnAxis(){return Br(this)}lookAt(e,r,i){return Wr(this,e,r,i),this}determinant(){return at(this)}fromArray(e,r=0){return this[0]=e[r],this[1]=e[r+1],this[2]=e[r+2],this[3]=e[r+3],this[4]=e[r+4],this[5]=e[r+5],this[6]=e[r+6],this[7]=e[r+7],this[8]=e[r+8],this[9]=e[r+9],this[10]=e[r+10],this[11]=e[r+11],this[12]=e[r+12],this[13]=e[r+13],this[14]=e[r+14],this[15]=e[r+15],this}toArray(e=[],r=0){return e[r]=this[0],e[r+1]=this[1],e[r+2]=this[2],e[r+3]=this[3],e[r+4]=this[4],e[r+5]=this[5],e[r+6]=this[6],e[r+7]=this[7],e[r+8]=this[8],e[r+9]=this[9],e[r+10]=this[10],e[r+11]=this[11],e[r+12]=this[12],e[r+13]=this[13],e[r+14]=this[14],e[r+15]=this[15],e}};function jr(t,e,r="YXZ"){return r==="XYZ"?(t[1]=Math.asin(Math.min(Math.max(e[8],-1),1)),Math.abs(e[8])<.99999?(t[0]=Math.atan2(-e[9],e[10]),t[2]=Math.atan2(-e[4],e[0])):(t[0]=Math.atan2(e[6],e[5]),t[2]=0)):r==="YXZ"?(t[0]=Math.asin(-Math.min(Math.max(e[9],-1),1)),Math.abs(e[9])<.99999?(t[1]=Math.atan2(e[8],e[10]),t[2]=Math.atan2(e[1],e[5])):(t[1]=Math.atan2(-e[2],e[0]),t[2]=0)):r==="ZXY"?(t[0]=Math.asin(Math.min(Math.max(e[6],-1),1)),Math.abs(e[6])<.99999?(t[1]=Math.atan2(-e[2],e[10]),t[2]=Math.atan2(-e[4],e[5])):(t[1]=0,t[2]=Math.atan2(e[1],e[0]))):r==="ZYX"?(t[1]=Math.asin(-Math.min(Math.max(e[2],-1),1)),Math.abs(e[2])<.99999?(t[0]=Math.atan2(e[6],e[10]),t[2]=Math.atan2(e[1],e[0])):(t[0]=0,t[2]=Math.atan2(-e[4],e[5]))):r==="YZX"?(t[2]=Math.asin(Math.min(Math.max(e[1],-1),1)),Math.abs(e[1])<.99999?(t[0]=Math.atan2(-e[9],e[5]),t[1]=Math.atan2(-e[2],e[0])):(t[0]=0,t[1]=Math.atan2(e[8],e[10]))):r==="XZY"&&(t[2]=Math.asin(-Math.min(Math.max(e[4],-1),1)),Math.abs(e[4])<.99999?(t[0]=Math.atan2(e[6],e[5]),t[1]=Math.atan2(e[8],e[0])):(t[0]=Math.atan2(-e[9],e[10]),t[1]=0)),t}var Yr=new j,Be=class extends Array{constructor(e=0,r=e,i=e,s="YXZ"){super(e,r,i),this.order=s,this.onChange=()=>{},this._target=this;let n=["0","1","2"];return new Proxy(this,{set(o,a){let h=Reflect.set(...arguments);return h&&n.includes(a)&&o.onChange(),h}})}get x(){return this[0]}get y(){return this[1]}get z(){return this[2]}set x(e){this._target[0]=e,this.onChange()}set y(e){this._target[1]=e,this.onChange()}set z(e){this._target[2]=e,this.onChange()}set(e,r=e,i=e){return e.length?this.copy(e):(this._target[0]=e,this._target[1]=r,this._target[2]=i,this.onChange(),this)}copy(e){return this._target[0]=e[0],this._target[1]=e[1],this._target[2]=e[2],this.onChange(),this}reorder(e){return this._target.order=e,this.onChange(),this}fromRotationMatrix(e,r=this.order){return jr(this._target,e,r),this.onChange(),this}fromQuaternion(e,r=this.order,i){return Yr.fromQuaternion(e),this._target.fromRotationMatrix(Yr,r),i||this.onChange(),this}fromArray(e,r=0){return this._target[0]=e[r],this._target[1]=e[r+1],this._target[2]=e[r+2],this}toArray(e=[],r=0){return e[r]=this[0],e[r+1]=this[1],e[r+2]=this[2],e}};var ne=class{constructor(){this.parent=null,this.children=[],this.visible=!0,this.matrix=new j,this.worldMatrix=new j,this.matrixAutoUpdate=!0,this.worldMatrixNeedsUpdate=!1,this.position=new k,this.quaternion=new Ue,this.scale=new k(1),this.rotation=new Be,this.up=new k(0,1,0),this.rotation._target.onChange=()=>this.quaternion.fromEuler(this.rotation,!0),this.quaternion._target.onChange=()=>this.rotation.fromQuaternion(this.quaternion,void 0,!0)}setParent(e,r=!0){this.parent&&e!==this.parent&&this.parent.removeChild(this,!1),this.parent=e,r&&e&&e.addChild(this,!1)}addChild(e,r=!0){~this.children.indexOf(e)||this.children.push(e),r&&e.setParent(this,!1)}removeChild(e,r=!0){~this.children.indexOf(e)&&this.children.splice(this.children.indexOf(e),1),r&&e.setParent(null,!1)}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.worldMatrixNeedsUpdate||e)&&(this.parent===null?this.worldMatrix.copy(this.matrix):this.worldMatrix.multiply(this.parent.worldMatrix,this.matrix),this.worldMatrixNeedsUpdate=!1,e=!0);for(let r=0,i=this.children.length;r<i;r++)this.children[r].updateMatrixWorld(e)}updateMatrix(){this.matrix.compose(this.quaternion,this.position,this.scale),this.worldMatrixNeedsUpdate=!0}traverse(e){if(!e(this))for(let r=0,i=this.children.length;r<i;r++)this.children[r].traverse(e)}decompose(){this.matrix.decompose(this.quaternion._target,this.position,this.scale),this.rotation.fromQuaternion(this.quaternion)}lookAt(e,r=!1){r?this.matrix.lookAt(this.position,e,this.up):this.matrix.lookAt(e,this.position,this.up),this.matrix.getRotation(this.quaternion._target),this.rotation.fromQuaternion(this.quaternion)}};var Ki=new j,Zi=new k,Ji=new k,me=class extends ne{constructor(e,{near:r=.1,far:i=100,fov:s=45,aspect:n=1,left:o,right:a,bottom:h,top:c,zoom:l=1}={}){super(),Object.assign(this,{near:r,far:i,fov:s,aspect:n,left:o,right:a,bottom:h,top:c,zoom:l}),this.projectionMatrix=new j,this.viewMatrix=new j,this.projectionViewMatrix=new j,this.worldPosition=new k,this.type=o||a?"orthographic":"perspective",this.type==="orthographic"?this.orthographic():this.perspective()}perspective({near:e=this.near,far:r=this.far,fov:i=this.fov,aspect:s=this.aspect}={}){return Object.assign(this,{near:e,far:r,fov:i,aspect:s}),this.projectionMatrix.fromPerspective({fov:i*(Math.PI/180),aspect:s,near:e,far:r}),this.type="perspective",this}orthographic({near:e=this.near,far:r=this.far,left:i=this.left||-1,right:s=this.right||1,bottom:n=this.bottom||-1,top:o=this.top||1,zoom:a=this.zoom}={}){return Object.assign(this,{near:e,far:r,left:i,right:s,bottom:n,top:o,zoom:a}),i/=a,s/=a,n/=a,o/=a,this.projectionMatrix.fromOrthogonal({left:i,right:s,bottom:n,top:o,near:e,far:r}),this.type="orthographic",this}updateMatrixWorld(){return super.updateMatrixWorld(),this.viewMatrix.inverse(this.worldMatrix),this.worldMatrix.getTranslation(this.worldPosition),this.projectionViewMatrix.multiply(this.projectionMatrix,this.viewMatrix),this}updateProjectionMatrix(){return this.type==="perspective"?this.perspective():this.orthographic()}lookAt(e){return super.lookAt(e,!0),this}project(e){return e.applyMatrix4(this.viewMatrix),e.applyMatrix4(this.projectionMatrix),this}unproject(e){return e.applyMatrix4(Ki.inverse(this.projectionMatrix)),e.applyMatrix4(this.worldMatrix),this}updateFrustum(){this.frustum||(this.frustum=[new k,new k,new k,new k,new k,new k]);let e=this.projectionViewMatrix;this.frustum[0].set(e[3]-e[0],e[7]-e[4],e[11]-e[8]).constant=e[15]-e[12],this.frustum[1].set(e[3]+e[0],e[7]+e[4],e[11]+e[8]).constant=e[15]+e[12],this.frustum[2].set(e[3]+e[1],e[7]+e[5],e[11]+e[9]).constant=e[15]+e[13],this.frustum[3].set(e[3]-e[1],e[7]-e[5],e[11]-e[9]).constant=e[15]-e[13],this.frustum[4].set(e[3]-e[2],e[7]-e[6],e[11]-e[10]).constant=e[15]-e[14],this.frustum[5].set(e[3]+e[2],e[7]+e[6],e[11]+e[10]).constant=e[15]+e[14];for(let r=0;r<6;r++){let i=1/this.frustum[r].distance();this.frustum[r].multiply(i),this.frustum[r].constant*=i}}frustumIntersectsMesh(e,r=e.worldMatrix){if(!e.geometry.attributes.position||((!e.geometry.bounds||e.geometry.bounds.radius===1/0)&&e.geometry.computeBoundingSphere(),!e.geometry.bounds))return!0;let i=Zi;i.copy(e.geometry.bounds.center),i.applyMatrix4(r);let s=e.geometry.bounds.radius*r.getMaxScaleOnAxis();return this.frustumIntersectsSphere(i,s)}frustumIntersectsSphere(e,r){let i=Ji;for(let s=0;s<6;s++){let n=this.frustum[s];if(i.copy(n).dot(e)+n.constant<-r)return!1}return!0}};function $r(t,e){return t[0]=e[0],t[1]=e[1],t[2]=e[2],t[3]=e[4],t[4]=e[5],t[5]=e[6],t[6]=e[8],t[7]=e[9],t[8]=e[10],t}function Qr(t,e){let r=e[0],i=e[1],s=e[2],n=e[3],o=r+r,a=i+i,h=s+s,c=r*o,l=i*o,d=i*a,u=s*o,f=s*a,p=s*h,g=n*o,m=n*a,w=n*h;return t[0]=1-d-p,t[3]=l-w,t[6]=u+m,t[1]=l+w,t[4]=1-c-p,t[7]=f-g,t[2]=u-m,t[5]=f+g,t[8]=1-c-d,t}function Kr(t,e){return t[0]=e[0],t[1]=e[1],t[2]=e[2],t[3]=e[3],t[4]=e[4],t[5]=e[5],t[6]=e[6],t[7]=e[7],t[8]=e[8],t}function Zr(t,e,r,i,s,n,o,a,h,c){return t[0]=e,t[1]=r,t[2]=i,t[3]=s,t[4]=n,t[5]=o,t[6]=a,t[7]=h,t[8]=c,t}function Jr(t){return t[0]=1,t[1]=0,t[2]=0,t[3]=0,t[4]=1,t[5]=0,t[6]=0,t[7]=0,t[8]=1,t}function ei(t,e){let r=e[0],i=e[1],s=e[2],n=e[3],o=e[4],a=e[5],h=e[6],c=e[7],l=e[8],d=l*o-a*c,u=-l*n+a*h,f=c*n-o*h,p=r*d+i*u+s*f;return p?(p=1/p,t[0]=d*p,t[1]=(-l*i+s*c)*p,t[2]=(a*i-s*o)*p,t[3]=u*p,t[4]=(l*r-s*h)*p,t[5]=(-a*r+s*n)*p,t[6]=f*p,t[7]=(-c*r+i*h)*p,t[8]=(o*r-i*n)*p,t):null}function pt(t,e,r){let i=e[0],s=e[1],n=e[2],o=e[3],a=e[4],h=e[5],c=e[6],l=e[7],d=e[8],u=r[0],f=r[1],p=r[2],g=r[3],m=r[4],w=r[5],v=r[6],y=r[7],E=r[8];return t[0]=u*i+f*o+p*c,t[1]=u*s+f*a+p*l,t[2]=u*n+f*h+p*d,t[3]=g*i+m*o+w*c,t[4]=g*s+m*a+w*l,t[5]=g*n+m*h+w*d,t[6]=v*i+y*o+E*c,t[7]=v*s+y*a+E*l,t[8]=v*n+y*h+E*d,t}function ti(t,e,r){let i=e[0],s=e[1],n=e[2],o=e[3],a=e[4],h=e[5],c=e[6],l=e[7],d=e[8],u=r[0],f=r[1];return t[0]=i,t[1]=s,t[2]=n,t[3]=o,t[4]=a,t[5]=h,t[6]=u*i+f*o+c,t[7]=u*s+f*a+l,t[8]=u*n+f*h+d,t}function ri(t,e,r){let i=e[0],s=e[1],n=e[2],o=e[3],a=e[4],h=e[5],c=e[6],l=e[7],d=e[8],u=Math.sin(r),f=Math.cos(r);return t[0]=f*i+u*o,t[1]=f*s+u*a,t[2]=f*n+u*h,t[3]=f*o-u*i,t[4]=f*a-u*s,t[5]=f*h-u*n,t[6]=c,t[7]=l,t[8]=d,t}function ii(t,e,r){let i=r[0],s=r[1];return t[0]=i*e[0],t[1]=i*e[1],t[2]=i*e[2],t[3]=s*e[3],t[4]=s*e[4],t[5]=s*e[5],t[6]=e[6],t[7]=e[7],t[8]=e[8],t}function si(t,e){let r=e[0],i=e[1],s=e[2],n=e[3],o=e[4],a=e[5],h=e[6],c=e[7],l=e[8],d=e[9],u=e[10],f=e[11],p=e[12],g=e[13],m=e[14],w=e[15],v=r*a-i*o,y=r*h-s*o,E=r*c-n*o,S=i*h-s*a,x=i*c-n*a,M=s*c-n*h,b=l*g-d*p,T=l*m-u*p,C=l*w-f*p,_=d*m-u*g,R=d*w-f*g,P=u*w-f*m,A=v*P-y*R+E*_+S*C-x*T+M*b;return A?(A=1/A,t[0]=(a*P-h*R+c*_)*A,t[1]=(h*C-o*P-c*T)*A,t[2]=(o*R-a*C+c*b)*A,t[3]=(s*R-i*P-n*_)*A,t[4]=(r*P-s*C+n*T)*A,t[5]=(i*C-r*R-n*b)*A,t[6]=(g*M-m*x+w*S)*A,t[7]=(m*E-p*M-w*y)*A,t[8]=(p*x-g*E+w*v)*A,t):null}var Ne=class extends Array{constructor(e=1,r=0,i=0,s=0,n=1,o=0,a=0,h=0,c=1){return super(e,r,i,s,n,o,a,h,c),this}set(e,r,i,s,n,o,a,h,c){return e.length?this.copy(e):(Zr(this,e,r,i,s,n,o,a,h,c),this)}translate(e,r=this){return ti(this,r,e),this}rotate(e,r=this){return ri(this,r,e),this}scale(e,r=this){return ii(this,r,e),this}multiply(e,r){return r?pt(this,e,r):pt(this,this,e),this}identity(){return Jr(this),this}copy(e){return Kr(this,e),this}fromMatrix4(e){return $r(this,e),this}fromQuaternion(e){return Qr(this,e),this}fromBasis(e,r,i){return this.set(e[0],e[1],e[2],r[0],r[1],r[2],i[0],i[1],i[2]),this}inverse(e=this){return ei(this,e),this}getNormalMatrix(e){return si(this,e),this}};var ts=0,ge=class extends ne{constructor(e,{geometry:r,program:i,mode:s=e.TRIANGLES,frustumCulled:n=!0,renderOrder:o=0}={}){super(),e.canvas||console.error("gl not passed as first argument to Mesh"),this.gl=e,this.id=ts++,this.geometry=r,this.program=i,this.mode=s,this.frustumCulled=n,this.renderOrder=o,this.modelViewMatrix=new j,this.normalMatrix=new Ne,this.beforeRenderCallbacks=[],this.afterRenderCallbacks=[]}onBeforeRender(e){return this.beforeRenderCallbacks.push(e),this}onAfterRender(e){return this.afterRenderCallbacks.push(e),this}draw({camera:e}={}){e&&(this.program.uniforms.modelMatrix||Object.assign(this.program.uniforms,{modelMatrix:{value:null},viewMatrix:{value:null},modelViewMatrix:{value:null},normalMatrix:{value:null},projectionMatrix:{value:null},cameraPosition:{value:null}}),this.program.uniforms.projectionMatrix.value=e.projectionMatrix,this.program.uniforms.cameraPosition.value=e.worldPosition,this.program.uniforms.viewMatrix.value=e.viewMatrix,this.modelViewMatrix.multiply(e.viewMatrix,this.worldMatrix),this.normalMatrix.getNormalMatrix(this.modelViewMatrix),this.program.uniforms.modelMatrix.value=this.worldMatrix,this.program.uniforms.modelViewMatrix.value=this.modelViewMatrix,this.program.uniforms.normalMatrix.value=this.normalMatrix),this.beforeRenderCallbacks.forEach(i=>i&&i({mesh:this,camera:e}));let r=this.program.cullFace&&this.worldMatrix.determinant()<0;this.program.use({flipFaces:r}),this.geometry.draw({mode:this.mode,program:this.program}),this.afterRenderCallbacks.forEach(i=>i&&i({mesh:this,camera:e}))}};var ni=new Uint8Array(4);function oi(t){return(t&t-1)===0}var rs=1,xe=class{constructor(e,{image:r,target:i=e.TEXTURE_2D,type:s=e.UNSIGNED_BYTE,format:n=e.RGBA,internalFormat:o=n,wrapS:a=e.CLAMP_TO_EDGE,wrapT:h=e.CLAMP_TO_EDGE,wrapR:c=e.CLAMP_TO_EDGE,generateMipmaps:l=i===(e.TEXTURE_2D||e.TEXTURE_CUBE_MAP),minFilter:d=l?e.NEAREST_MIPMAP_LINEAR:e.LINEAR,magFilter:u=e.LINEAR,premultiplyAlpha:f=!1,unpackAlignment:p=4,flipY:g=i==(e.TEXTURE_2D||e.TEXTURE_3D),anisotropy:m=0,level:w=0,width:v,height:y=v,length:E=1}={}){this.gl=e,this.id=rs++,this.image=r,this.target=i,this.type=s,this.format=n,this.internalFormat=o,this.minFilter=d,this.magFilter=u,this.wrapS=a,this.wrapT=h,this.wrapR=c,this.generateMipmaps=l,this.premultiplyAlpha=f,this.unpackAlignment=p,this.flipY=g,this.anisotropy=Math.min(m,this.gl.renderer.parameters.maxAnisotropy),this.level=w,this.width=v,this.height=y,this.length=E,this.texture=this.gl.createTexture(),this.store={image:null},this.glState=this.gl.renderer.state,this.state={},this.state.minFilter=this.gl.NEAREST_MIPMAP_LINEAR,this.state.magFilter=this.gl.LINEAR,this.state.wrapS=this.gl.REPEAT,this.state.wrapT=this.gl.REPEAT,this.state.anisotropy=0}bind(){this.glState.textureUnits[this.glState.activeTextureUnit]!==this.id&&(this.gl.bindTexture(this.target,this.texture),this.glState.textureUnits[this.glState.activeTextureUnit]=this.id)}update(e=0){let r=!(this.image===this.store.image&&!this.needsUpdate);if((r||this.glState.textureUnits[e]!==this.id)&&(this.gl.renderer.activeTexture(e),this.bind()),!!r){if(this.needsUpdate=!1,this.flipY!==this.glState.flipY&&(this.gl.pixelStorei(this.gl.UNPACK_FLIP_Y_WEBGL,this.flipY),this.glState.flipY=this.flipY),this.premultiplyAlpha!==this.glState.premultiplyAlpha&&(this.gl.pixelStorei(this.gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,this.premultiplyAlpha),this.glState.premultiplyAlpha=this.premultiplyAlpha),this.unpackAlignment!==this.glState.unpackAlignment&&(this.gl.pixelStorei(this.gl.UNPACK_ALIGNMENT,this.unpackAlignment),this.glState.unpackAlignment=this.unpackAlignment),this.minFilter!==this.state.minFilter&&(this.gl.texParameteri(this.target,this.gl.TEXTURE_MIN_FILTER,this.minFilter),this.state.minFilter=this.minFilter),this.magFilter!==this.state.magFilter&&(this.gl.texParameteri(this.target,this.gl.TEXTURE_MAG_FILTER,this.magFilter),this.state.magFilter=this.magFilter),this.wrapS!==this.state.wrapS&&(this.gl.texParameteri(this.target,this.gl.TEXTURE_WRAP_S,this.wrapS),this.state.wrapS=this.wrapS),this.wrapT!==this.state.wrapT&&(this.gl.texParameteri(this.target,this.gl.TEXTURE_WRAP_T,this.wrapT),this.state.wrapT=this.wrapT),this.wrapR!==this.state.wrapR&&(this.gl.texParameteri(this.target,this.gl.TEXTURE_WRAP_R,this.wrapR),this.state.wrapR=this.wrapR),this.anisotropy&&this.anisotropy!==this.state.anisotropy&&(this.gl.texParameterf(this.target,this.gl.renderer.getExtension("EXT_texture_filter_anisotropic").TEXTURE_MAX_ANISOTROPY_EXT,this.anisotropy),this.state.anisotropy=this.anisotropy),this.image){if(this.image.width&&(this.width=this.image.width,this.height=this.image.height),this.target===this.gl.TEXTURE_CUBE_MAP)for(let i=0;i<6;i++)this.gl.texImage2D(this.gl.TEXTURE_CUBE_MAP_POSITIVE_X+i,this.level,this.internalFormat,this.format,this.type,this.image[i]);else if(ArrayBuffer.isView(this.image))this.target===this.gl.TEXTURE_2D?this.gl.texImage2D(this.target,this.level,this.internalFormat,this.width,this.height,0,this.format,this.type,this.image):(this.target===this.gl.TEXTURE_2D_ARRAY||this.target===this.gl.TEXTURE_3D)&&this.gl.texImage3D(this.target,this.level,this.internalFormat,this.width,this.height,this.length,0,this.format,this.type,this.image);else if(this.image.isCompressedTexture)for(let i=0;i<this.image.length;i++)this.gl.compressedTexImage2D(this.target,i,this.internalFormat,this.image[i].width,this.image[i].height,0,this.image[i].data);else this.target===this.gl.TEXTURE_2D?this.gl.texImage2D(this.target,this.level,this.internalFormat,this.format,this.type,this.image):this.gl.texImage3D(this.target,this.level,this.internalFormat,this.width,this.height,this.length,0,this.format,this.type,this.image);this.generateMipmaps&&(!this.gl.renderer.isWebgl2&&(!oi(this.image.width)||!oi(this.image.height))?(this.generateMipmaps=!1,this.wrapS=this.wrapT=this.gl.CLAMP_TO_EDGE,this.minFilter=this.gl.LINEAR):this.gl.generateMipmap(this.target)),this.onUpdate&&this.onUpdate()}else if(this.target===this.gl.TEXTURE_CUBE_MAP)for(let i=0;i<6;i++)this.gl.texImage2D(this.gl.TEXTURE_CUBE_MAP_POSITIVE_X+i,0,this.gl.RGBA,1,1,0,this.gl.RGBA,this.gl.UNSIGNED_BYTE,ni);else this.width?this.target===this.gl.TEXTURE_2D?this.gl.texImage2D(this.target,this.level,this.internalFormat,this.width,this.height,0,this.format,this.type,null):this.gl.texImage3D(this.target,this.level,this.internalFormat,this.width,this.height,this.length,0,this.format,this.type,null):this.gl.texImage2D(this.target,0,this.gl.RGBA,1,1,0,this.gl.RGBA,this.gl.UNSIGNED_BYTE,ni);this.store.image=this.image}}};var we=class t extends ke{constructor(e,{width:r=1,height:i=1,widthSegments:s=1,heightSegments:n=1,attributes:o={}}={}){let a=s,h=n,c=(a+1)*(h+1),l=a*h*6,d=new Float32Array(c*3),u=new Float32Array(c*3),f=new Float32Array(c*2),p=l>65536?new Uint32Array(l):new Uint16Array(l);t.buildPlane(d,u,f,p,r,i,0,a,h),Object.assign(o,{position:{size:3,data:d},normal:{size:3,data:u},uv:{size:2,data:f},index:{data:p}}),super(e,o)}static buildPlane(e,r,i,s,n,o,a,h,c,l=0,d=1,u=2,f=1,p=-1,g=0,m=0){let w=g,v=n/h,y=o/c;for(let E=0;E<=c;E++){let S=E*y-o/2;for(let x=0;x<=h;x++,g++){let M=x*v-n/2;if(e[g*3+l]=M*f,e[g*3+d]=S*p,e[g*3+u]=a/2,r[g*3+l]=0,r[g*3+d]=0,r[g*3+u]=a>=0?1:-1,i[g*2]=x/h,i[g*2+1]=1-E/c,E===c||x===h)continue;let b=w+x+E*(h+1),T=w+x+(E+1)*(h+1),C=w+x+(E+1)*(h+1)+1,_=w+x+E*(h+1)+1;s[m*6]=b,s[m*6+1]=T,s[m*6+2]=_,s[m*6+3]=T,s[m*6+4]=C,s[m*6+5]=_,m++}}}};var ai=`precision highp float;

uniform vec2 uImageSizes;
uniform vec2 uPlaneSizes;
uniform sampler2D tMap;

varying vec2 vUv;

void main() {
  vec2 ratio = vec2(
    min((uPlaneSizes.x / uPlaneSizes.y) / (uImageSizes.x / uImageSizes.y), 1.0),
    min((uPlaneSizes.y / uPlaneSizes.x) / (uImageSizes.y / uImageSizes.x), 1.0)
  );

  vec2 uv = vec2(
    vUv.x * ratio.x + (1.0 - ratio.x) * 0.5,
    vUv.y * ratio.y + (1.0 - ratio.y) * 0.5
  );

  gl_FragColor.rgb = texture2D(tMap, uv).rgb;
  gl_FragColor.a = 1.0;
}
`;var hi=`#define PI 3.1415926535897932384626433832795

precision highp float;
precision highp int;

attribute vec3 position;
attribute vec2 uv;

uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;

uniform float uStrength;
uniform vec2 uViewportSizes;

varying vec2 vUv;

void main() {
  vec4 newPosition = modelViewMatrix * vec4(position, 1.0);

  newPosition.z += sin(newPosition.y / uViewportSizes.y * PI + PI / 2.0) * -uStrength;

  vUv = uv;

  gl_Position = projectionMatrix * newPosition;
}
`;var Ve=class{constructor({element:t,stage:e,geometry:r,gl:i,height:s,scene:n,screen:o,viewport:a}){this.element=t,this.image=this.element.querySelector("img"),this.stage=e||t.closest(".circular-stage"),this.extra=0,this.height=s,this.geometry=r,this.gl=i,this.scene=n,this.screen=o,this.viewport=a,this.createMesh(),this.createBounds(),this.onResize()}createMesh(){let t=new Image,e=new xe(this.gl,{generateMipmaps:!1});t.onload=i=>{r.uniforms.uImageSizes.value=[t.naturalWidth,t.naturalHeight],e.image=t,this.loaded=!0};let r=new pe(this.gl,{fragment:ai,vertex:hi,uniforms:{tMap:{value:e},uPlaneSizes:{value:[0,0]},uImageSizes:{value:[1,1]},uViewportSizes:{value:[this.viewport.width,this.viewport.height]},uStrength:{value:0}},transparent:!0});this.plane=new ge(this.gl,{geometry:this.geometry,program:r}),this.plane.setParent(this.scene),t.src=this.image.src}createBounds(){let t=this.element.getBoundingClientRect(),e=this.stage.getBoundingClientRect();this.bounds={left:t.left-e.left,top:t.top-e.top,width:t.width,height:t.height},this.updateScale(),this.updateX(),this.updateY(),this.plane.program.uniforms.uPlaneSizes.value=[this.plane.scale.x,this.plane.scale.y]}updateScale(){this.plane.scale.x=this.viewport.width*this.bounds.width/this.screen.width,this.plane.scale.y=this.viewport.height*this.bounds.height/this.screen.height}updateX(t=0){this.plane.position.x=-(this.viewport.width/2)+this.plane.scale.x/2+(this.bounds.left-t)/this.screen.width*this.viewport.width}updateY(t=0){this.plane.position.y=this.viewport.height/2-this.plane.scale.y/2-(this.bounds.top-t)/this.screen.height*this.viewport.height-this.extra}update(t,e){this.updateScale(),this.updateX(),this.updateY(t.current),this.extra+=Math.round(this.plane.position.y/this.height)*this.height,this.updateY(t.current),this.plane.visible=!!this.loaded,this.plane.program.uniforms.uStrength.value=(t.current-t.last)/this.screen.width*10}onResize(t){if(this.extra=0,t){let{height:e,screen:r,viewport:i}=t;e&&(this.height=e),r&&(this.screen=r),i&&(this.viewport=i,this.plane.program.uniforms.uViewportSizes.value=[this.viewport.width,this.viewport.height])}this.createBounds()}};function li(t,e,r){return t+(e-t)*r}function ci(t,e,r){let i=document.createElement("canvas");if(location.protocol==="file:"||!i.getContext("webgl2",{alpha:!0}))return null;let s=new fe({canvas:i,dpr:Math.min(devicePixelRatio||1,1.45),alpha:!0}),n=s.gl;n.clearColor(.079,.103,.135,0);let o=new me(n,{fov:45});o.position.z=18;let a=new ne,h=new we(n,{widthSegments:28,heightSegments:22}),c=document.createElement("div");c.className="reel-measurements",c.setAttribute("aria-hidden","true");let l=[...e,...e].map(E=>{let S=document.createElement("div"),x=document.createElement("img");return x.src=E.image.currentSrc||E.image.src,S.append(x),c.append(S),S});t.append(c,i),i.className="reel-canvas",i.setAttribute("aria-hidden","true");let d={},u={},f,p=0,g=r,m=!1,w={current:0,last:0,target:0};function v(){if(u.width=t.clientWidth,u.height=t.clientHeight,!u.width||!u.height)return;p=u.height*.65,c.style.setProperty("--reel-stride",p+"px"),s.setSize(u.width,u.height),o.perspective({aspect:u.width/u.height}),d.height=2*Math.tan(o.fov*Math.PI/360)*o.position.z,d.width=d.height*o.aspect;let E=d.height*p*l.length/u.height;f?f.forEach(S=>S.onResize({height:E,screen:u,viewport:d})):f=l.map(S=>new Ve({element:S,stage:t,geometry:h,gl:n,height:E,scene:a,screen:u,viewport:d})),w={current:g*-p,last:g*-p,target:g*-p}}function y(){if(!m||n.isContextLost()||!f)return;w.current=W()?li(w.current,w.target,.094):w.target;let E=w.current<w.last?"up":"down";f.forEach(S=>S.update(w,E)),i.dataset.ready=String(!!f[(g%f.length+f.length)%f.length]?.loaded),s.render({scene:a,camera:o}),w.last=w.current}return new ResizeObserver(v).observe(t),window.gsap.ticker.add(y),{canvas:i,step(E){g+=E,w.target=-g*p},drag(E){w.target=(-g-E)*p},start(){m||(m=!0,i.hidden=!1,v(),y())},stop(){m=!1,i.hidden=!0}}}var ui=`precision highp float;

uniform vec2 uImageSizes;
uniform vec2 uPlaneSizes;
uniform sampler2D tMap;
uniform float uFocus;

varying vec2 vUv;

void main() {
  vec2 ratio = vec2(
    min((uPlaneSizes.x / uPlaneSizes.y) / (uImageSizes.x / uImageSizes.y), 1.0),
    min((uPlaneSizes.y / uPlaneSizes.x) / (uImageSizes.y / uImageSizes.x), 1.0)
  );

  vec2 uv = vec2(
    vUv.x * ratio.x + (1.0 - ratio.x) * 0.5,
    vUv.y * ratio.y + (1.0 - ratio.y) * 0.5
  );

  gl_FragColor.rgb = texture2D(tMap, uv).rgb * mix(.52, 1.0, uFocus);
  gl_FragColor.a = 1.0;
}
`;var di=`precision highp float;

attribute vec3 position;
attribute vec2 uv;

uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;

uniform float uTime;
uniform float uSpeed;

varying vec2 vUv;

void main() {
  vUv = uv;

  vec3 p = position;

  p.z = (sin(p.x * 4.0 + uTime) * 1.5 + cos(p.y * 2.0 + uTime) * 1.5) * (0.1 + uSpeed * 0.5);

  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`;var qe=class{constructor({geometry:t,gl:e,image:r,index:i,length:s,renderer:n,scene:o,screen:a,text:h,viewport:c}){this.geometry=t,this.gl=e,this.image=r,this.index=i,this.length=s,this.renderer=n,this.scene=o,this.screen=a,this.text=h,this.viewport=c,this.createShader(),this.createMesh(),this.onResize()}createShader(){let t=new xe(this.gl,{generateMipmaps:!1});this.program=new pe(this.gl,{depthTest:!0,depthWrite:!0,fragment:ui,vertex:di,uniforms:{tMap:{value:t},uPlaneSizes:{value:[0,0]},uImageSizes:{value:[1,1]},uViewportSizes:{value:[this.viewport.width,this.viewport.height]},uSpeed:{value:0},uFocus:{value:1},uTime:{value:100*Math.random()}},transparent:!0});let e=new Image;e.onload=r=>{t.image=e,this.program.uniforms.uImageSizes.value=[e.naturalWidth,e.naturalHeight],this.loaded=!0},e.src=this.image}createMesh(){this.plane=new ge(this.gl,{geometry:this.geometry,program:this.program}),this.plane.setParent(this.scene)}update(t){let e=this.length/2,i=((this.index-t.current+e)%this.length+this.length)%this.length-e,s=i*.7,n=Math.abs(i),o=Math.cos(s);this.plane.position.x=Math.sin(s)*this.radius,this.plane.position.y=(o-1)*this.viewport.height*.31,this.plane.position.z=(o-1)*this.radius*.48,this.plane.rotation.y=s*-.62,this.plane.rotation.z=-i*.075,this.plane.visible=!!this.loaded&&n<3,this.program.uniforms.uFocus.value=Math.max(0,1-n*.36),this.program.uniforms.uTime.value+=.023,this.program.uniforms.uSpeed.value=Math.min(.3,Math.abs(t.current-t.last))}onResize({screen:t,viewport:e}={}){t&&(this.screen=t),e&&(this.viewport=e,this.plane.program.uniforms.uViewportSizes.value=[this.viewport.width,this.viewport.height]),this.plane.scale.x=Math.min(this.viewport.width*.58,this.viewport.height*1.08),this.plane.scale.y=this.plane.scale.x/1.67,this.radius=this.plane.scale.x*1.24,this.plane.program.uniforms.uPlaneSizes.value=[this.plane.scale.x,this.plane.scale.y]}};function pi(t,e,r=0){let i=document.createElement("canvas");if(location.protocol==="file:"||!i.getContext("webgl2",{alpha:!0}))return null;let s=new fe({canvas:i,dpr:Math.min(devicePixelRatio||1,1.45),alpha:!0}),n=s.gl;n.clearColor(.079,.103,.135,0);let o=new me(n,{fov:43});o.position.z=20;let a=new ne,h=new we(n,{widthSegments:28,heightSegments:24}),c={},l={},d={current:0,last:0,target:0},u=[],f=!1,p=r,g=0,m=(v,y)=>(v%y+y)%y;function w(){l.width=t.clientWidth,l.height=t.clientHeight,!(!l.width||!l.height)&&(s.setSize(l.width,l.height),o.perspective({aspect:l.width/l.height}),c.height=2*Math.tan(o.fov*Math.PI/360)*o.position.z,c.width=c.height*o.aspect,u.forEach(v=>v.onResize({screen:l,viewport:c})),d.current=d.last=d.target=p)}return w(),u=e.map((v,y)=>new qe({geometry:h,gl:n,image:v.image.src,index:y,length:e.length,renderer:s,scene:a,screen:l,viewport:c})),i.setAttribute("aria-hidden","true"),i.className="orbit-canvas",t.append(i),new ResizeObserver(w).observe(t),window.gsap.ticker.add((v,y)=>{if(!f||n.isContextLost())return;let E=1-Math.exp(-Math.min(y||16,45)/105);d.target=p+g,d.current+=(d.target-d.current)*(W()?E:1),u.forEach(S=>S.update(d)),s.render({scene:a,camera:o}),i.dataset.ready=String(!!u[m(p,u.length)]?.loaded),d.last=d.current}),{canvas:i,start(){f=!0,i.hidden=!1},stop(){f=!1,i.hidden=!0},step(v){p+=v,g=0},drag(v){g=v}}}var ft={};se(ft,{default:()=>mi});var fi=`#version 300 es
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
`;var as=`#version 300 es
uniform vec2 uSize;
out vec2 vPx;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); // one triangle over the canvas
  vPx = vec2(p.x, 1.0 - p.y) * uSize;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,G=class{constructor(e,{above:r,below:i,fragment:s,uniforms:n={},textures:o={},bleed:a=!1,dpr:h=1.5}){this.seam=e,this.bleed=a,this.above=r,this.below=i,this.textures=o,this.maxDpr=h;let c=gsap.utils.splitColor(getComputedStyle(document.documentElement).getPropertyValue("--paper").trim()).map(d=>d/255);this.uniforms={uTravel:0,uProgress:0,uVelocity:0,uPaper:c,...n},this.canvas=document.createElement("canvas");let l=this.gl=this.canvas.getContext("webgl2",{premultipliedAlpha:!0,antialias:!1});if(!l)throw new Error("WebGL 2 is not available");e.el.append(this.canvas),this.program=this.compile(as,fi+s),l.useProgram(this.program),this.locations={},l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,l.createTexture()),l.texImage2D(l.TEXTURE_2D,0,l.RGBA,l.RGBA,l.UNSIGNED_BYTE,e.img),l.generateMipmap(l.TEXTURE_2D),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MIN_FILTER,l.LINEAR_MIPMAP_LINEAR),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MAG_FILTER,l.LINEAR),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_WRAP_S,l.CLAMP_TO_EDGE),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_WRAP_T,l.CLAMP_TO_EDGE),l.uniform1i(l.getUniformLocation(this.program,"uHero"),0),Object.keys(o).forEach((d,u)=>{l.activeTexture(l.TEXTURE1+u),l.bindTexture(l.TEXTURE_2D,l.createTexture()),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MIN_FILTER,l.LINEAR),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MAG_FILTER,l.LINEAR),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_WRAP_S,l.CLAMP_TO_EDGE),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_WRAP_T,l.CLAMP_TO_EDGE),l.uniform1i(l.getUniformLocation(this.program,d),u+1)}),l.disable(l.DEPTH_TEST),this.resize(),addEventListener("resize",()=>{this.resize(),this.render()})}compile(e,r){let i=this.gl,s=(o,a)=>{let h=i.createShader(o);if(i.shaderSource(h,a),i.compileShader(h),!i.getShaderParameter(h,i.COMPILE_STATUS))throw new Error(i.getShaderInfoLog(h));return h},n=i.createProgram();if(i.attachShader(n,s(i.VERTEX_SHADER,e)),i.attachShader(n,s(i.FRAGMENT_SHADER,r)),i.linkProgram(n),!i.getProgramParameter(n,i.LINK_STATUS))throw new Error(i.getProgramInfoLog(n));return n}resize(){let e=Math.round(this.above()),r=Math.round(this.below());this.seam.el.style.setProperty("--above",`${e}px`),this.seam.el.style.setProperty("--below",`${r}px`);let i=this.seam.el.clientWidth,s=e+r,n=Math.min(this.maxDpr,devicePixelRatio||1);this.canvas.width=Math.round(i*n),this.canvas.height=Math.round(s*n),this.size=[i,s],this.bleed&&this.seam.photo.bleed(r);let o=this.seam.hero.offsetHeight,a=this.seam.photo.box();this.uniforms.uHeroBox=[a.x,a.y-(o-e),a.width,a.height],this.uniforms.uHeroSpan=[e-o,o],this.uniforms.uVeil=[...this.seam.veil],this.uniforms.uSize=this.size,this.uniforms.uEdge=e;let h=this.gl;Object.values(this.textures).forEach((c,l)=>{h.activeTexture(h.TEXTURE1+l),h.texImage2D(h.TEXTURE_2D,0,h.RGBA,h.RGBA,h.UNSIGNED_BYTE,c())})}set(e){Object.assign(this.uniforms,e)}render(){let e=this.gl;this.uniforms.uTravel=this.seam.travel,this.uniforms.uProgress=this.seam.progress,this.uniforms.uVelocity=this.seam.velocity,e.viewport(0,0,this.canvas.width,this.canvas.height),e.useProgram(this.program);for(let[r,i]of Object.entries(this.uniforms)){let s=this.locations[r]??=e.getUniformLocation(this.program,r);s!==null&&(typeof i=="number"?e.uniform1f(s,i):e[`uniform${i.length}fv`](s,i))}e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.drawArrays(e.TRIANGLES,0,3)}};function mi(t){let{room:e}=t,r=new G(t,{above:e.up,below:()=>Math.min(e.down(),220),dpr:2,fragment:`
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
      }`}),i=document.createElement("canvas");i.style.cssText="position: absolute; inset: 0; width: 100%; height: 100%;",t.el.append(i);let s=i.getContext("2d"),n=[],o=1,a=()=>{let l=t.el.clientWidth,d=t.el.clientHeight,u=Math.round(e.up());o=Math.min(2,devicePixelRatio||1),i.width=Math.round(l*o),i.height=Math.round(d*o);let f=t.photo.colours(t.hero.offsetHeight-u,u,24,8),p=(g,m)=>f(g,m).reduce((w,v)=>w+v,0)/765;n=[];for(let g=gsap.utils.random(60,160);g<l-60;g+=gsap.utils.random(180,300)){let m=gsap.utils.random(u*.4,Math.min(d-40,u+(d-u)*.6)),w=Math.min(23,Math.floor(g/l*24)),y=120+360*(m<u?p(w,Math.floor(m/u*8)):p(w,7))+(m<u?0:gsap.utils.random(-20,20));n.push({x:g,y:m,height:Math.round(gsap.utils.clamp(120,480,y))})}},h=()=>{let l=Math.round(e.up()),d=t.el.clientHeight-l,u=t.progress*1.4-.25;s.setTransform(1,0,0,1,0,0),s.clearRect(0,0,i.width,i.height),s.setTransform(o,0,0,o,0,0),s.font="500 10px 'Plus Jakarta Sans'",s.textBaseline="middle";for(let{x:f,y:p,height:g}of n){let m=p<l?(u-(l-p)/l-.05)/.08:(t.progress*1.6*d*.7-(p-l)-8)/20,w=gsap.utils.clamp(0,1,m);w&&(s.globalAlpha=w,s.fillStyle="rgb(107, 69, 38)",s.beginPath(),s.arc(f,p,1.6,0,Math.PI*2),s.fill(),s.fillText(String(g),f+5,p))}s.globalAlpha=1},c=()=>{r.render(),h()};a(),addEventListener("resize",()=>(a(),h())),t.onChange(c),c()}var mt={};se(mt,{default:()=>gi});var hs=140,ls=14;function gi(t){let e=new G(t,{above:t.room.up,below:()=>2,dpr:2,fragment:`
      const float CELL = ${hs.toFixed(1)};
      const float GAP = ${ls.toFixed(1)};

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
      }`});t.onChange(()=>e.render()),e.render()}var xt={};se(xt,{default:()=>xi});gsap.registerPlugin(Physics2DPlugin);var gt=1200;function xi(t){let{room:e}=t,r=getComputedStyle(document.documentElement).getPropertyValue("--paper").trim(),i=document.createElement("canvas"),s=i.getContext("2d");t.el.append(i);let n=[],o=0,a=1,h=!0,c="",l=()=>{let f=t.el.clientWidth,p=Math.round(e.down()),g=Math.min(Math.round(gsap.utils.clamp(10,18,f/80)),Math.floor(e.up()/8)),m=g*4,w=[f,p,g].join();if(w===c)return;c=w,n.forEach(b=>b.tl?.kill()),o=m*2,t.el.style.setProperty("--above",`${o}px`),t.el.style.setProperty("--below",`${p}px`),a=Math.min(2,devicePixelRatio||1),i.width=Math.round(f*a),i.height=Math.round((o+p)*a);let v=t.photo.box(),y=t.hero.offsetHeight,E=t.img.naturalWidth/v.width,S=(b,T,C)=>({sx:(b-v.x)*E,sy:(y-o+T-v.y)*E,sw:C*E,veil:t.veil.at((y-o+T+C/2)/y)});n=[];let x=(b,T,C)=>{let _=(T+C)/o;if(C>g&&Math.random()<_-(C<m?.55:.3)){let R=C/2;[0,R].forEach(P=>[0,R].forEach(A=>x(b+A,T+P,R)))}else n.push({left:b,top:T,size:C,...S(b,T,C),x:0,y:0,rotation:0,opacity:1})};for(let b=0;b<o;b+=m)for(let T=0;T<f;T+=m)x(T,b,m);let M=n.map(b=>({square:b,depth:(b.top+b.size/2)/o})).filter(({depth:b})=>Math.random()<b**2).map(({square:b,depth:T})=>({square:b,order:-T+gsap.utils.random(-.12,.12)})).sort((b,T)=>b.order-T.order).map(({square:b})=>b);M.forEach((b,T)=>{b.at=(innerHeight+p)*(.04+.9*T/Math.max(1,M.length-1)),b.out=!1;let C=g/b.size,_=gsap.utils.random(.8,1.2)*(90+150*C),R=-90+gsap.utils.random(-30,30),P=_*Math.sin(R*Math.PI/180),A=b.top+b.size/2,F=(o+p-A-b.size*.71)*gsap.utils.random(.6,1),I=(-P+Math.sqrt(P*P+2*gt*F))/gt,z=gsap.utils.random([-1,1])*gsap.utils.random(40,120)*(.5+C);b.tl=gsap.timeline({paused:!0,onUpdate:()=>h=!0}).to(b,{physics2D:{velocity:_,angle:R,gravity:gt},duration:I,ease:"none"},0).to(b,{rotation:z,duration:I,ease:"power1.in"},0).to(b,{opacity:0,duration:I*.5,ease:"power1.in"},I*.5)}),d(!1)},d=(f=!0)=>{n.forEach(p=>{if(!p.tl)return;let g=t.travel>p.at;g!==p.out&&(p.out=g,f?g?p.tl.timeScale(1).play():p.tl.timeScale(2).reverse():p.tl.progress(g?1:0))}),h=!0},u=()=>{s.setTransform(1,0,0,1,0,0),s.clearRect(0,0,i.width,i.height),s.fillStyle=r,n.forEach(({tl:f,left:p,top:g,size:m})=>{if(!f?.time())return;let w=Math.round(p*a),v=Math.round(g*a),y=g+m>=o?o+2:g+m;s.fillRect(w,v,Math.round((p+m)*a)-w,Math.round(y*a)-v)}),s.fillStyle="#000",n.forEach(({tl:f,left:p,top:g,size:m,sx:w,sy:v,sw:y,veil:E,x:S,y:x,rotation:M,opacity:b})=>{!f?.time()||!b||(s.setTransform(a,0,0,a,(p+m/2+S)*a,(g+m/2+x)*a),s.rotate(M*Math.PI/180),s.globalAlpha=b,s.drawImage(t.img,w,v,y,y,-m/2,-m/2,m,m),s.globalAlpha=b*E,s.fillRect(-m/2,-m/2,m,m))}),s.globalAlpha=1};l(),addEventListener("resize",l),t.onChange(()=>d()),gsap.ticker.add(()=>{h&&(h=!1,u())})}var wt={};se(wt,{default:()=>wi});var cs=140,us=14,ds=40,ps=9;function wi(t){let{room:e}=t,r=new G(t,{above:()=>Math.min(e.up(),cs),below:()=>Math.min(e.down(),200),uniforms:{uScreen:innerHeight,uFlutter:0},dpr:2,fragment:`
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
      }`}),i={amount:0,speed:0},s=!0;t.onChange(()=>s=!0),addEventListener("resize",()=>s=!0),gsap.ticker.add((n,o)=>{let a=t.inView?Math.min(Math.abs(t.velocity)/1500,1)*us:0,h=Math.min(o/1e3,1/30);i.speed+=((a-i.amount)*ds-i.speed*ps)*h,i.amount+=i.speed*h,!a&&Math.abs(i.amount)<.05&&Math.abs(i.speed)<.05?(i.amount&&(s=!0),i.amount=0,i.speed=0):s=!0,s&&(s=!1,r.set({uScreen:innerHeight,uFlutter:i.amount}),r.render())})}var vt={};se(vt,{default:()=>vi});function vi(t){let{room:e}=t,r=new G(t,{above:e.up,below:e.down,bleed:!0,fragment:`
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
      }`});t.onChange(()=>r.render()),r.render()}var yt={};se(yt,{default:()=>yi});function yi(t){let{room:e}=t,r=new G(t,{above:e.up,below:()=>Math.min(e.down(),200),dpr:2,fragment:`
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
      }`});t.onChange(()=>r.render()),r.render()}var Et={};se(Et,{default:()=>Ei});function Ei(t){let e=new G(t,{above:t.room.up,below:()=>2,dpr:2,fragment:`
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
      }`});t.onChange(()=>e.render()),e.render()}var bt={};se(bt,{default:()=>bi,letters:()=>fs});var fs=!0;function bi(t){let e=document.createElement("canvas"),r=e.getContext("2d");t.el.append(e);let i=getComputedStyle(document.documentElement).getPropertyValue("--ink").trim(),s=[],n=[],o=[],a=[],h=new Map,c=1,l="",d=0,u=0,f=1,p=()=>{let x=_=>_?_.offsetTop+x(_.offsetParent):0,M=t.el.getBoundingClientRect().left,b=x(t.el),T=document.createRange(),C=[];return t.next.querySelectorAll(".next__label, .next__text").forEach(_=>{let{fontWeight:R,fontSize:P,fontFamily:A}=getComputedStyle(_);r.font=`${R} ${P} ${A}`;let F=r.measureText("H"),I=null;for(let z of _.querySelectorAll(".next__char")){let O=z.getBoundingClientRect();if(I??=O,Math.abs(O.top-I.top)>I.height/2)break;let L=z.parentElement;T.selectNodeContents(z);let ee=T.getBoundingClientRect().top-O.top+F.fontBoundingBoxAscent-F.actualBoundingBoxAscent;C.push({el:z,left:O.left-M,right:O.right-M,centre:(O.left+O.right)/2-M,top:x(L)+O.top-L.getBoundingClientRect().top+ee-b,cap:ee,height:F.actualBoundingBoxAscent})}}),C},g=x=>{let M=null;for(let b of o)(!M||Math.abs(b.centre-x)<Math.abs(M.centre-x))&&(M=b);return M},m=x=>{if(!o.length)return 2+u-6;let M=o.filter(b=>x>b.left-40&&x<b.right+40);return Math.min(...(M.length?M:o).map(b=>b.top))},w=(x,M,b,T,C,_,R,P)=>{let A=0,F=R,I=0;for(let z=0;z<_;z+=2){let O=g(M),L=gsap.utils.clamp(0,1,(b/(2+u)-.5)*2),D=O?Math.atan2(O.top-b,O.centre-M):Math.PI/2,ee=Math.PI/2+(D-Math.PI/2)*L;A+=gsap.utils.random(-.06,.06),A*=.9,T=gsap.utils.clamp(Math.PI/2-1.1,Math.PI/2+1.1,T+A+(ee-T)*.05);let B=M+Math.cos(T)*2,te=b+Math.sin(T)*2,ue=C*(1-z/_)+.5;if(te>m(B)){let re=o.find(ce=>B>=ce.left&&B<=ce.right);re&&(s.push({x:M,y:b,nx:B,ny:re.top,w:ue,at:F,root:x}),P.push([B,re.top]),a.push({glyph:re,at:F,trail:P}));return}if(B<-20||B>d+20)return;if(s.push({x:M,y:b,nx:B,ny:te,w:ue,at:F,root:x}),P.push([B,te]),ue>1-.35*L&&Math.random()<.025+.02*L){let re=gsap.utils.random([-1,1]);w(x,B,te,T+re*gsap.utils.random(.4,1.1+.4*L),ue*.6,(_-z)*gsap.utils.random(.3,.7),F,P.slice())}if(I-=2,ue<1.2&&I<=0){I=gsap.utils.random(2,5);let re=T+gsap.utils.random([-1,1])*gsap.utils.random(.5,1),ce=gsap.utils.random(1.5,3.5),_e=B+Math.cos(re)*ce;s.push({x:B,y:te,nx:_e,ny:Math.min(te+Math.sin(re)*ce,m(_e)),w:.3,at:F+24,root:x+1})}F+=2*(1+2*L),M=B,b=te}},v=(x,M)=>{let b=P=>gsap.utils.shuffle(s.filter(A=>A.root===P&&A.ny>u*.4&&A.ny<u*.9)).slice(0,80),T=b(x),C=b(M),_=[];for(let P of T)for(let A of C)_.push({from:P,to:A,span:Math.hypot(A.nx-P.nx,A.ny-P.ny)});_.sort((P,A)=>P.span-A.span);let R=[];for(let P of _){if(R.length===2)break;let A=F=>Math.hypot(F.from.nx-P.from.nx,F.from.ny-P.from.ny)>20;R.every(A)&&R.push(P)}return R},y=()=>{h.forEach(({tween:x,glyph:M})=>{x.kill(),M.el.classList.remove("next__char--drunk"),M.el.style.removeProperty("--level"),M.el.style.removeProperty("--dry")}),h=new Map,a.forEach(({glyph:x,at:M})=>{if(h.has(x)&&h.get(x).at<=M)return;h.get(x)?.tween.kill();let b={level:0},T=gsap.to(b,{level:1,duration:1.2,ease:"power1.inOut",paused:!0,onUpdate:()=>{x.el.classList.toggle("next__char--drunk",b.level>0),x.el.style.setProperty("--level",`${x.cap+b.level*x.height}px`)}});h.set(x,{glyph:x,at:M,tween:T,drunk:!1})})},E=(x=!1)=>{let M=Math.round(t.room.down()),b=[t.el.clientWidth,M].join();if(b===l&&!x)return;l=b,d=t.el.clientWidth,t.el.style.setProperty("--above","2px"),o=p(),u=o.length?Math.max(...o.map(F=>F.top))-2:M,t.el.style.setProperty("--below",`${u}px`),f=Math.min(2,devicePixelRatio||1),e.width=Math.round(d*f),e.height=Math.round((2+u)*f),s=[],n=[],a=[];let T=[],C=gsap.utils.clamp(.6,1,d/1200),_=t.hero.offsetHeight,R=Math.ceil(d/8),P=t.photo.colours(_-16,16,R,1);for(let F=gsap.utils.random(0,60);F<d;F+=gsap.utils.random(50,120)){let[I,z,O]=P(Math.min(R-1,Math.floor(F/8)),0),L=n.length;T.push({root:L,tone:[I,z,O]}),n.push(`rgb(${I*.75}, ${z*.75}, ${O*.75})`,`rgba(${I}, ${z}, ${O}, 0.4)`);let D=gsap.utils.random(0,u*.8);w(L,F,0,Math.PI/2+gsap.utils.random(-.4,.4),gsap.utils.random(2,4.2)*C,u*gsap.utils.random(.8,1.4),D,[[F,0]])}let A=s.reduce((F,{at:I})=>Math.max(F,I),0);c=A/(1-.3);for(let F=0;F<T.length-1;F++){let[I,z,O]=T[F].tone.map((L,D)=>(L+T[F+1].tone[D])/2);for(let{from:L,to:D,span:ee}of v(T[F].root,T[F+1].root)){if(ee>140)continue;n.push(`rgba(${I}, ${z}, ${O}, 0.6)`);let B=n.length-1,te=A*gsap.utils.random(.9,1),ue=gsap.utils.random(2,8),re=gsap.utils.random(0,10),ce=Math.max(2,Math.ceil(ee/2)),_e=L.nx,Nt=L.ny;for(let Qe=1;Qe<=ce;Qe++){let Ee=Qe/ce,Ke=L.nx+(D.nx-L.nx)*Ee,Oi=Math.sin(Ee*Math.PI)*ue+(Math.sin(Ee*9+re)+.5*Math.sin(Ee*23+re*2))*1.5,Vt=Math.min(L.ny+(D.ny-L.ny)*Ee+Oi,m(Ke)-1),Di=te+(c-te)*Ee;s.push({x:_e,y:Nt,nx:Ke,ny:Vt,w:.3,at:Di,root:B}),_e=Ke,Nt=Vt}}}s.sort((F,I)=>F.root-I.root||I.w-F.w),y(),S(!0)},S=(x=!1)=>{let M=gsap.utils.clamp(0,1,t.travel/(innerHeight+2+u))*c;r.setTransform(1,0,0,1,0,0),r.clearRect(0,0,e.width,e.height),r.setTransform(f,0,0,f,0,0),r.lineCap="round";let b=-1,T=-1;for(let{x:C,y:_,nx:R,ny:P,w:A,at:F,root:I}of s){if(F>M)continue;let z=Math.round(A*2)/2;(z!==b||I!==T)&&(b>0&&r.stroke(),b=z,T=I,r.lineWidth=b,r.strokeStyle=n[I],r.beginPath()),r.moveTo(C,_),r.lineTo(R,P)}b>0&&r.stroke(),h.forEach(C=>{let _=Math.round(gsap.utils.clamp(0,1,(M-C.at)/(c-C.at))*100)/100;_!==C.dry&&(C.dry=_,C.glyph.el.style.setProperty("--dry",_));let R=M>=C.at;R!==C.drunk&&(C.drunk=R,x?C.tween.progress(R?1:0):R?C.tween.play():C.tween.reverse())}),r.strokeStyle=i;for(let{at:C,trail:_}of a){let R=(M-C)/(.2*c);if(R<=0||R>=1)continue;let P=Math.round((1-R)*(_.length-1)),A=Math.min(_.length-1,P+7);for(let F=P;F<A;F++)r.lineWidth=3.4-2.4*(F-P)/(A-P),r.beginPath(),r.moveTo(..._[F]),r.lineTo(..._[F+1]),r.stroke()}};E(),addEventListener("resize",()=>E()),t.onSplit(()=>E(!0)),t.onChange(()=>S())}var Tt={};se(Tt,{default:()=>Mi});gsap.registerPlugin(Physics2DPlugin);var N=4,be=16,Mt=900;function Mi(t){let e=getComputedStyle(document.documentElement).getPropertyValue("--paper").trim(),r=document.createElement("canvas"),i=r.getContext("2d");t.el.append(r);let s=[],n=0,o=0,a=1,h=!0,c="",l=p=>{let g=t.hero.offsetHeight,m=t.photo.colours(g-be*N,be*N,Math.ceil(p/N),be);return(w,v)=>{let y=v%2?1.08:.9,[E,S,x]=m(w,be-1-v);return`rgb(${E*y}, ${S*y}, ${x*y})`}},d=()=>{let p=t.el.clientWidth,g=Math.round(t.room.down()),m=[p,g].join();if(m===c)return;c=m,s.forEach(x=>x.tl?.kill()),n=be*N,o=n+g,t.el.style.setProperty("--above",`${n}px`),t.el.style.setProperty("--below",`${g}px`),a=Math.min(2,devicePixelRatio||1),r.width=Math.round(p*a),r.height=Math.round((n+g)*a);let w=l(p),v=Math.ceil(p/N),y=[];for(let x=gsap.utils.random(4,40);x<v;x+=gsap.utils.random(22,55))y.push({col:x,opens:gsap.utils.random(0,10),pace:gsap.utils.random(.7,1.4),reach:gsap.utils.random(9,25)});s=[];for(let x=0;x<be;x++)for(let M=0;M<v;M++){let b=gsap.utils.random(.8,1.1),T=1/0;y.forEach(C=>{let _=Math.hypot(M-C.col,x*1.6);_<C.reach*b&&(T=Math.min(T,C.opens+_*C.pace))}),s.push({col:M,row:x,colour:w(M,x),order:T+gsap.utils.random(0,3),size:N*gsap.utils.random(.7,1.15),jx:gsap.utils.random(-1,1),jy:gsap.utils.random(-1,1),x:0,y:0})}s.sort((x,M)=>x.order-M.order);let E=s.filter(x=>x.order<1/0),S=new Array(v).fill(0);E.forEach((x,M)=>{x.at=(innerHeight+g)*(.04+.86*M/(E.length-1)),x.left=x.col*N,x.top=n-(x.row+1)*N;let b=gsap.utils.random(-6,6),T=gsap.utils.random(0,8),C=z=>(T+Math.sqrt(T*T+2*Mt*z))/Mt,_=z=>o-(S[z]+1)*N-x.top,R=gsap.utils.clamp(0,v-1,Math.round((x.left+b*C(_(x.col)))/N)),P=C(_(R));R=gsap.utils.clamp(0,v-1,Math.round((x.left+b*P)/N));let A={x:R*N-x.left,y:_(R)},F=R;for(;;){let z=Math.random()<.35?2:1,O=[F-1,F+1].filter(L=>L>=0&&L<v&&S[L]<S[F]-z);if(!O.length)break;F=gsap.utils.random(O)}let I={x:F*N-x.left,y:_(F)};S[F]++,x.tl=gsap.timeline({paused:!0,onUpdate:()=>h=!0}).to(x,{physics2D:{velocity:Math.hypot(b,T),angle:Math.atan2(-T,b)*180/Math.PI,gravity:Mt},duration:P,ease:"none"}).set(x,A).to(x,{...I,duration:.05*Math.abs(F-R),ease:"power1.in"}),x.out=!1}),u(!1)},u=(p=!0)=>{s.forEach(g=>{if(!g.tl)return;let m=t.travel>g.at;m!==g.out&&(g.out=m,p?m?g.tl.timeScale(1).play():g.tl.timeScale(2).reverse():g.tl.progress(m?1:0))}),h=!0},f=()=>{i.setTransform(1,0,0,1,0,0),i.clearRect(0,0,r.width,r.height),i.setTransform(a,0,0,a,0,0),i.fillStyle=e,s.forEach(({tl:p,left:g,top:m,row:w})=>{p?.time()&&i.fillRect(g,m,N,w?N:N+2)}),s.forEach(({tl:p,left:g,top:m,x:w,y:v,colour:y,size:E,jx:S,jy:x})=>{p?.time()&&(i.fillStyle=y,i.fillRect(g+w+S+(N-E)/2,m+v+x+(N-E)/2,E,E))})};d(),addEventListener("resize",d),t.onChange(()=>u()),gsap.ticker.add(()=>{h&&(h=!1,f())})}var _t={};se(_t,{default:()=>Si});gsap.registerPlugin(Physics2DPlugin);var he=7,ms=6,Me=3,Ti=.55,St=1200;function Si(t){let{room:e}=t,r=getComputedStyle(document.documentElement).getPropertyValue("--paper").trim(),i=document.createElement("canvas"),s=i.getContext("2d");t.el.append(i);let n=[],o=0,a=1,h=!0,c="",l=(p,g)=>{let m=[],w=p.left+g,v=p.top+he/2,y=Math.PI;for(let E=0;E<=g;E+=Me){let S=Math.cos(y),x=Math.sin(y)*Ti;m.push({x:w,y:v,turn:y,angle:Math.atan2(x,S)});let M=p.radius*Math.max(.4,1-.6*E/p.length);y-=Me/M,w+=Math.cos(y)*Me,v+=Math.sin(y)*Me*Ti}return m},d=()=>{let p=t.el.clientWidth,g=Math.round(e.down()),m=Math.min(ms,Math.floor((e.up()-4)/he)),w=[p,g,m].join();if(w===c)return;c=w,n.forEach(M=>M.tl?.kill()),o=m*he,t.el.style.setProperty("--above",`${o}px`),t.el.style.setProperty("--below",`${g}px`),a=Math.min(2,devicePixelRatio||1),i.width=Math.round(p*a),i.height=Math.round((o+g)*a);let v=t.photo.box(),y=t.hero.offsetHeight,E=t.img.naturalWidth/v.width;n=[];for(let M=0;M<m;M++){let b=o-(M+1)*he;for(let T=gsap.utils.random(-60,0);T<p;){let C=Math.round(gsap.utils.random(120,320));n.push({left:T,top:b,length:C,row:M,radius:gsap.utils.random(30,48),sy:(y-o+b-v.y)*E,toImage:E,box:v,veil:t.veil.at((y-o+b+he/2)/y),peel:0,x:0,y:0,rotation:0,order:M+T/p+gsap.utils.random(-.15,.15)}),T+=C}}n.sort((M,b)=>M.order-b.order);let S=o+g-4,x=new Array(Math.ceil(p/24)+1).fill(0);n.forEach((M,b)=>{M.at=(innerHeight+g)*(.04+.86*b/Math.max(1,n.length-1)),M.out=!1;let T=l(M,M.length),C=T.map(D=>D.x),_=T.map(D=>D.y),R={left:Math.min(...C),right:Math.max(...C),top:Math.min(..._),bottom:Math.max(..._)};M.centre={x:(R.left+R.right)/2,y:(R.top+R.bottom)/2};let P=Math.max(...T.map(D=>Math.hypot(D.x-M.centre.x,D.y-M.centre.y)))+he/2,A=gsap.utils.random(-40,40),F=x.slice(Math.max(0,Math.floor((R.left+A)/24)),Math.max(1,Math.ceil((R.right+A)/24))),I=Math.min(Math.max(0,...F),g*.45),z=Math.max(0,S-I-(M.centre.y+P));for(let D=Math.floor((R.left+A)/24);D<Math.ceil((R.right+A)/24);D++)D>=0&&D<x.length&&(x[D]=I+(R.bottom-R.top)*.5);let O=gsap.utils.random(20,60),L=(O+Math.sqrt(O*O+2*St*z))/St;M.tl=gsap.timeline({paused:!0,onUpdate:()=>h=!0}).to(M,{peel:1,duration:.4+M.length/700,ease:"none"}).to(M,{physics2D:{velocity:Math.hypot(A/L,O),angle:Math.atan2(-O,A/L)*180/Math.PI,gravity:St},duration:L,ease:"none"}).to(M,{rotation:gsap.utils.random(-120,120),duration:L,ease:"power1.in"},"<").set(M,{x:A,y:z})}),u(!1)},u=(p=!0)=>{n.forEach(g=>{if(!g.tl)return;let m=t.travel>g.at;m!==g.out&&(g.out=m,p?m?g.tl.timeScale(1).play():g.tl.timeScale(2).reverse():g.tl.progress(m?1:0))}),h=!0},f=()=>{s.setTransform(1,0,0,1,0,0),s.clearRect(0,0,i.width,i.height),s.fillStyle=r,n.forEach(({tl:p,left:g,top:m,length:w,peel:v,row:y})=>{if(!p?.time())return;let E=Math.round(g*a),S=Math.round(m*a),x=y===0?o+2:m+he;s.fillRect(E,S,Math.round((g+w*v)*a)-E,Math.round(x*a)-S)}),s.fillStyle="#000",n.forEach(p=>{let{tl:g,peel:m,length:w,left:v,sy:y,toImage:E,box:S,veil:x,x:M,y:b,rotation:T,centre:C}=p;if(!g?.time())return;let _=w*m,R=l(p,_);for(let P=0;P<R.length-1;P++){let{angle:A,turn:F}=R[P],I=R[P+1],z=Math.hypot(I.x-R[P].x,I.y-R[P].y),O=he*(.45+.55*Math.abs(Math.cos(F))),L=v+_-(P+1)*Me;s.setTransform(a,0,0,a,0,0),s.translate(C.x+M,C.y+b),s.rotate(T*Math.PI/180),s.translate(I.x-C.x,I.y-C.y),s.rotate(A+Math.PI),s.globalAlpha=1,s.drawImage(t.img,(L-S.x)*E,y,Me*E,he*E,-.4,-O/2,z+.8,O);let D=.5+.5*(.5+.5*Math.cos(F-Math.PI));s.globalAlpha=1-(1-x)*D,s.fillRect(-.4,-O/2,z+.8,O)}}),s.globalAlpha=1};d(),addEventListener("resize",d),t.onChange(()=>u()),gsap.ticker.add(()=>{h&&(h=!1,f())})}var Pt={};se(Pt,{default:()=>_i,fonts:()=>ws});var gs=["Afoot and light-hearted I take to the open road,","Healthy, free, the world before me,","The long brown path before me leading wherever I choose.","Henceforth I ask not good-fortune, I myself am good-fortune,","Henceforth I whimper no more, postpone no more, need nothing,","Done with indoor complaints, libraries, querulous criticisms,","Strong and content I travel the open road.","The earth, that is sufficient,","I do not want the constellations any nearer,","I know they are very well where they are,","I know they suffice for those who belong to them.","(Still here I carry my old delicious burdens,","I carry them, men and women, I carry them with me wherever I go,","I swear it is impossible for me to get rid of them,","I am fill\u2019d with them, and I will fill them in return.)","You air that serves me with breath to speak!","You objects that call from diffusion my meanings and give them shape!","You light that wraps me and all things in delicate equable showers!","You paths worn in the irregular hollows by the roadsides!","I believe you are latent with unseen existences, you are so dear to me.","You flagg\u2019d walks of the cities! you strong curbs at the edges!","You ferries! you planks and posts of wharves! you timber-lined side! you distant ships!","You rows of houses! you window-pierc\u2019d facades! you roofs!","You porches and entrances! you copings and iron guards!","You windows whose transparent shells might expose so much!","You doors and ascending steps! you arches!","You gray stones of interminable pavements! you trodden crossings!","From all that has touch\u2019d you I believe you have imparted to yourselves, and now would impart the same secretly to me,","From the living and the dead you have peopled your impassive surfaces, and the spirits thereof would be evident and amicable with me.","From this hour I ordain myself loos\u2019d of limits and imaginary lines,","Going where I list, my own master total and absolute,","Listening to others, considering well what they say,","Pausing, searching, receiving, contemplating,","Gently, but with undeniable will, divesting myself of the holds that would hold me.","I inhale great draughts of space,","The east and the west are mine, and the north and the south are mine.","I am larger, better than I thought,","I did not know I held so much goodness."],Pe=`${gs.join(" ")} `.toUpperCase().replaceAll("\u2019","'"),Ge=[" ",...new Set(Pe.replaceAll(" ",""))].join(""),xs=1,ws=["1em 'Kode Mono'"];function _i(t){let{room:e}=t,r=document.createElement("canvas"),i=document.createElement("canvas");i.width=Pe.length,i.height=1;let s=i.getContext("2d"),n=s.createImageData(Pe.length,1);[...Pe].forEach((l,d)=>{n.data[d*4]=Ge.indexOf(l),n.data[d*4+3]=255}),s.putImageData(n,0,0);let o={size:0,cell:[0,0],rows:0,below:0},a=()=>{let l=Math.round(gsap.utils.clamp(10,14,innerWidth/100)),d=r.getContext("2d");d.font=`${l}px 'Kode Mono'`;let u=[d.measureText("M").width,Math.round(l*1.3)];if(o.rows=Math.min(16,Math.floor(e.up()/u[1])),o.below=Math.min(xs,Math.floor(e.down()/u[1])),l===o.size)return;o.size=l,o.cell=u;let f=2,p=Math.round(u[0]*f);r.width=p*Ge.length,r.height=u[1]*f,d.font=`${l*f}px 'Kode Mono'`,d.textAlign="center",d.textBaseline="middle",d.fillStyle="#fff",[...Ge].forEach((g,m)=>d.fillText(g,(m+.5)*p,r.height/2))},h=new G(t,{above:()=>(a(),o.rows*o.cell[1]),below:()=>o.below*o.cell[1],textures:{uType:()=>r,uText:()=>i},uniforms:{uGlyphs:Ge.length,uLength:Pe.length,uInk:gsap.utils.splitColor(getComputedStyle(document.documentElement).getPropertyValue("--ink").trim()).map(l=>l/1255)},dpr:2,fragment:`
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
      }`}),c=()=>{h.set({uCell:o.cell,uRows:o.rows,uBelow:o.below,uCols:Math.ceil(t.el.clientWidth/o.cell[0])}),h.render()};t.onChange(c),addEventListener("resize",c),c()}var vs={contour:ft,craquelure:mt,crumble:xt,fray:wt,ink:vt,marble:yt,mist:Et,roots:bt,sediment:Tt,shavings:_t,typeset:Pt};function ys(t){for(let e of t.querySelectorAll(".next__label,.next__text")){let r=e.textContent;e.children.length||(e.setAttribute("aria-label",r),e.replaceChildren(...Array.from(r,i=>{let s=document.createElement("span");return s.className="next__char",s.setAttribute("aria-hidden","true"),s.textContent=i,s})))}}async function Pi(t,e,r,i="marble"){if(!W()||!e||!t||!r)return;let s=vs[i];if(!s||(await e.decode().catch(()=>{}),!e.naturalWidth))return;s.letters&&ys(r);let n=document.createElement("div");n.className="scene-seam-strip",n.setAttribute("aria-hidden","true"),t.classList.add("seam-host"),t.append(n);let o=[],a=Object.assign([0,0,.5,0],{at(){return 0},gradient(c,l,d){let u=c.createLinearGradient(0,l,0,l+d);return u.addColorStop(0,"transparent"),u.addColorStop(1,"transparent"),u}}),h={el:n,hero:t,img:e,next:r,veil:a,progress:0,travel:0,velocity:0,inView:!1,room:{up:()=>Math.max(72,Math.min(160,t.clientHeight*.29)),down:()=>150},onChange(c){o.push(c)},onSplit(){},photo:{box(){let c=e.getBoundingClientRect(),l=t.getBoundingClientRect(),d=Math.max(c.width/e.naturalWidth,c.height/e.naturalHeight),u=e.naturalWidth*d,f=e.naturalHeight*d;return{x:c.left-l.left+(c.width-u)/2,y:c.top-l.top+(c.height-f)/2,width:u,height:f}},bleed(c){t.style.setProperty("--bleed",c+"px")},colours(c,l,d,u){let f=this.box(),p=e.naturalWidth/f.width,g=document.createElement("canvas");g.width=d,g.height=u;let m=g.getContext("2d",{willReadFrequently:!0});m.drawImage(e,-f.x*p,(c-f.y)*p,t.offsetWidth*p,l*p,0,0,d,u);let w=m.getImageData(0,0,d,u).data;return(v,y)=>[...w.slice((y*d+v)*4,(y*d+v)*4+3)]}}};try{s.default(h),new IntersectionObserver(([c])=>{h.inView=c.isIntersecting}).observe(n),window.ScrollTrigger.create({trigger:t,start:"bottom 94%",end:"bottom 19%",onUpdate(c){h.progress=c.progress,h.travel=c.progress*innerHeight,h.velocity=c.getVelocity(),o.forEach(l=>l())}}),t.dataset.seamEffect=i}catch{n.remove(),t.dataset.seamEffect="image"}}function Y(t,e,r,i){let s=r.getBoundingClientRect();t.width=Math.round(s.width*i),t.height=Math.round(s.height*i);let n=t.getContext("2d");n.setTransform(i,0,0,i,0,0),n.fillStyle=getComputedStyle(e).backgroundColor,n.fillRect(0,0,s.width,s.height);let o=document.createTreeWalker(e,NodeFilter.SHOW_TEXT),a=document.createRange();for(let h=o.nextNode();h;h=o.nextNode()){let c=h.textContent.trim();if(!c)continue;let l=getComputedStyle(h.parentElement);n.font=`${l.fontWeight} ${l.fontSize} ${l.fontFamily}`,n.fillStyle=l.color,a.selectNodeContents(h);let d=a.getBoundingClientRect();n.fillText(c,d.left-s.left,d.top-s.top+n.measureText(c).fontBoundingBoxAscent)}}var $=`#version 300 es
const vec2 corners[3] = vec2[](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
void main() {
  gl_Position = vec4(corners[gl_VertexID], 0.0, 1.0);
}`;function Q(t){let e=document.createElement("canvas");e.className="look__canvas",e.setAttribute("aria-hidden","true");let r=e.getContext("webgl2",{antialias:!1});if(!r)throw new Error("WebGL 2 is not available");return t.querySelector(".look__img").after(e),r}function K(t,e,r){let i=t.createProgram();for(let[s,n]of[[t.VERTEX_SHADER,e],[t.FRAGMENT_SHADER,r]]){let o=t.createShader(s);if(t.shaderSource(o,n),t.compileShader(o),!t.getShaderParameter(o,t.COMPILE_STATUS))throw new Error(t.getShaderInfoLog(o));t.attachShader(i,o)}if(t.linkProgram(i),!t.getProgramParameter(i,t.LINK_STATUS))throw new Error(t.getProgramInfoLog(i));return i}function Z(t,e){let r={},i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<i;s++){let{name:n}=t.getActiveUniform(e,s);r[n.replace(/\[0\]$/,"")]=t.getUniformLocation(e,n)}return r}function U(t,e,r,{mipmaps:i=!1,tex:s=t.createTexture()}={}){return t.activeTexture(t.TEXTURE0+e),t.bindTexture(t.TEXTURE_2D,s),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!0),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,r),i&&t.generateMipmap(t.TEXTURE_2D),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,i?t.LINEAR_MIPMAP_LINEAR:t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),s}function Xe(t,e,{data:r,w:i,h:s},{channels:n=1,tex:o=t.createTexture()}={}){t.activeTexture(t.TEXTURE0+e),t.bindTexture(t.TEXTURE_2D,o),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!1);let[a,h]=n===2?[t.RG16F,t.RG]:[t.R16F,t.RED];return t.texImage2D(t.TEXTURE_2D,0,a,i,s,0,h,t.FLOAT,r),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),o}var ie=matchMedia("(prefers-reduced-motion: reduce)").matches?0:1,Ct={left:[1,0,0],right:[-1,0,1],top:[0,-1,1],bottom:[0,1,0]};function H(t,e){let r=t.getBoundingClientRect(),i=gsap.utils.clamp(0,1,(e.clientX-r.left)/r.width),s=gsap.utils.clamp(0,1,(e.clientY-r.top)/r.height),n={left:i,right:1-i,top:s,bottom:1-s},o=Object.keys(n).reduce((a,h)=>n[h]<n[a]?h:a);return{x:i,y:s,side:o}}var Te=({x:t,y:e},r)=>({left:t,right:1-t,top:e,bottom:1-e})[r],Ci={left:(t,e)=>`${t*100}% ${e*100}%`,right:(t,e)=>`${(1-t)*100}% ${e*100}%`,top:(t,e)=>`${e*100}% ${t*100}%`,bottom:(t,e)=>`${e*100}% ${(1-t)*100}%`};function Ri(t,{duration:e,ease:r,start:i,update:s}){let n={lead:0,trail:0},o=null,a=!1,h=()=>{n.lead>0&&n.trail<1||(gsap.killTweensOf(n),n.lead=n.trail=0,o=null,s())},c=(u,f)=>{gsap.to(n,{[u]:f,duration:e*ie,ease:r,overwrite:"auto",onUpdate:s,onComplete:h})},l=u=>{a=!0,o?c("trail",0):(o=H(t,u).side,i(Ct[o],o)),c("lead",1)},d=u=>{a=!1,o&&(Te(H(t,u),o)>.5?c("trail",1):c("lead",0))};return t.addEventListener("pointerenter",u=>u.pointerType!=="touch"&&l(u)),t.addEventListener("pointerleave",u=>u.pointerType!=="touch"&&d(u)),t.addEventListener("pointerup",u=>{u.pointerType==="touch"&&(a?d(u):l(u))}),n}function Se(t,{duration:e,ease:r,easeReverse:i=r,start:s,update:n}){let o={p:0},a=!1,h=gsap.to(o,{p:1,duration:e*ie,ease:r,easeReverse:i,paused:!0,onUpdate:n,onComplete:n,onReverseComplete:n}),c=d=>{a=!0,o.p===0&&s?.(d),h.play()},l=()=>{a=!1,h.reverse()};return t.addEventListener("pointerenter",d=>d.pointerType!=="touch"&&c(d)),t.addEventListener("pointerleave",d=>d.pointerType!=="touch"&&l()),t.addEventListener("pointerup",d=>{d.pointerType==="touch"&&(a?l():c(d))}),o}var J={duration:1.3,ease:"power3.out",easeReverse:"power3.out",edge:25,bend:.9,pull:44,pullBend:.65,fringe:.64,dome:.1,wobble:.1},Es=`#version 300 es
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
}`;function bs(t){let e=t.querySelector(".look__img"),r=t.querySelector(".look__card"),i=Q(t),s=K(i,$,Es);i.useProgram(s);let n=Z(i,s);U(i,0,e,{mipmaps:!0});let o=document.createElement("canvas"),a=i.createTexture();i.uniform1i(n.uPhoto,0),i.uniform1i(n.uCard,1),i.uniform1f(n.uFringe,J.fringe);let h={width:1,height:1},c=5,l=()=>{i.clear(i.COLOR_BUFFER_BIT);let{p:u}=d;if(u===0)return;let{width:f,height:p}=h,g=2**(1/c),m=[.5*f*g+J.edge+2,.5*p*g+J.edge+2],w=Math.min(...m)*u,v=[gsap.utils.interpolate(w,m[0],u*u),gsap.utils.interpolate(w,m[1],u*u)],y=Math.min(1,Math.min(...v)/J.pull);i.uniform2f(n.uCenter,f/2,p/2),i.uniform2f(n.uHalf,...v),i.uniform4f(n.uBend,J.edge*y,J.bend,J.pull*y,J.pullBend),i.uniform1f(n.uRound,gsap.utils.interpolate(2,c,u)),i.uniform1f(n.uDome,J.dome*(1-u)),i.uniform1f(n.uWobble,J.wobble*Math.sin(Math.PI*u)),i.uniform1f(n.uPhase,gsap.ticker.time*2),i.drawArrays(i.TRIANGLES,0,3)},d=Se(t,{duration:J.duration,ease:J.ease,easeReverse:J.easeReverse,update:l});new ResizeObserver(()=>{let{width:u,height:f}=t.getBoundingClientRect();h={width:u,height:f};let p=Math.min(devicePixelRatio,2);i.canvas.width=Math.round(u*p),i.canvas.height=Math.round(f*p),i.viewport(0,0,i.canvas.width,i.canvas.height),i.uniform2f(n.uResolution,i.canvas.width,i.canvas.height),i.uniform1f(n.uPixel,i.canvas.width/u),Y(o,r,t,i.canvas.width/u),U(i,1,o,{tex:a}),l()}).observe(t)}function Rt(t){t.forEach(bs)}function We(t,e){let r=Math.round(e*t.naturalHeight/t.naturalWidth),i=document.createElement("canvas");i.width=e,i.height=r;let s=i.getContext("2d",{willReadFrequently:!0});s.drawImage(t,0,0,e,r);let n=s.getImageData(0,0,e,r).data,o=new Float32Array(e*r);for(let l=0;l<r;l++)for(let d=0;d<e;d++){let u=((r-1-l)*e+d)*4;o[l*e+d]=(.2126*n[u]+.7152*n[u+1]+.0722*n[u+2])/255}let a=o.slice().sort(),h=a[Math.floor(a.length*.02)],c=a[Math.floor(a.length*.98)];for(let l=0;l<o.length;l++)o[l]=gsap.utils.clamp(0,1,(o[l]-h)/(c-h));return{data:o,w:e,h:r}}function Ai(t,e,r,i){let s=Math.ceil(i*3),n=new Float32Array(2*s+1);for(let l=-s;l<=s;l++)n[l+s]=Math.exp(-(l*l)/(2*i*i));let o=n.reduce((l,d)=>l+d);n.forEach((l,d)=>n[d]=l/o);let a=(l,d,u,f,p,g)=>{for(let m=0;m<f;m++){let w=m*g;for(let v=0;v<u;v++){let y=0;for(let E=-s;E<=s;E++){let S=v+E<0?0:v+E>=u?u-1:v+E;y+=l[w+S*p]*n[E+s]}d[w+v*p]=y}}},h=new Float32Array(e*r),c=new Float32Array(e*r);return a(t,h,e,r,1,e),a(h,c,r,e,e,1),c}var Ce={duration:1.4,ease:"power2.inOut",stagger:.1,smooth:6},Fi=1.02,Ms=gsap.parseEase(Ce.ease),Ts=t=>[0,1,2].map(e=>{let r=i=>Ms(gsap.utils.clamp(0,1,(i-e*Ce.stagger)/(1-2*Ce.stagger)));return t<=1?Fi*r(t):-Fi*(1-r(t-1))}),Ss=`#version 300 es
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
}`;function _s(t){let e=t.querySelector(".look__img"),r=t.querySelector(".look__card"),i=Q(t),s=K(i,$,Ss);i.useProgram(s);let n=Z(i,s);U(i,0,e,{mipmaps:!0});let o=document.createElement("canvas"),a=i.createTexture();i.uniform1i(n.uPhoto,0),i.uniform1i(n.uTones,1),i.uniform1i(n.uCard,2);let{data:h,w:c,h:l}=We(e,240),d=Ai(h,c,l,Ce.smooth);Xe(i,1,{data:d,w:c,h:l});let u=d.slice().sort();i.uniform2f(n.uCuts,u[Math.floor(u.length/3)],u[Math.floor(u.length*2/3)]);let f={p:0},p=null,g=!1,m=()=>{i.clear(i.COLOR_BUFFER_BIT),f.p!==0&&(i.uniform3f(n.uShift,...Ts(f.p)),i.drawArrays(i.TRIANGLES,0,3))},w=()=>{f.p===2&&(f.p=0),f.p===0&&(p=null),m()},v=S=>{gsap.to(f,{p:S,duration:Ce.duration*Math.abs(S-f.p)*ie,ease:"none",overwrite:!0,onUpdate:m,onComplete:w})},y=S=>{g=!0,p||(p=H(t,S).side,i.uniform3f(n.uSweep,...Ct[p])),v(1)},E=S=>{g=!1,p&&v(f.p<=1&&Te(H(t,S),p)<=.5?0:2)};t.addEventListener("pointerenter",S=>S.pointerType!=="touch"&&y(S)),t.addEventListener("pointerleave",S=>S.pointerType!=="touch"&&E(S)),t.addEventListener("pointerup",S=>{S.pointerType==="touch"&&(g?E(S):y(S))}),new ResizeObserver(()=>{let{width:S,height:x}=t.getBoundingClientRect(),M=Math.min(devicePixelRatio,2);i.canvas.width=Math.round(S*M),i.canvas.height=Math.round(x*M),i.viewport(0,0,i.canvas.width,i.canvas.height),i.uniform2f(n.uResolution,i.canvas.width,i.canvas.height),Y(o,r,t,i.canvas.width/S),U(i,2,o,{tex:a}),m()}).observe(t)}function At(t){t.forEach(_s)}var le={duration:1,ease:"power1.inOut",bands:[6,14],settle:.3,deals:4,grain:3,redraws:30,scatter:.25,photo:.6},Ps=`#version 300 es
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
}`;function Cs(t){let e=t.querySelector(".look__img"),r=t.querySelector(".look__card"),i=Q(t),s=K(i,$,Ps);i.useProgram(s);let n=Z(i,s);U(i,0,e,{mipmaps:!0});let o=document.createElement("canvas"),a=i.createTexture();i.uniform1i(n.uPhoto,0),i.uniform1i(n.uCard,1),i.uniform2f(n.uBands,...le.bands),i.uniform1f(n.uSettle,le.settle),i.uniform1f(n.uGrain,le.grain),i.uniform1f(n.uScatter,le.scatter),i.uniform1f(n.uPhotoShare,le.photo);let h=()=>{i.uniform1f(n.uChanged,c.p),i.uniform1f(n.uDeal,Math.floor(gsap.ticker.time*le.deals)%97),i.uniform1f(n.uFrame,Math.floor(gsap.ticker.time*le.redraws)%97),i.drawArrays(i.TRIANGLES,0,3)},c=Se(t,{duration:le.duration,ease:le.ease,update:h});new ResizeObserver(()=>{let{width:l,height:d}=t.getBoundingClientRect(),u=Math.min(devicePixelRatio,2);i.canvas.width=Math.round(l*u),i.canvas.height=Math.round(d*u),i.viewport(0,0,i.canvas.width,i.canvas.height),i.uniform2f(n.uResolution,i.canvas.width,i.canvas.height),i.uniform1f(n.uPixel,i.canvas.width/l),Y(o,r,t,i.canvas.width/l),U(i,1,o,{tex:a}),h()}).observe(t)}function Ft(t){t.forEach(Cs)}var X={size:.14,tail:3,stiffness:60,damping:12,flick:900,gather:1.2,flow:.0012,flood:1,floodEase:"power1.inOut",drain:.6,gloss:.1,lens:30,frost:[0,5],shadow:.05},Re=16,Rs=`#version 300 es
precision highp float;

uniform sampler2D uPhoto; // the photograph, mipmapped
uniform sampler2D uCard; // the card, painted from the page: its see-through veil and its type
uniform vec2 uResolution;
uniform float uPixel; // canvas pixels to a CSS pixel
uniform vec3 uDrops[${Re}]; // each drop's centre and radius, in CSS pixels, y up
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
  for (int i = 0; i < ${Re}; i++) {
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
}`;function As(t){let e=t.querySelector(".look__img"),r=t.querySelector(".look__card"),i=Q(t),s=K(i,$,Rs);i.useProgram(s);let n=Z(i,s);U(i,0,e,{mipmaps:!0});let o=document.createElement("canvas"),a=i.createTexture();i.uniform1i(n.uPhoto,0),i.uniform1i(n.uCard,1),i.uniform1f(n.uGloss,X.gloss),i.uniform1f(n.uLens,X.lens),i.uniform1f(n.uShadow,X.shadow),i.uniform2f(n.uFrost,...X.frost);let h={width:1,height:1},c={x:0,y:0,vx:0,vy:0,t:0},l={x:0,y:0,vx:0,vy:0},d=[],u=[],f=0,p=!1,g=0,m={presence:0,flood:0},w=new Float32Array(Re*3),v=()=>{if(i.clear(i.COLOR_BUFFER_BIT),m.presence===0)return;let _=X.size*h.width*Math.sqrt(.35+f),R=Math.max(Math.hypot(l.x,l.y),Math.hypot(h.width-l.x,l.y),Math.hypot(l.x,h.height-l.y),Math.hypot(h.width-l.x,h.height-l.y)),P=gsap.parseEase(X.floodEase)(m.flood),A=gsap.utils.interpolate(_,R*1.6+20,P)*m.presence,F=0,I=(z,O,L)=>{F>=Re||L<=.5||(w.set([z,O,L],F*3),F++)};I(l.x,l.y,A),d.forEach((z,O)=>I(z.x,z.y,_*.72**(O+1)*m.presence*(1-P))),u.forEach(z=>I(z.x,z.y,z.r*m.presence)),i.uniform3fv(n.uDrops,w),i.uniform1i(n.uCount,F),i.uniform1f(n.uSettle,P*m.presence),i.drawArrays(i.TRIANGLES,0,3)},y=null,E=()=>{y=gsap.to(m,{flood:1,duration:X.flood*ie,ease:"none"})},S=!1,x=(_,R)=>{let P=Math.min(R/1e3,.03333333333333333);l.vx+=(c.x-l.x)*X.stiffness*P,l.vy+=(c.y-l.y)*X.stiffness*P;let A=Math.exp(-X.damping*P);l.vx*=A,l.vy*=A,l.x+=l.vx*P,l.y+=l.vy*P,d.forEach((L,D)=>{let ee=D?d[D-1]:l,B=1-Math.exp(-P/(.035*(D+1)));L.x+=(ee.x-L.x)*B,L.y+=(ee.y-L.y)*B});let F=Math.hypot(c.vx,c.vy);c.vx*=Math.exp(-P/.08),c.vy*=Math.exp(-P/.08),g-=P;let I=X.size*h.width*Math.sqrt(.35+f);if(p&&!y&&F>X.flick&&g<=0&&u.length<Re-1-X.tail){g=.06;let L=Math.atan2(c.vy,c.vx)+gsap.utils.random(-.5,.5);u.push({x:l.x+Math.cos(L)*I*.6,y:l.y+Math.sin(L)*I*.6,vx:c.vx*.6+gsap.utils.random(-120,120),vy:c.vy*.6+gsap.utils.random(-120,120),r:I*gsap.utils.random(.22,.38)})}u=u.filter(L=>{L.vx+=(l.x-L.x)*26*P,L.vy+=(l.y-L.y)*26*P;let D=Math.exp(-4*P);return L.vx*=D,L.vy*=D,L.x+=L.vx*P,L.y+=L.vy*P,Math.hypot(l.x-L.x,l.y-L.y)>I*.35}),p&&f<1&&(f=Math.min(1,f+P*(X.gather+X.flow*F)),f>=.85&&!y&&E()),v();let z=Math.hypot(l.vx,l.vy)<2&&!u.length;(p?m.flood===1:m.presence===0)&&z&&!gsap.isTweening(m)&&(gsap.ticker.remove(x),S=!1)},M=()=>{S||(S=!0,gsap.ticker.add(x))},b=_=>{let{x:R,y:P}=H(t,_),A=R*h.width,F=(1-P)*h.height,I=Math.max((_.timeStamp-c.t)/1e3,.008);c.t&&(c.vx=(A-c.x)/I,c.vy=(F-c.y)/I),c.x=A,c.y=F,c.t=_.timeStamp},T=_=>{if(p=!0,c.t=0,b(_),m.presence===0&&(Object.assign(l,{x:c.x,y:c.y,vx:0,vy:0}),d=Array.from({length:X.tail},()=>({x:c.x,y:c.y})),u=[],f=0,gsap.killTweensOf(m,"flood"),m.flood=0,y=null),!ie){m.presence=1,m.flood=1,y=!0,v();return}gsap.to(m,{presence:1,duration:.35,ease:"power2.out",overwrite:"auto"}),M()},C=()=>{if(p=!1,!ie){m.presence=0,v();return}gsap.to(m,{presence:0,duration:X.drain,ease:"power2.in",overwrite:"auto"}),M()};t.addEventListener("pointerenter",_=>_.pointerType!=="touch"&&T(_)),t.addEventListener("pointermove",_=>{_.pointerType==="touch"||!p||(b(_),m.flood<1&&M())}),t.addEventListener("pointerleave",_=>_.pointerType!=="touch"&&C()),t.addEventListener("pointerup",_=>{_.pointerType==="touch"&&(p?C():T(_))}),new ResizeObserver(()=>{let{width:_,height:R}=t.getBoundingClientRect();h={width:_,height:R};let P=Math.min(devicePixelRatio,2);i.canvas.width=Math.round(_*P),i.canvas.height=Math.round(R*P),i.viewport(0,0,i.canvas.width,i.canvas.height),i.uniform2f(n.uResolution,i.canvas.width,i.canvas.height),i.uniform1f(n.uPixel,i.canvas.width/_),i.uniform1f(n.uTexels,e.naturalWidth/_),Y(o,r,t,i.canvas.width/_),U(i,1,o,{tex:a}),v()}).observe(t)}function It(t){t.forEach(As)}var ve={points:8,quickest:.4,slowest:1,ease:"expo",fill:.5};function Fs(t){let e=t.querySelector(".look__card"),r=Array.from({length:ve.points},()=>Math.random()),i=r.map((v,y)=>{let E=(r[y-1]??v)+v+(r[y+1]??v);return gsap.utils.interpolate(ve.quickest,ve.slowest,gsap.utils.clamp(0,1,gsap.utils.normalize(.5,2.5,E)))}),s=()=>Array.from({length:ve.points},(v,y)=>{let E={d:0};return E.to=gsap.quickTo(E,"d",{duration:i[y],ease:ve.ease,onUpdate:f}),ie||(E.to=S=>{E.d=S,f()}),E}),n=s(),o=s(),a=null,h=!1,c=!1,l=()=>{let v=(y,E)=>Ci[a](y.d,E/(ve.points-1));e.style.clipPath=`polygon(${[...n.map(v),...o.map(v).reverse()].join(", ")})`},d=()=>{!a||!o.every(v=>v.d>=1)&&!n.every(v=>v.d<=0)||([...n,...o].forEach(v=>v.to(0,0)),a=null,c=!1,e.style.clipPath="")},u=!1;function f(){u||(u=!0,gsap.ticker.add(p))}function p(){a&&l(),!gsap.isTweening([...n,...o])&&(gsap.ticker.remove(p),u=!1,d())}let g=v=>{if(!h)return;let y=Te(H(t,v),a);y>ve.fill&&(c=!0),n.forEach(E=>E.to(c?1:y))},m=(v,y=!1)=>{h=!0,a||(a=H(t,v).side),c||=y,o.forEach(E=>E.to(0)),g(v)},w=v=>{h=!1,a&&(Te(H(t,v),a)>.5?[...n,...o].forEach(y=>y.to(1)):n.forEach(y=>y.to(0)))};t.addEventListener("pointerenter",v=>v.pointerType!=="touch"&&m(v)),t.addEventListener("pointermove",v=>v.pointerType!=="touch"&&g(v)),t.addEventListener("pointerleave",v=>v.pointerType!=="touch"&&w(v)),t.addEventListener("pointerup",v=>{v.pointerType==="touch"&&(h?w(v):m(v,!0))})}function Lt(t){t.forEach(Fs)}var ae={heat:30,reach:.2,spread:.2,soften:15,warm:[.8,1.6],cool:2,sag:.3,dark:0},V=48,oe=60,Ae=3,Is=`#version 300 es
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
}`;function Ls(t){let e=t.querySelector(".look__img"),r=t.querySelector(".look__card"),i=Q(t),s=K(i,$,Is);i.useProgram(s);let n=Z(i,s);U(i,0,e,{mipmaps:!0});let o=document.createElement("canvas"),a=i.createTexture(),h=i.createTexture();i.uniform1i(n.uPhoto,0),i.uniform1i(n.uCard,1),i.uniform1i(n.uMelt,2),i.uniform1f(n.uSag,ae.sag);let{data:c}=We(e,V),l=Float32Array.from({length:V*oe},(T,C)=>1+ae.dark*(.5-c[Math.min(C,c.length-1)])),d=new Float32Array(V*oe),u=new Float32Array(V*oe),f=new Float32Array(V*oe),p=new Float32Array(V*oe*2),g={x:.5,y:.5},m=!1,w=0,v=()=>{if(i.clear(i.COLOR_BUFFER_BIT),!!f.some(T=>T>0)){for(let T=0;T<V;T++){let C=0;for(let _=oe-1;_>=0;_--){let R=_*V+T;C+=(f[R]/Ae)**2/oe,p[R*2]=f[R],p[R*2+1]=C}}Xe(i,2,{data:p,w:V,h:oe},{channels:2,tex:h}),i.drawArrays(i.TRIANGLES,0,3)}},y=!1,E=(T,C)=>{let _=Math.min(C/1e3,.05),R=!1;if(m){w+=_;let P=gsap.utils.clamp(0,1,(w-ae.warm[0])/(ae.warm[1]-ae.warm[0])),A=ae.reach*V;for(let F=0;F<oe;F++)for(let I=0;I<V;I++){let z=F*V+I,O=I-g.x*(V-1),L=F-g.y*(oe-1),D=d[F*V+Math.max(I-1,0)],ee=d[F*V+Math.min(I+1,V-1)],B=d[Math.max(F-1,0)*V+I],te=d[Math.min(F+1,oe-1)*V+I];u[z]=d[z]+ae.spread*(D+ee+B+te-4*d[z])+ae.heat*_*Math.exp(-(O*O+L*L)/(A*A)),f[z]=Math.min(Ae,f[z]+_*(ae.soften*u[z]*l[z]+2.5*Ae*P*P)),f[z]<Ae&&(R=!0)}[d,u]=[u,d]}else for(let P=0;P<f.length;P++)d[P]*=.9,f[P]=Math.max(0,f[P]-ae.cool*_),f[P]>0&&(R=!0);v(),R||(gsap.ticker.remove(E),y=!1)},S=()=>{if(!ie){f.fill(m?Ae:0),d.fill(0),v();return}y||(y=!0,gsap.ticker.add(E))},x=T=>{let{x:C,y:_}=H(t,T);g.x=C,g.y=1-_},M=T=>{m=!0,w=0,x(T),S()},b=()=>{m=!1,S()};t.addEventListener("pointerenter",T=>T.pointerType!=="touch"&&M(T)),t.addEventListener("pointermove",T=>T.pointerType!=="touch"&&x(T)),t.addEventListener("pointerleave",T=>T.pointerType!=="touch"&&b()),t.addEventListener("pointerup",T=>{T.pointerType==="touch"&&(m?b():M(T))}),new ResizeObserver(()=>{let{width:T,height:C}=t.getBoundingClientRect(),_=Math.min(devicePixelRatio,2);i.canvas.width=Math.round(T*_),i.canvas.height=Math.round(C*_),i.viewport(0,0,i.canvas.width,i.canvas.height),i.uniform2f(n.uResolution,i.canvas.width,i.canvas.height),Y(o,r,t,i.canvas.width/T),U(i,1,o,{tex:a}),v()}).observe(t)}function zt(t){t.forEach(Ls)}var Fe={duration:.7,ease:"power1.inOut",showThrough:.38,shadow:.35,shade:.6},zs=`#version 300 es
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
}`,Os=t=>t.match(/[\d.]+/g).slice(0,3).map(e=>e/255);function Ds(t){let e=t.querySelector(".look__img"),r=t.querySelector(".look__card"),i=Q(t),s=K(i,$,zs);i.useProgram(s);let n=Z(i,s);U(i,0,e,{mipmaps:!0});let o=document.createElement("canvas"),a=i.createTexture();i.uniform1i(n.uPhoto,0),i.uniform1i(n.uCard,1),i.uniform3f(n.uPaper,...Os(getComputedStyle(r).color)),i.uniform1f(n.uShowThrough,Fe.showThrough),i.uniform1f(n.uShadow,Fe.shadow);let h={x:0,y:0},c={width:1,height:1},l=()=>{if(i.clear(i.COLOR_BUFFER_BIT),d.p===0)return;let u=h.x*c.width,f=h.y*c.height,p=c.width/2-u,g=c.height/2-f,m=Math.hypot(p,g);i.uniform2f(n.uCorner,u,f),i.uniform2f(n.uNormal,p/m,g/m),i.uniform1f(n.uFold,d.p*(2*m+2)),i.uniform1f(n.uShade,Fe.shade*(1-d.p)),i.drawArrays(i.TRIANGLES,0,3)},d=Se(t,{duration:Fe.duration,ease:Fe.ease,start:u=>{let{x:f,y:p}=H(t,u);h.x=f<.5?0:1,h.y=p<.5?1:0},update:l});new ResizeObserver(()=>{let{width:u,height:f}=t.getBoundingClientRect();c={width:u,height:f};let p=Math.min(devicePixelRatio,2);i.canvas.width=Math.round(u*p),i.canvas.height=Math.round(f*p),i.viewport(0,0,i.canvas.width,i.canvas.height),i.uniform2f(n.uResolution,i.canvas.width,i.canvas.height),i.uniform1f(n.uPixel,i.canvas.width/u),Y(o,r,t,i.canvas.width/u),U(i,1,o,{tex:a}),l()}).observe(t)}function Ot(t){t.forEach(Ds)}var He={duration:.8,ease:"power1.out",pull:.75,light:.2},ks=`#version 300 es
precision highp float;

uniform sampler2D uPhoto; // the photograph, mipmapped: only its tones are used
uniform sampler2D uCard; // the card, painted from the page
uniform vec2 uResolution;
uniform vec3 uSweep; // d = dot(uv, uSweep.xy) + uSweep.z: 0 on the side the colour comes in by, 1 on the far side
uniform vec2 uTones; // the photograph's darkest and lightest tones
uniform float uPull;
uniform float uLead; // the leading edge, 0 (not started) to 1 (across)
uniform float uTrail; // the trailing edge, the same
uniform float uLight;

out vec4 color;

float tone(vec2 uv, float level) {
  float l = dot(textureLod(uPhoto, uv, level).rgb, vec3(0.2126, 0.7152, 0.0722));
  return clamp((l - uTones.x) / (uTones.y - uTones.x), 0.0, 1.0);
}

// The hairline of light along an edge reached at t = edge, on the side the
// sign of side points to.
float rim(float t, float edge, float w, float side) {
  float px = side * (t - edge) / w; // pixels from the edge
  float band = smoothstep(-1.0, 0.0, px) * (1.0 - smoothstep(1.0, 2.5, px)); // about 2 pixels wide
  // Where the photograph's tones change sharply, t jumps from pixel to pixel
  // and px comes out short, so the band also keeps to pixels reached at
  // nearly the same moment as the edge.
  float near = 1.0 - smoothstep(0.0, 0.02, abs(t - edge));
  return band * near;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  float d = dot(uv, uSweep.xy) + uSweep.z;

  // When the colour reaches this pixel, 0 to 1: later the further across it
  // is and the lighter. A sharp and a soft reading of its tone, so the edge
  // follows the picture's shapes without breaking up into its grain.
  float t = mix(d, mix(tone(uv, 2.0), tone(uv, 4.5), 0.5), uPull);
  float w = max(fwidth(t), 1e-5); // how much t changes from one pixel to the next

  // The edges run from a little before 0 to a little past 1, so the soft
  // edge is fully off the look at either end.
  float lead = mix(-0.01, 1.01, uLead);
  float trail = mix(-0.01, 1.01, uTrail);
  float covered = (1.0 - smoothstep(lead - 1.5 * w, lead, t)) * smoothstep(trail - 1.5 * w, trail, t);

  // The hairline of light: just ahead of the leading edge and just behind
  // the trailing one.
  float light = max(rim(t, lead, w, 1.0), rim(t, trail, w, -1.0)) * uLight * (1.0 - covered);

  vec3 card = texture(uCard, uv).rgb;
  color = vec4(card * covered + vec3(1.0, 0.97, 0.92) * light, covered + light);
}`;function Us(t){let e=document.createElement("canvas");e.width=40,e.height=50;let r=e.getContext("2d",{willReadFrequently:!0});r.drawImage(t,0,0,e.width,e.height);let{data:i}=r.getImageData(0,0,e.width,e.height),s=[];for(let n=0;n<i.length;n+=4)s.push((.2126*i[n]+.7152*i[n+1]+.0722*i[n+2])/255);return s.sort((n,o)=>n-o),[s[Math.floor(s.length*.02)],s[Math.floor(s.length*.98)]]}function Bs(t){let e=t.querySelector(".look__img"),r=t.querySelector(".look__card"),i=Q(t),s=K(i,$,ks);i.useProgram(s);let n=Z(i,s);U(i,0,e,{mipmaps:!0});let o=document.createElement("canvas"),a=i.createTexture();i.uniform1i(n.uPhoto,0),i.uniform1i(n.uCard,1),i.uniform2f(n.uTones,...Us(e)),i.uniform1f(n.uPull,He.pull),i.uniform1f(n.uLight,He.light);let h=()=>{i.uniform1f(n.uLead,c.lead),i.uniform1f(n.uTrail,c.trail),i.drawArrays(i.TRIANGLES,0,3)},c=Ri(t,{duration:He.duration,ease:He.ease,start:l=>i.uniform3f(n.uSweep,...l),update:h});new ResizeObserver(()=>{let{width:l,height:d}=t.getBoundingClientRect(),u=Math.min(devicePixelRatio,2);i.canvas.width=Math.round(l*u),i.canvas.height=Math.round(d*u),i.viewport(0,0,i.canvas.width,i.canvas.height),i.uniform2f(n.uResolution,i.canvas.width,i.canvas.height),Y(o,r,t,i.canvas.width/l),U(i,1,o,{tex:a}),h()}).observe(t)}function Dt(t){t.forEach(Bs)}var{gsap:Ii}=globalThis,Ns=.7,je=class{DOM={};constructor(e){this.DOM.el=e,this.DOM.lines=[...e.querySelectorAll(".type__line")]}in(){return Ii.timeline({paused:!0}).to(this.DOM.el,{duration:1.4,ease:"power2.inOut",scale:2.7,rotate:-90}).to(this.DOM.lines,{keyframes:[{x:"20%",duration:1,ease:"power1.inOut"},{x:"-200%",duration:1.5,ease:"power1.in"}],stagger:.04},0).to(this.DOM.lines,{keyframes:[{opacity:1,duration:1,ease:"power1.in"},{opacity:0,duration:1.5,ease:"power1.in"}]},0)}out(){return Ii.timeline({paused:!0}).to(this.DOM.el,{duration:1.4,ease:"power2.inOut",scale:1,rotate:0},1.2).to(this.DOM.lines,{duration:2.3,ease:"back",x:"0%",stagger:-.04},0).to(this.DOM.lines,{keyframes:[{opacity:1,duration:1,ease:"power1.in"},{opacity:Ns,duration:1.5,ease:"power1.in"}]},0)}};var kt=class{DOM={el:null};row;column;constructor(e,r){this.DOM.el=document.createElement("div"),gsap.set(this.DOM.el,{willChange:"opacity, transform"}),this.row=e,this.column=r}},Ye=class{DOM={el:null};cells=[];options={rows:10,columns:10};constructor(e,r){this.DOM.el=e,this.options=Object.assign({},this.options,r),this.DOM.el.style.setProperty("--columns",this.options.columns),this.cells=new Array(this.options.rows);for(let i=0;i<this.options.rows;++i)this.cells[i]=new Array(this.options.columns);for(let i=0;i<this.options.rows;++i)for(let s=0;s<this.options.columns;++s){let n=new kt(i,s);this.cells[i][s]=n,this.DOM.el.appendChild(n.DOM.el)}}show(e={}){return new Promise(r=>{let i={transformOrigin:"50% 50%",duration:.5,ease:"none",stagger:{grid:[this.options.rows,this.options.columns],from:0,each:.05,ease:"none"}},s=Object.assign({},i,e);gsap.set(this.DOM.el,{opacity:1}),gsap.fromTo(this.cells.flat().map(n=>n.DOM.el),{scale:0,opacity:0,transformOrigin:s.transformOrigin},{duration:s.duration,ease:s.ease,scale:1.01,opacity:1,stagger:s.stagger,onComplete:r})})}hide(e={}){return new Promise(r=>{let i={transformOrigin:"50% 50%",duration:.5,ease:"none",stagger:{grid:[this.options.rows,this.options.columns],from:0,each:.05,ease:"none"}},s=Object.assign({},i,e);gsap.fromTo(this.cells.flat().map(n=>n.DOM.el),{transformOrigin:s.transformOrigin},{duration:s.duration,ease:s.ease,scale:0,opacity:0,stagger:s.stagger,onComplete:r})})}};var{gsap:Ie,ScrollTrigger:Ut,SplitText:Li,Flip:Vs}=window;function zi(){if(!W())return;Ie.registerPlugin(Li,Vs);let t=document.querySelector("[data-work-layout]"),e=document.querySelector("#works"),r=[...e.querySelectorAll(".works__card")];t.addEventListener("click",()=>{let a=t.getAttribute("aria-pressed")==="true";Xt(r,()=>{t.setAttribute("aria-pressed",String(!a)),e.classList.toggle("contact-sheet",!a)})}),Wt(e.querySelectorAll(".works__more .m-btn"));let i=document.querySelector("[data-type-study=swipe]");Ut.create({trigger:i,start:"top 90%",once:!0,async onEnter(){if(await document.fonts?.ready,!W())return;let a=Li.create(i,{type:"chars",aria:"auto"});Ie.fromTo(a.chars,{yPercent:48,clipPath:"inset(100% 0 0 0)"},{yPercent:0,clipPath:"inset(0%)",stagger:.025,duration:.53,onComplete:()=>a.revert()})}});for(let a of document.querySelectorAll(".agency-gallery")){let h=a.querySelector(".agency-gallery__stage");Ut.create({trigger:a,start:"top bottom",end:"top 36%",animation:Ie.fromTo(h,{rotateY:a.dataset.agencyGallery==="orbit"?8:-8,transformPerspective:1200,y:12},{rotateY:0,y:0,ease:"none",paused:!0}),scrub:.52})}let s=document.querySelector(".hero__media-in");Ut.create({trigger:"#manifesto",start:"top bottom",end:"top 10%",scrub:1.2,animation:Ie.to(s,{opacity:.17,y:50,scale:.95,ease:"power2.out",paused:!0}),onUpdate:a=>{s.style.pointerEvents=a.progress>=.85?"none":""}}),Ie.from(".agency-experience .experience-tile",{y:38,autoAlpha:.42,stagger:.1,duration:.82,ease:"power3.out",scrollTrigger:{trigger:".agency-experience",start:"top 91%",once:!0},clearProps:"all"});let n=document.createElement("div");n.className="agency-transition",n.setAttribute("aria-hidden","true"),document.body.append(n);let o=!1;document.addEventListener("click",a=>{let h=a.target.closest?.(".works__card a[data-transition]");if(!h||a.defaultPrevented||a.button||a.metaKey||a.ctrlKey||a.altKey||a.shiftKey||!W())return;if(o){a.preventDefault();return}a.preventDefault(),a.stopImmediatePropagation(),o=!0;let c=()=>location.assign(h.href);if(n.classList.add("active"),h.dataset.transition==="pixels")n.classList.add("pixel-grid"),new Ye(n,{rows:4,columns:7}).show({duration:.14,stagger:{grid:[4,7],from:"center",amount:.11}}).then(c);else{n.classList.add("type-sheet");let l=h.closest(".works__card").querySelector("h3").textContent;for(let d=0;d<5;d++){let u=document.createElement("span");u.className="type__line",u.textContent=l,n.append(u)}new je(n).in().timeScale(4.8).eventCallback("onComplete",c).play()}window.setTimeout(()=>{o&&c()},750)},!0),window.addEventListener("pageshow",a=>{a.persisted&&(n.replaceChildren(),n.className="agency-transition",n.removeAttribute("style"),o=!1)})}var q=(t,e=document)=>e.querySelector(t),Le=(t,e=document)=>[...e.querySelectorAll(t)],$e=Le(".works__card").map(t=>({name:q("h3",t).textContent,image:q("img",t),href:q("h3 a",t).href}));for(let t of Le("[data-agency-gallery]")){let l=function(d){a=(a+d+$e.length)%$e.length;let u=$e[a];n?.step(d),r.href=u.href,i.src=u.image.src,i.alt=u.image.alt,s.textContent=u.name,!n&&W()&&i.animate([{opacity:.46,transform:"scale(1.025)"},{opacity:1,transform:"none"}],{duration:260,easing:"ease-out"})},e=q(".agency-gallery__stage",t),r=q("[data-agency-selected]",t),i=q("img",r),s=q("output",t),n,o=!1,a=0,h,c=!1;new IntersectionObserver(([d])=>{if(!d.isIntersecting){n?.stop();return}if(!o){o=!0;let u=t.dataset.agencyGallery==="orbit"?pi:ci;try{n=u(e,$e,a)}catch(f){console.warn("Gallery fallback:",f)}n&&(e.classList.add("has-renderer"),q("canvas",e).addEventListener("webglcontextlost",()=>{n?.stop(),n=null,e.classList.remove("has-renderer")},{once:!0}))}n?.start()}).observe(e),Le("[data-gallery-advance]",t).forEach(d=>d.addEventListener("click",()=>l(Number(d.dataset.galleryAdvance)))),e.addEventListener("keydown",d=>{["ArrowLeft","ArrowRight"].includes(d.key)&&(d.preventDefault(),l(d.key==="ArrowRight"?1:-1))}),e.addEventListener("pointerdown",d=>{h={x:d.clientX,y:d.clientY},c=!1}),e.addEventListener("pointerup",d=>{if(!h)return;let u=d.clientX-h.x,f=d.clientY-h.y;h=null,Math.abs(u)>36&&Math.abs(u)>Math.abs(f)*1.2&&(c=!0,l(u<0?1:-1))}),e.addEventListener("pointercancel",()=>{h=null}),e.addEventListener("click",d=>{c&&(d.preventDefault(),c=!1)},!0),i.draggable=!1}var qs={glass:Rt,lift:At,channel:Ft,liquid:It,reach:Lt,melt:zt,peel:Ot,"shadow-first":Dt};if(W()&&matchMedia("(hover: hover)").matches&&location.protocol!=="file:"){let t=document.createElement("canvas").getContext("webgl2");if(t){t.getExtension("WEBGL_lose_context")?.loseContext();for(let e of Le("[data-look-effect]"))e.addEventListener("pointerenter",async()=>{let r=q("img",e);if(await r.decode().catch(()=>{}),!r.naturalWidth)return;r.classList.add("look__img");let i=document.createElement("span");i.className="look__card",i.setAttribute("aria-hidden","true"),e.append(i);try{qs[e.dataset.lookEffect]([e])}catch{i.remove(),q(".look__canvas",e)?.remove()}},{once:!0,passive:!0})}}for(let[t,e,r]of[[".hero__media","#manifesto","contour"],[".studio__photo","#crew","roots"]]){let i=q(t);new IntersectionObserver(([s],n)=>{s.isIntersecting&&(n.disconnect(),Pi(i,q("img",i),q(e),r))},{rootMargin:"220px"}).observe(i)}zi();var ye=q(".agency-motion-dialog"),Bt=q("iframe",ye);for(let t of Le("[data-experience-title]"))t.addEventListener("click",e=>{e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||location.protocol==="file:"||(e.preventDefault(),q("h2",ye).textContent=t.dataset.experienceTitle,Bt.title=t.dataset.experienceTitle,Bt.src=t.href,q("[data-experience-full]",ye).href=t.href,ye.showModal(),window.VeloryzScroll?.engine?.stop(),ye.addEventListener("close",()=>{Bt.removeAttribute("src"),window.VeloryzScroll?.engine?.start(),t.focus({preventScroll:!0})},{once:!0}))});q("[data-experience-close]",ye).addEventListener("click",()=>ye.close());})();
