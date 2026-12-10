import {FPS} from './motion.mjs'
import {buildFrames} from './landmarks.mjs'
export function waitEvent(node,event,signal,timeout=12000){
 return new Promise((resolve,reject)=>{
  signal?.throwIfAborted()
  const finish=(err)=>{clearTimeout(timer);node.removeEventListener(event,ok);node.removeEventListener('error',fail);signal?.removeEventListener('abort',abort);err?reject(err):resolve()}
  const ok=()=>finish(),fail=()=>finish(new Error('无法读取视频。请尝试 MP4（H.264）或 WebM。')),abort=()=>finish(signal.reason)
  const timer=setTimeout(()=>finish(new Error('读取视频超时。')),timeout)
  node.addEventListener(event,ok,{once:true});node.addEventListener('error',fail,{once:true});signal?.addEventListener('abort',abort,{once:true})
 })
}
export async function loadVideo(blob,signal){
 const video=document.createElement('video')
 video.preload='auto';video.muted=true;video.playsInline=true
 const url=URL.createObjectURL(blob)
 video.src=url
 try{
  await waitEvent(video,'loadeddata',signal)
  if(!Number.isFinite(video.duration)){
   const event=waitEvent(video,'seeked',signal);video.currentTime=1e6;await event
   const duration=video.currentTime
   if(!Number.isFinite(video.duration)&&duration>0)video.recordedDuration=duration
  }
  return {video,duration:video.recordedDuration??video.duration,dispose:()=>{video.removeAttribute('src');video.load();URL.revokeObjectURL(url)}}
 }catch(e){URL.revokeObjectURL(url);throw e}
}
export async function analyze(blob,{start=0,end=Infinity,onProgress,signal}){
 const {video,duration,dispose}=await loadVideo(blob,signal)
 let worker
 try{
  end=Math.min(end,duration)
  if(!Number.isFinite(end)||end-start<1||start<0)throw new Error('请选择至少 1 秒的完整动作。')
  if(end-start>45)throw new Error('请选择 45 秒以内的一次完整动作。')
  const aspect=video.videoWidth/video.videoHeight
  worker=new Worker(new URL('./pose-worker.js',import.meta.url))
  const request=(payload,transfer=[])=>new Promise((resolve,reject)=>{
   signal?.throwIfAborted()
   const settle=(error,value)=>{clearTimeout(timer);signal?.removeEventListener('abort',stop);worker.onmessage=null;worker.onerror=null;error?reject(error):resolve(value)}
   const stop=()=>settle(signal.reason)
   const timer=setTimeout(()=>settle(new Error('姿态模型响应超时，请刷新后重试。')),35000)
   worker.onerror=(e)=>settle(new Error(e.message||'姿态模型加载失败。'))
   worker.onmessage=({data})=>data.error?settle(new Error(data.error)):settle(null,data)
   signal?.addEventListener('abort',stop,{once:true})
   worker.postMessage(payload,transfer)
  })
  onProgress?.(0,'加载本地姿态模型')
  await request({init:true})
  const canvas=document.createElement('canvas')
  const scale=Math.min(1,960/Math.max(video.videoWidth,video.videoHeight))
  canvas.width=Math.round(video.videoWidth*scale);canvas.height=Math.round(video.videoHeight*scale)
  const context=canvas.getContext('2d')
  const raw=[]
  for(let i=0,n=Math.ceil((end-start)*FPS);i<n;i++){
   signal?.throwIfAborted()
   const t=start+i/FPS
   if(Math.abs(video.currentTime-t)>.002){const seek=waitEvent(video,'seeked',signal);video.currentTime=t;await seek}
   context.drawImage(video,0,0,canvas.width,canvas.height)
   const bitmap=await createImageBitmap(canvas)
   const {points}=await request({bitmap,ms:Math.round(t*1000)},[bitmap])
   raw.push({t,points})
   if(i%4===0||i===n-1)onProgress?.((i+1)/n,'提取骨架与置信度')
  }
  const frames=buildFrames(raw,aspect)
  return {frames,aspect,duration,start,end,blob,filename:blob.name}
 }finally {worker?.terminate();dispose()}
}
let db
async function database(){
 if(!db)db=new Promise((resolve,reject)=>{
  const req=indexedDB.open('pilates-motion-lab',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('templates',{keyPath:'id'})
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
 })
 return db
}
async function store(mode,work){
 const d=await database()
 return new Promise((resolve,reject)=>{
  const tx=d.transaction('templates',mode),request=work(tx.objectStore('templates'))
  tx.oncomplete=()=>resolve(request.result);tx.onabort=tx.onerror=()=>reject(tx.error??request.error)
 })
}
export const entries=()=>store('readonly',s=>s.getAll())
export const save=entry=>store('readwrite',s=>s.put(entry))
export const remove=id=>store('readwrite',s=>s.delete(id))
