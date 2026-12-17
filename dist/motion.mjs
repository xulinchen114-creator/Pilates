export const FPS=20
export const joints=['耳','肩','肘','腕','髋','膝','踝','足尖']
export const edges=[[0,1],[1,2],[2,3],[1,4],[4,5],[5,6],[6,7]]
export const moves={
 plank:{name:'平板支撑',en:'FOREARM PLANK',type:'前臂版',desc:'建立稳定支撑，观察肩、髋、踝的排列。',focus:'支撑与稳定',names:['进入支撑','稳定支撑','退出支撑'],cues:['前臂贴地，肩移到肘的上方。','轻收腹，让肩、髋、踝尽量成线。','屈膝落地，缓慢卸力。'],errors:'肩偏离肘上方，或髋部下沉、抬高、反复晃动。',physics:'侧面简化模型把身体视为由前臂和足尖支撑的连杆。肩远离肘时，支撑点到肩的水平力臂改变。'},
 hundred:{name:'百次拍击',en:'THE HUNDRED',type:'双腿桌面位',desc:'保持躯干抬起，练习节奏均匀的手臂拍击。',focus:'节奏与控制',names:['建立桌面位','连续拍击','结束拍击'],cues:['仰卧抬腿，大腿接近垂直，小腿平行地面。','肩离垫，手臂上下小幅拍击。可配合吸五拍、呼五拍。','先停手臂，再缓慢放下头肩与双腿。'],errors:'抬起角逐渐减小、拍击忽快忽慢、骨盆随手臂摇动。',physics:'把肩到髋简化为一条连杆，用它与水平面的夹角描述躯干抬起。'},
 roll:{name:'Roll Up 卷腹起',en:'ROLL UP',type:'直腿版',desc:'跟踪完整卷起与回落，找到需要放慢的阶段。',focus:'阶段与速度',names:['起始','卷起','最高点','回落','结束'],cues:['仰卧，伸直双腿。','手臂向前延伸，肩向上前方移动。','保持双腿伸长，向脚尖方向延伸。','放慢回落，让肩逐渐移向垫面。','回到仰卧，暂停一拍。'],errors:'借惯性猛起、回落加速，或双脚抬起。',physics:'侧面模型把躯干视为肩髋连杆，用转角和角速度描述向上卷起与回落。'},
 stretch:{name:'站姿股四头肌拉伸',en:'STANDING QUAD STRETCH',type:'站立瑜伽',desc:'单脚站立，从身后抓住另一侧脚踝，拉伸大腿前侧。',focus:'大腿前侧拉伸与单脚平衡',names:['屈膝抓踝','保持拉伸','缓慢放下'],cues:['重心移到支撑腿，屈起另一侧膝盖，从身后抓住脚踝。可用空着的手扶墙。','保持躯干直立，弯曲侧膝盖朝下，两膝靠近。大腿前侧有轻微牵拉感即可。','慢慢松开脚踝，将脚放回地面，再换侧。'],errors:'弯曲侧膝盖过度向后，或拉脚时身体前倾、腰部过度拱起。',physics:'单脚站立时，支撑范围主要来自着地脚。身体重心的投影越接近这片支撑范围，越容易保持平衡。'}
}
const rad=Math.PI/180
export const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:NaN
const median=a=>[...a].sort((x,y)=>x-y)[Math.floor(a.length/2)]??NaN
const dev=a=>Math.sqrt(mean(a.map(x=>(x-mean(a))**2)))
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const torso=p=>Math.atan2(p[4].y-p[1].y,Math.abs(p[4].x-p[1].x))/rad
const angle=(a,b,c)=>Math.acos(Math.max(-1,Math.min(1,((a.x-b.x)*(c.x-b.x)+(a.y-b.y)*(c.y-b.y))/(dist(a,b)*dist(c,b)))))/rad
const good=(p,ids)=>ids.every(i=>p[i]?.v>=.55&&p[i]?.inside!==false)
export function sample(kind,practice=false){
 const duration=kind==='roll'?7:8
 const frames=Array.from({length:duration*FPS+1},(_,i)=>{
  const t=i/FPS, fade=Math.max(0,Math.min(1,(t-3.4)/.8,(7.1-t)/.6)), wave=Math.sin(t*9.5)
  let xy
  if(kind==='plank'){
   const entry=Math.max(0,1-t, t-7.2)
   const h= .525 + entry*.12+(practice?fade*(.106+wave*.028):wave*.002)
   xy=[[.216,.385],[.296,.448],[.304+(practice?.022:0),.695-entry*.26],[.196,.702-entry*.24],[.499,h],[.641,.589+entry*.235],[.783,.649],[.811,.705]]
  }else if(kind==='hundred'){
   const f=Math.max(0,Math.min(1,t/.8,(8-t)/.6))
   const wrist=Math.sin(t*2*Math.PI/(practice?.68:.57)+ (practice?.28*Math.sin(t*1.5):0))
   const hy=.65+(practice?.015*Math.sin(t*4):0)
   xy=[[.216,.638-f*(practice?.088:.125)],[.29,.65-f*(practice?.078:.129)],[.394,.635-f*.055],[.49,.62+f*wrist*(practice?.028+Math.sin(t)*.015:.026)],[.53,hy],[.54,.375],[.719,.39],[.76,.414]]
  }else if(kind==='stretch'){
   const hold=Math.max(0,Math.min(1,t/1.8,(8-t)/1.8))
   const lean=practice?.07*hold:0
   const kneeBack=practice?.045*hold:0
   const shoulder=[.49-lean,.27], hip=[.49,.49], knee=[.49+kneeBack,.69]
   const ankle=[knee[0]+hold*.076,.895-hold*.346]
   const elbow=[.514-lean/2+hold*.03,.42+hold*.03]
   const wrist=[.508+hold*(ankle[0]-.508),.53+hold*(ankle[1]-.53)]
   const metricJoints=[8,12,14,16,24,26,28,32]
   xy=[[shoulder[0]-.012,.18],shoulder,elbow,wrist,hip,knee,ankle,[ankle[0]-.017,ankle[1]+.018]]
   const point=([x,y])=>({x:x*16/9,y,v:1})
   const p=xy.map(point),full=Array(33).fill(null)
   metricJoints.forEach((joint,i)=>{full[joint]=p[i]})
   ;[[7,[shoulder[0]-.025,.18]],[11,[shoulder[0]-.025,.271]],[13,[.43,.405]],[15,[.398,.50]],[23,[.466,.49]],[25,[.465,.698]],[27,[.462,.895]],[31,[.436,.912]]].forEach(([joint,at])=>{full[joint]=point(at)})
   return {t,p,full,metricJoints}
  }else{
   const shift=practice?.7:0
   const phase=Math.max(0,Math.min(1,(t-.55)/2,(6.35-t-shift)/(2.65-shift)))
   const a=(-9+phase*108)*rad
   const hip=[.49,.68], sh=[hip[0]-.233*Math.cos(a),hip[1]-.30*Math.sin(a)]
   xy=[[sh[0]-.055*Math.cos(a)+.018*Math.sin(a),sh[1]-.08*Math.sin(a)-.055],sh,[sh[0]+.091,sh[1]+.024],[sh[0]+.181,sh[1]+.06],hip,[.66,.69],[.812,.70],[.843,.68]]
  }
  return {t,p:xy.map(([x,y])=>({x:x*16/9,y,v:1}))}
 })
 return {frames,duration,aspect:16/9,demo:true}
}
function longest(a,test){
 let best=[],cur=[]
 for(const f of a){if(test(f))cur.push(f);else cur=[];if(cur.length>best.length)best=cur.slice()}
 return best
}
const legSides=[[7,11,13,15,23,25,27,31],[8,12,14,16,24,26,28,32]]
const stretchJoints=[1,4,5,6]
function isStretchHold(p,scale){
 return good(p,stretchJoints)&&p[4].y-p[1].y>.62*scale&&p[5].y-p[4].y>.40*scale&&
  p[5].y-p[6].y>.14*scale&&angle(p[4],p[5],p[6])<100
}
function stretchFrames(frames){
 if(!frames.some(f=>f.full))return frames
 const sideFrames=legSides.map(side=>frames.map(f=>({...f,p:side.map(i=>f.full?.[i])})))
 const support=sideFrames.map(side=>side.filter(({p})=>good(p,[1,4])&&isStretchHold(p,dist(p[1],p[4]))).length)
 return sideFrames[support[1]>support[0]?1:0]
}
function align(kind,data){
 const frames=kind==='stretch'?stretchFrames(data.frames):data.frames
 const valid=frames.filter(f=>good(f.p,[1,4]))
 const scale=median(valid.map(f=>dist(f.p[1],f.p[4])))
 const initial=valid[0]?.p[4]??{x:0,y:0}
 const flip=kind!=='stretch'&&(kind!=='custom'||data.view==='侧面')
 const facing=flip&&median(valid.map(f=>f.p[6]?.x-f.p[4].x))<0?-1:1
 const facingFront=median(valid.map(f=>f.width??0))/scale
 const f=frames.map(({t,p})=>({t,p:p.map(a=>a?{...a,x:(a.x-initial.x)*facing/scale,y:(a.y-initial.y)/scale}:null)}))
 const b={f,scale,facing,facingFront,start:f[0]?.t??0,end:f.at(-1)?.t??0,marks:[],issue:''}
 if(!Number.isFinite(scale)||scale<.025){b.issue='肩或髋识别不足，或人物离镜头太远。';return b}
 if((kind!=='custom'||data.view==='侧面')&&facingFront>.65)b.issue='双肩横向间距偏大，画面疑似偏离侧面机位。'
 if(kind==='plank'){
  const span=longest(f,({p})=>good(p,[1,2,3,4,5,6])&&Math.abs(p[6].x-p[1].x)>1.55&&Math.abs(p[4].y-p[1].y)<.85&&Math.abs(p[5].y-p[4].y)<.73&&p[2].y-p[1].y>.32&&angle(p[1],p[2],p[3])<139&&angle(p[4],p[5],p[6])>139)
  const trim=Math.min(5,Math.floor(span.length/10))
  if(span.length<32)b.issue||='未找到至少 1.6 秒连续的前臂支撑。请完整拍到肩、肘、髋、膝和踝。'
  else {b.start=span[trim].t;b.end=span.at(-1-trim).t}
  b.marks=[f[0]?.t,b.start,b.end]
 }
 if(kind==='hundred'){
  const span=longest(f,({p})=>good(p,[1,3,4,5,6])&&torso(p)>7&&p[4].y-p[5].y>.35)
  const peaks=[]
  for(let i=2;i<span.length-2;i++){
   const y=j=>span[j].p[3].y
   if(y(i)>y(i-1)&&y(i)>=y(i+1)&&y(i)-Math.min(y(i-2),y(i+2))>.008&&(!peaks.length||span[i].t-peaks.at(-1).t>=.24))peaks.push(span[i])
  }
  const runs=[]
  let run=[]
  for(const peak of peaks){if(run.length&&peak.t-run.at(-1).t>1.5){runs.push(run);run=[]}run.push(peak)}
  runs.push(run)
  const chosen=runs.sort((a,b)=>b.length-a.length)[0].slice(0,9)
  if(chosen.length<4)b.issue||='未检测到至少三个完整的拍击周期。请让肩、腕、髋、膝和踝完整入镜。'
  else {b.marks=chosen.map(x=>x.t);b.start=b.marks[0];b.end=b.marks.at(-1)}
 }
 if(kind==='roll'){
  const a=f.map(({p})=>good(p,[1,4])?torso(p):NaN)
  const smoothed=a.map((_,i)=>mean(a.slice(Math.max(0,i-3),i+4).filter(Number.isFinite)))
  const max=Math.max(...smoothed.filter(Number.isFinite))
  const peak=smoothed.indexOf(max)
  const topIn=smoothed.findIndex(x=>x>=max-4)
  const topOut=smoothed.findLastIndex(x=>x>=max-4)
  const before=smoothed.findLastIndex((x,i)=>i<peak&&x<10)
  const after=smoothed.findIndex((x,i)=>i>peak&&x<10)
  const marks=data.rollMarks??[f[0]?.t,f[before]?.t,f[topIn]?.t,f[topOut]?.t,f[after]?.t]
  if(!marks.every(Number.isFinite)||marks[1]>=marks[2]||marks[2]>marks[3]||marks[3]>=marks[4]||max<42)b.issue||='未找到完整的仰卧、卷起和回落。请检查关节遮挡，或修正阶段时间。'
  else {b.marks=marks;b.start=marks[0];b.end=marks[4]}
 }
 if(kind==='stretch'){
  const hold=longest(f,({p})=>isStretchHold(p,1))
  if(hold.length<21)b.issue||='未识别到至少 1 秒的站姿屈膝保持。请从侧面拍清屈膝侧的肩、髋、膝与踝。'
  else {
   b.start=hold[0].t
   b.end=hold.at(-1).t
   b.marks=[f[0].t,b.start,Math.min(f.at(-1).t,b.end+1/FPS)]
  }
 }
 if(kind==='custom')b.marks=data.marks?.map(x=>x.t)??[]
 return b
}
const config={
 stretch:[['躯干偏离竖直','°',8,.40,'站高一点，让胸口和骨盆上下对齐。'],['大腿偏离竖直','°',8,.40,'让屈膝侧膝盖朝下，慢慢把两膝靠近。'],['屈膝幅度','°',16,.20,'以大腿前侧轻微牵拉为准，在舒适范围内屈膝。']],
 plank:[['肩肘水平偏移','躯干长',.10,.30,'让肩移回肘的正上方，再保持前臂贴垫。'],['髋相对肩踝线偏移','躯干长',.075,.45,'保持肩部位置，让肩、髋、踝回到同一条线。'],['髋位移波动','躯干长',.045,.25,'先建立稳定支撑，再试着保持髋部位置。']],
 hundred:[['躯干抬起角','°',6,.35,'肩保持抬起时再开始拍击。'],['周期变异系数','%',6,.25,'用均匀的节拍进行上下拍击。'],['拍击幅度波动','躯干长',.035,.25,'减小拍击范围并维持每拍高度。'],['髋部移动范围','躯干长',.075,.15,'放小拍击幅度，保持骨盆位置。']],
 roll:[['躯干角轨迹误差','°',8,.35,'观察肩的位置，沿参考动作的路径卷起和回落。'],['髋角活动范围','°',10,.22,'保持双腿伸长，观察躯干相对大腿的角度。'],['卷起／回落时长比','比值',.2,.23,'放慢回落，保持肩逐渐移向垫面。'],['回落速度波动','°/秒',15,.20,'回落时保持均匀速度，留意是否突然加速。']]
}
export const customMetrics={
 hip:['髋部移动范围','躯干长',null,1,'观察髋部相对起始位置的移动。'],
 wrist:['腕部移动范围','躯干长',null,1,'观察腕部移动的距离。'],
 elbow:['肘角活动范围','°',null,1,'观察屈伸肘的范围。'],
 knee:['膝角活动范围','°',null,1,'观察屈伸膝的范围。'],
 hipAngle:['髋角活动范围','°',null,1,'观察大腿相对躯干的运动。']
}
const span=(b,ids,fn,start=b.start,end=b.end)=>{
 const frames=b.f.filter(x=>x.t>=start-.001&&x.t<=end+.001)
 const valid=frames.filter(x=>good(x.p,ids)).map(({p,t})=>({t,y:fn(p)})).filter(x=>Number.isFinite(x.y))
 return valid.length>=Math.max(4,frames.length*.75)?valid:[]
}
const largest=(a,predicate=x=>Math.abs(x.y))=>a.reduce((best,x)=>!best||predicate(x)>predicate(best)?x:best,null)
const mid=b=>(b.start+b.end)/2
const avg=a=>mean(a.map(x=>x.y))
const spread=a=>a.length?Math.max(...a.map(x=>x.y))-Math.min(...a.map(x=>x.y)):NaN
const measure=(a,value=avg(a),peak=largest(a))=>({value,t:peak?.t,sign:peak?.y})
const movement=(b,i)=>{const o=b.f.find(f=>good(f.p,[i])&&f.t>=b.start)?.p[i];return span(b,[i],p=>o?dist(p[i],o):NaN)}
function measurements(kind,b,selected){
 if(kind==='plank'){
  const shoulder=span(b,[1,2],p=>p[1].x-p[2].x)
  const hip=span(b,[1,4,6],p=>{const [a,h,z]=[p[1],p[4],p[6]];return ((z.x-a.x)*(h.y-a.y)-(z.y-a.y)*(h.x-a.x))/dist(a,z)})
  const move=movement(b,4)
  return {metrics:[measure(shoulder,mean(shoulder.map(x=>Math.abs(x.y)))),measure(hip),measure(move,spread(move))],curve:hip,label:'髋相对肩踝线（躯干长）'}
 }
 if(kind==='hundred'){
  const trunk=span(b,[1,4],torso), wrist=span(b,[3],p=>-p[3].y), hip=movement(b,4)
  const cycles=b.marks.slice(1).map((t,i)=>({t:(t+b.marks[i])/2,y:t-b.marks[i]}))
  const amplitudes=b.marks.slice(1).map((t,i)=>({t:(t+b.marks[i])/2,y:spread(wrist.filter(x=>x.t>=b.marks[i]&&x.t<=t))})).filter(x=>Number.isFinite(x.y))
  const furthest=a=>largest(a,x=>Math.abs(x.y-avg(a)))
  return {metrics:[measure(trunk,avg(trunk),furthest(trunk)),measure(cycles,100*dev(cycles.map(x=>x.y))/avg(cycles),furthest(cycles)),measure(amplitudes,amplitudes.length>=3?dev(amplitudes.map(x=>x.y)):NaN,furthest(amplitudes)),measure(hip,spread(hip))],curve:wrist,label:'腕上下位移（躯干长）'}
 }
 if(kind==='roll'){
  const trunk=span(b,[1,4],torso), hip=span(b,[1,4,5],p=>angle(p[1],p[4],p[5]))
  const [,rise,top,fall,end]=b.marks
  const v=trunk.filter(x=>x.t>=fall&&x.t<=end)
  const speed=v.slice(4).flatMap((x,i)=>x.t-v[i].t<.45?[{t:x.t,y:Math.abs(x.y-v[i].y)/(x.t-v[i].t)}]:[])
  return {metrics:[measure(trunk,0),measure(hip,spread(hip)),{value:(top-rise)/(end-fall),t:fall},measure(speed,speed.length>=4?dev(speed.map(x=>x.y)):NaN)],curve:trunk,label:'躯干抬起角（°）'}
 }
 if(kind==='stretch'){
  const fromVertical=(a,b)=>Math.atan2(Math.abs(a.x-b.x),Math.abs(a.y-b.y))/rad
  const trunk=span(b,[1,4],p=>fromVertical(p[1],p[4]))
  const thigh=span(b,[4,5],p=>fromVertical(p[4],p[5]))
  const bend=span(b,[4,5,6],p=>180-angle(p[4],p[5],p[6]))
  return {metrics:[measure(trunk),measure(thigh),measure(bend)],curve:thigh,label:'屈膝侧大腿偏离竖直（°）'}
 }
 const notes={hip:()=>movement(b,4),wrist:()=>movement(b,3),elbow:()=>span(b,[1,2,3],p=>angle(p[1],p[2],p[3])),knee:()=>span(b,[4,5,6],p=>angle(p[4],p[5],p[6])),hipAngle:()=>span(b,[1,4,5],p=>angle(p[1],p[4],p[5]))}
 const curves=selected.map(k=>notes[k]())
 return {metrics:curves.map(c=>measure(c,spread(c))),curve:curves[0]??[],label:selected.length?customMetrics[selected[0]][0]+'（'+customMetrics[selected[0]][1]+'）':''}
}
export const nearest=(a,t)=>a.reduce((v,x)=>!v||Math.abs(x.t-t)<Math.abs(v.t-t)?x:v,null)
const timeAnchors=(kind,b)=>kind==='roll'&&b.marks.length===5?b.marks:kind==='hundred'&&b.marks.length>=4?b.marks:[b.start,b.end]
export function mapTime(t,source,target,kind){
 const s=timeAnchors(kind,source),r=timeAnchors(kind,target)
 const size=Math.min(s.length,r.length)
 if(t<s[0])return Math.max(0,r[0]+t-s[0])
 if(t>s[size-1])return r[size-1]+t-s[size-1]
 const i=Math.max(0,s.slice(0,size-1).findIndex((_,j)=>t<=s[j+1]))
 return r[i]+(r[i+1]-r[i])*(t-s[i])/Math.max(.001,s[i+1]-s[i])
}
export function compare(kind,ref,user,selected=[],tolerances={}){
 const a=align(kind,ref),b=align(kind,user)
 if(kind==='hundred'&&a.marks.length&&b.marks.length){
  const count=Math.min(a.marks.length,b.marks.length)
  for(const x of [a,b]){x.marks=x.marks.slice(0,count);x.end=x.marks.at(-1)}
 }
 const reference=measurements(kind,a,selected),practice=measurements(kind,b,selected)
 if(kind==='roll'&&reference.curve.length&&practice.curve.length){
  const errors=practice.curve.map(x=>({t:x.t,y:Math.abs(x.y-nearest(reference.curve,mapTime(x.t,b,a,kind)).y)}))
  practice.metrics[0]=measure(errors)
 }
 const rules=config[kind]??selected.map(k=>customMetrics[k].map((v,i)=>i===2?(tolerances[k]>0?tolerances[k]:null):v))
 const issues=[a.issue&&'参考：'+a.issue,b.issue&&'练习：'+b.issue].filter(Boolean)
 if(Number.isFinite(a.facingFront)&&Number.isFinite(b.facingFront)&&Math.abs(a.facingFront-b.facingFront)>.36)issues.push('参考与练习的肩宽比例差异较大，请使用相同机位。')
 const metrics=rules.map(([name,unit,tolerance,weight,advice],i)=>{
  const r=reference.metrics[i],p=practice.metrics[i]
  const diff=p.value-r.value,score=Number.isFinite(diff)&&tolerance!==null?Math.max(0,100-25*Math.max(0,Math.abs(diff)/tolerance-1)):null
  const signed=kind==='plank'&&i===1
  const evidence=signed&&reference.curve.length?largest(practice.curve,x=>Math.abs(x.y-r.value)):null
  const sign=evidence?.y??p.sign
  const lowerThanReference=(sign-r.value)>0
  if(signed)advice=lowerThanReference?'保持肩部位置，稍抬髋部，再观察肩、髋、踝的连线。':'保持肩部位置，稍降低髋部，再观察肩、髋、踝的连线。'
  return {name,unit,tolerance,weight,advice,reference:r.value,value:p.value,diff,score,t:evidence?.t??p.t??mid(b),evidence:evidence?.y??p.sign,observation:signed?(lowerThanReference?(sign>0?'髋低于肩踝连线':'髋低于参考姿态'):(sign<0?'髋高于肩踝连线':'髋高于参考姿态')):diff>0?'高于参考':'低于参考'}
 })
 if(metrics.some(x=>!Number.isFinite(x.diff)))issues.push('部分指标缺少足够的高置信度关键点或连续样本。')
 const scored=metrics.filter(x=>x.score!==null)
 const total=!issues.length&&scored.length===metrics.length&&scored.length?scored.reduce((s,x)=>s+x.score*x.weight,0)/scored.reduce((s,x)=>s+x.weight,0):null
 return {a,b,reference,practice,metrics,total,issues}
}
export function guide(kind,data){return align(kind,data)}
