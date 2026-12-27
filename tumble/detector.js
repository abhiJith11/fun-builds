// Worklet emits counts and peak levels only. Output stays silent.
class Detector extends AudioWorkletProcessor {
 constructor(){
  super()
  this.sensitivity=50
  this.port.onmessage=e=>this.sensitivity=e.data
  this.last=-Infinity
  this.floor=this.count=this.peak=this.frames=0
 }
 process(inputs){
  const channel=inputs[0][0]
  if(!channel)return true
  let peak=0
  for(const sample of channel)peak=Math.max(peak,Math.abs(sample))
  const threshold=Math.max(.35*10**(-this.sensitivity/50),this.floor*3)
  const hit=peak>threshold && currentTime-this.last>.085
  if(hit){this.count++;this.last=currentTime}
  this.floor+=(peak-this.floor)*.045
  this.peak=Math.max(peak,this.peak)
  if(hit||++this.frames>=18){
   this.port.postMessage([this.count,this.peak])
   this.peak=this.frames=0
  }
  return true
 }
}
registerProcessor('detector',Detector)
