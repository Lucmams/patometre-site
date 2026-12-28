// Crée les pages « à propos » en anglais, italien, allemand, espagnol et portugais (en/a-propos.html, etc.)
// à partir de a-propos.html et de i18n/*.json, lisibles sans JavaScript.
// À relancer après toute modification de a-propos.html ou des textes « a-propos » : node outils/pages-a-propos.cjs
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const R=path.resolve(__dirname,'..');
const LANGS={en:'en_GB',it:'it_IT',de:'de_DE',es:'es_ES',pt:'pt_PT'};
const DESC={
 en:'Who is behind Pâtomètre: an architect with a passion for dough, between Geneva and Salento, sharing personal recipes and dough calculators.',
 it:'Chi c’è dietro Pâtomètre: un architetto appassionato di impasti, tra Ginevra e il Salento, che condivide le sue ricette e i suoi calcolatori.',
 de:'Wer hinter Pâtomètre steckt: ein Architekt mit Leidenschaft für Teig, zwischen Genf und dem Salento, der seine Rezepte und Teigrechner teilt.',
 es:'Quién está detrás de Pâtomètre: un arquitecto apasionado por las masas, entre Ginebra y el Salento, que comparte sus recetas y calculadoras.',
 pt:'Quem está por trás do Pâtomètre: um arquiteto apaixonado por massas, entre Genebra e o Salento, que partilha as suas receitas e calculadoras.'};
const url=l=>'https://patometre.com'+(l==='fr'?'':'/'+l)+'/a-propos';
const hreflang=['fr',...Object.keys(LANGS),'x-default'].map(l=>`<link rel="alternate" hreflang="${l}" href="${url(l==='x-default'?'fr':l)}">`).join('');
const attr=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
function un(s,re,v){if(!re.test(s))throw Error('introuvable : '+re);return s.replace(re,v)}
(async()=>{
 let fr=fs.readFileSync(path.join(R,'a-propos.html'),'utf8');
 if(!fr.includes('hreflang="en"')){fr=un(fr,/<link rel="canonical"[^>]*>/,m=>m+'\n'+hreflang);fs.writeFileSync(path.join(R,'a-propos.html'),fr)}
 const srv=await require('./serveur.cjs')(R),nav=await chromium.launch();
 try{for(const [l,locale] of Object.entries(LANGS)){
  const L=JSON.parse(fs.readFileSync(path.join(R,`i18n/${l}.json`),'utf8')).legal['a-propos'];
  if(/\{(domaine|nom|adresse|mail|version)\}/.test(L.b))throw Error(l+' : variable à remplir dans le texte');
  // Menu des calculateurs tel que le JavaScript l'affiche dans cette langue
  const p=await nav.newPage();await p.route(u=>!u.href.startsWith(srv.url),r=>r.abort());
  await p.addInitScript(l=>localStorage.setItem('patometre:lang',JSON.stringify(l)),l);
  await p.goto(srv.url+'/a-propos');await p.waitForFunction(l=>document.documentElement.lang===l,l);
  const menu=await p.locator('#nav').innerHTML();await p.close();
  const titre=attr(L.t+' · Pâtomètre');
  let s=fr;
  s=un(s,/<html lang="fr">/,`<html lang="${l}">`);
  s=un(s,/<title>[^<]*<\/title>/,()=>`<title>${titre}</title>`);
  s=un(s,/(<link rel="canonical" href=")[^"]*/,(m,a)=>a+url(l));
  s=un(s,/(og:locale" content=")[^"]*/,(m,a)=>a+locale);
  s=un(s,/(og:title" content=")[^"]*/,(m,a)=>a+titre);
  s=un(s,/(og:description" content=")[^"]*/,(m,a)=>a+attr(DESC[l]));
  s=un(s,/(og:url" content=")[^"]*/,(m,a)=>a+url(l));
  s=un(s,/(<meta name="description" content=")[^"]*/,(m,a)=>a+attr(DESC[l]));
  s=un(s,/(<ul id="nav">)[\s\S]*?(<\/ul>)/,(m,a,b)=>a+menu+b);
  s=un(s,/(<h1 id="h1">)[^<]*/,(m,a)=>a+L.t);
  s=un(s,/(<p id="lead">)[\s\S]*?(<\/p>)/,(m,a,b)=>a+L.l+b);
  s=un(s,/(<article class="panel" id="legal"[^>]*>)[\s\S]*?(<\/article>)/,(m,a,b)=>a+'\n'+L.b+b);
  // La langue vient de l'adresse ; changer de langue mène à la page de cette langue
  s=un(s,/\$\('lang'\)\.addEventListener\('change',e=>setLang\(e\.target\.value\)\);/,()=>`$('lang').addEventListener('change',e=>{const v=e.target.value;sv('patometre:lang',v);location.href=(v==='fr'?'':'/'+v)+'/a-propos'});`);
  s=un(s,/setLang\(ld\('patometre:lang'\)\|\|'fr',true\);/,()=>`setLang('${l}',true);`);
  fs.writeFileSync(path.join(R,l,'a-propos.html'),s);
 }}finally{await nav.close();srv.stop()}
})().catch(e=>{console.error(e);process.exit(1)});
