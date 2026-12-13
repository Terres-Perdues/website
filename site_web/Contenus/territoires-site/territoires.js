(() => {
 const button=document.getElementById('reading-mode');
 button.addEventListener('click',()=>{
  const compact=document.body.classList.toggle('rules-only');
  button.setAttribute('aria-pressed',String(compact));
  button.textContent=compact?'Retrouver le récit complet':'Afficher les règles seules';
 });
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
   const active=entries.find(e=>e.isIntersecting);if(!active)return;
   document.querySelectorAll('.contents a').forEach(a=>{
    if(a.hash==='#'+active.target.id)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');
   });
  },{rootMargin:'-5% 0px -65% 0px'});
  document.querySelectorAll('.chapter-section').forEach(section=>observer.observe(section));
 }
})();
