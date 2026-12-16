{
const $=s=>document.querySelector(s),C={lima:'#d8e021',hueso:'#dedccd',lila:'#b9b6ff',cielo:'#a9d9f2',teja:'#f3b884'},L={mano:'Rotulador',boli:'Boli',maq:'Máquina',seria:'Seria'};
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
// personajes: firma, letra, papel
const V={ter:['Una del tercero (no digo letra)','mano','hueso'],fum:['El del patio','boli','cielo'],mot:['Quien duerme junto al motor','seria','lima'],pre:['La Presidencia, 2ºA','maq','teja'],tes:['La tesorera, 4ºC','mano','lila'],ger:['Bajo B, en nombre del geranio','seria','hueso']};
const H=[
{id:'h1',h:'humo',d:'29 sep',v:'ter',t:'A quien fuma en el patio: mis sábanas olían a lavanda. Ahora huelen a casino. Las tiendo los martes y vuelven con tos.',r:[['fum','No es tabaco. Es incienso. De liar.']]},
{id:'h2',h:'lio',d:'7 oct',v:'mot',t:'El ascensor sube del 2º al 4º todos los martes a las 23:40. Yo no me meto. Pero lo oigo, y vuelve a las dos.',r:[['pre','Es esta Presidencia, que sube a mirar una humedad.'],['ter','¿Una humedad? ¿En zapatillas y con colonia?']]},
{id:'h3',h:'lio humo',d:'15 oct',v:'fum',t:'Yo no digo nada. Pero quien esté en el patio a las 23:40, respirando, ve apagarse la luz del 4ºC y oye a la humedad cantar boleros.',r:[['ter','¿Respirando el qué?']]},
{id:'h4',h:'lio',d:'20 oct',v:'pre',t:'Estimados vecinos: se informa de que la humedad del 4ºC es compleja y requiere visitas semanales. Ruego discreción. Perdón, paciencia.',r:[['tes','Confirmo la humedad.']]},
{id:'h5',h:'humo',d:'2 nov',v:'ger',t:'Hoy he contado catorce colillas en mi maceta. El geranio ha empezado a pedir fuego.',r:[['fum','Trece. La catorce es del 2ºA, que baja a fumarse una después de la humedad.']]},
{id:'h6',h:'lio',d:'11 nov',v:'mot',t:'Novedad: anoche el ascensor no paró en el 4º. Siguió hasta el 5º.',r:[['pre','Ha salido otra humedad en el 5ºB. Es la misma, que sube.'],['tes','¿Cómo que sube?']]},
{id:'h7',h:'lio',d:'12 nov',v:'tes',t:'Señor presidente: mi techo está seco. El del 5ºB, también. Lo sé porque hemos merendado juntas y hemos mirado las dos.',r:[['ger','Yo desde el bajo no veo nada, pero ya he sacado la silla.']]},
{id:'h8',h:'lio humo',d:'13 nov',v:'fum',x:1,t:'Parte de anoche.\n23:50, se abre la ventana del 4ºC.\n23:51, sale una zapatilla de cuadros, del 42.\n23:52, me apaga el cigarro sin tocarme la nariz. Qué mujer.',r:[['ter','¡Ajá! ¡Así que eras tú!'],['fum','El incienso. Me apaga el incienso.']]},
{id:'h9',h:'lio',d:'16 nov',v:'tes',t:'Se carga al 2ºA una derrama de 340 € en concepto de «humedades varias». La otra zapatilla no se devuelve. Es la prueba.',r:[['pre','Solicito que conste en acta que tengo un pie frío.']]},
{id:'h10',h:'lio',d:'1 dic',v:'pre',t:'SE VENDE piso, 2ºA. Dos habitaciones, muy luminoso, cero humedades. Presento mi dimisión. Urge.',r:[['mot','¿Tiene vistas al patio?'],['pre','Demasiadas.']]},
{id:'h11',h:'lio humo',d:'11 dic',v:'tes',t:'En la junta de ayer se eligió presidente, por unanimidad, al único que no vino. Estaba en el patio. Enhorabuena.',r:[['fum','Dimito.'],['tes','No se puede. Lo pone en los estatutos. Los escribimos anoche.']]},
{id:'h12',h:'humo',d:'14 dic',v:'fum',t:'Primera medida de la nueva Presidencia: queda prohibido fumar en el patio.\nSegunda medida: el presidente queda exento.',r:[['ter','Mis sábanas y yo recurriremos.'],['ger','El geranio lo ha dejado. Aprende.']]}];
const FI=['Alguien con mirilla','La del felpudo robado','Un señor en bata','Quien paga la luz de la escalera','La persona del perro callado','Uno que solo bajaba la basura','Vecina con insomnio y oído','El que sí separa el vidrio','Nadie, desde el rellano'];
const AR=[['Vecina del cuarto: lo de los martes ha sido precioso. Lo del quinto tiene una explicación. Cuando la encuentre te la','Sin terminar. Arrugado en el 2ºA.'],['Lo dejo el lunes. Este lunes no, que hay puente.','Olía a humo. Encontrado en el patio.'],['Soy yo quien pone reguetón los domingos a las ocho. No me arrepiento. Solo quería contárselo a alguien.','Letra desconocida. Pulso firme.']];
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const ls=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch{return null}};
const giro=s=>{let n=0;for(const c of s)n=(n*31+c.charCodeAt(0))%997;return(n%50-25)/10};

