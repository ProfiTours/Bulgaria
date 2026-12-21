(()=>{
'use strict';
const lang=document.documentElement.lang;
const t={
 en:{book:'Book now',title:'Review and confirm booking',checking:'Rechecking price, availability and conditions…',total:'Total accommodation price',dates:'Travel dates',guest:'Guests',cancelPolicy:'Cancellation charges',paymentPolicy:'Payment schedule',from:'From',until:'Until',due:'Due',name:'Full name',phone:'Mobile phone',email:'Email',remarks:'Notes (optional)',terms:'Booking terms',privacy:'Privacy policy',accept:'I have read the booking terms, cancellation and payment conditions; I consent to transmission of my contact details to Profi Tours and request an actual reservation. Charges may apply.',confirm:'Confirm reservation',close:'Close',verified:'Please complete the security check.',changed:'This offer or its conditions changed or cannot be verified. Search again or request a quote.',problem:'Booking is temporarily unavailable. Request a quote instead.',unknown:'The reservation result is uncertain. Do not book again; contact Profi Tours with the reference:',success:'Reservation confirmed',pending:'Reservation received – waiting for confirmation',other:'Reservation received – contact our team for status',reference:'Reservation number',send:'Submitting reservation…',paymentNote:'No online payment is collected here. The applicable payment schedule is shown below. This is a real reservation, not an enquiry.'},
 es:{book:'Reservar ahora',title:'Revisar y confirmar reserva',checking:'Comprobando precio, disponibilidad y condiciones…',total:'Precio total del alojamiento',dates:'Fechas del viaje',guest:'Huéspedes',cancelPolicy:'Gastos de cancelación',paymentPolicy:'Calendario de pagos',from:'Desde',until:'Hasta',due:'Vencimiento',name:'Nombre completo',phone:'Teléfono móvil',email:'Correo electrónico',remarks:'Observaciones (opcional)',terms:'Condiciones de reserva',privacy:'Política de privacidad',accept:'He leído las condiciones de reserva, cancelación y pago; autorizo la transmisión de mis datos de contacto a Profi Tours y solicito una reserva real. Pueden aplicarse gastos.',confirm:'Confirmar reserva',close:'Cerrar',verified:'Complete la verificación de seguridad.',changed:'La oferta o sus condiciones han cambiado o no se pueden verificar. Busque de nuevo o solicite un presupuesto.',problem:'La reserva no está disponible temporalmente. Solicite un presupuesto.',unknown:'El resultado de la reserva es incierto. No reserve de nuevo; contacte con Profi Tours e indique la referencia:',success:'Reserva confirmada',pending:'Reserva recibida – pendiente de confirmación',other:'Reserva recibida – consulte el estado con nuestro equipo',reference:'Número de reserva',send:'Enviando la reserva…',paymentNote:'No se cobra ningún pago en línea aquí. Consulte el calendario de pagos. Esta es una reserva real, no una consulta.'},
 it:{book:'Prenota ora',title:'Rivedi e conferma la prenotazione',checking:'Verifica di prezzo, disponibilità e condizioni…',total:'Prezzo totale del soggiorno',dates:'Date di viaggio',guest:'Ospiti',cancelPolicy:'Penali di cancellazione',paymentPolicy:'Scadenze dei pagamenti',from:'Dal',until:'Fino al',due:'Scadenza',name:'Nome e cognome',phone:'Cellulare',email:'E-mail',remarks:'Note (facoltative)',terms:'Condizioni di prenotazione',privacy:'Informativa sulla privacy',accept:'Ho letto le condizioni di prenotazione, cancellazione e pagamento; autorizzo la trasmissione dei miei recapiti a Profi Tours e richiedo una prenotazione effettiva. Potrebbero essere applicati costi.',confirm:'Conferma prenotazione',close:'Chiudi',verified:'Completi il controllo di sicurezza.',changed:'L’offerta o le condizioni sono cambiate o non sono verificabili. Effettui una nuova ricerca o richieda un preventivo.',problem:'La prenotazione non è temporaneamente disponibile. Richieda un preventivo.',unknown:'L’esito della prenotazione è incerto. Non prenoti di nuovo; contatti Profi Tours indicando il riferimento:',success:'Prenotazione confermata',pending:'Prenotazione ricevuta – in attesa di conferma',other:'Prenotazione ricevuta – contatti il nostro team per lo stato',reference:'Numero di prenotazione',send:'Invio prenotazione…',paymentNote:'Qui non viene riscosso alcun pagamento online. Consulti le scadenze dei pagamenti. È una prenotazione effettiva, non una richiesta di informazioni.'}
}[lang];if(!t)return;
const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
const money=(n,c)=>new Intl.NumberFormat(lang,{style:'currency',currency:c}).format(n);
let scriptPromise;
function turnstile(){
 if(window.turnstile)return Promise.resolve(window.turnstile);
 if(!scriptPromise)scriptPromise=new Promise((resolve,reject)=>{
  const script=node('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.onload=()=>window.turnstile?resolve(window.turnstile):reject(Error());script.onerror=reject;document.head.append(script);
 });return scriptPromise;
}
async function call(path,body){
 const res=await fetch(new URL('/api/booking/'+path,window.PROFI_HOTEL_API),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(60000)});
 let json;try{json=await res.json();}catch{json={};}
 if(!res.ok)throw Object.assign(Error(),{code:json.error,status:res.status,reference:json.reference});return json;
}
window.ProfiBooking={label:t.book,async open(h,q){
 if(!h.bookable)return;
 const dlg=node('dialog',undefined,'booking-dialog');const title=node('h2',t.title),status=node('p',t.checking,'booking-status');status.setAttribute('role','status');
 const close=node('button',t.close,'button booking-close');close.type='button';close.onclick=()=>dlg.close();
 dlg.append(title,close,status);document.body.append(dlg);dlg.showModal();
 let widget,ts,submitting=false;
 dlg.addEventListener('cancel',e=>{if(submitting)e.preventDefault();});
 dlg.addEventListener('close',()=>{try{if(widget!==undefined)ts.remove(widget);}catch{}dlg.remove();});
 try{
  const v=await call('preview',{hotelId:h.id,search:q,expected:{price:h.price,currency:h.currency,room:(h.room||'').trim(),meal:h.meal||'',availability:h.availability}});
  if(!dlg.open)return;status.textContent='';
  const summary=node('div',undefined,'booking-summary');
  summary.append(node('h3',v.hotel),node('p',t.dates+': '+q.checkIn+' → '+q.checkOut),node('p',t.guest+': '+(q.adults+q.childrenAges.length)),node('p',v.choice.room+' · '+v.choice.meal),node('p',v.choice.availability==='OK'?({en:'Available',es:'Disponible',it:'Disponibile'}[lang]):({en:'On request – confirmation required',es:'Bajo petición – pendiente de confirmación',it:'Su richiesta – da confermare'}[lang])),node('h3',t.total+': '+money(v.choice.price,v.choice.currency)));
  dlg.append(summary,node('p',t.paymentNote),node('h3',t.cancelPolicy));
  const cancellations=node('ul');for(const p of v.policy.cancellation)cancellations.append(node('li',[p.from?t.from+' '+p.from.replace('T',' '):'',p.to?t.until+' '+p.to.replace('T',' '):'',money(p.penalty,p.currency)].filter(Boolean).join(' · ')));
  dlg.append(cancellations,node('h3',t.paymentPolicy));const payments=node('ul');for(const p of v.policy.payment)payments.append(node('li',t.due+' '+p.due+' · '+money(p.amount,p.currency)));dlg.append(payments);
  const links=node('p');for(const [label,href] of [[t.terms,v.terms.terms],[t.privacy,v.terms.privacy]]){const a=node('a',label);if(new URL(href).protocol!=='https:')throw Error();a.href=href;a.target='_blank';a.rel='noopener noreferrer';links.append(a,document.createTextNode('  ·  '));}dlg.append(links);
  const form=node('form',undefined,'booking-form');
  function field(label,name,type,max,required=true){const l=node('label',label);const input=node(type==='textarea'?'textarea':'input');if(type!=='textarea')input.type=type;input.name=name;input.maxLength=max;input.required=required;l.append(input);form.append(l);return input;}
  const name=field(t.name,'name','text',140),email=field(t.email,'email','email',120),phone=field(t.phone,'phone','tel',60),remarks=field(t.remarks,'remarks','textarea',800,false);
  const accept=node('label',undefined,'booking-consent'),check=node('input');check.type='checkbox';check.required=true;accept.append(check,node('span',t.accept));form.append(accept);
  const captcha=node('div');const confirm=node('button',t.confirm,'button button-green');confirm.type='submit';confirm.disabled=true;
  const feedback=node('p',t.verified,'booking-status');feedback.setAttribute('role','status');form.append(captcha,confirm,feedback);dlg.append(form);
  let token='';ts=await turnstile();if(!dlg.open)return;
  widget=ts.render(captcha,{sitekey:v.siteKey,action:'hotel_booking',callback:x=>{token=x;confirm.disabled=false;feedback.textContent='';},'expired-callback':()=>{token='';confirm.disabled=true;feedback.textContent=t.verified;},'error-callback':()=>{token='';confirm.disabled=true;feedback.textContent=t.problem;}});
  form.addEventListener('submit',async e=>{
   e.preventDefault();if(!token||!check.checked||submitting)return;
   submitting=true;confirm.disabled=true;close.disabled=true;feedback.textContent=t.send;
   // No automatic retries or new booking requests after an ambiguous response.
   try{const response=await call('confirm',{quote:v.quote,client:{name:name.value,email:email.value,phone:phone.value},remarks:remarks.value,accepted:true,turnstileToken:token});
    form.replaceChildren(node('h3',response.status==='OK'?t.success:response.status==='RQ'?t.pending:t.other),node('p',t.reference+': '+response.reservationId),node('p','Ref: '+response.reference));
   }catch(err){
    const safe=err.status===400||err.status===409||err.status===429||err.status===503;
    form.replaceChildren(node('p',safe?(err.status===409?t.changed:t.problem):t.unknown+' '+(err.reference||v.reference)));
   }finally{submitting=false;close.disabled=false;}
  });
 }catch(err){if(dlg.open)status.textContent=err.status===409?t.changed:t.problem;}
}};
})();
