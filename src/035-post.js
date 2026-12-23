/* עיבוד תמונה: HDR, הצללת מגע (AO), זוהר, מיפוי גוונים קולנועי */
const postU = { expo: { value: 1 } };
const post_ = (() => {
  const cam2 = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), q = new T.Mesh(new T.PlaneGeometry(2, 2)), sc = new T.Scene(); q.frustumCulled = false; sc.add(q);
  const VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', mk = (f, un) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: 'varying vec2 u;\n' + f, uniforms: un, depthTest: false, depthWrite: false });
  const main = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 }); main.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType);
  const half = o => new T.WebGLRenderTarget(4, 4, { depthBuffer: false, ...o }), ao1 = half(), ao2 = half(), bl = [0, 1, 2, 3, 4].map(() => half({ type: T.HalfFloatType })), up = [0, 1, 2, 3].map(() => half({ type: T.HalfFloatType }));
  const DP = 'uniform sampler2D dT;uniform vec4 pj;uniform vec2 px;float lz(vec2 p){float z=texture2D(dT,p).x*2.-1.;return pj.w/(z+pj.z);}vec3 vp(vec2 p){float z=lz(p);return vec3((p*2.-1.)*pj.xy*z,-z);}\n';
  const pj = { value: new T.Vector4() }, px = { value: new T.Vector2() }, dT = { value: main.depthTexture };
  const mAO = mk(DP + `void main(){if(texture2D(dT,u).x>=.99999){gl_FragColor=vec4(1.);return;}vec3 P=vp(u);vec2 e=px;vec3 a=vp(u+vec2(e.x,0.))-P,b=P-vp(u-vec2(e.x,0.)),c=vp(u+vec2(0.,e.y))-P,d=P-vp(u-vec2(0.,e.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
    float dist=-P.z,R=1.35,sr=min(R/(dist*pj.y*2.),.16),o=0.;float ph=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.2832;for(int i=0;i<14;i++){float k=(float(i)+.5)/14.,an=ph+float(i)*2.4;vec2 s=vec2(cos(an)*pj.y/pj.x,sin(an))*sr*k;vec3 v=vp(u+s)-P;float vv=dot(v,v);o+=max(0.,dot(v,n)-.012-dist*.0012)/(vv+.05)*smoothstep(R*R*1.3,0.,vv);}
    o=max(0.,1.-o*.135);gl_FragColor=vec4(vec3(mix(pow(o,1.35),1.,smoothstep(90.,220.,dist))),1.);}`, { dT, pj, px });
  const aT = { value: null }; const mBl = mk(DP + `uniform sampler2D aT;void main(){float z=lz(u),s=0.,w=0.;for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){vec2 p=u+(vec2(x,y)+.5)*px;float k=max(0.,1.-abs(lz(p)-z)/(z*.03+.05));s+=texture2D(aT,p).r*k;w+=k;}gl_FragColor=vec4(vec3(w>0.?s/w:texture2D(aT,u).r),1.);}`, { dT, pj, px, aT });
  const sT = { value: null }, sP = { value: new T.Vector2() }, first = { value: 1 }, bT = { value: null };
  const mDn = mk(`uniform sampler2D sT;uniform vec2 sP;uniform float first;void main(){vec3 c=vec3(0.);for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec3 s=min(texture2D(sT,u+(vec2(x,y)-.5)*sP*1.6).rgb,vec3(30.));if(first>.5){float l=max(s.r,max(s.g,s.b));s*=smoothstep(.95,2.4,l)/(1.+l*.12);}c+=s;}gl_FragColor=vec4(c*.25,1.);}`, { sT, sP, first });
  const mUp = mk(`uniform sampler2D sT,bT;uniform vec2 sP;void main(){vec3 c=texture2D(sT,u).rgb*4.;for(int i=0;i<4;i++){vec2 d=vec2(i<2?-1.:1.,mod(float(i),2.)<.5?-1.:1.);c+=texture2D(sT,u+d*sP).rgb*2.;c+=texture2D(sT,u+(i<2?vec2(d.y,0.):vec2(0.,d.y))*sP*1.5).rgb;}gl_FragColor=vec4(c/16.*1.05+texture2D(bT,u).rgb,1.);}`, { sT, bT, sP });
  const cU = { sT: { value: main.texture }, aT: { value: ao2.texture }, bT: { value: up[0].texture }, fx: { value: 1 }, uTime, uNight, expo: postU.expo };
  const mC = mk(`uniform sampler2D sT,aT,bT;uniform float fx,uTime,uNight,expo;
    vec3 aces(vec3 v){const mat3 A=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);v=A*v;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081;return clamp(B*(a/b),0.,1.);}
    void main(){vec3 c=texture2D(sT,u).rgb;float l=dot(c,vec3(.2126,.7152,.0722));if(fx>.5){float a=texture2D(aT,u).r;c*=mix(vec3(a),vec3(1.),smoothstep(.7,2.2,l));c+=texture2D(bT,u).rgb*mix(.055,.13,uNight);}
    c*=expo*1.25;c=aces(c);c=pow(c,vec3(1./2.2));float g=dot(c,vec3(.299,.587,.114));c=mix(vec3(g),c,1.04);c=mix(c,c*c*(3.-2.*c),.16);vec2 q=u-.5;c*=1.-dot(q,q)*.42;c+=(fract(sin(dot(u*vec2(913.,717.)+fract(uTime),vec2(12.9898,78.233)))*43758.5453)-.5)*.016;gl_FragColor=vec4(c,1.);}`, cU);
  const run = (m, t) => { q.material = m; renderer.setRenderTarget(t); renderer.render(sc, cam2); };
  return {
    hi: true, w: 0, h: 0, size(w, h) { if (w === this.w && h === this.h) return; this.w = w; this.h = h; main.setSize(w, h); const a = w >> 1, b = h >> 1; ao1.setSize(a, b); ao2.setSize(a, b); px.value.set(1 / a, 1 / b); bl.forEach((t, i) => t.setSize(Math.max(1, w >> i + 1), Math.max(1, h >> i + 1))); up.forEach((t, i) => t.setSize(Math.max(1, w >> i + 1), Math.max(1, h >> i + 1))); },
    render() {
      renderer.info.reset(); renderer.setRenderTarget(main); renderer.render(scene, camera); this.calls = renderer.info.render.calls; this.tris = renderer.info.render.triangles; cU.fx.value = this.hi ? 1 : 0;
      if (this.hi) { const e = camera.projectionMatrix.elements; pj.value.set(1 / e[0], 1 / e[5], e[10], e[14]); /* מרחק = e14/(ndc+e10) */ run(mAO, ao1); aT.value = ao1.texture; run(mBl, ao2); let s = main; bl.forEach((t, i) => { sT.value = s.texture; sP.value.set(1 / s.width, 1 / s.height); first.value = i ? 0 : 1; run(mDn, t); s = t; }); s = bl[4]; for (let i = 3; i >= 0; i--) { sT.value = s.texture; sP.value.set(1 / s.width, 1 / s.height); bT.value = bl[i].texture; run(mUp, up[i]); s = up[i]; } }
      run(mC, null);
    }
  };
})();
