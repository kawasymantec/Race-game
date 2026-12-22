const by=id=>document.getElementById(id)
const {length:L,low,high,up,down,underpass,overpass,samples:P,corners}=course
const hill=!!course.kamiyama,monaco=!!course.monaco
const slider=by('position'),map=by('map')
const number=v=>v.toLocaleString('en-US')
const height=i=>(P[i][0]/1000).toFixed(1)
const percent=i=>P[i][1]/1000
const sign=v=>Math.abs(v)<.05?'':v>0?'+':'−'
const value=v=>sign(v)+(Math.abs(v)<.05?'0.0':Math.abs(v).toFixed(1))
const color=v=>Math.abs(v)<.05?'':v>0?'pos':'neg'
const unit=(v,u='m')=>v+'<small>'+u+'</small>'
const metric=(v,u)=>'<td class="'+color(v)+'">'+unit(value(v),u)+'</td>'
const xy=p=>p[2]+','+p[3]
const bounds=j=>[Math.min(...P.map(p=>p[j])),Math.max(...P.map(p=>p[j]))]
const [left,right]=bounds(2),[topZ,bottomZ]=bounds(3)
map.setAttribute('viewBox',[left-55,topZ-55,right-left+110,bottomZ-topZ+110].join(' '))
by('track').setAttribute('d','M'+P.filter((_,i)=>i%5===0).map(xy).join('L')+'Z')
by('total').innerHTML=unit(((P[high][0]-P[low][0])/1000).toFixed(1))
const points=[
 [0,'スタート',height(0)+' m'],[low,'最低点',height(low)+' m'],[high,'最高点',height(high)+' m'],
 [up,'最大上り',value(percent(up))+'%'],[down,'最大下り',value(percent(down))+'%']
]
const nav=document.querySelector('nav')
for(const [i,label,amount] of points){
 const button=document.createElement('button')
 button.innerHTML=label+'<b class="'+(i===up||i===down?color(percent(i)):'')+'">'+amount+'</b>'
 button.onclick=()=>choose(i)
 nav.append(button)
}
const tbody=by('corners')
for(const c of corners){
 const row=tbody.insertRow()
 row.id='t'+c.n
 row.innerHTML='<th scope="row"><button><b>T'+c.n+'</b><span>'+c.name+'<small>'+
   number(c.start)+'–'+number(c.end)+' m</small></span></button></th>'+
  '<td>'+height(c.start)+'<em>→</em>'+unit(height(c.end))+'</td>'+
  metric(c.diff,'m')+metric(c.avg,'%')+metric(percent(c.peak),'%')
 row.onclick=()=>{
  choose(c.peak)
  by('viewer').scrollIntoView({block:'start'})
  slider.focus({preventScroll:true})
 }
}
by('list').onclick=event=>{
 const active=tbody.querySelector('tr.selected')
 if(active){
  event.preventDefault()
  active.scrollIntoView({block:'center'})
  active.querySelector('button').focus({preventScroll:true})
 }
}
function segment(i){
 if(i===0||i===L)return 'スタート／フィニッシュ'
 if(hill)return i<223||i>3500?'中原街道':i<578?'青砥上星川線':i<1972?'上山の坂':i<2740?'長坂谷公園南':'中原街道'
 if(monaco){
  if(i<corners[0].start||i>corners.at(-1).end)return 'ホームストレート'
  if(i>1870&&i<1980)return 'トンネル出口'
  return 'T'+corners.find(c=>c.start>i).n+' 進入'
 }
 if(i<354||i>5457)return 'ホームストレート'
 if(i<488)return '第1・第2コーナー間'
 if(i>=underpass-21&&i<=underpass+21)return '立体交差・下段'
 if(i>=overpass-21&&i<=overpass+21)return '立体交差・上段'
 if(i>3815&&i<=3900)return 'スプーン出口'
 if(i>3900&&i<4653)return '西ストレート'
 if(i>4877&&i<5034)return 'シケイン進入'
 return 'T'+corners.find(c=>c.start>i).n+' 進入'
}
const round=n=>Math.round(n*100)/100
let x,y,slopeY
function draw(){
 const g=by('graph'),w=g.clientWidth,h=g.clientHeight
 if(!w||!h)return
 const floor=Math.round(h*.64),base=Math.round(h*.79),band=Math.round(h*.106)
 x=i=>round(42+i/L*(w-68))
 const datum=monaco?0:10,range=hill?12:monaco?10:8,span=hill?80:50
 const elevationY=metres=>round(floor-(floor-28)*(metres-datum)/span)
 y=i=>elevationY(P[i][0]/1000)
 slopeY=i=>round(base-percent(i)*band/range)
 const line=(a,b,c,d,stroke,dash='')=>'<path d="M'+a+' '+b+'L'+c+' '+d+'" stroke="'+stroke+'" stroke-dasharray="'+dash+'"/>'
 const label=(u,v,title,anchor='middle',cl='')=>'<text class="'+cl+'" x="'+u+'" y="'+v+'" text-anchor="'+anchor+'">'+title+'</text>'
 const area=(id,c1,c2)=>'<linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop stop-color="'+c1+'" stop-opacity=".46"/><stop offset="1" stop-color="'+c2+'" stop-opacity=".055"/></linearGradient>'
 let html='<defs>'+area('shade','#ff665e','#ed3546')+
  '<clipPath id="ascent"><rect width="100%" height="'+base+'"/></clipPath>'+
  '<clipPath id="descent"><rect y="'+base+'" width="100%" height="'+(h-base)+'"/></clipPath></defs>'+
  '<rect id="band" y="14" height="'+(base+band-14)+'" fill="#a9cbff" opacity=".12"/>'
 for(let z=datum;z<=datum+span;z+=hill&&w<600?20:10){
  const v=elevationY(z)
  html+=line(42,v,w-26,v,'#2c3947')+label(32,v+4,z+' m','end')
 }
 for(const j of [1,0,-1]){
  const v=base-j*band
  html+=line(42,v,w-26,v,j?'#273341':'#607181')+label(32,v+4,(j<0?'−':j>0?'+':'')+Math.abs(j)*range+'%','end')
 }
 for(let i=0;i*1000<=L-500;i+=w<560&&!monaco&&!hill?2:1){
  html+=line(x(i*1000),28,x(i*1000),base+band,'#43597266','2 4')+label(x(i*1000),h-5,i+' km')
 }
 html+=label(w-1,h-5,(L/1000).toFixed(3)+' km','end')
 const path=(fn,start=0,end=L)=>{
  let d='M'+x(start)+' '+fn(start)
  for(let s=start+4;s<end;s+=4)d+='L'+x(s)+' '+fn(s)
  return d+'L'+x(end)+' '+fn(end)
 }
 const d=path(y),r=path(slopeY)
 html+='<path d="'+d+'V'+floor+'H42Z" fill="url(#shade)"/><path d="'+d+'" fill="none" stroke="#ff534e" stroke-width="2.7"/>'
 for(const [clip,tint] of [['ascent','#58e6b7'],['descent','#81beff']]){
  html+='<g clip-path="url(#'+clip+')"><path d="'+r+'V'+base+'H42Z" fill="'+tint+'" opacity=".24"/><path d="'+r+'" fill="none" stroke="'+tint+'" stroke-width="1.7"/></g>'
 }
 if(!monaco&&!hill)for(const [i,id,name] of [[underpass,'lower','下'],[overpass,'upper','上']]){
  const X=x(i)
  html+=line(X,y(i)+4,X,floor-28,'#b3c1d1','3 4')
  const button=by(id)
  button.textContent=(w<520?'交差':'立体交差・')+name
  button.style.left=X+'px'
  button.style.top=(floor-16)+'px'
  button.onclick=()=>choose(i)
 }
 for(const [i,labelText] of [[low,'最低'],[high,'最高']]){
  html+='<circle cx="'+x(i)+'" cy="'+y(i)+'" r="3.5" fill="#fff"/>'
  html+=label(x(i),y(i)-14,(w<500?'':labelText+' ')+height(i)+' m','middle','note')
 }
 g.innerHTML=html+'<g id="marker"><line y1="15" y2="'+(base+band)+'" stroke="#f6f8ffbd" stroke-width="1.5" stroke-dasharray="4 4"/><circle id="dot" r="5.5" fill="#ff4146" stroke="white" stroke-width="2.5"/><circle id="tick" r="4.5" stroke="white" stroke-width="2"/></g>'
 refresh()
}
let selected
function refresh(){
 const i=+slider.value,[,,u,v]=P[i],k=percent(i)
 const c=corners.find(c=>i>=c.start&&i<=c.end)
 const label=c?'T'+c.n+'　'+c.name:segment(i)
 by('name').textContent=label
 const bridge=!monaco&&!hill&&(Math.abs(i-underpass)<=21||Math.abs(i-overpass)<=21)
 const span=c?(c.top-c.bottom).toFixed(1):null
 by('summary').textContent=c
  ? '区間内の高低差 '+span+' m　勾配 '+value(c.min)+' ～ '+value(c.max)+'%'
  :bridge?'下段 '+height(underpass)+' m　上段 '+height(overpass)+' m　路面差 '+((P[overpass][0]-P[underpass][0])/1000).toFixed(1)+' m'
  : '全周の標高 '+height(low)+' ～ '+height(high)+' m　勾配 '+value(percent(down))+' ～ '+value(percent(up))+'%'
 if(c!==selected||!by('band').hasAttribute('width')){
  if(selected)by('t'+selected.n).classList.remove('selected')
  if(c)by('t'+c.n).classList.add('selected')
  by('band').setAttribute('x',c?x(c.start):0)
  by('band').setAttribute('width',c?Math.max(2,x(c.end)-x(c.start)):0)
  by('arc').setAttribute('d',c?'M'+P.slice(c.start,c.end+1).map(xy).join('L'):'')
  selected=c
 }
 by('point').setAttribute('cx',u)
 by('point').setAttribute('cy',v)
 by('marker').setAttribute('transform','translate('+x(i)+' 0)')
 by('dot').setAttribute('cy',y(i))
 by('tick').setAttribute('cy',slopeY(i))
 by('tick').setAttribute('fill',sign(k)?(k>0?'#58e6b7':'#81beff'):'#a8bacb')
 by('distance').innerHTML=unit(number(i))
 by('height').innerHTML=unit(height(i))
 by('slope').innerHTML=unit(value(k),'%')
 by('slope').className=color(k)
 slider.setAttribute('aria-valuetext',label+'、'+number(i)+' m、標高 '+height(i)+' m、勾配 '+value(k)+'%')
 points.forEach(([s],j)=>nav.children[j].setAttribute('aria-pressed',s===i))
}
function choose(i){slider.value=i;refresh()}
slider.max=L
const startAt=new URLSearchParams(location.search)
slider.value=corners.find(c=>c.n===Number(startAt.get('turn')))?.peak??(Number(startAt.get('m'))||0)
slider.oninput=refresh
if(window.ResizeObserver)new ResizeObserver(draw).observe(by('plot'))
else window.addEventListener('resize',draw)
draw()

