import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

export function surface(w,h){
 const a=document.createElement('canvas')
 a.width=w;a.height=h
 return a.getContext('2d')
}
export function paint(c){
 const map=new T.CanvasTexture(c.canvas)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 return map
}
export function mesh(root,geo,mat,x=0,y=0,z=0){
 const m=new T.Mesh(geo,mat);m.position.set(x,y,z);root.add(m);return m
}
export const standard=(color,roughness=.46,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra})
export const brass=standard(0xeabe72,.32,.8)
const dark=standard(0x301c19,.45),black=standard(0x100f13,.75),inset=standard(0x42281d,.45)
export const basic=map=>new T.MeshBasicMaterial({map})
export function box(parent,w,h,d,r,mat,x,y,z){
 return mesh(parent,new RoundedBoxGeometry(w,h,d,3,r),mat,x,y,z)
}
export function disc(parent,rad,d,mat,x,y,z){
 const m=mesh(parent,new T.CylinderGeometry(rad,rad,d,64),mat,x,y,z)
 m.rotation.x=Math.PI/2;return m
}
export function ring(parent,r,t,mat,x,y,z){
 return mesh(parent,new T.TorusGeometry(r,t,10,64),mat,x,y,z)
}
function contour(w,h,r){
 const a=w/2,b=h/2,s=new T.Shape()
 s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.absarc(a-r,-b+r,r,-Math.PI/2,0)
 s.lineTo(a,b-r);s.absarc(a-r,b-r,r,0,Math.PI/2)
 s.lineTo(-a+r,b);s.absarc(-a+r,b-r,r,Math.PI/2,Math.PI)
 s.lineTo(-a,-b+r);s.absarc(-a+r,-b+r,r,Math.PI,Math.PI*1.5)
 s.closePath();return s
}
function rim(root,w,h,r,band,depth,mat,x,y,z,b=.01){
 const path=contour(w,h,r)
 path.holes.push(contour(w-2*band,h-2*band,Math.max(.01,r-band)))
 const geo=new T.ExtrudeGeometry(path,{depth,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:9})
 // Match the long grain across all four rails, including the rounded bevel.
 const p=geo.attributes.position,uv=geo.attributes.uv
 for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/w+.5,(p.getY(i)+p.getZ(i)*.7)/h+.5)
 return mesh(root,geo,mat,x,y,z)
}
let seed=7429
function random(){seed=(seed*16807)%2147483647;return seed/2147483647}
function noise(c,strength){
 const a=c.getImageData(0,0,c.canvas.width,c.canvas.height)
 for(let i=0;i<a.data.length;i+=4){
  const n=strength*(random()-.5)
  for(let k=0;k<3;k++)a.data[i+k]+=n
 }
 c.putImageData(a,0,0)
}
function timber(){
 const w=1536,h=1024,c=surface(w,h)
 const base=c.createLinearGradient(0,0,0,h)
 const stops=['#784525','#97603c','#67341d','#ac6b3c','#794123','#aa6437','#70391f','#955328']
 stops.forEach((s,i)=>base.addColorStop(i/(stops.length-1),s))
 c.fillStyle=base;c.fillRect(0,0,w,h)
 for(let j=0;j<6600;j++){
  const y=random()*h,x0=random()*(w+740)-740
  const span=50+random()*950
  c.strokeStyle=random()>.35?'rgba(44,11,2,'+random()*.36+')':'rgba(255,197,125,'+random()*.35+')'
  c.lineWidth=random()**3*1.85+.18;c.beginPath()
  for(let x=x0;x<x0+span;x+=9){
   const curve=Math.sin(.014*y+.008*x)*7+Math.sin(x*.027+y*.02)*2+14*Math.sin(y*.044+x*.003)+Math.sin(y*.22+x*.012)*1.7
   c.lineTo(x,y+curve+random()*.72)
  }
  c.stroke()
 }
 noise(c,13)
 const texture=paint(c);texture.wrapS=texture.wrapT=T.MirroredRepeatWrapping;return texture
}
function felt(w,h){
 const c=surface(1800,Math.round(1800*h/w)),a=c.canvas.width,b=c.canvas.height
 const g=c.createRadialGradient(a*.38,b*.34,30,a*.48,b*.49,a*.65)
 g.addColorStop(0,'#258379');g.addColorStop(.52,'#12645d');g.addColorStop(1,'#073c3d')
 c.fillStyle=g;c.fillRect(0,0,a,b)
 for(let i=0;i<115000;i++){
  c.fillStyle=random()>.5?'#00192320':'#d4ffed18'
  c.fillRect(Math.floor(random()*a),Math.floor(random()*b),1+random()*2,1+random()*2)
 }
 noise(c,38)
 c.strokeStyle='#072422';c.lineWidth=32;c.shadowColor='#011919';c.shadowBlur=42
 c.strokeRect(0,0,a,b);c.shadowBlur=0
 c.strokeStyle='#d2d9a282';c.lineWidth=2.8
 c.setLineDash([8,6]);c.beginPath();c.roundRect(41,41,a-82,b-82,39);c.stroke()
 c.setLineDash([]);c.lineWidth=1.5;c.beginPath();c.roundRect(51,51,a-102,b-102,33);c.stroke()
 return paint(c)
}
export function soft(w=256,h=256,r=23,blur=12,margin=32){
 const c=surface(w,h)
 c.shadowBlur=blur;c.shadowColor='#000';c.fillStyle='#000'
 c.beginPath();c.roundRect(margin,margin,w-2*margin,h-2*margin,r);c.fill()
 return paint(c)
}
const ambient=soft(256,256,96,29,48)
export function shade(root,x,y,z,w,h,alpha=.58,map=ambient){
 const mat=new T.MeshBasicMaterial({map,transparent:true,opacity:alpha,depthWrite:false})
 return mesh(root,new T.PlaneGeometry(w,h),mat,x,y,z)
}
const wood=timber()
const walnut=standard(0xce9d76,.58,.04,{map:wood,bumpMap:wood,bumpScale:.002})
const rail=standard(0x845738,.68,.01,{map:wood})
function screw(root,x,y,z){
 const p=disc(root,.047,.008,brass,x,y,z)
 p.material=standard(0xd59743,.37,.72)
 box(root,.06,.009,.005,.002,dark,x,y,z+.004).rotation.z=.76
}
const bgTex=wood.clone()
bgTex.repeat.set(3,3);bgTex.needsUpdate=true
export function table(w,h,bank,step){
 const root=new T.Group()
 const backdrop=mesh(root,new T.PlaneGeometry(40,36),standard(0x4a3630,.88,0,{map:bgTex}),0,0,-.57)
 backdrop.rotation.z=-.22
 shade(root,0,-.07,-.562,(w+.64)*1.33,(h+.22)*1.33,.64,soft(512,512,40,64,64))
 box(root,w-.12,h-.12,.42,.18,dark,0,0,-.325)
 box(root,w-.13,h-.13,.074,.037,brass,0,0,-.335)
 box(root,w,h,.29,.14,walnut,0,0,-.184)
 rim(root,w-.08,h-.08,.32,.27,.156,walnut,0,0,-.056,.04)
 rim(root,w-.19,h-.19,.265,.012,.01,brass,0,0,.144,.003)
 rim(root,w-.56,h-.56,.16,.046,.119,brass,0,0,.019,.009)
 rim(root,w-.65,h-.65,.14,.036,.074,dark,0,0,-.028,.008)
 mesh(root,new T.PlaneGeometry(w-.665,h-.665),new T.MeshBasicMaterial({map:felt(w-.665,h-.665)}))
 // A contrasting miter and a screw at each corner of the rail.
 for(const sx of [-1,1])for(const sy of [-1,1]){
   const x=sx*(w/2-.215),y=sy*(h/2-.215)
   const cap=box(root,.375,.2,.026,.012,brass,x,y,.151)
   cap.rotation.z=-sx*sy*Math.PI/4
   screw(root,x,y,.168)
 }
 // Raised rack, with individual brass cups set below the centre of the spheres.
 const trayW=step*5+1.25,trayH=1.13
 box(root,trayW+.07,trayH+.07,.065,.032,dark,0,bank,.028)
 box(root,trayW,trayH,.095,.045,rail,0,bank,.08)
 rim(root,trayW-.08,trayH-.08,.15,.016,.012,brass,0,bank,.126,.003)
 for(let i=0;i<6;i++){
   const x=(i-2.5)*step,ratio=step<1?.80:1
   disc(root,.46*ratio,.028,black,x,bank,.14)
   ring(root,.449*ratio,.022,brass,x,bank,.158)
   ring(root,.408*ratio,.026,inset,x,bank,.157)
   shade(root,x+.035,bank-.052,.169,1.17,1.15,.82)
   if(i!==5)box(root,.012,.63,.008,.003,brass,x+step*.5,bank,.13)
 }
 for(const sign of [-1,1])screw(root,sign*(trayW*.5-.134),bank,.138)
 return root
}
export function label(root,x,y,w,h,text,tint='#fff0bf',back='#27212a'){
 const c=surface(440,Math.round(440*h/w))
 c.fillStyle=back;c.fillRect(0,0,c.canvas.width,c.canvas.height)
 c.fillStyle=tint;c.textAlign='center';c.textBaseline='middle'
 c.font='bold '+Math.round(c.canvas.height*.72)+'px "PingFang SC",system-ui';c.fillText(text,220,c.canvas.height*.51,420)
 box(root,w+.055,h+.055,.058,.028,brass,x,y,.031)
 mesh(root,new T.PlaneGeometry(w,h),basic(paint(c)),x,y,.063)
}
export function releaseTable(root){
 const materials=new Set(),geos=new Set()
 root.traverse(o=>{if(o.isMesh){geos.add(o.geometry);materials.add(o.material)}})
 geos.forEach(g=>g.dispose())
 for(const m of materials){
  if([brass,walnut,rail,inset,dark,black].includes(m))continue
  if(m.map&&m.map!==bgTex&&m.map!==ambient)m.map.dispose()
  m.dispose()
 }
 root.removeFromParent()
}
