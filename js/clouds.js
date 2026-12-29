// Cumulus clouds, ray-marched once at load and then reused as flat pictures.
import * as THREE from 'three';
// Traces the cloud's edge once: along the top, then back along the bottom. Points run 0 to 1.
function outline(renderer, t) {
  const w = t.width, h = t.height, px = new Uint8Array(w * h * 4), up = [], low = []; renderer.readRenderTargetPixels(t, 0, 0, w, h, px);
  for (let x = 4; x < w; x += 12) { let a = -1, b = -1; for (let y = 0; y < h; y++) if (px[(y * w + x) * 4 + 3] > 110) { if (a < 0) a = y; b = y; } if (b - a > 6) { up.push([x / w, b / h + .012]); low.unshift([x / w, a / h - .012]); } }
  return up.length ? [...up, ...low, up[0]] : [];
}
export function bakeClouds(renderer, n = 5) {
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), scene = new THREE.Scene();
  const mat = new THREE.ShaderMaterial({ uniforms: { seed: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 u;uniform float seed;
    float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+1.),f.x),f.y),f.z);}
    float r1(float k){return fract(sin(k*91.7+seed*37.3)*43758.5);}
    float shape(vec3 p){float d=9.;for(int i=0;i<13;i++){float k=float(i),a=r1(k),b=r1(k+40.),x=(a-.5)*2.7,t=1.-abs(x)/1.6;vec3 c=vec3(x,-.42+b*.72*t*t,(r1(k+80.)-.5)*.7);float r=.17+.2*t*r1(k+20.);d=min(d,length((p-c)*vec3(.85,1.,1.))-r);}return d;}
    float den(vec3 p){float d=shape(p);if(d>.22)return 0.;vec3 q=p*3.1+seed*7.;float f=0.,a=.5;for(int i=0;i<5;i++){f+=a*(1.-abs(2.*n(q)-1.));q=q*2.13+1.7;a*=.5;}d-=(f-.45)*.52;d=max(d,-(p.y+.52+(f-.4)*.42));return clamp(-d*9.,0.,1.);}
    void main(){vec3 o=vec3(u.x*2.,u.y,-1.2),L=normalize(vec3(-.55,.75,-.45));float T=1.,c=0.,s=.034;
     for(int i=0;i<70;i++){vec3 p=o+vec3(0,0,float(i)*s);float d=den(p);if(d>.01){float sh=0.;for(int j=1;j<6;j++)sh+=den(p+L*float(j)*.07);float lit=exp(-sh*1.5)*.9+.13*exp(-sh*.32)+.018+.05*smoothstep(-.3,.5,p.y);float a=1.-exp(-d*s*34.);c+=T*a*lit;T*=1.-a;if(T<.02)break;}}
     float A=1.-T;gl_FragColor=vec4(vec3(A>0.?c/A:0.),smoothstep(.03,.6,A));}` });
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat)); const out = [];
  for (let i = 0; i < n; i++) { const t = new THREE.WebGLRenderTarget(1024, 512, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); mat.uniforms.seed.value = i * 1.37 + .6; renderer.setRenderTarget(t); renderer.render(scene, cam); t.texture.userData.edge = outline(renderer, t); out.push(t.texture); }
  renderer.setRenderTarget(null); return out;
}
