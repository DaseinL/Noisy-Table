const {events,activities:A,facilities:F}=rules
const checked=id=>!!$(id).checked, dice=(n,s)=>Array.from({length:n},()=>1+Math.floor(Math.random()*s)).reduce((a,b)=>a+b,0)
const many=[1,2,4],prices=[0,10,0,1,0,1,2,1,0,0,3,0,1,0,0,0,0],rates=[2,1,0,1,1,1,1,2,1,1,1,2,1,1,4,1,1]
let chosen=[],historyRows=load('books',[]),snapshot,points
const grade=n=>[4,12,19,49,69,Infinity].findIndex(k=>k>=n),qualities=['流浪','穷困','俭朴','舒适','富裕','奢华']
const input=(id,max=100)=>'<input type=number id="'+id+'" min=1 max='+max+' placeholder="骰点">'
const roll=id=>' <button data-roll="'+id+'">掷骰</button>'
const each=(n)=>n.split('/').map(Number)
$('fac').innerHTML=F.map(([n,req,act,p,v],j)=>'<tr><td>'+n+'<td>'+req+'<td><select id=f'+j+'><option value=0>未建</option>'+each(p).map((k,l)=>'<option value='+(l+1)+'>'+k+' / '+each(v)[l]+'</option>').join('')+'</select><td id=diff'+j+'></td><td>'+act).join('')
$('choice').innerHTML=A.map(([n,a],j)=>'<option value='+j+'>'+n+' · '+a.split('前置：')[1]+'</option>').join('')
function lookup(j){return '<p>'+A[j][0]+' d100 '+input('r'+j)+roll('r'+j)+' 修正 <input type=number id=u'+j+' value=0></p><output id=o'+j+'></output>'}
$('mature').innerHTML=lookup(3)+lookup(5)
function add(j){
 if(chosen.includes(j)){$('act'+j).open=true;$('act'+j).scrollIntoView?.();return}
 chosen.push(j)
 let e=document.createElement('details');e.id='act'+j;e.open=true
 e.innerHTML='<summary>'+A[j][0]+'　<span id=t'+j+'></span></summary>'+A[j][1]+'<p>'+A[j][2].replace(/[^。]*表[dD]100 结果$/,'')+'</p><div class=row><label>天数 <input type=number value=1 min=1 max='+(many.includes(j)?1:[3,5].includes(j)?5:10)+' id=a'+j+'></label><button data-remove='+j+'>移除</button></div>'+
 ([1,4,9,10,14,16].includes(j)?lookup(j):'')+([2,6,11].includes(j)?'<label id=l'+j+'></label>'+input('v'+j,100)+roll('v'+j):'')+
 (j===14?'<label><input id=share type=checkbox checked> 11–20 支付利润一成</label><div id=sideCash>附加骰合计 '+input('fine',30)+roll('fine')+'</div>':'')
 $(j===14?'smuggle':'activities').append(e)
 if(j===14)$('activities').insertAdjacentHTML('beforeend','<p id=smLink><a href="#act14">走私已安排，前往第 05 步调整天数与骰点 ↓</a></p>')
}
function table(j,mod=0){
 let v=num('r'+j)
 if(!v){$('o'+j).textContent='等待 d100';return 0}
 let score=v+num('u'+j)+mod
 let idx=[10,20,40,80,90,Infinity].findIndex(t=>score<=t)
 $('o'+j).textContent='修正后 '+score+'　'+(j===9?(score<=10*num('a9')?'获得免费安保':'未获得免费安保'):A[j][3][idx])
 return score
}
function values(){return Object.fromEntries([...document.querySelectorAll('#form input,#form select,textarea')].map(e=>[e.id,e.type==='checkbox'?e.checked:e.value]))}
function calc(){
 let errors=[],next=0,netSide=0,expense=0,days=0,extra=0,bonus=0,free=false
 function valid(id,min,max,msg){let n=num(id);if(!$(id).value||n<min||n>max||!Number.isInteger(n))errors.push(msg);return n}
 points=0;let missing=[]
 const built=n=>F.some(([name],i)=>name===n&&num('f'+i)>0)
 F.forEach(([n,req,a,p,v],j)=>{
 let t=num('f'+j),price=each(p)
 points+=each(v)[t-1]||0
 $('diff'+j).textContent=t===3?'—':price[t]-(price[t-1]||0)
 if(t&&req!=='—'&&!built(req))missing.push(n+'需'+req)
 })
 $('rating').textContent='合计 '+points+' 分　'+(points?qualities[grade(points)]:'尚未开业')+'　'+missing.join('，')
 if(checked('strict')&&missing.length)errors.push('缺少前置设施')
 let g=grade(valid('score',1,999,'填写评估分'))
 $('quality').textContent=qualities[g]
 let choice=A[num('choice')]
 $('preview').textContent=choice[1]+'。'+choice[2].replace(/[^。]*表[dD]100 结果$/,'')
 table(3);table(5)
 let sm=0
 for(let j of chosen){
 let a=$('a'+j),n=valid(a.id,1,+a.max,A[j][0]+'天数不符'),cost=prices[j]*n,b=rates[j]*n
 days+=n
 let req=A[j][1].split('前置：')[1].trim().replace('贮藏室','食品库')
 if(checked('strict')&&!built(req))errors.push('需要'+req)
 if([1,4,9,10,14,16].includes(j)){
 let score=table(j,j===14?-5*(n-1):j===10?2*n:0)
 if(j!==16||num('r16'))valid('r'+j,1,100,A[j][0]+'需要 d100')
 if(j===9)free=!!num('r9')&&score<=10*n
 if(j===14)sm=score
 }
 if([2,6,11].includes(j)){
 let min=j===2?6:j===6?0:n,max=j===2?36:j===6?n:n*3
 $('l'+j).textContent=j===2?'6d6 合计':j===6?'偶数天数（0–'+n+'）':n+'d3 费用'
 let el=$('v'+j);el.min=min;el.max=max
 let v=valid(el.id,min,max,A[j][0]+'需要附加骰')
 if(j===2){b=v;if(!(checked('m')&&(checked('g')||free||chosen.includes(9)&&num('r9')&&num('r9')+num('u9')<=10*num('a9'))))cost=v}
 if(j===6)b+=2*v
 if(j===11)cost=v
 }
 bonus+=b;expense+=cost
 $('t'+j).textContent=n+' 天 · +'+b+' · '+cost+' gp'+([8,15,16].includes(j)?' · '+n*5+'%':j===9?' · '+n*10+'%':'')
 }
 $('left').textContent='已安排 '+days+' / '+num('cycle')+' 天'
 if(days>num('cycle'))errors.push('超出账期')
 let m=checked('m'),i=checked('i'),s=checked('s'),guard=checked('g')||free
 let invest=10*(m+i+s)+20*(checked('g')&&!free)
 let id=valid('event',1,100,'需要事件 d100'),e=events[id-1]||'',deal=[14,19,20,80].includes(id)
 $('acceptBox').hidden=!deal
 let ignore=deal&&!checked('accept')||guard&&e.includes('额外安保')||m&&e.includes('预防性维护')||i&&e.includes('保险')||s&&[21,25].includes(id)
 let match=e.match(/(?:(\d+)\s*\+\s*)?(\d+)d(\d+)(?:\s*[x×*]\s*(\d+))?/i)
 let cashEvent=0,ev=0
 $('repairBox').hidden=true
 if(!ignore&&e){
 if(deal&&[14,20].includes(id))cashEvent=id===14?-50:50
 if(id===21)cashEvent=-50
 if(match&&![11,85].includes(id)){
 let [,flat,n,k,mul]=match
 $('repairBox').hidden=false;$('repairExpr').textContent='费用 '+match[0]+'　'
 $('rollRepair').onclick=()=>{$('repair').value=dice(+n,+k);calc()}
 cashEvent=-(Number(flat||0)+valid('repair',+n,n*k,'填写事件费用骰合计')*Number(mul||1))
 }else{
 let mods=e.match(/[+-]\s*\d+/g)||[]
 ev=Number((mods[s?mods.length-1:0]||'0').replaceAll(' ',''))
 }
 }
 $('eventText').textContent=e+(ignore?'　【已免除或未接受】':'')
 if($('when').value==='next'){next=ev;ev=0}
 if(!Number.isInteger(num('base')+num('mod')+num('custom')))errors.push('检定加值须为整数')
 let plus=num('base')+num('mod')+num('custom')+bonus+10*s+ev
 let b=valid('biz',1,100,'需要生意 d100'),val=b+plus
 let tier=[20,30,40,60,80,90,110,130,Infinity].findIndex(k=>val<=k)
 let [n,k]=[[3,10],[2,8],[1,6],[0,0],[1,6],[2,8],[3,10],[5,10],[7,10]][tier]
 let mul=tier<3?-[3,4,5,6,8,10][g]:[1,3,5,7,9,12][g]
 if(mul<0&&chosen.includes(0)&&!i)mul*=2
 $('expr').textContent=(b?b+' + ('+plus+') = '+val+'　'+(n?(mul<0?'亏损 ':'盈利 ')+n+'d'+k+' × '+Math.abs(mul):'收支平衡'):'加值合计 '+plus+'，等待 d100')
 $('rollProfit').onclick=()=>{$('profit').value=dice(n,k);calc()}
 $('profitBox').hidden=!n||!b||!!$('override').value
 let profit=$('override').value?num('override'):n&&b?valid('profit',n,n*k,'金额骰合计应为 '+n+'–'+n*k)*mul:0
 if(chosen.includes(14)){
 let fine=sm<=10,gift=sm>80&&sm<=90
 $('sideCash').hidden=!(fine||gift)
 if(fine||gift){$('fine').max=fine?30:4;$('fine').min=fine?3:1;netSide=valid('fine',fine?3:1,fine?30:4,'填写走私附加骰')*(fine?-5:5)}
 else if(sm<=20&&checked('share'))netSide=-Math.max(profit,0)*.1
 }
 let net=+(profit-invest-expense+cashEvent+netSide+num('income')-num('cost')).toFixed(2),end=+(num('cash')+net).toFixed(2)
 if(num('income')<0||num('cost')<0)errors.push('其他收支须为非负数')
 let text='投资 '+invest+' · 活动费 '+expense+'<br>生意 '+profit+' · 事件 '+cashEvent+' · 走私 '+netSide+'<br>其他净额 '+(num('income')-num('cost'))+' · 下期修正 '+next
 $('total').innerHTML='<h2>'+(errors.length?'尚未结算':'盈余 '+net+' gp')+'</h2>'+text+(free?'<p>已获得免费安保</p>':'')+'<output class="'+(errors.length?'warn':'')+'">'+(errors.length?errors.join('，'):'期末余额 '+end+' gp')+'</output>'
 $('closeWeek').disabled=!!errors.length
 snapshot={end,next,info:chosen.map(j=>A[j][0]+num('a'+j)+'天').join('，')+'。事件 '+id+' '+e+'。生意 '+$('expr').textContent+'。'+text.replaceAll('<br>','。')+'。净变动 '+net+'，期末 '+end+'。'+$('memo').value,fields:values(),chosen}
 save('session',snapshot)
}
$('use').onclick=()=>{if(points)$('score').value=points;calc()}
$('add').onclick=()=>{add(num('choice'));calc()}
$('form').addEventListener('click',e=>{
 let {roll:id,remove:j}=e.target.dataset
 if(id){
 let v=100
 if(id==='v2')v=dice(6,6)
 else if(id==='v6')v=dice(Math.min(10,num('a6')),2)-num('a6')
 else if(id==='v11')v=dice(Math.min(10,num('a11')),3)
 else if(id==='fine')v=$('fine').max==='30'?dice(3,10):dice(1,4)
 else v=dice(1,100)
 $(id).value=v
 if(id==='event'){$('repair').value='';$('accept').checked=false}
 if(id==='biz')$('profit').value=''
 calc()
 }
 if(j!==undefined){$('act'+j).remove();chosen=chosen.filter(a=>a!==+j);if(+j===14)$('smLink').remove();calc()}
})
$('form').oninput=e=>{
 if(e.target.id==='cycle')$('when').value=num('cycle')===7?'next':'now'
 if(e.target.id==='event'){$('repair').value='';$('accept').checked=false}
 if(e.target.id==='biz')$('profit').value=''
 calc()
}
$('closeWeek').onclick=()=>{
 if(!confirm('结算并将余额及一次性事件修正带入下期？'))return
 historyRows.unshift(snapshot);save('books',historyRows)
 let fields={cash:snapshot.end,mod:snapshot.next}
 for(let [k,v] of Object.entries(snapshot.fields))if(/^(base|score|cycle|when|strict|f\d+)$/.test(k))fields[k]=v
 save('session',{fields,chosen:[]});location.reload()
}
$('reset').onclick=()=>{if(confirm('恢复初始示例？本期未保存的选择将清除，历史保留。')){save('session',null);location.reload()}}
$('history').innerHTML=historyRows.map((r,i)=>'<p>第 '+(historyRows.length-i)+' 期　'+esc(r.info)+'</p>').join('')||'暂无记录'
let draft=load('session',null)
if(draft){draft.chosen.forEach(add);for(let [k,v] of Object.entries(draft.fields))if($(k))$(k)[$(k).type==='checkbox'?'checked':'value']=v}
calc()
