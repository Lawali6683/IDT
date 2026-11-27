(function(){
var WA='2347066463588';
var $=function(s,r){return(r||document).querySelector(s)};
var $$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};

var root=document.documentElement;
function setTheme(t,save){
root.setAttribute('data-theme',t);
var b=$('#themeBtn');
if(b)b.innerHTML=t==='day'?'<i class="fas fa-moon"></i>':'<i class="fas fa-sun"></i>';
if(save){try{localStorage.setItem('idt-theme',t)}catch(e){}}
}
var saved=null;
try{saved=localStorage.getItem('idt-theme')}catch(e){}
var hr=new Date().getHours();
setTheme(saved||(hr>=6&&hr<18?'day':'night'),false);
$('#themeBtn').addEventListener('click',function(){setTheme(root.getAttribute('data-theme')==='day'?'night':'day',true)});

var mb=$('#mb'),nav=$('#nav');
mb.addEventListener('click',function(){nav.classList.toggle('open')});
$$('#nav a').forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('open')})});

var secs=$$('main section[id]'),links=$$('#nav a');
window.addEventListener('scroll',function(){
var c='';
secs.forEach(function(s){if(window.scrollY>=s.offsetTop-140)c=s.id});
links.forEach(function(l){l.classList.toggle('on',l.getAttribute('href')==='#'+c)})
},{passive:true});

var toast=$('#toast'),tt;
function say(m){toast.textContent=m;toast.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove('show')},3200)}

function go(url,name){
var c=new AbortController(),t=setTimeout(function(){c.abort()},5000);
fetch(url,{mode:'no-cors',signal:c.signal}).then(function(){clearTimeout(t);window.open(url,'_blank','noopener,noreferrer')}).catch(function(){clearTimeout(t);say(name+' is not reachable right now. Please try again soon.')});
}
document.addEventListener('click',function(e){
var el=e.target.closest('[data-go]');
if(!el)return;
e.preventDefault();
go(el.getAttribute('data-go'),el.getAttribute('data-name')||'This site');
});

var services=[
['Web Development','https://i.imgur.com/6Josdur.png'],
['Mobile Apps','https://i.imgur.com/n5oaLph.png'],
['School & Business Portals','https://i.imgur.com/DG8qs8n.png'],
['AI & Automation','https://i.imgur.com/sM2cbDO.png'],
['Cybersecurity','https://i.imgur.com/Nsu5C7s.png'],
['Data Migration','https://i.imgur.com/GwC0dqB.png']
];
$('#svcGrid').innerHTML=services.map(function(s){
return '<div class="pic rv"><img src="'+s[1]+'" alt="'+s[0]+'" loading="lazy" decoding="async"></div>';
}).join('');

var steps=[
['Discovery','We listen, study your needs, and agree on scope, budget, and timeline.','https://i.imgur.com/hhtdstv.png'],
['Design & Build','We design the look, write clean code, and build on secure tools.','https://i.imgur.com/AltBl20.png'],
['Test & Secure','Every feature is tested, hardened against attacks, and made fast.','https://i.imgur.com/JN8BfA4.png'],
['Deploy & Support','We launch on reliable hosting and keep supporting you after launch.','https://i.imgur.com/De63cUR.png']
];
$('#stepGrid').innerHTML=steps.map(function(s){
return '<div class="step rv"><div class="im"><img src="'+s[2]+'" alt="'+s[0]+'" loading="lazy" decoding="async"></div><h3>'+s[0]+'</h3><p>'+s[1]+'</p></div>';
}).join('');

