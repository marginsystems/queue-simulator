import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const V=(...a)=>new T.Vector3(...a),Q=()=>new T.Quaternion(),S=new T.Scene(),C=new T.PerspectiveCamera(48,1,.02,20),R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
document.body.append(R.domElement)
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap
const resize=()=>{C.aspect=innerWidth/innerHeight;C.fov=Math.max(45,Math.min(72,45/C.aspect));C.updateProjectionMatrix();R.setPixelRatio(Math.max(1.35,devicePixelRatio));R.setSize(innerWidth,innerHeight)}
onresize=resize;resize()
const man=new T.Group(),stage=new T.Group();S.add(man,stage)
function mesh(parent,g,m,x=0,y=0,z=0){let o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o}
const basic=color=>new T.MeshBasicMaterial({color}),std=(color,roughness=.7,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness})
function box(parent,x,y,z,w,h,d,m,r=0){return mesh(parent,r?new RoundedBoxGeometry(w,h,d,3,r):new T.BoxGeometry(w,h,d),m,x,y,z)}
function paint(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
function sign(x,y,z,w,h,draw,parent=stage){let m=basic(0xffffff);m.map=paint(1024,Math.round(1024*h/w),draw);return mesh(parent,new T.PlaneGeometry(w,h),m,x,y,z)}
const tubes=basic(0xf5ffff)
for(let x of [-2.4,0,2.4])for(let z of [-2.45,.62,3.3])for(let i of [-1,1])box(stage,x,2.78,z+i*.103,1.28,.033,.052,tubes)
for(let i=-1;i<=1;i++){
 let x=i*2.14
 sign(x,2.06,-3.282,.44,.276,c=>{c.fillStyle='#171917';c.fillRect(0,0,1024,650);c.textAlign='center';c.fillStyle='#ffe7a6';c.font='bold 475px Arial';c.shadowBlur=38;c.shadowColor='#ff9b35';c.fillText('0'+(2+i),512,490)})
 sign(x,2.59,-3.369,1.72,.3,c=>{c.fillStyle='#c5c8ac';c.fillRect(0,0,1024,190);c.fillStyle='#203731';c.textAlign='center';c.font='bold 90px Arial';c.fillText(['APPLICATIONS','COLLECTIONS','ENQUIRIES'][1+i],512,129)})
 sign(x-.84,1.72,-3.418,.31,.43,c=>{c.fillStyle='#dcd7bd';c.fillRect(0,0,1024,1500);c.fillStyle='#ae3721';c.fillRect(45,40,934,180);c.textAlign='center';c.fillStyle='#fff';c.font='bold 127px Arial';c.fillText('NOTICE',512,180);c.fillStyle='#48463b';for(let j=0;j<24;j++)if(j%7!=6)c.fillRect(100,310+j*42,700+110*Math.sin(j*22),16)})
}
const belt=std(0x283133),chrome=std(0x898e89,.32,.32)
for(let x of [-.88,.88])for(let z of [-2,0,2]){
 for(let [y,r,h,m] of [[.035,.17,.06,chrome],[.49,.031,.92,chrome],[.935,.051,.14,belt],[1.01,.052,.012,chrome]])mesh(stage,new T.CylinderGeometry(r,r*1.04,h,48),m,x,y,z)
 if(z!=2)box(stage,x,.937,z+1,.012,.063,2,belt)
}
const clip=(x)=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,sm=t=>clip(t)**2*(3-2*clip(t))
let B={},rest={},skins=[],lamp=new T.PointLight(0xbce7ff,0,.74),phone=new T.Group(),[rig,data]=human
for(let [k,[p,a]] of Object.entries(rig)){B[k]=new T.Bone();rest[k]=V(...a)}
for(let [k,[p]] of Object.entries(rig)){(B[p]||man).add(B[k]);B[k].position.copy(rest[k]).sub(rest[p]||V())}
man.updateMatrixWorld(true)
let skeleton=new T.Skeleton(Object.values(B))
const tl=new T.TextureLoader(),textures={}
async function setup(){
 await Promise.all(Object.keys(assets).filter(k=>k.endsWith('.webp')).map(async k=>{let t=await tl.loadAsync('data:image/webp;base64,'+assets[k]);t.anisotropy=8;if(k!='normal.webp')t.colorSpace=T.SRGBColorSpace;textures[k.split('.')[0]]=t}))
 let room=(await new GLTFLoader().parseAsync(Uint8Array.from(atob(assets['room.glb']),c=>c.charCodeAt(0)).buffer,'')).scene
 textures.room.flipY=false;room.traverse(o=>{if(o.isMesh){o.material=basic(0xffffff);o.material.map=textures.room}});stage.add(room)
 for(let [name,[pos,uv,ix,ids,weights,blink]] of Object.entries(data)){
  let g=new T.BufferGeometry(),m=std(0xffffff,name=='eye'?.23:name=='skin'?.56:.84);m.map=textures[name]
  if(name=='skin'){
   m.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 skinPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n skinPos=position;')
    shader.fragmentShader='varying vec3 skinPos;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
     vec3 p=skinPos;
     float x=abs(p.x);
     float stubble=smoothstep(.013,.04,p.z)*smoothstep(1.45,1.512,p.y)*(1.-smoothstep(1.537,1.563,p.y-.30*x))*(1.-smoothstep(.058,.072,x));
     float lip=1.-smoothstep(.84,1.15,length(vec2(p.x/.027,(p.y-1.547)/.013)));
     float pores=fract(sin(dot(floor(p*1200.),vec3(127.1,311.7,87.2)))*43758.545);
     diffuseColor.rgb*=1.+(pores-.5)*.07;
     diffuseColor.rgb*=mix(vec3(1.),vec3(.58,.68,.76)+.36*(pores-.5),stubble*(1.-lip));
     diffuseColor.rgb*=vec3(1.,.95,.945);
    `)
   }
  }
  if(name=='eye'){m.alphaTest=.35;m.color.set(0xcebfaf)}
  if(name=='coat'){m.normalMap=textures.normal;m.normalScale.set(.7,.7)}
  if(['hair','brow','lash'].includes(name)){m.side=T.DoubleSide;m.alphaTest=.025;m.transparent=true;m.depthWrite=false;m.opacity=name=='brow'?.68:name=='lash'?.49:1;if(name=='hair'){m.depthWrite=true;m.alphaTest=.32};m.color.set(0xae9986)}
  for(let [k,arr,n] of [['position',pos,3],['uv',uv,2],['skinIndex',ids,4],['skinWeight',weights,4]])g.setAttribute(k,k=='skinIndex'?new T.Uint16BufferAttribute(arr,n):new T.Float32BufferAttribute(arr,n))
  g.setIndex(ix);g.computeVertexNormals()
  let sums=new Map(),N=g.attributes.normal
  for(let i=0;i<N.count;i++){let key=pos.slice(i*3,i*3+3).join();if(!sums.has(key))sums.set(key,V());sums.get(key).add(V().fromBufferAttribute(N,i))}
  for(let i=0;i<N.count;i++)N.setXYZ(i,...sums.get(pos.slice(i*3,i*3+3).join()).normalize().toArray())
  g.morphTargetsRelative=true;g.morphAttributes.position=[new T.Float32BufferAttribute(blink,3)]
  let o=new T.SkinnedMesh(g,m);o.bind(skeleton);o.frustumCulled=false;o.castShadow=!['brow','lash','eye'].includes(name);o.receiveShadow=true;man.add(o);skins.push(o)
 }
 document.querySelector('#loading').remove();requestAnimationFrame(frame)
}
B.hand_r.add(phone)
box(phone,0,0,0,.077,.154,.012,std(0x252523,.38),.005).castShadow=true
box(phone,0,.048,-.007,.035,.045,.006,std(0x343634),.003)
for(let y of [.04,.056])mesh(phone,new T.CylinderGeometry(.007,.007,.004,24),std(0x111115,.2),0,y,-.011).rotation.x=1.57
sign(0,0,.0062,.069,.142,c=>{c.fillStyle='#adbfd0';c.fillRect(0,0,1024,2200);c.fillStyle='#304155';c.fillRect(0,0,1024,220);for(let j=0;j<7;j++){c.fillStyle=j%2?'#3471ac':'white';c.fillRect(j%2?340:60,350+j*227,610,174)}},phone)
phone.add(lamp);lamp.position.z=.055
const sh=probes.map(([z,y,rays])=>{let a=new T.SphericalHarmonics3()
 for(let [x,y,z,r,g,b] of rays){let f=[];T.SphericalHarmonics3.getBasisAt(V(x,y,z),f);f.forEach((v,i)=>a.coefficients[i].addScaledVector(V(r,g,b),v))}
 return a})
let light=new T.LightProbe(),key=new T.DirectionalLight(0xfff8ed,1.65)
S.add(light,key,key.target);key.position.set(.84,3,1.08);key.target.position.set(0,1.35,-.24);key.castShadow=true
Object.assign(key.shadow.camera,{left:-1,right:1,top:1.28,bottom:-1.28,near:.1,far:5});key.shadow.mapSize.set(2048,2048);key.shadow.normalBias=.001;key.shadow.bias=-.00015;key.shadow.radius=4
const shadow=mesh(S,new T.PlaneGeometry(5,5),new T.ShadowMaterial({opacity:.28}),0,.007,0);shadow.rotation.x=-Math.PI/2;shadow.receiveShadow=true
let t=0,last=0,dist=.97,goal=.97,look=0,pitch=0,angle=0,tilt=0,trigger=99,walk=0
const footer=document.querySelector('footer')
let enabled=false, round=0,score=0, stepped=false,caught=false
const soundButton=document.querySelector('#sound'),statusText=document.querySelector('#status')
const playing=new Set(),pools={}
function play(id,volume=.5,loop=false){
 if(!enabled)return
 let a=new Audio('data:audio/mpeg;base64,'+assets['audio/'+id+'.mp3'])
 a.loop=loop;a.volume=volume;playing.add(a)
 a.onended=()=>playing.delete(a)
 a.play().catch(()=>playing.delete(a))
}
function pick(prefix,n){
 if(!pools[prefix]?.length)pools[prefix]=Array.from({length:n},(_,i)=>i).sort(()=>Math.random()-.5)
 return prefix+pools[prefix].pop()
}
function toggle(){
 enabled=!enabled
 for(const a of playing)a.pause()
 playing.clear()
 if(enabled){play('room',.25,true);play('shop',.13,true);play('chime',.32)}
 soundButton.innerHTML='<kbd>M</kbd>'+(enabled?'Mute':'Sound')
}
soundButton.onclick=toggle
function events(prev){
 const crossed=n=>prev<n&&t>=n
 if(crossed(.65))play('buzz',.32)
 if(crossed(2.1)&&trigger===99)play(pick('pa',4),.49)
 if(crossed(4)&&trigger===99)play('steps',.45)
 if(crossed(Math.min(6.3,trigger)+1.5))play(pick('man',8),.8)
 if(crossed(11.7)&&round%2===0)play('chime',.27)
 statusText.textContent='Places  '+score+'   /   '+(caught?'Too close. Lost a place.':stepped?'Hold still.':t<4.55?'Wait for him to move':t<6.3?'Step now!':'Wait for the next gap')
}
function action(k){
 if(k=='m')toggle()
 if(k=='w'){
 play('steps',.32)
 if(!caught){
 if(t>=4.55&&t<6.3&&!stepped){score++;stepped=true}
 else{score--;caught=true}
 }
 }
 if(k=='r'){round=score=0;stepped=caught=false}

 if(k=='w'){goal=Math.max(.56,goal-.24);if(caught&&t<6.3)trigger=Math.min(trigger,t+.48)}
 if(k=='s')goal=Math.min(2.1,goal+.24)
 if(k=='r'){t=0;trigger=99;goal=dist=.97;look=pitch=0}
 if(k=='h')statusText.hidden=!footer.hidden,footer.hidden=!footer.hidden,footer.style.display=footer.hidden?'none':'flex'
}
onkeydown=e=>{if(!e.repeat)action(e.key.toLowerCase())}
;['step','back','again','hide'].forEach((id,i)=>document.getElementById(id).onclick=()=>action('wsrh'[i]))
let pointer
R.domElement.onpointerdown=e=>{pointer=[e.clientX,e.clientY,look,pitch];if(footer.hidden)action('h')}
onpointerup=()=>pointer=null
onpointermove=e=>{if(pointer){look=T.MathUtils.clamp(pointer[2]+(e.clientX-pointer[0])*.003,-1.3,1.3);pitch=T.MathUtils.clamp(pointer[3]+(e.clientY-pointer[1])*.002,-.45,1.15)}}
function aim(k,end,v){return Q().setFromUnitVectors(rest[end].clone().sub(rest[k]).normalize(),v.normalize())}
function pose(time,dt){
 let ramp=(a,d)=>sm((time-a)/d),sin=Math.sin
 let start=Math.min(6.3,trigger),a=time-start,turn=sm((a-.25)/1.15)-sm((a-5)/1.15),head=sm(a/.75)-sm((a-4.85)/1),check=(.2+.8*ramp(.25,1.12))*(1-ramp(4.62,1.1))*(1-sm(a/.75))
 let l=sm((Math.min(time,start)-4)/.6),r=sm((Math.min(time,start)-4.51)/.64);walk=.21*(l+r)
 dist=mix(dist,goal,1-Math.exp(-dt*6));angle=mix(angle,look,.12);tilt=mix(tilt,pitch,.12)
 let yaw=2.59+.41*ramp(3.8,1.2)-1.88*turn
 man.position.set(.018*sin(time*1.7)+.03*sin(l*3.14)-.03*sin(r*3.14),.005+.009*sin(l*3.14)+.009*sin(r*3.14),-walk);man.rotation.y=yaw
 const breath=.011*sin(2.3*time)
 B.pelvis.rotation.y=-.11-.08*turn;B.spine_01.rotation.set(.056+breath,-.11-.065*turn,0);B.spine_02.rotation.set(.056*check,-.12-.089*turn,.023*sin(time*1.7));B.spine_03.rotation.set(.08*check,-.1-.09*turn,0)
 B.neck_01.rotation.set(.24*check,-.088*check-.24*head,0)
 B.head.rotation.set(.37*check-.05+.044*head+.03*sin(time*3)*(1-head),-.16*check-.045*head,.052*head+.03*check,'YXZ')
 for(let side of ['l','r']){
 let s=side=='l'?1:-1,k=n=>n+'_'+side,up=k('upperarm'),lo=k('lowerarm'),hand=k('hand'),c=side=='r'?check:0
 let upper=aim(up,lo,V(s*(.29+.09*c),-1,.04+.36*c+.06*sin(time*2)))
 let fore=aim(lo,hand,V(s*(.05-.74*c),-.97+1.63*c,.19+.81*c))
 B[up].quaternion.copy(upper);B[lo].quaternion.copy(upper.clone().invert().multiply(fore))
 let palm=aim(hand,k('middle_01'),V(s*(.03-.64*c),-1+1.62*c,.19+.52*c))
 B[hand].quaternion.copy(fore.clone().invert().multiply(palm))
 for(let digit of ['index','middle','ring','pinky'])for(let j=1;j<=3;j++)B[k(digit+'_0'+j)].rotation.z=-s*(side=='r'?.54:.22)
 let hip=k('thigh'),knee=k('calf'),ankle=k('foot'),lift=sin((s==1?l:r)*Math.PI)
 B[hip].quaternion.copy(aim(hip,knee,V(.049*s,-1,.105+s*(l-r)*.22+lift*.17)))
 B[knee].quaternion.copy(B[hip].quaternion.clone().invert().multiply(aim(knee,ankle,V(.05*s,-1,-.09+s*(l-r)*.22-lift*.18))))
 B[ankle].quaternion.copy(B[knee].quaternion.clone().invert().multiply(B[hip].quaternion.clone().invert()))
 if(side=='r'){
 phone.position.copy(V(.026+.049*c,-.091+.165*c,.04+.054*c).applyQuaternion(palm.clone().invert()))
 phone.quaternion.copy(palm.clone().invert().multiply(Q().setFromEuler(new T.Euler(.14+.42*c,Math.PI-.28*c,0,'YXZ'))))
 }
 }
 let blink=Math.max(...[.22,2.85,4.98,start+.18,start+3.9].map(b=>Math.exp(-((time-b)**2)/.004)))
 skins.forEach(o=>o.morphTargetInfluences[0]=blink)
 lamp.intensity=.048*check
 let n=walk/.24,i=Math.floor(n)*2,j=n%1
 light.sh.copy(sh[i]).lerp(sh[i+2],j).lerp(new T.SphericalHarmonics3().copy(sh[i+1]).lerp(sh[i+3],j),.72)
 light.intensity=.36;key.intensity=2.35+.015*sin(time*70)-(time%5.7<.08?.42:0)
 let follow=.50*ramp(5.18,.97)*(1-sm((a-4.4)/1.75))
 if(start<6) follow=walk*ramp(5.2,1)
 C.position.set(dist*sin(angle),1.594+.002*sin(time*2)+.016*sin(follow*25),dist*Math.cos(angle)-follow)
 B.head.parent.updateWorldMatrix(true,false)
 const target=Q().setFromRotationMatrix(new T.Matrix4().lookAt(C.position,B.head.getWorldPosition(V()).add(V(0,.035,0)),V(0,1,0)))
 B.head.quaternion.slerp(B.head.parent.getWorldQuaternion(Q()).invert().multiply(target).multiply(Q().setFromEuler(new T.Euler(-.072,0,.029))),head*.995*sm((a-.04)/1.01))
 C.lookAt(0,1.39+.133*head,-walk);C.rotateX(-tilt)
}
const envScene=new T.Scene(),target=new T.WebGLRenderTarget(1,1,{samples:4,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
envScene.add(stage,light,key,key.target)
const fgLight=new T.LightProbe(),fgKey=new T.DirectionalLight()
fgKey.shadow=key.shadow;fgKey.target=key.target;fgKey.castShadow=true
fgKey.position.copy(key.position);fgKey.color.copy(key.color)
S.add(fgLight,fgKey)
key.castShadow=false
const quadScene=new T.Scene(), ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
const mat=new T.ShaderMaterial({uniforms:{tex:{value:target.texture},blur:{value:1}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
 varying vec2 v;uniform sampler2D tex;uniform float blur;
 void main(){
 vec3 col=textureLod(tex,v,blur).rgb;
 vec2 p=v-.5;
 col=col*(.90-.79*dot(p,p))*vec3(.91,1.,.975)+.004;
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`})
mesh(quadScene,new T.PlaneGeometry(2,2),mat)
R.autoClear=false
function render(){
 target.setSize(R.domElement.width,R.domElement.height)
 fgLight.sh.copy(light.sh);fgLight.intensity=light.intensity;fgKey.intensity=key.intensity
 R.setRenderTarget(target);R.clear();R.render(envScene,C);R.setRenderTarget(null);R.clear()
 mat.uniforms.blur.value=Math.max(.05,Math.log2(R.domElement.height/350)+.75-(dist-.95)*1.25-Math.abs(tilt))
 R.render(quadScene,ortho);R.clearDepth();R.render(S,C)
}

function frame(now){
 let dt=last?Math.min(.08,(now-last)/1000):0;last=now;const prev=t;t+=dt;if(t>13.4){t=0;trigger=99;round++;stepped=caught=false;goal=dist=.97}events(prev)
 R.domElement.style.opacity=(1-sm((t-13)/.25))*sm(t/.33)
 pose(t,dt);render();requestAnimationFrame(frame)
}
setup()
