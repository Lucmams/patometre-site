// Crée les pages à propos, contact, confidentialité, mentions légales et conditions en anglais, italien, allemand, espagnol et portugais
// (en/contact.html, etc.) à partir des pages françaises et de i18n/*.json, lisibles sans JavaScript.
// À relancer après toute modification de ces pages françaises ou de leurs textes dans i18n : node outils/pages-legales.cjs
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const R=path.resolve(__dirname,'..');
const LANGS={en:'en_GB',it:'it_IT',de:'de_DE',es:'es_ES',pt:'pt_PT'};
const PAGES=['a-propos','contact','confidentialite','mentions-legales','conditions'];
const DESC={
 'a-propos':{
  en:'Who is behind Pâtomètre: an architect with a passion for dough, between Geneva and Salento, sharing personal recipes and dough calculators.',
  it:'Chi c’è dietro Pâtomètre: un architetto appassionato di impasti, tra Ginevra e il Salento, che condivide le sue ricette e i suoi calcolatori.',
  de:'Wer hinter Pâtomètre steckt: ein Architekt mit Leidenschaft für Teig, zwischen Genf und dem Salento, der seine Rezepte und Teigrechner teilt.',
  es:'Quién está detrás de Pâtomètre: un arquitecto apasionado por las masas, entre Ginebra y el Salento, que comparte sus recetas y calculadoras.',
  pt:'Quem está por trás do Pâtomètre: um arquiteto apaixonado por massas, entre Genebra e o Salento, que partilha as suas receitas e calculadoras.'},
 contact:{
  en:'A question, a recipe idea or a problem with a Pâtomètre calculator? Write to us with the contact form.',
  it:'Una domanda, un’idea di ricetta o un problema con un calcolatore Pâtomètre? Scriveteci con il modulo di contatto.',
  de:'Eine Frage, eine Rezeptidee oder ein Problem mit einem Rechner von Pâtomètre? Schreiben Sie uns über das Kontaktformular.',
  es:'¿Una pregunta, una idea de receta o un problema con una calculadora de Pâtomètre? Escríbenos con el formulario de contacto.',
  pt:'Uma pergunta, uma ideia de receita ou um problema com uma calculadora Pâtomètre? Escreva-nos pelo formulário de contacto.'},
 confidentialite:{
  en:'Pâtomètre privacy policy: the data we process, cookies, Google AdSense advertising and your rights.',
  it:'Informativa sulla privacy di Pâtomètre: dati trattati, cookie, pubblicità Google AdSense e i vostri diritti.',
  de:'Datenschutzerklärung von Pâtomètre: bearbeitete Daten, Cookies, Werbung über Google AdSense und Ihre Rechte.',
  es:'Política de privacidad de Pâtomètre: datos tratados, cookies, publicidad de Google AdSense y tus derechos.',
  pt:'Política de privacidade do Pâtomètre: dados tratados, cookies, publicidade Google AdSense e os seus direitos.'},
 'mentions-legales':{
  en:'Legal notice for the Pâtomètre website: publisher, hosting and intellectual property.',
  it:'Note legali del sito Pâtomètre: editore, hosting e proprietà intellettuale.',
  de:'Impressum der Website Pâtomètre: Herausgeber, Hosting und geistiges Eigentum.',
  es:'Aviso legal del sitio Pâtomètre: editor, alojamiento y propiedad intelectual.',
  pt:'Informação legal do site Pâtomètre: editor, alojamento e propriedade intelectual.'},
 conditions:{
  en:'Terms of use for the Pâtomètre website and its dough calculators.',
  it:'Condizioni d’uso del sito Pâtomètre e dei suoi calcolatori di impasti.',
  de:'Nutzungsbedingungen der Website Pâtomètre und ihrer Teigrechner.',
  es:'Condiciones de uso del sitio Pâtomètre y de sus calculadoras de masas.',
  pt:'Condições de utilização do site Pâtomètre e das suas calculadoras de massas.'}};
