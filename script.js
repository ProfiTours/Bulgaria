const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.main-nav');
menuButton.addEventListener('click', () => {
  const isOpen = navigation.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.textContent = isOpen ? '✕' : '☰';
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  navigation.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.textContent = '☰';
}));

const slides=[...document.querySelectorAll('.hero-slide')]; const lang=document.documentElement.lang; const captions=({es:['Monasterio de Rila · Bulgaria','Kavala · Grecia','Tsarevets · Bulgaria'],en:['Rila Monastery · Bulgaria','Kavala · Greece','Tsarevets · Bulgaria'],it:['Monastero di Rila · Bulgaria','Kavala · Grecia','Tsarevets · Bulgaria']})[lang]; let current=0,timer; let paused=matchMedia('(prefers-reduced-motion: reduce)').matches; const pause=document.querySelector('#pause-slide'); function show(n){current=(n+slides.length)%slides.length;slides.forEach((s,i)=>s.classList.toggle('active',i===current));document.querySelector('#slide-caption').textContent=captions[current];} function restart(){clearInterval(timer);if(!paused)timer=setInterval(()=>show(current+1),5000);pause.textContent=paused?'▶':'Ⅱ';pause.setAttribute('aria-label',({es:['Reproducir presentación','Pausar presentación'],en:['Play slideshow','Pause slideshow'],it:['Avvia presentazione','Metti in pausa']})[lang][paused?0:1]);} document.querySelector('#prev-slide').onclick=()=>{show(current-1);restart();};document.querySelector('#next-slide').onclick=()=>{show(current+1);restart();};pause.onclick=()=>{paused=!paused;restart();};restart();

document.querySelector("#language-select").addEventListener("change",e=>{location.href=e.target.value+location.hash;});
