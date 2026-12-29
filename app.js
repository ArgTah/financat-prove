// Financat 4.0. Asnjë shifër dhe asnjë link i dokumentit nuk ruhet në këtë skedar.
(function(){
var D=null,tab='shto',mon='',f=null,limit=40,tmr=0,last={key:'',at:0},html='',pret=false,vjeter=false,nr=0,pas=[],gisht=false,shtyre=null;
var $=function(i){return document.getElementById(i)};
var M=['Janar','Shkurt','Mars','Prill','Maj','Qershor','Korrik','Gusht','Shtator','Tetor','Nëntor','Dhjetor'];
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
function eur(n){n=Math.round(n*100)/100;var p=Math.abs(n).toFixed(2).split('.'),s='',a=p[0];
  while(a.length>3){s='.'+a.slice(-3)+s;a=a.slice(0,-3)}return (n<0?'-':'')+a+s+','+p[1]+' €'}
function monName(m){return M[+m.slice(5)-1]+' '+m.slice(0,4)}
function day(d){return +d.slice(8)+' '+M[+d.slice(5,7)-1].toLowerCase()}
function shift(m,n){var y=+m.slice(0,4),k=+m.slice(5)-1+n;y+=Math.floor(k/12);k=(k%12+12)%12;return y+'-'+('0'+(k+1)).slice(-2)}
function cat(n){return D.kategorite.filter(function(c){return c.emri===n})[0]||{emri:n,lloji:'',grupi:'',ne:''}}
/* ---------- Lidhja me Apps Script ---------- */
var LINKU=/^https:\/\/script\.google\.com\/(a\/macros\/[^\/]+|macros)\/s\/[A-Za-z0-9_-]+\/exec$/,PRIT_LIDHJEN=20000,PAS_HAPJES=4000,PRIT_PERGJIGJEN=75000;
var K={},P='fin4.';
// Me ?prove: shifra të shpikura, në kujtesë. Memoria e vërtetë e telefonit nuk lexohet dhe nuk preket.
var PROV=/[?&]prove(=|&|$)/.test(location.search),LS=PROV?(function(){var o={};return {get length(){return Object.keys(o).length},key:function(i){return Object.keys(o)[i]},getItem:function(k){return k in o?o[k]:null},setItem:function(k,v){o[k]=String(v)},removeItem:function(k){delete o[k]}}})():(function(){try{return localStorage}catch(e){return null}})();
function mer(k){try{return JSON.parse(LS.getItem(P+k))}catch(e){return null}}
function ver(k,v){try{var s=JSON.stringify(v);LS.setItem(P+k,s);return LS.getItem(P+k)===s}catch(e){return false}}
function hiq(k){try{LS.removeItem(P+k)}catch(e){}}
var lidh={k:null,w:null,o:'',t:0,radha:[],pret:{},n:0},hyrje=false;
function shkeput(ms){clearTimeout(lidh.t);if(lidh.k)lidh.k.remove();var l=lidh.radha,p=lidh.pret;lidh={k:null,w:null,o:'',t:0,radha:[],pret:{},n:lidh.n};
  l.forEach(function(x){x.bad({message:ms})});Object.keys(p).forEach(function(i){clearTimeout(p[i].t);p[i].bad({message:ms})})}
// Pas kthimit të internetit përpjekja e parë shpesh dështon, prandaj provohet deri në tri herë para se të quhet pa lidhje.
function nisLidhjen(){clearTimeout(lidh.t);if(lidh.k)lidh.k.remove();lidh.p=(lidh.p||0)+1;var k=document.createElement('iframe'),pr=lidh.p;lidh.k=k;k.id='lidhja';k.title='Lidhja me Google';k.tabIndex=-1;k.setAttribute('aria-hidden','true');
  function keq(){if(lidh.k!==k||lidh.w)return;if(navigator.onLine&&pr<3)return nisLidhjen();if(navigator.onLine)hyrje=true;shkeput('NetworkError: pa lidhje')}
  k.onload=function(){if(lidh.k!==k||lidh.w)return;clearTimeout(lidh.t);lidh.t=setTimeout(keq,pr===1?PAS_HAPJES:PAS_HAPJES*2)};lidh.t=setTimeout(keq,PRIT_LIDHJEN);k.src=mer('linku')+'?ura=1';document.body.appendChild(k)}
function dergoUres(x){var i='m'+(++lidh.n);lidh.pret[i]=x;x.t=setTimeout(function(){if(lidh.pret[i])shkeput('NetworkError: pa pergjigje')},PRIT_PERGJIGJEN);
  try{lidh.w.postMessage({id:i,fn:x.fn,arg:x.arg},lidh.o)}catch(e){shkeput('NetworkError: '+e.message)}}
var ekLidh=false,celesKeq=false,CEL=/^[A-Za-z0-9_-]{40,100}$/;
function zbertheLidhjen(s){s=String(s).trim();var i=s.indexOf('#l=');if(i>=0){s=s.slice(i+3);try{s=decodeURIComponent(s)}catch(e){}}var p=s.split('~');return p.length===2&&LINKU.test(p[0])&&CEL.test(p[1])?{u:p[0],k:p[1]}:null}
// Vetëm leximi provohet përsëri këtu. Pagesat i riprovon radha, me të njëjtin numër, prandaj nuk dyfishohen.
function dergoMeCeles(x,her){var c=window.AbortController?new AbortController():null,t=setTimeout(function(){if(c)c.abort()},PRIT_PERGJIGJEN);
  fetch(mer('linku'),{method:'POST',body:JSON.stringify({k:mer('celesi'),fn:x.fn,arg:x.arg}),credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:c?c.signal:undefined}).then(function(r){return r.text()}).then(function(s){
    var m=null;try{m=JSON.parse(s)}catch(e){}if(!m||typeof m!=='object'||!('v'in m)&&!m.gabim)throw new Error('pergjigje e papritur');return m}).then(function(m){clearTimeout(t);
    setTimeout(function(){celesKeq=/Çelësi nuk pranohet/.test(m.gabim||'');if(m.gabim)x.bad({message:m.gabim});else x.ok(m.v)},0)},function(e){clearTimeout(t);
    if(her>0&&navigator.onLine)setTimeout(function(){dergoMeCeles(x,her-1)},1500);else setTimeout(function(){x.bad({message:'NetworkError: '+(e&&e.message||'')})},0)})}
function call(fn,arg,ok,bad){var x={fn:fn,arg:arg,ok:ok,bad:bad};
  if(PROV)return void setTimeout(function(){var v;try{v=window.PROVA(fn,arg)}catch(e){return bad({message:e.message})}ok(v)},60);
  if(!navigator.onLine||!mer('linku'))return void setTimeout(function(){bad({message:'NetworkError: pa internet'})},0);
  if(mer('celesi'))return dergoMeCeles(x,fn==='merrTeDhenat'?2:0);
  if(lidh.w)return dergoUres(x);lidh.radha.push(x);if(!lidh.k)nisLidhjen()}
// Mesazhi pranohet vetëm nga korniza jonë dhe vetëm nga adresa e Apps Script.
function eJona(e){if(!lidh.k||!/^https:\/\/[a-z0-9-]+\.googleusercontent\.com$/.test(e.origin))return false;
  try{for(var w=e.source,i=0;w&&i<5;i++){if(w===lidh.k.contentWindow)return true;if(w===w.parent)return false;w=w.parent}}catch(x){}return false}
addEventListener('message',function(e){var m=e.data;if(!eJona(e)||!m)return;
  if(m.gati){clearTimeout(lidh.t);hyrje=false;lidh.w=e.source;lidh.o=e.origin;var l=lidh.radha;lidh.radha=[];l.forEach(dergoUres);return}
  var x=lidh.pret[m.id];if(!x)return;delete lidh.pret[m.id];clearTimeout(x.t);
  if(!m.gabim)return x.ok(m.v);
  if(/ është privat/.test(m.gabim))hyrje=true;
  x.bad({message:m.gabim});if(iRrjetit(m.gabim))shkeput(m.gabim)});
function iRrjetit(ms){return !ms||/NetworkError|HTTP 0|Failed to|connection|timed? ?out|Lock |server error|Service |try again|Exceeded|too many|quota|uthoriz|unavailable|Internal|është privat|Çelësi nuk pranohet/i.test(ms)}
/* ---------- Pagesat në telefon: ruhen këtu para se të dërgohen ---------- */
var S=null,ndez=false,ritmi=0,oraR=0,ikur=0;
function radha(){var l=[];try{for(var i=0;i<LS.length;i++){var k=LS.key(i);if(k.indexOf(P+'r:')===0){var e=mer(k.slice(P.length));if(e&&e.arg)l.push(e)}}}catch(x){}return l.sort(function(a,b){return a.at-b.at})}
function shenimi(id){return mer('r:'+id)}
function shkruajE(e){return ver('r:'+e.id,e)}
function neseEnde(id,b){var e=shenimi(id);if(e){b(e);shkruajE(e)}return e}
// Gjendja e dokumentit plus pagesat që ende nuk janë parë aty.
function mbi(d){var l=radha();if(!d||!l.length)return d;var o={};Object.keys(d).forEach(function(k){o[k]=d[k]});var ka={},anu={};d.transaksionet.forEach(function(t){ka[t.id]=1});
  o.transaksionet=d.transaksionet.slice();o.llogarite=d.llogarite.map(function(x){return {emri:x.emri,lloji:x.lloji,bilanci:x.bilanci}});o.perseritjet=d.perseritjet.slice();
  var g=o.gjendja={para:d.gjendja.para,fikse:d.gjendja.fikse,borxhi:d.gjendja.borxhi,lire:d.gjendja.lire};
  function lev(emri,v){o.llogarite.forEach(function(x){if(x.emri!==emri)return;var b0=x.bilanci,b1=Math.round((b0+v)*100)/100;x.bilanci=b1;
    if(x.lloji==='Para në dispozicion')g.para+=v;else if(x.lloji==='Kartelë kreditore')g.borxhi-=v})}
  l.forEach(function(e,i){var t=e.arg;if(e.anulo||e.gj==='gabim'||ka[t.id])return;var c=d.kategorite.filter(function(x){return x.emri===t.kategoria})[0]||{lloji:'Shpenzim'};
    if(c.lloji==='Transfer'){lev(t.llogaria,-t.shuma);lev(c.ne,t.shuma)}else lev(t.llogaria,c.lloji==='Shpenzim'?-t.shuma:t.shuma);
    if(t.per){var q=t.per.split('|');o.perseritjet=o.perseritjet.map(function(x){if(x.id!==q[0])return x;var y={};Object.keys(x).forEach(function(k){y[k]=x[k]});y.hapur=x.hapur.filter(function(h){if(h.muaji!==q[1])return true;g.fikse-=h.shuma;return false});return y})}
    o.transaksionet.push({rreshti:1e9+i,id:t.id,kategoria:t.kategoria,shuma:t.shuma,data:t.data,llogaria:t.llogaria,komenti:t.komenti,nen:t.nen,per:t.per||'',foto:'',pret:e.gj})});
  ['para','fikse','borxhi'].forEach(function(k){g[k]=Math.round(g[k]*100)/100});g.lire=Math.round((g.para-g.fikse-g.borxhi)*100)/100;return o}
function rivizato(){D=mbi(S);draw()}
function nis(){clearTimeout(oraR);if(ndez||!S&&!mer('linku'))return;var l=radha().filter(function(e){return e.gj==='pret'});if(!l.length)return;if(!navigator.onLine){oraR=setTimeout(nis,3000);return}
  var e=l[0];ndez=true;neseEnde(e.id,function(x){x.n=(x.n||0)+1});if(D&&vjeter)draw();
  call('ruajShpejt',{fn:'ruaj',arg:e.arg},function(){ndez=false;ritmi=0;neseEnde(e.id,function(x){x.gj='ok';x.ok=Date.now()});
    if(radha().some(function(x){return x.gj==='pret'})){nis();return}rifresko()},
  function(g){ndez=false;var ms=(g&&g.message||'').replace(/^(Error|Exception): /,'');
    if(iRrjetit(ms)){ritmi=Math.min(ritmi?ritmi*2:5000,60000);oraR=setTimeout(nis,ritmi);if(D)draw();return}
    var x=neseEnde(e.id,function(y){y.gj='gabim';y.ms=ms});if(x&&x.anulo)hiq('r:'+e.id);if(D)qete(rivizato);nis()})}
// Pas një leximi që ka nisur pas ruajtjes, dokumenti është burimi i vetëm.
function pajto(nisja){var al=false;radha().forEach(function(e){if(e.gj!=='ok'||!(e.ok<=nisja))return;var t=S.transaksionet.filter(function(x){return x.id===e.id})[0];
    if(e.arg.per||e.arg.perserit)al=true;
    if(e.anulo&&t){if(e.arg.perserit)t.hiqPerseritjen=true;if(e.fsh)return;neseEnde(e.id,function(x){x.fsh=1});
      call('ruajShpejt',{fn:'fshij',arg:t},function(){hiq('r:'+e.id);toast('U anulua');rifresko(function(){sync('fshij',t)})},function(g){neseEnde(e.id,function(x){delete x.fsh;if(!iRrjetit(g.message)){delete x.anulo}});
        if(!iRrjetit(g.message)){hiq('r:'+e.id);toast('Nuk u anulua: '+g.message);rifresko()}});return}
    hiq('r:'+e.id);if(t&&Math.abs(t.shuma-e.arg.shuma)>.004)toast('Ishte ruajtur tashmë me '+eur(t.shuma)+'. Ndryshoje te Historiku.')});return al}
function radhit(t,msg,undo){var e={v:1,id:t.id,arg:t,at:Date.now(),gj:'pret',n:0};if(!shkruajE(e))return send('ruaj',t,msg,undo);
  f.busy=false;shut();rivizato();toast(msg,undo);nis()}
function anuloNeTelefon(id){var e=shenimi(id);if(!e)return false;if(e.gj==='gabim'||e.gj==='pret'&&!e.n){hiq('r:'+id);rivizato();toast('U anulua');return true}
  neseEnde(id,function(x){x.anulo=1});rivizato();toast(navigator.onLine?'Po anulohet…':'Anulohet kur të ketë internet');if(e.gj==='ok'&&!pret)rifresko();return true}
function hapPritjen(id){var e=shenimi(id);if(!e)return rivizato();var t=e.arg,k=e.gj==='gabim';f={type:'info',c:cat(t.kategoria),id:id};f.busy=false;f.sure=false;
  $('sheet').innerHTML='<div class="hd">'+box(kIc(t.kategoria))+'<h2>'+esc(t.kategoria)+(t.nen?': '+esc(t.nen):'')+'</h2><button type="button" class="x" data-close="1" aria-label="Mbyll">'+ic('x')+'</button></div><div class="mes"><div class="big">'+eur(t.shuma)+'</div><p class="sub">'+day(t.data)+', '+esc(t.llogaria)+kom(t.komenti,', ')+'</p>'+
    (k?'<p class="err">Nuk u pranua: '+esc(e.ms||'gabim i panjohur')+'</p>':'<p>Është ruajtur në telefon dhe pret të dërgohet'+(e.n?'. Nëse është dërguar një herë, nuk ruhet dy herë':'')+'.</p>')+
    '</div><div class="act">'+(k?'<button type="button" class="save" data-q="ndrysho">Ndryshoje</button>':'')+'<button type="button" class="'+(k?'sec':'save')+'" data-q="provo">'+(k?'Dërgoje përsëri':'Dërgoje tani')+'</button>'+(k||!e.n?'<button type="button" class="del" data-q="hiqe">Hiqe nga telefoni</button>':'')+'</div>';
  $('shade').hidden=false;$('shade').className='in';$('sheet').scrollTop=0;document.body.style.overflow='hidden';$('toast').hidden=true}
function pritja(q,b){var id=f.id,e=shenimi(id);if(!e){shut();return rivizato()}
  if(q==='hiqe'){if(!(e.gj==='gabim'||!e.n)){shut();return}if(f.sure!==q){f.sure=q;b.textContent='Prek përsëri për ta konfirmuar';return}hiq('r:'+id);shut();rivizato();toast('U hoq nga telefoni')}
  else if(q==='provo'){neseEnde(id,function(x){x.gj='pret';delete x.ms});ritmi=0;shut();rivizato();if(!navigator.onLine)toast('Nuk ka internet. Dërgohet vetë më vonë.');nis()}
  else{var t=e.arg;last.key='';shut();open({type:'tx',c:cat(t.kategoria),title:'',shuma:t.shuma,llogaria:t.llogaria,data:t.data,komenti:t.komenti,nen:t.nen,per:t.per||'',rep:t.perserit||0,id:id})}}

function num(s){s=String(s).replace(/[ €]/g,'');if(s.indexOf(',')>=0)s=s.split('.').join('').replace(',','.');return /^[0-9]*[.]?[0-9]+[.]?$|^[0-9]+[.]$/.test(s)?parseFloat(s):NaN}
function newId(){var b=new Uint8Array(16),h='';crypto.getRandomValues(b);b[6]=b[6]&15|64;b[8]=b[8]&63|128;
  for(var i=0;i<16;i++){h+=('0'+b[i].toString(16)).slice(-2);if(i===3||i===5||i===7||i===9)h+='-'}return 'TX-'+h}
function bud(c,m){var x=null;D.buxhetet.forEach(function(b){if(b.kategoria===c&&b.muaji<=m&&(!x||b.muaji>x.muaji))x=b});return x?x.shuma:0}
function newest(){return D.transaksionet.slice().sort(function(a,b){return a.data<b.data?1:a.data>b.data?-1:b.rreshti-a.rreshti})}
function spent(name,m){return D.transaksionet.reduce(function(s,t){return s+(t.kategoria===name&&t.data.slice(0,7)===m?t.shuma:0)},0)}

// Ikonat: Lucide (licenca ISC), vetëm ato që përdoren
var IK={palette:'<path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"/><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/>','arrow-up-right':'<path d="M7 7h10v10"/><path d="M7 17 17 7"/>','graduation-cap':'<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>','heart-pulse':'<path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/><path d="M3.22 13H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"/>','delete':'<path d="M10 5a2 2 0 0 0-1.344.519l-6.328 5.74a1 1 0 0 0 0 1.481l6.328 5.741A2 2 0 0 0 10 19h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z"/><path d="m12 9 6 6"/><path d="m18 9-6 6"/>','arrow-down-left':'<path d="M17 7 7 17"/><path d="M17 17H7V7"/>','arrow-left-right':'<path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/>','baby':'<path d="M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5"/><path d="M15 12h.01"/><path d="M19.38 6.813A9 9 0 0 1 20.8 10.2a2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1"/><path d="M9 12h.01"/>','banknote':'<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>','calculator':'<rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><line x1="16" x2="16" y1="14" y2="18"/><path d="M16 10h.01"/><path d="M12 10h.01"/><path d="M8 10h.01"/><path d="M12 14h.01"/><path d="M8 14h.01"/><path d="M12 18h.01"/><path d="M8 18h.01"/>','calendar-days':'<path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M8 13h.01"/><path d="M12 13h.01"/><path d="M16 13h.01"/><path d="M8 17h.01"/><path d="M12 17h.01"/><path d="M16 17h.01"/>','car':'<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>','chart-no-axes-column':'<path d="M5 21v-6"/><path d="M12 21V3"/><path d="M19 21V9"/>','chevron-left':'<path d="m15 18-6-6 6-6"/>','chevron-right':'<path d="m9 18 6-6-6-6"/>','cigarette':'<path d="M17 12H3a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h14"/><path d="M18 8c0-2.5-2-2.5-2-5"/><path d="M21 16a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M22 8c0-2.5-2-2.5-2-5"/><path d="M7 12v4"/>','circle-alert':'<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>','circle-check':'<circle cx="12" cy="12" r="10"/><path d="m16 9-5.5 5.5L8 12"/>','circle-plus':'<circle cx="12" cy="12" r="10"/><path d="M8 12h8"/><path d="M12 8v8"/>','clock':'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>','coffee':'<path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/>','credit-card':'<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/><path d="M6 14h2"/>','droplets':'<path d="M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05"/><path d="M12.56 6.6A11 11 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97"/>','ellipsis':'<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>','file-text':'<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>','fuel':'<path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 4 0v-6.998a2 2 0 0 0-.59-1.42L18 5"/><path d="M14 21V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v16"/><path d="M2 21h13"/><path d="M3 9h11"/>','gift':'<path d="M12 7v14"/><path d="M20 11v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8"/><path d="M7.5 7a1 1 0 0 1 0-5A4.8 8 0 0 1 12 7a4.8 8 0 0 1 4.5-5 1 1 0 0 1 0 5"/><rect x="3" y="7" width="18" height="4" rx="1"/>','history':'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>','house':'<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>','key-round':'<path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/>','landmark':'<path d="M10 18v-7"/><path d="M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z"/><path d="M14 18v-7"/><path d="M18 18v-7"/><path d="M3 22h18"/><path d="M6 18v-7"/>','moon':'<path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/>','piggy-bank':'<path d="M11 17h3v2a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3a3.16 3.16 0 0 0 2-2h1a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1h-1a5 5 0 0 0-2-4V3a4 4 0 0 0-3.2 1.6l-.3.4H11a6 6 0 0 0-6 6v1a5 5 0 0 0 2 4v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1z"/><path d="M16 10h.01"/><path d="M2 8v1a2 2 0 0 0 2 2h1"/>','plane':'<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2"/>','repeat':'<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>','sandwich':'<path d="m2.37 11.223 8.372-6.777a2 2 0 0 1 2.516 0l8.371 6.777"/><path d="M21 15a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-5.25"/><path d="M3 15a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h9"/><path d="m6.67 15 6.13 4.6a2 2 0 0 0 2.8-.4l3.15-4.2"/><rect width="20" height="4" x="2" y="11" rx="1"/>','shirt':'<path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23"/>','shopping-basket':'<path d="m15 11-1 9"/><path d="m19 11-4-7"/><path d="M2 11h20"/><path d="m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4"/><path d="M4.5 15.5h15"/><path d="m5 11 4-7"/><path d="m9 11 1 9"/>','smartphone':'<rect x="6" y="2" width="12" height="20" rx="2" ry="2"/><path d="M12 18h.01"/>','sun':'<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>','tag':'<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>','thermometer':'<path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0"/>','trash-2':'<path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>','triangle-alert':'<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>','undo-2':'<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"/>','utensils':'<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2zm0 0v7"/>','wallet':'<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>','wifi':'<path d="M12 20h.01"/><path d="M2 8.82a15 15 0 0 1 20 0"/><path d="M5 12.859a10 10 0 0 1 14 0"/><path d="M8.5 16.429a5 5 0 0 1 7 0"/>','x':'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>','zap':'<path d="M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z"/>'};
var KI={'per gruan':'arrow-up-right','per burrin':'arrow-up-right','nga gruaja':'arrow-down-left','nga burri':'arrow-down-left','kopshti':'graduation-cap','shëndeti':'heart-pulse','kredia':'landmark','banesa (qytet)':'shopping-basket','shpija (katund)':'house','naft':'fuel','duhon':'cigarette','kafe/argetim':'coffee','harxh per banese':'house','per shpi':'shopping-basket','buke ne pune':'sandwich','kerri':'car','dhurata':'gift','te tjera':'ellipsis','qika':'baby','dark/ushqim jashte':'utensils','personale':'shirt','pushime':'plane','tarifa dhe interes bankar':'landmark','kesti i baneses':'house','qeraja':'key-round','termokosi':'thermometer','rryma':'zap','pako internet+tv':'wifi','uje':'droplets','mbushje telefoni':'smartphone','berllog':'trash-2','rroga':'wallet','te hyra tjera':'arrow-down-left','terheqje cash (atm)':'banknote','depozitim cash ne banke':'arrow-left-right','ne kursime':'piggy-bank','nga kursimet':'arrow-left-right','shlyerje e karteles':'credit-card','korrigjim bilanci':'calculator','banka':'landmark','cash':'wallet','kursime':'piggy-bank','kartela kreditore':'credit-card'};
function ic(n){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(IK[n]||IK.tag)+'</svg>'}
function kIc(n,def){n=String(n).toLowerCase();if(n.indexOf('transfer nga ')===0)return 'arrow-down-left';var k=n.replace(/ [(].*$/,'');return Object.prototype.hasOwnProperty.call(KI,n)?KI[n]:Object.prototype.hasOwnProperty.call(KI,k)?KI[k]:def||'tag'}
function box(n,k){return '<i class="ic'+(k?' '+k:'')+'">'+ic(n)+'</i>'}
function pct(x){return (Math.round(x*1000)/10).toFixed(1).replace('.',',')+'%'}
function prog(p,cls,name){p=Math.max(0,Math.min(100,p*100));return '<span class="'+cls+'" role="progressbar" aria-label="'+esc(name)+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(p)+'"><i style="width:'+p+'%"></i></span>'}
function sum(l,g){return l.reduce(function(s,x){return s+g(x)},0)}
var NGJ=[['gjelber','Gjelbër'],['pastel','Rozë pastel'],['roze','Rozë'],['vjollce','Vjollcë'],['blu','Blu'],['bezhe','Karamel']];
function ngjTash(){return document.documentElement.getAttribute('data-ngjyra')||'gjelber'}
function vNgj(){$('ngj').innerHTML='<p>'+(PROV?'Provë me shifra të shpikura. Asgjë nuk ruhet. Zgjidh ngjyrën, dhe me hënën ose diellin ndërro të bardhën dhe të zezën.':'Zgjidh ngjyrën')+'</p><div>'+NGJ.map(function(n){return '<button data-ng="'+n[0]+'" aria-pressed="'+(ngjTash()===n[0])+'"><i></i>'+n[1]+'</button>'}).join('')+'</div>'}
function ndrroNgjyren(n){var h=document.documentElement;if(n==='gjelber')h.removeAttribute('data-ngjyra');else h.setAttribute('data-ngjyra',n);try{if(n==='gjelber')LS.removeItem('ngjyra');else LS.setItem('ngjyra',n)}catch(e){}vNgj();ngjyra()}
function paleta(){$('pal').hidden=PROV||!mer('celesi');$('pal').innerHTML=ic('palette');if(PROV){$('ngj').hidden=false;vNgj()}}
function temaIc(){$('tema').innerHTML=ic(document.documentElement.getAttribute('data-tema')==='dark'?'sun':'moon')}
function ndrroTemen(){var h=document.documentElement,t=h.getAttribute('data-tema')==='dark'?'light':'dark';h.setAttribute('data-tema',t);try{LS.setItem('tema',t)}catch(e){}temaIc();ngjyra()}

function draw(){if(ekLidh)return;
  // Ekrani i lidhjes nuk mbyllet vetë ndërsa ngjitet kodi.
  var rd=radha(),np=rd.filter(function(e){return e.gj!=='gabim'}).length;
  $('tt').textContent={shto:'Financat e mia',fikset:'Obligimet mujore',raporti:'Raporti',historiku:'Historiku'}[tab];
  $('mn').innerHTML=ic('calendar-days')+'<span>'+(tab==='raporti'?'Përmbledhja mujore':monName(D.muajiTash))+(np?' • '+np+' në pritje'+(ndez&&navigator.onLine?', po dërgohet…':''):pret?' • po rifreskohet…':'')+'</span>';document.body.classList.toggle('vj',pret||vjeter||np>0);
  $('vj').hidden=!celesKeq&&(pret||!vjeter||ndez&&navigator.onLine);$('vj').innerHTML=!vjeter&&!celesKeq?'':celesKeq?'<span>Çelësi i këtij telefoni nuk pranohet më. Pagesat mbeten këtu derisa ta lidhësh përsëri.</span><button id="nl">Lidhe</button>':hyrje?'<span>Lidhja me Google nuk u hap. Mund të duhet të hysh përsëri.</span><span class="dy"><button id="hy">Hyr në Google</button><button id="rr">Rifresko</button></span>':'<span>'+(S&&S.muajVjeter?'Muaj i ri: shifrat vijnë kur të ketë internet.':'Shifrat mund të jenë të vjetra. Nuk ka lidhje.')+' Mund të regjistrosh.</span><button id="rr">Rifresko</button>';
  var gb=rd.filter(function(e){return e.gj==='gabim'&&!e.anulo});$('gb').hidden=!gb.length;$('gb').innerHTML=gb.length?ic('circle-alert')+'<span>'+(gb.length===1?'1 pagesë nuk u pranua.':gb.length+' pagesa nuk u pranuan.')+' Nuk është në dokument.</span><button data-pr="'+esc(gb[0].id)+'">Shiko</button>':'';
  var due=D.fikset.filter(function(x){return !x.paguar&&x.shuma>0}).length+sum(D.perseritjet,function(x){return x.hapur.length});
  $('nav').innerHTML=[['shto','Shto','circle-plus'],['fikset','Fikset','calendar-days'],['raporti','Raporti','chart-no-axes-column'],['historiku','Historiku','history']].map(function(t){
    return '<button data-tab="'+t[0]+'"'+(tab===t[0]?' aria-current="page"':'')+'>'+ic(t[2])+'<span>'+t[1]+'</span>'+(t[0]==='fikset'&&due?'<i aria-label="'+due+' për t&#39;u paguar">'+due+'</i>':'')+'</button>'}).join('');
  var w=[];
  if(D.deshtuara)w.push(D.deshtuara+(D.deshtuara===1?' veprim i dështuar':' veprime të dështuara')+' në Audit Log. Shiko kolonën Statusi. Pasi ta rregullosh, shkruaj aty "Zgjidhur".');
  if(D.pavlefshme)w.push(D.pavlefshme+(D.pavlefshme===1?' rresht i pavlefshëm':' rreshta të pavlefshëm')+' në dokument. Nuk llogariten. Shiko kolonën Kontrolli ose Statusi.');
  $('warn').hidden=!w.length;$('warn').innerHTML=w.length?ic('triangle-alert')+'<span>'+esc(w.join(' '))+'</span>':'';
  var h={shto:vShto,fikset:vFikset,raporti:vRaporti,historiku:vHist}[tab]();if(h!==html){html=h;$('main').innerHTML=h}
}
function vShto(){
  var use={},g=D.gjendja;newest().slice(0,150).forEach(function(t){use[t.kategoria]=(use[t.kategoria]||0)+1});
  var ex=D.kategorite.filter(function(c){return c.lloji==='Shpenzim'&&c.grupi!=='Fikse'});
  ex=ex.map(function(c,i){return [c,i]}).sort(function(a,b){return (use[b[0].emri]||0)-(use[a[0].emri]||0)||a[1]-b[1]});
  var ot=D.kategorite.filter(function(c){return c.lloji&&c.lloji!=='Shpenzim'});
  return '<section class="hero"><p class="hl">'+ic('wallet')+'Mund të shpenzosh</p><div class="big" id="free">'+eur(g.lire)+'</div><div class="hs"><div>Para në dispozicion<b>'+eur(g.para)+'</b></div><div>Obligime<b>'+eur(g.fikse)+'</b></div>'+
    (Math.abs(g.borxhi)>.004?'<div>Borxhi i kartelës<b>'+eur(g.borxhi)+'</b></div>':'')+'</div></section>'+
    '<div class="acc" id="acc">'+D.llogarite.map(function(l){return '<div class="card">'+box(kIc(l.emri,'wallet'))+'<span>'+esc(l.emri)+'<b>'+eur(l.bilanci)+'</b></span></div>'}).join('')+'</div>'+
    '<h2>Shpenzim i ri<small>këtë muaj</small></h2><div class="grid">'+ex.map(function(x){var c=x[0];
    return '<button class="tile" data-cat="'+esc(c.emri)+'">'+box(kIc(c.emri))+esc(c.emri)+'<small>'+eur(spent(c.emri,D.muajiTash))+'</small></button>'}).join('')+
    '</div><h2>Të hyra dhe transfere</h2><div class="grid two">'+ot.map(function(c){return '<button class="tile" data-cat="'+esc(c.emri)+'">'+box(kIc(c.emri),c.lloji==='Transfer'||cif(c)?'tr':c.lloji==='Korrigjim'?'ko':'')+'<span>'+esc(c.emri)+'</span></button>'}).join('')+'</div>';
}
function tag(k){var t={ok:['circle-check','Paguar'],due:['clock','Në pritje'],late:['circle-alert','Vonuar'],none:['file-text','Pa faturë']}[k];return '<i class="tag '+k+'">'+ic(t[0])+t[1]+'</i>'}
function vFikset(){
  var cur=D.fikset.filter(function(x){return x.muaji===D.muajiTash}),old=D.fikset.filter(function(x){return x.muaji<D.muajiTash&&!x.paguar&&x.shuma>0});
  function st(x){return x.paguar?'ok':x.shuma<=0?'none':x.afati<D.sot?'late':'due'}
  function row(x){var k=st(x);
    return '<button class="row" data-fix="'+x.rreshti+'">'+box(kIc(x.kategoria))+'<span>'+esc(x.kategoria)+'<small>'+(x.paguar&&x.data?'Paguar më '+day(x.data)+', '+esc(x.llogaria)+(x.foto?'; me faturë':''):'Afati: '+day(x.afati)+(x.muaji<D.muajiTash?' '+x.afati.slice(0,4):''))+'</small></span><div class="am"><b>'+(k==='none'?'—':eur(x.shuma))+'</b>'+tag(k)+'</div>'+ic('chevron-right')+'</button>'}
  // Pagesat periodike të këtij muaji numërohen bashkë me faturat, sepse edhe "Obligime" i përfshin.
  var pp=D.transaksionet.filter(function(t){return t.per&&t.per.split('|')[1]===D.muajiTash}),hap=[];D.perseritjet.forEach(function(x){hap=hap.concat(x.hapur)});
  var paid=sum(cur,function(x){return x.paguar?x.shuma:0})+sum(pp,function(t){return t.shuma}),left=D.gjendja.fikse,tot=paid+left;
  var n={ok:pp.length,due:0,late:0,none:0};cur.concat(old).forEach(function(x){n[st(x)]++});hap.forEach(function(h){n[h.afati<D.sot?'late':'due']++});
  var all=n.ok+n.due+n.late+n.none;
  function ind(k,i,t,v,e){return '<div class="card"><span class="c-'+k+'">'+ic(i)+'</span><span><b>'+t+'</b>'+v+' nga '+all+(e||'')+'</span></div>'}
  return '<section class="hero"><p class="hl">'+ic('calendar-days')+'Mbetur për t&#39;u paguar</p><div class="big">'+eur(left)+'</div><div class="hs"><div>Paguar këtë muaj<b>'+eur(paid)+'</b></div><div>Gjithsej obligime<b>'+eur(tot)+'</b></div></div>'+
    prog(tot>.004?paid/tot:0,'prog','Pjesa e paguar').replace('<span','<div').replace('</span>','</div>')+'<div class="pl"><span>'+(tot>.004?pct(paid/tot)+' e paguar':'—')+'</span></div></section>'+
    '<div class="st">'+ind('ok','circle-check','Paguar',n.ok)+ind('due','clock','Në pritje',n.due+n.late,n.late?'<em>'+n.late+(n.late===1?' e vonuar':' të vonuara')+'</em>':'')+ind('none','file-text','Pa faturë',n.none)+'</div>'+
    (old.length?'<h2>Nga muajt e kaluar</h2><div class="list">'+old.map(row).join('')+'</div>':'')+
    '<h2>Faturat fikse<small>'+monName(D.muajiTash)+'</small></h2>'+(cur.length?'<div class="list">'+cur.map(row).join('')+'</div>':'<p class="empty">Nuk ka rreshta për këtë muaj te fleta Fikset.</p>')+
    '<h2>Pagesat periodike</h2>'+(D.perseritjet.length?'<div class="list">'+D.perseritjet.map(vPer).join('')+'</div>':'<p class="sub">Ende nuk ka. Te Shto prek "Te tjera", shkruaj për çka është, p.sh. ChatGPT, zgjidh "Çdo muaj" dhe muajin tjetër del vetë këtu.</p>');
}
function every(n){return n===1?'Çdo muaj':n===12?'Çdo vit':'Çdo '+n+' muaj'}
function vPer(x){
  function row(m,small,k,a){return '<button class="row" data-per="'+esc(x.id)+'" data-m="'+m+'">'+box('repeat')+'<span>'+esc(x.emri)+'<small>'+small+'</small></span><div class="am"><b>'+eur(a)+'</b>'+tag(k)+'</div>'+ic('chevron-right')+'</button>'}
  return x.hapur.length?x.hapur.map(function(h){return row(h.muaji,(x.aktiv?every(x.cdo):'E ndalur')+', afati: '+day(h.afati),h.afati<D.sot?'late':'due',h.shuma)}).join(''):
    row('',every(x.cdo)+', radhën: '+day(x.tjetra)+' '+x.tjetra.slice(0,4),'ok',x.shuma);
}
function byNen(name){var o={};D.transaksionet.forEach(function(t){if(t.kategoria===name&&t.nen&&t.data.slice(0,7)===mon)o[t.nen]=(o[t.nen]||0)+t.shuma});
  return Object.keys(o).sort(function(a,b){return o[b]-o[a]}).map(function(n){return '<small>'+esc(n)+': '+eur(o[n])+'</small>'}).join('')}
function vRaporti(){
  var inc=0,ex=[],fx=[],tot=0,pa=[],sav=0,isS={};
  D.llogarite.forEach(function(l){if(l.lloji==='Kursime')isS[l.emri]=1});
  D.transaksionet.forEach(function(t){if(t.data.slice(0,7)!==mon)return;var c=cat(t.kategoria);if(c.lloji==='Transfer')sav+=(isS[c.ne]?t.shuma:0)-(isS[t.llogaria]?t.shuma:0)});
  D.kategorite.forEach(function(c){
    if(c.lloji==='Të hyra')inc+=spent(c.emri,mon);
    if(c.lloji!=='Shpenzim')return;
    var fik=c.grupi==='Fikse',s=fik?0:spent(c.emri,mon),b=bud(c.emri,mon);
    if(fik){b=0;D.fikset.forEach(function(x){if(x.kategoria===c.emri&&x.muaji===mon){b+=x.shuma;if(x.paguar)s+=x.shuma}})}
    tot+=s;if(s||b)(fik?fx:ex).push([c.emri,s,b]);else if(!fik)pa.push(c.emri);
  });
  function ord(a,b){return b[1]-a[1]}ex.sort(ord);fx.sort(ord);
  return '<div class="mon"><button data-mon="-1" aria-label="Muaji i kaluar"'+(mon<=D.muajiPare?' disabled':'')+'>'+ic('chevron-left')+'</button><b>'+monName(mon)+'</b><button data-mon="1" aria-label="Muaji tjetër"'+(mon>=D.muajiTash?' disabled':'')+'>'+ic('chevron-right')+'</button></div>'+
    '<section class="hero sum"><p class="hl">'+ic('chart-no-axes-column')+'Mbetja e muajit</p><div class="big">'+eur(inc-tot)+'</div><div class="hs"><div>Të hyrat<b>'+eur(inc)+'</b></div><div>Shpenzimet<b>'+eur(tot)+'</b></div><div>Transferuar në kursime<b>'+eur(sav)+'</b></div><div>Norma e tepricës<b>'+(inc>.004?pct((inc-tot)/inc):'—')+'</b></div></div></section>'+
    vBak()+'<h2>Kontrolli i buxhetit</h2>'+(ex.length?'<div class="list">'+ex.map(function(x){var r=x[2]>0?x[1]/x[2]:0,k=x[1]>x[2]+.004?'late':r>=D.pragu-1e-9?'due':'ok';
      return '<button class="row" data-bud="'+esc(x[0])+'">'+box(kIc(x[0]))+'<span>'+esc(x[0])+'<small>'+(x[2]>0?eur(x[1])+' nga '+eur(x[2]):'Pa buxhet')+'</small>'+(x[2]>0?prog(r,'bar'+(k==='late'?' over':k==='due'?' near':''),x[0]):'')+byNen(x[0])+'</span><div class="am"><b'+(x[2]>0?' class="c-'+k+'">'+pct(Math.max(0,r)):'>'+eur(x[1]))+'</b></div>'+ic('chevron-right')+'</button>'}).join('')+'</div>':'<p class="empty">Ende nuk ka shpenzime në këtë muaj.</p>')+
    (pa.length?'<p class="sub" style="margin-top:14px">Cakto buxhet edhe për:</p><div class="chips">'+pa.map(function(n){return '<button class="chip" data-bud="'+esc(n)+'">'+esc(n)+'</button>'}).join('')+'</div>':'')+
    (fx.length?'<h2>Faturat fikse</h2><div class="list">'+fx.map(function(x){return '<div class="row">'+box(kIc(x[0]))+'<span>'+esc(x[0])+'<small>'+eur(x[1])+' të paguara nga '+eur(x[2])+'</small>'+(x[2]>0?prog(x[1]/x[2],'bar',x[0]):'')+'</span></div>'}).join('')+'</div>':'');
}
function kind(t){var l=cat(t.kategoria).lloji;return l==='Transfer'?'tr':l==='Të hyra'?'in':l==='Korrigjim'?'ko':t.shuma<0?'rf':'ex'}
function vHist(){
  var l=newest();if(!l.length)return '<div class="nul">'+ic('history')+'<b>Ende nuk ka regjistrime</b><button class="save" data-tab="shto">Shto transaksion</button></div>';
  var s={ex:0,in:0,tr:0},per={},h='',d0='';
  l.forEach(function(t){var k=kind(t),v=k==='in'?t.shuma:k==='ex'||k==='rf'?-t.shuma:0,p=per[t.data]=per[t.data]||{n:0,s:0};p.n++;p.s+=v;
    if(t.data.slice(0,7)===D.muajiTash){if(k==='rf')k='ex';if(k in s)s[k]+=t.shuma}});
  var y=new Date(+D.sot.slice(0,4),+D.sot.slice(5,7)-1,+D.sot.slice(8)-1),dje=y.getFullYear()+'-'+('0'+(y.getMonth()+1)).slice(-2)+'-'+('0'+y.getDate()).slice(-2);
  l.slice(0,limit).forEach(function(t){var k=kind(t),c=cat(t.kategoria),p=per[t.data];
    if(t.data!==d0){h+=(d0?'</div>':'')+'<h2>'+(t.data===D.sot?'Sot':t.data===dje?'Dje':day(t.data)+' '+t.data.slice(0,4))+'<small>'+p.n+(p.n===1?' regjistrim':' regjistrime')+' • '+(p.s>.004?'+':'')+eur(p.s)+'</small></h2><div class="list">';d0=t.data}
    h+='<button class="row" '+(t.pret?'data-pr="'+esc(t.id)+'"':'data-tx="'+t.rreshti+'"')+'>'+box(k==='rf'?'undo-2':kIc(t.kategoria),k)+'<span>'+(k==='rf'?'Rimbursim: ':'')+esc(t.kategoria)+(t.nen?': '+esc(t.nen):'')+'<small>'+esc(t.llogaria)+(k==='tr'&&c.ne?' → '+esc(c.ne):'')+kom(t.komenti,' • ')+(t.foto?' • me faturë':'')+'</small>'+(t.pret?'<small class="pr'+(t.pret==='gabim'?' k':'')+'">'+ic(t.pret==='gabim'?'circle-alert':'clock')+(t.pret==='gabim'?'Nuk u pranua':t.pret==='ok'?'U dërgua, po konfirmohet':'Në pritje')+'</small>':'')+'</span><div class="am '+k+'"><b>'+(k==='ex'?eur(-t.shuma):k==='rf'?'+'+eur(-t.shuma):k==='in'||k==='ko'&&t.shuma>0?'+'+eur(t.shuma):eur(t.shuma))+'</b></div>'+ic('chevron-right')+'</button>'});
  return '<div class="card sh3"><div>Të hyrat<b class="c-ok">'+eur(s.in)+'</b></div><div>Shpenzimet (pa faturat fikse)<b class="c-late">'+eur(s.ex)+'</b></div><div>Transfere<b>'+eur(s.tr)+'</b></div></div>'+h+'</div>'+
    (l.length>limit?'<button class="sec" style="margin-top:12px" data-more="1">Shfaq më shumë</button>':'');
}

// "SportAz [bakshish 0,04]" ndahet në koment dhe bakshish (në cent).
function bak(k){k=String(k||'');var m=/\s*\[bakshish (\d+)(?:,(\d{1,2}))?\]\s*$/.exec(k);return m?{t:k.slice(0,m.index),b:+m[1]*100+ +((m[2]||'')+'00').slice(0,2)}:{t:k,b:0}}
function kom(k,p){var z=bak(k);return (z.t?p+esc(z.t):'')+(z.b?p+'bakshish '+eur(z.b/100):'')}
// Shuma gjithsej del nga e njëjta llogari (jep); me "Tjetër" shkruhet lirisht (tj).
function canKus(){return f.type==='tx'&&f.c.lloji==='Shpenzim'&&!f.neg&&!f.per&&!f.rep&&!f.purt&&!!f.llogaria&&!D.llogarite.some(function(l){return l.emri===f.llogaria&&l.lloji==='Kursime'})}
function cent(x){return Math.round(num($(x).value)*100)||0}
function kus(){if(!$('ks'))return;var a=cent('amt'),cash=f.llogaria==='Cash',o=[],v,h;
  if(!canKus()){f.jep=f.bh=f.tj=0}
  if(f.tj){v=cent('tj');f.jep=v>a?v:0;f.jepA=a}
  if(f.jep&&a!==f.jepA)f.jep=0;if(f.jep)f.bh=1;
  $('ks').hidden=!(a>0&&canKus());if($('ks').hidden)return;
  h=cash||f.bh;v=f.jep;
  [100,500,1000].forEach(function(n){var x=Math.ceil(a/n)*n;if(x>a&&o.indexOf(x)<0)o.push(x)});
  if(v&&o.indexOf(v)<0)o.push(v);
  $('kh').hidden=!h;$('tj').hidden=!f.tj;
  $('kl').textContent=v?'Bakshish '+eur((v-a)/100)+', gjithsej '+eur(v/100):f.tj?'Shkruaj sa ke lënë gjithsej':cash?'Pa kusur? Prek sa ke lënë':'Sa ke lënë gjithsej?';
  $('kc').innerHTML=!h?'<button type="button" class="chip" data-kb="1">+ Bakshish</button>':f.tj?'<button type="button" class="chip" data-kt="0">Kthehu</button>':
    o.map(function(x){return '<button type="button" class="chip" data-ks="'+x+'" aria-pressed="'+(x===v)+'">'+(x%100?eur(x/100):x/100+' €')+'</button>'}).join('')+'<button type="button" class="chip" data-kt="1">Tjetër</button>'}
function tjeter(on){var v=f.jep;f.tj=on;$('tj').value=on&&v?String(v/100).replace('.',','):'';if(on){$('tj').placeholder='p.sh. '+(Math.ceil(cent('amt')/100)+1);$('tj').setAttribute('aria-label','Shuma gjithsej në euro')}
  if(!on){kus();$('amt').focus();return}kus();$('tj').focus();$('tj').select()}
function vBak(){var y=mon.slice(0,4),m=0,v=0,k={};
  D.transaksionet.forEach(function(t){if(t.data.slice(0,4)!==y||t.shuma<0)return;var b=bak(t.komenti).b;if(!b)return;v+=b;if(t.data.slice(0,7)===mon)m+=b;k[t.kategoria]=(k[t.kategoria]||0)+b});
  var h=box('banknote')+'<span>Bakshish<small>'+(v?monName(mon)+': '+eur(m/100)+'</small><small>Viti '+y+': '+eur(v/100):'Ende asnjë në '+y)+'</small></span>';
  return v?'<details class="list bk"><summary class="row">'+h+ic('chevron-right')+'</summary>'+Object.keys(k).sort(function(a,b){return k[b]-k[a]}).map(function(n){return '<div class="row">'+box(kIc(n))+'<span>'+esc(n)+'<small>'+y+'</small></span><div class="am"><b>'+eur(k[n]/100)+'</b></div></div>'}).join('')+'</details>':'<div class="list bk"><div class="row">'+h+'</div></div>'}
function open(o){f=o;f.sure=false;f.busy=false;f.jep=f.bh=f.tj=f.purt=0;
  if(f.type==='tx'&&cif(f.c))f.shuma=Math.abs(f.shuma);
  if(f.type==='tx'){var z=bak(f.komenti);f.komenti=z.t;if(z.b){var q=Math.round(f.shuma*100);if(z.b>=q&&!f.nga)f.purt=1;else{f.shuma=(q-z.b)/100;if(!f.nga){f.jep=q;f.jepA=q-z.b}}}}
  var c=f.c,ch=[];f.neg=f.type==='tx'&&c.lloji==='Shpenzim'&&(!!f.nga||f.shuma<0);
  if(f.type==='tx'&&!f.old&&!f.neg){var seen={};newest().forEach(function(t){if(t.kategoria===c.emri&&t.shuma>0){var v=Math.round(t.shuma*100-bak(t.komenti).b)/100;if(v>0)seen[v]=(seen[v]||0)+1}});
    ch=Object.keys(seen).sort(function(a,b){return seen[b]-seen[a]}).slice(0,4)}
  $('sheet').innerHTML='';
  $('sheet').innerHTML='<div class="hd">'+box(f.neg?'undo-2':f.per?'repeat':kIc(c.emri),f.neg?'rf':'')+'<h2>'+(f.neg?'Rimbursim: ':f.purt?'Bakshish: ':'')+esc(f.title||c.emri)+'</h2><button type="button" class="x" data-close="1" aria-label="Mbyll">'+ic('x')+'</button></div>'+
    '<input id="amt" type="text" inputmode="none" autocomplete="off" placeholder="0,00" aria-label="Shuma në euro" value="'+(f.shuma?String(Math.abs(f.shuma)).replace('.',','):'')+'">'+
    '<div class="mes" id="mes">'+(f.nga?'<p class="sub">Nga pagesa '+eur(f.nga.shuma)+', '+day(f.nga.data)+'. Nëse të është kthyer vetëm një pjesë, ndryshoje shumën.</p>':'')+(ch.length?'<div class="chips">'+ch.map(function(a){return '<button type="button" class="chip" data-amt="'+a+'">'+eur(+a)+'</button>'}).join('')+'</div>':'')+
    (f.type==='tx'&&c.nen&&c.nen.length?'<label style="margin-bottom:6px">Nënkategoria</label><div class="chips" id="nens"></div>':'')+
    '<label style="margin-bottom:6px">'+(c.lloji==='Transfer'?'Nga llogaria (shkon te '+esc(c.ne)+')':c.lloji==='Të hyra'||f.neg||cif(c)>0?'Në llogarinë':cif(c)<0?'Nga llogaria':'Llogaria')+'</label><div class="chips" id="accs"></div>'+
    '<label>Data<input type="date" id="dt" min="'+D.fillimi+'" max="'+D.sot+'" value="'+f.data+'"></label>'+
    (/^https:/.test(f.fotoUrl||'')?'<p class="sub"><a target="_blank" rel="noopener" href="'+esc(f.fotoUrl)+'">Shiko faturën</a></p>':'')+
    (f.type==='tx'?'<label><span id="cl">Komenti (opsional)</span><input type="text" id="cm" maxlength="175" autocomplete="off" value="'+esc(f.komenti)+'"></label>':'')+
    (canRep()?'<label style="margin-bottom:6px">Përsërite</label><div class="chips" id="reps"></div>':'')+
    (f.type==='tx'&&c.lloji==='Korrigjim'&&!cif(c)?'<label class="neg"><input type="checkbox" id="ng"'+(f.shuma<0?' checked':'')+'>Kam më pak se sistemi</label>':'')+
    (f.type==='tx'&&f.old&&c.lloji==='Shpenzim'&&f.old.shuma>0&&!f.purt?'<button type="button" class="sec" data-kth="1">M&#39;u kthyen paratë</button>':'')+
    (f.old&&(f.type==='tx'||f.old.paguar)?'<button type="button" class="del" id="dl">'+(f.type==='tx'?'Fshij regjistrimin':'Shëno si të papaguar')+'</button>':'')+
    (f.per?'<button type="button" class="del" data-act="skip">Kaloje këtë herë</button><button type="button" class="del" data-act="stop">Ndale përsëritjen</button>':'')+'</div>'+
    '<div class="act"><p class="err" id="er" role="alert" hidden></p>'+scopeBox()+(f.type==='tx'&&c.lloji==='Shpenzim'?'<div id="ks" hidden><div id="kh"><span id="kl"></span></div><div id="kr"><input id="tj" type="text" inputmode="none" autocomplete="off" hidden><div class="chips" id="kc"></div></div></div>':'')+pad()+'<button class="save" id="sv">'+lbl()+'</button>'+(f.type==='fix'&&!f.old.paguar?'<button type="button" class="sec" id="so">Ruaj vetëm shumën, pa e paguar</button>':'')+'</div>';
  accs();nens();reps();scope();$('shade').hidden=false;$('shade').className='in';$('sheet').scrollTop=0;document.body.style.overflow='hidden';$('toast').hidden=true;$('sheet').classList.remove('kb');gati();
}
function pad(){return '<div class="pad" role="group" aria-label="Numrat">'+['1','2','3','4','5','6','7','8','9',',','0','<'].map(function(k){return '<button type="button" data-key="'+k+'"'+(k==='<'?' aria-label="Fshij shifrën"':k===','?' aria-label="Presja"':'')+'>'+(k==='<'?ic('delete'):k)+'</button>'}).join('')+'</div>'}
// Shkruan te vendi i kursorit. Shuma e parapërgatitur është e zgjedhur, prandaj shifra e parë e zëvendëson.
function key(k){var a=f.tj&&$('tj')?$('tj'):$('amt'),v=a.value,s=a.selectionStart,e=a.selectionEnd,n;if(s===null){s=e=v.length}
  if(k==='<'){if(s===e)s=Math.max(0,s-1);n=v.slice(0,s)+v.slice(e);k=''}
  else{if(k===','&&!v.slice(0,s))k='0,';n=v.slice(0,s)+k+v.slice(e);if(/^0[0-9]/.test(n)){n=n.slice(1);s--}if(!/^[0-9]{0,7}(,[0-9]{0,2})?$/.test(n))return}
  a.value=n;a.focus();a.setSelectionRange(s+k.length,s+k.length);scope()}
function gati(){var a=$('amt');a.focus();a.select()}
function accs(){$('accs').innerHTML=D.llogarite.map(function(l){var no=f.c.lloji==='Transfer'&&l.emri===f.c.ne;
  return '<button type="button" class="chip" data-acc="'+esc(l.emri)+'" aria-pressed="'+(l.emri===f.llogaria)+'"'+(no?' disabled':'')+'>'+esc(l.emri)+'</button>'}).join('')}
function nens(){if(!$('nens'))return;var l=f.c.nen.slice();if(f.nen&&l.indexOf(f.nen)<0)l.push(f.nen);
  $('nens').innerHTML=l.map(function(n){return '<button type="button" class="chip" data-nen="'+esc(n)+'" aria-pressed="'+(n===f.nen)+'">'+esc(n)+'</button>'}).join('')}
function canRep(){return f.c.emri==='Te tjera'&&!f.neg&&f.type==='tx'&&!f.old&&!f.per&&f.c.lloji==='Shpenzim'}
function reps(){if(!$('reps'))return;$('reps').innerHTML=[[0,'Jo'],[1,'Çdo muaj'],[3,'Çdo 3 muaj'],[6,'Çdo 6 muaj'],[12,'Çdo vit']].map(function(x){
  return '<button type="button" class="chip" data-rep="'+x[0]+'" aria-pressed="'+(x[0]===(f.rep||0))+'">'+x[1]+'</button>'}).join('');
  $('cm').placeholder=f.rep?'Emri i pagesës, p.sh. ChatGPT':''}
function scopeBox(){return f.type==='fix'||f.per||f.type==='bud'?'<div id="scb" hidden><label style="margin-bottom:6px">'+(f.type==='bud'?'Buxheti vlen':'Shuma e re vlen')+'</label><div class="chips" id="sc"></div></div>':''}
function scope(){kus();if(!$('scb'))return;var a=num($('amt').value),x=f.type==='fix'?['Vetëm ky muaj','Edhe muajt pasues']:f.type==='bud'?['Vetëm ky muaj','Nga ky muaj e tutje']:['Vetëm kjo herë','Edhe herët tjera'];
  $('scb').hidden=!(f.type==='bud'||a>=0&&Math.abs(a-f.shuma)>.001);
  if(!$('sc').firstChild)$('sc').innerHTML=x.map(function(t,i){return '<button type="button" class="chip" data-sc="'+i+'">'+t+'</button>'}).join('');
  [].forEach.call($('sc').children,function(b,i){b.setAttribute('aria-pressed',i===(f.scope||0))})}
function seen(){return {shuma:f.old.shuma,paguar:f.old.paguar,data:f.old.data,llogaria:f.old.llogaria}}
function fwd(){return !!f.scope&&!$('scb').hidden}
function simple(o,title,text,label,extra){f=o;f.busy=false;f.sure=false;
  $('sheet').innerHTML='<div class="hd">'+box(o.type==='cmim'?'repeat':kIc(o.c.emri))+'<h2>'+esc(title)+'</h2><button type="button" class="x" data-close="1" aria-label="Mbyll">'+ic('x')+'</button></div><input id="amt" type="text" inputmode="none" autocomplete="off" placeholder="0,00" aria-label="'+label+'" value="'+(f.shuma?String(f.shuma).replace('.',','):'')+'"><div class="mes" id="mes"><p class="sub">'+text+'</p>'+(extra||'')+'</div><div class="act"><p class="err" id="er" role="alert" hidden></p>'+scopeBox()+pad()+'<button class="save" id="sv">'+label+'</button></div>';
  scope();$('shade').hidden=false;$('shade').className='in';$('sheet').scrollTop=0;document.body.style.overflow='hidden';$('toast').hidden=true;$('sheet').classList.remove('kb');gati()}
function openBud(n){simple({type:'bud',c:cat(n),shuma:bud(n,mon),scope:1},n,'Buxheti mujor, '+monName(mon)+'. Muajt e mëparshëm nuk ndryshojnë.','Ruaj buxhetin')}
function openPer(id,m){var x=D.perseritjet.filter(function(y){return y.id===id})[0],c=cat(x.kategoria);
  var h=x.hapur.filter(function(y){return y.muaji===m})[0];
  if(h)return open({type:'tx',c:c,title:x.emri,shuma:h.shuma,llogaria:x.llogaria,data:D.sot,komenti:x.emri,nen:x.nen,per:id+'|'+m,id:newId()});
  simple({type:'cmim',pid:id,per:'',c:c,shuma:x.shuma},x.emri,every(x.cdo)+'. Pagesa e radhës: '+day(x.tjetra)+' '+x.tjetra.slice(0,4)+'. Çmimi i ri vlen nga pagesa e radhës, jo për ato të hapura ose të paguara.','Ruaj çmimin','<button type="button" class="del" data-act="stop">Ndale përsëritjen</button>')}
function cif(c){return c.lloji!=='Korrigjim'?0:c.grupi==='Çifti jep'?-1:c.grupi==='Çifti merr'?1:0}
function lbl(){if(f.old&&(f.type==='tx'||f.old.paguar))return 'Ruaj ndryshimin';
  if(f.neg)return 'Regjistro rimbursimin';if(cif(f.c))return 'Regjistro transferin';
  return f.c.butoni||{'Shpenzim':'Paguaj','Të hyra':'Regjistro të hyrën','Transfer':'Bëje transferin','Korrigjim':'Korrigjo bilancin'}[f.c.lloji]||'Ruaj'}
function shut(){if(f&&f.busy)return;f=null;$('shade').hidden=true;document.body.style.overflow=''}
function openTx(name,old){var c=cat(name),last=newest().filter(function(t){return t.kategoria===name})[0],a=last?last.llogaria:D.parazgjedhur;
  if(c.lloji==='Transfer'&&a===c.ne)a='';
  open(old?{type:'tx',c:c,old:old,shuma:old.shuma,llogaria:old.llogaria,data:old.data,komenti:old.komenti,nen:old.nen,fotoUrl:old.foto}:{type:'tx',c:c,shuma:0,llogaria:a,data:D.sot,komenti:'',nen:'',id:newId()})}
function openFix(r){var x=D.fikset.filter(function(y){return y.rreshti===r})[0];
  open({type:'fix',c:cat(x.kategoria),old:x,shuma:x.shuma,llogaria:x.llogaria,data:x.data||D.sot,fotoUrl:x.foto})}
function fail(e){if(f.busy)last.key='';f.busy=false;lock(false);var rb=f.sb;if(rb){rb.textContent=f.sl;rb.classList.remove('busy');f.sb=null}setTimeout(fresh,400);var ms=(e&&e.message||'').replace(/^(Error|Exception): /,''),net=!ms||/NetworkError|HTTP 0|Failed to fetch|connection/i.test(ms);
  $('er').textContent=net?'Nuk u konfirmua ruajtja. Kontrollo internetin dhe provo përsëri.':ms;$('er').hidden=false;if(net&&rb){f.rb=rb;erBtn('rt','Provo përsëri')}
  if(ms.indexOf('Rifresko')>=0)erBtn('rf','Rifresko tani')}
function erBtn(id,t){var b=document.createElement('button');b.type='button';b.className='sec';b.id=id;b.textContent=t;$('er').appendChild(b)}
function fresh(){var s=$('shade'),a=document.activeElement,t;if(!f||s.hidden||a&&a.tagName==='INPUT')return;var m=$('mes');t=m?m.scrollTop:0;s.style.display='none';void s.offsetHeight;s.style.display='';if(m)m.scrollTop=t}
function lock(on){['sv','so','dl','dt','amt','cm','ng'].forEach(function(i){if($(i))$(i).disabled=on})}
function send(fn,arg,msg,undo){f.busy=true;f.sb=f.btn&&f.btn.isConnected?f.btn:$('sv');f.sl=f.sb.textContent;f.sb.textContent='Duke ruajtur…';f.sb.classList.add('busy');lock(true);$('er').hidden=true;
  call('ruajShpejt',{fn:fn,arg:arg},function(){f.busy=false;shut();toast(msg,undo);rifresko(function(e){var t=!e&&undo&&gjej(undo.id);
    // Kur përgjigjja e parë humbet dhe shuma ndryshohet para riprovimit, vlen ajo që u ruajt e para.
    if(t&&t.shuma!==arg.shuma)toast('Ishte ruajtur tashmë me '+eur(t.shuma)+'. Ndryshoje te Historiku.');sync(fn,arg)})},fail)}
function gjej(id){return D.transaksionet.filter(function(x){return x.id===id})[0]}
function sync(fn,arg){if(fn==='caktoBuxhetin')return;if(fn!=='ruaj'&&fn!=='fshij'||arg.per||arg.perserit||arg.hiqPerseritjen)call('rifreskoAlarmet',undefined,function(){},function(){})}
function toast(m,undo){clearTimeout(tmr);$('toast').innerHTML='<span>'+esc(m)+'</span>'+(undo?'<button id="un">Anulo</button>':'');$('toast').hidden=false;
  if(undo)$('un').onclick=function(){last.key='';if(anuloNeTelefon(undo.id))return;this.disabled=true;this.textContent='Duke anuluar…';clearTimeout(tmr);last.key='';var bej=function(){var t=gjej(undo.id);
    if(!t){toast('Nuk u gjet. Shiko te Historiku.');return}
    if(undo.rep)t.hiqPerseritjen=true;call('ruajShpejt',{fn:'fshij',arg:t},function(){toast('U anulua');rifresko(function(){sync('fshij',t)})},function(e){toast(e.message);rifresko()})};
    if(pret)pas.push(function(e){e?toast('Nuk u anulua. Shiko te Historiku.'):bej()});else bej()};
  tmr=setTimeout(function(){$('toast').hidden=true},7000)}

$('sheet').addEventListener('submit',function(e){e.preventDefault();if(!f||f.busy||f.type==='info')return;
  var a=num($('amt').value);if(f.type==='bud'){if($('amt').value.trim()==='')a=0;if(!(a>=0)){return fail({message:'Shkruaj buxhetin.'})}
    return send('caktoBuxhetin',{kategoria:f.c.emri,muaji:mon,shuma:Math.round(a*100)/100,vjetra:f.shuma,vetemKyMuaj:!f.scope},f.c.emri+': buxheti u ruajt')}
  if(f.type==='cmim'&&a>0)return send('ndryshoCmimin',{id:f.pid,vjetra:f.shuma,shuma:Math.round(a*100)/100},'Çmimi u ndryshua');
  if(!(a>0)){return fail({message:'Shkruaj shumën.'})}
  if(!f.llogaria){return fail({message:'Zgjidh llogarinë.'})}
  if(f.rep&&!$('cm').value.trim()){fail({message:'Shkruaj për çka është, p.sh. ChatGPT, që ta njohësh kur të përsëritet.'});$('cm').focus();return}
  a=Math.round(a*100)/100;if(f.nga&&a>f.nga.shuma+.004)return fail({message:'Shuma e kthyer nuk mund të jetë më e madhe se pagesa, '+eur(f.nga.shuma)+'.'});if(f.neg||$('ng')&&$('ng').checked||cif(f.c)<0)a=-a;
  if(f.type==='fix')return send('paguajFikse',{veprimi:'paguaj',vjetra:seen(),perpara:fwd(),kategoria:f.old.kategoria,muaji:f.old.muaji,shuma:a,llogaria:f.llogaria,data:$('dt').value},f.c.emri+': paguar');
  var g=f.purt?Math.round(a*100):f.jep&&canKus()&&f.jepA===Math.round(a*100)?f.jep-f.jepA:0,kt=bak($('cm').value).t.trim();
  if(f.tj&&$('tj').value.trim()&&canKus()&&!g&&cent('tj')!==Math.round(a*100))return fail({message:'Shuma gjithsej duhet të jetë më e madhe se fatura, '+eur(a)+'.'});
  function me(k,x){return (k+' [bakshish '+(x/100).toFixed(2).replace('.',',')+']').trim()}
  if(g>0){if(!f.purt)a=f.jep/100;kt=me(kt,g)}
  var t={kategoria:f.c.emri,shuma:a,llogaria:f.llogaria,data:$('dt').value,komenti:kt,nen:f.nen||''};
  if(f.old){t.vjetri=f.old;return send('ruaj',t,'U ndryshua')}
  var key=[t.kategoria,t.shuma,t.data,t.llogaria,t.nen].join('|');
  if(last.key===key&&Date.now()-last.at<180000&&f.dup!==key){f.dup=key;return fail({message:'Sapo e regjistrove një pagesë të njëjtë. Nëse është tjetër, prek përsëri butonin.'})}
  last={key:key,at:Date.now()};
  t.id=f.id;if(f.per){t.per=f.per;t.perpara=fwd()}if(f.rep&&a>0)t.perserit=f.rep;radhit(t,f.c.emri+(t.nen?', '+t.nen:'')+' '+eur(a)+' u regjistrua',{rep:!!t.perserit,id:t.id});
});
document.addEventListener('click',function(e){
  if(e.target===$('shade'))return shut();
  var b=e.target.closest('button');if(!b)return;var d=b.dataset,ne=$('sheet').contains(b);if(ne&&f&&f.busy)return;if(f&&ne&&b.id!=='rt'&&b.id!=='rf')f.btn=b;
  if(d.tab){if(D)ekLidh=false;tab=d.tab;mon=D.muajiTash;limit=40;draw();window.scrollTo(0,0)}
  else if(d.cat)openTx(d.cat);
  else if(d.tx)openTx(D.transaksionet.filter(function(t){return t.rreshti===+d.tx})[0].kategoria,D.transaksionet.filter(function(t){return t.rreshti===+d.tx})[0]);
  else if(d.kth){var o=f.old;shut();open({type:'tx',c:cat(o.kategoria),nga:o,shuma:o.shuma,llogaria:o.llogaria,data:D.sot,komenti:o.komenti,nen:o.nen,id:newId()})}
  else if(d.pr)hapPritjen(d.pr);
  else if(d.q)pritja(d.q,b);
  else if(d.fix)openFix(+d.fix);
  else if(d.per)openPer(d.per,d.m);
  else if(d.bud)openBud(d.bud);
  else if(d.sc){f.scope=+d.sc;scope()}
  else if(b.id==='so'){var v=num($('amt').value);if(!(v>=0))return fail({message:'Shkruaj shumën. Nëse nuk ka për të paguar, shkruaj 0.'});
    send('paguajFikse',{veprimi:'shuma',vjetra:seen(),perpara:fwd(),kategoria:f.old.kategoria,muaji:f.old.muaji,shuma:Math.round(v*100)/100},f.c.emri+': shuma u ruajt')}
  else if(d.rep){f.rep=+d.rep;reps();kus();$('cl').textContent=f.rep?'Për çka është? P.sh. ChatGPT':'Komenti (opsional)'}
  else if(d.act){if(f.busy)return;if(f.sure!==d.act){f.sure=d.act;b.textContent='Prek përsëri për ta konfirmuar';return}
    var k=(f.pid||f.per).split('|');d.act==='skip'?send('kalojePerseritjen',{id:k[0],muaji:k[1]},'U kalua për këtë herë'):send('ndalePerseritjen',k[0],'Përsëritja u ndal')}
  else if(d.mon){mon=shift(mon,+d.mon);draw()}
  else if(d.more){limit+=40;draw()}
  else if(d.close)shut();
  else if(d.key)key(d.key);
  else if(d.amt){$('amt').value=d.amt.replace('.',',');scope()}
  else if(d.acc){f.llogaria=d.acc;accs();kus()}
  else if(d.ks){f.jep=f.jep===+d.ks?0:+d.ks;f.jepA=cent('amt');kus()}
  else if(d.kb){f.bh=1;kus()}
  else if(d.kt)tjeter(+d.kt)
  else if(d.nen){f.nen=f.nen===d.nen?'':d.nen;nens()}
  else if(b.id==='dl'){if(f.sure!==true){f.sure=true;b.textContent='Prek përsëri për ta konfirmuar';return}
    f.type==='tx'?send('fshij',f.old,'U fshi'):send('paguajFikse',{veprimi:'hiq',vjetra:seen(),kategoria:f.old.kategoria,muaji:f.old.muaji},f.c.emri+': e papaguar')}
  else if(b.id==='rt'){f.rb.click()}
  else if(b.id==='tema')ndrroTemen();
  else if(b.id==='pal'){$('ngj').hidden=!$('ngj').hidden;if(!$('ngj').hidden)vNgj()}
  else if(b.dataset.ng)ndrroNgjyren(b.dataset.ng);
  else if(b.id==='rf'){f.busy=false;shut();rifresko(function(e){if(!e)toast('U rifreskua')})}
  else if(b.id==='rr'){ritmi=0;rifresko();nis()}
  else if(b.id==='hy')window.open(mer('linku')+'?ura=1','_blank','noopener');
  else if(b.id==='li'){var u=$('u').value.trim(),z=zbertheLidhjen(u);if(!z&&!LINKU.test(u)){$('ug').hidden=false;return}if(z)u=z.u;
    // Dokument tjetër: pagesat në pritje nuk guxojnë të shkojnë aty.
    if(mer('linku')&&mer('linku')!==u){if(radha().length){$('ug').textContent='Ky është dokument tjetër, dhe ende ke pagesa në pritje. Dërgoji ose hiqi ato para se ta ndryshosh.';$('ug').hidden=false;return}hiq('gjendja');S=D=null}
    if(z)celesKeq=false;else hiq('celesi');ekLidh=false;if(!ver('linku',u)||z&&!ver('celesi',z.k)){$('ug').textContent='Telefoni nuk lejon ruajtje. Hape në Chrome, jo në Incognito.';$('ug').hidden=false;return}hyrje=false;shkeput('');$('main').innerHTML=hap0;load()}
  else if(b.id==='nl')vendosLinkun();
  else if(b.id==='kk'){var kb=b,kv=$('u').value,kr=function(){kb.textContent='U kopjua'},kd=function(){$('u').focus();$('u').setSelectionRange(0,kv.length);try{if(document.execCommand('copy'))kr()}catch(x){}};if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(kv).then(kr,kd);else kd()}
  else if(b.id==='pn')navigator.clipboard.readText().then(function(v){if($('u'))$('u').value=v.trim()},function(){if($('u'))$('u').focus()});
  else if(b.id==='rl')load();
});
// Tastiera e telefonit hapet vetëm për komentin. Atëherë numrat tanë fshihen, që të ketë vend.
$('sheet').addEventListener('focusin',function(e){if(e.target.id==='amt'&&f&&f.tj){f.tj=0;$('tj').value='';kus()}$('sheet').classList.toggle('kb',e.target.id==='cm');if(e.target.id==='cm')setTimeout(function(){if($('cm'))$('cm').scrollIntoView({block:'nearest'})},350)});
document.addEventListener('input',function(e){if((e.target.id==='amt'||e.target.id==='tj')&&f)scope()});
document.addEventListener('change',function(e){if(e.target.id==='ng'&&f&&!f.busy)$('sv').textContent=lbl()});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&f)shut()});
// Nëse gishti është mbi ekran, ndryshimi pret derisa të lëshohet, që prekja të mos humbet.
function lesho(){if(shtyre){var g=shtyre;shtyre=null;g()}}
function qete(fn){if(!gisht)return fn();shtyre=fn;setTimeout(lesho,2000)}
['pointerdown','pointerup','pointercancel'].forEach(function(n){document.addEventListener(n,function(){gisht=n==='pointerdown';
  if(!gisht)setTimeout(function(){if(!gisht)lesho()},60)},true)});