// dibujos
$('#casillas').innerHTML=['1ºA','2ºA','3ºC','4ºC','5ºB','Bajo B'].map((n,i)=>{const x=10+i%3*96,y=12+(i/3|0)*95,q=i==4;return `<g transform="translate(${x} ${y})"><rect width="90" height="88" fill="${q?C.lima:'#b4b7ba'}"/><path d="M90 0v88H0l4-4h82V4z" fill="#0003"/><rect x="12" y="13" width="66" height="10" fill="#161616"/>${i==3||q?`<g><path d="M${q?16:22} 18l4-31 42 5-3 27z" fill="#fff" stroke="#999"/><path d="M30 20l14-26 26 13-8 13z" fill="${q?C.lila:C.teja}"/></g><path d="M12 19h66v5H12z" fill="#555"/>`:''}<rect x="22" y="36" width="46" height="17" fill="#fff"/><text x="45" y="49" text-anchor="middle" font-family="Courier Prime,monospace" font-size="12" fill="#161616">${n}</text><circle cx="45" cy="69" r="5" fill="#5f6265"/></g>`}).join('');
$('#colillas').innerHTML=[[60,66,20],[84,76,-12],[108,64,40],[74,60,-35],[112,78,8]].map(([x,y,a])=>`<g transform="rotate(${a} ${x} ${y})"><rect x="${x-13}" y="${y-4}" width="18" height="8" fill="#e79b4b"/><rect x="${x+5}" y="${y-4}" width="9" height="8" fill="#fff"/><rect x="${x+14}" y="${y-4}" width="4" height="8" fill="#333"/></g>`).join('');
const ven=(x,y,on,ex='')=>`<g transform="translate(${x} ${y})"><rect x="-6" y="-6" width="82" height="106" fill="#7a76c4"/><rect width="70" height="94" fill="${on?'#ffe27a':'#1d1b33'}"/>${on?'<path d="M0 0h22q-2 50-12 94H0zM70 0H50q2 50 10 94h10z" fill="#f3b884"/>':''}<path d="M33 0h4v94h-4z" fill="#7a76c4"/><rect x="-10" y="94" width="90" height="9" fill="#a9a5ec"/>${ex}</g>`;
const tx=(x,y,s,f='#cfcdf5')=>`<text x="${x}" y="${y}" font-family="Instrument Sans,sans-serif" font-size="16" fill="${f}">${s}</text>`;
$('#ventanas').innerHTML=
 ven(400,30,0)+ven(565,30,1)+ven(730,30,0)+ven(400,190,0,'<g class="brasa"><circle cx="52" cy="62" r="13" fill="#ff5a1f55"/><circle cx="52" cy="62" r="5" fill="#ff7a2f"/></g><path d="M52 52q-14-16 0-32t4-40" stroke="#ffffff66" stroke-width="5" fill="none" stroke-linecap="round"/>')+ven(565,190,0)+ven(730,190,1)+ven(400,350,0,'<g transform="rotate(-4)"><rect x="-4" y="24" width="80" height="36" fill="#d8e021"/><text x="36" y="47" text-anchor="middle" font-family="Instrument Sans,sans-serif" font-weight="600" font-size="15" fill="#161616">Se vende</text></g>')+ven(565,350,1)+ven(730,350,0,'<path d="M20 94l4-22h26l4 22z" fill="#f3b884"/><path d="M37 72V44M37 60l-12-10M37 58l13-12" stroke="#58a65c" stroke-width="4"/><g fill="#ff5c7a"><circle cx="37" cy="40" r="8"/><circle cx="23" cy="47" r="6"/><circle cx="52" cy="43" r="6"/></g>')+
 tx(650,28,'5ºB')+tx(815,188,'4ºC')+tx(484,188,'el del patio')+tx(484,348,'2ºA')+tx(645,348,'el geranio')+
 '<path d="M270 160q330 40 640 0" stroke="#fff9" fill="none"/><path d="M660 181l46 2-4 62-44-4z" fill="#f4f3ec"/><path d="M865 170h26l3 58h-11l-4-36-5 36h-11z" fill="#8d89ff"/><path d="M328 168l22 3-1 34 15 12-5 9-28-12z" fill="#d8e021"/>'+
 [80,1060].map(x=>[60,220,380].map(y=>`<path d="M${x} ${y}h60v90h-60z" fill="#1d1b33"/>`).join('')).join('');
