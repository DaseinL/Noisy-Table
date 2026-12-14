for(const [el,i] of [['cat',1],['rar',2]])for(const v of new Set(catalog.map(r=>r[i])))$(el).add(new Option(v,v))
const money=r=>+r[3].replaceAll(',','')
let page=0
function show(){
 const words=$('q').value.trim().toLowerCase().split(/\s+/)
 let list=catalog.filter(r=>words.every(w=>r.join(' ').toLowerCase().includes(w))&&(!$('cat').value||$('cat').value===r[1])&&(!$('rar').value||$('rar').value===r[2])&&(!$('gp').value||money(r)<=num('gp'))&&(!$('hit').checked||r[7])&&(!$('free').checked||r[4].startsWith('否')))
 let order=$('order').selectedIndex
 if(order)list.sort((a,b)=>(money(a)-money(b))*(order===1?1:-1))
 let count=Math.max(1,Math.ceil(list.length/30))
 $('nav').innerHTML='<b>'+list.length+' 件</b><button class=push id=prev>上一页</button>'+(page+1)+' / '+count+'<button id=next>下一页</button>'
 for(let [id,d] of [['prev',-1],['next',1]]){$(id).disabled=page+d<0||page+d>=count;$(id).onclick=()=>{page+=d;show()}}
 $('result').innerHTML=list.slice(page*30,page*30+30).map(row=>{
 let [name,c,r,p,a,ref,f,d]=row.map(esc)
 a=a.replace(/(\d+) (\+\d+)$/, ' · DC $1 · 攻击 $2')
 return '<article class=box><div class=row><small>'+c+' / '+r+'</small><span class="price push">'+p+' gp</span></div><h3>'+name+'</h3><div>功能　'+f+'</div><div>伤害　'+(d||'—')+'</div><div class=muted>同调 '+(a||'未列')+'<br>'+ref+'</div></article>'}).join('')||'没有符合条件的物品，试试放宽筛选。'
}
document.oninput=()=>{page=0;show()}
$('reset').onclick=()=>{document.querySelectorAll('input,select').forEach(x=>{if(x.tagName==='SELECT')x.selectedIndex=0;else if(x.type==='checkbox')x.checked=false;else x.value='' });document.oninput()}
show()