var projects=[
{n:'IDT Academy',u:'https://idtacademy.com.ng',d:'Online school for digital skills.',i:'https://i.imgur.com/Hd7FfF1.jpeg'},
{n:'Amandata',u:'https://amandata.com.ng',d:'Data and business solutions.',i:'https://i.imgur.com/Swe6XaQ.jpeg'},
{n:'Leaway Peace Foundation',u:'https://leawaypeace.pages.dev/',d:'Human rights and peace building.',i:'https://i.imgur.com/AKXPdee.png'},
{n:'Skynet WiFi',u:'https://skynetwifi.pages.dev',d:'Internet and WiFi services.',i:'https://i.imgur.com/6iZU0OU.jpeg'},
{n:'Zamhub',u:'https://zamhub.pages.dev/',d:'Community and services hub.',i:'https://i.imgur.com/qSL8EJZ.png'},
{n:'Ham Store',u:'https://hamstore.pages.dev',d:'Online store.',i:'https://i.imgur.com/x6IoXub.png'}
];
$('#rail').innerHTML=projects.map(function(p,k){
var host=p.u.replace(/^https?:\/\//,'').replace(/\/$/,'');
var img=p.i?'<img src="'+p.i+'" alt="'+p.n+' preview" loading="lazy" decoding="async" onerror="this.parentNode.classList.add(&quot;nf&quot;);this.remove()">':'';
return '<article class="proj p'+k+'"><div class="shot"><div class="cov">'+p.n.charAt(0)+'<small>'+host+'</small></div>'+img+'</div><div class="in"><h3>'+p.n+'</h3><p>'+p.d+'</p><button class="btn btn-p btn-s" data-go="'+p.u+'" data-name="'+p.n+'"><i class="fas fa-up-right-from-square"></i>Open live site</button></div></article>';
}).join('');
$('#prev').addEventListener('click',function(){$('#rail').scrollBy({left:-330,behavior:'smooth'})});
$('#next').addEventListener('click',function(){$('#rail').scrollBy({left:330,behavior:'smooth'})});

var partners=[
['fa-file-signature','Software contracts','We build apps, websites, and software under a clear contract.'],
['fa-people-carry-box','Outsourcing','Your company gives IDT part of its work and we deliver it.'],
['fa-bug','Software testing','Pay IDT to test your apps and systems and report the problems.'],
['fa-handshake-angle','App partnerships','Build a new application together and share the result.'],
['fa-comments','Technical consulting','Pay IDT to study a problem and give expert advice.'],
['fa-rocket','Startup programmes','Mentorship, cloud credits, and technical support.'],
['fa-graduation-cap','Education partnerships','Support and joint programmes with IDT Academy.'],
['fa-trophy','Innovation challenges','Prizes, contracts, grants, and a chance to test new ideas.']
];
$('#ptnGrid').innerHTML=partners.map(function(p){
return '<div class="pn rv"><i class="fas '+p[0]+'"></i><h3>'+p[1]+'</h3><p>'+p[2]+'</p></div>';
}).join('');

var certs=[['https://i.imgur.com/g2Z01Bv.jpeg','Peacekeeper recognition'],['https://i.imgur.com/2yrcobs.jpeg','Certificate of thanks and appreciation'],['https://i.imgur.com/ELNt5Vo.jpeg','Honorary doctorate']];
$('#certGrid').innerHTML=certs.map(function(c){
return '<div class="cert rv"><img src="'+c[0]+'" alt="'+c[1]+'" loading="lazy" decoding="async"><span>'+c[1]+'</span></div>';
}).join('');

var counter=$('#count');
if(counter){
var done=false;
new IntersectionObserver(function(es,o){
es.forEach(function(e){
if(!e.isIntersecting||done)return;
done=true;
var n=0,t=setInterval(function(){n++;counter.textContent=n+'+';if(n>=projects.length)clearInterval(t)},70);
o.disconnect();
})},{threshold:.5}).observe(counter);
}

var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('show');io.unobserve(e.target)}})},{threshold:.08});
$$('.rv').forEach(function(el){io.observe(el)});

var top=$('#top');
window.addEventListener('scroll',function(){top.classList.toggle('on',window.scrollY>500);var de=document.documentElement;$('#prog').style.width=(window.scrollY/Math.max(1,de.scrollHeight-de.clientHeight)*100)+'%'},{passive:true});
top.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'})});

var year=$('#year');
if(year)year.textContent=new Date().getFullYear();

var form=$('#cf');
form.addEventListener('submit',function(e){
e.preventDefault();
var f=form.elements;
var m='Hello IDT,\nMy name is '+f.name.value.trim()+'.\nPhone: '+f.phone.value.trim()+'\nService: '+f.service.value+'\n\nDetails:\n'+f.message.value.trim();
window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(m),'_blank','noopener');
say('Opening WhatsApp. Thank you.');
});