const zap='<div class="prueba"><svg viewBox="0 0 220 110" role="img" aria-label="La zapatilla de cuadros"><defs><pattern id="cu" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M0 0h22v22H0z" fill="#b3423a"/><path d="M0 0h11v22H0zM0 0h22v11H0z" fill="#16161655"/><path d="M16 0v22M0 16h22" stroke="#f3e3b0" stroke-width="1.5"/></pattern></defs><path d="M8 84q100 20 204-2v14q-100 16-204 4z" fill="#161616"/><path d="M8 78q-2-20 14-26l62 2q20-34 64-30 60 8 64 56-100 18-204-2z" fill="url(#cu)"/><path d="M22 54l62 1q-8 16-60 12-8-6-2-13z" fill="#f6efd8"/><path d="M84 54q20-34 64-30l-4 9q-34-2-52 25z" fill="#f6efd8"/></svg></div>';

// notas
let filtro='todo',mias=ls('p7-mias')||[],todas=ls('p7-quejas')||[],db=null,respA=null;
const papel=(o,r)=>{const a=el('article','p'+(r?' r':''));a.style.setProperty('--c',C[o.p]||C.hueso);a.style.setProperty('--g',(r?giro(o.t)/2:giro(o.t))+'deg');a.append(el('p',L[o.l]?o.l:'mano',o.t));const f=el('footer');f.append(el('span','',o.f));if(o.d)f.append(el('time','',o.d));a.append(f);return a};
const dia=n=>new Date(+n||0).toLocaleDateString('es-ES',{day:'numeric',month:'short'});
const boton=(x,f)=>{const b=el('button','',x);b.type='button';b.onclick=f;return b};
const firmaDe=v=>({f:V[v][0],l:V[v][1],p:V[v][2]});
function quitar(o,b){if(b.textContent=='Despegar'){b.textContent='¿Seguro? Despegar del todo';return}
 if(db&&!o.local)db.doc('quejas/'+o.id).delete().catch(()=>decir('No se ha podido despegar. Prueba otra vez.'));else{todas=todas.filter(q=>q.id!=o.id);ls('p7-quejas',todas);pintar()}}
function ficha(o,hist){const n=el('div','rollo');n.append(papel(o));
 if(o.x){const d=el('div');d.innerHTML=zap;n.firstChild.querySelector('p').after(d.firstChild)}
 (o.r||[]).forEach(([v,t])=>n.append(papel({...firmaDe(v),t},1)));
 const b=el('div','bt');
 todas.filter(q=>q.re==o.id).sort((a,b)=>a.at-b.at).forEach(q=>{n.append(papel({...q,d:dia(q.at)},1));if(mias.includes(q.id)){const w=el('div','bt');const k=boton('Despegar',()=>quitar(q,k));w.append(k);n.append(w)}});
 b.append(boton('Contestar por debajo',()=>{respA=o.id;$('#re span').textContent='Contestas a: '+o.t.slice(0,46)+(o.t.length>46?'…':'');$('#re').hidden=false;$('#buzon').scrollIntoView();$('#txt').focus({preventScroll:true})}));
 if(!hist&&mias.includes(o.id)){const k=boton('Despegar',()=>quitar(o,k));b.append(k)}
 const c=el('div','n');c.append(n,b);return{id:o.id,lomo:o.t.replace(/\s+/g,' ').slice(0,70),pie:o.d,firma:o.f,letra:L[o.l]?o.l:'mano',color:C[o.p]||C.hueso,nodo:c}}
