/* 3D hourglass for the loading screen, in plain WebGL.
   load3d(canvas) returns { s, render, end }: motion.js animates the values in s.
   Returns null without WebGL, and the flat drawing shows instead. */
window.load3d = cv => {
const gl = cv.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
if (!gl) return null;
const LIT_V = `attribute vec3 p,n;attribute float l;uniform mat4 M,P;varying vec3 vn,vw;varying float vl,vy;
void main(){vec4 w=M*vec4(p,1.);vw=w.xyz;vn=mat3(M[0].xyz,M[1].xyz,M[2].xyz)*n;vl=l;vy=p.y;gl_Position=P*w;}`;
const LIT_F = `precision highp float;varying vec3 vn,vw;varying float vl,vy;uniform float kind,draw,alpha,t;uniform vec3 eye;
void main(){if(kind<.5&&vl>draw)discard;
 vec3 n=normalize(vn),v=normalize(eye-vw);if(dot(n,v)<0.)n=-n;
 vec3 base=kind<.5?mix(vec3(.80,.74,.42),vec3(1.,.34,.06),smoothstep(-.95,.55,vy)):kind<1.5?vec3(.66,.645,.62):vec3(1.,.416,0.);
 vec3 a=normalize(vec3(-.5,.8,.9)),b=normalize(vec3(.9,-.2,.4));
 vec3 r=reflect(-v,n);
 float d=max(dot(n,a),0.),e=max(dot(n,b),0.);
 vec3 c=base*(.3+.8*d+.34*e);
 float band=smoothstep(.1,.0,abs(r.y-.35+.12*sin(t*.7)))*.55+smoothstep(.22,.0,abs(r.x+.55))*.3;   /* studio light strips */
 c+=(kind<.5?1.:.15)*band*mix(base,vec3(1.),.6);
 c+=pow(max(dot(r,a),0.),38.)*.9*(kind<1.5?1.:.3);
 c+=base*pow(1.-max(dot(n,v),0.),3.)*.7;
 if(kind<.5)c+=vec3(1.,.55,.2)*exp(-(draw-vl)*9.)*1.6*step(draw,7.9);   /* hot end while it is being drawn */
 if(kind>1.5)c=base*(.75+.6*d);
 gl_FragColor=vec4(c*alpha,alpha);}`;
const PT_V = `attribute vec4 q;uniform mat4 M,P;uniform float mode,t,sand,H,rush;varying float va,vk;
void main(){vec3 p;float s;vk=q.w;
 if(mode<.5){ /* dust all around */
  p=vec3(q.x*5.,mod(q.y*3.+t*.12*(.4+q.w)+3.,6.)-3.,q.z*5.+1.+rush*(1.+q.w)*4.);va=.75*(.3+.7*q.w);s=.02+.02*q.w;
  vec4 w=P*vec4(p,1.);gl_Position=w;gl_PointSize=min(s*H/max(w.w,.1),60.);va*=smoothstep(.1,.9,w.w);}
 else if(mode<1.5){ /* falling grains */
  float f=(sand-q.w*1.5)/.55;va=step(0.,f)*step(f,1.);f=clamp(f,0.,1.);
  p=vec3(-.03+q.x*(.02+.1*f),.12-.84*f*f,q.z*(.03+.1*f));s=.03+.015*abs(q.y);
  vec4 w=P*M*vec4(p,1.);gl_Position=w;gl_PointSize=s*H/w.w;}
 else{ vec4 w=P*M*vec4(q.xyz,1.);va=q.w;gl_Position=w;gl_PointSize=1.1*H/w.w;}}`;
const PT_F = `precision highp float;uniform float mode,alpha;varying float va,vk;
void main(){vec2 c=gl_PointCoord*2.-1.;float r=dot(c,c);if(r>1.)discard;
 if(mode<.5){float a=(1.-r)*(1.-r)*va*alpha;gl_FragColor=vec4(mix(vec3(1.,.42,.02),vec3(1.,.85,.7),step(.7,vk))*a,0.);}
 else if(mode<1.5){float z=sqrt(1.-r);float d=.35+.75*max(dot(vec3(c.x,-c.y,z),vec3(-.4,.6,.7)),0.);gl_FragColor=vec4(vec3(.75,.73,.7)*d,1.)*va*alpha;}
 else{float g=exp(-r*7.),k=exp(-r*150.);gl_FragColor=vec4((vec3(1.,.4,.05)*g*.8*(1.-r)+vec3(1.)*k)*va*alpha,0.);}}`;
const prog = (v, f) => {
  const p = gl.createProgram();
  [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([k, s]) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn('Loader:', gl.getShaderInfoLog(o)); gl.attachShader(p, o); });
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
  const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); }
  return { p, u, a: k => gl.getAttribLocation(p, k) };
};
const lit = prog(LIT_V, LIT_F), pts = prog(PT_V, PT_F);
if (!lit || !pts) return null;

