/* world.js: a Delhi NCR street, an e-rickshaw that Himanshu drives, and nine swap stations.
   Distances are in metres. Things are placed along the road by (s, lat): s is how far down the road, lat is how far right of its centre. */
window.buildWorld=function(api){
 const T=THREE,{canvas,still,rooms,progress,hud,charge,swapped,bubble}=api;
 const GAP=78,N=9,LAST=N-1;
 const r=new T.WebGLRenderer({canvas,antialias:true});
 const small=Math.min(innerWidth,innerHeight)<600;
 let ratio=Math.min(devicePixelRatio||1,small?1.5:1.75);r.setPixelRatio(ratio);r.outputEncoding=T.sRGBEncoding;r.autoClear=false;
 r.shadowMap.enabled=!small;r.shadowMap.type=T.PCFSoftShadowMap;
 const s=new T.Scene();s.fog=new T.Fog(new T.Color(0xcfe6f4).convertSRGBToLinear(),90,430);
 const cam=new T.PerspectiveCamera(52,1,.1,1400);
 const C=h=>new T.Color(h).convertSRGBToLinear();
 let seed=17;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)%a.length];
 const ROYAL=0x00109e,GREEN=0x00ce7e,MINT=0x8ff0bb,LAV=0x8b96ff,CORAL=0xff8066,WHITE=0xffffff,DARK=0x20242c,STEEL=0xb9c2c8;

 /* ---------- light ---------- */
 const glowDir=new T.Vector3(.5,.36,-.79).normalize(),lightDir=new T.Vector3(.42,.78,-.2).normalize();
 s.add(new T.HemisphereLight(C(0xe3f1ff),C(0xb7a98a),.72));
 const sun=new T.DirectionalLight(C(0xfff0d2),.95);s.add(sun,sun.target);
 const fill=new T.DirectionalLight(C(0xdfeaff),.34);fill.position.set(10,26,60);s.add(fill);
 if(r.shadowMap.enabled){sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const c=sun.shadow.camera;c.left=-34;c.right=34;c.top=34;c.bottom=-34;c.near=1;c.far=150;sun.shadow.bias=-.0006;sun.shadow.normalBias=.04}

 /* ---------- the road ---------- */
 const rx=q=>13*Math.sin(q/96)+4*Math.sin(q/43+1)-3.4;
 const frameAt=q=>{const dx=(rx(q+.5)-rx(q-.5)),l=Math.hypot(dx,1);return {x:rx(q),z:-q,tx:dx/l,tz:-1/l}};
 /* right of travel = (-tz,0,tx) */
 const at=(q,lat,y=0,out=new T.Vector3())=>{const a=frameAt(q);return out.set(a.x-a.tz*lat,y,a.z+a.tx*lat)};
 const heading=q=>{const a=frameAt(q);return Math.atan2(a.tx,a.tz)};
 const faceRight=q=>{const a=frameAt(q);return Math.atan2(-a.tz,a.tx)},faceLeft=q=>faceRight(q)+Math.PI;

 /* ---------- helpers: canvas textures, and batches that merge many small shapes into a few big ones ---------- */
 const labels=[];
 const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;t.redraw=()=>{const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);draw(x,w,h);t.needsUpdate=true};t.redraw();return t};
 const label=(w,h,draw)=>{const t=tex(w,h,draw);labels.push(t);return t};
 const HEAD='"Albert Sans","Nunito Sans",system-ui,sans-serif',BODY='"Nunito Sans",system-ui,sans-serif',HINDI='"Baloo 2","Noto Sans Devanagari","Kohinoor Devanagari","Nirmala UI",sans-serif';
 const fit=(x,t,font,size,maxW)=>{do{x.font=font.replace('$',size)}while(x.measureText(t).width>maxW&&(size-=2)>10);return size};
 const wrap=(x,t,maxW)=>{const out=[];let l='';for(const w of t.split(' ')){const n=l?l+' '+w:w;if(x.measureText(n).width>maxW&&l){out.push(l);l=w}else l=n}out.push(l);return out};
 const rr=(x,a,b,w,h,q)=>{x.beginPath();x.moveTo(a+q,b);x.arcTo(a+w,b,a+w,b+h,q);x.arcTo(a+w,b+h,a,b+h,q);x.arcTo(a,b+h,a,b,q);x.arcTo(a,b,a+w,b,q);x.closePath()};
 const bolt=(x,cx,cy,h,col)=>{x.fillStyle=col;x.beginPath();const k=h/14;[[1,-7],[-4.5,1],[-.9,1],[-1.5,7],[4.5,-1.2],[.7,-1.2]].forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](cx+a*k,cy+b*k));x.closePath();x.fill()};

 const unit={box:new T.BoxGeometry(1,1,1),ball:new T.SphereGeometry(1,14,10),ballS:new T.SphereGeometry(1,8,6)},cyls={};
 const m4=new T.Matrix4(),q4=new T.Quaternion(),e3=new T.Euler(),v3=new T.Vector3(),sc3=new T.Vector3(),n3=new T.Matrix3();
 class Batch{
  constructor(){this.p=[];this.n=[];this.c=[];this.i=[];this.base=new T.Matrix4()}
  on(x,y,z,ry=0){this.base.makeRotationY(ry).setPosition(x,y,z);return this}
  add(geo,col,x,y,z,sx,sy,sz,ry=0,ax=0,az=0){
   m4.compose(v3.set(x,y,z),q4.setFromEuler(e3.set(ax,ry,az,'YXZ')),sc3.set(sx,sy,sz)).premultiply(this.base);n3.getNormalMatrix(m4);
   const P=geo.attributes.position,Q=geo.attributes.normal,o=this.p.length/3,k=C(col);
   for(let j=0;j<P.count;j++){v3.fromBufferAttribute(P,j).applyMatrix4(m4);this.p.push(v3.x,v3.y,v3.z);v3.fromBufferAttribute(Q,j).applyMatrix3(n3).normalize();this.n.push(v3.x,v3.y,v3.z);this.c.push(k.r,k.g,k.b)}
   if(geo.index)for(let j=0;j<geo.index.count;j++)this.i.push(geo.index.getX(j)+o);else for(let j=0;j<P.count;j++)this.i.push(j+o);return this}
  box(w,h,d,col,x,y,z,ry,ax,az){return this.add(unit.box,col,x,y,z,w,h,d,ry,ax,az)}
  ball(q,col,x,y,z,sx=1,sy=1,sz=1){return this.add(q<.35?unit.ballS:unit.ball,col,x,y,z,q*sx,q*sy,q*sz)}
  cyl(a,b,h,col,x,y,z,ry,ax,az,seg=12){const k=(a/b).toFixed(3)+seg;const g=cyls[k]||(cyls[k]=new T.CylinderGeometry(a/b,1,1,seg));return this.add(g,col,x,y,z,b,h,b,ry,ax,az)}
  geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setIndex(this.i);return g}
  mesh(mat,shadow=true){const m=new T.Mesh(this.geo(),mat||flat);m.castShadow=shadow;m.receiveShadow=true;return m}
 }
 const flat=new T.MeshLambertMaterial({vertexColors:true});
 const gloss=new T.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.08});
 const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.75});
 const bright=(map,o={})=>new T.MeshBasicMaterial(Object.assign({map},o));
 const plane=(g,w,h,mat,x,y,z,ry=0,ax=0)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.set(ax,ry,0,'YXZ');g.add(m);return m};

 /* static scenery is merged per stretch of road, so stretches out of view are skipped */
 const chunks=new Map();
 const B=q=>{const k=Math.floor((q+GAP/2)/GAP);if(!chunks.has(k))chunks.set(k,new Batch());return chunks.get(k)};
 const L=(q,lat,ry,y=0)=>{const p=at(q,lat,y);return B(q).on(p.x,p.y,p.z,ry)};

 /* ---------- sky, clouds, kites ---------- */
 const sky=new T.Mesh(new T.SphereGeometry(1100,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,
  uniforms:{top:{value:new T.Color(0x2f7fd0)},mid:{value:new T.Color(0x86c3ef)},bot:{value:new T.Color(0xeaf3f5)},sd:{value:glowDir}},
  vertexShader:'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 top,mid,bot,sd;varying vec3 vP;void main(){float h=vP.y;vec3 c=mix(mid,top,smoothstep(0.,.6,h));c=mix(bot,c,smoothstep(-.02,.24,h));float q=max(dot(normalize(vP),sd),0.);c+=vec3(1.,.95,.8)*(pow(q,900.)*3.+pow(q,60.)*.4+pow(q,8.)*.14);gl_FragColor=vec4(c,1.);}'}));
 s.add(sky);
 const cloudT=[0,1,2].map(()=>tex(256,128,(x,w,h)=>{x.clearRect(0,0,w,h);for(let i=0;i<26;i++){const cx=40+rnd()*176,cy=50+rnd()*40-(Math.abs(cx-128)/128)*18,q=16+rnd()*30,g=x.createRadialGradient(cx,cy,0,cx,cy,q);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.55,'rgba(250,252,255,.6)');g.addColorStop(1,'rgba(240,246,252,0)');x.fillStyle=g;x.beginPath();x.arc(cx,cy,q,0,7);x.fill()}}));
 const clouds=[];for(let i=0;i<44;i++){const c=new T.Sprite(new T.SpriteMaterial({map:cloudT[i%3],transparent:true,depthWrite:false,fog:false,opacity:.9})),k=80+rnd()*130;c.scale.set(k,k*.42,1);c.position.set((rnd()-.5)*900,85+rnd()*110,260-rnd()*1250);s.add(c);clouds.push(c)}
 const glowT=tex(256,256,(x,w,h)=>{const g=x.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'rgba(255,252,235,1)');g.addColorStop(.12,'rgba(255,240,200,.85)');g.addColorStop(.4,'rgba(255,225,170,.2)');g.addColorStop(1,'rgba(255,220,160,0)');x.clearRect(0,0,w,h);x.fillStyle=g;x.fillRect(0,0,w,h)});
 const sunSp=new T.Sprite(new T.SpriteMaterial({map:glowT,blending:T.AdditiveBlending,depthWrite:false,fog:false,transparent:true}));sunSp.scale.set(240,240,1);s.add(sunSp);
 const ringT=tex(128,128,(x,w,h)=>{x.clearRect(0,0,w,h);const g=x.createRadialGradient(64,64,30,64,64,62);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.7,'rgba(255,240,210,.35)');g.addColorStop(1,'rgba(255,240,210,0)');x.fillStyle=g;x.fillRect(0,0,w,h)});
 const os=new T.Scene(),ocam=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const flares=[[0,.5,glowT,.4],[.35,.09,ringT,.3],[.62,.05,glowT,.2],[.9,.14,ringT,.2],[1.25,.07,glowT,.16]].map(([k,z,t,o])=>{const f=new T.Sprite(new T.SpriteMaterial({map:t,blending:T.AdditiveBlending,depthTest:false,depthWrite:false,transparent:true,color:k?0xffe6c0:0xffffff}));f.userData={k,z,o};os.add(f);return f});
 const kites=[];for(let i=0;i<9;i++){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,1,0,.8,0,0,0,-1,0,-.8,0,0],3));g.setIndex([0,1,3,1,2,3]);const k=new T.Mesh(g,new T.MeshBasicMaterial({color:C(pick([CORAL,GREEN,0xffc94d,0xe0457b,WHITE])),side:T.DoubleSide}));const q=20+i*72;at(q,(rnd()-.5)*46,22+rnd()*13,k.position);k.userData={x:k.position.x,y:k.position.y,a:rnd()*9};k.scale.setScalar(1.1);s.add(k);kites.push(k)}

 /* ---------- ground and road surface ---------- */
 const END=LAST*GAP+60,START=-150;
 const ground=new T.Mesh(new T.PlaneGeometry(1600,1900),new T.MeshLambertMaterial({color:C(0xcdbf9f)}));ground.rotation.x=-Math.PI/2;ground.position.set(0,-.06,-330);ground.receiveShadow=true;s.add(ground);
 const strip=(l0,l1,y,map,rep,from=START,to=END+260)=>{const p=[],uv=[],ix=[],a=new T.Vector3();let k=0;for(let q=from;q<=to;q+=3){at(q,l0,y,a);p.push(a.x,a.y,a.z);at(q,l1,y,a);p.push(a.x,a.y,a.z);uv.push(0,q/rep,1,q/rep);if(k)ix.push(k-2,k-1,k,k-1,k+1,k);k+=2}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();map.wrapS=map.wrapT=T.RepeatWrapping;const m=new T.Mesh(g,new T.MeshLambertMaterial({map}));m.receiveShadow=true;s.add(m);return m};
 const asphalt=tex(1024,512,(x,w,h)=>{x.fillStyle='#565a63';x.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const v=70+rnd()*50|0;x.fillStyle=`rgba(${v},${v+2},${v+8},.35)`;x.fillRect(rnd()*w,rnd()*h,2,2)}
  x.fillStyle='rgba(40,42,48,.16)';[.17,.31,.67,.81].forEach(k=>x.fillRect(w*k-16,0,32,h));x.fillStyle='rgba(38,40,46,.5)';x.fillRect(w*.36,h*.2,60,90);
  x.fillStyle='#f4f4ee';x.fillRect(12,0,9,h);x.fillRect(w-21,0,9,h);[.245,.755].forEach(k=>x.fillRect(w*k-5,h*.1,10,h*.45));x.fillStyle='#f2c230';x.fillRect(w*.452,0,8,h);x.fillRect(w*.54,0,8,h)});
 strip(-7.6,7.6,0,asphalt,9);
 const paver=tex(256,256,(x,w,h)=>{x.fillStyle='#b98f78';x.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=0;i<4;i++){x.fillStyle=`hsl(${14+((i*5+j*3)%7)},${24+((i+j)%3)*4}%,${62+((i*3+j*5)%6)}%)`;x.fillRect(i*64+(j%2?32:0)+2,j*32+2,60,28);if(j%2)x.fillRect(i*64-30,j*32+2,60,28)}});
 strip(-13.6,-7.6,.16,paver,3);strip(7.6,11,.16,paver,3);
 const lawnT=tex(128,128,(x,w,h)=>{x.fillStyle='#8fb35f';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){x.fillStyle=pick(['#7ea552','#9cbf6a','#86ab58']);x.fillRect(rnd()*w,rnd()*h,3,3)}});
 strip(11,17.5,.14,lawnT,5);
 /* black and yellow kerbs, and the planted median */
 for(let q=START;q<END+200;q+=3){const c=Math.round(q/3)%2?0xf2c230:0x26282d,h=heading(q+1.5);L(q+1.5,-7.6,h).box(.24,.24,3,c,0,.1,0);L(q+1.5,7.6,h).box(.24,.24,3,c,0,.1,0);L(q+1.5,-.42,h).box(.2,.3,3,c,0,.13,0);L(q+1.5,.42,h).box(.2,.3,3,c,0,.13,0);L(q+1.5,0,h).box(.7,.22,3.05,0x7a6248,0,.12,0);
  if(Math.round(q/3)%3===0)L(q,0,h).ball(.42,pick([0x4f8f3f,0x5e9a45]),0,.5,0,1,.8,1.5);if(Math.round(q/3)%9===1)L(q,0,h).ball(.3,0xe0457b,0,.6,.3,1,.7,1)}

 /* ---------- street furniture ---------- */
 const leaf=[0x3f7f35,0x4f8f3f,0x5e9a45,0x76ab4e];
 const tree=(q,lat,k=1)=>{const b=L(q,lat,rnd()*6);b.cyl(.13*k,.24*k,2.9*k,0x6b4a32,0,1.45*k,0,0,0,.04,8);[[0,3.9,0,1.55],[1,3.3,.4,1.15],[-.9,3.4,-.4,1.2],[.2,3.3,-1,1.05],[-.2,4.8,.2,1.05]].forEach(([x,y,z,w],i)=>b.ball(w*k,leaf[i%4],x*k,y*k,z*k,1,.86,1))};
 const person=(b,x,z,top,low,ry=0,skin=0xb98262,saree)=>{const keep=b.base.clone();b.base.multiply(new T.Matrix4().makeRotationY(ry).setPosition(x,0,z));
  if(saree)b.cyl(.15,.25,.95,low,0,.5,0);else{b.cyl(.085,.075,.9,low,-.1,.46,0).cyl(.085,.075,.9,low,.1,.46,0)}
  b.cyl(.2,.16,.6,top,0,1.2,0).ball(.2,top,0,1.46,0,1.1,.5,.8).cyl(.055,.045,.58,top,-.25,1.2,.03,0,-.15).cyl(.055,.045,.58,top,.25,1.2,.03,0,-.25).cyl(.05,.05,.12,skin,0,1.56,0).ball(.12,skin,0,1.7,0,.92,1.1,1).ball(.128,0x1d140f,0,1.735,-.02,.97,.82,1.02);if(saree)b.ball(.12,0x1d140f,0,1.68,-.12);b.base.copy(keep)};
 const pole=(q,lat)=>{const sgn=lat<0?1:-1,b=L(q,lat,lat<0?faceRight(q):faceLeft(q));b.cyl(.07,.1,7.4,0x8d949b,0,3.7,0).box(.07,.07,1.9,0x8d949b,0,7.3,.9).box(.24,.1,.6,0xe9edf0,0,7.24,1.9).box(1.1,.08,.08,0x6f767d,0,6.5,0)};
 const wires=[];for(const lat of [-12.9]){let a=null;for(let q=-34;q<END+20;q+=26){if(![1,2,3,4,5,6].some(i=>q>i*GAP+5.5&&q<i*GAP+20))pole(q,lat);const p=at(q,lat,6.55);if(a)for(const o of [-.45,0,.45,.2])for(let i=0;i<8;i++){const u=i/8,w=(i+1)/8,y=k=>6.55-(1.1+o)*4*k*(1-k)*.55;wires.push(a.x+(p.x-a.x)*u+o,y(u),a.z+(p.z-a.z)*u,a.x+(p.x-a.x)*w+o,y(w),a.z+(p.z-a.z)*w)}a=p}}
 {const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(wires,3));s.add(new T.LineSegments(g,new T.LineBasicMaterial({color:0x2a2d33})))}
 const scooter=(b,x,z,ry,col)=>{const keep=b.base.clone();b.base.multiply(new T.Matrix4().makeRotationY(ry).setPosition(x,0,z));b.cyl(.23,.23,.09,0x1b1d22,0,.23,.6,0,0,Math.PI/2,14).cyl(.23,.23,.09,0x1b1d22,0,.23,-.55,0,0,Math.PI/2,14).box(.3,.1,.7,col,0,.36,.1).box(.32,.36,.7,col,0,.58,-.42).box(.28,.1,.72,0x1d1f25,0,.8,-.38).box(.36,.6,.1,col,0,.66,.46,0,-.2).cyl(.03,.03,.6,STEEL,0,1.06,.36,0,0,Math.PI/2).ball(.1,0xfdf6dc,0,.94,.5);b.base.copy(keep)};
 const cow=(b,x,z,ry)=>{const keep=b.base.clone(),w=0xefe6d6;b.base.multiply(new T.Matrix4().makeRotationY(ry).setPosition(x,0,z));b.ball(.5,w,0,1,0,.78,.82,1.5).ball(.36,w,0,1.18,.62,.7,.8,.9).ball(.24,w,0,1.32,1.08,.72,.85,1.35).ball(.13,0xcfa98d,0,1.22,1.38);for(const k of [-1,1]){b.cyl(.07,.055,.72,w,k*.22,.36,.5).cyl(.07,.055,.72,w,k*.22,.36,-.5).cyl(.018,.04,.26,0x57483a,k*.13,1.56,1,0,0,-k*.35).ball(.1,w,k*.24,1.38,.95,1.4,.5,.7)}b.ball(.22,0x9a7a5d,.2,1.08,-.2,.7,1,1.4).cyl(.02,.02,.7,w,0,.85,-.78,0,.2);b.base.copy(keep)};
 const cart=(b,x,z)=>{const keep=b.base.clone();b.base.multiply(new T.Matrix4().setPosition(x,0,z));b.box(2,.08,1.05,0x8a5a36,0,.86,0).box(2,.14,.06,0x2d7a4f,0,.8,.52).box(2,.14,.06,0x2d7a4f,0,.8,-.52);for(const k of [-1,1])b.cyl(.34,.34,.06,0x2a2c31,k*.6,.36,.56,0,Math.PI/2,0,16).cyl(.34,.34,.06,0x2a2c31,k*.6,.36,-.56,0,Math.PI/2,0,16).cyl(.03,.03,1.5,0x6b4a32,k*.95,1.6,.45).cyl(.03,.03,1.5,0x6b4a32,k*.95,1.6,-.45);
  b.box(2.3,.06,1.35,0xe0457b,0,2.36,0);const f=[0xf39a1d,0xe2412e,0x9ccb3b,0xf2c230];for(let i=0;i<9;i++)for(let j=0;j<4;j++)b.ball(.1,f[Math.floor(i/2.3)],-.86+i*.215,.98+(j%2)*.05,-.36+j*.24);b.base.copy(keep)};

 /* ---------- buildings: painted fronts on simple blocks, with shops at street level ---------- */
 const facade=(wall,trim,k)=>tex(512,512,(x,w,h)=>{x.fillStyle=wall;x.fillRect(0,0,w,h);for(let i=0;i<40;i++){x.fillStyle=`rgba(90,70,50,${rnd()*.06})`;x.fillRect(rnd()*w,rnd()*h,20+rnd()*60,40+rnd()*120)}
  for(let f=0;f<3;f++){const y=f*170.6;x.fillStyle=trim;x.fillRect(0,y,w,12);x.fillStyle='rgba(0,0,0,.12)';x.fillRect(0,y+12,w,5);
   for(let i=0;i<3;i++){const a=i*170.6,bal=(i+f+k)%2===0;
    if(bal){x.fillStyle='rgba(30,36,48,.72)';x.fillRect(a+28,y+34,114,122);x.fillStyle='#6d5037';x.fillRect(a+46,y+46,36,110);x.fillStyle='rgba(160,200,220,.5)';x.fillRect(a+92,y+56,38,60);
     if((i*3+f*5+k)%3){['#e0457b','#f2c230','#f5f5f0','#3b7dd8','#00a868'].forEach((c,j)=>{x.fillStyle=c;x.fillRect(a+32+j*22,y+78,17,26+((j*7+f)%3)*9)})}
     x.strokeStyle=trim;x.lineWidth=5;x.strokeRect(a+20,y+112,130,44);x.lineWidth=3;for(let j=0;j<9;j++){x.beginPath();x.moveTo(a+28+j*14,y+112);x.lineTo(a+28+j*14,y+156);x.stroke()}}
    else{x.fillStyle=trim;x.fillRect(a+42,y+42,88,88);x.fillStyle='#4e7288';x.fillRect(a+49,y+49,74,74);x.fillStyle='rgba(210,235,245,.55)';x.beginPath();x.moveTo(a+49,y+49);x.lineTo(a+100,y+49);x.lineTo(a+49,y+104);x.fill();x.strokeStyle='#e9e5dc';x.lineWidth=3;for(let j=1;j<5;j++){x.beginPath();x.moveTo(a+49+j*15,y+49);x.lineTo(a+49+j*15,y+123);x.stroke()}x.fillStyle=trim;x.fillRect(a+36,y+32,100,9);
     if((i+f*2+k)%4===1){x.fillStyle='#eceff0';x.fillRect(a+60,y+132,54,28);x.fillStyle='#9aa3a8';x.beginPath();x.arc(a+78,y+146,10,0,7);x.fill()}}}}});
 const fronts=[['#f3dcb4','#c98a4b'],['#f0b99a','#b9593c'],['#cfe0ea','#5d87a8'],['#f5cf6e','#b57a22'],['#cfe7c9','#5f9468'],['#f6efe3','#8d7d6b']].map(([a,b],i)=>facade(a,b,i));
 const glassT=tex(512,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#bfe0f4');g.addColorStop(.5,'#7fb4d6');g.addColorStop(1,'#4f83a6');x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<9;i++){const a=rnd()*w,b=rnd()*h*.6,q=40+rnd()*80,c=x.createRadialGradient(a,b,0,a,b,q);c.addColorStop(0,'rgba(255,255,255,.5)');c.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=c;x.fillRect(a-q,b-q,q*2,q*2)}x.fillStyle='rgba(232,240,245,.9)';for(let i=0;i<w;i+=32)x.fillRect(i,0,2,h);for(let i=0;i<h;i+=43)x.fillRect(0,i,w,5)});
 const roofM=new T.MeshLambertMaterial({color:C(0xd9d2c4)});
 const blocks=fronts.concat([glassT]).map(()=>[]);
 const SIGNS=['Sharma Tea Stall','शर्मा टी स्टॉल','Gupta Electricals','मोबाइल रिपेयर','Punjabi Dhaba','किराना स्टोर','Royal Tailors','जूस कॉर्नर','Chole Bhature','मिठाई भंडार','Book Depot','साइकिल मरम्मत','Delhi Sweets','चाय नाश्ता','Verma Hardware','फल सब्ज़ी'];
 const SC=[['#e2412e','#fff'],['#f2c230','#7a1d12'],['#1d5fbf','#fff'],['#00935a','#fff'],['#fff','#c2261b'],['#7b2d8b','#ffe27a'],['#0e2a5c','#f2c230'],['#f27a1a','#fff']];
 const signT=label(1024,1024,(x,w,h)=>{SIGNS.forEach((t,i)=>{const a=(i%2)*512,b=Math.floor(i/2)*128,[bg,fg]=SC[(i*3+(i>>2))%8];x.fillStyle=bg;x.fillRect(a,b,512,128);x.strokeStyle=fg;x.lineWidth=5;x.strokeRect(a+9,b+9,494,110);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';fit(x,t,`800 $px ${HINDI}`,72,440);x.fillText(t,a+256,b+70)})});
 const sg={p:[],u:[],i:[]};
 const shopSign=(q,lat,ry,x,y,z,w,h,k)=>{const p=at(q,lat),m=new T.Matrix4().makeRotationY(ry).setPosition(p.x,0,p.z),o=sg.p.length/3,u=(k%2)*.5,v=1-Math.floor(k/2)/8;[[-1,1],[1,1],[1,-1],[-1,-1]].forEach(([a,b],i)=>{v3.set(x+a*w/2,y+b*h/2,z).applyMatrix4(m);sg.p.push(v3.x,v3.y,v3.z);sg.u.push(u+(a>0?.5:0),v-(b>0?0:.125))});sg.i.push(o,o+3,o+1,o+1,o+3,o+2)};
 const stops=[...Array(N)].map((_,i)=>i*GAP);
 const clearOf=(q,a,b)=>stops.every(c=>q<c-a||q>c+b);
 let sk=0;
 const row=(side,lat,from,to)=>{let q=from;while(q<to){const w=8+rnd()*4,mid=q+w/2;if(side<0&&!clearOf(mid,13,23)){q+=3;continue}
   const h=9.5+Math.floor(rnd()*3)*3.1,d=9,ry=side<0?faceRight(mid):faceLeft(mid),k=Math.floor(rnd()*6),p=at(mid,lat+side*(d/2),0);
   blocks[k].push({x:p.x,y:3.3+h/2-.2,z:p.z,ry,w:w-.25,h,d});
   const b=L(mid,lat,ry);b.box(w-.25,3.3,d-.3,pick([0xe8dcc6,0xdcc8ae,0xcdd6d8]),0,1.65,-d/2).box(w,.16,1.2,0xd8cfbf,0,3.3,.45).box(w-.2,.5,.2,0xc9bda8,0,3.1+h+.2,-.1).box(.2,.5,d,0xc9bda8,-w/2+.2,3.1+h+.2,-d/2).box(.2,.5,d,0xc9bda8,w/2-.2,3.1+h+.2,-d/2);
   const n=w>10?3:2,sw=(w-.8)/n;for(let i=0;i<n;i++){const x=-w/2+.4+sw*(i+.5),open=rnd()>.35;if(open){b.box(sw-.35,2.25,.1,0x2b2a2c,x,1.2,-.02);for(let j=0;j<3;j++)b.box(sw-.6,.07,.3,0x8a6a4a,x,.62+j*.55,.08);for(let j=0;j<12;j++)b.box(.17,.22+rnd()*.14,.17,pick([0xe2412e,0xf2c230,0x2f7fd0,0x00a868,0xf5f0e4,0xe0457b,0xf27a1a]),x-(sw-.9)/2+(j%4)*(sw-.9)/3,.79+Math.floor(j/4)*.55,.1)}
     else{b.box(sw-.35,2.25,.1,0x8fa0ab,x,1.2,-.02);for(let j=0;j<8;j++)b.box(sw-.4,.04,.05,0x74858f,x,.3+j*.27,.05)}
     shopSign(mid,lat,ry,x,2.78,.12,sw-.2,.62,sk++%16);if(open){const a=pick([CORAL,0x2f7fd0,0xf2c230,0x00a868]);for(let j=0;j<6;j++)b.box((sw-.2)/6,.04,1.35,j%2?0xfaf7ef:a,x-(sw-.2)/2+(j+.5)*(sw-.2)/6,2.36,.66,0,.28)}}
   if(rnd()>.3){const x=(rnd()-.5)*w*.5;b.cyl(.62,.62,1.25,0x1f2126,x,3.1+h+1.25,-3,0,0,0,14).cyl(.2,.62,.22,0x1f2126,x,3.1+h+1.98,-3,0,0,0,14).box(1.3,.6,1.3,0xb5aa97,x,3.1+h+.4,-3)}
   if(rnd()>.55)b.cyl(.035,.035,2.2,0x777d84,w*.3,3.1+h+1.2,-1.5).cyl(.45,.1,.18,0xdfe3e6,w*.3,3.1+h+1.6,-1.35,0,1);
   q+=w}};
 row(-1,-13.6,-34,END-16);row(1,21.5,-34,END+24);
 /* a second, taller row behind, so gaps never show empty ground */
 for(let q=-40;q<END+40;q+=13){for(const sd of [-1,1]){const w=12,h=13+rnd()*12,lat=sd<0?-31:38,p=at(q,lat+(rnd()-.5)*4),k=q>GAP*4.2&&rnd()>.45?6:Math.floor(rnd()*6);if(sd<0&&q>LAST*GAP+4&&q<LAST*GAP+44)continue;blocks[k].push({x:p.x,y:h/2,z:p.z,ry:heading(q),w,h,d:11})}}
 /* the glass towers of the NCR skyline, beyond the last stop */
 for(let i=0;i<70;i++){const q=END+110+rnd()*260,lat=(rnd()-.5)*380,h=26+rnd()*rnd()*95;if(Math.abs(lat)<14)continue;const p=at(q,lat);blocks[6].push({x:p.x,y:h/2,z:p.z,ry:rnd()*.6,w:13+rnd()*12,h,d:13+rnd()*10})}
 blocks.forEach((list,k)=>{if(!list.length)return;const map=k<6?fronts[k]:glassT,side=new T.MeshLambertMaterial({map}),m=new T.InstancedMesh(unit.box,[side,side,roofM,roofM,side,side],list.length);list.forEach((o,i)=>m.setMatrixAt(i,m4.compose(v3.set(o.x,o.y,o.z),q4.setFromEuler(e3.set(0,o.ry,0)),sc3.set(o.w,o.h,o.d))));m.frustumCulled=false;m.castShadow=m.receiveShadow=true;s.add(m)});
 {const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(sg.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(sg.u,2));g.setIndex(sg.i);s.add(new T.Mesh(g,bright(signT,{side:T.DoubleSide})))}

 /* trees, carts, people, cows and bunting between the stops */
 for(let q=-30;q<END;q+=13){if(clearOf(q,12,21))tree(q,-12.2,.85+rnd()*.3);tree(q+5,15.4+rnd()*1.5,1+rnd()*.35)}
 const kurta=[0xf5f0e4,0x2f7fd0,0xf2c230,0xe0457b,0x00a868,0xf27a1a,0x7b2d8b];
 for(let i=0;i<LAST;i++){const q=i*GAP+38;let b=L(q,-9.6,faceRight(q));cart(b,0,.3);person(b,-1.6,-.2,pick(kurta),0x3a3f4a,.3);person(b,1.7,1.1,pick(kurta),pick(kurta),-2.6,0xb98262,1);
  b=L(q+9,-8.7,heading(q+9));scooter(b,0,0,1.2,pick([0xe2412e,0x2f7fd0,0xf2c230]));scooter(b,0,1.3,1.2,pick([0x00a868,0xf5f0e4]));scooter(b,0,2.6,1.15,0x3a3f4a);
  b=L(q+17,-10.2,faceRight(q+17));person(b,0,0,pick(kurta),0xf5f0e4,.5);person(b,.8,.3,pick(kurta),0x3a3f4a,-.8);person(b,4,.6,pick(kurta),pick(kurta),1.4,0xb98262,1);
  if(i%2)cow(L(q-9,-8.9,heading(q-9)),0,0,.5);for(let j=0;j<3;j++)person(L(q-14+j*15,9.4,heading(q)),0,0,pick(kurta),0x3a3f4a,j*2);
  if(i%2===0)for(const w of [0,7]){const a=at(q+10+w,-12,5.9),c=at(q+12+w,8.6,6.6),k=heading(q);const bb=B(q);bb.base.identity();for(let j=0;j<=26;j++){const u=j/26,y=a.y+(c.y-a.y)*u-1.1*4*u*(1-u);bb.box(.5,.42,.03,[CORAL,0xf2c230,GREEN,WHITE,0xe0457b,LAV][j%6],a.x+(c.x-a.x)*u,y-.24,a.z+(c.z-a.z)*u,k,0,(j%2-.5)*.2);if(j)bb.box(.86,.03,.03,0x55585f,a.x+(c.x-a.x)*(u-.02),y,a.z+(c.z-a.z)*(u-.02),k)}}}

 /* ---------- the elevated metro ---------- */
 const MET=14.2;
 for(let q=-52;q<END+170;q+=12){const h=heading(q+6);L(q+6,MET,h).box(5.4,.9,12.15,0xc9ccd0,0,9.1,0).box(7.6,.3,12.15,0xd9dcdf,0,9.6,0).box(.22,1,12.15,0xe4e7e9,-3.7,10.2,0).box(.22,1,12.15,0xe4e7e9,3.7,10.2,0).box(.24,.3,12.2,0x2f7fd0,-3.71,10.3,0)}
 const pil=[];for(let q=-46,i=0;q<END+170;q+=24,i++){L(q,MET,heading(q)).cyl(.95,1.05,7.6,0xbfc3c7,0,3.8,0,0,0,0,18).box(5.6,1.1,2,0xc6cace,0,8.2,0).box(3.4,.7,1.8,0xbfc3c7,0,7.4,0);pil.push([q,101+i])}
 pil.forEach(([q,n])=>{const t=label(256,200,(x,w,h)=>{x.fillStyle='#f2c230';x.fillRect(0,0,w,h);x.fillStyle='#101d30';x.textAlign='center';x.textBaseline='middle';x.font=`800 38px ${BODY}`;x.fillText('Pillar',w/2,52);x.font=`800 104px ${HEAD}`;x.fillText(String(n),w/2,130)});const p=at(q,MET-1.07,3.2);plane(s,1.2,.95,bright(t),p.x,p.y,p.z,faceLeft(q)-.0)});
 const train=new T.Group();s.add(train);const cars=[];
 {const b=new Batch();b.box(2.9,2.9,11.6,0xe9edf0,0,1.6,0).box(2.94,.5,11.62,0x2f7fd0,0,.75,0).box(2.96,.85,10.8,0x2a3440,0,2.1,0).box(2.4,.3,10,0xc9ced2,0,3.15,0);for(const z of [-4.2,-1.4,1.4,4.2])b.box(2.99,2,.95,0xd6dbe0,0,1.65,z);const g=b.geo();for(let i=0;i<5;i++){const m=new T.Mesh(g,flat);m.castShadow=true;train.add(m);cars.push(m)}}

 /* ---------- a sandstone war-memorial arch behind the start, as at the end of Kartavya Path ---------- */
 {const q=-112,p=at(q,0),sh=new T.Shape(),stone=0xd8b384;sh.moveTo(-11,0);sh.lineTo(11,0);sh.lineTo(11,27);sh.lineTo(-11,27);sh.closePath();const ho=new T.Path();ho.moveTo(-4.6,0);ho.lineTo(-4.6,13.5);ho.absarc(0,13.5,4.6,Math.PI,0,true);ho.lineTo(4.6,0);ho.closePath();sh.holes.push(ho);
  const g=new T.ExtrudeGeometry(sh,{depth:8,bevelEnabled:false,curveSegments:20}),grp=new T.Group();grp.position.set(p.x,0,p.z);grp.rotation.y=heading(q);const m=new T.Mesh(g,new T.MeshLambertMaterial({color:C(stone)}));m.position.z=-4;grp.add(m);
  const b=new Batch();b.box(24,1.1,10,0xe2c195,0,19.6,0).box(23.4,.7,9.2,0xe2c195,0,22.4,0).box(25,1.3,11,0xe2c195,0,27,0).box(17,1.6,7.6,stone,0,28.4,0).box(12,1.3,5.6,stone,0,29.8,0).cyl(2.6,3.6,1.1,0xe2c195,0,31,0,0,0,0,20).box(24,1.6,10,0xcaa271,0,.8,0).box(7.4,1.8,10.3,0xcaa271,-7.8,.9,0).box(7.4,1.8,10.3,0xcaa271,7.8,.9,0);grp.add(b.mesh());s.add(grp);
  for(let i=0;i<10;i++){tree(-50-i*9,-13-rnd()*6,1.3);tree(-50-i*9,20+rnd()*6,1.3)}}

 /* ---------- people who move ---------- */
 const M=(c,o={})=>new T.MeshStandardMaterial(Object.assign({color:C(c),roughness:.62},o));
 const add=(g,geo,mat,x,y,z)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;g.add(m);return m};
 const cy=(a,b,h,seg=12)=>new T.CylinderGeometry(a,b,h,seg);
 function human(o){
  const g=new T.Group(),b=new T.Group();g.add(b);const thighs=[],knees=[],arms=[],fore=[];
  const tr=M(o.trousers),top=M(o.top),sk=M(o.skin||0xc68e66),sh=M(0x1a1410);
  for(const k of [-1,1]){const th=new T.Group();th.position.set(k*.11,.95,0);add(th,cy(.095,.08,.47),tr,0,-.235,0);const kn=new T.Group();kn.position.y=-.47;th.add(kn);add(kn,cy(.078,.068,.44),tr,0,-.22,0);add(kn,new T.BoxGeometry(.13,.09,.28),sh,0,-.46,.05);b.add(th);thighs.push(th);knees.push(kn)}
  add(b,cy(.23,.19,.66,16),top,0,1.3,0);add(b,new T.SphereGeometry(.21,18,12),top,0,1.58,0).scale.set(1.15,.45,.8);
  if(o.trim){const c=add(b,new T.TorusGeometry(.085,.03,8,18),M(o.trim),0,1.655,0);c.rotation.x=Math.PI/2+.15;add(b,new T.BoxGeometry(.035,.16,.02),M(o.trim),0,1.53,.195)}
  for(const k of [-1,1]){const a=new T.Group();a.position.set(k*.27,1.58,0);add(a,cy(.066,.06,.32,10),top,0,-.15,0);const fo=new T.Group();fo.position.y=-.31;a.add(fo);add(fo,cy(.052,.044,.3,10),o.sleeves?top:sk,0,-.15,0);add(fo,new T.SphereGeometry(.055,10,8),sk,0,-.33,0);b.add(a);arms.push(a);fore.push(fo)}
  add(b,cy(.055,.06,.1,10),sk,0,1.67,0);const head=new T.Group();head.position.set(0,1.84,0);b.add(head);
  const plain=new T.Group();head.add(plain);add(plain,new T.SphereGeometry(.125,18,14),sk,0,0,0).scale.set(.92,1.08,1);add(plain,new T.SphereGeometry(.132,18,14),M(o.hair||0x1d140f,{roughness:.85}),0,.035,-.015).scale.set(.95,.8,1.02);
  for(const k of [-1,1])add(plain,new T.SphereGeometry(.014,8,6),sh,k*.042,.012,.118);const ns=add(plain,new T.SphereGeometry(.02,8,6),sk,0,-.018,.128);ns.scale.set(.8,1.2,.9);if(o.tache){const q=add(plain,new T.SphereGeometry(.035,10,6),sh,0,-.052,.112);q.scale.set(1.25,.3,.5)}
  if(o.cap){add(plain,cy(.142,.137,.09,18),M(o.cap),0,.12,0);add(plain,new T.BoxGeometry(.2,.015,.11),M(o.cap),0,.085,.14)}
  return {g,b,thighs,knees,arms,fore,head,plain};
 }
 const me=human({top:0xf7f7f3,trousers:0x1c2a5c,skin:0xc4906f,trim:ROYAL});
 /* the head measured from his photo, the same one as in the finance portfolio */
 Promise.all([fetch('face.json').then(q=>q.json()),new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src='face.jpg'})]).then(([[H],img])=>{
  const t=new T.Texture(img);t.encoding=T.sRGBEncoding;t.anisotropy=8;t.needsUpdate=true;
  const geo=new T.SphereGeometry(1,H.ws,H.hs,-Math.PI/2),raw=atob(H.pos),pa=geo.attributes.position;
  for(let i=0;i<pa.count;i++){const v=k=>{const o=(3*i+k)*2;let n=raw.charCodeAt(o)|(raw.charCodeAt(o+1)<<8);if(n>32767)n-=65536;return n/1e5};pa.setXYZ(i,v(0),v(1),v(2))}
  geo.computeVertexNormals();geo.computeBoundingSphere();const g=new T.Group();g.add(new T.Mesh(geo,new T.MeshStandardMaterial({map:t,roughness:.72})));
  for(const k of [-1,1]){const e=add(g,new T.SphereGeometry(1,16,12),M(0x8a5a3e),k*.118,-.02,-.06);e.scale.set(.012,.03,.02);e.rotation.y=k*.3}
  g.scale.setScalar(.86);me.head.position.y=1.87;me.head.remove(me.plain);me.head.add(g);if(still)frame();
 }).catch(()=>{});

 /* ---------- the e-rickshaw: forward is +z ---------- */
 const rick=new T.Group(),body=new T.Group();s.add(rick);rick.add(body);
 const ext=(pts,depth,bevel,mat,x,g=body)=>{const sh=new T.Shape();pts.forEach(([a,b],i)=>sh[i?'lineTo':'moveTo'](a,b));sh.closePath();const geo=new T.ExtrudeGeometry(sh,{depth:depth-2*bevel,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel*.9,bevelSegments:3});const m=new T.Mesh(geo,mat);m.rotation.y=-Math.PI/2;m.position.x=x+depth/2-bevel;m.castShadow=true;g.add(m);return m}; /* side outline given as (z,y), width across x */
 const paint=M(ROYAL,{roughness:.28,metalness:.1}),mint=M(0x62dba0,{roughness:.4}),green=M(GREEN,{roughness:.35}),seat=M(0x23252c,{roughness:.75}),chrome=M(0xdfe5ea,{metalness:.85,roughness:.2}),rubber=M(0x17181c,{roughness:.9}),white=M(WHITE,{roughness:.4});
 {const b=new Batch();b.box(1.12,.07,2.15,0x2c3038,0,.4,-.22).box(.9,.12,1.9,0x1d2026,0,.32,-.3);body.add(b.mesh(gloss));
  for(const k of [-1,1]){ext([[-1.32,.36],[.16,.36],[.16,.6],[.02,.66],[-.1,.84],[-.2,.9],[-1.32,.96]],.07,.018,paint,k*.56);const st=add(body,new T.BoxGeometry(.012,.07,1.24),green,k*.602,.52,-.66)}
  add(body,new T.BoxGeometry(1.16,.3,.06),paint,0,.84,-1.32);add(body,new T.BoxGeometry(1.16,.05,.07),green,0,1.01,-1.32);
  /* passenger seats, driver seat */
  const pad=(w,h,d,x,y,z,ax=0)=>{const sh=new T.Shape(),q=.05;sh.moveTo(-w/2+q,-h/2);sh.lineTo(w/2-q,-h/2);sh.absarc(w/2-q,-h/2+q,q,-Math.PI/2,0);sh.lineTo(w/2,h/2-q);sh.absarc(w/2-q,h/2-q,q,0,Math.PI/2);sh.lineTo(-w/2+q,h/2);sh.absarc(-w/2+q,h/2-q,q,Math.PI/2,Math.PI);sh.lineTo(-w/2,-h/2+q);sh.absarc(-w/2+q,-h/2+q,q,Math.PI,Math.PI*1.5);const m=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:d-.04,bevelEnabled:true,bevelThickness:.02,bevelSize:.02,bevelSegments:2}),seat);m.position.set(x,y,z-d/2);m.rotation.x=ax;m.castShadow=true;body.add(m)};
  pad(1.02,.13,.44,0,.78,-1.02);pad(1.02,.46,.1,0,1.1,-1.24);pad(1.02,.13,.36,0,.78,-.16);pad(.62,.12,.4,0,.87,.2);pad(.62,.3,.08,0,1.12,-.03);add(body,new T.BoxGeometry(.56,.42,.34),paint,0,.62,.18);
  [-.35,0,.35].forEach(x=>{add(body,new T.BoxGeometry(.02,.4,.02),green,x,1.1,-1.175)});
  /* battery bay below the rear seat, open at the back */
  add(body,new T.BoxGeometry(1.06,.04,.5),M(0x2c3038),0,.69,-1.08);add(body,new T.BoxGeometry(.05,.28,.5),paint,-.5,.55,-1.08);add(body,new T.BoxGeometry(.05,.28,.5),paint,.5,.55,-1.08);add(body,new T.BoxGeometry(1,.28,.04),M(0x14161b),0,.55,-.84);
  /* front: leg shield, nose, headlamp */
  ext([[.8,.38],[.96,.38],[1.12,.56],[1.2,.8],[1.17,1.02],[1.08,1.17],[.98,1.2],[.93,1.14],[1.02,.86],[.94,.62]],.84,.05,paint,0);ext([[1.13,.6],[1.2,.6],[1.25,.82],[1.22,1],[1.15,1]],.4,.03,green,0);
  const lamp=add(body,cy(.135,.12,.13,24),chrome,0,1.02,1.24);lamp.rotation.x=Math.PI/2;const gl=add(body,cy(.112,.112,.02,24),new T.MeshBasicMaterial({color:0xfffbe6}),0,1.02,1.31);gl.rotation.x=Math.PI/2;
  for(const k of [-1,1]){const i=add(body,new T.SphereGeometry(.052,12,10),M(0xff9a2e,{emissive:C(0xff7a00),emissiveIntensity:.5}),k*.31,1,1.17);i.scale.z=.6;const t=add(body,new T.BoxGeometry(.11,.07,.03),M(0xe0241b,{emissive:C(0xe0241b),emissiveIntensity:.7}),k*.5,.765,-1.37);add(body,new T.BoxGeometry(.07,.04,.03),M(0xff9a2e,{emissive:C(0xff8a1e),emissiveIntensity:.6}),k*.5,.69,-1.36)}
  /* handlebar, mirrors, horn */
  const col=add(body,cy(.025,.025,.5),chrome,0,1.1,.9);col.rotation.x=-.45;
  for(const k of [-1,1]){const a=add(body,cy(.012,.012,.3,6),chrome,k*.42,1.36,.92);a.rotation.z=-k*.4;const f=add(body,cy(.085,.085,.02,18),chrome,k*.5,1.5,.9);f.rotation.x=Math.PI/2-.1}
  /* posts, windscreen, canopy */
  for(const k of [-1,1]){add(body,cy(.022,.022,1.16,10),chrome,k*.53,1.5,-1.28);add(body,cy(.022,.022,1.3,10),chrome,k*.53,1.44,-.02);const f=add(body,cy(.022,.022,1.02,10),chrome,k*.46,1.62,.86);f.rotation.x=-.27;add(body,new T.BoxGeometry(.02,.02,1.26),chrome,k*.56,1.3,-.65)}
  const glass=new T.Mesh(new T.PlaneGeometry(.92,.94),new T.MeshStandardMaterial({color:C(0xd8eef8),transparent:true,opacity:.16,roughness:.05,side:T.DoubleSide,depthWrite:false}));glass.position.set(0,1.64,.87);glass.rotation.x=-.27;body.add(glass);
  const sh=new T.Shape();sh.moveTo(-.68,0);sh.quadraticCurveTo(0,.16,.68,0);sh.lineTo(.68,.05);sh.quadraticCurveTo(0,.22,-.68,.05);sh.closePath();const cn=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:2.4,bevelEnabled:true,bevelThickness:.03,bevelSize:.02,bevelSegments:2,curveSegments:16}),mint);cn.position.set(0,2.05,-1.5);cn.castShadow=true;body.add(cn);
  const fr=new Batch();for(const k of [-1,1])for(let i=0;i<16;i++)fr.add(new T.ConeGeometry(1,1,4),i%2?ROYAL:WHITE,k*.69,1.99,-1.4+i*.15,.07,.13,.02,Math.PI/2,0,Math.PI);
  /* marigold garland across the windscreen, and a nimbu-mirchi on the bumper */
  for(let i=0;i<=22;i++){const u=i/22;fr.ball(.036,i%4===3?0xffd23e:0xf58a1a,-.5+u,2.02-.17*4*u*(1-u),.83+.04*4*u*(1-u))}for(const k of [-1,1])for(let i=0;i<5;i++)fr.ball(.034,i%3===2?0xffd23e:0xf58a1a,k*.52,1.98-i*.06,.83);
  fr.ball(.04,0xf2e04a,.28,.24,-1.36);for(let i=0;i<4;i++)fr.cyl(.004,.013,.1,0x4c9a2f,.28,.34+i*.03,-1.36,0,0,i%2?1.2:-1.2,6);body.add(fr.mesh());
  /* boards */
  const board=(w,h,draw,x,y,z,ry,ax,k=900)=>{const t=label(k,Math.round(k*h/w),draw);return plane(body,w,h,bright(t),x,y,z,ry,ax)};
  const name=(x,w,h)=>{x.fillStyle='#00109e';x.fillRect(0,0,w,h);x.fillStyle='#00ce7e';x.fillRect(0,h-16,w,16);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';fit(x,'Himanshu Mataray',`800 $px ${HEAD}`,104,w-70);x.fillText('Himanshu Mataray',w/2,h*.36);x.fillStyle='#8ff0bb';fit(x,'Next stop: Founder’s Office',`700 $px ${HEAD}`,54,w-90);x.fillText('Next stop: Founder’s Office',w/2,h*.7)};
  add(body,new T.BoxGeometry(1.2,.4,.05),paint,0,2.42,-1.2);board(1.18,.38,name,0,2.42,-1.23,Math.PI,0);board(1.18,.38,name,0,2.42,-1.17,0,0);
  board(1.1,.2,(x,w,h)=>{x.fillStyle='#00109e';x.fillRect(0,0,w,h);x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';fit(x,'कभी रुकना नहीं',`800 $px ${HINDI}`,124,w-260);x.fillText('कभी रुकना नहीं',w/2,h*.56);[90,w-90].forEach(a=>{x.fillStyle='#00ce7e';x.beginPath();x.arc(a,h/2,46,0,7);x.fill();bolt(x,a,h/2,62,'#00109e')})},0,.9,-1.355,Math.PI,0);
  board(.44,.11,(x,w,h)=>{x.fillStyle='#16a34a';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font=`800 ${h*.66}px ${HEAD}`;x.fillText('HM 2028',w/2,h*.54)},0,.33,-1.37,Math.PI,0,420)}
 const wheels=[];const wheel=(x,z,g=body)=>{const w=new T.Group();w.position.set(x,.25,z);g.add(w);const sp=new T.Group();w.add(sp);const t=add(sp,new T.TorusGeometry(.195,.062,12,26),rubber,0,0,0);t.rotation.y=Math.PI/2;const rim=add(sp,cy(.15,.15,.07,20),chrome,0,0,0);rim.rotation.z=Math.PI/2;for(let i=0;i<5;i++){const a=add(sp,new T.BoxGeometry(.085,.26,.035),paint,0,0,0);a.rotation.x=i*Math.PI/5}wheels.push(sp);return w};
 wheel(-.5,-.88);wheel(.5,-.88);const steer=new T.Group();steer.position.set(0,0,1.12);body.add(steer);wheel(0,0,steer);
 {const f=add(steer,new T.TorusGeometry(.29,.055,8,20,Math.PI*.9),green,0,.25,0);f.rotation.set(0,Math.PI/2,0);f.scale.z=2.2;for(const k of [-1,1])add(steer,cy(.02,.02,.5,8),chrome,k*.09,.48,0)}
 const bar=new T.Group();bar.position.set(0,1.3,.8);body.add(bar);{const a=add(bar,cy(.017,.017,.62,8),chrome,0,0,0);a.rotation.z=Math.PI/2;for(const k of [-1,1]){const h=add(bar,cy(.026,.026,.12,10),rubber,k*.3,0,0);h.rotation.z=Math.PI/2}}
 me.g.position.set(0,.42,.16);body.add(me.g);

 /* the battery: a box with a handle and a lit gauge. One sits in the rickshaw, one waits at the station */
 const gaugeT=()=>tex(256,128,()=>{});
 const battery=()=>{const g=new T.Group(),b=add(g,new T.BoxGeometry(.52,.24,.4),M(0xeef1f6,{roughness:.35}),0,0,0);add(g,new T.BoxGeometry(.54,.07,.42),green,0,-.09,0);add(g,new T.BoxGeometry(.54,.05,.42),paint,0,.105,0);for(const k of [-1,1])add(g,new T.BoxGeometry(.03,.07,.03),rubber,k*.11,.16,-.05);add(g,new T.BoxGeometry(.25,.03,.035),rubber,0,.2,-.05);
  const c=document.createElement('canvas');c.width=256;c.height=96;const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;const m=plane(g,.4,.125,bright(t),0,.012,-.204,Math.PI);let last=-1;
  g.userData.set=v=>{const n=Math.round(v);if(n===last)return;last=n;const x=c.getContext('2d');x.fillStyle='#0b1440';x.fillRect(0,0,256,96);const on=Math.ceil(n/20);for(let i=0;i<5;i++){x.fillStyle=i<on?(n<30?'#ff8066':'#00ff9c'):'#26306a';x.fillRect(14+i*47,18,38,60)}t.needsUpdate=true};g.userData.set(100);return g};
 const batA=battery(),batB=battery();s.add(batB);body.add(batA);batA.position.set(0,.55,-1.1);batB.visible=false;

 /* ---------- swap stations ---------- */
 const HI=['परिचय','आंकड़े','करियर','उद्यम','क्यों बैटरी स्मार्ट','मेरी राय','योग्यता','मिलिए','आख़िरी पड़ाव'];
 const EN=['Himanshu Mataray','The numbers','Career trajectory','Ventures','Why Battery Smart','My read','Credentials','Meet me','Founder’s Office'];
 const KO=[-3.4,2.7,2.7,2.7,2.7,2.7,2.7,3.6,3.6];
 const BAY=-5.7,LANE=-3.2;
 const zones=[],partners=[];
 const slotT=tex(512,704,(x,w,h)=>{x.fillStyle='#00109e';x.fillRect(0,0,w,h);for(let j=0;j<5;j++)for(let i=0;i<3;i++){const a=20+i*160,b=20+j*136;x.fillStyle='#07125e';rr(x,a,b,152,124,12);x.fill();x.fillStyle='#e8ecff';rr(x,a+12,b+30,128,80,8);x.fill();x.fillStyle='#00ce7e';x.fillRect(a+12,b+86,128,24);const ok=(i*7+j*5)%6!==2;x.fillStyle=ok?'#00ff9c':'#ff8066';x.beginPath();x.arc(a+22,b+16,7,0,7);x.fill();x.fillStyle=ok?'#00ff9c':'#ff8066';x.fillRect(a+38,b+12,ok?96:30,8);bolt(x,a+76,b+56,44,'#00109e')}});
 const padT=tex(512,256,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='rgba(0,206,126,.9)';rr(x,6,6,w-12,h-12,26);x.fill();x.strokeStyle='#fff';x.lineWidth=9;x.setLineDash([34,20]);rr(x,24,24,w-48,h-48,18);x.stroke();x.setLineDash([]);bolt(x,w/2,h/2,150,'rgba(255,255,255,.95)')});
 const zone=i=>{const g=new T.Group(),q=stops[i]+KO[i],p=at(q,-9.5);g.position.copy(p);g.rotation.y=faceRight(q);s.add(g);zones[i]=g;return g};
 const signBoard=i=>label(1400,250,(x,w,h)=>{x.fillStyle='#00109e';x.fillRect(0,0,w,h);x.fillStyle='#00ce7e';x.fillRect(0,h-14,w,14);x.beginPath();x.arc(120,h/2-6,74,0,7);x.fill();bolt(x,120,h/2-6,108,'#00109e');x.textBaseline='middle';x.textAlign='right';x.fillStyle='#8ff0bb';x.font=`700 64px ${HINDI}`;const hw=x.measureText(HI[i]).width;x.fillText(HI[i],w-44,h/2);x.textAlign='left';x.fillStyle='#fff';fit(x,EN[i],`800 $px ${HEAD}`,124,w-230-hw-90);x.fillText(EN[i],226,h/2)});
 const COAT={top:ROYAL,trousers:0x2a2e38,trim:GREEN,cap:ROYAL};
 function kiosk(i){
  const g=zone(i),b=new Batch();/* local: +z faces the road, +x is further along it */
  b.box(7,.18,4,0xd9dde4,0,.09,-1.7).box(7,3.2,.14,0xe8ecff,0,1.75,-3.6).box(.14,3.2,3.5,0xdfe4ff,-3.43,1.75,-1.9).box(.14,3.2,3.5,0xdfe4ff,3.43,1.75,-1.9).box(7.4,.2,4.5,0xf4f6ff,0,3.42,-1.7).box(7.4,1.36,.16,ROYAL,0,4.05,.42).box(7.5,.08,.26,GREEN,0,3.36,.44);
  for(const x of [-2.55,-.95]){b.box(1.46,2.16,.75,ROYAL,x,1.26,-2.9).box(1.5,.1,.8,GREEN,x,2.38,-2.9)}
  b.box(2.5,.95,.7,WHITE,1.75,.65,-1.35).box(2.6,.07,.82,ROYAL,1.75,1.15,-1.35).box(2.5,.12,.72,GREEN,1.75,.28,-1.34).box(.5,.34,.04,0x1c2230,2.3,1.38,-1.4,0,-.2).box(2.6,.06,.4,0xcfd6f5,1.75,1.75,-3.35).box(2.6,.06,.4,0xcfd6f5,1.75,2.3,-3.35);
  for(let k=0;k<5;k++){b.box(.4,.26,.3,0xeef1f6,.75+k*.5,1.92,-3.35).box(.41,.08,.31,GREEN,.75+k*.5,1.82,-3.35);if(k%2)b.box(.4,.26,.3,0xeef1f6,.75+k*.5,2.47,-3.35)}
  for(let k=0;k<14;k++)b.box(7.2/14,.05,1.35,k%2?WHITE:0x62dba0,-3.6+(k+.5)*7.2/14,3.05,1,0,.3);
  for(const x of [-3.5,3.5])b.cyl(.05,.05,2.9,STEEL,x,1.45,1.5);b.cyl(.3,.22,.5,0xc46a43,-3.1,.42,.7).ball(.42,0x4f8f3f,-3.1,1,.7).cyl(.3,.22,.5,0xc46a43,3.1,.42,.7).ball(.42,0x5e9a45,3.1,1,.7);
  g.add(b.mesh());for(const x of [-2.55,-.95])plane(g,1.36,1.9,bright(slotT),x,1.3,-2.515);plane(g,7.2,1.286,bright(signBoard(i)),0,4.06,.51);
  const lamp=new T.Mesh(new T.PlaneGeometry(6.4,.12),new T.MeshBasicMaterial({color:C(0xf4fff9)}));lamp.position.set(0,3.2,.3);lamp.rotation.x=.4;g.add(lamp);
  /* totem with the stop number */
  const t=label(300,420,(x,w,h)=>{x.fillStyle='#00109e';rr(x,0,0,w,h,36);x.fill();x.fillStyle='#8ff0bb';x.textAlign='center';x.textBaseline='middle';x.font=`700 46px ${BODY}`;x.fillText('Stop',w/2,64);x.fillStyle='#fff';x.font=`800 190px ${HEAD}`;x.fillText(String(i+1),w/2,190);bolt(x,w/2,345,110,'#00ce7e')});
  const tb=new Batch();tb.cyl(.06,.06,3,STEEL,0,1.5,0).box(1,1.4,.1,ROYAL,0,3.1,0);const tm=tb.mesh();tm.position.set(i?-4.5:4.5,0,1.2);tm.rotation.y=-.35;g.add(tm);plane(tm,1,1.4,bright(t,{transparent:true}),0,3.1,.06);
  /* painted bay on the road */
  const q=stops[i]-.2,p=at(q,BAY+.05,.03),m=new T.Mesh(new T.PlaneGeometry(4.6,2.5),new T.MeshLambertMaterial({map:padT,transparent:true}));m.rotation.set(-Math.PI/2,0,faceRight(q));m.position.copy(p);m.receiveShadow=true;s.add(m);
  return g;
 }
 for(let i=0;i<LAST;i++){kiosk(i);const h=human({...COAT,skin:[0xb98262,0xa9714f,0xc68e66][i%3],tache:i%2===0}),q=stops[i]-2.35,p=at(q,-7.75,.16);h.g.position.copy(p);h.home=faceRight(q)-.25;h.g.rotation.y=h.home;s.add(h.g);partners[i]=h}
 const wallBoard=(g,w,h,draw,x,y,z,k=1200,ry=0)=>plane(g,w,h,bright(label(k,Math.round(k*h/w),draw)),x,y,z,ry);

 /* ---------- the walls: one big billboard past each station, carrying that stop's points in large type ---------- */
 const WW=10.3,WH=5.4,WB=2.2,WALLQ=12.5,walls=[],spin=[],K=200;/* size in metres, height of its lower edge, distance past the rickshaw, texture pixels per metre */
 const INK='#101d30',MUT='#3c4960',LEAF='#007a4d',BLUE='#00109e';
 const onWall={3:0,4:0};/* which venture or reason its wall is showing */
 function wall(i,draw){
  const q=stops[i]+WALLQ,g=new T.Group();at(q,-11.3,.16,g.position);g.rotation.y=faceRight(q);s.add(g);const b=new Batch();
  b.box(10.8,.14,2.3,0xd9dde4,0,.07,.95).box(10.7,WB,.3,0xc9d1ff,0,WB/2,-.15).box(10.8,WH+.34,.36,ROYAL,0,WB+WH/2,-.15).box(10.9,.12,.5,GREEN,0,WB-.1,-.06).box(10.9,.12,.5,GREEN,0,WB+WH+.18,-.06);
  for(const x of [-3.8,0,3.8])b.cyl(.03,.03,.95,STEEL,x,WB+WH+.42,.4,0,1.1).box(1.1,.1,.26,0xf4f6ff,x,WB+WH+.6,.82);g.add(b.mesh());
  const t=label(WW*K,WH*K,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle=BLUE;x.fillRect(0,0,w,158);x.fillStyle='#00ce7e';x.fillRect(0,158,w,12);x.beginPath();x.arc(98,79,54,0,7);x.fill();bolt(x,98,79,80,BLUE);x.textBaseline='middle';x.textAlign='right';x.fillStyle='#8ff0bb';x.font=`700 70px ${HINDI}`;const hw=x.measureText(HI[i]).width;x.fillText(HI[i],w-46,84);x.textAlign='left';const ti=api.stories[i]?api.stories[i][onWall[i]].n:TITLE[i];x.fillStyle='#fff';fit(x,ti,`800 $px ${HEAD}`,108,w-260-hw-60);x.fillText(ti,184,84);draw(x,w,h)});
  walls[i]={g,q,t,p:plane(g,WW,WH,bright(t),0,WB+WH/2,.05),flip:0,to:0};return g}
 const TITLE=['','The numbers','Career trajectory','Ventures','Why I love this company','My read of the business','Credentials'];
 const para=(x,t,a,b,maxW,lh)=>{wrap(x,t,maxW).forEach((l,k)=>x.fillText(l,a,b+k*lh))};

 const sunArt=(x,w,h,ax)=>{const aw=w-ax,ah=h-170;x.save();x.beginPath();x.rect(ax,170,aw,ah);x.clip();const sk=x.createLinearGradient(0,170,0,h);sk.addColorStop(0,BLUE);sk.addColorStop(1,'#6472ff');x.fillStyle=sk;x.fillRect(ax,170,aw,ah);const cx=ax+aw/2,cy=170+ah*.6;x.save();x.translate(cx,cy);for(let i=0;i<28;i++){x.rotate(Math.PI/14);x.fillStyle=i%2?'#00ce7e':'#8ff0bb';x.beginPath();x.moveTo(0,0);x.lineTo(-80,-1000);x.lineTo(80,-1000);x.fill()}x.restore();x.fillStyle='#ffd23e';x.beginPath();x.arc(cx,cy,255,0,7);x.fill();x.fillStyle='#101d30';x.fillRect(ax,h-130,aw,130);x.fillStyle='#fff';for(let i=0;i<5;i++)x.fillRect(ax+i*160+20,h-72,84,12);
   x.translate(cx,h-130);x.scale(3.3,3.3);x.fillStyle=BLUE;x.beginPath();x.moveTo(-78,-22);x.lineTo(-78,-58);x.lineTo(-8,-54);x.lineTo(2,-32);x.lineTo(34,-32);x.quadraticCurveTo(62,-66,66,-40);x.lineTo(70,-18);x.lineTo(-78,-18);x.fill();x.fillStyle='#00a868';x.fillRect(-88,-128,150,11);x.fillStyle='#fff';[-76,-8].forEach(a=>x.fillRect(a,-118,4,62));x.beginPath();x.moveTo(52,-118);x.lineTo(62,-60);x.lineTo(58,-60);x.lineTo(47,-118);x.fill();[-52,52].forEach(a=>{x.fillStyle='#17181c';x.beginPath();x.arc(a,-14,18,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(a,-14,8,0,7);x.fill()});bolt(x,-44,-38,28,'#00ce7e');x.restore();};
 /* the long stops: a line in large type, three figures, then three short points */
 const poster=i=>(x,w,h)=>{const o=api.stories[i][onWall[i]],ax=o.art?w*.665:w;x.textAlign='left';x.textBaseline='alphabetic';x.fillStyle=BLUE;let z=78,l;do{x.font=`800 ${z}px ${HEAD}`;l=wrap(x,o.lead,ax-110);z-=2}while(l.length>(o.art?3:2));const lh=z+14;l.forEach((t,k)=>x.fillText(t,52,(o.art?292:l.length>1?272:306)+k*lh));
  if(!o.art){const cw=(w-160)/3;o.stats.forEach(([n,t],k)=>{const a=40+k*(cw+40),c=402;x.fillStyle='#e8ecff';rr(x,a,c,cw,238,32);x.fill();x.fillStyle=BLUE;fit(x,n,`800 $px ${HEAD}`,116,cw-70);x.fillText(n,a+36,c+124);x.fillStyle=INK;fit(x,t,`700 $px ${BODY}`,52,cw-66);x.fillText(t,a+36,c+196)})}
  const y0=o.art?600:674,rh=(h-y0-14)/3;o.pts.forEach((t,k)=>{const c=y0+rh*(k+.5);if(k%2===0){x.fillStyle='#f3f5ff';x.fillRect(0,y0+rh*k,ax,rh)}x.fillStyle='#00ce7e';x.beginPath();x.arc(88,c,36,0,7);x.fill();bolt(x,88,c,52,BLUE);x.textBaseline='middle';x.fillStyle=INK;fit(x,t,`700 $px ${BODY}`,o.art?62:68,ax-210);x.fillText(t,156,c+4)});
  if(o.art)sunArt(x,w,h,ax)};

 /* stop 2: six figures, over a bank of battery lockers */
 {const g=wall(1,(x,w,h)=>{const cw=(w-40*4)/3,ch=(h-170-40*3)/2;api.board.forEach(([n,t],i)=>{const a=40+(i%3)*(cw+40),c=210+Math.floor(i/3)*(ch+40);x.fillStyle='#e8ecff';rr(x,a,c,cw,ch,34);x.fill();x.fillStyle='#00ce7e';rr(x,a+40,c+36,110,14,7);x.fill();x.textAlign='left';x.textBaseline='alphabetic';x.fillStyle=BLUE;fit(x,n,`800 $px ${HEAD}`,138,cw-76);x.fillText(n,a+38,c+188);x.fillStyle=INK;x.font=`700 54px ${BODY}`;para(x,t,a+40,c+260,cw-70,58)})}),b=new Batch();
  for(let k=0;k<6;k++)b.box(1.5,1.9,.6,ROYAL,-4.2+k*1.68,1.1,.5).box(1.54,.08,.64,GREEN,-4.2+k*1.68,2.07,.5);g.add(b.mesh());for(let k=0;k<6;k++)plane(g,1.4,1.75,bright(slotT),-4.2+k*1.68,1.12,.81)}

 /* stop 3: a role on every line, over one battery tower for each role */
 {const jobs=[['Grant Thornton Bharat','2026 to now','Pitched an idea the Partner backed, now co-running it'],['6Wresearch','2025–26','200+ companies benchmarked, reporting time cut 25%'],['Empirico Research','2025','3 investment memos, analysis time cut 35%'],['Smile Care Foundation','2024–25','Campaign reach up 30%'],['TopTrove Foundation','2024','Led a 10-member team, 50+ funder relationships'],['180 Degrees Consulting','2023–24','Junior Consultant to Head of Technical in 6 months'],['Bhumiz.com','2022','Page engagement up 35%']];
  const g=wall(2,(x,w,h)=>{const rh=(h-182)/7;jobs.forEach(([n,y,t],i)=>{const c=178+i*rh;if(i%2===0){x.fillStyle='#eef1ff';x.fillRect(0,c,w,rh)}
   /* charge level: the later the role, the fuller the cell */
   const lv=7-i;x.strokeStyle=BLUE;x.lineWidth=7;rr(x,40,c+30,148,rh-60,14);x.stroke();x.fillStyle=BLUE;x.fillRect(192,c+rh/2-14,10,28);for(let k=0;k<lv;k++){x.fillStyle='#00ce7e';x.fillRect(51+k*18.4,c+41,14,rh-82)}
   x.textBaseline='middle';x.textAlign='right';x.fillStyle=LEAF;x.font=`800 56px ${HEAD}`;x.fillText(y,w-44,c+rh/2);const yw=x.measureText('2026 to now').width;x.textAlign='left';x.fillStyle=BLUE;x.font=`800 58px ${HEAD}`;x.fillText(n,240,c+rh*.3);x.fillStyle=INK;fit(x,t,`600 $px ${BODY}`,46,w-240-yw-90);x.fillText(t,240,c+rh*.77)})}),b=new Batch();
  for(let i=0;i<7;i++){const x=-4.2+i*1.4;b.box(1.15,.1,.95,WHITE,x,.19,.75);for(let k=0;k<=i;k++){const y=.35+k*.245;b.box(.98,.22,.74,0xeef1f6,x,y,.75).box(1,.07,.76,k===i?CORAL:GREEN,x,y-.075,.75).box(1,.04,.76,ROYAL,x,y+.1,.75)}}g.add(b.mesh())}

 /* stop 4: each venture's words stand right above the thing itself */
 {const px=[-3.86,-1.29,1.29,3.86],g=wall(3,poster(3)),b=new Batch();
  px.forEach((x,i)=>b.cyl(i?.85:1.12,i?.9:1.16,.5,WHITE,x,.38,.95,0,0,0,28).cyl(i?.88:1.15,i?.88:1.15,.06,GREEN,x,.65,.95,0,0,0,28));g.add(b.mesh());
  const mk=(x,y,k=1)=>{const q=new T.Group();q.position.set(x,y,.95);q.scale.setScalar(k);q.userData.k=k;g.add(q);spin.push(q);return q};
  let q=mk(px[0],.68),k=new Batch();k.box(.86,.72,1.1,WHITE,0,.72,-.3).box(.88,.1,1.12,GREEN,0,.5,-.3).box(.84,.52,.5,ROYAL,0,.58,.56).box(.76,.28,.04,0xbfe0f4,0,.72,.82).box(.8,.12,1.8,0x2c3038,0,.28,0);for(const a of [-.36,.36])for(const z of [-.55,.58])k.cyl(.18,.18,.12,0x17181c,a,.19,z,0,0,Math.PI/2,16);q.add(k.mesh(gloss));for(const d of [-1,1])wallBoard(q,1,.36,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle=BLUE;x.textAlign='center';x.textBaseline='middle';x.font=`800 ${h*.72}px ${HEAD}`;x.fillText('moveX',w/2,h*.54)},d*.436,.8,-.3,500,d*Math.PI/2);
  q=mk(px[1],1.34,.95);k=new Batch();k.box(.7,1.3,.09,0x101d30,0,0,0);q.add(k.mesh(gloss));for(const d of [0,1])wallBoard(q,.62,1.2,(x,w,h)=>{x.fillStyle='#ff8066';x.fillRect(0,0,w,h);x.fillStyle='#fff';[[.3,.34],[.7,.34],[.5,.56]].forEach(([a,c])=>{x.beginPath();x.arc(a*w,c*h,w*.1,0,7);x.fill();x.beginPath();x.arc(a*w,c*h+w*.24,w*.15,Math.PI,0);x.fill()});x.textAlign='center';x.font=`800 ${w*.26}px ${HEAD}`;x.fillText('BOND',w/2,h*.17)},0,0,d?-.05:.05,400,d*Math.PI);
  q=mk(px[2],.99);k=new Batch();k.box(.8,.6,.8,0xc08a55,0,0,0).box(.82,.06,.18,0xeedcae,0,.28,0).box(.18,.61,.82,0xeedcae,0,0,0).box(.5,.4,.5,0xb07a45,.08,.5,-.05).box(.52,.05,.12,0xeedcae,.08,.69,-.05);q.add(k.mesh());
  q=mk(px[3],.68,.92);k=new Batch();k.cyl(.03,.03,1.5,STEEL,-.6,.75,0).cyl(.03,.03,1.5,STEEL,.6,.75,0).cyl(.03,.03,1.3,STEEL,0,1.5,0,0,0,Math.PI/2);[0x62dba0,0xf5f0e4,0x3b4fe0,CORAL].forEach((c,i)=>{const x=-.42+i*.28;k.box(.2,.62,.1,c,x,1.06,0).box(.3,.2,.1,c,x,1.26,0)});q.add(k.mesh())}

 /* stop 5: the reasons, beside a hand-painted sun and rickshaw */
 wall(4,poster(4));

 /* stop 6: what the numbers say, over stacks drawn to scale */
 {const px=[-3.86,-1.29,1.29,3.86],g=wall(5,(x,w,h)=>{[['1.7 swaps','per driver, per day'],['30 km','on each swap'],['3 batteries','for every driver']].forEach(([n,t],i)=>{const cw=(w-160)/3,a=40+i*(cw+40);x.fillStyle='#e8ecff';rr(x,a,206,cw,256,32);x.fill();x.textAlign='left';x.textBaseline='alphabetic';x.fillStyle=BLUE;fit(x,n,`800 $px ${HEAD}`,112,cw-70);x.fillText(n,a+36,334);x.fillStyle=INK;fit(x,t,`700 $px ${BODY}`,56,cw-70);x.fillText(t,a+36,416)});
   x.fillStyle=BLUE;x.fillRect(0,502,w,108);x.fillStyle='#fff';x.textBaseline='middle';x.textAlign='left';x.font=`800 66px ${HEAD}`;x.fillText('Drivers per station',44,558);x.textAlign='right';x.fillStyle='#8ff0bb';x.font=`700 50px ${BODY}`;x.fillText('my estimates, from their public figures',w-44,558);
   api.dps.forEach(([d,v],i)=>{const cw=w/4,a=i*cw+cw/2;if(i===3){x.fillStyle='#00ce7e';x.fillRect(i*cw,610,cw,h-610)}x.textAlign='center';x.textBaseline='alphabetic';x.fillStyle=BLUE;x.font=`800 250px ${HEAD}`;x.fillText(Math.round(v),a,860);x.fillStyle=INK;x.font=`700 62px ${BODY}`;x.fillText(d,a,970)})}),b=new Batch();
  api.dps.forEach(([w,v],i)=>{const h=v/77*1.62,x=px[i],n=Math.max(1,Math.round(h/.26));b.box(1.7,.1,1.1,WHITE,x,.19,.8);for(let k=0;k<n;k++){const u=h/n;b.box(1.4,u*.88,.84,0xeef1f6,x,.24+u*(k+.5),.8).box(1.42,u*.28,.86,i===3?GREEN:ROYAL,x,.24+u*(k+.16),.8)}});g.add(b.mesh())}

 /* stop 7: studies on top, eight certificates below */
 {const certs=[['Generative AI Mastermind','Outskill, 2026'],['Forward Program','McKinsey.org, 2025'],['Introduction to Statistics','Stanford, 2025'],['Data Analytics Simulation','Deloitte, 2025'],['Consulting Simulation','Mastercard, 2025'],['Sales Simulation','PepsiCo, 2025'],['Off-Premise Sales Simulation','Red Bull, 2025'],['Strategy Consulting Simulation','BCG, 2023']];
  const g=wall(6,(x,w,h)=>{[['Masters’ Union','PGDM, Term 1 GPA 3.5/4'],['Delhi University','B.Sc. (Hons) Electronics'],['Class XII, 94.2%','Rank 2 of 240, Head Boy']].forEach(([n,t],i)=>{const cw=(w-160)/3,a=40+i*(cw+40);x.fillStyle=BLUE;rr(x,a,202,cw,236,32);x.fill();x.textAlign='left';x.textBaseline='alphabetic';x.fillStyle='#fff';fit(x,n,`800 $px ${HEAD}`,86,cw-70);x.fillText(n,a+36,314);x.fillStyle='#8ff0bb';fit(x,t,`700 $px ${BODY}`,54,cw-66);x.fillText(t,a+36,396)});
   const cw=(w-40*5)/4,ch=(h-470-64)/2;certs.forEach(([n,o],i)=>{const a=40+(i%4)*(cw+40),c=470+Math.floor(i/4)*(ch+30);x.fillStyle='#fff';x.fillRect(a,c,cw,ch);x.strokeStyle='#00ce7e';x.lineWidth=10;x.strokeRect(a+5,c+5,cw-10,ch-10);x.textAlign='center';x.textBaseline='alphabetic';x.fillStyle=BLUE;let z=58,l;do{x.font=`800 ${z}px ${HEAD}`;l=wrap(x,n,cw-44);z-=2}while(l.length>2);l.forEach((t,k)=>x.fillText(t,a+cw/2,c+(l.length>1?86:116)+k*62));x.fillStyle=LEAF;fit(x,o,`800 $px ${BODY}`,50,cw-50);x.fillText(o,a+cw/2,c+ch-40)})}),b=new Batch();
  b.box(3.4,.1,.6,0x9a6a3f,0,.62,.9).box(.12,.5,.5,0x6b4a32,-1.4,.36,.9).box(.12,.5,.5,0x6b4a32,1.4,.36,.9);[ROYAL,CORAL,GREEN,0xf2c230].forEach((c,k)=>b.box(.62-.04*k,.11,.42,c,.9,.73+k*.115,.9));for(const x of [-4.4,-3,3,4.4])b.cyl(.36,.27,.55,0xc46a43,x,.42,.8).ball(.5,0x4f8f3f,x,1.12,.8);person(b,-.6,1.5,0xf5f0e4,0x3a3f4a,Math.PI);person(b,-2,1.5,0xe0457b,0x7b2d8b,2.8,0xb98262,1);g.add(b.mesh())}

 /* stop 8: the chai stall where he gets down to talk */
 {const g=zones[7],b=new Batch(),x=8.2;b.box(3,1,.9,0x8a5a36,x,.66,-.7).box(3.1,.07,1.05,0xb98450,x,1.2,-.7).box(3.1,.06,2.2,0xf2c230,x,2.9,-.6,0,.1).cyl(.3,.24,.42,0xc7ccd2,x-.7,1.45,-.7).cyl(.04,.07,.26,0xc7ccd2,x-.36,1.52,-.7,0,0,-.9).cyl(.22,.22,.1,0x2a2c31,x-.7,1.28,-.7);for(const k of [-1,1])b.cyl(.04,.04,2.9,0x6b4a32,x+k*1.45,1.5,.25).cyl(.04,.04,2.9,0x6b4a32,x+k*1.45,1.5,-1.5);
  for(let i=0;i<10;i++)b.cyl(.045,.035,.11,0xc98a4b,x+.15+(i%5)*.15,1.29,-.82+Math.floor(i/5)*.17,0,0,0,10);for(let i=0;i<5;i++)b.cyl(.1,.1,.26,[0xe2412e,0xf2c230,0x00a868,0x2f7fd0,0xf5f0e4][i],x+.95,1.36+(i%2)*0,-1+i*.15);
  b.box(2.2,.07,.4,0x9a6a3f,x-.2,.62,1).box(.08,.45,.36,0x6b4a32,x-1.1,.38,1).box(.08,.45,.36,0x6b4a32,x+.7,.38,1);person(b,x+.3,-1.5,0xf5f0e4,0x3a3f4a,0);person(b,x+2.3,.4,0x2f7fd0,0x3a3f4a,-1.2);g.add(b.mesh());
  wallBoard(g,2.9,.56,(c,w,h)=>{c.fillStyle='#e2412e';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font=`800 ${h*.62}px ${HINDI}`;c.fillText('चाय · Chai',w/2,h*.56)},x,2.62,.36,900)}

 /* stop 9: the Founder's Office */
 {const i=LAST,g=zone(i),b=new Batch(),X=9;b.box(17,.3,9,0xe4e8f4,X,.15,-5.5).box(17.6,.7,10.6,WHITE,X,36.4,-9.4).box(9,.4,4.6,ROYAL,X,4.9,-2.6).box(9.1,.1,4.7,GREEN,X,4.66,-2.6);for(const x of [-4.1,4.1])b.cyl(.14,.14,4.6,0xdfe5ea,X+x,2.4,-.6);for(let k=0;k<=8;k++)b.box(.22,36,.34,WHITE,X-8+k*2,18.2,-4.35);for(let k=1;k<9;k++)b.box(16.4,.3,.4,0xe8ecff,X,4.6+k*3.9,-4.34);
  b.box(3.6,3.4,.2,0x16204f,X,1.95,-4.2).box(.12,3.4,.26,GREEN,X,1.95,-4.15).box(3.8,.14,.3,GREEN,X,3.7,-4.15);for(const x of [-6,6])b.cyl(.6,.46,.7,0xd9dde4,X+x,.62,-2).ball(.85,0x4f8f3f,X+x,1.7,-2);b.box(3,.05,5,0x00a868,X,.33,-1.6);g.add(b.mesh());
  const m=new T.Mesh(new T.BoxGeometry(16,36,10),[glassT,glassT,null,null,glassT,glassT].map(t=>t?new T.MeshLambertMaterial({map:t,emissive:C(0x9fc4dc),emissiveIntensity:.12}):roofM));m.position.set(X,18,-9.4);m.castShadow=true;g.add(m);
  wallBoard(g,12.4,2.1,(x,w,h)=>{x.fillStyle='#00109e';x.fillRect(0,0,w,h);x.fillStyle='#00ce7e';x.fillRect(0,h-14,w,14);x.beginPath();x.arc(126,h/2-6,78,0,7);x.fill();bolt(x,126,h/2-6,112,'#00109e');x.textBaseline='middle';x.textAlign='left';x.fillStyle='#fff';fit(x,'Founder’s Office',`800 $px ${HEAD}`,150,w-300);x.fillText('Founder’s Office',240,h/2-2)},X,7.6,-4.05,1300);
  const q=stops[i]-.2,m2=new T.Mesh(new T.PlaneGeometry(4.6,2.5),new T.MeshLambertMaterial({map:padT,transparent:true}));m2.rotation.set(-Math.PI/2,0,faceRight(q));at(q,BAY+.05,.03,m2.position);s.add(m2)}

 /* overhead signs that announce the next stop */
 for(let i=0;i<LAST;i++){const q=stops[i]+47,g=new T.Group();at(q,-4,0,g.position);g.rotation.y=heading(q)+Math.PI;s.add(g);const b=new Batch();b.cyl(.13,.16,7.6,0x9aa1a8,4.5,3.8,0).cyl(.13,.16,7.6,0x9aa1a8,-4.35,3.8,0).box(9.1,.2,.2,0x9aa1a8,0,7.5,-.12).box(9.1,.2,.2,0x9aa1a8,0,5.9,-.12).box(7.4,2.2,.12,0x007a4d,0,6.7,0);g.add(b.mesh());
  wallBoard(g,7.3,2.1,(x,w,h)=>{x.fillStyle='#00804f';x.fillRect(0,0,w,h);x.strokeStyle='#fff';x.lineWidth=9;rr(x,16,16,w-32,h-32,26);x.stroke();x.fillStyle='#fff';x.textBaseline='middle';x.textAlign='left';x.font=`700 72px ${HINDI}`;x.fillText(HI[i+1],70,104);fit(x,i===7?'Founder’s Office':EN[i+1],`800 $px ${HEAD}`,112,w-330);x.fillText(EN[i+1],70,h-118);x.save();x.translate(w-150,h/2);x.lineWidth=26;x.lineCap='round';x.lineJoin='round';x.beginPath();x.moveTo(0,90);x.lineTo(0,-80);x.moveTo(-58,-22);x.lineTo(0,-82);x.lineTo(58,-22);x.stroke();x.restore()},0,6.7,.07,1200)}
 chunks.forEach(b=>s.add(b.mesh()));

 /* ---------- traffic ---------- */
 const kinds={
  auto:(()=>{const b=new Batch(),y=0xf2c230,g=0x1f8a4c;b.box(1.3,.62,2.3,g,0,.72,-.1).box(1.16,.6,.4,g,0,.72,1.1).box(1.34,.14,2.1,y,0,1.9,-.15).box(1.3,.3,.14,y,0,1.72,.86).box(1.3,.8,.1,y,0,1.45,-1.18).box(.6,.5,.4,0x23252c,0,1,.35).box(1.1,.5,.5,0x23252c,0,1.05,-.75).box(1.1,.6,.03,0xbfdbe8,0,1.42,1,0,-.2).ball(.12,0xfffbe6,0,.8,1.34);for(const k of [-1,1])b.cyl(.04,.04,.9,0x23252c,k*.6,1.45,.8).cyl(.22,.22,.12,0x17181c,k*.55,.22,-.8,0,0,Math.PI/2,14);b.cyl(.22,.22,.12,0x17181c,0,.22,1.1,0,0,Math.PI/2,14);person(b,0,.2,0x8a7a5a,0x8a7a5a);return b.geo()})(),
  bus:(()=>{const b=new Batch();b.box(2.5,2.5,10,0x1f9d57,0,1.75,0).box(2.54,.9,9.4,0x24303c,0,2.15,0).box(2.3,1.1,.06,0x24303c,0,2.1,5.02).box(2.52,.2,10.02,0xf5f0e4,0,1.3,0).box(1.8,.3,.08,0xffb13d,0,2.85,5.03).box(2.4,.16,9.6,0xe9edf0,0,3.06,0);for(const k of [-1,1])for(const z of [-3,3.2])b.cyl(.48,.48,.3,0x17181c,k*1.1,.48,z,0,0,Math.PI/2,16);return b.geo()})(),
  scooter:(()=>{const b=new Batch();scooter(b,0,0,0,GREEN);b.box(.5,.5,.5,ROYAL,0,1.16,-.62);const keep=b.base.clone();b.base.setPosition(0,.0,0);b.cyl(.2,.16,.6,0xf27a1a,0,1.2,-.18).ball(.15,0x101d30,0,1.72,-.14).cyl(.055,.045,.55,0xf27a1a,-.24,1.26,.08,0,-1).cyl(.055,.045,.55,0xf27a1a,.24,1.26,.08,0,-1).cyl(.085,.07,.5,0x2c3038,-.13,.86,.08,0,-1.4).cyl(.085,.07,.5,0x2c3038,.13,.86,.08,0,-1.4).cyl(.07,.06,.5,0x2c3038,-.13,.58,.3).cyl(.07,.06,.5,0x2c3038,.13,.58,.3);b.base.copy(keep);return b.geo()})()};
 const car=c=>{const b=new Batch();b.box(1.7,.6,3.7,c,0,.62,0).box(1.5,.56,2,0x26313c,0,1.16,-.15).box(1.46,.1,1.7,c,0,1.45,-.15).box(1.5,.1,.06,0xfff7dc,0,.7,1.86).box(1.5,.1,.06,0xd62f24,0,.74,-1.86);for(const k of [-1,1])for(const z of [-1.15,1.2])b.cyl(.3,.3,.2,0x17181c,k*.78,.3,z,0,0,Math.PI/2,14);return b.geo()};
 const eRick=c=>{const b=new Batch();b.box(1.02,.1,2.3,0x2c3038,0,.36,-.1).box(1.1,.5,1.5,c,0,.62,-.6).box(.8,.8,.2,c,0,.78,1).box(1.25,.08,2.3,c,0,2.02,-.25).box(1,.14,.44,0x23252c,0,.86,-.95).box(.6,.4,.4,0x23252c,0,.7,.2).ball(.1,0xfffbe6,0,1,1.14);for(const k of [-1,1])b.cyl(.025,.025,1.2,STEEL,k*.5,1.4,-1.2).cyl(.025,.025,1.2,STEEL,k*.5,1.4,.1).cyl(.24,.24,.1,0x17181c,k*.5,.24,-.85,0,0,Math.PI/2,14);b.cyl(.24,.24,.1,0x17181c,0,.24,1.05,0,0,Math.PI/2,14);person(b,0,.2,0x2f7fd0,0x3a3f4a);person(b,-.25,-.85,0xe0457b,0xe0457b,0,0xb98262,1);return b.geo()};
 [[-3.4,0xe2412e],[0,0x1f8a4c],[3.4,0x2f7fd0]].forEach(([x,c])=>{const m=new T.Mesh(eRick(c),flat);m.position.set(x,.14,.95);m.rotation.y=Math.PI/2;m.scale.setScalar(.92);m.castShadow=true;walls[4].g.add(m)});
 const SPAN=END+110,traffic=[];
 [['auto',2.5,7],['car',5.4,10],['bus',5.2,7.5],['scooter',2.2,9],['er',2.4,5.5],['auto',5.5,8],['car2',2.6,10],['scooter',5.8,8.5],['er2',5.6,5.5],['auto',2.4,7],['car',5.5,9.5],['car2',2.5,9]].forEach(([k,lat,v],i)=>{const g=kinds[k]||(kinds[k]=k==='car'?car(0xf5f5f2):k==='car2'?car(0xc8372d):k==='er'?eRick(0xe2412e):eRick(0x1f8a4c)),m=new T.Mesh(g,flat);m.castShadow=true;s.add(m);traffic.push({m,lat,v:-v,q:(i*61+20)%SPAN-50})});
 [['er',-1.5,4.2],['auto',-1.4,6],['scooter',-1.2,7],['car',-1.5,8]].forEach(([k,lat,v],i)=>{const m=new T.Mesh(kinds[k],flat);m.castShadow=true;s.add(m);traffic.push({m,lat,v,q:34+i*170})});

 /* ---------- camera: a parked view for every stop, and one view for driving ---------- */
 /* {q: along the road from the rickshaw, lat, h, then the point it looks at} */
 const DRIVE={q:-6.6,lat:-2.2,h:3.2,lq:9,ll:-3.3,ly:.55};
 const P0={q:-3.6,lat:3.9,h:2.6,lq:4.1,ll:-9.6,ly:2.15};
 const VIEW=[{q:6.1,lat:-2.5,h:1.8,lq:-3.6,ll:-6.6,ly:1.55},P0,{...P0,q:-3,lat:4.8,lq:5,ly:2.35},P0,{...P0,lq:4.6},{...P0,lq:4.4,ly:2.3},{...P0,lq:4.3},{q:1.7,lat:.5,h:1.8,lq:5.2,ll:-8.6,ly:1.55},{q:-7.4,lat:3.4,h:2.3,lq:8.5,ll:-13,ly:4.9}];
 const mix=(a,b,k)=>a+(b-a)*k,sm=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
 let W=1,H=1,phone=false,narrow=false,focal=1,vx=0,vy=0;/* (vx,vy): where on the screen the camera's centre sits, so the scene clears the text */
 const size=()=>{W=innerWidth;H=innerHeight;phone=W<=1000;narrow=W/H<.75;r.setSize(W,H,false);cam.aspect=W/H;cam.fov=phone?46:50;focal=H/2/Math.tan(cam.fov*Math.PI/360);vx=phone?W/2:W/2+Math.min(460,W*.36)/2;vy=H*(phone?.36:.5);cam.setViewOffset(W,H,W/2-vx,H/2-vy,W,H);ocam.left=-W/H;ocam.right=W/H;ocam.updateProjectionMatrix()};
 size();addEventListener('resize',()=>{size();if(still)frame()});
 if(document.fonts){const go=()=>{labels.forEach(t=>t.redraw());if(still)frame()};Promise.all(['800 40px "Albert Sans"','700 40px "Nunito Sans"','800 40px "Baloo 2"'].map((f,i)=>document.fonts.load(f,i===2?'कभी Sharma':'Himanshu'))).then(go,()=>{});document.fonts.ready.then(go)}

 /* drag to look around; a click on the rickshaw sounds the horn */
 let mx=0,my=0,tmx=0,tmy=0,yaw=0,tyaw=0,pit=0,tpit=0,drag=null,honk=0;
 const free=e=>!(e.target.closest&&e.target.closest('.panel,nav,.dash,.tape,#guide,.coach,a,button,input,footer'));
 addEventListener('pointermove',e=>{tmx=e.clientX/W-.5;tmy=e.clientY/H-.5;if(drag&&e.pointerId===drag.id){tyaw=drag.yaw-(e.clientX-drag.x)/W*Math.PI*2;tpit=Math.max(-.4,Math.min(1,drag.pit+(e.clientY-drag.y)/H*1.6))}},{passive:true});
 addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button)return;if(!free(e))return;drag={x:e.clientX,y:e.clientY,yaw:tyaw,pit:tpit,id:e.pointerId,t:performance.now()};document.body.classList.add('dragging')});
 const ray=new T.Raycaster(),v2=new T.Vector2();
 const drop=e=>{if(drag&&e.type==='pointerup'&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6&&performance.now()-drag.t<400){v2.set(e.clientX/W*2-1,1-e.clientY/H*2);ray.setFromCamera(v2,cam);if(ray.intersectObject(body,true).length){api.onHorn();honk=1}}drag=null;document.body.classList.remove('dragging')};
 addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
 addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('input,textarea,#guide'))return;if(e.key==='ArrowLeft'){tyaw+=.35;e.preventDefault()}else if(e.key==='ArrowRight'){tyaw-=.35;e.preventDefault()}});

 /* ---------- every frame ---------- */
 const fresh=new Set([0]);/* stops where the battery has been swapped */
 const LOW=[0,14,18,11,16,9,13,17,12];
 const panels=rooms.map(e=>e.querySelector('.panel'));
 const cur={...VIEW[0]},P=new T.Vector3(),a1=new T.Vector3(),a2=new T.Vector3(),a3=new T.Vector3(),look=new T.Vector3(),UP=new T.Vector3(0,1,0);
 let facing=0,glide=0,lastNear=0,wallT=0,pos=0,prev=0,speed=0,first=true,swapT=-1,swapI=-1,out=0,t0=performance.now(),tl=t0,slow=0,nf=0;
 const bayAt=q=>{const i=Math.round(q/GAP);if(i<0||i>LAST)return 0;return sm(1-(Math.abs(q-stops[i])-.4)/13)};
 const latAt=q=>mix(LANE,BAY,bayAt(q));
 const arc=(a,b,h,k,o)=>{o.copy(a).lerp(b,k);o.y+=h*4*k*(1-k);return o};
 function pose(h,o){const si=o.sit||0;h.b.position.y=-.45*si;for(const k of [0,1]){h.thighs[k].rotation.x=-1.5*si;h.knees[k].rotation.x=1.45*si}
  h.arms[0].rotation.set(o.a||0,0,o.z||0);h.arms[1].rotation.set(o.a2===undefined?o.a||0:o.a2,0,-(o.z||0));h.fore[0].rotation.x=o.f||0;h.fore[1].rotation.x=o.f2===undefined?o.f||0:o.f2;h.fore[0].rotation.z=o.fz||0;h.fore[1].rotation.z=-(o.fz||0);h.head.rotation.x=o.nod||0;h.head.rotation.y=o.turn||0}
 function frame(dry){
  const now=performance.now(),dt=Math.min(.08,(now-tl)/1000),t=(now-t0)/1000;tl=now;
  const p=progress();hud(p);
  pos=still||first?p.pos:pos+(p.pos-pos)*Math.min(1,dt*5.5);if(Math.abs(p.pos-pos)>1.6)pos=p.pos+Math.sign(pos-p.pos)*.9;
  const q=pos*GAP,dq=q-prev;prev=q;speed+=((dt?dq/dt:0)-speed)*.2;
  const near=Math.min(LAST,Math.max(0,Math.round(pos))),off=Math.abs(q-stops[near]),parked=off<1.2&&!p.road;
  /* the rickshaw */
  at(q,latAt(q),0,P);at(q+.6,latAt(q+.6),0,a1);at(q-.6,latAt(q-.6),0,a2);const hd=Math.atan2(a1.x-a2.x,a1.z-a2.z);
  rick.position.copy(P);rick.rotation.y=hd;at(q+2.4,latAt(q+2.4),0,a1);at(q+1.2,latAt(q+1.2),0,a2);const st=Math.atan2(a1.x-a2.x,a1.z-a2.z)-hd;steer.rotation.y=st*2.4;bar.rotation.y=st*2.4;
  wheels.forEach(w=>w.rotation.x+=dq/.25);const run=Math.min(1,Math.abs(speed)/9);
  body.position.y=still?0:Math.sin(t*17)*.006*run+Math.sin(t*6.3)*.01*run+honk*.03*Math.sin(t*60);body.rotation.z=-st*.5*run;body.rotation.x=-Math.max(-.02,Math.min(.02,(dq/(dt||1)-speed)*.002));honk*=.88;
  /* the charge: it falls along the road, and is restored by a swap */
  const seg=p.road?p.i:near,f=p.road?Math.min(1,Math.max(0,pos-p.i)):0;let soc;
  if(p.road)soc=mix(100,LOW[p.i+1]||12,f);else soc=near===LAST?LOW[LAST]:fresh.has(near)?100:LOW[near];
  if(p.road&&swapI>=0){fresh.add(swapI);swapI=-1;swapT=-1}
  if(p.road)for(const k of [...fresh])if(k>p.i)fresh.delete(k);
  if(parked&&near!==LAST&&!fresh.has(near)&&swapI<0){if(still){fresh.add(near);swapped();soc=100}else{swapI=near;swapT=-.15}}
  batA.visible=true;batB.visible=false;batA.position.set(0,.55,-1.1);batA.rotation.set(0,0,0);let work=0;
  if(swapI>=0){
   swapT+=dt;const k=swapT/2.3;if(k>0){body.updateWorldMatrix(true,false);const bay=a1.set(0,.55,-1.1),outP=a2.set(0,.62,-1.85);
    const cabL=body.worldToLocal(at(stops[swapI]+KO[swapI]-1.6,-11.6,1.5,new T.Vector3()));
    work=sm(k/.12)*(1-sm((k-.86)/.14));
    const par=partners[swapI].g.position,rear=body.localToWorld(outP.clone()),hand=a3.set(par.x,0,par.z).lerp(rear,.26);hand.y=1.36;const hl=body.worldToLocal(hand.clone());
    /* out of the bay, through the partner's hands, into the cabinet; then a charged one comes back the same way */
    if(k<.12)batA.position.copy(bay).lerp(outP,sm(k/.12));else if(k<.3)arc(outP.clone(),hl,.12,sm((k-.12)/.15),batA.position);else if(k<.45)arc(hl,cabL,.35,sm((k-.3)/.15),batA.position);else batA.visible=false;
    if(k>.42){batB.visible=true;const o=new T.Vector3();if(k<.6)arc(cabL,hl,.35,sm((k-.43)/.15),o);else if(k<.83)arc(hl,outP.clone(),.12,sm((k-.64)/.18),o);else o.copy(outP).lerp(bay,sm((k-.83)/.14));body.localToWorld(o);batB.position.copy(o);batB.rotation.y=hd}
    soc=k<.82?LOW[swapI]:mix(LOW[swapI],100,sm((k-.86)/.14));batA.userData.set(LOW[swapI]);batB.userData.set(100);
    if(k>=1){fresh.add(swapI);swapI=-1;swapped()}}}
  if(swapI<0)batA.userData.set(soc);charge(soc);
  /* Himanshu: drives, waves at the first stop, gets down at the chai stall */
  const want=near===7&&!p.road&&off<1.5?1:0;out=still?want:out+(want-out)*Math.min(1,dt*3.2);const o=sm(out);
  if(o<.02){if(me.g.parent!==body){body.add(me.g)}me.g.position.set(0,.42,.16);me.g.rotation.set(0,0,0);const wave=near===0&&!p.road&&off<2;pose(me,{sit:1,a:-1.02,z:-.08,f:-.35,nod:wave?0:.03,turn:wave?-.32:Math.max(-.5,Math.min(.5,st*3)),a2:wave?-2.6-.0:undefined,f2:wave?-.35+Math.sin(t*7)*(still?0:.28):undefined})}
  else{if(me.g.parent!==s)s.add(me.g);const from=a1.set(0,.42,.16);body.localToWorld(from);const to=at(stops[7]+3.4,-6.9,.02,a2);me.g.position.copy(from).lerp(to,o);me.g.position.y=mix(from.y,to.y,o);const face=Math.atan2(cam.position.x-me.g.position.x,cam.position.z-me.g.position.z);me.g.rotation.y=hd+Math.atan2(Math.sin(face-hd),Math.cos(face-hd))*o;
   const na=sm((o-.6)/.4);pose(me,{sit:1-sm(o/.55),a:mix(-1.02,-.72,na),z:mix(0,.1,na),f:mix(-.35,-1.55,na),fz:mix(0,.62,na),nod:na*.08+Math.sin(t*1.6)*.015})}
  /* station partners hand over the battery; only stations close by are drawn */
  partners.forEach((h,i)=>{const d=Math.abs(q-stops[i])<115;h.g.visible=d;if(!d)return;const w=i===swapI?work:0,hi=near===i&&!p.road&&w<.05;pose(h,{a:w?-1.15*w:hi?-.2:0,f:w?-.5*w:hi?-.5+Math.sin(t*2.4)*.16:0,a2:w?-1.15*w:0,f2:w?-.5*w:0,nod:hi?Math.sin(t*2.8)*.04:0});if(w>.05){rick.localToWorld(a1.set(0,0,-1.9));const z=Math.atan2(a1.x-h.g.position.x,a1.z-h.g.position.z);h.g.rotation.y+=Math.atan2(Math.sin(z-h.g.rotation.y),Math.cos(z-h.g.rotation.y))*.16;return}
   const tgt=h.home+(hi?Math.atan2(Math.sin(Math.atan2(cam.position.x-h.g.position.x,cam.position.z-h.g.position.z)-h.home),Math.cos(Math.atan2(cam.position.x-h.g.position.x,cam.position.z-h.g.position.z)-h.home))*.6:0);h.g.rotation.y+=(tgt-h.g.rotation.y)*.1});
  zones.forEach((z,i)=>z.visible=q>stops[i]-210&&q<stops[i]+45);walls.forEach((w,i)=>w.g.visible=q>stops[i]-210&&q<stops[i]+45);
  spin.forEach((g,i)=>{const me=onWall[3]===i,k=g.userData.k*(me?[1.1,1.16,1.14,1.02][i]:.82);g.scale.setScalar(still||first?k:g.scale.x+(k-g.scale.x)*Math.min(1,dt*5));if(!still)g.rotation.y=(i?0:.9)+Math.sin(t*(me?1.1:.6)+i)*(me?.8:.35)});
  /* a long stop's wall flips over to the next poster */
  for(const i of [3,4]){const w=walls[i];if(!w.flip)continue;w.flip=Math.max(0,w.flip-dt*2.2);if(w.flip<.5&&onWall[i]!==w.to){onWall[i]=w.to;w.t.redraw()}w.p.scale.y=Math.max(.02,Math.abs(w.flip*2-1))}
  /* camera */
  const i0=Math.min(LAST,Math.floor(pos)),fr=pos-i0,i1=Math.min(LAST,i0+1),kA=sm(fr/.2),kB=sm((fr-.78)/.22),drv=kA*(1-kB);
  for(const k in DRIVE)cur[k]=mix(mix(VIEW[i0][k],DRIVE[k],kA),VIEW[i1][k],kB);
  if(phone){if(narrow)cur.lat-=.8*drv;cur.lat+=1.2*(1-drv);if(i0===0&&narrow){cur.q+=1.3*(1-kA);cur.ll-=2*(1-kA);cur.lat-=1.2*(1-kA)}}
  at(q+cur.q,cur.lat,cur.h,a1);at(q+cur.lq,cur.ll,cur.ly,look);
  let wx=phone?W/2:W/2+Math.min(460,W*.36)/2,wy=H*(phone?mix(.36,.51,drv):.5);
  /* the wall: once the battery is in, the camera turns to face it squarely and fits it into the free part of the screen */
  const wl=walls[near],pr=panels[near].getBoundingClientRect(),clean=document.body.classList.contains('clean');
  const gone=clean?1:sm(1-(pr.bottom-110)/(H*.3));
  facing=wl?glide:1;if(near!==lastNear){lastNear=near;glide=p.road&&p.i===near?1:0}
  const gw=!wl?0:p.road?(p.i===near?glide:0):(swapI<0&&fresh.has(near))||gone>.5?1:0;glide=still||first?gw:glide+(gw-glide)*Math.min(1,dt*2.6);
  const wk=wl?sm(glide)*(1-sm(Math.abs(pos-near)/.2)):0;
  if(wk>.001){
   const top=98,bot=H-84;let L=8,wide=10.9,tall=8.1,mid=3.95,x=0,bw,bh;
   if(phone){const close=(W-16)/wide<52;bw=W-16;bh=mix(H*.44-6,bot-top,gone);tall=mix(5.8,8.1,gone);mid=mix(WB+WH/2+.05,3.95,gone);
    if(close){wide=5.7;const sweep=mix(still?-1:-Math.cos(Math.max(0,t-wallT)*.42),Math.min(1,Math.max(-1,(H*.05-pr.bottom)/(H*.5)*2-1)),gone);x=Math.max(-1,Math.min(1,sweep*1.25))*2.5}}
   else{L=mix(pr.right+16,16,gone);bw=W-22-L;bh=bot-top}
   if(glide<.3)wallT=t;
   const k=Math.min(bw/wide,bh/tall),d=Math.min(16,focal/k);
   wl.g.updateMatrixWorld();wl.g.localToWorld(a2.set(x,mid,d+.05));wl.g.localToWorld(a3.set(x,mid,0));a1.lerp(a2,wk);look.lerp(a3,wk);
   wx=mix(wx,L+bw/2,wk);wy=mix(wy,top+bh/2,wk)}
  const ck=still||first?1:Math.min(1,dt*9);vx+=(wx-vx)*ck;vy+=(wy-vy)*ck;cam.setViewOffset(W,H,W/2-vx,H/2-vy,W,H);
  if(p.road&&!drag){tyaw*=.97;tpit*=.97}yaw+=(tyaw-yaw)*.12;pit+=(tpit-pit)*.12;mx+=(tmx-mx)*.05;my+=(tmy-my)*.05;
  if(Math.abs(yaw)>.002||Math.abs(pit)>.002){a2.copy(P);a2.y=1.4;a1.sub(a2).applyAxisAngle(UP,yaw);a1.y+=pit*6;a1.add(a2);look.sub(a2).applyAxisAngle(UP,yaw).add(a2);look.y-=pit*2;a1.y=Math.max(.7,a1.y)}
  if(!still&&!drag){a1.y-=my*.5;look.y+=my*.3;a1.add(a3.set(mx*.5,0,0))}
  if(first||still)cam.position.copy(a1);else cam.position.lerp(a1,Math.min(1,dt*12));if(first||still)cam.userData.l=look.clone();else cam.userData.l.lerp(look,Math.min(1,dt*12));cam.lookAt(cam.userData.l);
  /* everything else that moves */
  if(!still||first){traffic.forEach(v=>{v.q+=v.v*dt;if(v.q<-60)v.q+=SPAN;if(v.q>SPAN-60)v.q-=SPAN;at(v.q,v.lat,0,v.m.position);v.m.rotation.y=heading(v.q)+(v.v<0?Math.PI:0);const gap=v.q-q,by=Math.abs(gap-cur.q);v.m.visible=v.m.position.distanceTo(cam.position)>4.6&&Math.abs(gap)<240&&!(cur.lat>-1&&v.lat>0&&by<20)&&!(wk>.15&&Math.abs(v.q-wl.q)<26);});
   const tq=((t*17)%560)-120+Math.max(-40,q-180);cars.forEach((c,i)=>{const w=tq-i*12.1;at(w,MET,9.8,c.position);c.rotation.y=heading(w)});
   clouds.forEach((c,i)=>{c.position.x+=.015+(i%3)*.008;if(c.position.x>460)c.position.x=-460});kites.forEach(k=>{const u=k.userData;k.position.x=u.x+Math.sin(t*.5+u.a)*3;k.position.y=u.y+Math.sin(t*.8+u.a*2)*1.6;k.rotation.z=Math.sin(t*.9+u.a)*.4;k.lookAt(cam.position);k.rotateZ(Math.sin(t*.9+u.a)*.5)})}
  sky.position.copy(cam.position);sunSp.position.copy(cam.position).addScaledVector(glowDir,800);
  at(q+6,-4,0,a3);sun.target.position.copy(a3);sun.position.copy(a3).addScaledVector(lightDir,80);
  /* speech bubble over whoever is talking */
  const who=p.road||off>2||wk>.25?null:near===8?null:near===0||near===7?me:partners[near];
  if(who){who.head.getWorldPosition(a3);a3.y+=.34;a3.project(cam);const ok=a3.z<1&&Math.abs(a3.x)<1.02&&a3.y<.98&&a3.y>-.7;
   const text=near===0?'Namaste! Hop in.':near===7?'Ask me anything, over chai.':rooms[near].dataset.say;
   bubble(ok?{name:who===me?'Himanshu':'Your guide',text,x:(a3.x+1)/2*W,y:(1-a3.y)/2*H}:null)}else bubble(null);
  /* glare */
  a3.copy(cam.position).addScaledVector(glowDir,800).project(cam);const vis=a3.z<1?Math.max(0,1-Math.hypot(a3.x,a3.y)/1.5):0,ax=a3.x*W/H,ay=a3.y;
  flares.forEach(l=>{const k=l.userData.k;l.position.set(ax*(1-k),ay*(1-k),-.5);l.scale.setScalar(l.userData.z*2);l.material.opacity=l.userData.o*vis});
  if(dry===true){first=false;return}
  r.clear();r.render(s,cam);r.clearDepth();r.render(os,ocam);first=false;
  /* on slower machines, trade sharpness for smoothness */
  if(!still&&!api.hold&&++nf>30){slow=slow*.95+dt*.05;if(nf>110&&slow>.034&&ratio>.8){ratio=ratio>1.1?1:.75;r.setPixelRatio(ratio);size();if(ratio<1&&r.shadowMap.enabled){sun.castShadow=false}nf=0;slow=0}}
 }
 let raf=0;const loop=()=>{frame();raf=requestAnimationFrame(loop)};
 if(still){frame();addEventListener('scroll',()=>requestAnimationFrame(frame),{passive:true})}
 else if(!window.__hold){loop();document.addEventListener('visibilitychange',()=>{cancelAnimationFrame(raf);tl=performance.now();if(!document.hidden)loop()})}
 /* for the tutorial: turn the view, see whether the visitor is dragging it, and find the wall on screen */
 const turn=v=>{if(!drag){tyaw=v;if(v===0)tpit=0}if(still)frame()},dragged=()=>!!drag&&Math.abs(tyaw-drag.yaw)>.15;
 const wallBox=i=>{const w=walls[i];if(!w||facing<.97)return null;let l=1e9,t=1e9,r2=-1e9,b=-1e9;for(const [x,y] of [[-5.45,.1],[5.45,.1],[-5.45,7.9],[5.45,7.9]]){w.g.localToWorld(a3.set(x,y,0)).project(cam);const X=(a3.x+1)/2*W,Y=(1-a3.y)/2*H;l=Math.min(l,X);r2=Math.max(r2,X);t=Math.min(t,Y);b=Math.max(b,Y)}return {left:l,top:t,right:r2,bottom:b}};
 const show=(i,k)=>{const w=walls[i];if(!w||w.to===k)return;w.to=k;if(still||first){onWall[i]=k;w.t.redraw()}else if(!w.flip)w.flip=1;else if(w.flip<.5)w.flip=1-w.flip};
 return {show,turn,dragged,wallBox,frame,honk:()=>{honk=1},info:()=>{r.render(s,cam);return {calls:r.info.render.calls,triangles:r.info.render.triangles,textures:r.info.memory.textures}},jump:()=>{first=true;tl=performance.now()-16}};
};
