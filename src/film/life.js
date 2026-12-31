import {clamp,dist} from '../port/game.js'
import {blocked} from './drive.js'

// Amounts in thousands of đồng. The order of contacts is part of the save format.
export const places=[
 {name:'Dì Sáu',site:'Gánh cao lầu',x:-19,z:-.46,goods:'Cao lầu',line:'Hồi nhỏ con cứ xin thêm tóp mỡ. Nay chở giúp dì mấy tô qua phố được không?'},
 {name:'Chú Lộc',site:'Tiệm sửa xe',x:19,z:.25,goods:'Phụ tùng',line:'Chiếc xe ba con để lại còn tốt. Thay bộ nhông với bố thắng là chạy đơn gấp được.'},
 {name:'Cô Lan',site:'Sạp vải',x:0,z:-19.98,goods:'Lụa đặt may',line:'Má con từng ngồi may bên cửa sổ này. Cô vẫn giữ mẫu áo bả vẽ.'},
 {name:'Bác Tư',site:'Bến đò',x:46,z:4.9,goods:'Thư từ bến',line:'Đò vừa cập. Có cả một bọc vô chủ, người ngoài chợ đang trả giá cao.'},
 {name:'Chị Mai',site:'Chợ trong',x:-32,z:-34.43,goods:'Trái cây',line:'Cứ đem quýt về phố. Lúc đông khách, dì Sáu mua được giá lắm.'}
]
export const incidents=[
 {name:'Rơi ví',line:'Chiếc ví rơi bên đường. Trong ví có tấm hình gia đình và một xấp tiền.'},
 {name:'Đổ gánh quýt',line:'Một gánh quýt vừa đổ. Chủ gánh nhờ con nhặt hộ trước khi xe cán qua.'},
 {name:'Đò đông khách',line:'Đoàn khách vừa đến. Có ai đem được quýt tới đây không?'}
]
export const storeKey='su-viet.life.1'
export const money=n=>(n*1000).toLocaleString('vi-VN')+' đ'
export const rank=s=>s.rep<0?'Tai tiếng':s.rep<3?'Người mới':s.rep<7?'Quen mặt':'Có tiếng'
export const eventSpot=s=>s.event&&{...places[s.event.at],name:incidents[s.event.kind].name}
export const destination=s=>s.pin===-2?eventSpot(s):places[s.pin]||places[s.job?.to]
export const left=(s,deadline)=>Math.max(0,Math.ceil(deadline-s.time))
export const quote=s=>18+Math.floor(s.time/35)%3*4+s.favor[0]
export const amount=s=>s.job.pay+(s.job.due>s.time?12:0)
export const closest=p=>{
 let d=5,at=-1
 places.forEach((q,i)=>{const r=dist(p,q);if(r<d){d=r;at=i}})
 return at
}

export function initial(seed=Math.floor(Math.random()*4294967296)){
 return {v:1,seed,time:0,cash:8,rep:0,done:0,prints:0,portraits:0,reporting:false,favor:places.map(()=>0),
  tuned:false,stall:false,stock:false,till:0,hour:0,job:null,event:null,next:18,
  heat:0,grace:0,patrol:{x:0,z:-18,yaw:0},pin:-1,position:null}
}
function random(s,n){
 s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0
 return Math.floor(s.seed/4294967296*n)
}
export function restore(json){
 try{
  const s=JSON.parse(json)
  const int=(v,max,min=0)=>Number.isInteger(v)&&v>=min&&v<=max
  const site=n=>int(n,places.length-1)
  const pos=p=>p&&[p.x,p.z,p.yaw].every(Number.isFinite)&&!blocked(p.x,p.z,.23)
  const j=s.job,e=s.event,b=s.position
  if(s.v===1&&int(s.seed,4294967295)&&['time','next','grace','heat','hour'].every(k=>Number.isFinite(s[k])&&s[k]>=0)
   &&int(s.portraits,15)&&typeof s.reporting==='boolean'&&int(s.cash,1e9)&&int(s.rep,20,-5)&&int(s.done,1e8)&&int(s.prints,3)&&int(s.till,40)
   &&['tuned','stall','stock'].every(k=>typeof s[k]==='boolean')
   &&Array.isArray(s.favor)&&s.favor.length===places.length&&s.favor.every(k=>int(k,5))
   &&(e===null||site(e.at)&&int(e.kind,2)&&Number.isFinite(e.end))
   &&(j===null||site(j.from)&&site(j.to)&&j.from!==j.to&&int(j.pay,150)&&Number.isFinite(j.due)&&typeof j.express==='boolean')
   &&int(s.pin,places.length-1,-2)&&pos(s.patrol)
   &&(b===null||pos(b)&&typeof b.riding==='boolean'&&(b.riding?b.park===null:pos(b.park))))return s
 }catch{}
 return initial()
}

