(() => {
  'use strict';
  const form=document.getElementById('hotel-search-form');
  const fieldset=document.getElementById('hotel-fields');
  if(!form||!fieldset||!window.HTMLDialogElement||typeof HTMLDialogElement.prototype.showModal!=='function')return;
  const checkIn=form.elements.checkIn, checkOut=form.elements.checkOut;
  if(!checkIn||!checkOut)return;
  const language=document.documentElement.lang;
  const t={
    en:{label:'Stay dates',empty:'Select check-in and check-out',title:'Choose your stay',start:'Check-in',end:'Check-out',chooseStart:'Select your arrival date',chooseEnd:'Select your departure date (up to 30 nights)',night:'night',nights:'nights',reset:'Reset',apply:'Done',close:'Close calendar',prev:'Previous month',next:'Next month'},
    es:{label:'Fechas de estancia',empty:'Seleccionar entrada y salida',title:'Elija las fechas de su estancia',start:'Entrada',end:'Salida',chooseStart:'Seleccione la fecha de entrada',chooseEnd:'Seleccione la fecha de salida (hasta 30 noches)',night:'noche',nights:'noches',reset:'Restablecer',apply:'Aceptar',close:'Cerrar calendario',prev:'Mes anterior',next:'Mes siguiente'},
    it:{label:'Date del soggiorno',empty:'Seleziona arrivo e partenza',title:'Scegli le date del soggiorno',start:'Arrivo',end:'Partenza',chooseStart:'Seleziona la data di arrivo',chooseEnd:'Seleziona la data di partenza (fino a 30 notti)',night:'notte',nights:'notti',reset:'Azzera',apply:'Conferma',close:'Chiudi calendario',prev:'Mese precedente',next:'Mese successivo'}
  }[language];
  if(!t)return;
  // UTC days match the API date validation; no DST offsets and no elapsed-time arithmetic.
  const DAY=86400000, today=()=>Math.floor(Date.now()/DAY);
  const iso=d=>new Date(d*DAY).toISOString().slice(0,10);
  const parse=v=>v&&Number.isFinite(Date.parse(v))?Math.floor(Date.parse(v)/DAY):null;
  const dt=d=>new Date(d*DAY);
  const monthOf=d=>{const x=dt(d);return x.getUTCFullYear()*12+x.getUTCMonth();};
  const monthDay=m=>Date.UTC(Math.floor(m/12),m%12,1)/DAY;
  const min=()=>today()+1,max=()=>today()+730;
  const fmt=(options)=>new Intl.DateTimeFormat(language,{timeZone:'UTC',...options});
  const dayFmt=fmt({dateStyle:'full'}), shortFmt=fmt({day:'numeric',month:'short',year:'numeric'}), monthFmt=fmt({month:'long',year:'numeric'}), weekFmt=fmt({weekday:'short'});
  const el=(tag,cls,txt)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt!==undefined)a.textContent=txt;return a;};
  const button=(cls,txt)=>{const a=el('button',cls,txt);a.type='button';return a;};
  const valid=(a,b)=>a!==null&&b!==null&&a>=min()&&a<=max()&&b>a&&b-a<=30;
  const rangeText=(a,b)=>typeof shortFmt.formatRange==='function'?shortFmt.formatRange(dt(a),dt(b)):shortFmt.format(dt(a))+' – '+shortFmt.format(dt(b));
  const nightsText=(a,b)=>(b-a)+' '+(b-a===1?t.night:t.nights);

  const wrap=el('div','stay-range-field');
  const label=el('span','stay-range-label',t.label);label.id='stay-range-label';
  const trigger=button('stay-range-trigger');
  trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-expanded','false');
  trigger.setAttribute('aria-controls','stay-calendar');
  const icon=el('span','stay-calendar-icon');icon.setAttribute('aria-hidden','true');
  const value=el('span','stay-range-value',t.empty);value.id='stay-range-value';
  const caret=el('span','stay-range-caret','⌄');caret.setAttribute('aria-hidden','true');
  trigger.setAttribute('aria-labelledby','stay-range-label stay-range-value');
  trigger.append(icon,value,caret);wrap.append(label,trigger);
  const inLabel=checkIn.closest('label'),outLabel=checkOut.closest('label');
  if(!inLabel||!outLabel)return;
  inLabel.before(wrap);
  // Keep the original API field names and values. Native fields remain as a fallback if JS cannot initialise.
  inLabel.classList.add('stay-native-date');outLabel.classList.add('stay-native-date');
  checkIn.required=false;checkOut.required=false;

  const dialog=el('dialog','stay-calendar');dialog.id='stay-calendar';dialog.setAttribute('aria-labelledby','stay-calendar-title');
  const header=el('div','stay-cal-header');
  const title=el('h2','stay-cal-title',t.title);title.id='stay-calendar-title';
  const close=button('stay-cal-close','×');close.setAttribute('aria-label',t.close);header.append(title,close);
  const dates=el('div','stay-cal-dates');
  const arrival=el('div','stay-cal-date'), departure=el('div','stay-cal-date');
  const arrVal=el('strong'), depVal=el('strong');
  arrival.append(el('span',null,t.start),arrVal);departure.append(el('span',null,t.end),depVal);dates.append(arrival,departure);
  const instruction=el('p','stay-cal-instruction');instruction.setAttribute('aria-live','polite');
  const controls=el('div','stay-cal-controls');
  const prev=button('stay-cal-nav','‹'),next=button('stay-cal-nav','›');
  prev.setAttribute('aria-label',t.prev);next.setAttribute('aria-label',t.next);
  controls.append(prev,next);
  const months=el('div','stay-cal-months');
  const footer=el('div','stay-cal-footer');
  const reset=button('stay-cal-reset',t.reset), apply=button('stay-cal-apply',t.apply);footer.append(reset,apply);
  dialog.append(header,dates,instruction,controls,months,footer);document.body.append(dialog);

  let start=null,end=null,view=monthOf(min()),focused=null;
  const maxView=()=>monthOf(start!==null&&end===null?start+30:Math.max(max(),end??max()));
  const canChoose=d=>d>=min()&& (start!==null&&end===null?d<=Math.min(max()+30,start+30):d<=max());
  const focusDay=d=>{const target=months.querySelector('[data-day="'+d+'"]');if(target&&!target.disabled&&target.getClientRects().length){target.focus();return true;}return false;};
  function render(focus=false){
    view=Math.max(monthOf(min()),Math.min(maxView(),view));
    arrVal.textContent=start===null?'—':shortFmt.format(dt(start));
    depVal.textContent=end===null?'—':shortFmt.format(dt(end));
    arrival.classList.toggle('is-active',start===null||end!==null);departure.classList.toggle('is-active',start!==null&&end===null);
    instruction.textContent=valid(start,end)?nightsText(start,end):start===null?t.chooseStart:t.chooseEnd;
    apply.disabled=!valid(start,end);
    prev.disabled=view<=monthOf(min());next.disabled=view>=maxView();
    months.replaceChildren();
    for(let i=0;i<2;i++){
      const m=view+i,first=monthDay(m),last=monthDay(m+1),weekday=(dt(first).getUTCDay()+6)%7;
      const section=el('section','stay-cal-month');const heading=el('h3','stay-cal-month-title',monthFmt.format(dt(first)));section.append(heading);
      const grid=el('div','stay-cal-grid');
      // 1970-01-05 is a Monday.
      for(let j=0;j<7;j++)grid.append(el('span','stay-cal-weekday',weekFmt.format(dt(4+j))));
      for(let j=0;j<weekday;j++){const pad=el('span','stay-cal-pad');pad.setAttribute('aria-hidden','true');grid.append(pad);}
      for(let d=first;d<last;d++){
        const cell=button('stay-cal-day',String(dt(d).getUTCDate()));
        cell.dataset.day=String(d);cell.disabled=!canChoose(d);
        const selected=d===start||d===end,between=start!==null&&end!==null&&d>start&&d<end;
        cell.classList.toggle('is-endpoint',selected);cell.classList.toggle('is-between',between);cell.classList.toggle('is-today',d===today());
        cell.setAttribute('aria-label',dayFmt.format(dt(d))+(d===start?' · '+t.start:d===end?' · '+t.end:''));
        cell.setAttribute('aria-pressed',String(selected||between));cell.tabIndex=d===focused?0:-1;
        cell.addEventListener('click',()=>pick(d));grid.append(cell);
      }
      section.append(grid);months.append(section);
    }
    const selected=months.querySelector('[tabindex="0"]:not(:disabled)');
    if(!selected||!selected.getClientRects().length){
      const first=Array.from(months.querySelectorAll('button:not(:disabled)')).find(a=>a.getClientRects().length);
      if(first){if(selected)selected.tabIndex=-1;first.tabIndex=0;focused=Number(first.dataset.day);}
    }
    if(focus&&focused!==null)focusDay(focused);
  }
  function pick(d){
    if(!canChoose(d))return;
    if(start===null||end!==null||d<=start){
      // A third click starts a new range. Earlier dates restart at that arrival.
      if(d>max())return;
      start=d;end=null;
    }else if(d-start<=30)end=d;
    focused=d;render(true);
  }
  function updateTrigger(){
    const a=parse(checkIn.value),b=parse(checkOut.value),ok=valid(a,b);
    value.textContent=ok?rangeText(a,b):t.empty;
    trigger.classList.toggle('is-empty',!ok);
  }
  function open(){
    if(fieldset.disabled||dialog.open)return;
    const a=parse(checkIn.value),b=parse(checkOut.value);
    start=valid(a,b)?a:null;end=valid(a,b)?b:null;
    focused=start??min();view=monthOf(focused);
    trigger.setAttribute('aria-expanded','true');dialog.showModal();render(true);
  }
  trigger.addEventListener('click',open);
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{trigger.setAttribute('aria-expanded','false');trigger.focus({preventScroll:true});});
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
  prev.addEventListener('click',()=>{view--;render();});
  next.addEventListener('click',()=>{view++;render();});
  reset.addEventListener('click',()=>{start=null;end=null;focused=min();view=monthOf(focused);render();});
  apply.addEventListener('click',()=>{
    if(!valid(start,end))return;
    checkIn.value=iso(start);checkOut.value=iso(end);
    checkIn.dispatchEvent(new Event('change',{bubbles:true}));
    checkOut.dispatchEvent(new Event('change',{bubbles:true}));
    checkIn.dispatchEvent(new Event('input',{bubbles:true}));
    updateTrigger();dialog.close();
  });
  // Arrow-key navigation is scoped to the calendar days; the other controls are ordinary buttons.
  months.addEventListener('keydown',e=>{
    if(!e.target.matches('button[data-day]'))return;
    const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];
    if(delta===undefined)return;e.preventDefault();
    let d=Number(e.target.dataset.day)+delta;
    if(!canChoose(d))return;
    const mobile=matchMedia('(max-width: 640px)').matches;
    if(monthOf(d)<view||monthOf(d)>view+(mobile?0:1))view=monthOf(d);
    focused=d;render(true);
  });
  form.addEventListener('submit',e=>{
    if(!valid(parse(checkIn.value),parse(checkOut.value))){
      e.preventDefault();e.stopImmediatePropagation();open();
    }
  },true);
  form.addEventListener('reset',()=>setTimeout(updateTrigger,0));
  updateTrigger();
})();
