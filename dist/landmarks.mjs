import {mean} from './motion.mjs'

const sides = [[7,11,13,15,23,25,27,31],[8,12,14,16,24,26,28,32]]
export const bodyEdges = [
 [7,8],[7,11],[8,12],[11,12],[11,23],[12,24],[23,24],
 [11,13],[13,15],[12,14],[14,16],
 [23,25],[25,27],[24,26],[26,28],
 [27,29],[29,31],[27,31],[28,30],[30,32],[28,32],
 [15,17],[15,19],[15,21],[16,18],[16,20],[16,22]
]
const limbs = [
 {name:'左臂',ids:[11,13,15]},
 {name:'右臂',ids:[12,14,16]},
 {name:'左腿',ids:[23,25,27]},
 {name:'右腿',ids:[24,26,28]}
]
export const visible = p => p?.v >= .45 && p.inside !== false
export const rightJoint = i => [8,12,14,16,18,20,22,24,26,28,30,32].includes(i)
export const missingLimbs = points => limbs.filter(({ids})=>!ids.every(i=>visible(points?.[i]))).map(({name})=>name)

// Only bridge brief gaps bracketed by observed positions on the same side.
export function bridgeDisplayGaps(frames){
 const display=frames.map(f=>f.full.slice())
 for(const {ids} of limbs){
  for(const joint of ids){
   let prior=-1
   for(let i=0;i<frames.length;i++){
    if(!visible(frames[i].full[joint]))continue
    if(prior>=0&&i-prior>1&&frames[i].t-frames[prior].t<=.251){
     const before=frames[prior],after=frames[i]
     const a=before.full[joint],b=after.full[joint]
     const anchor=ids[0]
     for(let k=prior+1;k<i;k++){
      const current=frames[k]
      if(current.full[joint]?.inside===false||!visible(current.full[anchor===joint?ids[1]:anchor]))continue
      const part=(current.t-before.t)/(after.t-before.t)
      display[k][joint]={x:a.x+(b.x-a.x)*part,y:a.y+(b.y-a.y)*part,v:.45,inside:true,estimated:true}
     }
    }
    prior=i
   }
  }
 }
 for(let i=0;i<frames.length;i++)if(display[i].some(p=>p?.estimated))frames[i].display=display[i]
}

export function buildFrames(raw,aspect){
 const frames=raw.map(({t,points})=>{
  const full=Array.from({length:33},(_,i)=>{
   const q=points?.[i]
   if(!q||!Number.isFinite(q.x)||!Number.isFinite(q.y))return null
   return {x:q.x*aspect,y:q.y,z:q.z,v:q.visibility??0,inside:q.x>=0&&q.x<=1&&q.y>=0&&q.y<=1}
  })
  const [left,right]=[full[11],full[12]]
  const width=left?.v>.5&&right?.v>.5?Math.hypot(left.x-right.x,left.y-right.y):undefined
  return {t,width,full}
 })
 const reliability=ids=>mean(frames.map(({full})=>{
  const core=ids.slice(1,7).map(i=>full[i]?.inside?full[i].v:0)
  if(core[0]<.55||core[3]<.55)return 0
  return core.filter(v=>v>=.55).length+mean(core)
 }))
 const side=reliability(sides[1])>reliability(sides[0])?sides[1]:sides[0]
 bridgeDisplayGaps(frames)
 return frames.map(f=>({...f,p:side.map(i=>f.full[i]),metricJoints:side}))
}

export function limbCoverage(frames){
 let complete=0,detected=0,usable=0,firstIncomplete
 const misses=new Map(limbs.map(({name})=>[name,0]))
 for(const frame of frames){
  if(frame.full?.some(visible))detected++
  if([1,4].every(i=>frame.p?.[i]?.v>=.55&&frame.p[i].inside!==false))usable++
  const missing=missingLimbs(frame.full)
  if(!missing.length)complete++
  else if(firstIncomplete===undefined)firstIncomplete=frame.t
  for(const name of missing)misses.set(name,misses.get(name)+1)
 }
 const count=frames.length||1
 return {
  accepted:usable>=Math.max(4,count*.4),
  usablePercent:Math.floor(usable/count*100),
  detected:detected>0,
  percent:Math.floor(complete/count*100),
  firstIncomplete,
  incomplete:[...misses].filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1]).map(([name,n])=>({name,percent:Math.round(n/count*100)}))
 }
}
