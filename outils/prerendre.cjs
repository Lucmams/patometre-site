// Écrit dans le HTML des calculateurs ce que le JavaScript affiche (questions, tableau, étapes, exemple de recette),
// dans la langue de la page, pour les robots qui n'exécutent pas le JavaScript.
// À relancer après toute modification des données D, de i18n/*.json ou des textes : node outils/prerendre.cjs
// Relançable sans risque : une deuxième exécution ne change rien.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const R=path.resolve(__dirname,'..');
const LANGS=['en','it','de','es','pt'];
const lire=f=>fs.readFileSync(path.join(R,f),'utf8');
const gabarit=f=>{const s=lire(f);return s.includes('const SRC=/*SRC*/')&&s.includes('id="calcGrid"')};
const pages=['',...LANGS.map(l=>l+'/')].flatMap(d=>fs.readdirSync(path.join(R,d)).filter(f=>f.endsWith('.html')).map(f=>d+f)).filter(gabarit);
// 'fam' (cartes des recettes de la famille) n'existe que dans les pages françaises.
// Blocs remplis par le JavaScript. Le planning (dates du jour) est volontairement exclu.
const BLOCS=['nav','cards','steps','faq','refh','ref','styles','styleCur','qty','ing','flhint','rows','extraTitle','extra','tip','status','note','totlabel','tot','totsub','langC'];
const CACHES=['flourBox','ferm','planBox','extraBox'];
const VIDES=new Set(['area','base','br','col','embed','hr','img','input','link','meta','source','track','wbr']);
const dec=s=>s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi,(m,e)=>{if(e[0]==='#')return String.fromCodePoint(e[1]==='x'||e[1]==='X'?parseInt(e.slice(2),16):+e.slice(1));const v={amp:'&',lt:'<',gt:'>',quot:'"',nbsp:'\u00a0'}[e];if(v==null)throw Error('entité inconnue '+m);return v});
const enc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const encA=s=>enc(s).replace(/"/g,'&quot;');

async function rendu(nav,base,f,lang){
 const ctx=await nav.newContext({locale:{fr:'fr-FR',en:'en-GB',it:'it-IT',de:'de-DE',es:'es-ES',pt:'pt-PT'}[lang],timezoneId:'Europe/Zurich',viewport:{width:1280,height:900}});
 await ctx.route(u=>!u.href.startsWith(base),r=>r.abort());
 const p=await ctx.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));
 await p.goto(base+'/'+f.replace(/(index)?\.html$/,''),{waitUntil:'load'});
 await p.waitForFunction(l=>document.documentElement.lang===l&&document.getElementById('langC').textContent===l.toUpperCase()&&document.getElementById('lang').value===l,lang);
 await p.waitForTimeout(150);
 const o=await p.evaluate(({BLOCS,CACHES})=>{
  document.querySelectorAll('#qty input,#ing input').forEach(e=>e.setAttribute('value',e.value));
  const g=id=>document.getElementById(id),b={};for(const id of [...BLOCS,'fam'])if(g(id))b[id]=g(id).innerHTML;
  return {b,h:Object.fromEntries(CACHES.map(id=>[id,g(id).hidden])),skip:[...(document.documentElement.innerHTML.match(/const SKIPT=new Set\(\[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g))].map(m=>m[1]),
   pop:Object.fromEntries([...document.querySelectorAll('#pop a[data-r]')].map(a=>[a.dataset.r,a.getAttribute('href')])),menu:document.querySelector('#bmenu a:not(.hm)').getAttribute('href'),h1:g('h1').textContent,lead:g('lead').textContent}},{BLOCS,CACHES});
 await ctx.close();if(err.length)throw Error(f+' : '+err.join(' | '));return o}

function ecrire(f,lang,o,recettes){
 const s=lire(f),i=s.indexOf('<body>'),j=s.indexOf('\n<script>\n{',i);if(i<0||j<0)throw Error('gabarit inattendu '+f);
 const dict=lang==='fr'?{}:JSON.parse(lire(`i18n/${lang}.json`)).s;
 const old=JSON.parse(s.match(/const SRC=\/\*SRC\*\/(.*?)\/\*FINSRC\*\//)[1]);
 const SRC={},vus=new Map(),manque=new Set(),skip=new Set(recettes?[...o.skip.filter(x=>x!=='totlabel'),'recCats']:o.skip);
 // Traduit un texte et mémorise son texte français. Si deux textes français ont la même traduction
 // (majuscule en allemand), SRC garde la liste dans l'ordre de la page.
 const tr=x=>{let fr=Object.hasOwn(old,x)?old[x]:x;if(Array.isArray(fr))fr=fr.length>1?fr.shift():fr[0];if(lang==='fr')return fr;const v=dict[fr];
  if(v==null){if(/[a-zà-ÿ]{2}/i.test(fr)&&!fr.includes('@'))manque.add(fr);return fr}
  vus.has(v)?vus.get(v).push(fr):vus.set(v,[fr]);return v};
 const blocs=recettes?['nav','cards','langC']:'fam' in o.b?[...BLOCS,'fam']:BLOCS,rempli=new Set();
 let out='',pile=[],saute=0,jette=0,menu=false;
 for(const [tok] of s.slice(i,j).matchAll(/<!--[\s\S]*?-->|<[^>]+>|[^<]+/g)){
  if(tok[0]!=='<'){if(jette)continue;
   const m=tok.match(/^(\s*)([\s\S]*?)(\s*)$/);
   if(!saute&&m[2]&&/[A-Za-zÀ-ÿ]/.test(m[2])){const d=dec(m[2]),v=tr(d);out+=v===d?tok:m[1]+enc(v)+m[3]}else out+=tok;continue}
  if(tok.startsWith('<!--')){if(!jette)out+=tok;continue}
  const nom=tok.match(/^<\/?([\w-]+)/)[1].toLowerCase();
  if(tok[1]==='/'){const e=pile.pop();if(e.nom!==nom)throw Error(`${f} : balise ${e.nom} fermée par ${nom}`);if(e.jette)jette--;if(e.saute)saute--;if(!jette)out+=tok;continue}
  const id=(tok.match(/\sid="([^"]+)"/)||[])[1],vide=VIDES.has(nom)||tok.endsWith('/>');
  let b=tok;
  if(!jette){
   if(!saute&&!skip.has(id)&&nom!=='script'&&nom!=='style')b=b.replace(/\s(aria-label|title)="([^"]*)"/g,(m,a,v)=>{const d=dec(v),x=tr(d);return x===d?m:` ${a}="${encA(x)}"`});
   if(id==='styles')b=b.replace(/aria-label="([^"]*)"/,()=>`aria-label="${encA(lang==='fr'?'Style':dict.Style)}"`);
   if(!recettes&&CACHES.includes(id)){b=b.replace(/ hidden(?=[ >])/,'');if(o.h[id])b=b.replace(/>$/,' hidden>')}
   const dr=(b.match(/\sdata-r="([^"]+)"/)||[])[1];if(dr&&o.pop[dr])b=b.replace(/href="[^"]*"/,`href="${o.pop[dr]}"`);
   if(menu&&nom==='a'&&!tok.includes('class="hm"')){b=b.replace(/href="[^"]*"/,`href="${o.menu}"`);menu=false}
   if(id==='bmenu')menu=true;
   out+=b}
  if(vide)continue;
  const e={nom,saute:skip.has(id)||nom==='script'||nom==='style'||nom==='svg',jette:false};
  if(!jette&&blocs.includes(id)){out+=id==='cards'?'<!--cards-->'+o.b[id].replace(/<!--\/?cards-->/g,'')+'<!--/cards-->':o.b[id];rempli.add(id);e.jette=true}
  if(e.saute)saute++;if(e.jette)jette++;pile.push(e)}
 if(pile.length!==1||pile[0].nom!=='body')throw Error(f+' : balises non fermées');
 for(const id of blocs)if(!rempli.has(id))throw Error(`${f} : bloc #${id} introuvable`);
 for(const [v,l] of vus)if(l.some(x=>x!==v))SRC[v]=l.every(x=>x===l[0])?l[0]:l;
 const n=(s.slice(0,i)+out+s.slice(j)).replace(/const SRC=\/\*SRC\*\/.*?\/\*FINSRC\*\//,()=>`const SRC=/*SRC*/${JSON.stringify(SRC).replace(/</g,'\\u003c')}/*FINSRC*/`);
 if(manque.size)console.warn(`  ${f} : sans traduction : ${[...manque].join(' | ')}`);
 if(n!==s)fs.writeFileSync(path.join(R,f),n);return n!==s}

(async()=>{const srv=await require('./serveur.cjs')(R),nav=await chromium.launch();let c=0,k=0;
 const file=[...pages],trav=async()=>{for(let f;f=file.shift();){const lang=f.includes('/')?f.slice(0,2):'fr',o=await rendu(nav,srv.url,f,lang);if(ecrire(f,lang,o,f.endsWith('recettes.html')))c++;k++}};
 try{await Promise.all(Array.from({length:4},trav));console.log(`${k} pages rendues, ${c} modifiées`)}finally{await nav.close();srv.stop()}
})().catch(e=>{console.error(e);process.exit(1)});
