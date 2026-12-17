import {automaticComparison,coachingFeedback} from './coaching.mjs'
import {activationPanel,bindActivation,feedbackDiagram,showFeedbackDiagram} from './activation.mjs'
import {muscleMap,bindMuscleMap} from './muscles.mjs'
import {teachingSummary} from './teaching.mjs'
import {limbCoverage,missingLimbs} from './landmarks.mjs'
import {moves,sample,guide,compare,mapTime,nearest,FPS,customMetrics} from './motion.mjs'
import {analyze,loadVideo,entries,save,remove} from './video.mjs'
import {skeleton,radar,timeline} from './draw.mjs'
const root=document.querySelector('#app')
const $=id=>document.getElementById(id)
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const sec=t=>Number.isFinite(t)?t.toFixed(2)+' 秒':'—'
const fmt=x=>Number.isFinite(x)?x.toFixed(Math.abs(x)>=10?1:3):'无法评估'
const demos=Object.fromEntries(Object.keys(moves).map(k=>[k,sample(k)]))
let templates=[],cleanup=[],result=null
const lifecycle=fn=>cleanup.push(fn)
const btn=(name,hash,css='')=>`<a class="btn ${css}" href="#${hash}">${name}</a>`
const chip=(text,id)=>`<button type="button" class="chip" id="${id}">${text}</button>`
const canvas=(id,cls='',w=720,h=405)=>`<canvas id="${id}" class="${cls}" width="${w}" height="${h}" role="img" aria-label="${id==='radar'?'分项雷达图':id==='timeline'?'参考与练习的时序图':'动作骨架'}"></canvas>`
const tag=text=>`<span class="label">${text}</span>`
const head=(title,description,back='home',backLabel='动作库')=>`<section class="page"><a class="textlink" href="#${back}">${backLabel}</a><div class="pageHead"><h1>${title}</h1><p>${description}</p></div>`
const lookup=id=>templates.find(t=>t.id===id)
const reference=k=>lookup('ref-'+k)?.data??demos[k]
const sideNote='固定镜头，从接近侧面拍摄单人全身。纯侧面若让两侧手腿重叠，镜头稍向前挪，直到两侧肩、肘、腕、髋、膝和踝都清楚可见。参考和练习请使用同一机位及动作版本。'
const measureNote='视频测量关键点、角度、位移和节奏。核心参与与肩带支撑属于教学口令。肌肉用力、逐节脊椎运动、呼吸状态、地面反力和腰椎负荷需额外测量或建模。'
const highlight={stretch:[[2,3,5,6],[1,4,5,6],[3,5,6]],plank:[[1,2],[1,4,6],[5,6]],hundred:[[1,4,5],[1,3,4],[4,5]],roll:[[4,6],[1,4],[1,4,5],[1,4,6],[4,6]]}
const thumbTime={stretch:3.3,plank:3,hundred:2.45,roll:1.95}
function home(){
 root.innerHTML=`${muscleMap()}<section class="hero"><div><span class="eyebrow">普拉提动作实验室</span><h1>看见动作，<br><em>练出控制力。</em></h1><p>从一段视频开始，看清关节位置与动作节奏。跟随参考骨架练习，把每一次调整落到具体画面。</p><div class="row">${btn('开始练习','practice/plank')}${btn('▷ 观看演示案例','demo','outline')}</div></div>
 <div class="heroVisual"><div class="visualTop"><span>前臂平板 · 侧面骨架</span>${tag('演示数据')}</div>${canvas('heroCanvas','',760,380)}<div class="visualBottom"><span><b>●</b> 识别关节　<span style="color:#f1d389">┄</span> 肩—踝参考线</span><span>稳定支撑阶段</span></div></div></section>
 <section id="library"><div class="sectionHead"><div><h2>动作库</h2><p>选择一个动作，查看教学分解或开始录制练习。</p></div><a class="textlink" href="#templates">查看我的模板</a></div><div class="grid">${Object.entries(moves).map(([k,m])=>`<article class="card"><a href="#move/${k}" aria-label="查看${m.name}"><div class="thumb">${tag(m.focus)}${canvas('thumb-'+k,'thumbCanvas',480,196)}</div></a><div class="cardBody"><h3>${m.name}</h3><p>${m.desc}</p><div class="cardFoot"><span>${m.type} · 侧面拍摄</span><a class="textlink" href="#move/${k}">查看动作</a></div></div></article>`).join('')}</div></section>
 <div class="callout"><div><strong>用自己的示范建立模板</strong><p>上传一段完整动作，可标注阶段，系统自动选择比较指标。</p></div>${btn('＋ 上传新模板','new','outline')}</div>`
 bindMuscleMap(root)
 skeleton($('heroCanvas'),demos.plank,3,{kind:'plank',highlight:[1,4,6]})
 for(const k of Object.keys(moves))skeleton($('thumb-'+k),demos[k],thumbTime[k],{kind:k,light:true,highlight:highlight[k][1]})
}
function player(id,title,data){
 const full=Boolean(data.frames[0]?.full)
 const coverage=full?limbCoverage(data.frames):null
 const partial=coverage?.incomplete.filter(x=>x.percent>=15).map(x=>x.name+' '+x.percent+'%').join('、')
 const quality=partial?'低置信度或缺失帧：'+partial+'。相关指标按实际识别情况评估。':''
 return `<div class="player"><div class="visualTop"><strong>${title}</strong>${tag(data.demo?'演示数据':data.filename?'本地视频':'本地骨架')}</div><div class="screen">${data.blob?`<video id="${id}Video" muted playsinline preload="auto" hidden></video>`:''}${canvas(id)}</div>${full?`<div class="visualBottom"><span><b>●</b> 左侧　<span style="color:#79b8ff">┄</span> 右侧</span><span id="${id}Limbs"></span></div>${quality?`<div class="visualBottom">${esc(quality)}</div>`:""}`:data.demo?'':'<div class="visualBottom">旧版骨架只保存了一侧。重新上传原视频可提取双侧。</div>'}</div>`
}
function controls(single=false){
 return `<div class="controls"><button id="play" type="button">播放</button><button type="button" id="prev" aria-label="上一帧">−1 帧</button><button type="button" id="next" aria-label="下一帧">＋1 帧</button><label><select id="speed" aria-label="播放速度"><option value="1">1×</option><option value="0.5">0.5×</option><option value="0.25">0.25×</option></select></label><input id="scrub" type="range" aria-label="动作时间" step="0.01"><output id="timestamp"></output></div><div class="row phase"><label>画面 <select id="mode" aria-label="画面模式"><option value="skeleton">纯骨架</option><option value="overlay">骨架叠加</option><option value="video">原视频</option></select></label>${!single?'<span id="referenceTime" class="label"></span>':''}</div>`
}
function playback(kind,a,b,rg,onFrame,bg){
 const right=b??a,slider=$('scrub'),mode=$('mode')
 const videos=[['ref',a],...(b?[['user',b]]:[])].flatMap(([id,d])=>{const video=$(id+'Video');if(!video)return [];const url=URL.createObjectURL(d.blob);video.src=url;lifecycle(()=>{video.pause();URL.revokeObjectURL(url)});return [[id,video]]})
 if(!videos.length)mode.disabled=true
 else if(a.blob&&(!b||b.blob))mode.value='overlay'
 let t=rg[0],playing=false,raf=0,last=0,marks=[]
 slider.min=rg[0];slider.max=rg[1]
 const bounded=(d,time)=>Math.max(d.start??0,Math.min(d.end??d.duration,time))
 const make=(id,data,time)=>{
  const video=videos.find(v=>v[0]===id)?.[1]
  const view=video?mode.value:'skeleton'
  if(video){video.hidden=view==='skeleton';if(!video.hidden&&video.readyState&&Math.abs(video.currentTime-time)>(playing?.065:.012))video.currentTime=time}
  const status=$(id+'Limbs')
  if(status){
   const frame=nearest(data.frames,time)
   const missing=missingLimbs(frame?.display??frame?.full)
   const estimated=frame?.display?' · 浅色点线为短时估计':''
   status.textContent=(missing.length?'当前帧未清楚识别：'+missing.join('、'):estimated?'当前帧：四肢可见，含估计':'当前帧：四肢齐全')+estimated
  }
  const current=marks.findLast(m=>t>=m.t)
  skeleton($(id),data,time,{kind,overlay:view==='overlay',mode:view,highlight:current?.joints??[],facing:b&&view==='skeleton'?(id==='ref'?bg?.a.facing:bg?.b.facing):1})
 }
 const set=time=>{
  const v=Number(time)
  if(!Number.isFinite(v))return
  t=Math.min(rg[1],Math.max(rg[0],v))
  const rt=bg?bounded(a,mapTime(t,bg.b,bg.a,kind)):t
  slider.value=t;$('timestamp').textContent=sec(t)
  if($('referenceTime'))$('referenceTime').textContent='参考 '+sec(rt)
  make('ref',a,rt);if(b)make('user',right,t);onFrame?.(t)
 }
 const clock=now=>{if(!playing)return;if(last)set(t+(now-last)/1000*Number($('speed').value));last=now;if(t>=rg[1])stop();else raf=requestAnimationFrame(clock)}
 const activationPlay=$('activationPlay')
 const stop=()=>{playing=false;cancelAnimationFrame(raf);if($('play'))$('play').textContent='播放';if(activationPlay)activationPlay.textContent='播放示范'}
 $('play').onclick=()=>{if(playing){stop();return}if(t>=rg[1]-.01)set(rg[0]);playing=true;last=0;$('play').textContent='暂停';if(activationPlay)activationPlay.textContent='暂停示范';raf=requestAnimationFrame(clock)}
 if(activationPlay)activationPlay.onclick=()=>$('play').click()
 slider.oninput=()=>{stop();set(slider.value)}
 $('prev').onclick=()=>{stop();set(t-1/FPS)}
 $('next').onclick=()=>{stop();set(t+1/FPS)}
 mode.onchange=()=>set(t)
 for(const [,v] of videos)v.onloadeddata=()=>set(t)
 lifecycle(stop)
 set(t)
 return {jump:time=>{stop();set(time)},setMarks:list=>{marks=list;set(t)}}
}
function teachingMarks(kind,data){
 const g=guide(kind,data)
 if(kind==='hundred')return [data.start??0,g.marks[0],g.end].map((t,i)=>({t:t??0,name:moves[kind].names[i],joints:highlight[kind][i]}))
 return moves[kind].names.map((name,i)=>({name,t:g.marks[i]??g.start,joints:highlight[kind][i]}))
}
function teachingCard(summary){
 const groups=[['发力提示',summary.cue],['常见错误',summary.errors],['动作标准',summary.standard]]
 const facts=summary.facts.map(m=>m.name+' '+fmt(m.value)+' '+m.unit).join(' · ')
 const basis=summary.reference?'根据当前片段的骨架变化生成练习参考。':'基于识别到的阶段和课程动作标准。'
 return `<section class="panel"><h3>自动动作总结</h3><p><strong>${esc(summary.label)}</strong></p>
 ${groups.map(([title,content])=>'<h3>'+title+'</h3><p>'+esc(content)+'</p>').join('')}
 ${facts?`<p><strong>视频观察</strong> ${Number.isFinite(summary.start)?sec(summary.start)+' – '+sec(summary.end)+' · ':''}${esc(facts)}</p>`:''}
 <p>${basis}发力提示为教学口令，常见错误供回放时核对。</p></section>`
}
function activationGuide(data,kind,summary){
 const detected=kind??summary?.kind
 const times=detected&&!guide(detected,data).issue?teachingMarks(detected,data):null
 return {kind:detected,times,pattern:summary?.pattern}
}
function showStage(set,config,time){
 if(config.times)set(Math.max(0,config.times.findLastIndex(mark=>time>=mark.t)))
}
function movementPage(kind,id){
 const custom=kind==='custom',template=lookup(id),m=custom?template:moves[kind]
 if(!m){missing();return}
 const d=custom?template.data:reference(kind)
 const marks=custom?d.marks??[]:teachingMarks(kind,d)
 const summary=custom||!d.demo?teachingSummary(d,custom?undefined:kind):null
 const activation=activationGuide(d,custom?undefined:kind,summary)
 const name=esc(m.name)
 root.innerHTML=head(name,custom?esc(m.view)+' · 自定义模板':m.type+' · '+m.desc,custom?'templates':'library',custom?'我的模板':'动作库')+
 `<div class="detail"><section class="panel"><h2>标准示范与骨架</h2>${d.demo?'<p>演示数据 · 合成关键点动画</p>':''}${player('ref','参考动作',d)}${controls(true)}<div class="row phase">${marks.map((x,i)=>chip(esc(x.name)+' · '+sec(x.t),'stage'+i)).join('')}</div><p id="cue" class="callout" aria-live="polite"></p></section>
 <aside class="stack"><div class="panel"><h3>开始练习</h3><p>${custom?esc(template.view)+'拍摄。请沿用模板的机位，避免关节遮挡。':sideNote}</p><div class="row">${btn('开始练习',custom?'practice/custom/'+id:'practice/'+kind)}${custom?'':btn('替换参考视频','replace/'+kind,'outline')}</div></div>
 ${summary?teachingCard(summary):`<div class="panel"><h3>发力口令</h3><p>${m.cues.join(' ')}</p><h3>常见错误</h3><p>${m.errors}</p></div>`}
 ${custom?'':`<div class="panel"><details><summary>力学简图与假设</summary><p>${m.physics}</p><p>骨架画面中的高亮连线给出侧面投影。模型假设相机固定，动作主要在侧面平面进行。</p></details></div>`}<div class="panel"><h3>视频测量范围</h3><p>${measureNote}</p></div></aside></div>${activationPanel(activation.kind,Boolean(activation.times),activation.pattern)}</section>`
 const setActivation=bindActivation(root,activation.kind,activation.times?i=>playbackUI.jump(activation.times[i].t):null,activation.pattern)
 setActivation(0)
 const playbackUI=playback(kind,d,null,[d.start??0,d.end??d.duration],t=>{
  const index=marks.findLastIndex(x=>t>=x.t)
  showStage(setActivation,activation,t)
  $('cue').textContent=custom?(marks[index]?.name??'自定义阶段'):(m.cues[index]??m.cues[0])
 })
 playbackUI.setMarks(marks)
 marks.forEach((x,i)=>$('stage'+i).onclick=()=>playbackUI.jump(x.t))
}
function missing(){root.innerHTML=head('找不到此动作或模板','可以从动作库或模板列表重新选择。')+btn('返回动作库','library')+'</section>'}
function templatesPage(){
 root.innerHTML=head('我的模板','模板视频、骨架与标注保存在当前浏览器。')+`<section class="panel"><div class="row">${btn('＋ 上传新模板','new')}</div>${templates.length?templates.map((x,i)=>`<div class="templateRow"><div><strong>${esc(x.name)}</strong> <span class="label">${esc(x.view)}</span></div><div class="row">${btn('打开',x.id.startsWith('ref-')?'move/'+x.id.slice(4):'move/custom/'+x.id,'outline')}${chip('删除','delete'+i)}</div></div>`).join(''):'<p style="margin-top:14px">还没有保存在此浏览器的模板。</p>'}</section></section>`
 templates.forEach((x,i)=>$('delete'+i).onclick=async()=>{
  if(!confirm('删除本地模板「'+x.name+'」？'))return
  await remove(x.id);templates=await entries();templatesPage()
 })
}
function capturePage(mode,kind,id){
 const custom=kind==='custom',template=lookup(id),m=custom?template:moves[kind],practice=mode==='practice',replace=mode==='replace',newTemplate=mode==='new'
 if(!newTemplate&&!m){missing();return}
 const name=esc(m?.name)
 const back=newTemplate?'templates':custom?'move/custom/'+id:'move/'+kind
 const title=practice?'开始练习 · '+name:replace?'替换参考 · '+name:'上传新模板'
 const instructions=custom?'请沿用模板机位（'+esc(template.view)+'），固定镜头并让所需关节完整入镜。':newTemplate?'固定镜头，拍摄单人全身，避免关节遮挡。选择与练习一致的拍摄视角。':sideNote
 root.innerHTML=head(title,instructions,back,newTemplate?'我的模板':'动作详情')+`<div class="detail"><section class="panel"><h2>${practice?'采集练习视频':'选择示范视频'}</h2><div class="fields">${newTemplate?'<label class="field">动作名称<input id="name" type="text" maxlength="48" placeholder="例如：侧卧抬腿"></label><label class="field">拍摄视角<select id="view"><option>侧面</option><option>正面</option><option>斜侧面</option><option>背面</option></select></label>':''}<label class="field">上传本地视频<input id="file" type="file" accept="video/*,.mp4,.webm,.mov"></label></div>
 ${practice?`<div class="row"><label class="field">摄像头<select id="cameraFacing"><option value="user">前置摄像头</option><option value="environment">后置摄像头</option></select></label>${chip('开启摄像头','camera')}${chip('开始录制','record')}${chip('结束录制','stop')}</div><p id="cameraNote" aria-live="polite"></p>`:''}
 <video id="preview" class="capture" playsinline muted hidden></video>
 <div id="trim" class="fields" hidden><p id="fileInfo"></p><div class="two"><label class="field">截取起点（秒）<input id="start" type="number" min="0" step="0.01"></label><label class="field">截取终点（秒）<input id="end" type="number" min="0" step="0.01"></label></div></div>
 <div id="progressBox" hidden><label for="progress" id="progressLabel">分析进度</label><progress id="progress" max="1" value="0"></progress></div>
 <p id="message" aria-live="polite" hidden></p><div class="row"><button type="button" class="btn" id="analyze" disabled>提取骨架</button><button type="button" class="btn outline" id="cancel" hidden>取消分析</button></div></section>
 <aside class="stack"><div class="panel"><h3>录制前检查</h3><ul><li>镜头固定，画面内只有一名练习者。</li><li>留出画面边缘空间，避免衣物、家具遮挡关节。</li><li>${newTemplate?'留出动作起止，截取一次完整动作。':custom?'截取与参考模板相同的一次完整动作。':kind==='hundred'?'保持桌面腿位，拍入至少四次连续拍击。':kind==='roll'?'拍入仰卧、卷起、回落和结束。':kind==='stretch'?'从屈膝侧拍入抓脚踝、保持和放下，保持至少 1 秒。':'拍入进入、稳定支撑及退出，稳定段至少 1.6 秒。'}</li></ul><p>单次分析最多 45 秒，模型每秒采样 20 帧。</p></div>
 ${practice&&!custom?`<div class="panel"><h3>当前参考</h3><p>${reference(kind).demo?'使用演示骨架。可替换为相同机位拍摄的真实参考。':'使用本地参考视频。'}</p><div class="row">${btn('替换参考视频','replace/'+kind,'outline')}${btn('打开演示对比',kind==='plank'?'demo':'demo/'+kind,'outline')}</div></div>`:''}</aside></div></section>`
 let input,stream,recorder,chunks=[],controller,captureTimer,previewURL,sourceVersion=0,disposed=false,openingCamera=false
 const preview=$('preview'),formButton=$('analyze'),file=$('file')
 function msg(text,okay=false){const elem=$('message');elem.hidden=!text;elem.className='notice'+(okay?' good':'');elem.textContent=text}
 function stopStream(){clearTimeout(captureTimer);stream?.getTracks().forEach(t=>t.stop());stream=null;preview.srcObject=null}
 function buttons(){
  if(!practice)return
  const recording=recorder?.state==='recording'
  $('record').disabled=!stream||recording||Boolean(controller)||openingCamera
  $('stop').disabled=!recording
  $('camera').disabled=Boolean(stream||controller)||openingCamera
  $('cameraFacing').disabled=recording||Boolean(controller)||openingCamera
 }
 lifecycle(()=>{disposed=true;controller?.abort();if(recorder?.state==='recording')recorder.stop();stopStream();if(previewURL)URL.revokeObjectURL(previewURL)})
 buttons()
 async function chosen(blob){
  const version=++sourceVersion
  stopStream();buttons();input=null;formButton.disabled=true;$('trim').hidden=true;preview.hidden=true
  if(previewURL){URL.revokeObjectURL(previewURL);previewURL=null}
  if(!blob)return
  msg('正在读取视频…',true)
  try{
   const data=await loadVideo(blob);data.dispose()
   if(disposed||version!==sourceVersion)return
   if(!Number.isFinite(data.duration)||data.duration<1)throw new Error('视频至少需要 1 秒。')
   previewURL=URL.createObjectURL(blob);preview.src=previewURL;preview.controls=true;preview.hidden=false
   input=blob;$('start').value='0';$('end').value=Math.floor(Math.min(45,data.duration)*100)/100
   $('start').max=$('end').max=Math.floor(data.duration*100)/100
   $('fileInfo').textContent=(blob.name??'摄像头录制')+' · '+sec(data.duration);$('trim').hidden=false;formButton.disabled=false;msg('')
  }catch(e){if(!disposed&&version===sourceVersion)msg(e.message)}
 }
 file.onchange=()=>chosen(file.files[0])
 for(const field of ['start','end'])$(field).onchange=()=>{const t=Number($(field).value);if(input&&t>=0&&t<=Number($(field).max))preview.currentTime=t}
 if(practice){
  const facingSelect=$('cameraFacing')
  async function openCamera(){
   if(openingCamera||controller||recorder?.state==='recording')return
   const version=++sourceVersion
   const facing=facingSelect.value
   openingCamera=true
   stopStream()
   buttons()
   try{
    if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw new Error('当前浏览器不支持摄像头录制。')
    const facingMode=facing==='environment'?{exact:facing}:{ideal:facing}
    const acquired=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:1280},height:{ideal:720},facingMode},audio:false})
    if(disposed||version!==sourceVersion||controller){acquired.getTracks().forEach(track=>track.stop());return}
    stream=acquired;preview.removeAttribute('src');preview.srcObject=stream;preview.controls=false;preview.hidden=false
    await preview.play()
    if(disposed||version!==sourceVersion)return
    msg('')
    $('cameraNote').textContent='摄像头已开启。确认全身入镜后点击开始录制。'
   }catch(e){
    if(!disposed&&version===sourceVersion){
     stopStream()
     $('cameraNote').textContent=''
     msg(e.name==='NotAllowedError'?'请检查浏览器的摄像头权限，或直接上传视频。':'无法开启所选摄像头。请尝试切换摄像头或上传视频。')
    }
   }finally{
    openingCamera=false
    if(!disposed)buttons()
   }
  }
  $('camera').onclick=openCamera
  facingSelect.onchange=()=>{if(stream)openCamera()}
  $('record').onclick=()=>{
   try{
    chunks=[];recorder=new MediaRecorder(stream)
    recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
    recorder.onstop=()=>{
     if(disposed)return
     $('cameraNote').textContent='录制结束。'
     const type=recorder.mimeType||chunks[0]?.type||'video/webm',ext=type.includes('mp4')?'mp4':'webm'
     chosen(new File(chunks,'录制练习.'+ext,{type}))
    }
    recorder.start();buttons();file.disabled=true;formButton.disabled=true
    recorder.addEventListener('stop',()=>{if(!disposed)file.disabled=false},{once:true})
    $('cameraNote').textContent='录制中 · 最长 40 秒'
    captureTimer=setTimeout(()=>{if(recorder.state==='recording')recorder.stop()},40000)
   }catch(e){msg(e.message);stopStream();buttons()}
  }
  $('stop').onclick=()=>{if(recorder?.state==='recording')recorder.stop()}
 }
 $('cancel').onclick=()=>controller?.abort()
 formButton.onclick=async()=>{
  const enteredName=$('name')?.value.trim(),view=$('view')?.value??(template?.view||'侧面')
  if(newTemplate&&!enteredName){msg('请填写动作名称。');$('name').focus();return}
  const start=Number($('start').value),end=Number($('end').value)
  if(!input||!(end-start>=1&&end-start<=45&&start>=0&&end<=Number($('end').max))){msg('请输入视频范围内的起止时间，时长应为 1 至 45 秒。');return}
  controller=new AbortController()
  preview.pause();stopStream();buttons();file.disabled=true;formButton.disabled=true;$('progressBox').hidden=false;$('cancel').hidden=false;msg('')
  try{
   const data=await analyze(input,{start,end,signal:controller.signal,onProgress:(n,text)=>{if(disposed)return;$('progress').value=n;$('progressLabel').textContent=text+' · '+Math.round(n*100)+'%'}})
   if(disposed)return
   data.view=view
   const coverage=limbCoverage(data.frames)
   if(!coverage.accepted){
    if(!coverage.detected){
     msg('未识别到可用的人体骨架。请确保单人全身入镜且光线充足。')
     return
    }
    msg('肩与髋同时可靠的帧占 '+coverage.usablePercent+'%，不足以建立稳定的躯干参考。请检查全身是否入镜，或缩短到人物清晰可见的动作片段。')
    return
   }
   if(newTemplate){editTemplate({id:crypto.randomUUID(),name:enteredName,view,data});return}
   if(replace){
    const checked=guide(kind,data)
    if(checked.issue&&kind!=='roll'){msg(checked.issue);return}
    const entry={id:'ref-'+kind,name:m.name+' · 课程参考',view,data}
    if(kind==='roll'){editTemplate(entry,kind);return}
    await save(entry);templates=await entries();location.hash='move/'+kind;return
   }
   result={kind,id,a:custom?template.data:reference(kind),b:data,template}
   location.hash='result'
  }catch(e){if(!disposed)msg(e.name==='AbortError'?'分析已取消。':'分析失败。'+e.message)}
  finally{controller=null;if(!disposed&&$('analyze')===formButton){file.disabled=false;formButton.disabled=false;$('cancel').hidden=true;$('progressBox').hidden=true;buttons()}}
 }
}
function rollFields(data,prefix){
 const g=guide('roll',data),start=data.start??0,end=data.end??data.duration
 const fallback=[0,.16,.42,.55,.96].map(v=>start+v*(end-start))
 const list=g.marks.length===5?g.marks:fallback
 return moves.roll.names.map((label,i)=>`<label class="field">${label}（秒）<input type="number" min="${start}" max="${end}" step="0.01" id="${prefix+i}" value="${list[i].toFixed(2)}"></label>`).join('')
}
function readRoll(data,prefix){
 const m=moves.roll.names.map((_,i)=>Number($(prefix+i).value))
 const start=data.start??0,end=data.end??data.duration
 if(m[0]<start-.01||m[4]>end+.01||!(m[0]<m[1]&&m[1]<m[2]&&m[2]<=m[3]&&m[3]<m[4]))throw new Error('请按动作顺序填写范围内的五个阶段时间。')
 data.rollMarks=m
}
function editTemplate(entry,kind){
 cleanup.splice(0).reverse().forEach(fn=>fn())
 const d=entry.data,roll=kind==='roll',summary=teachingSummary(d,kind)
 const activation=activationGuide(d,kind,summary)
 const comparison=roll?null:automaticComparison(d,summary.kind)
 root.innerHTML=head(roll?'确认 Roll Up 参考阶段':'标注骨架模板',esc(entry.name),roll?'move/roll':'templates',roll?'动作详情':'我的模板')+`<div class="detail"><section class="panel">${player('ref','示范预览',d)}${controls(true)}<div id="marks" class="row phase"></div>${roll?'':`<div class="fields"><label class="field">阶段名称<input id="markName" maxlength="28" placeholder="例如：最高点"></label><div class="row">${chip('标记当前时间','mark')}</div></div>`}</section>
 <section class="panel"><h3>${roll?'确认或修正阶段时间':'保存模板'}</h3>
 ${roll?`<div class="fields">${rollFields(d,'editRoll')}</div>`:`<p>将自动比较 ${comparison.selected.map(key=>customMetrics[key][0]).join('、')}。阶段标注可选。</p><p>评分采用课程原型容差，保存后可直接上传练习视频。</p>`}
 <p id="editMessage" class="notice" hidden aria-live="polite"></p><button class="btn" type="button" id="save">保存${roll?'参考':'模板'}</button></section></div><div class="stack phase">${teachingCard(summary)}</div>${activationPanel(activation.kind,Boolean(activation.times),activation.pattern)}</section>`
 let t=d.start,marks=[]
 const setActivation=bindActivation(root,activation.kind,activation.times?i=>ui.jump(activation.times[i].t):null,activation.pattern)
 setActivation(0)
 const ui=playback(kind,d,null,[d.start,d.end],time=>{t=time;showStage(setActivation,activation,time)})
 const fillMarks=()=>{
  $('marks').innerHTML=marks.map((m,i)=>chip(esc(m.name)+' · '+sec(m.t),'go'+i)+chip('移除','drop'+i)).join('')
  marks.forEach((m,i)=>{$('go'+i).onclick=()=>ui.jump(m.t);$('drop'+i).onclick=()=>{marks.splice(i,1);fillMarks()}})
 }
 if(roll)moves.roll.names.forEach((_,i)=>$('editRoll'+i).onchange=()=>ui.jump(Number($('editRoll'+i).value)))
 else $('mark').onclick=()=>{
  const name=$('markName').value.trim()
  if(!name)return
  marks.push({name,t});marks.sort((a,b)=>a.t-b.t);$('markName').value='';fillMarks()
 }
 $('save').onclick=async()=>{
  const node=$('editMessage'),saveButton=$('save');saveButton.disabled=true
  try{
   if(roll){
    readRoll(d,'editRoll')
    const check=guide('roll',d);if(check.issue)throw new Error(check.issue)
   }else{
    entry.autoComparison=comparison
    d.marks=marks
   }
   await save(entry);templates=await entries();location.hash=roll?'move/roll':'move/custom/'+entry.id
  }catch(e){node.hidden=false;node.textContent=e.message;saveButton.disabled=false}
 }
}
function resultPage(){
 if(!result){missing();return}
 const {kind,id,a,b,template}=result,custom=kind==='custom',m=custom?template:moves[kind]
 const referenceKind=custom?teachingSummary(a).kind:kind
 const comparison=custom?(template.autoComparison??automaticComparison(a,referenceKind)):null
 const report=compare(kind,a,b,comparison?.selected,comparison?.tolerances)
 const {total,issues,metrics}=report,displayScore=total?.toFixed(1),level=Number(displayScore)>=90?'S':Number(displayScore)>=75?'A':Number(displayScore)>=60?'B':'C'
 const changes=metrics.filter(x=>x.score!==null?x.score<99.95:Number.isFinite(x.diff)&&Math.abs(x.diff)>.0005).sort((x,y)=>(x.score??100)-(y.score??100)).slice(0,3)
 const feedback=changes.map(x=>coachingFeedback(kind,metrics.indexOf(x),x,comparison?.selected,referenceKind))
 const showMetrics=i=>i===null?'—':i.toFixed(1)+' 分'
 const hasDemo=a.demo||b.demo
 const back=custom?'move/custom/'+id:'move/'+kind,retry=custom?'practice/custom/'+id:'practice/'+kind
 const marks=kind==='hundred'?report.b.marks.map((t,i)=>({t,name:'周期边界 '+(i+1)})):custom?(a.marks??[]).map(x=>({...x,t:mapTime(x.t,report.a,report.b,kind),name:'参考 · '+x.name})):moves[kind].names.map((name,i)=>({name,t:report.b.marks[i],joints:highlight[kind][i]})).filter(x=>Number.isFinite(x.t))
 const range=[b.start??0,b.end??b.duration]
 root.innerHTML=head(esc(m.name)+' · 对比报告',hasDemo?'演示数据 · 含合成参考或练习骨架':'本地视频分析 · 时间戳以各自原视频为准',back,'动作详情')+
 `<section class="panel"><div class="two">${player('ref','参考',a)}${player('user','练习',b)}</div>${controls()}<div class="row phase">${marks.map((x,i)=>chip(esc(x.name)+' · '+sec(x.t),'resultMark'+i)).join('')}</div><p style="margin-top:9px">${kind==='plank'?'稳定支撑段':kind==='hundred'?'完整拍击周期':kind==='stretch'?'站姿拉伸保持段':kind==='roll'?'按动作阶段对齐':'按截取片段比例对齐'} · 练习分析区间 ${sec(report.b.start)} – ${sec(report.b.end)}${kind==='plank'?' · 骨架虚线表示肩—踝连线':''}</p>
 ${kind==='roll'?'<details><summary>修正 Roll Up 关键帧</summary><div class="two"><div><h3>参考时间</h3><div class="fields">'+rollFields(a,'refRoll')+'</div></div><div><h3>练习时间</h3><div class="fields">'+rollFields(b,'userRoll')+'</div></div></div><p id="rollError" class="notice" hidden></p>'+chip('重新对齐并计算','fixRoll')+'</details>':''}</section>
 <div class="two" style="margin-top:16px"><section class="panel"><h2>${custom?'模板相似度':'动作标准度'}</h2><div class="score"><strong>${displayScore??'—'}</strong>${total!==null&&!custom?tag(level+' 级'):''}</div><p>${custom?'根据示范自动选择指标，与本地模板比较。':'分数表示与本课程参考动作的符合度。'}</p>${!custom?'<p>S ≥ 90 · A ≥ 75 · B ≥ 60 · C &lt; 60</p>':''}
 ${issues.length?`<div class="notice"><strong>数据不足，无法给出综合评分</strong><ul>${issues.map(x=>'<li>'+esc(x)+'</li>').join('')}</ul></div>`:total===null?'<p>暂无综合评分。可查看下方分项数据。</p>':''}
 <details><summary>评分规则与来源</summary><p>容差内为 100 分。超出容差后，每多偏差 1 倍容差扣 25 分，最低 0 分；总分采用加权平均。各参考值取自本次参考序列。权重与初始容差为课程原型参数。</p><p>参考来源：${a.demo?'合成演示数据':esc(a.filename??'已保存骨架')}</p><p>${measureNote}</p></details></section>
 <section class="panel"><h2>分项雷达图</h2>${canvas('radar','chart',440,222)}<p>${metrics.every(x=>x.score!==null)?'各轴范围 0–100 分。':'需要分项评分才能绘制成绩。'}</p></section></div>
 <section class="panel" style="margin-top:16px"><h2>分项测量</h2><div class="metrics">${metrics.map(x=>`<article class="metric"><strong>${x.name}</strong><b>${Number.isFinite(x.diff)?showMetrics(x.score):'无法评估'}</b><small>参考 ${fmt(x.reference)} · 练习 ${fmt(x.value)}<br>差异 ${Number.isFinite(x.diff)&&x.diff>0?'+':''}${fmt(x.diff)}（${x.unit}）<br>容差 ${x.tolerance??'未配置'} · 权重 ${Math.round((custom?1/metrics.length:x.weight)*100)}%</small></article>`).join('')}</div></section>
 <div class="two" style="margin-top:16px"><section class="panel"><h2>${report.practice.label||'时序图'}</h2>${canvas('timeline','chart',635,205)}<p><span style="color:#21815b">● 练习</span>　<span style="color:#ac722e">● 对齐后的参考</span>　横轴为练习原视频时间</p></section>
 </div><section class="panel coachingPanel"><h2>下一次练习怎么发力</h2>
 ${changes.length?`<div class="coachingChoices">${changes.map((x,i)=>`<article class="coachingChoice">
 <button class="chip hint" type="button" id="hint${i}" aria-pressed="false"><strong>${sec(x.t)} · ${x.name}${x.observation?' · '+x.observation:''}</strong><br>练习 ${fmt(x.value)}，参考 ${fmt(x.reference)}（${x.unit}） · 查看证据帧</button>
 <p>${feedback[i].cue}</p></article>`).join('')}</div>${feedbackDiagram()}`:issues.length?'<p>先按报告提示重新拍摄，确保关键关节清晰可见。</p>':'<p>本次可评分指标均在容差范围内。可回到动作详情，复习各阶段的发力重点。</p>'}
 <div class="row phase">${btn('重新拍摄或上传',retry)}${btn('返回动作库','library','outline')}</div></section>${!b.demo?`<div class="stack phase">${teachingCard(teachingSummary(b,custom?undefined:kind))}</div>`:''}</section>`
 const series=[{data:report.reference.curve.map(x=>({...x,t:mapTime(x.t,report.a,report.b,kind)})),color:'#ac722e'},{data:report.practice.curve,color:'#21815b'}]
 const ui=playback(kind,a,b,range,t=>timeline($('timeline'),series,t,range),report)
 if(hasDemo){let warning=document.createElement('p');warning.className='notice good';warning.textContent='标注为演示数据的画面使用合成骨架。上传同机位真实参考后可进行真实视频对比。';root.querySelector('.pageHead').after(warning)}
 radar($('radar'),metrics)
 ui.setMarks(marks)
 marks.forEach((m,i)=>$('resultMark'+i).onclick=()=>ui.jump(m.t))
 function selectFeedback(i){
  changes.forEach((_,j)=>$('hint'+j).setAttribute('aria-pressed',String(j===i)))
  showFeedbackDiagram(root,feedback[i],changes[i].name)
 }
 if(changes.length)selectFeedback(0)
 changes.forEach((x,i)=>$('hint'+i).onclick=()=>{selectFeedback(i);ui.jump(x.t);$('scrub').scrollIntoView({block:'center',behavior:'smooth'})})
 if(kind==='roll'){
  $('fixRoll').onclick=()=>{
   const old=a.rollMarks
   try{
    readRoll(a,'refRoll');readRoll(b,'userRoll');render()
   }catch(e){a.rollMarks=old;$('rollError').textContent=e.message;$('rollError').hidden=false}
  }
  for(const [prefix,d] of [['refRoll',a],['userRoll',b]])moves.roll.names.forEach((_,i)=>$(prefix+i).onchange=()=>{
   const t=Number($(prefix+i).value);if(d===b)ui.jump(t);else ui.jump(mapTime(t,report.a,report.b,kind))
  })
 }
}
function render(){
 const [page,k,id]=location.hash.slice(1).split('/')
 cleanup.splice(0).reverse().forEach(fn=>fn())
 window.scrollTo(0,0)
 if(page==='move')movementPage(k,id)
 else if(page==='practice'||page==='replace'||page==='new')capturePage(page,k,id)
 else if(page==='templates')templatesPage()
 else if(page==='demo'){
  const kind=Object.hasOwn(moves,k)?k:'plank'
  result={kind,a:demos[kind],b:sample(kind,true)};resultPage()
 }else if(page==='result')resultPage()
 else {
  home()
  if(page==='library')$('library').scrollIntoView()
 }
}
try{templates=await entries()}catch(e){console.warn('本地模板读取失败',e)}
window.addEventListener('hashchange',render)
render()
