import * as T from 'three'
import * as C from 'cannon-es'

export async function createStage(canvas:HTMLCanvasElement,base:string){
 const data=await fetch(base+'bean.json').then(r=>r.json())
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,1000)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(data.vertices,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(data.color,3))
 geometry.setIndex(data.faces)
 geometry.computeVertexNormals()
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.54})
 const light=new T.DirectionalLight(0xffedce,2.4),edge=new T.DirectionalLight(0xffddd2,1.3)
 light.position.set(-6,3,4);edge.position.set(4,10,8)
 scene.add(light,edge,new T.HemisphereLight(0xfff4eb,0x85454f,1.8))
 const world=new C.World({gravity:new C.Vec3(0,-20,0),allowSleep:true})
 world.defaultContactMaterial.friction=.7
 world.defaultContactMaterial.restitution=.05
 const floor=new C.Body({mass:0,shape:new C.Plane()})
 floor.quaternion.setFromEuler(-Math.PI/2,0,0);world.addBody(floor)
 const pieces:{body:C.Body,mesh:T.Mesh}[]=[]
 let frame=0,previous=0,active=true,disposed=false
 function paint(now:number){
  frame=0
  if(disposed||!active||document.hidden)return
  const y=(document.documentElement.scrollHeight-scrollY-innerHeight/2)/40
  camera.position.set(0,y,70)
  world.step(1/60,previous?Math.min((now-previous)/1000,.1):1/60,6)
  previous=now
  for(const {body,mesh}of pieces){
   const limit=innerWidth/80-mesh.scale.x*.72
   if(Math.abs(body.position.x)>limit){
    body.position.x=Math.sign(body.position.x)*limit
    body.velocity.x*=-.25
   }
   mesh.position.copy(body.position);mesh.quaternion.copy(body.quaternion)
  }
  renderer.render(scene,camera)
  if(pieces.some(p=>p.body.sleepState!==C.Body.SLEEPING))request()
 }
 function request(){if(active&&!disposed&&!frame)frame=requestAnimationFrame(paint)}
 function resize(){
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight,false)
  camera.left=-innerWidth/80;camera.right=-camera.left
  camera.top=innerHeight/80;camera.bottom=-camera.top;camera.updateProjectionMatrix()
  request()
 }
 function drop(){
  if(!active||disposed)return
  if(pieces.length>=50){const removed=pieces.shift()!;world.removeBody(removed.body);scene.remove(removed.mesh)}
  const size=(innerWidth<=768?.6:1)*(2.5+Math.random()*.65)
  const mesh=new T.Mesh(geometry,material);mesh.scale.setScalar(size)
  const body=new C.Body({mass:1,angularDamping:.4,linearDamping:.05,sleepTimeLimit:1,sleepSpeedLimit:.25})
  for(const offset of [-.38,.38])body.addShape(new C.Sphere(.68*size),new C.Vec3(0,offset*size,0))
  body.position.set(-innerWidth/200+(Math.random()-.5)*2,(document.documentElement.scrollHeight-scrollY+120)/40,0)
  body.quaternion.setFromEuler(Math.random(),Math.random(),Math.random()*3)
  body.angularVelocity.set(.7,1.2,Math.random()*3-1.5)
  world.addBody(body);scene.add(mesh);pieces.push({mesh,body});request()
 }
 const observer=new ResizeObserver(resize);observer.observe(document.body)
 addEventListener('resize',resize);addEventListener('scroll',request,{passive:true});document.addEventListener('visibilitychange',request);resize()
 return {drop,play(value:boolean){active=value;canvas.hidden=!active;previous=0;request()},dispose(){
  disposed=true;cancelAnimationFrame(frame);observer.disconnect()
  removeEventListener('resize',resize);removeEventListener('scroll',request);document.removeEventListener('visibilitychange',request)
  geometry.dispose();material.dispose();renderer.dispose()
 }}
}