/* ---- shapes ---- */
const sub = (a, b) => a.map((v, i) => v - b[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
const buf = [];
const tri = (a, b, c, l) => { const n = norm(cross(sub(b, a), sub(c, a))); [a, b, c].forEach((p, i) => buf.push(...p, ...n, l ? l[i] : 0)); };
const quad = (a, b, c, d, l) => { tri(a, b, c, l && [l[0], l[1], l[2]]); tri(a, c, d, l && [l[0], l[2], l[3]]); };
/* the logo line, bent sharply at the corners and given depth and chamfered edges */
const line = [[864, 802], [500, 275], [1480, 275], [485, 1600], [1495, 1600], [1116, 1103]].map(([x, y]) => [(x - 990) / 700, (937 - y) / 700]);
const h = 61 / 700, D = .19, b = .035, prof = [[h, D - b], [h - b, D], [b - h, D], [-h, D - b], [-h, b - D], [b - h, -D], [h - b, -D], [h, b - D]];
const dirs = line.slice(1).map((p, i) => norm(sub(p, line[i])));
const miter = line.map((p, i) => {
  const A = dirs[i - 1] || dirs[i], B = dirs[i] || dirs[i - 1], n1 = [-A[1], A[0]], n2 = [-B[1], B[0]], m = norm([n1[0] + n2[0], n1[1] + n2[1]]), k = 1 / (m[0] * n1[0] + m[1] * n1[1]);
  return [m[0] * k, m[1] * k];
});
const at = (i, [w, z]) => [line[i][0] + miter[i][0] * w, line[i][1] + miter[i][1] * w, z];
let run = 0; const cum = [0];
dirs.forEach((d, i) => {
  const L = Math.hypot(...sub(line[i + 1], line[i])), len = p => run + (p[0] - line[i][0]) * d[0] + (p[1] - line[i][1]) * d[1];
  prof.forEach((a, j) => { const c = prof[(j + 1) % 8], v = [at(i, a), at(i, c), at(i + 1, c), at(i + 1, a)]; quad(...v, v.map(len)); });
  run += L; cum.push(run);
});
[0, 5].forEach(i => { for (let j = 1; j < 7; j++) tri(at(i, prof[0]), at(i, prof[j]), at(i, prof[j + 1]), [cum[i], cum[i], cum[i]]); });
const TOTAL = run, range = { logo: [0, buf.length / 7] };
const part = (name, f) => { const s = buf.length / 7; f(); range[name] = [s, buf.length / 7 - s]; };
/* sand: pyramids with the tip at 0, so they can grow and shrink */
const pyr = (w, d, y) => { const c = [[-w, y, d], [w, y, d], [w, y, -d], [-w, y, -d]]; for (let i = 0; i < 4; i++) tri([0, 0, 0], c[i], c[(i + 1) % 4]); quad(...c); };
part('pile', () => pyr(.24, .2, -.285)); part('top', () => pyr(.44, .16, .64));
part('ring', () => {
  const N = 96, K = 8, R = 1, r = .007, P = (i, j) => { const a = i / N * 6.2832, c = j / K * 6.2832; return [(R + r * Math.cos(c)) * Math.cos(a), (R + r * Math.cos(c)) * Math.sin(a), r * Math.sin(c)]; };
  for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) quad(P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1));
});
const mesh = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, mesh); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(buf), gl.STATIC_DRAW);
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, sg = () => rnd() * 2 - 1;
const ND = 260, NG = 70, dots = [];
for (let i = 0; i < ND + NG; i++) dots.push(sg(), sg(), sg(), i < ND ? rnd() : (i - ND) / NG);
const dotB = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, dotB); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(dots), gl.STATIC_DRAW);
const tipB = gl.createBuffer();

/* ---- matrices ---- */
const mul = (a, c) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) o[i * 4 + j] += c[i * 4 + k] * a[k * 4 + j]; return o; };
const T = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1], S = (x, y, z) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1];
const RX = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; };
const RY = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; };
const RZ = a => { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; };
const chain = (...m) => m.reduce(mul);