const F=[['todo','Todo'],['lio','El lío del 4ºC'],['humo','El del patio'],['tuyas','Recién echadas']];
$('#filtros').append(...F.map(([k,t])=>{const b=boton(t,()=>poner(k));b.className='et';b.dataset.k=k;return b}));
let pintado='';
function pintar(){const ahora=JSON.stringify([filtro,todas,mias]);if(ahora===pintado)return;pintado=ahora;
 const ids=new Set([...H,...todas].map(q=>q.id)),u=todas.filter(q=>!q.re||!ids.has(q.re)).sort((a,b)=>b.at-a.at);
 const vu=filtro=='todo'||filtro=='tuyas';
 estanteria.montar($('#vuestras'),vu?u.map(q=>ficha({...q,d:dia(q.at)})):[]);
 estanteria.montar($('#notas'),H.filter(o=>filtro=='todo'||o.h.split(' ').includes(filtro)).map(o=>ficha({...firmaDe(o.v),...o},1)));
 $('#vacio').hidden=!(filtro=='tuyas'&&!u.length);$('#fic').hidden=filtro=='tuyas';
 document.querySelectorAll('#filtros button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==filtro))}
function poner(k){filtro=k;pintar()}
document.querySelectorAll('nav [data-f]').forEach(a=>a.addEventListener('click',()=>poner(a.dataset.f)));

// formulario
$('#letras').innerHTML=Object.entries(L).map(([k,t],i)=>`<label><input type="radio" name="l" id="l-${k}" value="${k}" ${i?'':'checked'}><i class="${k}" style="font-size:18px">${t}</i></label>`).join('');
$('#papeles').innerHTML=Object.entries(C).map(([k,c],i)=>`<label><input type="radio" name="p" id="p-${k}" value="${k}" aria-label="${k}" ${i?'':'checked'}><i style="background:${c}"></i></label>`).join('');
const form=$('#form'),txt=$('#txt'),fir=$('#fir'),decir=t=>$('#aviso').textContent=t;
const azar=()=>{let n;do n=FI[Math.random()*FI.length|0];while(n==fir.value);fir.value=n};azar();$('#otra').onclick=azar;
const estilo=()=>{txt.className=form.elements.l.value;$('#hoja').style.setProperty('--papel',C[form.elements.p.value])};
const cuenta=()=>{$('#cuenta').textContent=txt.value.length>300?`Quedan ${400-txt.value.length} letras`:'';ls('p7-borrador',txt.value)};
form.addEventListener('change',estilo);txt.addEventListener('input',cuenta);
txt.value=ls('p7-borrador')||'';cuenta();estilo();
const noRe=()=>{respA=null;$('#re').hidden=true};$('#noRe').onclick=noRe;
function volar(a,w,g){if(quieto)return Promise.resolve();const h=$('#hoja'),r=h.getBoundingClientRect(),d=a.getBoundingClientRect(),c=h.cloneNode(true);c.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));c.querySelector('textarea').value=txt.value;c.inert=true;c.removeAttribute('id');
 Object.assign(c.style,{position:'fixed',left:r.left+'px',top:r.top+'px',width:r.width+'px',zIndex:50,margin:0});document.body.append(c);
 const X=d.left+d.width/2-r.left-r.width/2,Y=d.top+d.height*w-r.top-r.height/2,s=d.width*.6/r.width;
 return c.animate([{transform:'rotate(-1deg)'},{transform:`translate(${X}px,${Y-70}px) rotate(${g}deg) scale(${s})`,offset:.65},{transform:`translate(${X}px,${Y}px) rotate(0) scale(${s},.03)`}],{duration:850,easing:'ease-in-out'}).finished.then(()=>c.remove(),()=>c.remove())}
