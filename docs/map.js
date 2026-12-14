const img=new Image(),c=$('cv'),ctx=c.getContext('2d'),box=$('view')
let mode='浏览',z=1,x=0,y=0,w,h,base=1,ready=false,measure=[],cal=[],route=load('path',[]),pins=load('pins',[]),ratio=load('ratio',0)
const delta=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),fmt=d=>ratio?(d*ratio).toFixed(1)+' 尺 / '+(d*ratio*.3048).toFixed(1)+' 米':d.toFixed(1)+' px'
const local=([a,b])=>[(a-x)/z,(b-y)/z],screen=([a,b])=>[x+a*z,y+b*z]
function fit(){base=Math.min(w/img.width,h/img.height);z=base;x=(w-img.width*z)/2;y=(h-img.height*z)/2;draw()}
function draw(){
 if(!ready)return
 ctx.clearRect(0,0,w,h);ctx.drawImage(img,x,y,img.width*z,img.height*z)
 function dot(pt,name,color){
  const [a,b]=screen(pt);ctx.beginPath();ctx.arc(a,b,6,0,7);ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=2;ctx.stroke();ctx.font='bold 14px system-ui';ctx.lineWidth=4;ctx.strokeText(name,a+8,b-6);ctx.fillText(name,a+8,b-6)
 }
 pins.forEach(p=>dot(p,p[2],'#8d2013'))
 let points=mode==='校准'?cal:mode==='直线'?measure:route
 ctx.beginPath();points.forEach(p=>ctx.lineTo(...screen(p)));ctx.strokeStyle='#fff';ctx.lineWidth=6;ctx.stroke();ctx.lineWidth=3;ctx.strokeStyle='#1751bc';ctx.stroke()
 points.forEach((p,i)=>dot(p,i+1,'#133c92'))
}
function update(){
 // Only a preference goes into cookies. Names and locations stay off the network.
 if(location.protocol==='https:')document.cookie='ntMapMode='+encodeURIComponent(mode)+'; Max-Age=31536000; SameSite=Strict; Secure'
 save('path',route);save('pins',pins);save('ratio',ratio)
 let d=0,steps=[]
 route.slice(1).forEach((p,i)=>{let l=delta(p,route[i]);d+=l;steps.push((i+1)+' → '+(i+2)+'　'+fmt(l))})
 $('steps').innerHTML=steps.join('<br>')
 $('dist').innerHTML='直线　'+(measure.length===2?fmt(delta(...measure)):'待选两点')+'<p>路线　'+route.length+' 点 · <strong>'+fmt(d)+'</strong></p>'
 $('scale').textContent=ratio?'1 px ≈ '+ratio.toFixed(3)+' 尺':'未校准 · 先选两点设置实际距离'
 $('pins').innerHTML=pins.map((p,i)=>'<div class=row><button data-i="'+i+'">'+esc(p[2])+'</button><button data-i="'+i+'">＋</button><button data-i="'+i+'">改名</button><button data-i="'+i+'">删除</button></div>').join('')||'尚无标记'
 draw()
}
function set(m){
 mode=m;cal=[]
 document.querySelectorAll('[data-m]').forEach(b=>b.classList.toggle('on',b.dataset.m===m))
 $('hint').textContent={浏览:'拖动地图，双指或滚轮缩放。',路线:'沿街逐点点击。转弯处加点，按折线累计距离。',直线:'点起点和终点。第三次点击开始新测量。',标记:'点选位置，输入标记名称。',校准:'点选已知直线距离的两地，输入距离（尺）。'}[mode]
 draw()
}
function click(p){
 if(p[0]<0||p[1]<0||p[0]>img.width||p[1]>img.height)return
 if(mode==='路线')route.push(p)
 if(mode==='标记'){let s=prompt('地点名称')?.trim();if(s)pins.push([...p,s.slice(0,50)])}
 if(mode==='直线'){if(measure.length===2)measure=[];measure.push(p)}
 if(mode==='校准'){
  cal.push(p)
  if(cal.length===2){let d=delta(...cal),n=Number(prompt('实际直线距离（尺）'));if(n>0&&Number.isFinite(n)&&d>1){ratio=n/d;set('路线')}else{cal=[];alert('未校准。请选择两个不同的点并填入正数。')}}
 }
 update()
}
$('pins').onclick=e=>{
 let b=e.target,i=b.dataset.i;if(i===undefined)return
 let p=pins[i]
 switch([...b.parentNode.children].indexOf(b)){
 case 0:z=Math.max(z,1);x=w/2-p[0]*z;y=h/2-p[1]*z;break
 case 1:set('路线');route.push(p.slice(0,2));break
 case 2:let s=prompt('地点名称',p[2])?.trim();if(s)p[2]=s.slice(0,50);break
 case 3:if(confirm('删除这个标记？'))pins.splice(i,1)
 }update()
}
function zoom(k,pt=[w/2,h/2],target=pt){
 let p=local(pt);z=Math.min(5,Math.max(base,z*k));x=target[0]-p[0]*z;y=target[1]-p[1]*z;draw()
}
$('modes').onclick=e=>{if(e.target.dataset.m)set(e.target.dataset.m)}
$('more').onclick=()=>zoom(1.5);$('less').onclick=()=>zoom(1/1.5);$('fit').onclick=fit
$('reverse').onclick=()=>{route.reverse();set('路线');update()}
$('unscale').onclick=()=>{ratio=0;update()}
for(let id of ['clear','undo'])$(id).onclick=()=>{let a=mode==='直线'?measure:mode==='校准'?cal:route;if(id==='undo')a.pop();else if(a.length&&confirm('清空当前线段？'))a.length=0;update()}
let pointers=new Map(),start,moved
function at(e){let r=c.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
function mid(a,b){return [(a[0]+b[0])/2,(a[1]+b[1])/2]}
c.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.002),at(e))}
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);start=at(e);pointers.set(e.pointerId,start);moved=pointers.size>1}
c.onpointermove=e=>{
 if(!pointers.has(e.pointerId))return
 let p=at(e),prev=pointers.get(e.pointerId),old=[...pointers.values()]
 if(delta(start,p)>4)moved=true
 pointers.set(e.pointerId,p)
 if(old.length===2){let now=[...pointers.values()];zoom(delta(...now)/Math.max(1,delta(...old)),mid(...old),mid(...now))}
 else if(moved){x+=p[0]-prev[0];y+=p[1]-prev[1];draw()}
}
c.onpointercancel=e=>pointers.delete(e.pointerId)
c.onpointerup=e=>{pointers.delete(e.pointerId);if(ready&&!moved)click(local(at(e)))}
img.onload=()=>{ready=true;new ResizeObserver(()=>{let d=Math.min(2,devicePixelRatio);w=box.clientWidth;h=box.clientHeight;c.width=w*d;c.height=h*d;ctx.setTransform(d,0,0,d,0,0);fit()}).observe(box);set(mode);update()}
img.onerror=()=>$('hint').textContent='原图加载失败，请刷新重试。'
try{
 const saved=decodeURIComponent(document.cookie.split('; ').find(k=>k.startsWith('ntMapMode='))?.slice(10)||'')
 if(['标记','路线','直线','浏览'].includes(saved))mode=saved
}catch{}
img.src='city.jpg'
