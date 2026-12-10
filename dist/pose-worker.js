let model
self.onmessage=async ({data})=>{
 try{
  if(data.init){
   const {FilesetResolver,PoseLandmarker}=await import("./vision/vision_bundle.mjs")
   const files=await FilesetResolver.forVisionTasks(new URL('./vision/wasm',location.href).href)
   model=await PoseLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:new URL('./vision/pose-full.task',location.href).href,delegate:'CPU'},runningMode:'VIDEO',numPoses:1,minPoseDetectionConfidence:.48,minPosePresenceConfidence:.48})
   postMessage({ready:true})
   return
  }
  const {bitmap,ms}=data
  try {postMessage({points:model.detectForVideo(bitmap,ms).landmarks[0]??null})}
  finally {bitmap.close()}
 }catch(e){postMessage({error:e.message||String(e)})}
}
