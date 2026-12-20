const nav = document.querySelector('#nav');
const toggle = document.querySelector('.toggle');
function menu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  toggle.querySelector('use').setAttribute('href',open ? '#x' : '#menu');
  nav.classList.toggle('open',open);
}
toggle.addEventListener('click', () => menu(!nav.classList.contains('open')));
document.addEventListener('click', e => {
  if (!toggle.contains(e.target) && nav.classList.contains('open')) menu(false);
});
document.addEventListener('keydown', e => {
  if(e.key === 'Escape' && nav.classList.contains('open')) {menu(false); toggle.focus();}
});
document.addEventListener('focusin', e => {
  if(!e.target.closest('header') && nav.classList.contains('open')) menu(false);
});
const calendar = document.getElementById('calendar');
document.getElementById('save')?.addEventListener('click', e => {
  if (!calendar.showModal) return;
  e.preventDefault();
  calendar.showModal();
});
calendar?.addEventListener('click', e => {
  const rect=calendar.getBoundingClientRect();
  if(e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) calendar.close();
});
function showRegistration() {
  if(location.hash==='#registration') document.getElementById('registration')?.setAttribute('open','');
}
showRegistration();
window.addEventListener('hashchange',showRegistration);
document.querySelector('[href="#registration"]')?.addEventListener('click',()=>document.getElementById('registration').open=true);
const links=[...nav.querySelectorAll('a[href^="#"]')];
const sections=links.map(a=>document.getElementById(a.hash.slice(1)));
function markSection() {
  let index = sections.findLastIndex(section=>section.getBoundingClientRect().top <= innerHeight*.36);
  if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2) index = sections.length-1;
  links.forEach((link,i)=>{
    if(i===index) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll',markSection,{passive:true});
markSection();

const filters = document.getElementById('filters');
if (filters) {
  const rows = [...document.querySelectorAll('[data-result]')].map(el=>({
    el, text:el.textContent.toLowerCase().replace(/\s+/g,' ')
  }));
  const groups = document.querySelectorAll('.day');
  const count = document.getElementById('count');
  function filterRows() {
    const {query,...fields} = Object.fromEntries(new FormData(filters));
    const words = query.toLowerCase().trim().split(/\s+/);
    let visible=0;
    for (const {el,text} of rows) {
      el.hidden = !words.every(word => text.includes(word)) ||
        !Object.entries(fields).every(([key,value])=>!value || value===el.dataset[key]);
      if (!el.hidden) visible++;
    }
    groups.forEach(group=>group.hidden=!group.querySelector('[data-result]:not([hidden])'));
    count.textContent = visible ? 'Showing ' + visible + ' of ' + rows.length : 'No matches. Try a different search or clear the filters.';
  }
  filters.hidden=false;
  filters.addEventListener('submit',e=>e.preventDefault());
  filters.addEventListener('input',filterRows);
  filters.addEventListener('reset',()=>requestAnimationFrame(filterRows));
  window.addEventListener('pageshow',filterRows);
  window.addEventListener('hashchange',()=>{
    const target = document.getElementById(location.hash.slice(1));
    if(target && (target.hidden || target.closest('[hidden]'))) {
      filters.reset();
      filterRows();
      target.scrollIntoView();
    }
  });
  filterRows();
}
const printButton=document.querySelector('.print');
if(printButton) {
  printButton.hidden=false;
  printButton.addEventListener('click',()=>window.print());
}