var lb=$('#lb');
document.addEventListener('click',function(e){
var c=e.target.closest('.cert');
if(c){lb.querySelector('img').src=c.querySelector('img').src;lb.classList.add('on')}
else if(e.target.closest('#lb'))lb.classList.remove('on');
});
document.addEventListener('keydown',function(e){if(e.key==='Escape')lb.classList.remove('on')});

var ds=[['fa-database','Database migration','Firebase to Supabase, MongoDB Atlas and PostgreSQL with data checks and no downtime.'],['fa-cloud-arrow-up','WordPress to Cloudflare Pages','Move slow WordPress sites to fast static sites.'],['fa-key','Security keys and tokens','API keys, JWT login, OAuth and safe key storage.'],['fa-mobile-screen-button','Mobile security and anti-theft','Device tracking, remote lock, SIM protection and recovery forms.'],['fa-bolt','Cloudflare Workers backend','Serverless APIs, edge compute and rate limiting.'],['fa-floppy-disk','Data integrity and backup','Automatic backups, snapshots and disaster recovery plans.']];
$('#dsGrid').innerHTML=ds.map(function(d){return '<div class="rv"><i class="fas '+d[0]+'"></i><span><h3>'+d[1]+'</h3><p>'+d[2]+'</p></span></div>'}).join('');
$$('#dsGrid .rv').forEach(function(x){io.observe(x)});

var mi=[['10tQLw2.png','Web Design'],['j7lB318.png','UI / UX'],['JlW7cG2.png','Dashboard'],['K7BjHQw.png','Mobile UI'],['5dSSwd1.png','Landing Page'],['wIVqQiK.png','Portal'],['M2veCJB.png','App Screen'],['Zs1gtuc.jpeg','Design System'],['nfYMr7a.png','AI Interface'],['aYK098m.png','E-commerce'],['fhAeVCJ.png','Data Tool'],['S1I0i1C.png','Branding'],['aTZlPsm.png','Crypto / Fintech'],['PgnL8AA.png','Solution UI']];
var mh=mi.concat(mi).map(function(m){return '<figure data-t="'+m[1]+'"><img src="https://i.imgur.com/'+m[0]+'" alt="'+m[1]+'" loading="lazy" decoding="async"><figcaption><span>'+m[1]+'</span><i class="fab fa-whatsapp"></i></figcaption></figure>'}).join('');
$('#mqt').innerHTML=mh;
var mq=$('#mq'),mt;
mq.addEventListener('click',function(e){var f=e.target.closest('figure');if(f)window.open('https://wa.me/'+WA+'?text='+encodeURIComponent('Hello IDT Customer Care, I am interested in this design: '+f.getAttribute('data-t')),'_blank','noopener')});
mq.addEventListener('touchstart',function(){mq.classList.add('pa');clearTimeout(mt)},{passive:true});
mq.addEventListener('touchend',function(){mt=setTimeout(function(){mq.classList.remove('pa')},1500)});

function stat(){
var h=new Date().getHours(),o=h>=8&&h<22,p=$('#status');
p.querySelector('b').textContent=o?'Open now':'Closed now';
p.querySelector('.dot').style.background=o?'var(--ok)':'#f87171';
}
stat();setInterval(stat,60000);

