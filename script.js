const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const header=$('#header'),nav=$('#nav'),menu=$('#menuToggle');
window.addEventListener('scroll',()=>header.classList.toggle('scrolled',scrollY>65),{passive:true});
menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));});
$$('#nav a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.classList.remove('open');menu.setAttribute('aria-expanded','false');}));
const revealObs=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');revealObs.unobserve(e.target);}}),{threshold:.12});
$$('.reveal').forEach(el=>revealObs.observe(el));
const sectionObs=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){$$('#nav a').forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+e.target.id));}}),{rootMargin:'-35% 0px -55% 0px'});
$$('main section[id]').forEach(s=>sectionObs.observe(s));
const countObs=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){const el=e.target,target=+el.dataset.count,start=performance.now();function run(t){let p=Math.min((t-start)/1300,1);el.textContent=Math.round(target*(1-Math.pow(1-p,3))).toLocaleString();if(p<1)requestAnimationFrame(run);}requestAnimationFrame(run);countObs.unobserve(el);}}),{threshold:.6});
$$('[data-count]').forEach(el=>countObs.observe(el));
const toast=$('#toast');let toastTimer;function notify(msg){toast.textContent=msg;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),2600);}
$$('.filter').forEach(b=>b.addEventListener('click',()=>{$$('.filter').forEach(x=>x.classList.remove('active'));b.classList.add('active');const f=b.dataset.filter;$$('.gallery-item').forEach(item=>item.classList.toggle('filtered-out',f!=='all'&&item.dataset.cat!==f));}));
const lb=$('#lightbox'),lbImg=$('#lbImage'),lbCap=$('#lbCaption');let lbItems=[],lbIndex=0;
function renderLB(){const x=lbItems[lbIndex];lbImg.src=x.src;lbImg.alt=x.title;lbCap.textContent=x.title;}
function openLB(items,index){lbItems=items;lbIndex=index;renderLB();lb.classList.add('open');lb.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';}
function closeLB(){lb.classList.remove('open');lb.setAttribute('aria-hidden','true');document.body.style.overflow='';}
function moveLB(d){lbIndex=(lbIndex+d+lbItems.length)%lbItems.length;renderLB();}
const gallery=$$('.gallery-item');
gallery.forEach(item=>item.addEventListener('click',()=>{const visible=gallery.filter(x=>!x.classList.contains('filtered-out'));openLB(visible.map(x=>({src:x.dataset.full,title:x.dataset.title})),visible.indexOf(item));}));
$$('.venue-view').forEach(b=>b.addEventListener('click',()=>openLB([{src:b.dataset.img,title:b.dataset.title}],0)));
$('#lbClose').addEventListener('click',closeLB);$('#lbPrev').addEventListener('click',()=>moveLB(-1));$('#lbNext').addEventListener('click',()=>moveLB(1));lb.addEventListener('click',e=>{if(e.target===lb)closeLB();});
document.addEventListener('keydown',e=>{if(!lb.classList.contains('open'))return;if(e.key==='Escape')closeLB();if(e.key==='ArrowRight')moveLB(1);if(e.key==='ArrowLeft')moveLB(-1);});
$$('.package-select').forEach(b=>b.addEventListener('click',()=>{const p=b.dataset.package;$('#packageField').value=p;$('#booking').scrollIntoView({behavior:'smooth'});notify(p+' package selected');}));
const quotes=['The best celebrations are not simply attended. They are remembered.','A thoughtful welcome, a beautiful setting, and a day that feels entirely yours.','Every family has a story worth celebrating in a remarkable way.'];let qi=0;
function showQuote(){ $('#quoteText').textContent=quotes[qi];$('#quoteCount').textContent=String(qi+1).padStart(2,'0')+' / 03';}
$('#quotePrev').addEventListener('click',()=>{qi=(qi+quotes.length-1)%quotes.length;showQuote();});$('#quoteNext').addEventListener('click',()=>{qi=(qi+1)%quotes.length;showQuote();});
$$('.faq-question').forEach(q=>q.addEventListener('click',()=>{const item=q.closest('.faq-item'),willOpen=!item.classList.contains('open');$$('.faq-item').forEach(x=>{x.classList.remove('open');$('.faq-question',x).setAttribute('aria-expanded','false');});if(willOpen){item.classList.add('open');q.setAttribute('aria-expanded','true');}}));
const date=$('#eventDate'),today=new Date(),minDate=new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().slice(0,10);date.min=minDate;
const venue=$('[name="venue"]'),guests=$('[name="guests"]'),hint=$('#guestHint');
const capacities={'The Grand Ballroom':1200,'The Royal Hall':600,'The Garden Marquee':350};
function updateCapacity(){const v=venue.value,g=Number(guests.value);if(v==='Any available venue'){hint.textContent='Guest capacity depends on the selected venue.';guests.max=1200;}else{const cap=capacities[v];hint.textContent='Selected venue capacity: up to '+cap.toLocaleString()+' guests.';guests.max=cap;if(g>cap){guests.setCustomValidity('This venue accommodates up to '+cap+' guests.');}else guests.setCustomValidity('');}}
venue.addEventListener('change',updateCapacity);guests.addEventListener('input',updateCapacity);
$('#bookingForm').addEventListener('submit',e=>{e.preventDefault();const form=e.currentTarget;updateCapacity();if(!form.reportValidity())return;const d=Object.fromEntries(new FormData(form).entries());$('#formSuccess').innerHTML='<strong>Thank you, '+safe(d.name)+'!</strong> Your '+safe(d.event)+' enquiry for '+safe(d.date)+' has passed the demo form checks. In a live website, these details would be sent to the venue team.';$('#formSuccess').classList.add('show');notify('Enquiry validated successfully');form.reset();date.min=minDate;updateCapacity();});
function safe(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