function sot(){var d=new Date(Date.now());return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function mbaj(d){ver('gjendja',{v:'4.0',d:d})}
// Gjendja e fundit. Në muaj të ri përdoret vetëm kur s'ka lidhje (kudo), dhe data merret nga telefoni.
function kujto(kudo){var g=mer('gjendja'),t=sot();if(!g||g.v!=='4.0'||!g.d)return null;if(t<g.d.fillimi)t=g.d.fillimi;if(t<g.d.sot)return kudo?g.d:null;
  if(t.slice(0,7)!==g.d.muajiTash){if(!kudo)return null;g.d.muajiTash=t.slice(0,7);g.d.muajVjeter=true}g.d.sot=t;return g.d}
function mbaro(e){var l=pas;pas=[];l.forEach(function(x){x(e)})}
// Lexon krejt gjendjen në sfond. Një përgjigje më e vjetër se ruajtja e fundit nuk përdoret.
function rifresko(cb){var n=++nr,nisja=Date.now();if(cb)pas.push(cb);pret=true;if(D)draw();
  call('merrTeDhenat',undefined,function(d){qete(function(){if(n!==nr)return;pret=vjeter=false;if(!mon||D&&D.muajiTash!==d.muajiTash)mon=d.muajiTash;S=d;mbaj(d);var al=pajto(nisja);rivizato();mbaro();if(al)sync('ruaj',{per:1});nis()})},
    function(e){qete(function(){if(n!==nr)return;pret=false;vjeter=true;if(!D){S=kujto(true);if(S){D=mbi(S);mon=D.muajiTash}}if(D)draw();else{html='';$('main').innerHTML='<p class="err" role="alert" style="margin-top:20px">'+esc(!e.message||/NetworkError|HTTP 0|connection/i.test(e.message)?hyrje?'Lidhja me Google nuk u hap. Prek "Hyr në Google", pastaj kthehu këtu.':'Nuk u hap. Kontrollo internetin dhe provo përsëri.':e.message)+'</p>'+(hyrje?'<button class="save" id="hy" style="margin-bottom:8px">Hyr në Google</button>':'')+'<button class="'+(hyrje?'sec':'save')+'" id="rl">Provo përsëri</button><button class="sec" id="nl">Ndrysho linkun</button>'}mbaro(e||{})})})}
var hap0=$('main').innerHTML;
function vendosLinkun(){html='';ekLidh=true;$('main').innerHTML='<h2>Lidhe me dokumentin</h2><p class="sub">Ngjite kodin e lidhjes, ose linkun që mbaron me /exec. Ruhet vetëm në këtë telefon.</p><input id="u" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Kodi ose linku" placeholder="https://script.google.com/…"><p class="err" id="ug" role="alert" hidden>Kodi ose linku nuk është i plotë. Kopjoje përsëri, prej fillimit deri në fund.</p>'+(navigator.clipboard&&navigator.clipboard.readText?'<button class="sec" id="pn" style="margin:0 0 8px">Ngjit</button>':'')+'<button class="save" id="li">Lidhe</button>'}
// Hapet nga kodi QR. Në iPhone, aplikacioni në ekran nuk e sheh memorien e Safari, prandaj kodi kopjohet.
function vendosKodin(z){html='';ekLidh=true;var ip=/iPhone|iPad|iPod/.test(navigator.userAgent);$('main').innerHTML='<h2>Lidhe këtë telefon</h2><p class="sub">'+(ip?'1. Prek "Kopjo kodin".<br>2. Prek ikonën Share, pastaj "Add to Home Screen".<br>3. Hape Financat nga ekrani, prek "Ngjit" dhe "Lidhe".':'Prek "Lidhe". Nëse e ke aplikacionin në ekran, kopjo kodin dhe ngjite aty.')+'</p><p class="sub">Ky kod i hap financat e tua. Mos ia dërgo askujt.</p><input id="u" type="text" readonly aria-label="Kodi i lidhjes"><p class="err" id="ug" role="alert" hidden></p><button class="'+(ip?'save':'sec')+'" id="kk" style="margin-bottom:8px">Kopjo kodin</button>'+(ip?'':'<button class="save" id="li">Lidhe</button>');$('u').value=z.u+'~'+z.k}
function load(){paleta();if(PROV){ver('linku','prove');ver('celesi','prove');if(!window.PROVA){var sk=document.createElement('script');sk.src='prove.js';sk.onload=load;document.body.appendChild(sk);return}}var z=PROV?null:location.hash.indexOf('#l=')===0?zbertheLidhjen(location.hash):null;if(location.hash)try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}if(z)return vendosKodin(z);if(!mer('linku'))return vendosLinkun();if(!S){S=kujto();if(S){D=mbi(S);mon=D.muajiTash}}
  // Pagesat që presin dërgohen para leximit. Leximi i ri vjen vetë pas tyre.
  radha().forEach(function(e){if(e.fsh)neseEnde(e.id,function(x){delete x.fsh})});nis();rifresko()}
