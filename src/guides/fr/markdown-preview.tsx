import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/markdown-preview-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Aperçu Markdown : voir le rendu du Markdown pendant la saisie",
  features: [
    "Aperçu en direct mis à jour à chaque frappe",
    "Syntaxe CommonMark plus tableaux, texte barré et listes de tâches",
    "URL brutes transformées en liens",
    "Sauts de ligne simples conservés comme sauts de ligne",
    "HTML brut autorisé et assaini avant le rendu",
    "Sortie HTML générée avec un bouton de copie",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Prévisualiser du Markdown en direct">
        <P>
          Tapez ou collez du Markdown dans <strong>Entrée Markdown</strong>. Le panneau{" "}
          <strong>Aperçu en direct</strong> en affiche le rendu au fil de la saisie, sans bouton à
          presser, et le champ <strong>HTML généré</strong> en dessous montre le HTML derrière
          l&apos;aperçu, prêt à être copié dans une page, un CMS ou un modèle d&apos;e-mail. Avec
          une entrée vide, l&apos;aperçu affiche à la place un court message d&apos;attente.
        </P>
        <Pre label="Entrée Markdown">{`
# Release notes

Fixed **two** bugs and ~~one~~ typo.
See https://example.com
`}</Pre>
        <Pre label="HTML généré">{`
<h1>Release notes</h1>
<p>Fixed <strong>two</strong> bugs and <s>one</s> typo.<br>
See <a href="https://example.com">https://example.com</a></p>
`}</Pre>
        <P>
          Trois choses se sont produites au-delà de la syntaxe de base : le saut de ligne simple
          est devenu un <C>{"<br>"}</C>, l&apos;URL brute est devenue un lien, et{" "}
          <C>~~one~~</C> est devenu du texte barré.
        </P>
      </Section>

      <Section title="Quel Markdown est pris en charge">
        <P>
          L&apos;outil effectue le rendu avec{" "}
          <Ext href="https://github.com/markdown-it/markdown-it">markdown-it</Ext>, qui suit la{" "}
          <Ext href="https://spec.commonmark.org/">spécification CommonMark</Ext> et ajoute les
          tableaux et le texte barré de{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext>. L&apos;outil y
          ajoute les listes de tâches GFM. Quatre options de markdown-it sont activées :
        </P>
        <Table
          caption="Options de rendu et leur effet"
          head={["Option", "Effet", "Exemple"]}
          rows={[
            ["Sauts de ligne", "Un retour à la ligne simple dans un paragraphe devient <br>", "Deux lignes restent deux lignes"],
            ["Linkify", "Les URL brutes deviennent des liens", <C key="e">https://example.com</C>],
            [
              "Typographer",
              "Les guillemets droits deviennent courbes, (c) devient ©, ... devient …",
              <C key="e">{'"quotes" (c) ...  →  “quotes” © …'}</C>,
            ],
            ["HTML", "Les balises HTML brutes de l'entrée sont rendues, après assainissement", <C key="e">{"<kbd>Ctrl</kbd>"}</C>],
          ]}
        />
        <P>
          Les titres, l&apos;emphase, les liens, les images, les citations, les listes ordonnées
          et non ordonnées, le code en ligne, les blocs de code délimités, les lignes
          horizontales et les tableaux à barres verticales sont tous rendus. Un bloc délimité avec
          un langage, comme <C>```js</C>, reçoit <C>class=&quot;language-js&quot;</C> sur son
          élément <C>code</C>, afin qu&apos;un outil de coloration sur votre propre site puisse le
          prendre en charge ; l&apos;aperçu lui-même ne colore pas le code.
        </P>
      </Section>

      <Section title="Listes de tâches">
        <P>
          Un élément de liste qui commence par <C>[ ]</C> ou <C>[x]</C> (ou <C>[X]</C>) suivi
          d&apos;une espace devient une case à cocher, comme sur GitHub. Les cases sont
          désactivées : elles montrent l&apos;état écrit dans le Markdown et ne peuvent pas être
          cochées dans l&apos;aperçu. Les éléments sans marqueur dans la même liste gardent leur
          puce.
        </P>
        <Pre label="Entrée Markdown">{`
## Release checklist

- [x] Fix task lists
- [ ] Update the guide
- Ship it
`}</Pre>
        <Pre label="HTML généré">{`
<h2>Release checklist</h2>
<ul class="contains-task-list">
<li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled="" checked=""> Fix task lists</li>
<li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled=""> Update the guide</li>
<li>Ship it</li>
</ul>
`}</Pre>
        <P>
          Les noms de classes sont ceux qu&apos;utilise GitHub : les feuilles de style écrites
          pour les listes de tâches façon GitHub fonctionnent donc sur le HTML copié. Le marqueur
          doit se trouver au début de l&apos;élément et être suivi d&apos;une espace :{" "}
          <C>- [ ]x</C> reste un élément de liste normal avec le texte <C>[ ]x</C>. Les listes de
          tâches fonctionnent aussi dans les listes ordonnées, imbriquées et aérées.
        </P>
      </Section>

      <Section title="Différences avec GitHub">
        <P>
          L&apos;aperçu est proche de GitHub sans être identique, ce qui compte quand vous
          vérifiez un README avant de le pousser :
        </P>
        <Table
          caption="Où l'aperçu diffère de GitHub"
          head={["Entrée", "Cet aperçu", "README GitHub"]}
          rows={[
            [<C key="i">Text[^1]</C>, "Pas de note de bas de page ; [^1] avec une définition est rendu comme un lien", "Une note de bas de page numérotée"],
            ["Un saut de ligne simple", "Un saut de ligne <br>", "Une espace ; les lignes sont jointes"],
            [<C key="i">{'"quotes"'}</C>, "Guillemets courbes", "Guillemets droits"],
          ]}
        />
        <P>
          GitHub transforme bien les sauts de ligne simples en <C>{"<br>"}</C> dans les issues et
          les commentaires de pull requests : pour ceux-là, l&apos;aperçu correspond. Pour les
          fichiers README, terminez une ligne par deux espaces ou une barre oblique inverse si
          vous avez besoin d&apos;un saut de ligne forcé que GitHub affiche aussi.
        </P>
      </Section>

      <Section title="HTML brut et sécurité">
        <P>
          Markdown autorise le HTML brut : un README collé peut donc contenir des balises. Avant
          tout affichage, le HTML rendu passe par{" "}
          <Ext href="https://github.com/cure53/DOMPurify">DOMPurify</Ext>, qui supprime les
          scripts et les attributs de gestionnaires d&apos;événements. markdown-it refuse aussi de
          créer des liens vers les URL <C>javascript:</C> et les laisse en texte brut :
        </P>
        <Pre label="Entrée Markdown">{`
<img src=x onerror="alert(1)"><script>alert(1)</script>

[link](javascript:alert(1))
`}</Pre>
        <Pre label="HTML généré">{`
<p><img src="x"></p>
<p>[link](javascript:alert(1))</p>
`}</Pre>
        <P>
          Le HTML généré est cette version assainie. Si vous le collez dans un autre site, ce site
          doit tout de même assainir le contenu qu&apos;il n&apos;a pas écrit lui-même.
        </P>
      </Section>

      <Section title="Confidentialité">
        <P>
          Le rendu se fait dans votre navigateur ; le Markdown n&apos;est ni téléversé ni
          enregistré. Une exception vient du contenu lui-même : une image comme{" "}
          <C>![logo](https://example.com/logo.png)</C> est chargée par votre navigateur depuis
          cette adresse pour l&apos;afficher dans l&apos;aperçu, comme n&apos;importe quelle image
          d&apos;une page web.
        </P>
      </Section>

      <Section title="Outils associés">
        <P>
          Pour convertir du Markdown en HTML sans l&apos;aperçu en direct, utilisez{" "}
          <ToolLink id="markdown-html" locale="fr">
            Markdown vers HTML
          </ToolLink>
          . Commencez le README d&apos;un projet avec le{" "}
          <ToolLink id="readme-generator" locale="fr">
            générateur de README
          </ToolLink>{" "}
          et prévisualisez-le ici. Mettez au propre le balisage généré avec le{" "}
          <ToolLink id="html-formatter" locale="fr">
            formateur HTML
          </ToolLink>
          , ou construisez un tableau Markdown à partir de données avec le{" "}
          <ToolLink id="ascii-table" locale="fr">
            générateur de tableaux ASCII
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment prévisualiser du Markdown en ligne ?",
      answer:
        "Tapez ou collez du Markdown dans l'entrée. L'Aperçu en direct se met à jour au fil de la saisie, et le champ HTML généré en dessous affiche le HTML, que vous pouvez copier.",
    },
    {
      question: "L'aperçu prend-il en charge GitHub Flavored Markdown ?",
      answer:
        "En grande partie. Les tableaux, le texte barré, les cases à cocher des listes de tâches et les liens automatiques sont rendus. Les notes de bas de page ne le sont pas, et les sauts de ligne simples deviennent des sauts de ligne, ce que GitHub fait dans les commentaires mais pas dans les fichiers README.",
    },
    {
      question: "Puis-je utiliser du HTML dans le Markdown ?",
      answer:
        "Oui. Les balises HTML brutes sont rendues, mais la sortie est d'abord assainie : les scripts, les attributs de gestionnaires d'événements et les liens javascript: sont supprimés ou laissés en texte.",
    },
    {
      question: "Pourquoi mes guillemets sont-ils différents dans le HTML ?",
      answer:
        "L'option typographer est activée : les guillemets droits deviennent des guillemets courbes et des séquences comme (c) et ... deviennent © et …. GitHub ne fait pas cela.",
    },
    {
      question: "Mon Markdown est-il envoyé à un serveur ?",
      answer:
        "Non. Il est rendu dans votre navigateur et n'est pas enregistré. Les images référencées dans le Markdown sont chargées depuis leurs URL pour que l'aperçu puisse les afficher.",
    },
  ],
};