let enviando=false;
form.addEventListener('submit',async e=>{e.preventDefault();if(enviando)return;const t=txt.value.trim();if(!t){decir('La hoja está en blanco. Escribe algo, aunque sea del ascensor.');txt.focus();return}
 enviando=true;const id='q'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),o={t,f:fir.value.trim()||'Anónimo',l:form.elements.l.value,p:form.elements.p.value,at:Date.now()};if(respA)o.re=respA;
 $('#caja').classList.add('abre');const vuelo=volar($('#caja'),.25,8);
 estanteria.recordar(o.re||id);
 try{if(db){await db.doc('quejas/'+id).set(o)}else{todas.push({...o,id,local:1});ls('p7-quejas',todas)}
  mias.push(id);ls('p7-mias',mias);await vuelo;txt.value='';cuenta();noRe();azar();filtro='todo';pintar();
  decir(db?'Echada al buzón. Ya está colgada en el tablón.':'Echada al buzón. Se guarda en este navegador.');
  const a=el('a','',' Verla');a.href='#tablon';$('#aviso').append(a)
 }catch{await vuelo;decir('El buzón no la ha tragado. Puede que no tengas permiso para escribir: pídeselo a quien te pasó el enlace. Tu texto sigue aquí.')}
 $('#caja').classList.remove('abre');enviando=false});
$('#arrugar').onclick=()=>{const t=txt.value;if(!t.trim()){decir('No hay nada que arrugar todavía.');return}
 const b=el('button'),i=el('img');i.src=document.querySelectorAll(".bola img")[Math.floor(Math.random()*3)].src;i.alt='';b.type='button';b.setAttribute('aria-label','Recuperar: '+t.slice(0,40));b.append(i);
 b.onclick=()=>{const v=txt.value;txt.value=t;cuenta();b.remove();decir(v.trim()?'Recuperada. Has cambiado la que tenías a medias.':'Recuperada, con alguna arruga.');txt.focus()};
 $('#suelo').append(b);if(!quieto)b.animate([{transform:'translate(-200px,-260px) scale(2.4) rotate(-200deg)'},{transform:'none'}],{duration:500,easing:'ease-in'});
 txt.value='';cuenta();decir('Arrugada. Tócala en el suelo si te arrepientes.')};

// menú, papeles y arrastre
const mesa=$('#mesa'),mas=$('#mas');
const fin=()=>mesa.scrollLeft+mesa.clientWidth>mesa.scrollWidth-40;
mas.onclick=()=>mesa.scrollTo({left:fin()?0:mesa.scrollLeft+mesa.clientWidth*.8,behavior:quieto?'auto':'smooth'});
mesa.addEventListener('scroll',()=>{mas.textContent=fin()?'<< volver':'más >>'},{passive:true});
document.querySelectorAll('[data-abre]').forEach(a=>a.addEventListener('click',()=>document.querySelector(`[data-juego="${a.dataset.abre}"]`).click()));
const dlg=$('#dlg');$('#cerrar').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target==dlg)dlg.close()};
let z=10;
document.querySelectorAll('.o').forEach(o=>{let s=null,x=0,y=0,mv=false;
 o.addEventListener('pointerdown',e=>{if(e.button)return;s=[e.clientX-x,e.clientY-y,e.clientX,e.clientY];mv=false});
 o.addEventListener('pointermove',e=>{if(!s)return;if(!mv&&Math.hypot(e.clientX-s[2],e.clientY-s[3])<6)return;if(!mv){mv=true;o.setPointerCapture(e.pointerId);o.style.zIndex=Math.min(++z,19)}x=e.clientX-s[0];y=e.clientY-s[1];o.style.translate=`${x}px ${y}px`});
 const fin=()=>s=null;o.addEventListener('pointerup',fin);o.addEventListener('pointercancel',fin);o.addEventListener('pointerleave',()=>{if(!mv)fin()});
 if(o.dataset.b)o.addEventListener('click',()=>{if(mv){mv=false;return}const[t,f]=AR[o.dataset.b];$('#dt').textContent=t;$('#df').textContent=f;dlg.showModal()})});
pintar();

}