const LIENS=/(href=")\/(a-propos|mentions-legales|confidentialite|conditions|contact|recettes)(?=")/g;
const attr=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
function un(s,re,v){if(!re.test(s))throw Error('introuvable : '+re);return s.replace(re,v)}
async function creer(nav,srv,page){
 const url=l=>'https://patometre.com'+(l==='fr'?'':'/'+l)+'/'+page;
 const hreflang=['fr',...Object.keys(LANGS),'x-default'].map(l=>`<link rel="alternate" hreflang="${l}" href="${url(l==='x-default'?'fr':l)}">`).join('');
 const src=path.join(R,page+'.html');let fr=fs.readFileSync(src,'utf8');
 if(!fr.includes('hreflang="en"')){fr=un(fr,/<link rel="canonical"[^>]*>/,m=>m+'\n'+hreflang);fs.writeFileSync(src,fr)}
 await Promise.all(Object.entries(LANGS).map(async([l,locale])=>{
  // Textes tels que le JavaScript les affiche dans cette langue
  const p=await nav.newPage();await p.route(u=>!u.href.startsWith(srv.url),r=>r.abort());
  await p.addInitScript(l=>localStorage.setItem('patometre:lang',JSON.stringify(l)),l);
  await p.goto(srv.url+'/'+page);await p.waitForFunction(l=>document.documentElement.lang===l,l);
  const v=await p.evaluate(()=>{const h=q=>document.querySelector(q).innerHTML;return {nav:h('#nav'),bmenu:h('#bmenu'),h1:h('#h1'),lead:h('#lead'),main:h('main'),pied:h('footer'),titre:document.title}});
  await p.close();
  const lie=h=>h.replace(LIENS,(m,a,b)=>a+'/'+l+'/'+b);
  let s=fr;const titre=attr(v.titre),desc=attr(DESC[page][l]);
  s=un(s,/<html lang="fr">/,`<html lang="${l}">`);
  s=un(s,/<title>[^<]*<\/title>/,()=>`<title>${titre}</title>`);
  s=un(s,/(<link rel="canonical" href=")[^"]*/,(m,a)=>a+url(l));
  s=un(s,/(og:locale" content=")[^"]*/,(m,a)=>a+locale);
  s=un(s,/(og:title" content=")[^"]*/,(m,a)=>a+titre);
  s=un(s,/(og:description" content=")[^"]*/,(m,a)=>a+desc);
  s=un(s,/(og:url" content=")[^"]*/,(m,a)=>a+url(l));
  s=un(s,/(<meta name="description" content=")[^"]*/,(m,a)=>a+desc);
  s=un(s,/(<ul id="nav">)[\s\S]*?(<\/ul>)/,(m,a,b)=>a+v.nav+b);
  s=un(s,/(<div class="bmenu" id="bmenu" hidden>)[\s\S]*?(<\/div>)/,(m,a,b)=>a+lie(v.bmenu).replace(/(<a class="hm" href=")[^"]*/,(x,c)=>c+'/'+l+'/').replace(/(<a href=")[^"]*/,(x,c)=>c+'/'+l+'/recettes')+b);
  s=un(s,/(<h1 id="h1">)[^<]*/,(m,a)=>a+v.h1);
  s=un(s,/(<p id="lead">)[\s\S]*?(<\/p>)/,(m,a,b)=>a+v.lead+b);
  s=un(s,/(<main>)[\s\S]*?(<\/main>)/,(m,a,b)=>a+lie(v.main)+b);
  s=un(s,/(<footer class="band">)[\s\S]*?(<\/footer>)/,(m,a,b)=>a+lie(v.pied)+b);
  // La langue vient de l'adresse ; changer de langue mène à la page de cette langue
  s=un(s,/\$\('lang'\)\.addEventListener\('change',e=>setLang\(e\.target\.value\)\);/,()=>`$('lang').addEventListener('change',e=>{const v=e.target.value;sv('patometre:lang',v);location.href=(v==='fr'?'':'/'+v)+'/${page}'});`);
  s=un(s,/setLang\(ld\('patometre:lang'\)\|\|'fr',true\);/,()=>`setLang('${l}',true);`);
  if(page!=='contact')s=un(s,/b:fillSite\(L1\.b\)/,()=>`b:fillSite(L1.b).replace(/(href=")\\/(?=(a-propos|mentions-legales|confidentialite|conditions|contact)")/g,'$1/${l}/')`);
  s=un(s,/\$\('bmenu'\)\.querySelector\('a:not\(\.hm\)'\)\.href=[^;]*;/,()=>`$('bmenu').querySelector('a:not(.hm)').href='/${l}/recettes';`);
  fs.writeFileSync(path.join(R,l,page+'.html'),s);
 }));
}
(async()=>{
 const srv=await require('./serveur.cjs')(R),nav=await chromium.launch();
 try{await Promise.all(PAGES.map(p=>creer(nav,srv,p)))}finally{await nav.close();srv.stop()}
})().catch(e=>{console.error(e);process.exit(1)});
