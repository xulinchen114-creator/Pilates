const front = [
 {id:'deltoid',name:'三角肌',place:'肩外侧',label:[false,83,117,90],path:'M106 79 Q126 74 132 88 L134 114 Q125 119 117 105 Z',train:['哑铃侧平举','哑铃推举'],stretch:['横臂抱肩拉伸']},
 {id:'chest',name:'胸大肌',place:'胸前',label:[true,105,50,108],path:'M83 84 Q94 80 108 84 L119 109 Q108 125 83 120 Z',train:['俯卧撑','哑铃卧推'],stretch:['门框扩胸拉伸']},
 {id:'biceps',name:'肱二头肌',place:'上臂前侧',label:[false,130,133,132],path:'M121 109 Q132 111 135 121 L143 150 Q137 161 128 153 L121 128 Z',train:['哑铃弯举','弹力带弯举'],stretch:['扶墙伸肘拉伸']},
 {id:'abs',name:'腹直肌',place:'腹部中央',label:[true,143,74,151],path:'M83 123 L95 125 L96 155 L91 182 Q88 189 83 191 Z',train:['前臂平板支撑','仰卧卷腹','百次拍击'],stretch:['低位眼镜蛇式'],link:'plank'},
 {id:'obliques',name:'腹外斜肌',place:'腰腹两侧',label:[false,167,103,151],path:'M98 126 Q109 122 116 116 L110 146 Q105 159 111 172 L94 184 Q99 160 98 126 Z',train:['侧平板支撑','弹力带抗旋转推举'],stretch:['站姿侧弯拉伸']},
 {id:'forearms',name:'前臂屈肌群',place:'前臂掌侧',label:[false,206,145,183],path:'M129 157 Q138 161 143 153 Q152 176 154 197 L151 214 L145 212 Q145 195 135 179 Z',train:['腕弯举','握力球捏握'],stretch:['伸肘翘腕拉伸']},
 {id:'adductors',name:'髋内收肌群',place:'大腿内侧',label:[true,218,73,226],path:'M82 200 Q90 188 99 182 Q100 202 96 219 L93 265 L85 276 Q82 253 82 238 Z',train:['侧卧下侧腿上抬','侧弓步'],stretch:['蝴蝶式拉伸']},
 {id:'quads',name:'股四头肌',place:'大腿前侧',label:[false,257,107,249],path:'M101 181 Q116 183 123 199 Q127 228 112 267 L104 285 L95 278 Q98 259 99 243 Q99 211 101 181 Z',train:['徒手深蹲','台阶上步'],stretch:['站姿屈膝抓踝拉伸']},
 {id:'shin',name:'胫骨前肌',place:'小腿前侧',label:[false,353,103,349],path:'M98 304 Q111 309 114 321 Q112 351 103 381 L99 393 L94 385 Q94 356 96 332 Z',train:['靠墙抬脚尖','弹力带踝背屈'],stretch:['跪坐脚背拉伸']}
]
const back = [
 {id:'traps',name:'斜方肌',place:'颈后至上背',label:[true,79,70,97],path:'M87 66 Q96 75 114 81 L102 96 L91 124 L83 144 L82 83 Z',train:['俯卧 Y 字抬臂','哑铃耸肩'],stretch:['坐姿颈部侧屈拉伸']},
 {id:'rear-delt',name:'三角肌后束',place:'肩后侧',label:[false,84,122,99],path:'M112 82 Q128 77 133 94 L133 113 Q121 114 113 103 L104 98 Z',train:['弹力带反向飞鸟','俯身哑铃飞鸟'],stretch:['横臂抱肩拉伸']},
 {id:'triceps',name:'肱三头肌',place:'上臂后侧',label:[false,129,132,134],path:'M120 108 Q127 114 134 113 L142 151 Q137 162 129 153 Q125 137 120 108 Z',train:['窄距俯卧撑','弹力带下压'],stretch:['过头屈肘拉伸']},
 {id:'lats',name:'背阔肌',place:'背部外侧',label:[true,126,56,128],path:'M104 100 Q115 108 118 116 Q115 148 106 168 L92 169 Q94 150 94 136 Z',train:['弹力带下拉','哑铃单臂划船'],stretch:['婴儿式侧向伸展']},
 {id:'erectors',name:'竖脊肌',place:'脊柱两侧',label:[true,166,72,151],path:'M86 134 L92 126 L94 143 L91 170 L86 184 L82 183 Z',train:['鸟狗式','俯卧游泳式'],stretch:['猫式拱背']},
 {id:'extensors',name:'前臂伸肌群',place:'前臂背侧',label:[false,201,145,185],path:'M129 157 Q139 160 143 153 Q152 174 154 200 L152 214 L145 212 Q144 192 135 179 Z',train:['反向腕弯举','弹力带腕伸'],stretch:['伸肘屈腕拉伸']},
 {id:'glutes',name:'臀大肌',place:'臀部后侧',label:[true,207,64,199],path:'M85 176 Q97 165 108 171 Q120 179 123 201 Q113 218 91 214 Q83 208 82 190 Z',train:['臀桥','髋铰链硬拉'],stretch:['仰卧四字拉伸']},
 {id:'hamstrings',name:'腘绳肌群',place:'大腿后侧',label:[false,245,107,243],path:'M91 217 Q112 220 123 205 Q125 235 110 264 L103 287 L95 278 Q99 255 91 217 Z',train:['罗马尼亚硬拉','滑盘腿弯举'],stretch:['仰卧抬腿拉伸']},
 {id:'calf',name:'腓肠肌',place:'小腿后侧上部',label:[false,319,106,328],path:'M100 302 Q112 303 116 318 Q118 340 105 356 Q101 361 96 349 Q94 331 96 312 Z',train:['站姿提踵','单腿提踵'],stretch:['靠墙直膝小腿拉伸']},
 {id:'soleus',name:'比目鱼肌',place:'小腿后侧下段，表层轮廓示意',label:[false,377,102,378],path:'M96 350 Q103 361 112 344 L109 361 L103 386 L100 396 L94 388 Z',train:['坐姿提踵','屈膝提踵'],stretch:['靠墙屈膝小腿拉伸']}
]

