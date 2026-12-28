# patometre.com — dépôt du site

Ce dépôt est **le site en ligne**. Chaque push sur `main` est publié automatiquement par Hostinger sur https://patometre.com (aussi .ch et .fr, alias du même site).

- Site statique en 7 langues (fr à la racine, puis de/en/es/it/ja/pt/zh), plus `contact.php`.
- `ads.txt` est indispensable à AdSense : ne jamais le supprimer ni le modifier sans raison.
- Toute nouvelle page va dans `sitemap.xml`.
- Règles et objectifs du projet : `projets/Pâtomètre.md` dans le dépôt Lucmams/agenda-claude.
- Calculateurs traduits : une page par langue (ex. `en/bread-dough-calculator.html`). Leurs adresses sont dans `CLANG` et `PATHK`, à compléter dans **toutes** les pages qui contiennent `function curl(k)`, plus les hreflang et `sitemap.xml`. Fait : pain, focaccia, brioche, pâte feuilletée, pâtes fraîches, pâte brisée, crêpes et cookies : les 8 sont faits (en, it, de, es, pt).
- **Pré-rendu** : le HTML des 54 calculateurs contient déjà, dans sa langue, ce que le JavaScript affiche (questions, tableau, étapes, exemple de recette), pour les robots sans JavaScript. Après toute modification des données `D`, des textes ou de `i18n/*.json`, relancer `node outils/prerendre.cjs` (Playwright requis). Une clé de `i18n` est le texte français exact : changer un texte français oblige à changer sa clé dans les 7 fichiers.
- `a-propos`, `confidentialite`, `mentions-legales`, `conditions` et `contact` n'ont plus le calculateur : leur texte français est dans leur HTML, et aussi dans `LEGAL` des autres pages. Modifier les deux.
- Recettes : `dateModified`, la date visible et `lastmod` du sitemap changent ensemble, seulement quand le contenu de la recette change.
- Dans le tableau « proportions de référence » des calculateurs, chaque style renvoie vers la page de sa recette (adresses dans `RPL` et `RP`). Un style sans recette (« Express 12 h » en focaccia) reste en texte simple.
- Page de saison : `recette-galette-des-rois.html` (français seulement, sans calculateur, photo fournie par Luca : `img/recette-galette-des-rois-photo-*` ; les fichiers sans `-photo` sont l'ancien dessin, inutilisé). Elle est annoncée par la ligne « De saison » (`.saison`) de `index.html` et `recettes.html` : la retirer fin janvier, garder la page.
- **Cache des traductions** : Hostinger et les navigateurs gardent `i18n/*.json` 24 h. Après toute modification de ces fichiers, changer le numéro `json?v=AAAAMMJJ` dans toutes les pages (`grep -rl "json?v=" --include=*.html .`), sinon les nouveaux textes s'affichent en français.
- Japonais : les 35 recettes sont ouvertes à Google depuis le 2026-12-27 (sitemap et hreflang `ja` dans les 7 langues). Chinois : laissé en `noindex`, hors sitemap et hors hreflang, par décision de Luca.
- Une recette sans calculateur (galette des rois) s'ajoute au menu à 4 endroits, en français : `CATM` des pages recettes, `window.catItems` et `renderRecipes` des autres pages, et la liste de `recettes.html`.
- Recettes françaises : toutes ont maintenant explications, proportions, erreurs fréquentes et questions (les 12 plus courtes complétées le 2026-12-28, après le refus AdSense). Leurs traductions (en, it, de, es, pt) sont encore les versions courtes.
- « À propos » en en, it, de, es, pt : vraies pages (`en/a-propos.html`, etc.), générées par `node outils/pages-a-propos.cjs`. À relancer après toute modification de `a-propos.html` ou des textes « a-propos » de `i18n/*.json`. Les pages légales traduites passent encore par la page d'accueil.
