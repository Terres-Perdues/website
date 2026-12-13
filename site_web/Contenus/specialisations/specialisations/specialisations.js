
const sheets=[...document.querySelectorAll('.sheet')], search=document.querySelector('#search'), count=document.querySelector('#count');
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function filter(){const q=norm(search.value.trim());let n=0;for(const s of sheets){s.hidden=!norm(s.textContent).includes(q);if(!s.hidden)n++;}count.textContent=n+' spécialisation'+(n>1?'s':'')+' affichée'+(n>1?'s':'');document.querySelector('#empty').hidden=n!==0;}
search.addEventListener('input',filter);
document.querySelector('#clear').addEventListener('click',()=>{search.value='';filter();search.focus();});
function reveal(){const s=document.getElementById(decodeURIComponent(location.hash.slice(1)));if(s?.classList.contains('sheet')){search.value='';filter();s.open=true;s.scrollIntoView({block:'start'});}}
addEventListener('hashchange',reveal);reveal();
document.querySelectorAll('.index a').forEach(a=>a.addEventListener('click',()=>{const s=document.querySelector(a.getAttribute('href'));s.open=true;s.hidden=false;}));
addEventListener('beforeprint',()=>{for(const s of sheets){s.dataset.wasOpen=s.open?'1':'0';s.dataset.wasHidden=s.hidden?'1':'0';s.open=true;s.hidden=false;}});
addEventListener('afterprint',()=>{for(const s of sheets){s.open=s.dataset.wasOpen==='1';s.hidden=s.dataset.wasHidden==='1';}});