function hl(t){
return t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/(&lt;\/?[a-zA-Z!][^&]*?&gt;)|('[^'\n]*'?|"[^"\n]*"?)|\b(const|await|async|export|default|import|from|function|return|new|create|table|alter|enable|primary|key|not|null|true|false|require)\b|\b(\d+)\b/g,function(m,a,b,c,d){
if(a)return '<span class="k">'+a+'</span>';
if(b)return '<span class="s">'+b+'</span>';
if(c)return '<span class="k">'+c+'</span>';
if(d)return '<span class="n">'+d+'</span>';
return m;
});
}
var fav='https://i.imgur.com/8vt1S18.png';
var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var TS=[
{n:'Supabase',l:'https://i.imgur.com/5tfyLp9.png',g:'tServer',o:'Query ok: 3 rows returned',c:'create table projects (\n  id uuid primary key,\n  title text not null,\n  status text default "live"\n);\n\nalter table projects\n  enable row level security;\n\nconst { data } = await supabase\n  .from("projects")\n  .select("*");'},
{n:'MongoDB',l:'https://i.imgur.com/0pZ6SYc.png',g:'tServer',o:'128 active users found',c:'const { MongoClient } = require("mongodb");\nconst client = new MongoClient(uri);\nawait client.connect();\n\nconst users = await client\n  .db("idt")\n  .collection("users")\n  .find({ active: true })\n  .toArray();\n\nconsole.log(users.length + " users");'},
{n:'Firebase',l:'https://i.imgur.com/Rl3VTJY.png',g:'tServer',o:'42 orders found',c:'import { initializeApp } from "firebase/app";\nimport { getFirestore, collection, getDocs } from "firebase/firestore";\n\nconst db = getFirestore(initializeApp(config));\nconst snap = await getDocs(collection(db, "orders"));\n\nconsole.log(snap.size + " orders");'},
{n:'Cloudflare Workers',l:'https://i.imgur.com/S4qPqcg.png',g:'tServer',o:'{ "ok": true, "rows": 42, "edge": "fast" }',c:'export default {\n  async fetch(request, env) {\n    const { results } = await env.DB\n      .prepare("SELECT * FROM products")\n      .all();\n    return Response.json(results);\n  }\n};'},
{n:'HTML and CSS',g:'tClient',o:'Page rendered. Status: live',c:'<!DOCTYPE html>\n<html lang="en">\n<head>\n  <title>IDT</title>\n</head>\n<body>\n  <header>IDT</header>\n  <h1>Build. Secure. Scale.</h1>\n</body>\n</html>'},
{n:'JavaScript and Node.js',g:'tClient',o:'Output: production ready',c:'const idt = {\n  mission: "Build. Secure. Scale.",\n  stack: ["React", "Node", "Python"]\n};\n\nasync function deploy() {\n  const app = await build();\n  return ship(harden(app));\n}\n\nawait deploy();'},
{n:'React.js',g:'tClient',o:'Interface rendered: 11 projects',c:'import { useState, useEffect } from "react";\n\nexport default function Projects() {\n  const [list, setList] = useState([]);\n\n  useEffect(() => {\n    fetch("/api/projects")\n      .then(r => r.json())\n      .then(setList);\n  }, []);\n\n  return <h1>{list.length} projects</h1>;\n}'},
{n:'Server: pending rollout',g:'tPending',o:'Waiting for approval.',c:'server: standby\nstatus: "pending"\nstarting the edge instance...\nwaiting for the green light'}
];
function typeIt(el,code){
var pre=el.querySelector('pre'),i=0;
function done(){el.querySelector('.out').style.display='block';el.querySelector('.hi').lastElementChild.textContent='Done'}
(function step(){
i=reduce?code.length:Math.min(code.length,i+3);
pre.innerHTML=hl(code.slice(0,i))+(i<code.length?'<span class="cur"></span>':'');
if(i<code.length)setTimeout(step,22);else done();
})();
}
TS.forEach(function(t,k){
var el=document.createElement('div');
el.className='tm rv';
el.innerHTML='<div class="th"><span class="dots"><i></i><i></i><i></i></span>'+(t.l?'<img src="'+t.l+'" alt="'+t.n+'" loading="lazy">':'')+'<span>'+t.n+'</span></div><div class="hi"><img src="'+fav+'" alt="IDT"><span>Welcome to IDT. Running '+t.n+'</span><span>Typing...</span></div><pre></pre><div class="out">'+t.o+'</div>';
$('#'+t.g).appendChild(el);
io.observe(el);
new IntersectionObserver(function(es,o){es.forEach(function(e){if(e.isIntersecting){o.disconnect();el.querySelector('.hi').style.display='flex';setTimeout(function(){typeIt(el,t.c)},400)}})},{threshold:.25}).observe(el);
});
})();
