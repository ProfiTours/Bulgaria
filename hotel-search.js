(()=>{
'use strict';
const form=document.getElementById('hotel-search-form');
if(!form)return;
const lang=document.documentElement.lang;
const msg={
en:{loading:'Loading destinations…',ready:'Choose a destination and travel dates.',searching:'Checking hotel offers…',error:'The live service is temporarily unavailable. Please try again or visit Bulgaria-Hotels.com.',invalid:'Check the dates, country code and children’s ages (0–17). Maximum stay: 30 nights.',empty:'No matching offers were returned. Try different dates or contact our team.',results:'Latest offers — subject to rechecking and confirmation.',ok:'Available at time of search',rq:'On request — confirmation required',quote:'Request hotel quote',total:'Total for one room',price:'Price on request',request:'Hotel enquiry'},
es:{loading:'Cargando destinos…',ready:'Seleccione un destino y las fechas del viaje.',searching:'Consultando ofertas de hoteles…',error:'El servicio no está disponible temporalmente. Inténtelo de nuevo o visite Bulgaria-Hotels.com.',invalid:'Revise las fechas, el código de país y las edades de los niños (0–17). Estancia máxima: 30 noches.',empty:'No se han encontrado ofertas. Pruebe otras fechas o contacte con nosotros.',results:'Últimas ofertas, sujetas a nueva comprobación y confirmación.',ok:'Disponible en el momento de la búsqueda',rq:'Bajo petición, pendiente de confirmación',quote:'Solicitar presupuesto de hotel',total:'Total para una habitación',price:'Precio bajo petición',request:'Consulta de alojamiento'},
it:{loading:'Caricamento delle destinazioni…',ready:'Selezioni una destinazione e le date del viaggio.',searching:'Ricerca delle offerte hotel…',error:'Il servizio non è temporaneamente disponibile. Riprovi o visiti Bulgaria-Hotels.com.',invalid:'Verifichi le date, il codice del Paese e le età dei bambini (0–17). Soggiorno massimo: 30 notti.',empty:'Nessuna offerta trovata. Provi altre date o contatti il nostro team.',results:'Ultime offerte, soggette a nuova verifica e conferma.',ok:'Disponibile al momento della ricerca',rq:'Su richiesta, da confermare',quote:'Richiedi preventivo hotel',total:'Totale per una camera',price:'Prezzo su richiesta',request:'Richiesta soggiorno in hotel'}
}[lang];
if(!msg)return;
const fieldset=document.getElementById('hotel-fields'), status=document.getElementById('hotel-status'), results=document.getElementById('hotel-results');
let api;
try{api=new URL(window.PROFI_HOTEL_API);if(api.protocol!=='https:')return;}catch{return;}
const get=async(path,body)=>{
 const response=await fetch(new URL('/api/'+path,api),{method:body?'POST':'GET',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(25000)});
 if(!response.ok)throw Error('request_failed');
 const json=await response.json();if(!Array.isArray(json.data))throw Error('invalid_response');return json.data;
};
const node=(tag,value,cls)=>{const el=document.createElement(tag);if(value!==undefined)el.textContent=value;if(cls)el.className=cls;return el;};

const featured=document.getElementById('featured-hotels');
if(featured){
 const featuredStatus=document.getElementById('featured-status'), featuredResults=document.getElementById('featured-results');
 const empty={en:'No selected hotels currently available to display.',es:'No hay hoteles seleccionados para mostrar en este momento.',it:'Al momento non ci sono hotel selezionati da mostrare.'}[lang];
 async function loadFeatured(){
  try{
   const data=await get('featured?language='+lang);
   featuredStatus.textContent=data.length?'':empty;
   for(const h of data){
    const card=node('article',undefined,'hotel-result'), img=node('img'), content=node('div',undefined,'hotel-result-content');
    if(h.photo){img.src=h.photo;img.alt=h.name;img.loading='lazy';img.addEventListener('error',()=>img.remove());card.append(img);}
    content.append(node('h3',h.name),node('p',[h.city,h.stars>0?h.stars+' ★':''].filter(Boolean).join(' · ')),node('p',msg.price,'hotel-price'));
    const button=node('button',msg.quote,'button button-green');button.type='button';
    button.addEventListener('click',()=>{
     const quote=document.getElementById('quote-form');if(!quote)return;
     delete quote.dataset.b2b;quote.elements.tour.value='Hotel accommodation';
     const selection=msg.request+': '+h.name+' ('+h.city+')';
     const previous=quote.elements.message.value.trim();
     quote.elements.message.value=previous?previous+'\n'+selection:selection;
     document.getElementById('quote').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
     quote.elements.name.focus({preventScroll:true});
    });
    content.append(button);card.append(content);featuredResults.append(card);
   }
  }catch{featuredStatus.textContent=msg.error;}
 }
 if('IntersectionObserver' in window){const obs=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){obs.disconnect();loadFeatured();}},{rootMargin:'200px'});obs.observe(featured);}else loadFeatured();
}

