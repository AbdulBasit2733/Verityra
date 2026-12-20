const icons=["<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-files\" aria-hidden=\"true\"><path d=\"M15 2h-4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8\"></path><path d=\"M16.706 2.706A2.4 2.4 0 0 0 15 2v5a1 1 0 0 0 1 1h5a2.4 2.4 0 0 0-.706-1.706z\"></path><path d=\"M5 7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h8a2 2 0 0 0 1.732-1\"></path></svg>","<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-clock-3\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"10\"></circle><path d=\"M12 6v6h4\"></path></svg>","<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-languages\" aria-hidden=\"true\"><path d=\"m5 8 6 6\"></path><path d=\"m4 14 6-6 2-3\"></path><path d=\"M2 5h12\"></path><path d=\"M7 2h1\"></path><path d=\"m22 22-5-10-5 10\"></path><path d=\"M14 18h6\"></path></svg>","<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-arrow-right\" aria-hidden=\"true\"><path d=\"M5 12h14\"></path><path d=\"m12 5 7 7-7 7\"></path></svg>"];
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s))
function art(){
  $$('[data-art]').forEach(el=>{
    const n=Number(el.dataset.art)
    el.style.backgroundPosition=(n%4*100/3)+'% '+(Math.floor(n/4)*100/3)+'%'
  })
}
function show(title,message){
  $('dialog h3').textContent=title
  $('dialog p').textContent=message
  $('dialog').showModal()
}
const series=[
 ['Class 10','Boards','Board Exam Essentials','Mathematics',12,90,0,2],
 ['NEET','NEET','NEET Biology Mastery','Biology',20,60,799,5],
 ['JEE Main','JEE','JEE Physics Challenge','Physics',15,90,599,6],
 ['Class 8','School','Science Foundation','Science',8,45,0,0],
 ['Class 9','School','Algebra Essentials','Mathematics',10,60,0,1],
 ['Class 11','School','Chemical Foundations','Chemistry',12,60,499,3],
 ['Class 12','Boards','Board Exam Practice','Physics',10,90,499,4],
 ['JEE Advanced','JEE','Advanced Mathematics','Mathematics',10,90,699,7]]
function selectTab(group,value){
  $$(group+' button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===value))
}
function list(filter='All',category='',subject='',all=false){
  selectTab('.filters',filter)
  const matches=series.filter(([c,f,t,s,n,m,p])=>(!category||category===c)&&(!subject||subject===s)&&(filter==='All'||filter===f||(filter==='Free'&&!p)))
  $('.offers').innerHTML=matches.slice(0,all?matches.length:3).map(([c,f,t,s,n,m,p,i])=>
    '<article><div class="cover"><i data-art="'+i+'"></i><span class="pill">'+(p?'Paid':'Free')+'</span><b>'+c+'</b></div><div class="offerBody"><h3>'+t+'</h3><p>'+s+' · '+(f==='Boards'?'Board preparation':f==='School'?'School practice':'Entrance preparation')+'</p><div class="attributes row"><span>'+icons[0]+n+' tests</span><span>'+icons[1]+m+' min</span><span>'+icons[2]+'English</span></div><div class="row spread"><strong>'+(p?'₹'+p:'Free')+'</strong><button class="btn detail">View Details '+icons[3]+'</button></div></div></article>'
  ).join('')||'<p style="grid-column:1/-1">No sample series match these filters. View all test series to explore more options.</p>'
  $$('.detail').forEach((b,i)=>b.onclick=()=>{
    const [c,f,t,s,n,m,p]=matches[i]
    show(t,c+' · '+s+' · '+n+' tests · '+m+' minutes per test · English · '+(p?'₹'+p:'Free')+'. This is a sample series. Registration is unavailable in this preview.')
  })
  art()
}
list()
$$('.filters button').forEach(b=>b.onclick=()=>list(b.textContent))
$$('[data-cat]').forEach(b=>b.onclick=()=>{list('All',b.dataset.cat);location.hash='series'})
$$('.free').forEach(b=>b.onclick=()=>list('Free'))
$('.explore').onclick=()=>list()
$('.all').onclick=()=>list('All','','',true)
$('.finder').onsubmit=e=>{
  e.preventDefault()
  const [c,f,s]=$$('.finder select').map(x=>x.value)
  list(['School','Boards'].includes(f)?f:'All',f&&!['School','Boards'].includes(f)?f:c,s,true)
  location.hash='series'
}
$$('.voices button').forEach((b,i)=>b.onclick=()=>{
  selectTab('.voices',b.textContent)
  $('.story h3').textContent=i?'Parent stories':'Student stories'
  $('.story p').textContent='We’ll share first-hand accounts here once '+b.textContent.toLowerCase()+' give permission to publish them.'
})
$$('.profile').forEach(b=>b.onclick=()=>show(b.dataset.subject+' faculty','Illustrative profile. The educator’s name, qualifications and teaching experience are awaiting confirmation.'))
$('.admissions').onsubmit=e=>{e.preventDefault();show('Callback preview','This prototype does not send or store requests. Please call +91 98604 47370 to speak with the institute.')}
const pages={login:'Login',papers:'Question papers',rank:'Leaderboard',institute:'About Us',privacy:'Privacy policy',terms:'Terms and conditions',refund:'Refund policy'}
for(const [key,label] of Object.entries(pages)){
  $$('a[href="#'+key+'"]').forEach(a=>a.onclick=e=>{
    e.preventDefault()
    show(label,key==='institute'?'I Zone Coaching Classes offers CBSE, ICSE and Maharashtra State Board coaching alongside preparation for NEET and JEE. Visit us in Kiradpura, Chhatrapati Sambhajinagar.':'This page is outside the homepage preview.')
  })
}

