const $=s=>document.querySelector(s)
const photo=n=>'assets/Im'+n+'.jpg'
const slides=[
 [61,0,'Остекление куполов'],[54,1,'Остекление фасада'],[64,2,'Входные группы'],[63,0,'Монтаж куполов'],[62,1,'Монтаж витражей']
]
function arrows(root,change){
 $(root+' .prev').onclick=()=>change(-1)
 $(root+' .next').onclick=()=>change(1)
}
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
let slide=0,playing=!reduce.matches,inView=true,timer,startX
const hero=$('#top'), pause=$('#pause')
function schedule(){
 clearTimeout(timer)
 const run=playing&&inView&&!document.hidden&&!document.querySelector('dialog[open]')&&!$('nav').classList.contains('open')
 pause.setAttribute('aria-label',playing?'Приостановить показ':'Включить автопоказ')
 pause.classList.toggle('stopped',!playing)
 $('.track').classList.remove('running')
 if(run){
  void $('.track').offsetWidth
  $('.track').classList.add('running')
  timer=setTimeout(()=>advance(1,false),7000)
 }
}
function advance(step,manual=true){
 if(manual)playing=false
 slide=(slide+step+slides.length)%slides.length
 const [id,index,title]=slides[slide], project=projects[index]
 const img=new Image()
 img.alt=title;img.src=photo(id)
 const prev=$('.back img:last-child')
 if(step){
  $('.back').append(img)
  setTimeout(()=>prev.remove(),1150)
 }
 $('#num').textContent='0'+(slide+1)
 $('#place').textContent=project[1].replace(' · ', ', ')
 $('#job').textContent=title
 $('#area').textContent=project[2]
 $('#thumb').src=photo(project[5].find(n=>n!==id))
 schedule()
}
pause.onclick=()=>{playing=!playing;schedule()}
arrows('#top',advance)
hero.addEventListener('touchstart',e=>{startX=[e.touches[0].clientX,e.touches[0].clientY]},{passive:true})
hero.addEventListener('touchend',e=>{
 if(!startX)return
 const dx=e.changedTouches[0].clientX-startX[0],dy=e.changedTouches[0].clientY-startX[1]
 if(Math.abs(dx)>55&&Math.abs(dx)>2*Math.abs(dy))advance(dx<0?1:-1)
 startX=null
})
$('#caption').onclick=()=>{const [id,index]=slides[slide];$('#cards').children[index].click();show(gallery.indexOf(id))}
document.addEventListener('visibilitychange',schedule)
reduce.onchange=()=>{playing=!reduce.matches;schedule()}
new IntersectionObserver(([e])=>{inView=e.isIntersecting;schedule()}).observe(hero)
$('#gallery').addEventListener('close',schedule)
advance(0,false)

function menu(open){
 $('nav').classList.toggle('open',open)
 $('#menu').setAttribute('aria-expanded',open)
 $('#menu').textContent=open?'×':'☰';schedule()
}
$('#menu').onclick=()=>menu(!$('nav').classList.contains('open'))
$('nav').onclick=()=>menu(false)
document.addEventListener('click',e=>{
 if($('nav').classList.contains('open')&&!e.target.closest('nav,#menu'))menu(false)
})
matchMedia('(max-width:990px)').onchange=()=>menu(false)
const symbols=[
'M3 39V12L25 3l20 9v27l-20 6zM25 3v42M14 8v34m21-34v34M3 21l22-5 20 5M3 30l22-1 20 1',
'M2 37h44a22 22 0 0 0-44 0Zm11 0c0-29 22-29 22 0M24 15v22M5 26h38M2 37v5m44-5v5',
'M3 42h42V6H3zM3 15h42M12 15v27m24-27v27M24 15v27m-4-16v6m8-6v6',
'M5 5h38v38H5zM9 9h30v30H9zM23 9v30m16 0L23 24 39 9M19 21v6'
]
const sample=$('#sample'),figure=$('.catalogue figure'),narrow=matchMedia('(max-width:740px)')
function selectService(i){
 const [title,desc,id]=services[i]
 const item=$('#list').children[i]
 const target=narrow.matches?item.querySelector('.answer'):$('.catalogue')
 if(figure.parentNode!==target)target.prepend(figure)
 sample.src=photo(id);sample.alt=title
 figure.querySelector('figcaption').textContent=title
}
services.forEach(([title,desc],i)=>{
 const row=document.createElement('details')
 row.name='products'
 row.innerHTML='<summary><svg viewBox="0 0 48 48" aria-hidden="true"><path d="'+symbols[i]+'"/></svg>'+title+'</summary><div class="answer"><p>'+desc+'</p><button class="line" data-request="'+i+'" aria-haspopup="dialog">Оставить заявку ↗</button></div>'
 row.ontoggle=()=>{
  if(!row.open)return
  selectService(i)
  if(narrow.matches && row.matches(':focus-within') && row.getBoundingClientRect().top<0)row.scrollIntoView({block:'start'})
 }
 $('#list').append(row)
 row.open=!i
})
selectService(0)
narrow.onchange=()=>selectService(Math.max(0,[...$('#list').children].findIndex(el=>el.open)))
const modal=$('#gallery')
let gallery=[],idx
function show(d){
 idx=(idx+d+gallery.length)%gallery.length
 $('#gallery img').src=photo(gallery[idx])
 $('#gallery span').textContent='0'+(idx+1)+' / 0'+gallery.length
}
projects.forEach(([title,place,area,year,desc,ids])=>{
 const card=document.createElement('button')
 card.setAttribute('aria-haspopup','dialog')
 card.innerHTML='<img loading="lazy" src="'+photo(ids[0])+'" alt=""><span class="project"><strong>'+title+'</strong><span>'+place+'</span><b>'+area+'</b></span><span class="open-icon" aria-hidden="true">↗</span>'
 card.onclick=()=>{
  gallery=ids;idx=0;show(0)
  $('#gallery [data-request]').dataset.request=String([1,0,2][projects.findIndex(p=>p[5]===ids)])
  $('#gallery h3').textContent=place+' · '+area
  $('#gallery p').textContent=year+' г. '+desc
  $('#gallery img').alt=title
  modal.showModal();modal.scrollTop=0;schedule()
 }
 $('#cards').append(card)
})
arrows('#gallery',show)
$('.close').onclick=()=>modal.close()