function reward(s,cash,rep=0,at=-1,trust=0){
 s.cash+=cash
 s.rep=clamp(s.rep+rep,-5,20)
 if(at>=0)s.favor[at]=clamp(s.favor[at]+trust,0,5)
}
export function printReward(s,n){
 if(n<=s.prints)return ''
 s.prints=n
 reward(s,6,1,2,1)
 return ' · In ảnh +6.000 đ'
}
export const subjects=['Ổi và hoa','Hoa và mận','Mận và quýt','Quýt và ổi']
export const published=s=>subjects.filter((name,i)=>s.portraits&(1<<i)).length
export function sellPortrait(s,i){
 if(!s.reporting||!Number.isInteger(i)||!subjects[i]||s.portraits&(1<<i))return
 s.portraits|=1<<i
 const complete=s.portraits===15
 if(complete)s.reporting=false
 reward(s,complete?32:12,1,4,1)
 return complete?'Đủ bộ ảnh phố Hội · +32.000 đ':subjects[i]+' · +12.000 đ · +1 uy tín'
}
export function alarm(s){
 s.heat=32
 s.grace=3
}
function expire(s){
 s.event=null
 s.next=s.time+20+random(s,22)
 if(s.pin===-2)s.pin=-1
}
function finish(s){
 s.job=null;s.pin=-1
}
function route(s,at){
 if(!s.done&&at===0)return 1
 return (at+1+((s.seed>>>8)+s.done+Math.floor(s.time/60))%(places.length-1))%places.length
}

// Derive both the menu and allowed transactions from the same live state.
// Never accept a destination, price or payout from a DOM attribute.
export function offers(s,at){
 const list=[]
 const add=(id,title,hint,run,lock='')=>list.push({id,title,hint,run,lock})
 const buy=(id,title,hint,cost,run,lock='')=>add(id,title+' · '+money(cost),hint,()=>{
  reward(s,-cost)
  return run()
 },lock||(s.cash<cost?'Thiếu '+money(cost-s.cash):''))
 if(at===-1){
  if(s.job)add('cancel','Trả lại đơn','Mất 1 uy tín và 1 điểm thân tình.',()=>{
   reward(s,0,-1,s.job.from,-1);finish(s);return 'Đã trả đơn · −1 uy tín'
  })
  return list
 }
 const j=s.job,e=s.event,person=places[at]
 if(!person)return list
 if(e?.at===at){
  const resolve=(cash,rep,line)=>{
   reward(s,cash,rep,at,rep>0?1:-1);expire(s);return line
  }
  if(e.kind===0){
   add('returnWallet','Gửi trả ví · +2 uy tín','Chủ ví gửi lại 5.000 đ cảm ơn.',()=>resolve(5,2,'Đã trả ví · +2 uy tín'))
   add('keep','Giữ tiền · +40.000 đ','Có người thấy. Tuần tra sẽ đuổi theo. −3 uy tín.',()=>{
    alarm(s);return resolve(40,-3,'Bị phát hiện! Chạy thoát tuần tra trong 32 giây.')
   })
  }else if(e.kind===1){
   add('help','Nhặt quýt giúp · +2 uy tín','Công 8.000 đ và một giỏ quýt nếu xe còn chỗ.',()=>{
    s.stock=true;return resolve(8,2,'Đã giúp gom quýt · +8.000 đ')
   })
  }else add('supply','Bán quýt cho khách · +42.000 đ','Giỏ quýt từ chợ trong hoặc gánh hàng.',()=>{
   s.stock=false;return resolve(42,1,'Đã bán quýt · +42.000 đ')
  },s.stock?'':'Cần một giỏ quýt')
 }
 if(j?.to===at){
  const pay=amount(s)
  add('deliver','Giao '+places[j.from].goods.toLowerCase()+' · +'+money(pay),'Giao hộ '+places[j.from].name+'. Thêm 1 thân tình và '+(j.express?2:1)+' uy tín.',()=>{
   reward(s,pay,j.express?2:1,j.from,1);s.done++;finish(s)
   return 'Đã giao · +'+money(pay)+' · '+rank(s)
  })
  add('favor','Tặng tiền công · +3 uy tín','Giúp nhà đang khó, thêm 2 thân tình với '+places[j.from].name+'.',()=>{
   reward(s,0,3,j.from,2);s.done++;finish(s);return 'Cả phố quý mến · +3 uy tín'
  })
 }
 if(j&&at===3&&j.to!==3&&j.from!==3){
  add('divert','Bán lô hàng · +'+money(j.pay+28),'Phụ lòng '+places[j.from].name+'. Mất 3 uy tín và bị truy đuổi.',()=>{
   reward(s,j.pay+28,-3,j.from,-2);finish(s);alarm(s);return 'Bị báo tuần tra! Tránh xe đèn đỏ trong 32 giây.'
  })
 }
 if(at===1&&!s.tuned)buy('tune','Độ xe','Tăng tốc nhanh hơn, phanh mạnh hơn. Mở đơn gấp khi có 2 uy tín.',30,()=>{
  s.tuned=true;return 'Đã độ xe · Bộ nhông và phanh mới'
 })
 if(at===4&&!s.stock)buy('stock','Mua giỏ quýt','Bán cho dì Sáu với giá từ 18.000 đ hoặc chờ đò đông khách.',10,()=>{
  s.stock=true;return 'Đã mua quýt · Dì Sáu đang trả '+money(quote(s))
 })
 if(at===0){
  if(s.stock)add('sell','Bán quýt · +'+money(quote(s)),'Giá đổi mỗi 35 giây, tăng theo thân tình.',()=>{
   const price=quote(s);s.stock=false;reward(s,price,1,0,1);return 'Đã bán · +'+money(price)
  })
  if(!s.stall)buy('stall','Chung vốn mở quán','Cùng dì giữ lại gánh của má. Lãi mỗi phút theo uy tín, két chứa 40.000 đ.',85,()=>{
   s.stall=true;s.hour=s.time+60;return 'Quán nhà đã mở · Ghé dì Sáu thu tiền'
  },s.rep<4||s.favor[0]<1?'Cần 4 uy tín và 1 thân tình với dì':'')
  else if(s.till)add('collect','Thu lãi · +'+money(s.till),'Dì Sáu giữ giúp phần của con.',()=>{
   reward(s,s.till);s.till=0;return 'Đã nhận tiền quán'
  })
 }
 if(!j){
  const to=route(s,at),target=places[to]
  const pay=22+Math.floor(dist(person,target)/9)+s.favor[at]*3
  const start=express=>{
   s.job={from:at,to,pay:express?pay+18:pay,express,due:express?s.time+24:0}
   s.pin=-1
   return person.goods+' tới '+target.site+' · '+target.name
  }
  add('take','Chở '+person.goods.toLowerCase()+' cho '+target.name,'+'+money(pay)+' · '+target.site+' · Không giới hạn giờ',()=>start(false))
  add('express','Giao gấp cho '+target.name,'+'+money(pay+30)+' trong 24 giây. Trễ trừ 12.000 đ tiền thưởng.',()=>start(true),
   !s.tuned||s.rep<2?'Cần độ xe và 2 uy tín':'')
 }
 return list.sort((a,b)=>Number(!!a.lock)-Number(!!b.lock))
}
export function transact(s,p,id){
 const cancel=id==='cancel'
 if(!cancel&&(p.jump||Math.abs(p.v)>1))return
 const at=cancel?-1:closest(p)
 const item=offers(s,at).find(o=>o.id===id)
 if(item&&!item.lock)return item.run()
}

