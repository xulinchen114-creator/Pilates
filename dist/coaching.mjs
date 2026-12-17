import {compare} from './motion.mjs'

const choices={
 hip:{tolerance:.08,scale:.18,label:'髋部移动',main:['glutes','abs'],assist:['obliques'],cue:'先轻收下腹，再让臀部带动髋部沿示范方向移动。回程放慢，留意骨盆有没有额外晃动。',science:'腹部肌群帮助稳定躯干与骨盆。髋部运动所需的肌群随动作方向和负荷变化。'},
 wrist:{tolerance:.12,scale:.28,label:'手臂移动',main:['deltoid'],assist:['rear-delt','triceps'],cue:'让肩带着手臂沿示范路径移动，手腕自然跟随。保持颈部放松，避免耸肩或用身体摆动增加幅度。',science:'手腕的位移也可能来自肩或肘。动作路径可提示从哪里开始练习，肌肉的角色取决于手臂移动方向。'},
 elbow:{tolerance:12,scale:28,label:'肘部屈伸',main:['biceps','triceps'],assist:[],cue:'上臂尽量稳住，让肘带动前臂。屈肘时想象上臂前侧带动，伸肘时留意上臂后侧；回程保持平稳。',science:'肱二头肌协助屈肘，肱三头肌协助伸肘。回程也可能由原来用力的一侧放慢动作。'},
 knee:{tolerance:12,scale:28,label:'膝部屈伸',main:['quads','hamstrings'],assist:[],cue:'慢慢弯曲或伸直膝盖。伸膝时关注大腿前侧，屈膝时关注大腿后侧；膝盖沿示范方向移动。',science:'股四头肌协助伸膝，腘绳肌群协助屈膝。支撑动作里，大腿前侧也常参与控制屈膝下降。'},
 hipAngle:{tolerance:12,scale:24,label:'髋部屈伸',main:['glutes'],assist:['hamstrings','abs'],cue:'从髋关节折叠或伸直，让躯干和大腿的夹角平顺变化。起身时可想象臀部带动，回程放慢。',science:'臀大肌和腘绳肌群协助伸髋，腹部帮助稳定骨盆。屈髋或离心回程时，具体用力方式随姿势和负荷改变。'}
}
const priorities={stretch:['knee','hipAngle','hip'],plank:['hip','hipAngle','knee'],hundred:['wrist','hip','hipAngle'],roll:['hipAngle','hip','knee']}

export function automaticComparison(data,kind){
 const keys=Object.keys(choices)
 const {metrics}=compare('custom',data,data,keys)
 const valid=keys.filter((key,i)=>Number.isFinite(metrics[i].value))
 const ranked=valid.slice().sort((a,b)=>metrics[keys.indexOf(b)].value/choices[b].scale-metrics[keys.indexOf(a)].value/choices[a].scale)
 const moving=ranked.filter(key=>metrics[keys.indexOf(key)].value>=choices[key].scale)
 const preferred=priorities[kind]?.filter(key=>valid.includes(key))
 const selected=(preferred?.length?preferred:moving.length?[...moving,...ranked.filter(key=>!moving.includes(key))].slice(0,Math.max(2,Math.min(3,moving.length))):ranked.slice(0,2))
 if(!selected.length)selected.push('hip')
 return {selected,tolerances:Object.fromEntries(selected.map(key=>[key,choices[key].tolerance]))}
}

export function customCoach(pattern){
 if(pattern&&choices[pattern]){
  const {label,cue,science,main,assist}=choices[pattern]
  return {overview:'按示范中观察到的'+label+'提供练习线索。',science,phases:[{name:'关注'+label,main,assist,cue}]}
 }
 return {overview:'目前没有足够明确的关节变化来推定肌群。',science:'同样的关节姿势可以由不同肌群协作完成。可用同机位、完整动作的示范帮助判断动作方向。',
  phases:[{name:'检查动作起止',main:[],assist:[],cue:'先用慢放看哪些关节在移动、哪些部位保持稳定，再模仿示范的方向和节奏。'}]}
}

