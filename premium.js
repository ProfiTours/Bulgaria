(()=>{
const places={Sofia:[42.6977,23.3219],Kavala:[40.936,24.412],Thessaloniki:[40.640,22.944], 'Paralia Katerini':[40.267,22.596],Meteora:[39.721,21.63],Sandanski:[41.566,23.278],Rila:[42.133,23.34],Koprivshtitsa:[42.638,24.36],Plovdiv:[42.135,24.745],Starosel:[42.49,24.55], 'Villa Yustina':[42.04,24.51],Brestovitsa:[42.08,24.60],Melnik:[41.524,23.39],Rozhen:[41.53,23.43],Etara:[42.80,25.35],Kazanlak:[42.62,25.39],Tryavna:[42.87,25.49],Nessebar:[42.66,27.73],Varna:[43.214,27.914],Balchik:[43.407,28.16], 'Veliko Tarnovo':[43.076,25.617],Dryanovo:[42.98,25.48],Bucharest:[44.426,26.102],Ruse:[43.835,25.965],Ivanovo:[43.70,25.99],Shipka:[42.71,25.33]};
const routes=[['Sofia','Kavala','Thessaloniki','Paralia Katerini','Meteora','Sandanski','Rila','Sofia'],['Sofia','Koprivshtitsa','Sofia','Rila','Sofia','Plovdiv','Sofia'],['Sofia','Starosel','Plovdiv','Villa Yustina','Brestovitsa','Plovdiv','Rila','Sandanski','Melnik','Rozhen','Sandanski','Sofia'],['Sofia','Koprivshtitsa','Plovdiv','Etara','Kazanlak','Tryavna','Nessebar','Varna','Balchik','Varna','Veliko Tarnovo','Dryanovo','Sofia','Rila','Sofia'],['Bucharest','Ruse','Ivanovo','Veliko Tarnovo','Etara','Shipka','Plovdiv','Starosel','Koprivshtitsa','Sofia','Rila','Sofia']];
const lang=document.documentElement.lang;
const local={es:{Sofia:'Sofía',Thessaloniki:'Tesalónica',Bucharest:'Bucarest',Rila:'Monasterio de Rila'},it:{Thessaloniki:'Salonicco',Bucharest:'Bucarest',Rila:'Monastero di Rila'},en:{Rila:'Rila Monastery'}}[lang];
function map(el){if(el.dataset.ready)return;el.dataset.ready='1';const r=routes[+el.dataset.route], pts=r.map(x=>places[x]);const list=document.createElement('p');list.className='route-stops';list.textContent=r.map(x=>local[x]||x).join(' → ');el.after(list);if(!window.L){el.hidden=true;return;}const m=L.map(el,{scrollWheelZoom:false}).fitBounds(pts,{padding:[25,25]});L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(m);L.polyline(pts,{color:'#28785d',weight:4,dashArray:'8 5'}).addTo(m);[...new Set(r)].forEach(x=>L.marker(places[x]).addTo(m).bindPopup(local[x]||x));el._map=m;}
document.querySelectorAll('.tour-details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open){const el=d.querySelector('.route-map');map(el);el._map?.invalidateSize();}}));
function openHash(){const el=document.getElementById(location.hash.slice(1));if(el?.classList.contains('itinerary-block'))el.querySelector('details').open=true;}window.addEventListener('hashchange',openHash);openHash();document.querySelectorAll('.trip-card .text-link').forEach(a=>a.addEventListener('click',()=>{document.querySelector(a.hash)?.querySelector('details')?.setAttribute('open','');}));
const form=document.querySelector('#quote-form');document.querySelectorAll('[data-tour]').forEach(a=>a.addEventListener('click',()=>{form.elements.tour.value=a.dataset.tour;delete form.dataset.b2b;}));document.querySelectorAll('[data-b2b]').forEach(a=>a.addEventListener('click',()=>{form.dataset.b2b='1';form.elements.company.focus({preventScroll:true});}));// Submit via Web3Forms without opening an email application.
const quoteMessages = {
 en: {sending:'Sending your enquiry…',success:'Thank you! Your enquiry was submitted successfully. Our team will be in touch.',error:'Your enquiry could not be sent. Please try again or email book@bulgaria-hotels.com.',uncertain:'We could not confirm submission. Please contact book@bulgaria-hotels.com before resending.',rate:'Too many requests. Please wait a moment and try again.'},
 es: {sending:'Enviando su consulta…',success:'¡Gracias! Su consulta se ha enviado correctamente. Nuestro equipo se pondrá en contacto con usted.',error:'No se pudo enviar su consulta. Inténtelo de nuevo o escriba a book@bulgaria-hotels.com.',uncertain:'No se pudo confirmar el envío. Contacte con book@bulgaria-hotels.com antes de volver a enviar.',rate:'Demasiadas solicitudes. Espere un momento y vuelva a intentarlo.'},
 it: {sending:'Invio della richiesta…',success:'Grazie! La richiesta è stata inviata correttamente. Il nostro team vi contatterà.',error:'Impossibile inviare la richiesta. Riprovate o scrivete a book@bulgaria-hotels.com.',uncertain:'Non è stato possibile confermare l’invio. Contattate book@bulgaria-hotels.com prima di inviare di nuovo.',rate:'Troppe richieste. Attendete un momento e riprovate.'}
}[lang] || {};
const quoteStatus = form.querySelector('#quote-status');
const sendButton = form.querySelector('button[type="submit"]');
let sendingQuote = false;
function setQuoteStatus(state, message) {
 quoteStatus.dataset.state=state;
 quoteStatus.textContent=message;
}
form.addEventListener('submit',async e=>{
 e.preventDefault();
 if(sendingQuote || !form.reportValidity())return;
 // A filled hidden honeypot is treated as a blocked submission.
 if(form.elements.botcheck.checked){setQuoteStatus('error',quoteMessages.error);return;}
 const data=Object.fromEntries(new FormData(form));
 const f=form.elements;
 data.tour=f.tour.selectedOptions[0].textContent.trim();
 data.subject='Profi Tours 2027 — '+(form.dataset.b2b?form.dataset.b2bLabel:document.querySelector('#quote h2').textContent)+' — '+data.tour;
 data.enquiry_type=f.tour.value==='Hotel accommodation'?'Hotel accommodation':form.dataset.b2b?'B2B / Travel agency':'Group tour';
 data.language=lang.toUpperCase();
 data.from_name='Profi Tours website';
 sendingQuote=true; sendButton.disabled=true; form.setAttribute('aria-busy','true');
 setQuoteStatus('pending',quoteMessages.sending);
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),25000);
 try {
  const response=await fetch('https://api.web3forms.com/submit',{
   method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},
   body:JSON.stringify(data),signal:controller.signal
  });
  const result=await response.json().catch(()=>null);
  if(response.ok && result?.success===true){
    form.reset();delete form.dataset.b2b;setQuoteStatus('success',quoteMessages.success);
  }else if(response.status===429){setQuoteStatus('error',quoteMessages.rate);}
  else{setQuoteStatus('error',quoteMessages.error);}
 }catch(err){
  setQuoteStatus('error',quoteMessages.uncertain);
 }finally{
  clearTimeout(timeout);sendingQuote=false;sendButton.disabled=false;form.removeAttribute('aria-busy');
 }
});

const gallery=[...document.querySelectorAll('.gallery-item')], dialog=document.querySelector('#lightbox');let g=0;function show(i){g=(i+gallery.length)%gallery.length;const img=gallery[g].querySelector('img');dialog.querySelector('img').src=img.src;dialog.querySelector('img').alt=img.alt;dialog.querySelector('.gallery-controls span').textContent=img.alt+' · '+(g+1)+' / '+gallery.length;}gallery.forEach((b,i)=>b.onclick=()=>{show(i);dialog.showModal();});dialog.querySelector('.close-gallery').onclick=()=>dialog.close();dialog.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>show(g+Number(b.dataset.step)));dialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight')show(g+1);if(e.key==='ArrowLeft')show(g-1);});
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const obs=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('revealed');obs.unobserve(e.target);}}),{threshold:.08});document.querySelectorAll('.trip-card,.feature-grid article,.premium-section').forEach(x=>{x.classList.add('reveal');obs.observe(x);});}
})();