let touch
modal.ontouchstart=e=>touch=e.touches[0].clientX
modal.ontouchend=e=>{const x=touch-e.changedTouches[0].clientX;if(Math.abs(x)>55)show(x>0?1:-1)}
document.onkeydown=e=>{
 if(e.key==='Escape')menu(false)
 if(modal.open&&!contact.open&&!requestBox.open&&['ArrowRight','ArrowLeft'].includes(e.key))show(e.key==='ArrowRight'?1:-1)
}

const contact=$('#contact'),phone=$('#phone'),feedback=$('#feedback')
const dial=$('#dial'),copyPhone=$('#copy-phone')
const handset=navigator.userAgentData?.mobile || /iPhone|iPod|Android.+Mobile|Windows Phone/i.test(navigator.userAgent)
dial.hidden=!handset
$('#scan').hidden=handset
document.addEventListener('click',e=>{
 const trigger=e.target.closest('[data-contact]')
 if(!trigger)return
 $('#guide').textContent='Позвоните и расскажите, что нужно остеклить. Для начала достаточно назвать город и примерные размеры.'
 feedback.textContent=''
 contact.showModal()
 contact.scrollTop=0
 schedule()
})
const requestBox=$('#request')
for(const box of [modal,contact,requestBox]){
 box.addEventListener('click',e=>{
  if(e.target!==box)return
  const r=box.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close()
 })
}
contact.addEventListener('close',schedule)
$('#contact .close').onclick=()=>contact.close()
dial.onclick=()=>{feedback.textContent='Если набор не открылся, скопируйте номер и вставьте его в приложение «Телефон».'}
copyPhone.onclick=async()=>{
 try{
  await navigator.clipboard.writeText(dial.getAttribute('href').slice(4))
  feedback.textContent='Номер скопирован'
 }catch{
  const range=document.createRange()
  range.selectNodeContents(phone)
  const selection=window.getSelection()
  selection.removeAllRanges()
  selection.addRange(range)
  feedback.textContent='Номер выделен. Выберите «Копировать» в меню выделения.'
 }
}

const estimate=$('#estimate'),kind=$('#kind'),client=$('#client-phone')
const review=$('#review'),description=$('#description'),result=$('#result')
services.forEach(([title],i)=>kind.add(new Option(title,String(i))))
function clearError(){
 client.removeAttribute('aria-invalid')
 $('#phone-error').textContent=''
}
function editRequest(){
 clearError()
 review.hidden=true
 estimate.hidden=false
 $('#copy-status').textContent=''
 result.textContent=''
 requestBox.scrollTop=0
}
document.addEventListener('click',e=>{
 const trigger=e.target.closest('[data-request]')
 if(!trigger)return
 editRequest()
 if(trigger.dataset.request!=='')kind.value=trigger.dataset.request
 requestBox.showModal()
 requestBox.scrollTop=0
 schedule()
})
$('#request .close').onclick=()=>requestBox.close()
requestBox.addEventListener('close',schedule)
client.oninput=clearError
estimate.onsubmit=e=>{
 e.preventDefault()
 const raw=client.value.trim(),digits=raw.replace(/\D/g,'')
 if(!/^\+?[\d ()-]+$/.test(raw)||(!/^\d{10}$/.test(digits)&&!/^([78])\d{10}$/.test(digits))||(raw.startsWith('+')&&!/^7\d{10}$/.test(digits))){
  $('#phone-error').textContent='Введите 10 цифр номера или 11 цифр с кодом 7 или 8.'
  client.setAttribute('aria-invalid','true')
  client.focus()
  return
 }
 const number=digits.slice(-10).replace(/(\d{3})(\d{3})(\d{2})(\d{2})/,'+7 ($1) $2-$3-$4')
 result.textContent=[kind.selectedOptions[0].textContent,number,description.value.trim()].filter(Boolean).join('\n')
 estimate.hidden=true
 review.hidden=false
 $('#review h3').focus({preventScroll:true})
 requestBox.scrollTop=0
}
$('#edit').onclick=()=>{editRequest();kind.focus()}
$('#reset').onclick=()=>{estimate.reset();editRequest();kind.focus()}
$('#copy-request').onclick=async()=>{
 try{
  await navigator.clipboard.writeText(result.textContent)
  $('#copy-status').textContent='Заявка скопирована. Отправки не было.'
 }catch{
  const range=document.createRange()
  range.selectNodeContents(result)
  const selection=getSelection()
  selection.removeAllRanges()
  selection.addRange(range)
  $('#copy-status').textContent='Текст выделен. Выберите «Копировать» в меню выделения.'
 }
}
