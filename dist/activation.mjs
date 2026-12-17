import {activationDiagrams,muscleName} from './muscles.mjs'
import {moves} from './motion.mjs'
import {customCoach} from './coaching.mjs'

const actions={
 stretch:{
  overview:'屈膝侧大腿前侧的股四头肌是主要拉伸部位。腹部和臀部可帮助保持骨盆稳定。',
  phases:[
   {main:['hamstrings'],assist:['abs','glutes'],cue:'重心移到支撑脚，屈膝后从身后抓住脚踝。需要时用空着的手扶墙。'},
   {focus:'主要拉伸部位',main:['quads'],assist:['abs','glutes'],cue:'让屈膝侧膝盖朝下，轻收下腹，感受大腿前侧的轻微拉伸。'},
   {main:[],assist:['abs','glutes'],cue:'稳住支撑脚，松开脚踝，慢慢把脚放回地面。'}
  ]
 },
 plank:{
  overview:'腹直肌和腹外斜肌帮助维持躯干与骨盆的位置；臀大肌和股四头肌协助保持髋、膝伸展，肩带承担前臂支撑。',
  phases:[
   {main:['deltoid','abs'],assist:['obliques','glutes'],cue:'前臂压稳地面，肩移到肘上方。轻收腹后再伸腿进入支撑。'},
   {main:['abs','obliques','glutes'],assist:['deltoid','quads'],cue:'保持肩、髋、踝在一条线上，臀部与大腿协助稳住下半身。'},
   {main:['deltoid','abs'],assist:[],cue:'先稳住肩和躯干，再缓慢屈膝落地，逐步卸掉前臂的压力。'}
  ]
 },
 hundred:{
  overview:'腹直肌与腹外斜肌帮助维持躯干抬起；肩部肌群带动手臂小幅拍击，肱三头肌协助保持肘部伸展。',
  phases:[
   {main:['abs','obliques'],assist:[],cue:'抬起头肩，将双腿摆成桌面位。头肩抬起的幅度以颈部舒适为宜。'},
   {main:['abs','obliques','deltoid'],assist:['rear-delt','triceps','lats'],cue:'保持头肩和骨盆的位置，让手臂从肩部小幅均匀拍击。'},
   {main:['abs'],assist:['obliques'],cue:'先停下拍击，逐步放回头肩和双腿。'}
  ]
 },
 roll:{
  overview:'腹直肌和腹外斜肌帮助卷起躯干，并在回落时控制速度。三角肌协助带动手臂向前，股四头肌帮助保持双膝伸展。',
  phases:[
   {main:[],assist:['deltoid'],cue:'仰卧，手臂准备向前，双腿保持伸长。'},
   {main:['abs','obliques'],assist:['deltoid','quads'],cue:'手臂向前延伸，肩随躯干缓慢抬起。'},
   {main:['abs'],assist:['obliques','quads'],cue:'在最高点短暂停留，双腿保持伸长，避免用惯性冲向前方。'},
   {main:['abs','obliques'],assist:['quads'],cue:'放慢回落，保持双腿稳定，让肩逐渐接近垫面。'},
   {main:[],assist:[],cue:'回到垫面，放松并暂停一拍。'}
  ]
 }
}

const science={
 stretch:'绿色在保持阶段标出主要拉伸部位。屈膝会拉长大腿前侧的股四头肌，保持骨盆稳定有助于避免用拱腰来增加幅度。',
 plank:'腹部与臀部常同时收缩，帮助抵抗重力造成的塌腰趋势。前臂用力撑垫时，肩带也参与稳定。练习时可先缩短支撑时间，保持自然呼吸。',
 hundred:'抬起的躯干需要保持稳定，手臂需要反复移动。将拍击幅度控制在骨盆还能保持稳定的范围，有助于区分肩部动作和躯干摆动。',
 roll:'卷起时腹部协助抬起躯干；回落时也能在逐渐伸长的过程中帮助减速。可以用数拍练习平稳回落。'
}
const diagramNote='高亮表示练习时可关注的肌群。实际肌肉用力需要额外测量。'
function actionGuide(kind,pattern){
 const action=actions[kind]
 if(!action)return customCoach(pattern)
 return {...action,science:science[kind],phases:action.phases.map((phase,i)=>({...phase,name:moves[kind].names[i]}))}
}
const safe=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export function activationPanel(kind,synchronized,pattern){
 const action=actionGuide(kind,pattern)
 return `<section class="panel activationPanel" aria-labelledby="activationTitle">
  <h2 id="activationTitle">主要练习肌群</h2><p>${action.overview}</p>
  <div class="row activationHeading"><h3>${actions[kind]?'分阶段发力示意':'参考发力示意'}</h3>${synchronized?'<button class="btn outline" type="button" id="activationPlay">播放示范</button>':''}</div>
  <div class="row activationStages" aria-label="选择动作阶段">${action.phases.map((phase,i)=>`<button type="button" class="chip" data-activation-stage="${i}" aria-pressed="false">${safe(phase.name)}</button>`).join('')}</div>
  <div class="activationLayout"><div class="activationFigures">${activationDiagrams()}</div>
   <div class="activationDetails" aria-live="polite" aria-atomic="true"></div></div>
  <h3 class="activationNote">发力科普</h3><p>${action.science} ${diagramNote}</p>
 </section>`
}
function paint(regions,phase){
 for(const region of regions){
  const id=region.dataset.activationMuscle
  region.dataset.activation=phase.main.includes(id)?'main':phase.assist.includes(id)?'assist':'inactive'
 }
}
const legend=(label,ids,style)=>ids.length?`<div class="activationLegend"><i class="${style}"></i><div><strong>${label}</strong><br>${ids.map(muscleName).join('、')}</div></div>`:''
function description(phase,title){
 return `<h4>${safe(title)}</h4>${legend(phase.focus??'主要关注',phase.main,'main')}${legend('辅助稳定或带动',phase.assist,'assist')}<p>${phase.cue}</p>`
}

export function bindActivation(root,kind,jump,pattern){
 const action=actionGuide(kind,pattern)
 const panel=root.querySelector('.activationPanel'),details=panel.querySelector('.activationDetails')
 const buttons=[...panel.querySelectorAll('[data-activation-stage]')]
 const regions=panel.querySelectorAll('[data-activation-muscle]')
 let current=-1
 function show(index){
  const phase=action.phases[index]
  if(!phase||index===current)return
  current=index
  paint(regions,phase)
  buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)))
  details.innerHTML=description(phase,phase.name)
 }
 buttons.forEach((button,index)=>button.addEventListener('click',()=>{
  if(jump)jump(index)
  else show(index)
 }))
 return show
}
export function feedbackDiagram(){
 return `<div class="feedbackDiagram" hidden><div class="activationLayout">
  <div class="activationFigures">${activationDiagrams()}</div>
  <div class="activationDetails" aria-live="polite" aria-atomic="true"></div>
 </div><p class="activationNote">${diagramNote}</p></div>`
}
export function showFeedbackDiagram(root,phase,title){
 const diagram=root.querySelector('.feedbackDiagram')
 if(!diagram)return
 diagram.hidden=false
 paint(diagram.querySelectorAll('[data-activation-muscle]'),phase)
 diagram.querySelector('.activationDetails').innerHTML=description(phase,title)
}
