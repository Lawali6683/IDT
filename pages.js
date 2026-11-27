(function(){
var $=function(s){return document.querySelector(s)};
var $$=function(s){return[].slice.call(document.querySelectorAll(s))};
var root=document.documentElement,saved=null;
function setTheme(t,sv){
root.setAttribute('data-theme',t);
var b=$('#themeBtn');
if(b)b.innerHTML=t==='day'?'<i class="fas fa-moon"></i>':'<i class="fas fa-sun"></i>';
if(sv){try{localStorage.setItem('idt-theme',t)}catch(e){}}
}
try{saved=localStorage.getItem('idt-theme')}catch(e){}
var hr=new Date().getHours();
setTheme(saved||(hr>=6&&hr<18?'day':'night'),false);
$('#themeBtn').addEventListener('click',function(){setTheme(root.getAttribute('data-theme')==='day'?'night':'day',true)});
var nav=$('#nav');
$('#mb').addEventListener('click',function(){nav.classList.toggle('open')});
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('show');io.unobserve(e.target)}})},{threshold:.08});
$$('.rv').forEach(function(el){io.observe(el)});
var top=$('#top'),pg=$('#prog');
window.addEventListener('scroll',function(){
top.classList.toggle('on',window.scrollY>500);
var d=document.documentElement;
pg.style.width=(window.scrollY/Math.max(1,d.scrollHeight-d.clientHeight)*100)+'%';
},{passive:true});
top.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'})});
var y=$('#year');if(y)y.textContent=new Date().getFullYear();
var lb=$('#lb');
document.addEventListener('click',function(e){
var z=e.target.closest('[data-zoom]');
if(z){lb.querySelector('img').src=z.getAttribute('data-zoom');lb.classList.add('on')}
else if(e.target.closest('#lb'))lb.classList.remove('on');
});
document.addEventListener('keydown',function(e){if(e.key==='Escape')lb.classList.remove('on')});
var toast=$('#toast'),tt;
function say(m){toast.textContent=m;toast.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove('show')},3200)}
var form=$('#cf');
if(form){form.addEventListener('submit',function(e){
e.preventDefault();
var f=form.elements;
var m='Hello IDT,\nMy name is '+f.name.value.trim()+'.\nPhone: '+f.phone.value.trim()+'\nService: '+f.service.value+'\n\nDetails:\n'+f.message.value.trim();
window.open('https://wa.me/2347066463588?text='+encodeURIComponent(m),'_blank','noopener');
say('Opening WhatsApp. Thank you.');
})}
})();
