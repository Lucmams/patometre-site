/* Fabrique la page « conversion de levure » en en, it, de, es et pt à partir de conversion-levure.html (style, calculateur)
   et de la recette de pain blanc de chaque langue (menu, pied de page).
     node outils/conversion-levure.cjs
   Met aussi à jour les hreflang et le choix de langue de la page française, le sitemap, et les liens depuis les recettes et la liste des recettes.
   Peut être relancé : rien n'est ajouté deux fois. Le poids du cube change selon la langue (42 g ou 25 g) ; celui du sachet se saisit. */
'use strict';
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
const lis = (f) => fs.readFileSync(path.join(R, f), 'utf8'), ecris = (f, s) => fs.writeFileSync(path.join(R, f), s);
const DATE = '2027-01-02', SITE = 'https://patometre.com/';
const T = {
  en: { url: 'en/yeast-conversion', pain: 'en/easy-white-bread-recipe', loc: 'en-GB', cube: 42,
    title: 'Fresh yeast to dry yeast conversion: calculator · Pâtomètre', h1: 'Fresh yeast to dry yeast: conversion calculator and chart',
    desc: 'Convert fresh yeast to instant or active dry yeast, in grams, packets or cubes: calculator, conversion chart and how to use each type.',
    crumb: 'Yeast conversion', lead: 'Your recipe calls for fresh yeast and you have a packet of dry, or the other way round? Enter the amount and the calculator gives the equivalent in the other forms.',
    by: 'By', date: 'Published 2 January 2027', h: 'Convert an amount of yeast', lq: 'Amount in the recipe (g)', lt: 'Type of yeast in the recipe', ls: 'Weight of your packet (g)',
    f: 'Fresh yeast', i: 'Instant dry yeast', a: 'Active dry yeast', fc: 'Fresh yeast (cube)', act: 'dissolve in water before use', cubes: ['cube of', 'cubes of'], sachets: ['packet of', 'packets of'],
    calc: 'How it is worked out: 3 g of fresh yeast replace 1 g of instant dry yeast, and 10 g of fresh replace 4 g of active dry. These are common rules of thumb. If the maker gives another figure on the packet, follow that one.',
    tab: 'Conversion chart in grams', un: 'one cube', use: 'How to use each type of yeast',
    tips: [['Fresh yeast:', 'crumble it into the flour or dissolve it in a little of the recipe water. It keeps in the fridge, well wrapped, and should stay beige and crumbly.'], ['Instant dry yeast:', 'mix it straight into the flour. It is also sold as “fast-action”, “rapid-rise” or “bread machine” yeast.'], ['Active dry yeast:', 'the grains are larger. Leave it for 10 minutes in a little lukewarm water, taken from the recipe water, until it foams.'], ['Water:', 'lukewarm to the touch, never hot. Above about 50 °C (120 °F), yeast dies.']],
    peser: 'Weighing 1 g of yeast without a precision scale', peserT: 'A slow pizza dough often needs 1 or 2 g of yeast, and a kitchen scale is easily wrong at that weight. Dissolve 10 g of fresh yeast in 90 g of cold water and mix well: 10 g of this liquid contain 1 g of yeast. Take the same amount of water out of the recipe (9 g of water for 10 g of liquid), and use the mixture straight away.',
    vite: 'The dough rises too fast or too slowly', viteT: 'The conversion gives a similar strength, not a timetable. Temperature matters more than a few tenths of a gram: in a cool kitchen, the same dough needs more time. Go by the volume of the dough. To match the yeast to your rising time and temperature, use the calculator for your dough.',
    cta: 'Work out the yeast from time and temperature', ctaL: 'Pizza dough calculator', faq: 'Frequently asked questions',
    q: [['How much dry yeast replaces 20 g of fresh yeast?', 'About 6.7 g of instant dry yeast, or 8 g of active dry yeast.'], ['How much dry yeast equals a 42 g cube?', 'About 14 g of instant dry yeast, or 17 g of active dry yeast. That is enough for several recipes: a whole cube is rarely right for a single dough.'], ['What does “one packet of yeast” mean in a recipe?', 'Check the weight on the packet, because it changes with the brand and the country. A 7 g packet of instant yeast equals 21 g of fresh yeast.'], ['Can I use baking powder instead of yeast?', 'No. Baking powder works during baking and is meant for cakes, pancakes and cookies. Bread and pizza dough need baker’s yeast or a sourdough starter.'], ['Can I replace yeast with sourdough starter?', 'There is no reliable gram-for-gram conversion: the strength of a starter depends on its age, its temperature and its last feed. It also brings flour and water. It is better to start from a recipe written for it.']],
    fin: 'Recipes and calculators', liens: [['en/bread-dough-calculator', 'Bread dough calculator'], ['en/focaccia-calculator', 'Focaccia calculator'], ['en/brioche-calculator', 'Brioche calculator'], ['en/easy-white-bread-recipe', 'White bread'], ['en/neapolitan-pizza-dough-recipe', 'Neapolitan pizza dough'], ['en/sourdough-country-bread-recipe', 'Sourdough country bread'], ['en/recettes', 'All recipes']],
    lien: 'Convert fresh or dry yeast', outil: ['No fresh yeast?', 'Convert it to dry yeast'] },
  it: { url: 'it/conversione-lievito', pain: 'it/ricetta-pane-bianco', loc: 'it-IT', cube: 25,
    title: 'Conversione lievito fresco e secco: calcolatore · Pâtomètre', h1: 'Conversione lievito di birra fresco e secco: calcolatore e tabella',
    desc: 'Convertite il lievito di birra fresco in lievito secco istantaneo o attivo, in grammi, bustine o cubetti: calcolatore, tabella e istruzioni.',
    crumb: 'Conversione del lievito', lead: 'La ricetta chiede lievito fresco e avete una bustina di secco, o il contrario? Inserite la quantità: il calcolatore dà l’equivalente nelle altre forme.',
    by: 'Di', date: 'Pubblicato il 2 gennaio 2027', h: 'Convertire una quantità di lievito', lq: 'Quantità della ricetta (g)', lt: 'Lievito indicato nella ricetta', ls: 'Peso della vostra bustina (g)',
    f: 'Lievito di birra fresco', i: 'Lievito secco istantaneo', a: 'Lievito secco attivo', fc: 'Lievito di birra fresco (cubetto)', act: 'da sciogliere in acqua prima dell’uso', cubes: ['cubetto da', 'cubetti da'], sachets: ['bustina da', 'bustine da'],
    calc: 'Calcolo: 3 g di lievito fresco sostituiscono 1 g di lievito secco istantaneo, e 10 g di fresco sostituiscono 4 g di secco attivo. Sono valori indicativi di uso comune. Se il produttore indica un’altra equivalenza sulla confezione, seguite quella.',
    tab: 'Tabella di conversione in grammi', un: 'un cubetto', use: 'Come usare ogni lievito',
    tips: [['Lievito di birra fresco:', 'sbriciolatelo nella farina o scioglietelo in un po’ dell’acqua della ricetta. Si conserva in frigorifero, ben avvolto, e deve restare beige e friabile.'], ['Lievito secco istantaneo:', 'mescolatelo direttamente alla farina. Non confondetelo con il lievito istantaneo per torte salate, che è un lievito chimico.'], ['Lievito secco attivo:', 'i granelli sono più grossi. Lasciatelo 10 minuti in un po’ d’acqua tiepida, presa dall’acqua della ricetta, finché si forma la schiuma.'], ['L’acqua:', 'tiepida al dito, mai calda. Sopra i 50 °C circa il lievito muore.']],
    peser: 'Pesare 1 g di lievito senza bilancia di precisione', peserT: 'Un impasto per pizza a lunga lievitazione chiede spesso 1 o 2 g di lievito, e a quel peso una bilancia da cucina sbaglia facilmente. Sciogliete 10 g di lievito fresco in 90 g di acqua fredda e mescolate bene: 10 g di questo liquido contengono 1 g di lievito. Togliete la stessa quantità d’acqua dalla ricetta (9 g di acqua per 10 g di liquido) e usate subito la miscela.',
    vite: 'L’impasto lievita troppo in fretta o troppo lentamente', viteT: 'La conversione dà una forza simile, non un orario. La temperatura conta più di qualche decimo di grammo: in una cucina fresca lo stesso impasto chiede più tempo. Guardate il volume dell’impasto. Per adattare la dose alla durata della lievitazione e alla temperatura, usate il calcolatore del vostro impasto.',
    cta: 'Calcolare il lievito in base a tempo e temperatura', ctaL: 'Calcolatore per la pizza', faq: 'Domande frequenti',
    q: [['Quanto lievito secco sostituisce 20 g di lievito fresco?', 'Circa 6,7 g di lievito secco istantaneo, oppure 8 g di lievito secco attivo.'], ['Quanto lievito secco corrisponde a un cubetto da 25 g?', 'Circa 8,3 g di lievito secco istantaneo, oppure 10 g di lievito secco attivo. È la dose di più ricette: un cubetto intero è spesso troppo per un solo impasto.'], ['Che cosa vuol dire « una bustina » in una ricetta?', 'Guardate il peso scritto sulla confezione, perché cambia secondo la marca e il Paese. Una bustina da 7 g di lievito secco istantaneo corrisponde a 21 g di lievito fresco.'], ['Si può sostituire il lievito di birra con il lievito per dolci?', 'No. Il lievito per dolci è chimico: agisce in cottura e serve per torte, pancake e biscotti. Un impasto per pane o pizza ha bisogno di lievito di birra o di lievito madre.'], ['E per sostituire il lievito di birra con il lievito madre?', 'Non c’è una conversione affidabile al grammo: la forza di un lievito madre dipende dall’età, dalla temperatura e dall’ultimo rinfresco. Apporta anche farina e acqua. Meglio partire da una ricetta scritta per il lievito madre.']],
    fin: 'Ricette e calcolatori', liens: [['it/calcolatore-impasto-pane', 'Calcolatore per il pane'], ['it/calcolatore-focaccia', 'Calcolatore per la focaccia'], ['it/calcolatore-brioche', 'Calcolatore per la brioche'], ['it/ricetta-pane-bianco', 'Pane bianco'], ['it/ricetta-impasto-pizza-napoletana', 'Pizza napoletana'], ['it/ricetta-pane-di-campagna-lievito-madre', 'Pane al lievito madre'], ['it/recettes', 'Tutte le ricette']],
    lien: 'Convertire il lievito fresco o secco', outil: ['Non avete lievito fresco?', 'Convertire in lievito secco'] },
  de: { url: 'de/hefe-umrechnen', pain: 'de/rezept-weissbrot', loc: 'de-DE', cube: 42,
    title: 'Frischhefe in Trockenhefe umrechnen: Rechner · Pâtomètre', h1: 'Frischhefe in Trockenhefe umrechnen: Rechner und Tabelle',
    desc: 'Frischhefe in Instant-Trockenhefe oder aktive Trockenhefe umrechnen, in Gramm, Beuteln oder Würfeln: Rechner, Tabelle und Anleitung.',
    crumb: 'Hefe umrechnen', lead: 'Im Rezept steht Frischhefe und Sie haben nur einen Beutel Trockenhefe, oder umgekehrt? Menge eingeben, der Rechner zeigt die entsprechende Menge der anderen Sorten.',
    by: 'Von', date: 'Veröffentlicht am 2. Januar 2027', h: 'Eine Hefemenge umrechnen', lq: 'Menge im Rezept (g)', lt: 'Hefe im Rezept', ls: 'Gewicht Ihres Beutels (g)',
    f: 'Frischhefe', i: 'Instant-Trockenhefe', a: 'Aktive Trockenhefe', fc: 'Frischhefe (Würfel)', act: 'vor Gebrauch in Wasser auflösen', cubes: ['Würfel zu', 'Würfel zu'], sachets: ['Beutel zu', 'Beutel zu'],
    calc: 'Rechnung: 3 g Frischhefe ersetzen 1 g Instant-Trockenhefe, und 10 g Frischhefe ersetzen 4 g aktive Trockenhefe. Das sind übliche Richtwerte. Wenn der Hersteller auf der Packung etwas anderes angibt, gilt seine Angabe.',
    tab: 'Umrechnungstabelle in Gramm', un: 'ein Würfel', use: 'So wird jede Hefe verwendet',
    tips: [['Frischhefe:', 'ins Mehl bröckeln oder in etwas Wasser aus dem Rezept auflösen. Sie hält sich gut verpackt im Kühlschrank und sollte beige und bröckelig bleiben.'], ['Instant-Trockenhefe:', 'direkt unter das Mehl mischen. Die Trockenhefe im Beutel aus dem Supermarkt ist meistens diese Sorte, im Zweifel hilft die Anleitung auf der Packung.'], ['Aktive Trockenhefe:', 'die Körner sind grösser. 10 Minuten in etwas lauwarmem Wasser aus dem Rezept stehen lassen, bis sich Schaum bildet.'], ['Das Wasser:', 'lauwarm am Finger, nie heiss. Ab etwa 50 °C stirbt die Hefe ab.']],
    peser: '1 g Hefe abwiegen ohne Feinwaage', peserT: 'Ein Pizzateig mit langer Gare braucht oft nur 1 oder 2 g Hefe, und bei diesem Gewicht ist eine Küchenwaage schnell ungenau. 10 g Frischhefe in 90 g kaltem Wasser auflösen und gut verrühren: 10 g dieser Flüssigkeit enthalten 1 g Hefe. Die gleiche Menge Wasser im Rezept abziehen (9 g Wasser pro 10 g Flüssigkeit) und die Mischung sofort verwenden.',
    vite: 'Der Teig geht zu schnell oder zu langsam auf', viteT: 'Die Umrechnung ergibt eine ähnliche Triebkraft, keinen Zeitplan. Die Temperatur zählt mehr als ein paar Zehntelgramm: In einer kühlen Küche braucht derselbe Teig länger. Achten Sie auf das Volumen des Teigs. Um die Menge an Gehzeit und Temperatur anzupassen, verwenden Sie den Rechner für Ihren Teig.',
    cta: 'Hefe nach Zeit und Temperatur berechnen', ctaL: 'Pizzateig-Rechner', faq: 'Häufige Fragen',
    q: [['Wie viel Trockenhefe ersetzt 20 g Frischhefe?', 'Etwa 6,7 g Instant-Trockenhefe oder 8 g aktive Trockenhefe.'], ['Wie viel Trockenhefe entspricht einem Würfel von 42 g?', 'Etwa 14 g Instant-Trockenhefe oder 17 g aktive Trockenhefe. Das reicht für mehrere Rezepte: Ein ganzer Würfel passt selten zu einem einzigen Teig.'], ['Was heisst « ein Beutel Trockenhefe » im Rezept?', 'Achten Sie auf das Gewicht auf der Packung, denn es ist je nach Marke und Land verschieden. Ein Beutel mit 7 g Instant-Trockenhefe entspricht 21 g Frischhefe.'], ['Kann man Hefe durch Backpulver ersetzen?', 'Nein. Backpulver wirkt beim Backen und ist für Kuchen, Pancakes und Cookies gedacht. Brot- und Pizzateig brauchen Hefe oder Sauerteig.'], ['Und Hefe durch Sauerteig ersetzen?', 'Eine verlässliche Umrechnung auf das Gramm gibt es nicht: Die Triebkraft eines Sauerteigs hängt von seinem Alter, der Temperatur und der letzten Fütterung ab. Er bringt auch Mehl und Wasser mit. Besser ist ein Rezept, das für Sauerteig geschrieben wurde.']],
    fin: 'Rezepte und Rechner', liens: [['de/brotteig-rechner', 'Brotteig-Rechner'], ['de/focaccia-rechner', 'Focaccia-Rechner'], ['de/brioche-rechner', 'Brioche-Rechner'], ['de/rezept-weissbrot', 'Weissbrot'], ['de/rezept-neapolitanischer-pizzateig', 'Neapolitanischer Pizzateig'], ['de/rezept-sauerteig-landbrot', 'Sauerteig-Landbrot'], ['de/recettes', 'Alle Rezepte']],
    lien: 'Frischhefe und Trockenhefe umrechnen', outil: ['Keine Frischhefe im Haus?', 'In Trockenhefe umrechnen'] },
  es: { url: 'es/conversion-levadura', pain: 'es/receta-pan-blanco-casero', loc: 'es-ES', cube: 25,
    title: 'Conversión de levadura fresca a seca: calculadora · Pâtomètre', h1: 'Conversión de levadura fresca a seca: calculadora y tabla',
    desc: 'Convierte la levadura fresca en levadura seca instantánea o activa, en gramos, sobres o cubos: calculadora, tabla y modo de empleo.',
    crumb: 'Conversión de levadura', lead: '¿Tu receta pide levadura fresca y tienes un sobre de seca, o al revés? Escribe la cantidad y la calculadora te da el equivalente en las otras formas.',
    by: 'Por', date: 'Publicado el 2 de enero de 2027', h: 'Convertir una cantidad de levadura', lq: 'Cantidad de la receta (g)', lt: 'Levadura que pide la receta', ls: 'Peso de tu sobre (g)',
    f: 'Levadura fresca', i: 'Levadura seca instantánea', a: 'Levadura seca activa', fc: 'Levadura fresca (cubo)', act: 'hay que hidratarla antes de usarla', cubes: ['cubo de', 'cubos de'], sachets: ['sobre de', 'sobres de'],
    calc: 'Cálculo: 3 g de levadura fresca sustituyen a 1 g de levadura seca instantánea, y 10 g de fresca sustituyen a 4 g de seca activa. Son referencias habituales. Si el fabricante indica otra equivalencia en el envase, sigue la suya.',
    tab: 'Tabla de conversión en gramos', un: 'un cubo', use: 'Cómo usar cada levadura',
    tips: [['Levadura fresca:', 'desmenúzala en la harina o disuélvela en un poco del agua de la receta. Se guarda en la nevera, bien envuelta, y debe seguir beige y quebradiza.'], ['Levadura seca instantánea:', 'mézclala directamente con la harina. Comprueba que el sobre diga « de panadería »: la levadura química es otra cosa.'], ['Levadura seca activa:', 'los granos son más gruesos. Déjala 10 minutos en un poco de agua tibia, tomada del agua de la receta, hasta que haga espuma.'], ['El agua:', 'tibia al tacto, nunca caliente. Por encima de unos 50 °C, la levadura muere.']],
    peser: 'Pesar 1 g de levadura sin báscula de precisión', peserT: 'Una masa de pizza de fermentación larga suele pedir 1 o 2 g de levadura, y con ese peso una báscula de cocina falla con facilidad. Disuelve 10 g de levadura fresca en 90 g de agua fría y mezcla bien: 10 g de ese líquido contienen 1 g de levadura. Quita la misma cantidad de agua de la receta (9 g de agua por cada 10 g de líquido) y usa la mezcla enseguida.',
    vite: 'La masa sube demasiado rápido o demasiado despacio', viteT: 'La conversión da una fuerza parecida, no un horario. La temperatura cuenta más que unas décimas de gramo: en una cocina fresca, la misma masa necesita más tiempo. Fíjate en el volumen de la masa. Para ajustar la dosis al tiempo de fermentación y a la temperatura, usa la calculadora de tu masa.',
    cta: 'Calcular la levadura según el tiempo y la temperatura', ctaL: 'Calculadora de masa de pizza', faq: 'Preguntas frecuentes',
    q: [['¿Cuánta levadura seca sustituye a 20 g de levadura fresca?', 'Unos 6,7 g de levadura seca instantánea, u 8 g de levadura seca activa.'], ['¿Cuánta levadura seca equivale a un cubo de 25 g?', 'Unos 8,3 g de levadura seca instantánea, o 10 g de levadura seca activa. Es la dosis de varias recetas: un cubo entero suele ser demasiado para una sola masa.'], ['¿Qué significa « un sobre » en una receta?', 'Mira el peso que pone en el envase, porque cambia según la marca y el país. Un sobre de 7 g de levadura instantánea equivale a 21 g de levadura fresca.'], ['¿Se puede sustituir la levadura de panadería por levadura química?', 'No. La levadura química actúa durante el horneado y sirve para bizcochos, tortitas y galletas. Una masa de pan o de pizza necesita levadura de panadería o masa madre.'], ['¿Y sustituir la levadura por masa madre?', 'No hay una conversión fiable al gramo: la fuerza de una masa madre depende de su edad, de su temperatura y de su último refresco. También aporta harina y agua. Es mejor partir de una receta escrita para ella.']],
    fin: 'Recetas y calculadoras', liens: [['es/calculadora-masa-de-pan', 'Calculadora de masa de pan'], ['es/calculadora-de-focaccia', 'Calculadora de focaccia'], ['es/calculadora-de-brioche', 'Calculadora de brioche'], ['es/receta-pan-blanco-casero', 'Pan blanco'], ['es/receta-masa-pizza-napolitana', 'Masa de pizza napolitana'], ['es/receta-pan-de-campo-masa-madre', 'Pan de masa madre'], ['es/recettes', 'Todas las recetas']],
    lien: 'Convertir levadura fresca o seca', outil: ['¿No tienes levadura fresca?', 'Convertir a levadura seca'] },
  pt: { url: 'pt/conversao-fermento', pain: 'pt/receita-pao-branco-caseiro', loc: 'pt-PT', cube: 25,
    title: 'Conversão de fermento fresco e seco: calculadora · Pâtomètre', h1: 'Conversão de fermento fresco e seco: calculadora e tabela',
    desc: 'Converta fermento de padeiro fresco em fermento seco instantâneo ou ativo, em gramas, saquetas ou cubos: calculadora, tabela e modo de usar.',
    crumb: 'Conversão de fermento', lead: 'A receita pede fermento fresco e tem uma saqueta de seco, ou o contrário? Escreva a quantidade e a calculadora dá o equivalente nas outras formas.',
    by: 'Por', date: 'Publicado em 2 de janeiro de 2027', h: 'Converter uma quantidade de fermento', lq: 'Quantidade da receita (g)', lt: 'Fermento pedido na receita', ls: 'Peso da sua saqueta (g)',
    f: 'Fermento fresco', i: 'Fermento seco instantâneo', a: 'Fermento seco ativo', fc: 'Fermento fresco (cubo)', act: 'dissolver em água antes de usar', cubes: ['cubo de', 'cubos de'], sachets: ['saqueta de', 'saquetas de'],
    calc: 'Cálculo: 3 g de fermento fresco substituem 1 g de fermento seco instantâneo, e 10 g de fresco substituem 4 g de seco ativo. São valores de referência correntes. Se o fabricante indicar outra equivalência na embalagem, siga a dele.',
    tab: 'Tabela de conversão em gramas', un: 'um cubo', use: 'Como usar cada fermento',
    tips: [['Fermento fresco:', 'esfarele-o na farinha ou dissolva-o num pouco da água da receita. Guarda-se no frigorífico, bem embrulhado, e deve continuar bege e quebradiço.'], ['Fermento seco instantâneo:', 'misture-o diretamente na farinha. Confirme que a embalagem diz « de padeiro »: o fermento em pó para bolos é outra coisa.'], ['Fermento seco ativo:', 'os grãos são maiores. Deixe-o 10 minutos num pouco de água morna, tirada da água da receita, até fazer espuma.'], ['A água:', 'morna ao toque, nunca quente. Acima de cerca de 50 °C, o fermento morre.']],
    peser: 'Pesar 1 g de fermento sem balança de precisão', peserT: 'Uma massa de pizza de levedação longa pede muitas vezes 1 ou 2 g de fermento, e com esse peso uma balança de cozinha engana-se facilmente. Dissolva 10 g de fermento fresco em 90 g de água fria e misture bem: 10 g deste líquido contêm 1 g de fermento. Retire a mesma quantidade de água da receita (9 g de água por cada 10 g de líquido) e use logo a mistura.',
    vite: 'A massa leveda depressa demais ou devagar demais', viteT: 'A conversão dá uma força parecida, não um horário. A temperatura conta mais do que umas décimas de grama: numa cozinha fresca, a mesma massa precisa de mais tempo. Guie-se pelo volume da massa. Para adaptar a dose ao tempo de levedação e à temperatura, use a calculadora da sua massa.',
    cta: 'Calcular o fermento segundo o tempo e a temperatura', ctaL: 'Calculadora de massa de pizza', faq: 'Perguntas frequentes',
    q: [['Quanto fermento seco substitui 20 g de fermento fresco?', 'Cerca de 6,7 g de fermento seco instantâneo, ou 8 g de fermento seco ativo.'], ['Quanto fermento seco equivale a um cubo de 25 g?', 'Cerca de 8,3 g de fermento seco instantâneo, ou 10 g de fermento seco ativo. É a dose de várias receitas: um cubo inteiro é muitas vezes demais para uma só massa.'], ['O que quer dizer « uma saqueta » numa receita?', 'Veja o peso escrito na embalagem, porque muda com a marca e o país. Uma saqueta de 7 g de fermento instantâneo equivale a 21 g de fermento fresco.'], ['Pode usar-se fermento em pó para bolos em vez de fermento de padeiro?', 'Não. O fermento em pó atua no forno e serve para bolos, panquecas e bolachas. Uma massa de pão ou de pizza precisa de fermento de padeiro ou de massa-mãe.'], ['E substituir o fermento por massa-mãe?', 'Não há uma conversão fiável ao grama: a força de uma massa-mãe depende da idade, da temperatura e da última alimentação. Também traz farinha e água. É melhor partir de uma receita escrita para ela.']],
    fin: 'Receitas e calculadoras', liens: [['pt/calculadora-massa-de-pao', 'Calculadora de massa de pão'], ['pt/calculadora-de-focaccia', 'Calculadora de focaccia'], ['pt/calculadora-de-brioche', 'Calculadora de brioche'], ['pt/receita-pao-branco-caseiro', 'Pão branco'], ['pt/receita-massa-pizza-napolitana', 'Massa de pizza napolitana'], ['pt/receita-pao-rustico-massa-mae', 'Pão de massa-mãe'], ['pt/recettes', 'Todas as receitas']],
    lien: 'Converter fermento fresco ou seco', outil: ['Não tem fermento fresco?', 'Converter em fermento seco'] }
};
const FR = lis('conversion-levure.html'), LANGUES = ['fr', ...Object.keys(T)];
const adresse = (l) => SITE + (l === 'fr' ? 'conversion-levure' : T[l].url);
const HREFLANG = LANGUES.map((l) => `<link rel="alternate" hreflang="${l}" href="${adresse(l)}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${adresse('fr')}">`;
const NOMS = { fr: 'Français', en: 'English', it: 'Italiano', de: 'Deutsch', es: 'Español', pt: 'Português' };
const choix = (l) => LANGUES.map((x) => `<option value="${adresse(x).slice(SITE.length - 1)}"${x === l ? ' selected' : ''}>${NOMS[x]}</option>`).join('') + '<option value="/ja/">日本語</option><option value="/zh/">中文</option>';
const un = (s, re, f) => { const m = s.match(new RegExp(re.source, 'g' + re.flags.replace('g', ''))); if (!m || m.length !== 1) throw new Error((m ? m.length : 0) + ' × ' + re); return s.replace(re, f); };
const att = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`;

for (const [l, t] of Object.entries(T)) {
  const pain = lis(t.pain + '.html'), n = (x, d) => x.toLocaleString(t.loc, { maximumFractionDigits: d }), g = (x, d = 1) => n(x, d) + '&nbsp;g';
  const url = SITE + t.url;
  for (const [u] of t.liens) if (!fs.existsSync(path.join(R, u + '.html'))) throw new Error('lien absent : ' + u);
  let tete = FR.slice(0, FR.indexOf('<script type="application/ld+json">')).replace('<html lang="fr">', `<html lang="${l}">`);
  tete = un(tete, /<title>.*?<\/title>/, () => `<title>${t.title}</title>`);
  tete = un(tete, /<meta name="description" content="[^"]*">/, () => `<meta name="description" content="${att(t.desc)}">`);
  tete = un(tete, /<link rel="canonical" href="[^"]*">/, () => `<link rel="canonical" href="${url}">`);
  tete = un(tete, /(?:<link rel="alternate" hreflang="[^"]*" href="[^"]*">)+/, () => HREFLANG);
  tete = un(tete, /<meta property="og:title" content="[^"]*">/, () => `<meta property="og:title" content="${att(t.h1)}">`);
  tete = un(tete, /<meta property="og:description" content="[^"]*">/, () => `<meta property="og:description" content="${att(t.desc)}">`);
  tete = un(tete, /<meta property="og:url" content="[^"]*">/, () => `<meta property="og:url" content="${url}">`);
  const app = JSON.parse(FR.match(/<script type="application\/ld\+json">(\{"@context": "https:\/\/schema.org", "@type": "WebApplication".*?)<\/script>/)[1]);
  Object.assign(app, { name: t.h1, url, description: t.desc, inLanguage: l, datePublished: DATE, dateModified: DATE });
  const json = ld(app) + '\n' + ld({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Pâtomètre', item: SITE + l + '/' }, { '@type': 'ListItem', position: 2, name: t.h1, item: url }] }) +
    '\n' + ld({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: t.q.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }) + '\n';
  const style = FR.slice(FR.indexOf('<style>'), FR.indexOf('</style>') + 8) + '\n</head>\n<body>\n';
  let nav = pain.slice(pain.indexOf('<header class="top">'), pain.indexOf('</nav>') + 6).replace(/<ul class="cats">.*?<\/ul>/s, (x) => x.replace(/ aria-current(?:="[^"]*")?/g, ''));
  nav = un(nav, /(<select class="langsel"[^>]*>).*?<\/select>/, (m, a) => a + choix(l) + '</select>');
  const c = t.cube, lignes = [1, 2, 3, 5, 8, 10, 15, 20, 25, 42].map((q) => `<tr><td>${g(q)}${q === c ? ` (${t.un})` : ''}</td><td class="n">${g(q / 3)}</td><td class="n">${g(q * 0.4)}</td></tr>`).join('');
  const corps = `
 <p class="crumb"><a href="/${l}/">Pâtomètre</a> › ${t.crumb}</p>
 <h1>${t.h1}</h1>
 <p class="lead">${t.lead}</p>
 <p class="by">${t.by} <a href="/${l}/a-propos" rel="author">Luca</a> · <time datetime="${DATE}">${t.date}</time></p>
</div></header>
<main class="wrap">
 <article class="card">
  <section><h2>${t.h}</h2>
   <div class="conv"><label>${t.lq}<input id="lq" type="text" inputmode="decimal" autocomplete="off" value="10"></label><label>${t.lt}<select id="lt"><option value="f">${t.fc}</option><option value="i">${t.i}</option><option value="a">${t.a}</option></select></label><label>${t.ls}<input id="ls" type="text" inputmode="decimal" autocomplete="off" value="7"></label></div>
   <ul class="res" aria-live="polite"><li><b>${t.f}</b><span id="rf">10 g</span><small id="rf2">${n(10 / c, 2)} ${t.cubes[0]} ${c} g</small></li><li><b>${t.i}</b><span id="ri">${n(10 / 3, 1)} g</span><small id="ri2">${n(10 / 21, 2)} ${t.sachets[0]} 7 g</small></li><li><b>${t.a}</b><span id="ra">4 g</span><small>${t.act}</small></li></ul>
   <p class="note" style="margin:14px 0 0">${t.calc}</p></section>
  <section class="more"><h2>${t.tab}</h2><div style="overflow-x:auto"><table><thead><tr><th>${t.f}</th><th style="text-align:right">${t.i}</th><th style="text-align:right">${t.a}</th></tr></thead><tbody>${lignes}</tbody></table></div></section>
  <section class="more"><h2>${t.use}</h2><ul class="tips">${t.tips.map(([a, b]) => `<li><b>${a}</b> ${b}</li>`).join('')}</ul></section>
  <section class="more"><h2>${t.peser}</h2><p>${t.peserT}</p></section>
  <section class="more"><h2>${t.vite}</h2><p>${t.viteT}</p>
   <div class="cta"><p>${t.cta}</p><a href="/${l}/">${t.ctaL}</a></div></section>
  <section class="more"><h2>${t.faq}</h2>${t.q.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>
  <section class="more"><h2>${t.fin}</h2><div class="others">${t.liens.map(([u, x]) => `<a href="/${u}">${x}</a>`).join('')}</div></section>
 </article>
</main>
`;
  const fin = pain.slice(pain.indexOf('<footer'), pain.lastIndexOf('</body>')).replace('© 2026', '© 2027').replace(new RegExp(`("/${t.pain}", )true`, 'g'), '$1false');
  let js = FR.slice(FR.lastIndexOf('<script>'), FR.lastIndexOf('</body>'));
  js = un(js, /'fr-FR'/, () => `'${t.loc}'`);
  js = un(js, /r\(f\/42,2\)\+\(f\/42<2\?' cube':' cubes'\)\+' de 42 g'/, () => `r(f/${c},2)+(f/${c}<2?' ${t.cubes[0]} ':' ${t.cubes[1]} ')+'${c} g'`);
  js = un(js, /\(i\/s<2\?' sachet':' sachets'\)\+' de '/, () => `(i/s<2?' ${t.sachets[0]} ':' ${t.sachets[1]} ')`);
  ecris(t.url + '.html', tete + json + style + nav + corps + fin + js + '</body>\n</html>\n');
}

/* Page française : hreflang et choix de langue */
let fr = un(FR, /(?:<link rel="alternate" hreflang="[^"]*" href="[^"]*">)+/, () => HREFLANG);
fr = un(fr, /(<select class="langsel"[^>]*>).*?<\/select>/, (m, a) => a + choix('fr') + '</select>');
ecris('conversion-levure.html', fr);

/* Sitemap */
let plan = lis('sitemap.xml');
for (const t of Object.values(T)) if (!plan.includes(`<loc>${SITE}${t.url}</loc>`)) plan = plan.replace('</urlset>', `<url><loc>${SITE}${t.url}</loc><lastmod>${DATE}</lastmod></url>\n</urlset>`);
ecris('sitemap.xml', plan);

/* Liens depuis les traductions des recettes qui ont déjà le lien en français, et depuis la liste des recettes */
let nb = 0;
for (const f of fs.readdirSync(R).filter((x) => /^recette-.*\.html$/.test(x))) {
  const s = lis(f); if (!s.includes('href="/conversion-levure"')) continue;
  for (const [l, t] of Object.entries(T)) {
    const m = s.match(new RegExp(`hreflang="${l}" href="${SITE}(${l}/[a-z0-9-]+)"`)); if (!m) { console.warn('pas de traduction : ' + f + ' ' + l); continue; }
    const p = lis(m[1] + '.html'); if (p.includes(`href="/${t.url}"`)) continue;
    ecris(m[1] + '.html', un(p, new RegExp(`<a href="/${l}/(?:#recettes|recettes)">[^<]*</a>(?=<a href="/${l}/#pizza">)`), (x) => `<a href="/${t.url}">${t.lien}</a>` + x)); nb++;
  }
}
for (const [l, t] of Object.entries(T)) {
  const p = lis(l + '/recettes.html'); if (p.includes(`href="/${t.url}"`)) continue;
  ecris(l + '/recettes.html', un(p, /<div id="recCats">/, (x) => `<p class="outil" lang="${l}" style="margin:0 0 22px">${t.outil[0]} <a href="/${t.url}" style="color:var(--red2);font-weight:600">${t.outil[1]}</a>.</p>` + x)); nb++;
}
console.log('5 pages écrites, ' + nb + ' liens ajoutés.');