$('sheet').addEventListener('mousedown',function(e){if(e.target.closest('button'))e.preventDefault()});
$('sheet').addEventListener('click',function(e){if(f&&f.busy&&e.target.closest('.chip'))e.preventDefault()});
window.addEventListener('resize',function(){setTimeout(fresh,100)});
if(window.visualViewport){var vv=window.visualViewport,tast=function(){var g=Math.round(innerHeight-vv.height-vv.offsetTop);g=vv.scale<1.05&&g>60?g:0;$('shade').style.bottom=g+'px';$('sheet').style.maxHeight=g?(vv.height-8)+'px':''};vv.addEventListener('resize',tast);vv.addEventListener('scroll',tast)}
document.addEventListener('visibilitychange',function(){if(document.hidden){ikur=Date.now();return}
  // Pas një pauze lidhja e vjetër mund të jetë e ngrirë, prandaj hapet nga fillimi.
  if(ikur&&Date.now()-ikur>120000&&lidh.w&&!Object.keys(lidh.pret).length)shkeput('');ikur=0;ritmi=0;nis();if(D&&!f&&!pret&&!ndez)rifresko()});
addEventListener('online',function(){ritmi=0;if(lidh.k&&!lidh.w){lidh.p=0;nisLidhjen()}nis();if(D)draw();if(D&&!pret&&!ndez)rifresko()});
addEventListener('offline',function(){if(D)draw()});
function ngjyra(){var m=document.querySelector('meta[name=theme-color]');if(m)m.content=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()}
if(!PROV&&navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){});
if(!PROV&&'serviceWorker'in navigator){var kish=!!navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js').catch(function(){});
  // Versioni i ri hapet vetëm kur nuk po bëhet asgjë.
  navigator.serviceWorker.addEventListener('controllerchange',function(){if(kish)(function prov(){if(f||ndez||!$('toast').hidden)setTimeout(prov,3000);else location.reload()})();kish=true})}
ngjyra();temaIc();load();
})();