const courseFeedback={
 stretch:[
  {main:['abs','glutes'],assist:[],cue:'支撑脚踩稳，轻收下腹，让胸口在骨盆正上方。需要时先扶墙，再重新检查身体有没有前倾。'},
  {main:['quads'],assist:['abs','glutes'],cue:'让屈膝侧膝盖朝地面，两膝往彼此靠近一点，感受大腿前侧轻微拉伸。'},
  {main:['quads'],assist:[],cue:'只把脚踝拉到大腿前侧有轻微牵拉的位置，在舒适范围内参照示范。'}
 ],
 plank:[
  {main:['deltoid'],assist:['abs'],cue:'前臂轻压垫子，想象肩把身体撑离地面。将肩移回肘正上方，再保持位置。'},
  {main:['abs','glutes'],assist:['obliques'],cue:'轻收下腹、夹稳臀部，再调整髋的位置，让肩、髋、踝接近一条线。'},
  {main:['abs','glutes'],assist:['quads'],cue:'收稳下腹和臀部，把大腿向后延伸。维持髋在同一高度，直到屈膝落地。'}
 ],
 hundred:[
  {main:['abs','obliques'],assist:[],cue:'轻收下腹，让上腹带着肩胛离垫。保持颈部放松，将躯干角度维持在示范附近。'},
  {main:['deltoid','rear-delt'],assist:['abs'],cue:'腹部保持稳定，让手臂从肩部小幅拍击。用均匀的节拍数每一次上、下。'},
  {main:['deltoid','rear-delt'],assist:['triceps'],cue:'让肩带着手臂动，肘伸长、手腕放松。先缩小拍击，再保持每拍接近同样的高度。'},
  {main:['abs','obliques'],assist:[],cue:'轻收下腹，让骨盆保持在垫上的同一位置。手臂幅度可以先小一点。'}
 ],
 roll:[
  {main:['abs','obliques'],assist:['deltoid'],cue:'先轻收腹，让手臂向前带路，再让肩和躯干逐步抬起。可以用慢放核对肩经过的位置。'},
  {main:['abs','obliques'],assist:['quads'],cue:'双腿向前伸长，保持膝盖稳定。让腹部控制躯干，观察躯干和大腿的夹角是否接近示范。'},
  {main:['abs','obliques'],assist:[],cue:'用腹部控制回落，试着数拍，让肩渐渐靠近垫面。回落时长可用参考视频作目标。'},
  {main:['abs','obliques'],assist:['quads'],cue:'回落时想象腹部在给身体减速。让肩均匀接近垫面，避免最后一段突然落下。'}
 ]
}

export function coachingFeedback(kind,index,metric,selected=[],referenceKind){
 const base=kind==='custom'?choices[selected[index]]:courseFeedback[kind]?.[index]
 if(!base)return {main:[],assist:[],cue:metric.advice}
 if(kind==='plank'&&index===1){
  return {...base,cue:metric.observation.includes('低')?
   '前臂保持稳，轻收下腹并夹稳臀部，稍抬髋，直到肩、髋、踝接近一条线。':
   '保持下腹轻收、前臂压稳，慢慢把髋放低一点，直到肩、髋、踝接近一条线。'}
 }
 if(kind==='custom'&&selected[index]==='hip'&&['plank','hundred'].includes(referenceKind)){
  const stability=referenceKind==='plank'?courseFeedback.plank[2]:courseFeedback.hundred[3]
  return metric.diff>0?stability:{...stability,cue:'髋部移动比示范少。继续轻收下腹并稳住骨盆，保持动作的其他阶段完整。'}
 }
 if(kind==='custom')return {...base,cue:base.cue+' '+(metric.diff>0?'这次幅度偏大，下次可以收小一点。':'这次幅度偏小，可在舒适范围内逐步接近示范。')}
 return base
}
