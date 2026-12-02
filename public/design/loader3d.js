/* Penny-size 3D logo coin for the loading screen, in plain WebGL.
   load3d(canvas, hud) returns { s, render, end }: motion.js animates the values in s.
   Returns null without WebGL, and the flat drawing shows instead. */
window.load3d = (cv, hud) => {
const COIN = 76;   /* coin width in CSS pixels: a real penny is 19 mm, about 72 */
const VIEW = 3.6, SIZE = 900;   /* the drawn square is VIEW coins wide, SIZE pixels */
const gl = cv.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
if (!gl) return null;
const V = `attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}`;
const HEAD = `precision highp float;varying vec2 v;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}`;
/* the coin: a round or square slab with the logo pressed into one side and an 80 into the other */
const COIN_F = HEAD + `uniform sampler2D F;uniform mat3 M;uniform float k,square,t,lit;
float shape(vec3 p){float c=length(p.xy)-1.;vec2 q=abs(p.xy)-vec2(.70,.84);float b=length(max(q,0.))+min(max(q.x,q.y),0.)-.10;
 float d=mix(c,b,square);vec2 w=vec2(d+.03,abs(p.z)-.085);return min(max(w.x,w.y),0.)+length(max(w,0.))-.03;}
float sky(vec3 r){float s=smoothstep(.05,.5,r.y)*.75+smoothstep(.12,.0,abs(r.y+.25+.1*sin(t)))*.5+smoothstep(.2,.02,abs(r.x-.45))*.8+smoothstep(.25,.0,abs(r.x+.6))*.45;return .07+s;}
void main(){vec3 ro=vec3(0.,0.,6.),rd=normalize(vec3((v*2.-1.)*k,0.)-ro);vec3 o=ro*M,d=rd*M;
 float b=dot(o,d),c=dot(o,o)-1.69,D=b*b-c;gl_FragColor=vec4(0.);if(D<0.)return;
 float T=-b-sqrt(D),hit=0.;vec3 p;for(int i=0;i<44;i++){p=o+d*T;float s=shape(p);if(s<.0015){hit=1.;break;}T+=s;if(T>-b+sqrt(D))break;}
 if(hit<.5)return;
 vec2 e=vec2(.002,0.);vec3 n=normalize(vec3(shape(p+e.xyy)-shape(p-e.xyy),shape(p+e.yxy)-shape(p-e.yxy),shape(p+e.yyx)-shape(p-e.yyx)));
 float ink=0.,hg=0.;
 if(abs(n.z)>.8){float bk=step(p.z,0.);vec2 u=vec2(p.x*(1.-2.*bk),p.y)*.5+.5;u=clamp(u,.01,.99);vec2 uv=vec2(u.x*.5+.5*bk,u.y);vec2 g=vec2(.006,.012);
  vec4 s=texture2D(F,uv);hg=s.r;ink=s.g*(1.-bk);
  float gx=texture2D(F,uv+vec2(g.x*.5,0.)).r-texture2D(F,uv-vec2(g.x*.5,0.)).r,gy=texture2D(F,uv+vec2(0.,g.y*.5)).r-texture2D(F,uv-vec2(0.,g.y*.5)).r;
  n=normalize(n+vec3(-gx*(1.-2.*bk),-gy,0.)*1.5*(1.-square*.3)+vec3(h(floor(u*170.))-.5,h(floor(u*170.)+7.)-.5,0.)*.05);}
 else{float an=atan(p.y,p.x);n=normalize(n+vec3(-sin(an),cos(an),0.)*sin(an*64.)*.55*(1.-square));}
 vec3 N=M*n,w=-rd,r=reflect(rd,N);float df=max(dot(N,normalize(vec3(-.5,.7,.8))),0.),sp=pow(max(dot(r,normalize(vec3(-.4,.7,.8))),0.),26.);
 vec3 base=vec3(.62,.63,.66);vec3 org=mix(vec3(.92,.62,.10),vec3(1.,.30,.0),smoothstep(-.5,.35,p.y));
 base=mix(base*(.72+.38*hg),org,ink);
 vec3 col=base*(.2+.5*df+.62*sky(r)+.08*pow(max(N.z,0.),3.)+.06*ink)+sp*mix(.5,.2,ink)+base*pow(1.-max(dot(N,w),0.),4.)*.5;
 col=mix(col,base*.16+.25*sp,square*.45*(1.-ink));
 gl_FragColor=vec4(col*lit,1.);}`;
/* rings of light, then a wire cube around a bright core */
const RING_F = HEAD + `uniform mat3 M;uniform float k,t,rings,fill,cube;
float seg(vec3 o,vec3 d,vec3 a,vec3 b){vec3 u=b-a,w=o-a;float B=dot(d,u),C=dot(u,u),D=dot(d,w),E=dot(u,w);float s=clamp((E-B*D)/(C-B*B+1e-4),0.,1.);vec3 q=a+u*s-o;return length(q-d*dot(q,d));}
void main(){vec3 o=vec3(0.,0.,6.),d=normalize(vec3((v*2.-1.)*k,0.)-o);vec3 col=vec3(0.);float al=0.;
 if(cube<1.)for(int i=0;i<7;i++){float f=float(i);if(f>=3.5+fill*3.5)break;float R=(.98-f*.135)*rings;float a=t*(.9+f*.25)*(mod(f,2.)<.5?1.:-1.)+f;
  float tl=(1.-fill*.9)*.42;vec3 n=normalize(vec3(sin(a)*tl,cos(a*1.1)*tl,1.));vec3 q=o-d*(dot(o,n)/dot(d,n));float L=length(q),an=atan(q.y,q.x);
  float gap=mix(smoothstep(-.75,-.55,sin(an*(1.+mod(f,3.))+a*2.2)),1.,fill);float x=abs(L-R),wd=.022+.012*mod(f,2.);
  float g=(smoothstep(wd,wd*.4,x)+.22*exp(-x*26.))*gap;col+=mix(vec3(1.,.97,.92),vec3(1.,.62,.22),step(2.5,mod(f+1.,4.))*(1.-fill))*g*(1.-cube);al=max(al,g*(1.-cube));}
 float cl=length(cross(d,o));float co=smoothstep(.26,.22,cl)*max(fill,cube);col+=co*vec3(1.2,1.15,1.05);al=max(al,co);
 if(cube>0.){vec3 O=o*M,D=d*M;float b=.66,m=9.;for(int i=0;i<4;i++){float x=mod(float(i),2.)*2.-1.,y=floor(float(i)/2.)*2.-1.;
   m=min(m,seg(O,D,vec3(x*b,y*b,-b),vec3(x*b,y*b,b)));m=min(m,seg(O,D,vec3(x*b,-b,y*b),vec3(x*b,b,y*b)));m=min(m,seg(O,D,vec3(-b,x*b,y*b),vec3(b,x*b,y*b)));
   m=min(m,seg(O,D,vec3(0.,x*b,y*b),vec3(0.,x*b,-y*b)));m=min(m,seg(O,D,vec3(x*b,0.,y*b),vec3(x*b,0.,-y*b)));}
  float g=(smoothstep(.034,.014,m)+.2*exp(-m*22.))*cube;col+=vec3(1.,.8,.5)*g;al=max(al,g);}
 gl_FragColor=vec4(col,min(al,1.));}`;
/* glitch: sliced rows, colour split, heat colours, tint, wavy edges, text characters */
const FX_F = HEAD + `uniform sampler2D A,B,G;uniform vec3 tc;uniform float t,slice,chroma,wire,therm,tint,ascii,wave;
vec2 warp(vec2 u){float k=floor(t*10.),r=floor(u.y*58.),a=step(1.-slice,h(vec2(r,k))),q=a*slice;
 u.x=.5+(u.x-.5)*(1.+q*.7*h(vec2(r+3.,k)));u.x+=q*(h(vec2(r+9.,k))-.5)*.16;
 float b=step(1.-slice*.3,h(vec2(floor(u.x*80.),floor(u.y*20.)+k)));u.y+=b*(h(vec2(floor(u.x*80.),k))-.5)*.05*slice;return u;}
vec4 tex(vec2 u){float w=step(h(vec2(floor(u.y*54.),4.))*.97+.015,wire);return w<.5?texture2D(A,u):texture2D(B,u);}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec3 heat(float x){return clamp(vec3(x*2.6-.35,x*2.2-1.05,x<.4?x*1.9:(x-.4)*-2.6+.76+max(x-.72,0.)*6.),0.,1.6);}
void main(){vec2 u=warp(v);float o=chroma*.005;vec4 c=tex(u),c1=tex(u+vec2(o,0.)),c2=tex(u-vec2(o,0.));
 vec3 col=vec3(c1.r,c.g,c2.b);float al=max(c.a,max(c1.a,c2.a)),y=lum(col);
 col=mix(col,heat(clamp(y*1.1,0.,1.))*al,al*step(1.-therm,h(vec2(floor(u.y*22.),floor(t*5.)))));
 col=mix(col,(tc*(.12+y*1.15)+pow(y,4.)*.45)*al,tint*al*step(h(vec2(floor(u.y*36.),7.))*.95,tint));
 if(wave>.01){float g=0.;for(int i=0;i<3;i++){float f=float(i);vec2 p=v+vec2(sin(v.y*150.+t*9.+f)*.008,sin(v.x*110.+t*7.+f*1.7)*.016+f*.012-.012)*wave;
   g+=abs(tex(p+vec2(0.,.005)).a-tex(p-vec2(0.,.005)).a)+.8*abs(lum(tex(p+vec2(.004,0.)).rgb)-lum(tex(p-vec2(.004,0.)).rgb));}
  g*=step(.4,h(vec2(floor(v.x*16.),floor(t*6.))));col+=tc*g*.75*wave*(1.-al*.35);al=max(al,min(g*wave,1.)*.4);}
 if(ascii>.01){vec2 cs=vec2(.0155,.0235),id=floor(v/cs),fr=fract(v/cs);vec4 s=tex(warp((id+.5)*cs));
  float n=s.a<.1?0.:floor(clamp(pow(lum(s.rgb),.8)*8.2+1.+h(id+floor(t*8.))*1.4,1.,9.));
  if(s.a<.1&&h(id+floor(t*5.))>.975&&length(v-.5)<.22)n=floor(h(id)*5.)+1.;
  float g=texture2D(G,vec2((n+fr.x)/10.,fr.y)).r;float on=step(h(vec2(floor(v.y*42.),2.))*.96+.02,ascii);
  col=mix(col,mix(vec3(1.),s.rgb*1.7+.2,.5)*g,on);al=mix(al,g,on);}
 gl_FragColor=vec4(col,clamp(al,0.,1.));}`;
const BLUR_F = HEAD + `uniform sampler2D A;uniform vec2 d;uniform float cut;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-6;i<=6;i++){float f=float(i),k=exp(-f*f/14.);c+=max(texture2D(A,v+d*f).rgb-cut,0.)*k;w+=k;}gl_FragColor=vec4(c/w,1.);}`;
const OUT_F = HEAD + `uniform sampler2D A,B;uniform vec2 res;uniform vec3 at;uniform float t,glow,bar,alpha,px;void main(){
 vec2 u=(v*res-at.xy)/at.z+.5;vec4 c=vec4(0.);vec3 b=vec3(0.);
 if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.){c=texture2D(A,u);b=texture2D(B,u).rgb*smoothstep(.5,.36,length(u-.5));}
 vec3 col=c.rgb+b*glow*vec3(1.15,.95,.8);float a=c.a,e=abs(v.y*res.y-bar*res.y)/px,w=52.;
 if(e<w+110.){float f=max(e-w,0.),n=smoothstep(w,w-1.5,e);vec3 dk=mix(vec3(1.),c.rgb*mix(.45,1.05,smoothstep(.86,.98,min(c.r,c.b))),c.a);
  col=mix(col+(vec3(1.,.5,.18)*exp(-f*.07)*.4+vec3(.25,.4,1.)*exp(-f*.4)*.8)*(1.-n),dk,n);a=max(a,n);}
 col+=(h(v*700.+fract(t)*9.)-.5)*.06*a;gl_FragColor=vec4(max(col,0.)*alpha,a*alpha);}`;
const prog = f => {
  const p = gl.createProgram();
  [[gl.VERTEX_SHADER, V], [gl.FRAGMENT_SHADER, f]].forEach(([k, s]) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn('Loader:', gl.getShaderInfoLog(o)); gl.attachShader(p, o); });
  gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
  const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); }
  return { p, u };
};
const coinP = prog(COIN_F), ringP = prog(RING_F), fx = prog(FX_F), blur = prog(BLUR_F), out = prog(OUT_F);
if (!coinP || !ringP || !fx || !blur || !out) return null;

