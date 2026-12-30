import * as T from 'three'
import {relics} from './logic.js'
const tau=Math.PI*2
// Three triangular tumblers. Each of their faces holds one of the emblems.
export function mechanism(scene) {
  const root=new T.Group()
  scene.add(root)
  root.position.set(0,2.98,-10.004)
  const brass=new T.MeshStandardMaterial({color:0xcc8434,metalness:.31,roughness:.44})
  const carved=new T.MeshStandardMaterial({color:0x52251c})
  function bar(x,y,z,w,h,d,m=brass){
    const o=new T.Mesh(new T.BoxGeometry(w,h,d),m)
    o.position.set(x,y,z);root.add(o)
  }
  bar(0,0,0,2.75,1.01,.09)
  bar(0,0,.02,2.63,.945,.11,carved)
  const faces=relics.map(r=>{
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=256
    const ctx=canvas.getContext('2d')
    ctx.fillStyle='#142125';ctx.fillRect(0,0,256,256)
    ctx.lineWidth=4;ctx.strokeStyle=r.color
    ctx.strokeRect(7,7,242,242)
    ctx.beginPath();ctx.arc(128,128,98,0,tau);ctx.stroke()
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
    const img=new Image()
    img.onload=()=>{ctx.drawImage(img,50,50,156,156);map.needsUpdate=true}
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(ASSETS.icons[r.symbol].replace('currentColor',r.color).replace('<svg ','<svg width="256" height="256" '))
    return new T.MeshBasicMaterial({map})
  })
  const wheels=[]
  for(let i=0;i<3;i++){
    const wheel=new T.Group()
    root.add(wheel)
    wheel.position.set((i-1)*.863,0,.36)
    for(let j=0;j<3;j++){
      const f=new T.Mesh(new T.PlaneGeometry(.786,.764),faces[j])
      const a=-j*tau/3
      f.rotation.x=a;f.position.set(0,-.22*Math.sin(a),.22*Math.cos(a))
      wheel.add(f)
    }
    const core=new T.Mesh(new T.CylinderGeometry(.432,.432,.775,3),brass)
    core.rotation.z=Math.PI/2;core.rotation.order="ZXY";core.rotation.y=Math.PI/3;wheel.add(core)
    wheels.push(wheel)
  }
  const cursor=new T.Group()
  root.add(cursor)
  for(const s of [-1,1]){
    const tip=new T.Mesh(new T.ConeGeometry(.115,.17,4),new T.MeshBasicMaterial({color:0xffe692}))
    tip.position.set(0,.562*s,.59);tip.rotation.z=s>0?Math.PI:0
    cursor.add(tip)
  }
  return function sync(s,active,index,dt,open){
    root.visible=open<.08
    cursor.visible=active
    cursor.position.x=(index-1)*.863
    for(let n=0;n<3;n++){
      const wheel=wheels[n],a=wheel.rotation.x
      const target=s.locks[n]*tau/3
      wheel.rotation.x+=Math.atan2(Math.sin(target-a),Math.cos(target-a))*(active?1-Math.exp(-18*dt):1)
    }
  }
}

