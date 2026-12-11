import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/html-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Formateur HTML : embellir ou minifier du HTML en ligne",
  features: [
    "Formate le HTML avec Prettier, 2 espaces par niveau d'imbrication",
    "Éléments inline, blocs pre ainsi que scripts et styles inline correctement gérés",
    "Minifie le HTML en supprimant les commentaires et les espaces que le navigateur n'affiche pas",
    "Balisage mal formé signalé avec la ligne et la colonne lors du formatage",
    "Copiez le résultat en un clic",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Formater ou minifier du HTML">
        <P>
          Choisissez un mode en haut, <strong>Formater</strong> ou <strong>Minifier</strong>, collez
          votre balisage dans <strong>Saisie HTML</strong> et cliquez sur{" "}
          <strong>Formater le HTML</strong> ou <strong>Minifier le HTML</strong>. Le résultat apparaît
          en dessous sous <strong>HTML formaté</strong> ou <strong>HTML minifié</strong> avec un
          bouton de copie. Changer de mode efface le résultat précédent, et{" "}
          <strong>Réinitialiser</strong> vide les deux champs.
        </P>
        <P>
          Le mode Formater analyse le balisage avec <Ext href="https://prettier.io/">Prettier</Ext>{" "}
          et indente les enfants de deux espaces. Les éléments courts, comme un titre ou un élément
          de liste, restent sur une seule ligne. Les éléments vides (void elements), ceux que le{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#void-elements">
            standard HTML
          </Ext>{" "}
          définit sans balise fermante (<C>meta</C>, <C>img</C>, <C>br</C>, <C>input</C>,{" "}
          <C>link</C> et les autres), reçoivent une terminaison <C>{" />"}</C>, et les commentaires
          sont conservés :
        </P>
        <Pre label="Entrée">{`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Docs</title></head><body><!-- main --><main><h1>Hello</h1><ul><li>One</li><li>Two</li></ul></main></body></html>`}</Pre>
        <Pre label="Formater le HTML">{`
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>Docs</title>
  </head>
  <body>
    <!-- main -->
    <main>
      <h1>Hello</h1>
      <ul>
        <li>One</li>
        <li>Two</li>
      </ul>
    </main>
  </body>
</html>
`}</Pre>
        <P>
          Minifier, sur la même entrée, supprime le commentaire et les espaces entre les balises, et
          conserve tout le reste :
        </P>
        <Pre label="Minifier le HTML">{`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Docs</title></head><body><main><h1>Hello</h1><ul><li>One</li><li>Two</li></ul></main></body></html>`}</Pre>
      </Section>

      <Section title="Comment Formater lit votre balisage">
        <P>
          Comme le balisage est analysé, le formateur sait quels éléments sont inline. Un texte avec
          des liens et de l&apos;emphase reste groupé en un paragraphe et est renvoyé à la ligne à 80
          caractères, sans changer l&apos;endroit où le navigateur affiche des espaces :
        </P>
        <Pre label="Formater le HTML">{`
<div>
  <p>
    Read the <a href="/docs">documentation</a> and the
    <strong>changelog</strong> before you upgrade to the next major version of
    the library.
  </p>
</div>
`}</Pre>
        <P>
          Quand deux éléments inline se touchent sans espace entre eux, ajouter un retour à la ligne
          ajouterait une espace visible. Prettier coupe alors à l&apos;intérieur de la balise, si bien
          que le <C>{">"}</C> passe à la ligne suivante. Cela paraît inhabituel, mais la page
          s&apos;affiche exactement comme avant :
        </P>
        <Pre label="Formater le HTML">{`
<p>
  <span class="label label-primary">First label</span
  ><span class="label label-secondary">Second label</span>
</p>
`}</Pre>
        <P>
          Le contenu de <C>{"<script>"}</C> et de <C>{"<style>"}</C> est formaté comme du JavaScript
          et du CSS, donc un <C>{"<"}</C> dans un script est une comparaison, pas une balise. Le
          contenu de <C>{"<pre>"}</C> conserve exactement ses espaces ; le formateur ajoute seulement
          un retour à la ligne juste après <C>{"<pre>"}</C>, que les navigateurs ignorent :
        </P>
        <Pre label="Formater le HTML">{`
<script>
  if (a < b) {
    go();
  }
</script>
<p>x</p>
`}</Pre>
        <Pre label="Formater le HTML">{`
<pre>
a
   b</pre>
`}</Pre>
        <P>
          Un balisage que l&apos;analyseur ne sait pas lire est signalé au lieu d&apos;être formaté.
          Pour <C>{"<div><span>x</div>"}</C>, l&apos;erreur commence par{" "}
          <C>{'Unexpected closing tag "div".'}</C> et se termine par la position <C>(1:13)</C>. Le
          formateur n&apos;est toutefois pas un validateur : utilisez le{" "}
          <Ext href="https://validator.w3.org/nu/">W3C Nu HTML Checker</Ext> pour une vérification
          complète.
        </P>
      </Section>

      <Section title="Ce que Minifier supprime">
        <P>
          Minifier lit le balisage comme des balises, du texte et du texte brut. Il supprime les
          commentaires, réduit chaque suite d&apos;espaces dans le texte à une seule espace, et
          retire les espaces qui touchent une balise de niveau bloc comme <C>p</C>, <C>div</C>,{" "}
          <C>li</C> ou <C>body</C>, ou qui se trouvent entre les éléments de <C>head</C>, car les
          navigateurs ne les affichent pas à ces endroits. Entre des éléments inline, l&apos;espace
          unique est conservée, pour que les mots ne se collent pas :
        </P>
        <Pre label="Entrée">{`
<!-- nav -->
<p>
  <b>Bold</b> <i>italic</i>
</p>
`}</Pre>
        <Pre label="Minifier le HTML">{`<p><b>Bold</b> <i>italic</i></p>`}</Pre>
        <P>
          À l&apos;intérieur des balises, les espaces entre attributs deviennent une seule espace,
          tandis que les valeurs d&apos;attribut sont conservées telles qu&apos;écrites. Le contenu de{" "}
          <C>pre</C>, <C>textarea</C>, <C>script</C>, <C>style</C> et <C>title</C> est copié sans
          modification, donc un bloc <C>pre</C> contenant <C>a</C>, un retour à la ligne et un{" "}
          <C>b</C> indenté reste exactement tel qu&apos;il était. Les scripts et styles inline ne sont
          pas minifiés ; passez-les d&apos;abord dans le minifieur{" "}
          <ToolLink id="js-formatter" locale="fr">
            JavaScript
          </ToolLink>{" "}
          ou{" "}
          <ToolLink id="css-formatter" locale="fr">
            CSS
          </ToolLink>{" "}
          si vous en avez besoin.
        </P>
        <P>
          Minifier ne vérifie pas le balisage, et il décide de ce qui est inline d&apos;après le nom
          de la balise. Si votre CSS transforme un élément inline en bloc ou l&apos;inverse, ou
          applique <C>white-space: pre</C> à un autre élément que <C>pre</C>, vérifiez cette partie de
          la sortie.
        </P>
      </Section>

      <Section title="Quand formater et quand minifier">
        <P>
          Formatez pour lire un balisage que vous n&apos;avez pas écrit : le source d&apos;une page,
          un template rendu par un framework, un template d&apos;e-mail ou du HTML copié depuis les
          outils de développement du navigateur. C&apos;est aussi un moyen rapide de voir quel élément
          se ferme où avant de modifier à la main.
        </P>
        <P>
          Minifiez quand la taille compte plus que la lisibilité, par exemple pour un extrait HTML
          stocké dans une chaîne JSON ou une variable d&apos;environnement. Pour les pages en
          production, la compression gzip ou Brotli du serveur économise généralement plus que la
          suppression des espaces, et les outils de build peuvent minifier en même temps les scripts
          et styles inline.
        </P>
      </Section>

      <Section title="Privé par défaut">
        <P>
          Le formatage et la minification s&apos;exécutent dans votre navigateur. L&apos;outil
          n&apos;envoie votre balisage nulle part, ne le stocke pas et ne propose pas de liens de
          partage : coller un template contenant des URL internes ou des données clients ne le publie
          donc pas.
        </P>
      </Section>

      <Section title="Outils associés">
        <P>
          Pour afficher du HTML sous forme de texte dans une page, échappez-le avec l&apos;
          <ToolLink id="html-encoder" locale="fr">
            encodeur HTML
          </ToolLink>
          . Pour transformer du Markdown en HTML, utilisez{" "}
          <ToolLink id="markdown-html" locale="fr">
            Markdown vers HTML
          </ToolLink>{" "}
          ou voyez-le rendu en direct dans l&apos;
          <ToolLink id="markdown-preview" locale="fr">
            aperçu Markdown
          </ToolLink>
          . Pour les documents et flux XML, le{" "}
          <ToolLink id="xml-formatter" locale="fr">
            formateur XML
          </ToolLink>{" "}
          vérifie aussi que l&apos;entrée est bien formée.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment embellir du HTML en ligne ?",
      answer:
        "Choisissez Formater, collez le HTML dans le champ d'entrée et cliquez sur Formater le HTML. Prettier l'indente de deux espaces par niveau d'imbrication, garde les éléments inline avec leur texte et formate les scripts et styles inline, et vous pouvez copier le résultat.",
    },
    {
      question: "Le formateur HTML valide-t-il mon HTML ?",
      answer:
        "Formater signale le balisage qu'il ne peut pas analyser, comme une balise fermante qui ne correspond pas, avec la ligne et la colonne. Ce n'est pas un validateur complet ; utilisez pour cela le W3C Nu HTML Checker. Minifier ne vérifie pas le balisage.",
    },
    {
      question: "Que supprime la minification HTML ?",
      answer:
        "Les commentaires, les espaces à côté des balises de niveau bloc et entre les éléments de head, les espaces en trop à l'intérieur des balises, et les espaces répétés dans le texte, qui deviennent une seule espace. Les valeurs d'attribut et le contenu de pre, textarea, script et style sont conservés.",
    },
    {
      question: "La minification du HTML peut-elle casser ma page ?",
      answer:
        "Elle conserve les espaces que les navigateurs affichent par défaut : une espace entre des éléments inline et tout ce qui se trouve dans pre et textarea. Seul un CSS qui change le display ou le white-space d'un élément peut rendre importante une espace supprimée.",
    },
    {
      question: "Mon HTML est-il envoyé à un serveur ?",
      answer:
        "Non. Le formatage et la minification se font dans votre navigateur, et l'outil n'envoie ni ne stocke le balisage.",
    },
  ],
};