const s = { draw: 0, rx: .5, ry: -1.5, rz: 0, cam: 5.6, top: 0, sand: -1, pile: 0, ringIn: 0, ringOut: 0, rush: 0, spark: 0, alpha: 1, mx: 0, my: 0 };
const m = { x: 0, y: 0 };
const move = e => { s.mx = e.clientX / innerWidth * 2 - 1; s.my = e.clientY / innerHeight * 2 - 1; }; addEventListener('pointermove', move);
function size() { const r = Math.min(devicePixelRatio || 1, 2), k = Math.min(1, 2200 / (innerWidth * r)); cv.width = innerWidth * r * k; cv.height = innerHeight * r * k; }
size(); addEventListener('resize', size);
gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LEQUAL); gl.clearColor(0, 0, 0, 0);
function render(t) {
  const W = cv.width, H = cv.height, asp = W / H, f = 2.25 * Math.min(1, asp * 1.25);
  gl.viewport(0, 0, W, H); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); if (s.alpha <= 0) return;
  m.x += (s.mx - m.x) * .06; m.y += (s.my - m.y) * .06;
  const n = .05, F = 40, persp = [f / asp, 0, 0, 0, 0, f, 0, 0, 0, -.1, -(F + n) / (F - n), -1, 0, 0, -2 * F * n / (F - n), 0], PV = mul(persp, T(0, 0, -s.cam));
  const base = chain(RX(s.rx + m.y * .14), RY(s.ry + m.x * .22 + Math.sin(t * .8) * .05), RZ(s.rz));
  gl.enable(gl.DEPTH_TEST);
  gl.useProgram(lit.p); gl.bindBuffer(gl.ARRAY_BUFFER, mesh);
  for (let i = 0; i < 3; i++) gl.disableVertexAttribArray(i);
  [['p', 3, 0], ['n', 3, 12], ['l', 1, 24]].forEach(([k, c, o]) => { const a = lit.a(k); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, c, gl.FLOAT, false, 28, o); });
  const u = lit.u; gl.uniformMatrix4fv(u.P, false, PV); gl.uniform3f(u.eye, 0, 0, s.cam); gl.uniform1f(u.t, t); gl.uniform1f(u.draw, s.draw >= 1 ? 9 : s.draw * TOTAL);
  const put = (name, kind, M, a = 1) => { gl.uniform1f(u.kind, kind); gl.uniform1f(u.alpha, a * s.alpha); gl.uniformMatrix4fv(u.M, false, new Float32Array(M)); gl.drawArrays(gl.TRIANGLES, ...range[name]); };
  if (s.draw > 0) put('logo', 0, base);
  if (s.top > .01) put('top', 1, chain(base, T(-.035, .13, 0), S(s.top, s.top, s.top)));
  if (s.pile > .01) put('pile', 1, chain(base, T(.026, -.745 + .285 * s.pile, 0), S(s.pile, s.pile, s.pile)));
  if (s.ringIn > .01 && s.ringOut < 1) for (let i = 0; i < 3; i++) {
    const k = Math.max(0, Math.min(1, s.ringIn * 1.5 - i * .25)), z = (1.06 + i * .07) * k * (1 + s.ringOut * (2.2 + i));
    if (k > 0) put('ring', 2, chain(RX(1.15 + i * .5 + t * (.5 + i * .2) * (i % 2 ? -1 : 1)), RY(t * .6 + i * 1.3), S(z, z, z)), k * (1 - s.ringOut));
  }
  /* points */
  gl.useProgram(pts.p); gl.depthMask(false); const v = pts.u, q = pts.a('q');
  for (let i = 0; i < 3; i++) if (i !== q) gl.disableVertexAttribArray(i);
  gl.enableVertexAttribArray(q); gl.uniformMatrix4fv(v.P, false, PV); gl.uniformMatrix4fv(v.M, false, new Float32Array(base));
  gl.uniform1f(v.t, t); gl.uniform1f(v.H, H * f / 2); gl.uniform1f(v.sand, s.sand); gl.uniform1f(v.rush, s.rush); gl.uniform1f(v.alpha, s.alpha);
  gl.bindBuffer(gl.ARRAY_BUFFER, dotB); gl.vertexAttribPointer(q, 4, gl.FLOAT, false, 0, 0);
  if (s.sand > 0) { gl.uniform1f(v.mode, 1); gl.drawArrays(gl.POINTS, ND, NG); }
  gl.uniform1f(v.mode, 0); gl.drawArrays(gl.POINTS, 0, ND);
  if (s.spark > .01) {
    const L = Math.min(s.draw, 1) * TOTAL; let i = 0; while (i < 4 && cum[i + 1] < L) i++;
    const e = L - cum[i]; gl.bindBuffer(gl.ARRAY_BUFFER, tipB);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([line[i][0] + dirs[i][0] * e, line[i][1] + dirs[i][1] * e, D, s.spark]), gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(q, 4, gl.FLOAT, false, 0, 0); gl.disable(gl.DEPTH_TEST); gl.uniform1f(v.mode, 2); gl.drawArrays(gl.POINTS, 0, 1);
  }
}
const end = () => { removeEventListener('pointermove', move); removeEventListener('resize', size); const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); };
return { s, render, end };
};
