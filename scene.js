import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {surface,paint,mesh,standard,basic,soft,shade,table,label,releaseTable} from './table.js'
import {colors} from './public/art.js'

const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
const canvas=renderer.domElement
canvas.id='webgl'
canvas.setAttribute('aria-hidden','true')
document.body.prepend(canvas)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(25,1,.2,85)
const lights=new RoomEnvironment()
const pmrem=new T.PMREMGenerator(renderer)
scene.environment=pmrem.fromScene(lights,.03).texture
scene.environmentIntensity=.57
lights.dispose();pmrem.dispose()
const light=new T.DirectionalLight(0xfff3dc,2.18)
light.position.set(-4,5,8)
scene.add(light,new T.HemisphereLight(0xfffcf3,0xe2ba98,.85))
const fill=new T.DirectionalLight(0xd4eeff,.85)
fill.position.set(6,-3,4);scene.add(fill)
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const orbs=[],textures=new Map(),nodes=new Map(),moving=[]
const paper=['#ffb59f','#a9dbfa','#c1c8da','#ffc2df','#ffe694']
const edge=['#ecb153','#8ac8dc','#9fbbaa','#b48efe','#ffca6a']
const circle=(c,x,y,r,f)=>{c.beginPath();c.arc(x,y,r,0,6.29);c.fillStyle=f;c.fill()}
function enamel(i){
 const c=surface(512,256)
 c.fillStyle=colors[i];c.fillRect(0,0,512,128)
 c.fillStyle=i===4?'#ffdc43':i===3?'#ffe3f7':'#f8fafc';c.fillRect(0,128,512,128)
 if(i===1||i===2){
  c.fillStyle=i===1?'#ff3531':'#ffca0a'
  for(const x of [88,168])c.fillRect(x-11,24,22,87)
 }
 if(i===3){c.fillStyle='#fff';c.font='bold 48px sans-serif';c.fillText('♥',109,100)}
 if(i===4){
  c.strokeStyle='#167acb';c.lineWidth=19
  c.beginPath();c.moveTo(50,66);c.lineTo(205,186);c.moveTo(206,66);c.lineTo(50,186);c.stroke()
 }
 if(i===5){
  circle(c,65,75,34,'#f953ac');circle(c,191,75,34,'#f953ac')
  c.fillStyle='white';c.textAlign='center';c.font='900 40px sans-serif';c.fillText('M',128,98)
 }
 c.fillStyle='#111a2a';c.fillRect(0,119,512,18)
 const texture=new T.CanvasTexture(c.canvas)
 texture.colorSpace=T.SRGBColorSpace
 return texture
}
for(let i=0;i<6;i++){
 const group=new T.Group()
 group.add(new T.Mesh(new T.SphereGeometry(.47,64,36),new T.MeshStandardMaterial({map:enamel(i),roughness:.26,metalness:.09})))
 for(const [r,z,color] of [[.177,.445,0x0c1323],[.112,.48,0xdde6ef],[.078,.508,0xffffff]]){
  const knob=new T.Mesh(new T.CylinderGeometry(r,r,.044,48),new T.MeshPhongMaterial({color,shininess:85}))
  knob.rotation.x=Math.PI/2;knob.position.z=z;group.add(knob)
 }
 orbs.push(group)
}
const imgcache={}
function img(path){
 if(!imgcache[path]){
  const i=new Image()
  imgcache[path]=new Promise((resolve,reject)=>{i.onload=()=>resolve(i);i.onerror=reject})
  i.src=path
 }
 return imgcache[path]
}
function disk(c,i,x,y,r){
 c.save();c.translate(x,y);c.rotate(-.28);c.scale(r/50,r/50)
 circle(c,0,0,50,'#142338')
 circle(c,0,0,45,i===4?'#ffd339':'#fff')
 c.beginPath();c.arc(0,0,45,Math.PI,2*Math.PI);c.fillStyle=colors[i];c.fill()
 if(i===1||i===2){
  c.fillStyle=i===1?'#ff393a':'#ffcf32'
  c.fillRect(-30,-34,13,27);c.fillRect(17,-34,13,27)
 }
 if(i===3){c.fillStyle='white';c.font='bold 35px Arial';c.textAlign='center';c.fillText('♥',0,-11)}
 if(i===4){
  c.lineWidth=14;c.strokeStyle='#1874ca';c.beginPath();c.moveTo(-30,-30);c.lineTo(30,30);c.moveTo(-30,30);c.lineTo(30,-30);c.stroke()
 }
 c.fillStyle='#142338';c.fillRect(-48,-5,96,10)
 circle(c,0,0,19,'#142338');circle(c,0,0,11,'#fff')
 c.restore()
}
const radians=T.MathUtils.degToRad
const shape=new T.Shape()
const W=.5,H=2/3,R=.061
shape.moveTo(-W+R,-H);shape.lineTo(W-R,-H);shape.quadraticCurveTo(W,-H,W,-H+R);shape.lineTo(W,H-R);shape.quadraticCurveTo(W,H,W-R,H);shape.lineTo(-W+R,H);shape.quadraticCurveTo(-W,H,-W,H-R);shape.lineTo(-W,-H+R);shape.quadraticCurveTo(-W,-H,-W+R,-H)
const slab=new T.ExtrudeGeometry(shape,{depth:.016,bevelThickness:.006,bevelSize:.006,bevelSegments:2})
const face=new T.ShapeGeometry(shape)
const uv=face.attributes.uv,pos=face.attributes.position
for(let i=0;i<pos.count;i++)uv.setXY(i,pos.getX(i)+.5,pos.getY(i)*.75+.5)
function rounded(c,x,y,w,h,r,col){
 c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function stamp(c,x,y,r,ink){
 c.save();c.translate(x,y);c.rotate(-.28)
 c.lineWidth=r*.115;c.strokeStyle=ink
 c.beginPath();c.arc(0,0,r*.95,0,2*Math.PI);c.stroke()
 c.beginPath();c.moveTo(-r,0);c.lineTo(-r*.33,0);c.moveTo(r*.33,0);c.lineTo(r,0);c.stroke()
 c.beginPath();c.arc(0,0,r*.325,0,2*Math.PI);c.stroke()
 circle(c,0,0,r*.14,ink);c.restore()
}
function reverse(t,count){
 const key='back'+t+'/'+count
 if(textures.has(key))return textures.get(key)
 const c=surface(450,600),tint=['#ffdf90','#d4edff','#cbf3d9','#ddd1ff','#ffe298'][t]
 const bg=c.createLinearGradient(40,10,420,560)
 bg.addColorStop(0,['#59408c','#2c7bae','#257d66','#503385','#906124'][t])
 bg.addColorStop(1,['#231942','#0c365d','#09453e','#211043','#68361a'][t])
 c.fillStyle=bg;c.fillRect(0,0,450,600)
 c.strokeStyle='#ffffff19';c.lineWidth=1.5
 for(let j=-600;j<1200;j+=26){
   c.beginPath();c.moveTo(j,0);c.lineTo(j+600,600);c.moveTo(j,0);c.lineTo(j-600,600);c.stroke()
 }
 c.strokeStyle=tint
 for(const margin of [13,24]){
  c.lineWidth=margin===13?5:1.8
  c.beginPath();c.roundRect(margin,margin,450-margin*2,600-margin*2,23);c.stroke()
 }
 c.textAlign='center';c.font='52px system-ui'
 c.fillStyle=tint;c.fillText('★'.repeat(Math.max(1,3-t)),225,113)
 c.lineWidth=3
 for(let j=0;j<2;j++){
  c.beginPath();c.arc(225,302,134+j*21,0,Math.PI*2)
  c.setLineDash(j?[3,10]:[]);c.stroke()
 }
 c.setLineDash([])
 for(const dx of [-1,1])for(const dy of [-1,1]){
  c.save();c.translate(225+dx*172,300+dy*247);c.rotate(.785);c.fillRect(-12,-12,24,24);c.restore()
 }
 stamp(c,225,302,105,tint)
 c.font='800 74px Arial';c.fillText(count,225,548)
 const texture=paint(c)
 textures.set(key,texture)
 return texture
}
function faceOf(el){
 const id=el.dataset.art,bonus=+el.dataset.gain,t=+el.dataset.tier
 const title=el.querySelector('.caption>b').textContent
 const score=el.querySelector('.points')?.textContent||''
 const cost=[...el.querySelectorAll('.chip')].map(ch=>[+ch.querySelector('use').getAttribute('href').at(-1),ch.textContent])
 const crop=el.querySelector('svg.retro')?.getAttribute('viewBox')
 const key=JSON.stringify([id,bonus,cost,score,title,crop])
 if(textures.has(key))return textures.get(key)
 const task=img(crop?'/art/table.png':'/art/mon'+id+'.webp').then(pic=>{
  const c=surface(450,600),gradient=c.createLinearGradient(0,0,290,454)
  gradient.addColorStop(0,'#fffdf8');gradient.addColorStop(1,paper[bonus])
  c.fillStyle=gradient;c.fillRect(0,0,450,600)
  circle(c,225,233,161,'#ffffff6b')
  if(crop){
   c.imageSmoothingEnabled=false
   const [x,y,w,h]=crop.split(' ').map(Number)
   c.save();c.beginPath();c.arc(225,232,143,0,6.29);c.clip()
   c.drawImage(pic,x,y,w,h,82,89,286,286);c.restore()
  }else{
   const scale=Math.min(372/pic.width,373/pic.height)
   const w=pic.width*scale,h=pic.height*scale
   c.globalCompositeOperation='multiply'
   c.drawImage(pic,(450-w)/2,226-h/2,w,h)
   c.globalCompositeOperation='source-over'
  }
  c.textAlign='center'
  if(score){
    rounded(c,12,14,127,83,32,'#122039')
    c.font='bold 53px system-ui';c.fillStyle='#ffc655';c.fillText('★',45,77)
    c.font='900 73px Arial';c.fillStyle='#fff';c.fillText(score,103,81)
  }
  disk(c,bonus,384,65,51)
  if(t===3){
    c.fillStyle='#132137';c.font='900 46px Arial';c.fillText('×2',394,156)
  }
  c.fillStyle='#102239';c.font='850 60px "PingFang SC",system-ui';c.fillText(title,225,461,411)
  c.fillStyle='#fffdf4';c.fillRect(0,478,450,122)
  c.fillStyle='#54432866';c.fillRect(0,478,450,2)
  c.font='900 74px Arial';c.fillStyle='#0b1b36'
  cost.forEach(([i,n],j)=>{
    const x=225+(j-(cost.length-1)*.5)*139
    disk(c,i,x-25,539,40);c.fillText(n,x+39,566)
  })
  const texture=paint(c)
  texture.minFilter=T.LinearMipmapNearestFilter
  return texture
 })
 textures.set(key,task)
 const active=[...nodes.values()]
 if(textures.size>72){
  for(const [k,v] of textures){
    if(active.some(n=>n.task===v||n.back===v))continue
    textures.delete(k);Promise.resolve(v).then(t=>t.dispose());break
  }
 }
 return task
}
const shadowMap=soft(256,320,18,22,28)
const cardPaper=standard(0xfff7dc,.6)
const band=standard(0x9e7950,.45)
const accent=standard(0xffcf6a,.32,.42)
function pile(parent){
 const p=new T.Group()
 for(let i=0;i<7;i++){
  const card=mesh(p,slab,i%2===0?cardPaper:band,Math.sin(i*4)*.007,.007*Math.cos(i*2),.027*i)
  card.rotation.z=Math.sin(i)*.009
 }
 parent.add(p)
 return p
}
function cardboard(){
 const group=new T.Group()
 const body=mesh(group,slab,cardPaper)
 const picture=mesh(group,face,basic(null),0,0,.0225)
 picture.scale.setScalar(.984)
 const trim=mesh(group,face,accent,0,0,.0222)
 const back=mesh(group,face,basic(null),0,0,-.0065)
 back.rotation.y=Math.PI
 const glint=mesh(group,face,new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{sweep:{value:-1}},
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 v;uniform float sweep;void main(){float a=abs(v.x+.35*v.y-sweep);gl_FragColor=vec4(1.,.98,.89,.17*(1.-smoothstep(.0,.2,a))*smoothstep(.2,.36,v.y));}'
 }),0,0,.023)
 return {group,body,picture,backFace:back,trim,glint}
}
function create(key,kind,idx){
 const isBall=kind==='ball',isPile=kind==='pile'
 const n=isBall?{group:orbs[idx].clone()}:cardboard()
 Object.assign(n,{kind,idx,isBall,isPile,lift:0,rx:0,ry:0})
 if(!isBall){
   n.pile=pile(scene)
   n.shadow=shade(scene,0,0,.007,1.29,1.63,.65,shadowMap)
   n.highlight=mesh(scene,face,new T.MeshBasicMaterial({color:0x63ffce}),0,0,.011)
   n.highlight.scale.set(1.069,1.054,1)
 }
 scene.add(n.group);nodes.set(key,n)
 return n
}
function release(n){
 scene.remove(n.group)
 if(!n.isBall){
   scene.remove(n.shadow,n.highlight,n.pile)
   for(const m of [n.picture,n.backFace,n.glint,n.highlight,n.shadow])m.material.dispose()
 }
}
const desktop={w:8.64,h:7.17,bank:-2.49,step:1.217}
const portrait={w:6.48,h:8.56,bank:-3.25,step:.832}
let view,board,frame=0,dirty=false,angle=Number(localStorage.tableAngle??29),pan=0,zoom=1
let pitch=angle,yaw=0,scale=1,focusX=0,focusY=0,targetX=0,targetY=0
const v3=(x,y,z)=>new T.Vector3(x,y,z)
function build(){
 const {w,h,bank,step}=view
 if(board)releaseTable(board)
 board=table(w,h,bank,step)
 scene.add(board)
 if(view===desktop){
   for(const [y,txt] of [[2.667,'传 说'],[.54,'稀 有']])label(board,3.21,y,.97,.28,txt)
 }else{
   label(board,-2.06,-1.71,.94,.31,'传 说')
   label(board,2.06,-1.71,.94,.31,'稀 有')
 }
}
function refreshCard(n,el){
 const t=+el.dataset.tier
 const count=n.isPile?+el.querySelector('strong').textContent:t>=3?+el.parentElement.querySelector('small').textContent.match(/\d+/)[0]:0
 const height=count?Math.min(.34,.07+count*.009):0
 n.group.visible=true
 n.pile.visible=count>0
 n.pile.scale.set(n.w,n.w,height/.189)
 n.pile.position.set(n.x,n.y,.014)
 n.pile.rotation.z=n.roll
 n.z=height+.025
 n.highlight.visible=el.classList.contains('can')
 n.highlight.position.set(n.x,n.y,.015)
 n.highlight.rotation.z=n.roll
 n.highlight.scale.set(1.068*n.w,1.056*n.w,1)
 n.shadow.rotation.z=n.roll
 n.back=reverse(t,n.isPile?count:'')
 n.backFace.material.map=n.back
 n.trim.material=n.isPile?accent:cardPaper
 if(n.isPile){
   n.picture.material.map=n.back
   n.picture.material.needsUpdate=true
   n.group.visible=count>0
   return
 }
 const task=faceOf(el)
 if(task===n.task){
   if(n.ready)el.dataset.ready='true'
   return
 }
 const reveal=Boolean(n.task)
 n.task=task;n.ready=false
 n.picture.material.map=n.back;n.picture.material.needsUpdate=true
 task.then(tex=>{
  if(n.task!==task)return
  n.ready=true
  n.el.dataset.ready='true'
  n.picture.material.map=tex;n.picture.material.needsUpdate=true
  if(reveal&&!reduce.matches)n.flip=performance.now()
  wake()
 }).catch(()=>fallback())
}
function layout(){
 dirty=false
 const active=document.querySelector('.board')
 canvas.hidden=!active
 document.body.classList.toggle('tabletop',!!active)
 if(!active)return
 const w=innerWidth,h=innerHeight
 if(canvas.clientWidth!==w||canvas.clientHeight!==h||canvas.dataset.dpr!==String(devicePixelRatio)){
   renderer.setPixelRatio(Math.min(Math.max(1.5,devicePixelRatio),2,2600/Math.max(w,h)))
   renderer.setSize(w,h)
   canvas.dataset.dpr=devicePixelRatio
 }
 const layout=w/h<.96?portrait:desktop
 if(view!==layout){view=layout;build()}
 const small=view===portrait,keep=new Set()
 function update(el,kind,i,x,y,size,roll=0){
  const key=kind+i
  const n=nodes.get(key)||create(key,kind,i)
  Object.assign(n,{el,x,y,w:size,roll})
  if(n.isBall){
    n.z=.145+size*.39
    n.el.classList.add('model')
    n.el.querySelector('.orb').style.visibility='hidden'
  }else{
    el.dataset.tier=kind==='pile'?i:el.dataset.tier
    refreshCard(n,el)
    if(kind==='card')el.classList.add('rendered')
  }
  keep.add(key)
 }
 const step=small?1.117:1.283
 const start=small?-1.50:-1.925
 const firstY=small?3.0:2.245
 const line=small?1.54:1.566
 const spins=[-.009,.012,-.02,.009,.016,-.011,.006,-.018,-.02,.012,-.009,.019]
 let slot=0
 for(const el of document.querySelector('.market').children){
   if(el.matches('.stack')){
     const i=slot/4
     update(el,'pile',i,small?-2.364:-3.234,firstY-i*line-.09,small ? .56:.95,-.018)
   }else{
     if(el.matches('.card'))update(el,'card',slot,start+slot%4*step,firstY-Math.floor(slot/4)*line,small ? .985:1.073,spins[slot])
     slot++
   }
 }
 document.querySelectorAll('.special>div').forEach((div,i)=>{
  const el=div.querySelector('.card')
  if(el)update(el,'card',12+i,small?(i ? .72:-.72):3.21,small?-1.75:1.63-2.118*i,small ? .935:1.015,i?-.025:.02)
 })
 document.querySelectorAll('.token').forEach((el,i)=>update(el,'ball',i,(i-2.5)*view.step,view.bank,small ? .655:.837))
 for(const [k,n] of nodes)if(!keep.has(k)){release(n);nodes.delete(k)}
}
// Frame the solid table after perspective division. Off-axis projection keeps
// the centre of interest fixed when the user changes elevation or window size.
function project(x,y,z){
 const p=v3(x,y,z).project(cam)
 return [(p.x+1)*innerWidth*.5,(1-p.y)*innerHeight*.5]
}
function camera(){
 const region=document.querySelector('.playfield').getBoundingClientRect()
 const angle=radians(pitch*(view===portrait ? .68:1)),a=radians(yaw)
 const target=v3(focusX,focusY,0)
 cam.position.set(Math.sin(a)*Math.cos(angle),-Math.sin(angle),Math.cos(a)*Math.cos(angle)).multiplyScalar(18.65).add(target)
 cam.lookAt(target);cam.updateMatrixWorld()
 cam.aspect=innerWidth/innerHeight;cam.zoom=1;cam.updateProjectionMatrix()
 let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity
 const ww=view.w*.5,hh=view.h*.5
 for(const x of [-ww,ww])for(const y of [-hh,hh])for(const z of [-.45,.16]){
   const p=v3(x+target.x,y+target.y,z).project(cam)
   minX=Math.min(minX,p.x);maxX=Math.max(maxX,p.x)
   minY=Math.min(minY,p.y);maxY=Math.max(maxY,p.y)
 }
 const magnify=1+(scale-1)*(view===portrait ? .44:.15)
 cam.zoom=Math.min(2*region.width/innerWidth/(maxX-minX),2*region.height/innerHeight/(maxY-minY))*magnify
 cam.updateProjectionMatrix()
 const dx=(2*region.left+region.width)/innerWidth-1,dy=1-(2*region.top+region.height)/innerHeight
 cam.projectionMatrix.elements[8]=cam.zoom*(maxX+minX)/2-dx
 cam.projectionMatrix.elements[9]=cam.zoom*(maxY+minY)/2-dy
 cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
}
function pin(n){
 const {x,y,w,z,el,roll}=n
 let r,l,t,b
 if(n.isBall){
   const [a,c]=project(x,y,z),rad=w*innerHeight*cam.projectionMatrix.elements[5]/4/(-v3(x,y,z).applyMatrix4(cam.matrixWorldInverse).z)
   l=a-rad;t=c-rad;r=a+rad;b=c+rad
 }else{
   const corners=[]
   for(const u of [-.5,.5])for(const v of [-H,H])corners.push(project(x+w*(u*Math.cos(roll)-v*Math.sin(roll)),y+w*(u*Math.sin(roll)+v*Math.cos(roll)),z+.022))
   const xs=corners.map(c=>c[0]),ys=corners.map(c=>c[1])
   l=Math.min(...xs);r=Math.max(...xs);t=Math.min(...ys);b=Math.max(...ys)
   el.style.clipPath='polygon('+[0,1,3,2].map(i=>((xs[i]-l)*100/(r-l))+'% '+((ys[i]-t)*100/(b-t))+'%').join(',')+')'
 }
 Object.assign(el.style,{left:l+'px',top:t+'px',width:(r-l)+'px',height:(b-t)+'px'})
}
let over=null,dx=0,dy=0,drag=null,broken=false,dragged=false
const clamp=T.MathUtils.clamp
function controls(){
 const badge=document.querySelector('#perspective')
 if(badge)badge.textContent=angle<2?'斜视':'俯视'
 document.querySelector('[data-action="zoom"]')?.setAttribute('aria-pressed',String(zoom>1))
 document.body.classList.toggle('zoomed',zoom>1)
}
export function viewpoint(action){
 if(action==='top'){
   angle=angle<2?29:0;pan=0;zoom=1;targetX=targetY=0
 }else if(action==='zoom'){
   zoom=zoom===1?2:1;targetX=targetY=0
 }else if(action==='reset'){
   angle=29;pan=0;zoom=1;targetX=targetY=0
 }
 localStorage.tableAngle=angle
 controls();wake()
}
document.addEventListener('pointerdown',e=>{
 if(!e.isPrimary)return
 dragged=false
 if(!view||!document.body.classList.contains('tabletop')||e.button!==0)return
 const handle=e.target.closest('.playfield,.board .card,.board .token')
 if(!handle)return
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,angle,pan,targetX,targetY}
 handle.setPointerCapture(e.pointerId)
})
document.addEventListener('click',e=>{
 if(!dragged||!e.detail)return
 dragged=false
 e.preventDefault();e.stopImmediatePropagation()
},true)
document.addEventListener('pointermove',e=>{
 if(drag&&drag.id===e.pointerId){
   const x=e.clientX-drag.x,y=e.clientY-drag.y
   if(!dragged&&Math.hypot(x,y)<7)return
   dragged=true;over=null;document.body.classList.add('rotating')
   if(zoom>1){
    const unit=2*cam.position.distanceTo(v3(focusX,focusY,0))/(innerHeight*cam.projectionMatrix.elements[5])
    targetX=clamp(drag.targetX-x*unit,-1.6,1.6);targetY=clamp(drag.targetY+y*unit,-1.6,1.6)
   }else{
    pan=clamp(drag.pan+x*.105,-30,30);angle=clamp(drag.angle+y*.155,0,58)
   }
   controls();wake();return
 }
 if(e.pointerType==='touch'||reduce.matches)return
 const el=e.target.closest('.board .card,.token')
 if(el===over&&!el)return
 over=el
 if(el){
  const r=el.getBoundingClientRect()
  dx=(e.clientX-r.x)/r.width-.5;dy=(e.clientY-r.y)/r.height-.5
 }
 wake()
})
function stop(e){
 if(drag?.id!==e.pointerId)return
 drag=null;document.body.classList.remove('rotating')
}
document.addEventListener('pointerup',stop)
document.addEventListener('pointercancel',stop)
document.addEventListener('lostpointercapture',stop)
document.addEventListener('pointerleave',()=>{over=null;wake()})
document.addEventListener('dblclick',e=>{if(e.target.closest('.playfield'))viewpoint('reset')})
window.addEventListener('resize',sync)
function fallback(){
 broken=true
 document.body.classList.remove('tabletop')
 document.querySelectorAll('.rendered,.model,.market .stack').forEach(el=>{
   el.removeAttribute('style');el.classList.remove('rendered','model')
   el.querySelector('.orb')?.style.removeProperty('visibility')
 })
 canvas.hidden=true
}
canvas.addEventListener('webglcontextlost',fallback)
canvas.addEventListener('webglcontextrestored',()=>{broken=false;sync()})
function wake(){if(!frame&&!broken)frame=requestAnimationFrame(draw)}
export function sync(){
 if(!document.querySelector('.board')){
   canvas.hidden=true;document.body.classList.remove('tabletop')
   return
 }
 dirty=true;wake()
}
export function motion(e,me){
 if(reduce.matches||broken||!view)return
 const dest=document.querySelectorAll('.player .avatar')[e.index===me?0:e.index<me?e.index+1:e.index]?.getBoundingClientRect()
 if(!dest)return
 const finish=v3((dest.x+dest.width/2)*2/innerWidth-1,1-(dest.y+dest.height/2)*2/innerHeight,0).unproject(cam)
 const dir=finish.sub(cam.position).normalize()
 const end=cam.position.clone().addScaledVector(dir,(1.25-cam.position.z)/dir.z)
 const send=(n,delay)=>{
  if(!n?.group.visible)return
  const m=n.group.clone()
  if(!n.isBall){
    // Keep this instance's face independent of the next deal.
    m.children[1].material=n.picture.material.clone()
    m.children[4].visible=false
  }
  scene.add(m)
  moving.push({m,start:performance.now()+delay,from:n.group.position.clone(),end,w:n.w,b:n.isBall})
 }
 if(e.take)e.take.forEach((k,i)=>send(nodes.get('ball'+k),i*65))
 if(e.art!=null)send([...nodes.values()].find(n=>n.el.dataset.art===String(e.art)),0)
 wake()
}
function approach(current,target){
 if(reduce.matches||Math.abs(current-target)<.001)return target
 wake()
 return current+(target-current)*.236
}
function draw(now){
 frame=0
 if(!document.querySelector('.board')||broken)return
 let pinTargets=dirty
 if(dirty){layout();controls()}
 if(pitch!==angle||pan!==yaw||zoom!==scale||focusX!==targetX||focusY!==targetY){
   pitch=approach(pitch,angle);yaw=approach(yaw,pan);scale=approach(scale,zoom)
   focusX=approach(focusX,targetX);focusY=approach(focusY,targetY)
   pinTargets=true
 }
 if(pinTargets)camera()
 for(const n of nodes.values()){
  if(pinTargets)pin(n)
  const hover=n.el===over&&!n.isPile
  const chosen=n.el.classList.contains('picked')
  const lift=hover?1:chosen ? .76:0
  n.lift=approach(n.lift,lift);n.rx=approach(n.rx,hover?dy*.32:0);n.ry=approach(n.ry,hover?dx*.34:0)
  const {group,w}=n
  group.scale.setScalar(w*(1+n.lift*.082))
  group.position.set(n.x,n.y,n.z+n.lift*.24)
  group.rotation.set(n.rx+(n.isBall ? .29+radians(pitch)*(view===portrait ? .68:1):0),n.ry+(n.isBall?n.lift*.35-.06 + radians(yaw):0),n.isBall ? .28+n.lift*.5:n.roll)
  if(!n.isBall){
    if(n.flip){
      const u=Math.min(1,Math.max(0,(now-n.flip)/540))
      group.rotation.y+=Math.PI*(1-u)**2
      group.position.z+=.72*Math.sin(u*Math.PI)+.16*(1-u)
      group.position.x+=.32*(1-u)
      if(u===1)n.flip=0
      wake()
    }
    n.shadow.position.set(n.x+n.z*.18+.023+n.lift*.1,n.y-n.z*.15-.026-n.lift*.095,.006)
    n.shadow.scale.setScalar(w*(1+.06*n.lift))
    n.shadow.material.opacity=.53-.19*n.lift
    n.glint.material.uniforms.sweep.value=n.lift<.02?-1:(n.ry*3.2+.64)*n.lift
  }
 }
 for(let i=moving.length-1;i>=0;i--){
   const v=moving[i],u=Math.max(0,(now-v.start)/690),a=Math.sin(u*Math.PI)
   if(u>=1){
    scene.remove(v.m)
    if(!v.b)v.m.children[1].material.dispose()
    moving.splice(i,1);continue
   }
   const k=u*u*(3-2*u)
   v.m.position.lerpVectors(v.from,v.end,k)
   v.m.position.z+=a*1.95+.05
   v.m.rotation.set(a*.5,v.b?u*6:a*.68,u*(v.b?7:1))
   v.m.scale.setScalar(v.w*(1-.97*u*u+a*.08))
   wake()
 }
 renderer.render(scene,cam)
}