let citiesLoaded=false;
async function loadCities(){
 if(citiesLoaded)return;citiesLoaded=true;status.textContent=msg.loading;
 try{const data=await get('cities?language='+lang);data.sort((a,b)=>a.name.localeCompare(b.name,lang));for(const c of data){const option=node('option',c.name);option.value=c.id;form.elements.cityId.append(option);}fieldset.disabled=false;status.textContent=msg.ready;}
 catch{status.textContent=msg.error;}
}
if('IntersectionObserver' in window){const obs=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){obs.disconnect();loadCities();}},{rootMargin:'200px'});obs.observe(form);}else loadCities();
const dateString=d=>d.toISOString().slice(0,10);
const tomorrow=new Date(Date.now()+86400000);
form.elements.checkIn.min=dateString(tomorrow);
form.elements.checkOut.min=dateString(new Date(Date.now()+2*86400000));
form.elements.checkIn.addEventListener('change',()=>{if(form.elements.checkIn.value){form.elements.checkOut.min=dateString(new Date(Date.parse(form.elements.checkIn.value)+86400000));}});
form.addEventListener('submit',async e=>{
 e.preventDefault();const f=form.elements, children=f.children.value.trim();
 const childrenAges=children?children.split(',').map(s=>/^\d{1,2}$/.test(s.trim())?Number(s.trim()):NaN):[];
 const q={language:lang,cityId:Number(f.cityId.value),checkIn:f.checkIn.value,checkOut:f.checkOut.value,adults:Number(f.adults.value),childrenAges,country:f.country.value.trim().toUpperCase()};
 results.replaceChildren();
 if(!/^[A-Z]{2}$/.test(q.country)||childrenAges.length>8||childrenAges.some(n=>!Number.isInteger(n)||n<0||n>17)||Date.parse(q.checkOut)-Date.parse(q.checkIn)>30*86400000||q.checkOut<=q.checkIn){status.textContent=msg.invalid;return;}
 fieldset.disabled=true;status.textContent=msg.searching;
 try{
  const data=await get('offers',q);status.textContent=data.length?msg.results:msg.empty;
  for(const h of data){
   const card=node('article',undefined,'hotel-result'), content=node('div',undefined,'hotel-result-content');
   if(h.photo){const img=node('img');img.src=h.photo;img.alt=h.name;img.loading='lazy';img.addEventListener('error',()=>img.remove());card.append(img);}
   content.append(node('h3',h.name),node('p',[h.city,h.stars>0?h.stars+' ★':''].filter(Boolean).join(' · ')),node('p',h.availability==='OK'?msg.ok:msg.rq));
   let shown=msg.price;if(h.price!==null&&Number.isFinite(h.price)){try{shown=new Intl.NumberFormat(lang,{style:'currency',currency:h.currency}).format(h.price)+' · '+msg.total;}catch{}}
   content.append(node('p',shown,'hotel-price'));
   const button=node('button',msg.quote,'button button-green');button.type='button';
   button.addEventListener('click',()=>{
    const quote=document.getElementById('quote-form');if(!quote)return;
    delete quote.dataset.b2b;quote.elements.tour.value='Hotel accommodation';quote.elements.size.value=q.adults+q.childrenAges.length;quote.elements.date.value=q.checkIn;
    quote.elements.message.value=[msg.request+': '+h.name+' ('+h.city+')',q.checkIn+' → '+q.checkOut,'Adults: '+q.adults+'; Children ages: '+q.childrenAges.join(', '),'Country: '+q.country,shown].join('\n');
    document.getElementById('quote').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});quote.elements.name.focus({preventScroll:true});
   });
   content.append(button);card.append(content);results.append(card);
  }
 }catch{status.textContent=msg.error;}finally{fieldset.disabled=false;}
});
})();
