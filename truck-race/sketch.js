// Convert ink columns to a continuous, paintable side profile.
function traceBody(data,w,h){
 const cols=[]
 let top=h,bottom=0
 for(let x=0;x<w;x++){
  let a=h,b=-1
  for(let y=0;y<h;y++)if(data[4*(y*w+x)+3]>100){a=Math.min(a,y);b=y}
  if(b<0)continue
  cols.push({x,a,b})
  top=Math.min(top,a);bottom=Math.max(bottom,b)
 }
 if(cols.length<45||bottom-top<22)return null
 const start=cols[0].x,width=cols.at(-1).x-start,height=bottom-top
 const size=Math.min(200,Math.max(95,500*height/width))
 const points=[]
 let j=0
 for(let i=0;i<=100;i++){
  const x=start+width*i/100
  while(j<cols.length-2&&cols[j+1].x<x)j++
  const l=cols[j],r=cols[j+1],f=(x-l.x)/(r.x-l.x)
  const scale=k=>Math.round((l[k]*(1-f)+r[k]*f-top)/height*(size-36))
  points.push([50+i*5,246-size+scale('a'),282-size+scale('b')])
 }
 const path=p=>'M'+p.map(([x,a])=>x+' '+a).join('L')+'L'+p.slice().reverse().map(([x,,b])=>x+' '+b).join('L')+'Z'
 const area=points.reduce((sum,[,a,b])=>sum+b-a,0)/points.length
 const center=points.slice(15,80).reduce((best,p)=>p[2]-p[1]>best[2]-best[1]?p:best)
 return {
  parts:{rear:path(points.slice(0,56)),front:path(points.slice(55))},
  sticker:center[0]+' '+Math.round((center[1]+center[2])/2)+') scale('+Math.min(1,(center[2]-center[1])/68)+')',
  mounts:[points[20][1]+18,points[80][1]+18],
  drag:Math.round(size/45),weight:2+Math.round(area/40)
 }
}
if(typeof module!=='undefined')module.exports=traceBody
