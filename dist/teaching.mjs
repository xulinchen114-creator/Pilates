import {compare,guide,moves} from './motion.mjs'

const course = {
 stretch:{standard:'单脚站稳，从身后抓住另一侧脚踝，躯干直立，屈膝侧膝盖朝下，在舒适范围内保持后缓慢放下。',evidence:[0,1,2]},
 plank:{standard:'前臂支撑时，肩在肘上方，肩、髋、踝接近同一直线。稳定段保持髋部位置，结束时再屈膝落地。',evidence:[0,1,2]},
 hundred:{standard:'大腿接近竖直，小腿接近水平。保持躯干抬起，连续拍击时每拍的时长和幅度尽量一致。',evidence:[0,1,2]},
 roll:{standard:'从仰卧开始，经卷起、最高点再缓慢回到仰卧。双腿保持伸长，回落时肩逐渐接近垫面。',evidence:[1,2,3]}
}

const patterns = [
 {key:'knee',minimum:28,label:'膝屈伸',cue:'慢慢弯曲和伸直膝盖，让大腿带动动作，小腿平稳跟随。',errors:'常见偏差是到终点突然锁膝，或回程过快。',standard:'以示范的屈伸幅度、方向和节奏为参考，起止时都保持控制。'},
 {key:'elbow',minimum:28,label:'肘屈伸',cue:'屈伸肘时放松颈部，让手腕顺着前臂方向移动。',errors:'常见偏差是用耸肩或摆动躯干代替屈伸肘。',standard:'沿示范的手臂路径完成屈伸，保持回程平顺。'},
 {key:'hipAngle',minimum:24,label:'髋部屈伸',cue:'让大腿或躯干从髋部带动，回程放慢，留意骨盆随动作移动的幅度。',errors:'常见偏差是借惯性冲到终点，或回程突然下落。',standard:'复现示范中躯干与大腿的夹角变化，起止位置清楚，过渡平顺。'},
 {key:'wrist',minimum:.28,label:'手臂位移',cue:'让手臂沿示范方向慢慢移动，放松颈部，减少额外的躯干摆动。',errors:'常见偏差是手臂路径偏离示范，或靠摆动身体扩大幅度。',standard:'手腕的起止位置和移动方向接近示范，回程速度可控。'},
 {key:'hip',minimum:.18,label:'髋部位移',cue:'让髋部沿示范路径移动，经过终点时放慢并平稳回程。',errors:'常见偏差是中途偏离路径或在终点突然改变方向。',standard:'髋部移动范围、起止位置和节奏接近示范。'}
]

export function teachingSummary(data,preferred){
 const order=preferred&&course[preferred]?[preferred]:['hundred','roll','plank','stretch']
 for(const kind of order){
  const phases=guide(kind,data)
  if(phases.issue)continue
  const report=compare(kind,data,data)
  return {kind,label:'识别为：'+moves[kind].name+' · '+moves[kind].type,
   cue:moves[kind].cues.join(' '),errors:moves[kind].errors,standard:course[kind].standard,
   facts:course[kind].evidence.map(i=>report.metrics[i]).filter(m=>Number.isFinite(m.value)).map(({name,value,unit})=>({name,value,unit})),
   start:phases.start,end:phases.end,reference:false}
 }
 const report=compare('custom',data,data,patterns.map(p=>p.key))
 const measured=patterns.map((pattern,i)=>({...pattern,metric:report.metrics[i]})).filter(p=>Number.isFinite(p.metric.value))
 const strongest=measured.filter(p=>p.metric.value>=p.minimum).sort((a,b)=>b.metric.value/b.minimum-a.metric.value/a.minimum)[0]
 const detail=strongest??{
  label:'动作类型待确认',
  cue:'先保持当前姿态，按示范节奏进入和退出。可以放慢回放，核对主要关节的移动。',
  errors:'回放时留意多余的晃动和过快的转换。',
  standard:'先以同机位示范的起止姿态和节奏为参考。'
 }
 return {pattern:strongest?.key,label:strongest?'观察到：'+detail.label+'为主要变化':detail.label,cue:detail.cue,errors:detail.errors,standard:detail.standard,
  facts:(strongest?[strongest,...measured.filter(p=>p!==strongest)]:measured).filter(p=>p.metric.value>0).slice(0,2).map(({metric:{name,value,unit}})=>({name,value,unit})),reference:true}
}