const tex0 = src => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
  if (src) { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); } return x; };
const target = n => { const o = { x: tex0(), b: gl.createFramebuffer(), w: n, h: n }; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, o.b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, o.x, 0); return o; };
const coinT = target(SIZE), ringT = target(SIZE), fxT = target(SIZE), b1 = target(160), b2 = target(160);
const canvas = (w, hh, f) => { const c = document.createElement('canvas'); c.width = w; c.height = hh; f(c.getContext('2d')); return c; };
/* what is pressed into the two sides: red is height, green is the orange inlay */
const faces = tex0(canvas(1024, 512, x => {
  x.fillStyle = '#500000'; x.fillRect(0, 0, 1024, 512); x.lineJoin = 'miter'; x.miterLimit = 10;
  [0, 512].forEach(dx => { x.save(); x.translate(dx + 256, 256); x.strokeStyle = '#f00000'; x.lineWidth = 22; x.beginPath(); x.arc(0, 0, 236, 0, 7); x.stroke(); x.fillStyle = '#b00000'; for (let i = 0; i < 48; i++) { x.beginPath(); x.arc(Math.cos(i / 48 * 6.2832) * 208, Math.sin(i / 48 * 6.2832) * 208, 5, 0, 7); x.fill(); } x.restore(); });
  x.save(); x.translate(256, 256); x.scale(.215, .215); x.translate(-990, -937); x.lineWidth = 150; x.strokeStyle = '#ffff00'; x.stroke(new Path2D('M864 802 500 275H1480L485 1600H1495L1116 1103')); x.restore();
  x.fillStyle = '#ff0000'; x.font = '700 230px "Chakra Petch",Arial,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('80', 768, 268);
}));
const glyph = tex0(canvas(320, 52, x => { x.fillStyle = '#fff'; x.font = '600 42px Consolas, Menlo, monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; [...' .-+*=1%80'].forEach((ch, i) => x.fillText(ch, i * 32 + 16, 28)); }));
const tri = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, tri); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
const pass = (p, to, set, ...maps) => {
  gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.b : null); gl.viewport(0, 0, to ? to.w : cv.width, to ? to.h : cv.height); gl.useProgram(p.p);
  maps.forEach(([k, x], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(p.u[k], i); });
  for (const k in set) { const v = set[k], u = p.u[k] || null; v.length === 9 ? gl.uniformMatrix3fv(u, false, v) : v.length === 3 ? gl.uniform3f(u, ...v) : v.length === 2 ? gl.uniform2f(u, ...v) : gl.uniform1f(u, v); }
  gl.drawArrays(gl.TRIANGLES, 0, 3);
};
/* column-major 3x3 */
const mul = (a, b) => { const o = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o.push(a[j] * b[i * 3] + a[3 + j] * b[i * 3 + 1] + a[6 + j] * b[i * 3 + 2]); return o; };
const rot = (x, y, z) => { const c = Math.cos, n = Math.sin; return mul(mul([1, 0, 0, 0, c(x), n(x), 0, -n(x), c(x)], [c(y), 0, -n(y), 0, 1, 0, n(y), 0, c(y)]), [c(z), n(z), 0, -n(z), c(z), 0, 0, 0, 1]); };

const s = { draw: 0, rx: 0, ry: 0, rz: 0, x: 0, y: 0, zoom: 1, square: 0, lit: 1, rings: 0, fill: 0, cube: 0, slice: 0, chroma: .3, wire: 0, therm: 0, tint: 0, green: 0, ascii: 0, wave: 0, glow: .35, bar: -.4, hud: 0, alpha: 1, mx: 0, my: 0 }, m = { x: 0, y: 0 };
const move = e => { s.mx = e.clientX / innerWidth * 2 - 1; s.my = e.clientY / innerHeight * 2 - 1; }; addEventListener('pointermove', move);
let dpr = 1;
function size() { dpr = Math.min(devicePixelRatio || 1, 2, 2400 / innerWidth); [cv, hud].forEach(c => { c.width = innerWidth * dpr; c.height = innerHeight * dpr; }); }
size(); addEventListener('resize', size);

/* tracking labels, pinned to real points on the coin and read out beside it */
const x2 = hud.getContext('2d'), NAMES = ['BRAND', 'WEB', 'MOTION', 'GRAPHICS', 'VIDEO', 'PRINT'], marks = [];
for (let i = 0; i < 12; i++) marks.push([Math.cos(i * .5236), Math.sin(i * .5236), i % 2 ? .08 : -.08]);
for (let i = 0; i < 8; i++) marks.push([Math.cos(i * 2.4) * .55, Math.sin(i * 2.4) * .55, .09]);
const ran = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
const SPOTS = [[-1, -1], [1, -.75], [-1, .8], [1, .95]];
function tracks(M, cx, cy, t) {
  const W = innerWidth, H = innerHeight, r = COIN / 2 * s.zoom; x2.setTransform(dpr, 0, 0, dpr, 0, 0); x2.clearRect(0, 0, W, H); if (s.hud < .02) return;
  const k = Math.floor(t * 1.8), P = marks.map((p, i) => { const z = M[2] * p[0] + M[5] * p[1] + M[8] * p[2], q = 6 / (6 - z); return { i, x: cx + (M[0] * p[0] + M[3] * p[1] + M[6] * p[2]) * q * r + (ran(i, k) - .5) * 10, y: cy - (M[1] * p[0] + M[4] * p[1] + M[7] * p[2]) * q * r + (ran(i, k + 9) - .5) * 10 }; }).filter(p => ran(p.i, k + 3) < .5 * s.hud);
  x2.globalAlpha = Math.min(1, s.hud * 1.2); x2.lineWidth = 1; x2.strokeStyle = '#ffffff80'; x2.beginPath();
  P.forEach((p, j) => { if (j && ran(p.i, k + 5) < .6) { x2.moveTo(P[j - 1].x, P[j - 1].y); x2.lineTo(p.x, p.y); } }); x2.stroke();
  P.forEach(p => { const z = 4 + ran(p.i, k + 7) ** 2 * 14; x2.strokeStyle = '#ffffffb3'; x2.strokeRect(p.x - z / 2, p.y - z / 2, z, z); x2.fillStyle = '#fff'; x2.fillRect(p.x - 1, p.y - 1, 2, 2); });
  SPOTS.forEach(([sx, sy], j) => {
    const p = P.filter(q => (q.x - cx) * sx > 0 && (q.y - cy) * sy > 0)[0]; if (!p || ran(j, k + 31) < .2) return;
    const q = 7, name = NAMES[(p.i + j) % 6] + '-' + (1010 + p.i * 8 + k % 7), pos = 'X' + (p.x / W).toFixed(3) + ' Y' + (p.y / H).toFixed(3); x2.strokeStyle = '#fff'; x2.lineWidth = 1.5; x2.beginPath();
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { x2.moveTo(p.x + a * q, p.y + b * (q - 4)); x2.lineTo(p.x + a * q, p.y + b * q); x2.lineTo(p.x + a * (q - 4), p.y + b * q); }); x2.stroke();
    x2.font = '500 13px "Chakra Petch",monospace'; const w = Math.max(x2.measureText(name).width, 78), lx = sx < 0 ? cx - r - 26 - w : cx + r + 26, ly = cy + sy * (r * .95) - 14;
    x2.lineWidth = 1; x2.strokeStyle = '#ffffff66'; x2.beginPath(); x2.moveTo(p.x + sx * q, p.y); x2.lineTo(sx < 0 ? lx + w + 4 : lx - 4, ly + 14); x2.stroke();
    x2.fillStyle = '#fff'; x2.fillText(name, lx, ly + 11); x2.fillStyle = '#b4b4b4'; x2.font = '400 12px "Chakra Petch",monospace'; x2.fillText(pos, lx, ly + 26);
  });
  x2.globalAlpha = 1;
}
function render(t) {
  const W = innerWidth, H = innerHeight;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (s.alpha <= 0) { x2.clearRect(0, 0, W, H); return; }
  m.x += (s.mx - m.x) * .06; m.y += (s.my - m.y) * .06;
  const M = rot(s.rx + m.y * .25, s.ry + m.x * .35, s.rz), coin = COIN * s.zoom, side = Math.min(coin * VIEW, Math.max(coin * 1.05, Math.max(W, H) * 1.15) , Math.max(COIN * VIEW, Math.max(W, H) * 1.15)), k = side / coin;
  const cx = W / 2 + s.x, cy = H * .46 + s.y, tc = [.1 * (1 - s.green) + .05 * s.green, .85, 1 - .6 * s.green];
  if (s.wire < 1) pass(coinP, coinT, { M, k, square: s.square, t, lit: s.lit }, ['F', faces]);
  if (s.wire > 0) pass(ringP, ringT, { M, k, t, rings: s.rings, fill: s.fill, cube: s.cube });
  pass(fx, fxT, { t, tc, slice: s.slice, chroma: s.chroma, wire: s.wire, therm: s.therm, tint: s.tint, ascii: s.ascii, wave: s.wave }, ['A', coinT.x], ['B', ringT.x], ['G', glyph]);
  pass(blur, b1, { d: [2 / 160, 0], cut: .25 }, ['A', fxT.x]); pass(blur, b2, { d: [0, 2 / 160], cut: 0 }, ['A', b1.x]);
  pass(out, null, { res: [cv.width, cv.height], at: [cx * dpr, cv.height - cy * dpr, side * dpr], px: dpr, t, glow: s.glow, bar: s.bar, alpha: s.alpha }, ['A', fxT.x], ['B', b2.x]);
  tracks(M, cx, cy, t);
}
const end = () => { removeEventListener('pointermove', move); removeEventListener('resize', size); const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); };
return { s, render, end };
};
