/* שמיים, ים, תאורה ומחזור יממה. השמיים עצמם הם מקור האור הרך של כל הסצנה (IBL) */
const NOISE = `float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.07+vec2(3.1,1.7);a*=.5;}return s;}`;
const skyU = { top: { value: new T.Color() }, hor: { value: new T.Color() }, sunC: { value: new T.Color() }, sunD: { value: new T.Vector3(0, 1, 0) }, uNight, uTime };
const SKYF = env => `uniform vec3 top,hor,sunC,sunD;uniform float uNight,uTime;varying vec3 vD;${NOISE}
  void main(){vec3 d=normalize(vD);float y=max(d.y,0.);float s=max(dot(d,sunD),0.);float day=1.-uNight;
  vec3 c=mix(hor,top,1.-exp(-y*3.6));c+=hor*exp(-y*14.)*.18;c+=sunC*(pow(s,5.)*.16+pow(s,28.)*.30)*(1.-uNight*.85);c+=sunC*pow(s,3.)*exp(-y*5.)*.28*smoothstep(.45,.05,sunD.y)*day;
  vec2 q=d.xz/(d.y+.16)*1.25+uTime*.0025;float n=fb(q),n2=fb(q+sunD.xz*.16+.02);float cl=smoothstep(.50,.74,n)*smoothstep(.015,.2,d.y);float dens=smoothstep(.5,.85,n);float li=clamp(.62+(n-n2)*3.4,.0,1.25);
  vec3 cc=mix(mix(hor,top,.35)*.72,sunC*.62+hor*.55,li)*mix(1.,.72,dens)+sunC*pow(s,10.)*.5*(1.-dens);cc=mix(cc,hor*1.25+.004,uNight);c=mix(c,cc,cl*mix(.88,.5,uNight));
  ${env ? `if(d.y<0.){vec3 gr=mix(vec3(.30,.27,.22),vec3(.16,.22,.22),smoothstep(-.1,.3,d.z));c=gr*(hor*.55+sunC*max(sunD.y,.05)*.75*day);}` : `
  c+=sunC*smoothstep(.99955,.9998,s)*28.*day*(1.-cl*.9);float m=max(dot(d,normalize(vec3(-.45,.55,.6))),0.);vec3 mo=vec3(.80,.88,1.);c+=mo*uNight*(smoothstep(.99978,.99984,m)*2.6*(1.-cl*.8)+pow(m,300.)*.10+pow(m,30.)*.02);
  vec2 g=vec2(atan(d.z,d.x)*70.,d.y*95.);vec2 id=floor(g);float st=h21(id);vec2 f=fract(g)-.5-(vec2(h21(id+3.),h21(id+7.))-.5)*.7;c+=uNight*uNight*step(.90,st)*smoothstep(.11,.0,length(f))*(.35+1.6*fract(st*77.))*smoothstep(.02,.35,d.y)*(1.-cl);`}
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`;
const skyMk = env => { const m = new T.Mesh(new T.SphereGeometry(env ? 50 : 2200, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: skyU, vertexShader: 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}', fragmentShader: SKYF(env) })); m.frustumCulled = false; return m; };
const sky = skyMk(false); sky.renderOrder = -10; scene.add(sky);
const envScene = new T.Scene(); envScene.add(skyMk(true)); const pmrem = new T.PMREMGenerator(renderer); let envRT = null, envT = -99;
function updateEnv() { if (Math.abs(S.time - envT) < .22) return; envT = S.time; const o = envRT; envRT = pmrem.fromScene(envScene, .01, .1, 100); scene.environment = envRT.texture; if (o) o.dispose(); }

const waterU = { uTime, uNight, uNoise, dep: { value: null }, sunC: skyU.sunC, sunD: skyU.sunD, hor: skyU.hor, top: skyU.top, lum: { value: 1 }, boat: { value: new T.Vector4(0, 0, 0, 0) }, fogN: { value: 60 }, fogF: { value: 1300 } };
{
  const N = 512, a = new Uint8Array(N * N * 4); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const h = landH((i + .5) / N * 1600 - 800, (j + .5) / N * 1600 - 800); const k = (j * N + i) * 4; a[k] = clamp((SEA - h) / 8, 0, 1) * 255; a[k + 3] = 255; }
  const t = new T.DataTexture(a, N, N); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; waterU.dep.value = t;
  const w = new T.Mesh(new T.PlaneGeometry(4800, 4800, 1, 1).rotateX(-PI / 2), new T.ShaderMaterial({
    uniforms: waterU, transparent: true, vertexShader: 'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `uniform float uTime,uNight,lum,fogN,fogF;uniform sampler2D dep,uNoise;uniform vec3 sunC,sunD,hor,top;uniform vec4 boat;varying vec3 vW;
    float wv(vec2 p){return texture2D(uNoise,p*.0085+uTime*vec2(.0042,.0061)).r*2.6+texture2D(uNoise,p*.026-uTime*vec2(.0091,.0055)).r*1.05+texture2D(uNoise,p*.083+uTime*vec2(-.015,.021)).r*.36+texture2D(uNoise,p*.27+uTime*vec2(.05,.031)).r*.10;}
    void main(){vec2 uv=(vW.xz+800.)/1600.;float d=(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)?8.:texture2D(dep,uv).r*8.;float dist=length(cameraPosition-vW);vec2 p=vW.xz;
    float e=.22+dist*.004,w0=wv(p),wx=wv(p+vec2(e,0)),wz=wv(p+vec2(0,e));float calm=mix(.35,1.,smoothstep(.2,3.5,d));vec3 n=normalize(vec3((w0-wx)*.62*calm,e,(w0-wz)*.62*calm));n=normalize(mix(n,vec3(0.,1.,0.),smoothstep(120.,900.,dist)*.75));
    vec3 v=normalize(cameraPosition-vW);vec3 dcol=vec3(.006,.052,.068),mid=vec3(.018,.165,.165),sh=vec3(.10,.36,.31);vec3 body=mix(sh,mid,smoothstep(.0,1.8,d));body=mix(body,dcol,smoothstep(1.2,6.5,d));body*=lum;body+=vec3(.02,.16,.13)*lum*pow(clamp(w0*.24-.34,0.,1.),2.)*2.;
    float fr=.02+.98*pow(1.-max(dot(n,v),0.),5.);fr=min(fr,.82);vec3 r=reflect(-v,n);r.y=abs(r.y);vec3 rc=mix(hor,top,1.-exp(-r.y*3.6));float rs=max(dot(r,sunD),0.);rc+=sunC*pow(rs,6.)*.22*(1.-uNight);vec3 c=mix(body,rc,fr);
    float sp=pow(rs,mix(900.,220.,smoothstep(0.,200.,dist)));c+=sunC*sp*9.*(1.-uNight);vec3 md=normalize(vec3(-.45,.55,.6));c+=vec3(.55,.68,.85)*pow(max(dot(r,md),0.),240.)*uNight*.9;
    float ns=texture2D(uNoise,p*.05+uTime*.004).r,nf=texture2D(uNoise,p*.36+uTime*vec2(.01,-.02)).r,ng=texture2D(uNoise,p*1.1).r;float sw=sin(d*5.6-uTime*.95+ns*9.)*.5+.5;float fz=smoothstep(1.15,.1,d);float foam=smoothstep(.62,.98,sw)*fz+smoothstep(.13,.015,d)*.9;foam*=smoothstep(.34,.62,nf*.6+ng*.45+foam*.12);foam*=step(.001,d);
    float cap=smoothstep(2.72,3.0,w0)*smoothstep(3.,6.,d)*smoothstep(.45,.7,nf)*.55;foam=max(foam,cap);
    vec2 b=p-boat.xy;float sa=sin(boat.w),ca=cos(boat.w),bz=-(b.x*sa+b.y*ca),bx=abs(b.x*ca-b.y*sa);float ln=smoothstep(40.,3.,bz)*step(-1.5,bz),edge=.7+max(bz,0.)*.2;foam=clamp(foam+boat.z*ln*(smoothstep(edge+.5,edge-.7,bx)*smoothstep(.36,.62,nf*.5+ng*.5)*.9+smoothstep(.8,.0,abs(bx-edge-.3))*smoothstep(.3,.6,ng)*.8),0.,1.);
    vec3 fc=mix(vec3(.86,.88,.86)*(hor*.5+sunC*.55),vec3(.03,.62,.62),uNight);c=mix(c,fc,foam*.88);c+=vec3(.0,.10,.09)*uNight*smoothstep(1.2,.1,d)*.5;
    float a=mix(.38,1.,smoothstep(.0,1.6,d));a=max(max(a,foam),fr);float f=smoothstep(fogN,fogF,dist);c=mix(c,hor,f);gl_FragColor=vec4(c,max(a,f));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); w.position.y = SEA; w.renderOrder = 1; scene.add(w);
}
const hemi = new T.HemisphereLight(0xffffff, 0x8a7a5a, .12); scene.add(hemi);
const sun = new T.DirectionalLight(0xffffff, 3); sun.castShadow = true; scene.add(sun, sun.target);
const SHR = 85, SHM = 4096; Object.assign(sun.shadow.camera, { left: -SHR, right: SHR, top: SHR, bottom: -SHR, near: 1, far: 460 }); sun.shadow.mapSize.set(SHM, SHM); sun.shadow.bias = -.0002; sun.shadow.normalBias = .035; sun.shadow.radius = 1.6;
const head = new T.SpotLight(0xffe3b0, 0, 70, .5, .6, 1.3); scene.add(head, head.target);

/* תחנות צבע לאורך היממה (ערכים ליניאריים, HDR) */
const DAY = [
  { t: 0, top: [.009, .020, .048], hor: [.030, .052, .088], sun: [.50, .64, .95], si: .62, n: 1 },
  { t: 5, top: [.006, .014, .032], hor: [.03, .045, .065], sun: [.50, .64, .95], si: .5, n: 1 },
  { t: 6.1, top: [.09, .17, .32], hor: [.72, .44, .28], sun: [1, .52, .26], si: 1.6, n: .35 },
  { t: 7.6, top: [.10, .25, .54], hor: [.62, .66, .66], sun: [1, .83, .62], si: 4.2, n: 0 },
  { t: 12, top: [.075, .22, .56], hor: [.50, .64, .76], sun: [1, .95, .86], si: 5.6, n: 0 },
  { t: 16.4, top: [.09, .22, .49], hor: [.66, .65, .58], sun: [1, .84, .62], si: 4.8, n: 0 },
  { t: 18.2, top: [.085, .15, .29], hor: [.86, .46, .24], sun: [1, .52, .24], si: 3.0, n: .22 },
  { t: 19.2, top: [.035, .065, .14], hor: [.36, .19, .15], sun: [.9, .48, .32], si: .55, n: .75 },
  { t: 20.5, top: [.009, .020, .048], hor: [.030, .052, .088], sun: [.50, .64, .95], si: .62, n: 1 },
  { t: 24, top: [.009, .020, .048], hor: [.030, .052, .088], sun: [.50, .64, .95], si: .62, n: 1 }
].map(s => { for (const k of ['top', 'hor', 'sun']) s[k] = new T.Color(...s[k]); return s; });
const DAYLEN = 720; // שניות ליממה
function updateSky(fx, fz, dt) {
  const t = S.time; let i = 0; while (DAY[i + 1].t < t) i++; const a = DAY[i], b = DAY[i + 1], k = (t - a.t) / (b.t - a.t);
  skyU.top.value.lerpColors(a.top, b.top, k); skyU.hor.value.lerpColors(a.hor, b.hor, k); skyU.sunC.value.lerpColors(a.sun, b.sun, k);
  uNight.value = lerp(a.n, b.n, k); const N = uNight.value;
  const el = (t - 6) / 13 * PI, day = t > 5.8 && t < 19.2, d = skyU.sunD.value;
  d.set(Math.cos(el) * .8, Math.max(Math.sin(el), -.2) * .9 + .06, .48).normalize();
  const ld = _v.copy(d); if (!day) ld.set(-.45, .75, .6).normalize(); else if (ld.y < .16) { ld.y = .16; ld.normalize(); }
  sun.color.copy(skyU.sunC.value); sun.intensity = lerp(a.si, b.si, k);
  const q = SHR * 2 / SHM * 8; const sx = Math.round(fx / q) * q, sz = Math.round(fz / q) * q; sun.target.position.set(sx, 0, sz); sun.position.set(sx + ld.x * 200, ld.y * 200, sz + ld.z * 200);
  hemi.color.copy(skyU.hor.value); hemi.intensity = .25;
  scene.fog.color.copy(skyU.hor.value); waterU.lum.value = lerp(1, .05, N); poolMat.opacity = N * N * .42; signMat.emissiveIntensity = .02 + N * .55; ringMat.opacity = .75; postU.expo.value = lerp(1.02, 1.75, N); updateEnv();
  beamMat.opacity = N * .3; beam.rotation.y += dt * .6; sky.position.set(camera.position.x, 0, camera.position.z);
  wheel.rotation.z += dt * .12; for (let i = 0; i < 12; i++) { const A = i / 12 * TAU - wheel.rotation.z; _m.makeTranslation(WHEEL.x + Math.sin(A) * WHEEL.r, WHEEL.y + Math.cos(A) * WHEEL.r, WHEEL.z); cabins.setMatrixAt(i, _m); } cabins.instanceMatrix.needsUpdate = true;
}