const muscles = new Map([...front,...back].map(m=>[m.id,m]))
const outline = 'M66 54 Q70 67 63 72 L44 76 Q30 76 26 93 L23 119 L18 147 Q10 168 6 198 L4 215 L0 234 Q1 244 7 241 L16 223 L20 225 L21 219 L17 207 Q22 185 30 171 L38 144 L46 123 L51 145 Q51 161 43 176 Q32 193 34 217 Q36 238 48 270 L53 289 L46 316 Q42 337 51 360 L60 395 L59 414 Q47 428 48 437 Q55 444 72 438 L77 428 L74 398 L77 368 L74 335 L77 298 L79 274 L80 224 L81 274 L83 298 L86 335 L83 368 L86 398 L83 428 L88 438 Q105 444 112 437 Q113 428 101 414 L100 395 L109 360 Q118 337 114 316 L107 289 L112 270 Q124 238 126 217 Q128 193 117 176 Q109 161 109 145 L114 123 L122 144 L130 171 Q138 185 143 207 L139 219 L140 225 L144 223 L153 241 Q159 244 160 234 L156 215 L154 198 Q150 168 142 147 L137 119 L134 93 Q130 76 116 76 L97 72 Q90 67 94 54 Q105 40 101 25 Q98 8 80 8 Q62 8 59 25 Q55 40 66 54 Z'
const mirror='translate(160 0) scale(-1 1)'
function region(m){
 const [left,y,x,py]=m.label
 const end=left?-68:228
 const elbow=left?-8:168
 return `<g class="muscleRegion" data-muscle="${m.id}" tabindex="0" role="button" aria-label="${m.name}：查看练习" aria-pressed="false">
  <path class="muscleShape" d="${m.path}"></path><path class="muscleShape" d="${m.path}" transform="${mirror}"></path>
  <path class="muscleLeader" d="M${x} ${py} L${elbow} ${y} H${end}"></path>
  <circle class="muscleDot" cx="${x}" cy="${py}" r="2.6"></circle>
  <rect class="muscleHit" x="${left?-76:168}" y="${y-17}" width="68" height="23" rx="4"></rect>
  <text x="${left?-68:228}" y="${y-4}" text-anchor="${left?'start':'end'}">${m.name}</text></g>`
}
function diagram(id,caption,data){
 return `<figure class="muscleFigure" data-view="${id}"><figcaption>${caption}</figcaption><svg class="muscleSvg" viewBox="-81 0 322 450" aria-label="人体肌肉${caption}示意图">
 <path class="muscleBody" d="${outline}"></path><path class="muscleAxis" d="M80 70 V204"></path>${data.map(region).join('')}</svg></figure>`
}
export function muscleMap(){
 return `<section class="muscleMap" aria-labelledby="muscleTitle"><div class="muscleHeader"><div><h2 id="muscleTitle">人体肌肉图</h2><p>悬停或点选肌肉，查看对应的强化与拉伸动作。</p></div><span class="label">主要肌群示意</span></div>
 <div class="muscleSwitch row" aria-label="肌肉图视角"><button type="button" class="chip" data-show-view="front" aria-pressed="true">正面</button><button type="button" class="chip" data-show-view="back" aria-pressed="false">背面</button></div>
 <div class="muscleLayout"><div class="muscleFigures" data-active-view="front">${diagram('front','正面',front)}${diagram('back','背面',back)}</div>
 <aside class="muscleDetail" aria-live="polite" aria-atomic="true"></aside></div></section>`
}
export function bindMuscleMap(root){
 const panel=root.querySelector('.muscleDetail'), figures=root.querySelector('.muscleFigures')
 const regions=[...figures.querySelectorAll('[data-muscle]')]
 const switches=[...root.querySelectorAll('[data-show-view]')]
 let active
 function show(id){
  if(id===active)return
  active=id
  const m=muscles.get(id)
  for(const button of regions)button.setAttribute('aria-pressed',String(button.dataset.muscle===id))
  const list=items=>items.map(name=>`<li>${name}</li>`).join('')
  panel.innerHTML=`<p class="musclePlace">${m.place}</p><h3>${m.name}</h3><div class="muscleSuggestions">
   <div><h4>强化练习</h4><ul>${list(m.train)}</ul></div>
   <div><h4>拉伸练习</h4><ul>${list(m.stretch)}</ul></div>
   </div>${m.link?`<a class="muscleLink" href="#move/${m.link}">查看平板支撑示范</a>`:''}`
 }
 for(const button of regions){
  const select=()=>show(button.dataset.muscle)
  button.addEventListener('pointerenter',select)
  button.addEventListener('focus',select)
  button.addEventListener('click',event=>{
   select()
   if(event.pointerType==='touch'&&panel.getBoundingClientRect().bottom<=0)panel.scrollIntoView({block:'nearest'})
  })
  button.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select()}})
 }
 for(const button of switches)button.addEventListener('click',()=>{
  const view=button.dataset.showView
  figures.dataset.activeView=view
  for(const choice of switches)choice.setAttribute('aria-pressed',String(choice===button))
  show(view==='front'?'abs':'glutes')
 })
 show('abs')
}

export const muscleName=id=>muscles.get(id).name

export function activationDiagrams(){
 const silhouette=(caption,data)=>`<figure class="muscleFigure"><figcaption>${caption}</figcaption>
  <svg class="muscleSvg" viewBox="-8 0 176 450" role="img" aria-label="肌肉发力示意图${caption}">
   <path class="muscleBody" d="${outline}"></path><path class="muscleAxis" d="M80 70 V204"></path>
   ${data.map(m=>`<g class="muscleRegion" data-activation-muscle="${m.id}"><title>${m.name}</title>
    <path class="muscleShape" d="${m.path}"></path><path class="muscleShape" d="${m.path}" transform="${mirror}"></path></g>`).join('')}
  </svg></figure>`
 return silhouette('正面',front)+silhouette('背面',back)
}