// Patrol routes via street intersections, avoiding shortcuts through shops.
function chase(s,p,dt){
 const b=s.patrol
 const streets=[2.6,-18,-35],alleys=[-33.5,0,33.5]
 const closestTo=(values,x)=>values.reduce((a,v)=>Math.abs(v-x)<Math.abs(a-x)?v:a)
 const road=closestTo(streets,b.z),goal=closestTo(streets,p.z)
 const lane=closestTo(alleys,b.x)
 // Finish a crossing before turning. At the curb, return to the road
 // before choosing a new alley. Never steer back to an alley from a shop.
 const inAlley=Math.abs(b.x-lane)<.1&&Math.abs(b.z-road)>.1
 let x=p.x,z=goal
 if(dist(p,b)<4.8){
  z=p.z
 }else if(inAlley){
  x=lane
  if(Math.abs(p.x-lane)<2.5)z=p.z
  if(lane===0&&z< -21)z=-18
 }else if(road!==goal){
  const cost=a=>Math.abs(a-b.x)+Math.abs(a-p.x)
  const routes=goal===-35||road===-35?[-33.5,33.5]:alleys
  x=routes.reduce((a,c)=>cost(c)<cost(a)?c:a)
  if(Math.abs(b.x-x)>.08)z=road
 }
 const len=Math.hypot(x-b.x,z-b.z)
 if(len>.001){
  const u=Math.min(1,dt*7.4/len)
  const nx=b.x+(x-b.x)*u,nz=b.z+(z-b.z)*u
  b.yaw=Math.atan2(b.x-x,b.z-z)
  if(!blocked(nx,nz,.24)){b.x=nx;b.z=nz}
 }
 if(s.grace<=0&&dist(b,p)<2.6){
  const fine=Math.min(s.cash,32)
  reward(s,-fine,-1)
  s.heat=0
  return 'Bị kiểm tra · Phạt '+money(fine)+' · −1 uy tín'
 }
}
export function tick(s,p,dt){
 s.time+=dt
 s.grace=Math.max(0,s.grace-dt)
 let news=''
 if(s.heat){
  s.heat=Math.max(0,s.heat-dt)
  news=s.heat?chase(s,p,dt):'Đã cắt đuôi tuần tra'
 }
 if(s.stall&&s.time>=s.hour){
  s.till=Math.min(40,s.till+5+clamp(s.rep,0,10))
  s.hour=s.time+60
 }
 if(s.event&&s.event.end<=s.time)expire(s)
 if(!s.event&&s.time>=s.next){
  const kind=random(s,3),at=kind===2?3:random(s,places.length)
  s.event={kind,at,end:s.time+(kind===2?68:42)}
  news||=incidents[kind].name+' · '+places[at].site+' · Chạm thông báo để chỉ đường'
 }
 return news
}
