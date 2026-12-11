import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion shown below is asserted in
// src/tools/__tests__/markdown-html-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Convertisseur Markdown vers HTML, et HTML vers Markdown",
  features: [
    "Markdown vers HTML pendant la saisie, avec les tableaux et le texte barré de GitHub Flavored Markdown",
    "HTML vers Markdown pendant la saisie, avec titres ATX et blocs de code délimités",
    "Le HTML généré à partir du Markdown est assaini : scripts, gestionnaires d'événements et liens javascript: sont supprimés",
    "Bouton d'inversion pour échanger le contenu des deux champs",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Convertir du Markdown en HTML et inversement">
        <P>
          La page comporte deux champs, <strong>Markdown</strong> en haut et{" "}
          <strong>HTML</strong> en dessous. Tapez ou collez dans l&apos;un ou l&apos;autre, et le
          second est réécrit à chaque frappe : il n&apos;y a donc pas de bouton de conversion. Le
          bouton rond <strong>Inverser</strong> placé entre les deux échange les deux textes tels
          quels, sans les reconvertir ; c&apos;est pratique pour remonter un résultat dans
          l&apos;autre champ et continuer à travailler à partir de là.
        </P>
        <P>
          Vider un champ vide aussi l&apos;autre, afin qu&apos;il n&apos;affiche jamais un résultat
          qui ne correspond plus. Si l&apos;analyseur lève une erreur, l&apos;autre champ est vidé
          et le message apparaît dans un encadré rouge entre les deux champs.
        </P>
        <Pre label="Markdown">{`
# Release notes

This is **bold**, *italic* and \`code\`.

- [Docs](https://example.com)
- Item two
`}</Pre>
        <Pre label="HTML">{`
<h1>Release notes</h1>
<p>This is <strong>bold</strong>, <em>italic</em> and <code>code</code>.</p>
<ul>
<li><a href="https://example.com">Docs</a></li>
<li>Item two</li>
</ul>
`}</Pre>
      </Section>

      <Section title="Quelle variante de Markdown est lue">
        <P>
          La conversion Markdown vers HTML utilise l&apos;analyseur{" "}
          <Ext href="https://marked.js.org/">marked</Ext> avec ses réglages par défaut, qui
          suivent <Ext href="https://spec.commonmark.org/">CommonMark</Ext> plus les extensions{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext>. En pratique,
          cela signifie que :
        </P>
        <List>
          <Item>
            Les tableaux à barres verticales deviennent un <C>{"<table>"}</C> avec{" "}
            <C>{"<thead>"}</C> et <C>{"<tbody>"}</C>.
          </Item>
          <Item>
            <C>~~old~~ new</C> devient <C>{"<p><del>old</del> new</p>"}</C>.
          </Item>
          <Item>
            Un bloc délimité avec un langage, comme <C>```js</C>, ajoute{" "}
            <C>class=&quot;language-js&quot;</C> à l&apos;élément <C>{"<code>"}</C>, prêt pour un
            outil de coloration syntaxique.
          </Item>
          <Item>
            Un simple saut de ligne à l&apos;intérieur d&apos;un paragraphe est conservé comme
            retour à la ligne dans le HTML, et non transformé en <C>{"<br>"}</C> :{" "}
            <C>line one</C> et <C>line two</C> sur deux lignes restent dans un seul{" "}
            <C>{"<p>"}</C>. Terminez la ligne par deux espaces ou une barre oblique inverse, ou
            laissez une ligne vide, pour la couper.
          </Item>
        </List>
      </Section>

      <Section title="HTML vers Markdown">
        <P>
          Le sens inverse utilise{" "}
          <Ext href="https://github.com/mixmark-io/turndown">Turndown</Ext>, configuré pour écrire
          des titres de style <C>#</C>, des blocs de code délimités et <C>*</C> pour
          l&apos;emphase. Les listes utilisent <C>*</C> suivi de trois espaces, ce que tout moteur
          de rendu Markdown accepte.
        </P>
        <Pre label="HTML">{`
<h2>Install</h2><p>Run <code>npm i</code> then <a href="https://example.com">read the docs</a>.</p><ul><li>One</li><li>Two</li></ul><pre><code>npm test</code></pre>
`}</Pre>
        <Pre label="Markdown">{`
## Install

Run \`npm i\` then [read the docs](https://example.com).

*   One
*   Two

\`\`\`
npm test
\`\`\`
`}</Pre>
        <P>
          Les caractères qui auraient un sens en Markdown sont échappés lorsqu&apos;ils
          apparaissent dans du texte brut : <C>{"<p>Use * and _ literally</p>"}</C> devient{" "}
          <C>Use \* and \_ literally</C>.
        </P>
      </Section>

      <Section title="Ce qui ne survit pas à l'aller-retour">
        <P>
          Markdown offre moins de fonctionnalités que HTML : convertir du HTML en Markdown fait
          donc perdre tout ce qui n&apos;a pas d&apos;équivalent en Markdown. Ces cas sortent
          directement du convertisseur :
        </P>
        <Table
          caption="HTML modifié lors de la conversion en Markdown"
          head={["Entrée HTML", "Sortie Markdown", "Pourquoi"]}
          rows={[
            [
              <C key="i">{"<table>...<th>Name</th>...<td>a</td>..."}</C>,
              "Chaque cellule dans son propre paragraphe",
              "Les tableaux ne font pas partie des règles HTML vers Markdown utilisées ici",
            ],
            [
              <C key="i">{"<p><del>old</del> <b>new</b> <i>it</i></p>"}</C>,
              <C key="o">{"old **new** *it*"}</C>,
              "Le gras et l'italique sont conservés, le texte barré est supprimé",
            ],
            [
              <C key="i">{`<div><span style="color:red">red</span></div>`}</C>,
              <C key="o">red</C>,
              "Les balises sans équivalent Markdown ne gardent que leur texte",
            ],
            [
              <C key="i">{"<style>p{color:red}</style><p>Hi</p><script>alert(1)</script>"}</C>,
              <C key="o">Hi</C>,
              "Les blocs script et style sont du code, ils sont donc entièrement omis",
            ],
          ]}
        />
      </Section>

      <Section title="Le HTML brut dans le Markdown est assaini">
        <P>
          Markdown autorise le HTML brut, et l&apos;analyseur le laisse passer comme le demande
          CommonMark. Comme le champ HTML est destiné à être collé dans une page, le HTML généré
          passe ensuite par{" "}
          <Ext href="https://github.com/cure53/DOMPurify">DOMPurify</Ext> avant d&apos;être
          affiché, comme l&apos;indique une note sous le champ. Les scripts, les éléments{" "}
          <C>iframe</C>, les attributs de gestionnaires d&apos;événements comme <C>onerror</C> et
          les cibles de liens <C>javascript:</C> sont supprimés ; les balises inoffensives comme{" "}
          <C>{"<kbd>"}</C>, <C>{"<details>"}</C> et <C>{"<img>"}</C> sont conservées.
        </P>
        <Pre label="Markdown">{`
Hi <img src="x" onerror="alert(1)"> [click](javascript:alert(1)) <kbd>Ctrl</kbd>
`}</Pre>
        <Pre label="HTML">{`
<p>Hi <img src="x"> <a>click</a> <kbd>Ctrl</kbd></p>
`}</Pre>
        <P>
          Un champ Markdown qui ne contient que <C>{"<script>alert(1)</script>"}</C> donne un
          champ HTML vide. L&apos;assainissement normalise aussi le balisage : les valeurs
          d&apos;attributs sont toujours entre guillemets, et les caractères comme <C>&quot;</C>{" "}
          que l&apos;analyseur avait échappés sont écrits comme des caractères simples là où HTML
          le permet. Ce que vous tapez ou collez vous-même dans le champ HTML n&apos;est pas
          assaini, car ce texte est seulement converti en Markdown.
        </P>
      </Section>

      <Section title="Usages courants">
        <List>
          <Item>
            Transformer un README ou une entrée de changelog en HTML pour un site web, une
            newsletter ou un champ de CMS.
          </Item>
          <Item>
            Déplacer une page d&apos;un CMS ou d&apos;un éditeur de texte enrichi vers du Markdown
            pour un dépôt de documentation.
          </Item>
          <Item>
            Vérifier comment un morceau de Markdown sera analysé, par exemple si une liste ou un
            bloc de code délimité est reconnu.
          </Item>
        </List>
        <P>
          Pour voir le rendu plutôt que le code source HTML, utilisez l&apos;
          <ToolLink id="markdown-preview" locale="fr">
            aperçu Markdown
          </ToolLink>
          . Pour indenter le HTML généré, collez-le dans le{" "}
          <ToolLink id="html-formatter" locale="fr">
            formateur HTML
          </ToolLink>
          , et pour afficher du HTML comme texte littéral sur une page, échappez-le avec l&apos;
          <ToolLink id="html-encoder" locale="fr">
            encodeur HTML
          </ToolLink>
          . Vous partez d&apos;un README vide ? Le{" "}
          <ToolLink id="readme-generator" locale="fr">
            générateur de README
          </ToolLink>{" "}
          construit le Markdown pour vous.
        </P>
      </Section>

      <Section title="Confidentialité">
        <P>
          Les deux convertisseurs sont des bibliothèques JavaScript qui s&apos;exécutent dans
          votre navigateur. L&apos;outil n&apos;effectue aucune requête réseau avec votre texte et
          ne l&apos;enregistre pas : vos brouillons, documents internes et articles non publiés
          restent sur votre appareil.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment convertir du Markdown en HTML ?",
      answer:
        "Collez le Markdown dans le champ Markdown. Le HTML apparaît dans le champ HTML au fil de la saisie, selon les règles CommonMark plus les tableaux et le texte barré de GitHub Flavored Markdown.",
    },
    {
      question: "Puis-je reconvertir du HTML en Markdown ?",
      answer:
        "Oui. Collez du HTML dans le champ HTML et le champ Markdown est réécrit au fil de la saisie, avec des titres #, des blocs de code délimités et * pour l'emphase et les éléments de liste.",
    },
    {
      question: "Pourquoi mon tableau HTML a-t-il disparu lors de la conversion en Markdown ?",
      answer:
        "Les règles HTML vers Markdown utilisées ici ne gèrent pas les tableaux : le texte de chaque cellule ressort donc dans son propre paragraphe. Le texte barré et les balises de mise en forme comme span sont aussi supprimés, seul leur texte est conservé.",
    },
    {
      question: "Le convertisseur supprime-t-il les balises script du Markdown ?",
      answer:
        "Oui. Le HTML généré à partir du Markdown est assaini avec DOMPurify : les balises script, les iframes, les attributs de gestionnaires d'événements comme onerror et les liens javascript: sont supprimés. Le HTML inoffensif comme kbd, details et img est conservé.",
    },
    {
      question: "Mon texte est-il envoyé quelque part ?",
      answer:
        "Non. Les deux conversions s'exécutent dans votre navigateur, et l'outil n'envoie ni n'enregistre votre saisie.",
    },
  ],
};
