/* Glass tube that fills as you scroll. Everything is drawn by one shader.
   Without WebGL the older particle logo in main.js shows instead. */
(() => {
const reel = document.querySelector('.reel'), cv = document.querySelector('.tube');
const num = reel.querySelector('.fill-num b'), steps = [...reel.querySelectorAll('.fill-steps li')];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(pointer:coarse)').matches;
const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
if (!gl) return;
const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;
uniform vec2 res,mouse;uniform float t,fill,spin,cx0,rad,fade;
const float N=19.;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
vec3 back(vec2 p){
 vec3 c=mix(vec3(.875,.882,.898),vec3(.915,.918,.93),smoothstep(-.5,.3,p.y));
 vec2 g=(p-vec2(cx0+.34,.16))/vec2(.5,.48);
 c=mix(c,vec3(.71,.84,.95),exp(-dot(g,g)*1.5)*.85);
 float h=.0-p.y;                                        /* pale water floor */
 if(h>0.){float z=1./(h+.07);vec2 w=vec2(p.x*z*.95+t*.02,z*2.6-t*.12);
  float n=noise(w)*.65+noise(w*vec2(2.1,1.7)+4.)*.35;
  c+=.075*smoothstep(.5,.85,n)*smoothstep(0.,.14,h);
  c-=.035*smoothstep(.5,.15,n)*smoothstep(0.,.2,h);}
 return c;}
float axis(float y){float q=.5-y;return cx0+(.17*q*q-.06*q)*rad/.2+.008*sin(y*4.+t*.45)+mouse.x*.02*(y+.2);}
/* Angle blocks inside one ring, seen bent through the glass */
vec3 juice(float u,float th,float ring,float f){
 float a=th*2.9+hash(vec2(ring,3.))*1.6+spin*(.7+.5*hash(vec2(ring,8.)));
 float bend=.12*sin(f*3.1)+.06*u;a+=bend;
 float id=floor(a),e=fract(a),h=hash(vec2(id,ring)),h2=hash(vec2(id,ring+41.));
 float h0=hash(vec2(id-1.,ring)),hm=mix(h0,h,smoothstep(0.,.3,e));
 float tone=hm*.5+.42*noise(vec2(th*2.+spin*.4,ring*.31))+(f-.5)*(h2-.4)*.7;
 tone+=.22*smoothstep(-.9,.5,u)-.12*smoothstep(.35,.95,abs(u));
 vec3 c=mix(vec3(.72,.22,.0),vec3(1.,.416,.0),smoothstep(.12,.42,tone));
 c=mix(c,vec3(1.,.62,.2),smoothstep(.45,.68,tone));
 c=mix(c,vec3(1.,.86,.64),smoothstep(.7,1.02,tone));
 c=mix(c,vec3(.97,.82,.9),step(.9,h2)*.45);               /* a little pink shimmer */
 c*=1.-.14*smoothstep(.035,.0,e);c=mix(c,vec3(1.,.8,.5),.3*smoothstep(.1,.03,abs(e-.1)));c*=mix(.78,1.06,smoothstep(.1,.8,f));
 c+=.16*smoothstep(.45,.95,f)*h;
 return c;}
void main(){vec2 p=(gl_FragCoord.xy-.5*res)/res.y;vec3 bg=back(p),col=bg;
 float y=p.y,m=(axis(y+.01)-axis(y-.01))/.02,ct=1./sqrt(1.+m*m);
 float d=(p.x-axis(y))*ct,s=y+d*m*ct;
 float px=1.5/res.y;
 /* each ring bulges a little, so the outline is scalloped */
 float u0=clamp(d/rad,-1.,1.),z0=sqrt(1.-u0*u0);
 float k=.16*rad+mouse.y*.02;
 float sf=s+k*z0+t*.0,sb=s-k*z0;
 float fr=fract(s*N),R=rad*(.955+.045*pow(sin(3.14159*fr),.45));
 float u=d/R,cover=smoothstep(R+px*.6,R-px*.6,abs(d));
 
 if(abs(u)<1.){
  float z=sqrt(1.-u*u);sf=s+k*z;sb=s-k*z;
  float th=asin(u),rf=floor(sf*N),ff=fract(sf*N),rb=floor(sb*N),fb=fract(sb*N);
  float rim=pow(abs(u),7.),aa=N*px;
  /* empty glass: background bent sideways, cooled a little */
  vec3 g=back(p+vec2(-u*.12,(ff-.5)*.05));
  g=mix(g,vec3(.83,.89,.95),.35)+.05;
  float bl=smoothstep(.16,.0,min(fb,1.-fb));
  g+=.06*bl;g-=.045*smoothstep(.22,.3,fb)*smoothstep(.42,.3,fb);
  vec3 c=g;
  /* liquid */
  float L=mix(-.62,fade>0.?.15:.64,fill),wob=.004*sin(u*5.+t*1.6)+.003*sin(u*9.-t*2.1);
  float inner=smoothstep(1.,.93,abs(u));
  float front=smoothstep(L+wob+px,L+wob-px,sf),rear=smoothstep(L+wob+px,L+wob-px,sb);
  vec3 jf=juice(u,th,rf,ff),jb=juice(-u*.8,-th,rb+7.,fb);
  vec3 liq=mix(jb,jf,.68);
  liq*=1.-.3*smoothstep(.55,1.,abs(u));
  liq+=vec3(.25,.11,.02)*exp(-pow((u-.28)*2.6,2.))*.7;
  vec3 top=mix(vec3(1.,.8,.62),vec3(1.,.9,.82),.5+.5*u);
  c=mix(c,mix(g,top,.85),rear*inner);
  c=mix(c,mix(g,liq,.94),front*inner);
  float line=smoothstep(.006,.0,abs(sf-L-wob));c=mix(c,vec3(1.,.5,.1),line*.75*inner*step(.005,fill));
  /* glass ribs: bright lip, thin dark seam, soft shine under it */
  float wet=front*inner;
  float ed=min(ff,1.-ff);
  float lip=smoothstep(.1+aa,.045,ed)*mix(.55,1.,noise(vec2(th*1.7+rf*5.,rf*2.))),seam=smoothstep(.035+aa,.02,abs(ff-.14)),seam2=smoothstep(.03+aa,.015,abs(ff-.8));
  vec3 lipc=mix(vec3(.93,.955,.98),vec3(1.,.93,.86),wet);
  lipc=mix(lipc,vec3(1.),.6*smoothstep(.45,.85,noise(vec2(th*2.2+rf*3.,rf))));
  c=mix(c,lipc,lip*mix(.7,.82,wet));
  c=mix(c,mix(vec3(.66,.73,.82),vec3(.78,.27,.02),wet),seam*mix(.38,.7,wet));
  c=mix(c,vec3(1.),seam2*mix(.5,.3,wet)*noise(vec2(th*3.+rf,9.)));
  /* vertical window reflections */
  float r1=smoothstep(.17,.0,abs(u+.6-.04*sin(ff*3.14)))*hash(vec2(rf,12.))*(.5+.5*noise(vec2(rf*.7,2.)));
  float r2=smoothstep(.05,.0,abs(u-.74+.04*ff))*(.2+.8*hash(vec2(rf,15.)));
  float r3=smoothstep(.16,.0,abs(u+.2))*step(.55,hash(vec2(rf,6.)));
  c+=(r1*.3+r2*.34+r3*.07)*(1.-lip*.6);
  /* edges turn to clear glass */
  c=mix(c,mix(vec3(.96,.975,.99),vec3(.74,.82,.9),smoothstep(.15,.35,ff)*.6),rim*.75);
  c=mix(c,vec3(.6,.7,.82),smoothstep(.975,1.,abs(u))*.3);
  col=mix(col,c,cover);
  /* mist at the foot, and at the top on phones */
  col=mix(col,bg+.03,smoothstep(-.34,-.52,y)*.85);
 }else if(y<.1){col+=0.;}
 if(fade>0.)col=mix(col,bg,smoothstep(fade-.2,fade+.03,y));
 /* warm light spilling on the floor */
 col=mix(col,vec3(1.,.7,.42),.16*fill*exp(-pow((p.x-axis(y))/(rad*1.9),2.))*smoothstep(-.2,-.5,y)*(1.-cover));
 col+=(hash(gl_FragCoord.xy)-.5)/200.;
 gl_FragColor=vec4(col,1.);}`;
const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); return o; };
const pr = gl.createProgram(), fs = sh(gl.FRAGMENT_SHADER, FS);
gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, fs); gl.linkProgram(pr);
if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn('Tube:', gl.getShaderInfoLog(fs)); return; }
reel.classList.add('has-tube');
gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
const U = {}; ['res', 'mouse', 't', 'fill', 'spin', 'cx0', 'rad', 'fade'].forEach(n => U[n] = gl.getUniformLocation(pr, n));

let scale = 1, W, H, seen = false, last = 0, slow = 0, n = 0, time = 4, level = calm ? 1 : 0, shown = -1;
const m = { x: 0, y: 0, tx: 0, ty: 0 };
function size() {
  const r = reel.getBoundingClientRect(); if (!r.width) return; W = r.width; H = r.height;
  const px = Math.min(devicePixelRatio || 1, touch ? 1.5 : 2) * scale, cap = Math.min(px, 2200 / W);
  cv.width = Math.max(2, W * cap); cv.height = Math.max(2, H * cap); gl.viewport(0, 0, cv.width, cv.height);
}
function draw() {
  if (!W) return;
  /* Full a little before the section lets go, so it rests */
  const want = calm ? 1 : Math.min(1, (window.reelProg || 0) / .88), narrow = W / H < .9;
  level += (want - level) * (calm ? 1 : .12); if (Math.abs(want - level) < .0008) level = want;
  m.x += (m.tx - m.x) * .06; m.y += (m.ty - m.y) * .06;
  const pct = Math.round(level * 100);
  if (pct !== shown) { shown = pct; num.textContent = pct; steps.forEach(s => s.classList.toggle('on', pct >= +s.dataset.at)); }
  gl.uniform2f(U.res, cv.width, cv.height); gl.uniform2f(U.mouse, m.x, m.y); gl.uniform1f(U.t, time);
  gl.uniform1f(U.fill, level); gl.uniform1f(U.spin, time * .22 + level * 2.6);
  gl.uniform1f(U.cx0, W / H * (narrow ? .13 : .185)); gl.uniform1f(U.rad, narrow ? Math.min(.2, W / H * .34) : Math.min(.215, W / H * .15));
  gl.uniform1f(U.fade, narrow ? .12 : 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
function loop(now) {
  if (!seen) return; requestAnimationFrame(loop);
  const dt = now - last; last = now; if (dt > 0 && dt < 120) { time += dt / 1000; slow += dt; n++; }
  /* Too slow? Draw fewer pixels. */
  if (n === 40) { if (slow / n > 25 && scale > .4) { scale *= .8; size(); } slow = n = 0; }
  draw();
}
size(); draw();
new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) { if (calm) { size(); draw(); } else { last = performance.now(); requestAnimationFrame(loop); } } }).observe(reel);
let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { size(); draw(); }, 150); });
if (!touch && !calm) {
  reel.addEventListener('pointermove', e => { const r = reel.getBoundingClientRect(); m.tx = (e.clientX - r.left) / r.width * 2 - 1; m.ty = (e.clientY - r.top) / r.height * 2 - 1; });
  reel.addEventListener('pointerleave', () => { m.tx = m.ty = 0; });
}
cv.addEventListener('webglcontextlost', () => { seen = false; reel.classList.remove('has-tube'); dispatchEvent(new Event('resize')); });
})();
