import {scenes, places, argumentsByType, links, endings} from './story.js'

export const fresh = () => ({
  page:'intro', act:0, power:3, life:3, visited:[], items:[], journal:[],
  pair:[], proof:null, end:null, path:[]
})
export const startTiles=[1,0,2,3,1,0,3,2,1]
export const solved=turns=>startTiles.every((v,i)=>(v+turns[i])%4===0)
export const range = (n,max=5) => Math.max(0,Math.min(max,n))
export function match(pair) {
  return Object.keys(links).find(key=>links[key].some(ids=>ids.every(id=>pair.includes(id)))) || 'weak'
}
export const verdicts = {
  release:'Công khai tuyên Quốc Chẩn vô tội',
  hide:'Bí mật đưa ông rời kinh thành',
  retry:'Giao hội đồng mới xét lại',
  convict:'Giữ tội phản nghịch, ban án tử',
  pardon:'Xuống chiếu xét lại danh dự người đã khuất',
  bury:'Niêm phong hồ sơ, giữ nguyên tội danh'
}
export function choices(s) {
  return s.life ? ['release','hide','retry','convict'] : ['pardon','bury']
}
export function calculate(s, choice) {
  const proven = ['time','gold','rescue'].includes(s.proof)
  if (!s.life) return choice==='pardon' && proven ? 'late' : 'silence'
  if (choice==='convict') return 'silence'
  if (choice==='retry') return 'wait'
  if (choice==='hide') return 'exile'
  if (!proven || s.power < 2) return 'divided'
  return s.proof==='gold' ? 'dawn' : 'clear'
}
function check(condition) {
  if (!condition) throw Error('Bước chơi không hợp lệ')
}
function report(s,title,entry,next,act=s.act) {
  const [choice,text,dp,dl,clue] = entry
  const power=range(s.power+dp), life=range(s.life+dl)
  const record={title,choice,text,power:power-s.power,life:life-s.life,clue,scene:s.page}
  return {...s,page:'response',next,afterAct:act,power,life,journal:[...s.journal,record],
    items:clue ? [...s.items,clue] : s.items}
}
// The save format is an ordered sequence of commands. No stored HTML or mutable
// state from imported files is trusted. Every command is validated on replay.
export function step(state, action) {
  check(typeof action==='string' && action.length<=50)
  const s={...state,path:[...state.path,action]}
  switch (s.page) {
    case 'intro':
      check(action==='next')
      return {...s,page:'phau'}
    case 'response':
      check(action==='next')
      return {...s,page:s.next,act:s.afterAct}
    case 'map':
      if(action.startsWith('seal:')){
        check(!s.items.includes('report') && /^seal:[0-3]{9}$/.test(action))
        check(solved(action.slice(5).split('').map(Number)))
        return report(s,'Dấu son vỡ',['Ghép lại ấn trên lá đơn','Dưới lớp giấy vỡ là lá đơn của dân chài. Có người từng xin cứu thuyền trước lúc Phẫu tố giác. Các quan đồng ý đưa lá đơn vào hồ sơ.',1,0,'report'],'map')
      }
      check(Object.hasOwn(places,action) && !s.visited.includes(action))
      return {...s,page:action}
    case 'pair': {
      const pair=action.split('+')
      check(pair.length===2 && pair[0]!==pair[1] && pair.every(id=>s.items.includes(id)))
      return {...s,page:'question',pair}
    }
    case 'question': {
      const type=match(s.pair), q=argumentsByType[type]
      check(q.questions.some((_,i)=>action===String(i)))
      const ok=Number(action)===q.correct
      s.proof=ok ? type : 'miss'
      return report(s,q.name,[q.questions[action],ok ? q.success :
        'Câu hỏi lạc khỏi điểm mấu chốt. Người bị hỏi xin lui, để lại trước triều một lời tố chưa được bác bỏ.',ok ? 1 : -1,0],'verdict',3)
    }
    case 'verdict': {
      check(choices(s).includes(action))
      return {...s,page:'end',end:calculate(s,action),decision:action}
    }
    default: {
      const scene=scenes[s.page]
      check(scene && scene.options.some((_,i)=>action===String(i)))
      const entry=scene.options[action]
      if (s.page==='phau') {
        if (action==='1') s.items=['claim']
        return report(s,scene.title,entry,'chung')
      }
      if (s.page==='chung') return report(s,scene.title,entry,'map',1)
      if (s.page==='queen') return report(s,scene.title,entry,'pair',2)
      s.visited=[...s.visited,s.page]
      return report(s,scene.title,entry,s.visited.length===3?'queen':'map')
    }
  }
}
export function replay(path) {
  check(Array.isArray(path) && path.length<=30)
  return path.reduce(step,fresh())
}
export function readSave(raw) {
  const data=JSON.parse(raw)
  check(data?.version===1 && Array.isArray(data.archive) && data.archive.length<=Object.keys(endings).length)
  const current=data.path===null?null:replay(data.path)
  const archive=data.archive.map(replay)
  check(archive.every(x=>x.page==='end') && new Set(archive.map(x=>x.end)).size===archive.length)
  if (current?.end) check(archive.some(x=>x.end===current.end))
  return {current,archive}
}
export function encode(current,archive) {
  return JSON.stringify({version:1,path:current?.path ?? null,archive:archive.map(s=>s.path)})
}
export function comparison(s) {
  const charged=s.decision==='convict'||s.decision==='bury'
  const body=!s.life?'Trong lượt của bạn, Quốc Chẩn qua đời trước khi phiên nghị án mở.':
    charged?'Bạn kết tội Quốc Chẩn. Ông không sống qua vụ án.':'Bạn giữ được mạng sống cho Quốc Chẩn.'
  const reveal=s.proof==='gold'?'Bạn đã lần ra vụ mua chuộc ngay tại phiên chầu.':
    'Bạn chưa buộc được Phẫu nhận vàng trước triều.'
  const act=s.journal.find(entry=>entry.scene==='queen')?.choice
  return 'Khi hoàng hậu xin gặp cha, bạn chọn “'+act+'”. '+body+' '+reveal
}
export function explain(s) {
  if (s.end==='divided') return s.power<2?'Bạn chỉ còn '+s.power+' điểm triều uy. Cần ít nhất 2 điểm và một lời tố đã bị bác bỏ.':
    'Bạn có đủ triều uy, nhưng chưa bác được lời tố. Hãy đối chiếu giờ, quân lệnh hoặc đường đi của vàng.'
  if (s.end==='silence' && s.decision==='pardon') return 'Không có lời chứng đủ mạnh để phục hồi danh dự cho Quốc Chẩn.'
  if (s.end==='silence' && s.decision==='convict') return 'Dù có thể chọn cách khác, bạn vẫn giữ án tử.'
  return endings[s.end][3]
}
