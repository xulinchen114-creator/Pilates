import {edges,nearest} from './motion.mjs'
import {bodyEdges,rightJoint,visible as valid} from './landmarks.mjs'
const colors={dark:{line:'#8cd1ae',dot:'#d5f199',grid:'#25453a',hint:'#f1d389'},light:{line:'#4f8a6e',dot:'#2d644d',grid:'#d9e5d9',hint:'#aa6e22'}}
export function skeleton(canvas,d,t,{light=false,overlay=false,highlight=[],kind='',mode='skeleton',facing=1}={}){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height,theme=colors[light?'light':'dark']
 c.clearRect(0,0,w,h)
 if(mode==='video')return
 const f=nearest(d.frames,t)
 if(!f)return
 const zoom=canvas.classList.contains('thumbCanvas')&&kind!=='stretch'?1.38:1
 const fit=Math.min(w/d.aspect,h)*zoom, dx=(w-fit*d.aspect)/2,dy=(h-fit)/2
 const to=p=>[dx+fit*(facing===-1?d.aspect-p.x:p.x),dy+fit*p.y]
 const points=f.display??f.full??f.p
 const selected=f.full?highlight.map(i=>f.metricJoints[i]):highlight
 const rightColor=light?'#3369a0':'#79b8ff'
 const stroke=(a,b)=>{c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()}
 if(!overlay){
  const step=Math.max(18,w/23)
  c.strokeStyle=theme.grid;c.lineWidth=1;c.setLineDash([])
  for(let x=w%step/2;x<w;x+=step)stroke([x,0],[x,h])
  for(let y=h%step/2;y<h;y+=step)stroke([0,y],[w,y])
  c.strokeStyle=light?'#b9ccbd':'#3e6455'
  const floor=Math.min(h-8,dy+fit*(kind==='stretch'?.915:.74))
  stroke([w*.09,floor],[w*.91,floor])
 }
 const radius=w*.009
 if(valid(f.p[1])&&valid(f.p[6])&&kind==='plank'){
  c.strokeStyle=theme.hint;c.globalAlpha=.60;c.lineWidth=1.4;c.setLineDash([6,7])
  stroke(to(f.p[1]),to(f.p[6]));c.setLineDash([]);c.globalAlpha=1
 }
 c.lineCap='round'
 for(const [i,j] of f.full?bodyEdges:edges){
  if(!valid(points[i])||!valid(points[j]))continue
  const right=f.full&&rightJoint(i)&&rightJoint(j)
  c.strokeStyle=selected.includes(i)&&selected.includes(j)?theme.hint:right?rightColor:theme.line
  c.lineWidth=w*.006
  const estimated=points[i].estimated||points[j].estimated
  c.globalAlpha=estimated ? .52 : 1
  c.setLineDash(estimated?[2,5]:right?[7,4]:[])
  stroke(to(points[i]),to(points[j]))
  c.setLineDash([]);c.globalAlpha=1
 }
 if(valid(f.p[0])){
  const [x,y]=to(f.p[0]);c.beginPath();c.arc(x+(facing===1?-1:1)*radius*.9,y-radius*.8,radius*2.7,0,Math.PI*2);c.strokeStyle=theme.line;c.lineWidth=w*.004;c.stroke()
 }
 for(const [i,p] of points.entries()){
  if(!valid(p)||(f.full&&i<11&&i!==0&&i!==7&&i!==8))continue
  const [x,y]=to(p)
  c.globalAlpha=p.estimated ? .52 : 1
  if(selected.includes(i)){c.beginPath();c.arc(x,y,radius*2.5,0,Math.PI*2);c.fillStyle=theme.hint+'3b';c.fill()}
  c.beginPath();c.arc(x,y,selected.includes(i)?radius*1.14:radius*.72,0,Math.PI*2);c.fillStyle=selected.includes(i)?theme.hint:f.full&&rightJoint(i)?rightColor:theme.dot;c.fill();c.globalAlpha=1
 }
 const anchor=kind==='plank'?(highlight.includes(4)?4:highlight.includes(1)?1:null):kind==='hundred'&&highlight.includes(3)?3:kind==='roll'&&highlight.includes(1)?1:null
 if(anchor!==null&&valid(f.p[anchor])){
  const [x,y]=to(f.p[anchor]),down=kind==='roll'&&highlight.includes(6),horizontal=kind==='plank'&&anchor===1
  const ax=horizontal?x-30:x+16,ay=horizontal?y-12:y+(down?19:-18),ex=horizontal?x+12:x+16,ey=horizontal?ay:y+(down?62:-61),sign=down?1:-1
  c.strokeStyle=theme.hint;c.lineWidth=2;stroke([ax,ay],[ex,ey])
  if(horizontal){stroke([ex,ey],[ex-7,ey-5]);stroke([ex,ey],[ex-7,ey+5])}
  else {stroke([ex,ey],[ex-5,ey-sign*7]);stroke([ex,ey],[ex+5,ey-sign*7])}
 }
}
export function radar(canvas,metrics){
 const ctx=canvas.getContext('2d'),n=metrics.length,w=canvas.width,h=canvas.height
 ctx.clearRect(0,0,w,h)
 if(!n)return
 const point=(j,s)=>{const a=j*2*Math.PI/Math.max(3,n)-Math.PI/2;return [w/2+Math.cos(a)*s*72,h/2+Math.sin(a)*s*72]}
 const poly=(scores,fill,stroke)=>{ctx.beginPath();scores.forEach((s,i)=>ctx.lineTo(...point(i,s)));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}ctx.strokeStyle=stroke;ctx.stroke()}
 for(const s of [.25,.5,.75,1])poly(Array(Math.max(3,n)).fill(s),null,'#d5e4d7')
 for(let i=0;i<Math.max(3,n);i++){ctx.beginPath();ctx.moveTo(w/2,h/2);ctx.lineTo(...point(i,1));ctx.strokeStyle='#d5e4d7';ctx.stroke()}
 if(metrics.every(x=>x.score!==null)){
  if(n>=3)poly(metrics.map(x=>x.score/100),'#84bc984d','#276447')
  metrics.forEach((m,i)=>{ctx.beginPath();ctx.arc(...point(i,m.score/100),4,0,Math.PI*2);ctx.fillStyle='#276447';ctx.fill()})
 }
 ctx.font='13px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#345548'
 metrics.forEach((m,i)=>{const [x,y]=point(i,1.38);ctx.fillText(m.name,x,y,110)})
}
export function timeline(canvas,series,current,range){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height,l=50,r=w-16,a=14,b=h-34
 c.clearRect(0,0,w,h)
 const vals=series.flatMap(s=>s.data.map(x=>x.y))
 if(!vals.length){c.fillStyle='#52615a';c.font='15px sans-serif';c.fillText('无法评估',l,40);return}
 const lo=Math.min(...vals),hi=Math.max(...vals),dy=Math.max(.01,hi-lo)
 const x=t=>l+(r-l)*(t-range[0])/Math.max(.05,range[1]-range[0]),y=v=>b-(b-a)*(v-lo)/dy
 c.font='13px sans-serif'
 for(let i=0;i<=4;i++){
  const v=lo+dy*i/4;c.strokeStyle='#e4ebe4';c.beginPath();c.moveTo(l,y(v));c.lineTo(r,y(v));c.stroke()
  c.fillStyle='#52615a';c.textAlign='right';c.fillText(Number(v.toFixed(2)),l-5,y(v)+4)
  const t=range[0]+(range[1]-range[0])*i/4;c.textAlign='center';c.fillText(t.toFixed(1)+' s',x(t),h-11)
 }
 c.save();c.beginPath();c.rect(l,a-2,r-l,b-a+4);c.clip()
 for(const s of series){c.strokeStyle=s.color;c.lineWidth=2;c.beginPath();s.data.forEach((f,i)=>{if(!i||f.t-s.data[i-1].t>.4)c.moveTo(x(f.t),y(f.y));else c.lineTo(x(f.t),y(f.y))});c.stroke()}
 c.setLineDash([4,4]);c.strokeStyle='#42564b';c.beginPath();c.moveTo(x(current),a);c.lineTo(x(current),b);c.stroke();c.restore()
}
