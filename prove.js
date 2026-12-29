// Prova me shifra të shpikura: hapet vetëm me ?prove. Nuk lidhet me asnjë dokument dhe nuk ruan asgjë.
window.PROVA=(function(){
var d=new Date(),p=function(n){return ('0'+n).slice(-2)},M=function(n){var x=new Date(d.getFullYear(),d.getMonth()+n,1);return x.getFullYear()+'-'+p(x.getMonth()+1)},m=M(0),sot=m+'-'+p(d.getDate()),nr=100;
function dt(k){return m+'-'+p(Math.max(1,d.getDate()-k))}
function sh(e,nen){return {emri:e,lloji:'Shpenzim',grupi:'Jo fikse',ne:'',nen:nen||[],butoni:''}}
function fk(e){return {emri:e,lloji:'Shpenzim',grupi:'Fikse',ne:'',nen:[],butoni:''}}
function tj(e,l,ne,b){return {emri:e,lloji:l,grupi:'',ne:ne||'',nen:[],butoni:b||''}}
var K=[fk('Telefoni'),fk('Palestra'),fk('Kursi'),sh('Banesa (qytet)',['Ushqim','Higjienë/Pastrim','Pajisje']),sh('Personale',['Rroba','Mbathje','Kozmetikë','Flokët']),sh('Qika',['Pampersa','Ushqim','Rroba','Lodra']),sh('Kafe/Argetim',['Kafe','Dalje','Kinema']),sh('Shëndeti',['Mjeku','Barnat']),sh('Dhurata',['Familja','Ditëlindje']),sh('Pushime'),sh('Te tjera',['Abonime']),
  tj('Rroga','Të hyra'),tj('Te hyra tjera','Të hyra'),tj('Terheqje cash (ATM)','Transfer','Cash','Konfirmo tërheqjen'),tj('Ne kursime','Transfer','Kursime')];
var A=[['Banka','Para në dispozicion',420],['Cash','Para në dispozicion',85],['Kursime','Kursime',600]],T=[],F=[],B=[{kategoria:'Personale',muaji:m,shuma:150},{kategoria:'Kafe/Argetim',muaji:m,shuma:60}];
function t(k,s,l,z,kom,nen){T.push({rreshti:++nr,id:'P'+nr,kategoria:k,shuma:s,data:dt(z),llogaria:l,komenti:kom||'',nen:nen||'',per:'',foto:''})}
t('Rroga',900,'Banka',9);t('Banesa (qytet)',42.35,'Banka',7,'Marketi','Ushqim');t('Personale',68,'Banka',6,'Këpucë','Mbathje');t('Kafe/Argetim',5,'Cash',5,'[bakshish 0,60]','Kafe');t('Qika',18.9,'Cash',4,'','Pampersa');t('Personale',24.5,'Banka',3,'','Kozmetikë');t('Dhurata',30,'Banka',2,'Ditëlindja e motrës','Ditëlindje');t('Banesa (qytet)',17.8,'Cash',1,'','Higjienë/Pastrim');t('Kafe/Argetim',12,'Banka',0,'Me shoqet [bakshish 1,50]','Dalje');
[['Telefoni',15,1,3],['Palestra',30,0,28],['Kursi',45,0,28]].forEach(function(x,i){F.push({rreshti:20+i,muaji:m,kategoria:x[0],shuma:x[1],paguar:!!x[2],data:x[2]?dt(8):'',llogaria:'Banka',foto:'',afati:m+'-'+p(x[3])})});
function r2(x){return Math.round(x*100)/100}
function D(){var b={},c={};A.forEach(function(a){b[a[0]]=a[2]});K.forEach(function(k){c[k.emri]=k});
  T.forEach(function(x){var k=c[x.kategoria]||{};b[x.llogaria]+=k.lloji==='Të hyra'?x.shuma:-x.shuma;if(k.lloji==='Transfer')b[k.ne]+=x.shuma});
  F.forEach(function(x){if(x.paguar)b[x.llogaria]-=x.shuma});var para=r2(b.Banka+b.Cash),fi=r2(F.reduce(function(s,x){return s+(x.paguar?0:x.shuma)},0));
  return JSON.parse(JSON.stringify({sot:sot,fillimi:M(-1)+'-01',muajiTash:m,muajiPare:M(-1),parazgjedhur:'Banka',pragu:.8,pavlefshme:0,deshtuara:0,kategorite:K,llogarite:A.map(function(a){return {emri:a[0],lloji:a[1],bilanci:r2(b[a[0]])}}),
    gjendja:{para:para,fikse:fi,borxhi:0,lire:r2(para-fi)},transaksionet:T,fikset:F,perseritjet:[],buxhetet:B}))}
var V={ruaj:function(x){var o={rreshti:++nr,id:x.id||x.vjetri&&x.vjetri.id,kategoria:x.kategoria,shuma:x.shuma,data:x.data,llogaria:x.llogaria,komenti:x.komenti||'',nen:x.nen||'',per:'',foto:''};var i=T.map(function(y){return y.id}).indexOf(x.vjetri?x.vjetri.id:x.id);if(i<0)T.push(o);else{o.id=T[i].id;o.rreshti=T[i].rreshti;T[i]=o}},
  fshij:function(x){T=T.filter(function(y){return y.id!==x.id})},
  paguajFikse:function(x){F.forEach(function(y){if(y.kategoria!==x.kategoria||y.muaji!==x.muaji)return;if(x.shuma!==undefined)y.shuma=x.shuma;if(x.veprimi==='paguaj'){y.paguar=true;y.data=x.data;y.llogaria=x.llogaria}if(x.veprimi==='hiq'){y.paguar=false;y.data=''}})},
  caktoBuxhetin:function(x){B=B.filter(function(y){return y.kategoria!==x.kategoria});B.push({kategoria:x.kategoria,muaji:x.muaji,shuma:x.shuma})}};
return function(fn,arg){if(fn==='merrTeDhenat')return D();if(fn==='ruajShpejt'&&V[arg.fn])V[arg.fn](JSON.parse(JSON.stringify(arg.arg)));return true}
})();
