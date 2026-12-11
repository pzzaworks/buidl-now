import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted and minified result below is asserted in
// src/tools/__tests__/css-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Formateur et minifieur CSS",
  features: [
    "Formatez le CSS avec Prettier : une déclaration par ligne, blocs imbriqués indentés",
    "Minifiez le CSS en supprimant les commentaires et les espaces que CSS ignore",
    "Chaînes, valeurs url() et espaces significatifs des sélecteurs conservés intacts",
    "Erreurs de syntaxe signalées avec ligne et colonne lors du formatage",
    "Copiez le résultat en un clic",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Formater ou minifier du CSS">
        <P>
          Choisissez <strong>Formater</strong> ou <strong>Minifier</strong> en haut, collez votre
          feuille de style dans <strong>Saisie CSS</strong> et appuyez sur le bouton situé
          en dessous, qui porte le même nom que le mode. Le résultat apparaît dans{" "}
          <strong>CSS formaté</strong> ou <strong>CSS minifié</strong> avec un bouton de copie.
          Changer de mode efface le résultat, et <strong>Réinitialiser</strong> vide les deux
          zones.
        </P>
        <Pre label="Saisie CSS">{`
/* nav */ .nav a:hover,.nav a:focus{color:#fff;padding:4px 8px}
`}</Pre>
        <Pre label="CSS formaté">{`
/* nav */
.nav a:hover,
.nav a:focus {
  color: #fff;
  padding: 4px 8px;
}
`}</Pre>
      </Section>

      <Section title="Comment fonctionne le formatage">
        <P>
          Formater analyse la feuille de style avec <Ext href="https://prettier.io/">Prettier</Ext>{" "}
          et la réimprime : chaque sélecteur d&apos;une liste sur sa propre ligne, chaque
          déclaration sur sa propre ligne avec une espace après les deux-points et un
          point-virgule final, et chaque niveau d&apos;imbrication indenté de deux espaces
          supplémentaires. Cela inclut les règles à l&apos;intérieur de <C>@media</C> et{" "}
          <C>@supports</C>, ainsi que l&apos;imbrication CSS native :
        </P>
        <Pre label="CSS formaté">{`
@media (max-width: 600px) {
  .card {
    padding: 8px;
  }
  .title {
    font-size: 18px;
  }
}
`}</Pre>
        <Pre label="CSS formaté">{`
.card {
  padding: 8px;
  &:hover {
    color: red;
  }
}
`}</Pre>
        <P>
          Les commentaires sont conservés. Les chaînes et les valeurs <C>url()</C> restent telles
          qu&apos;écrites, donc un point-virgule dans <C>{`content: "a;b"`}</C> ou dans une URL
          data reste à sa place :
        </P>
        <Pre label="CSS formaté">{`
a::before {
  content: "a;b";
}
.icon {
  background: url("data:image/svg+xml;utf8,<svg></svg>");
}
`}</Pre>
        <P>
          Comme la feuille de style est analysée, un CSS invalide est signalé au lieu
          d&apos;être formaté : <C>{".a { color: red"}</C> affiche{" "}
          <C>CssSyntaxError: Unclosed block (1:1)</C>.
        </P>
      </Section>

      <Section title="Ce que supprime la minification">
        <P>
          Minifier lit la feuille de style jeton par jeton. Il supprime les commentaires, y
          compris les commentaires de licence marqués par <C>{"/*!"}</C>, les sauts de ligne et
          l&apos;indentation, et retire les espaces autour de <C>{"{"}</C>, <C>{"}"}</C>,{" "}
          <C>;</C>, <C>,</C>, <C>{">"}</C> et <C>~</C>, après <C>:</C> et <C>(</C>, et avant{" "}
          <C>)</C> et <C>!</C>. Les autres suites d&apos;espaces deviennent une seule espace,
          donc des valeurs comme <C>4px 8px</C> et les espaces dont <C>calc()</C> a besoin autour
          de <C>+</C> et <C>-</C> gardent leur séparateur.
        </P>
        <Pre label="Saisie CSS">{`
@media (max-width: 600px) { .card { padding: 8px; } .title { font-size: 18px } }
`}</Pre>
        <Pre label="CSS minifié">{`
@media (max-width:600px){.card{padding:8px;}.title{font-size:18px}}
`}</Pre>
        <P>
          Les chaînes, les valeurs <C>url()</C> et les caractères échappés sont copiés sans
          modification. Une espace avant un deux-points est conservée, car dans un sélecteur
          c&apos;est le combinateur descendant : <C>.list :first-child</C> (tout premier enfant à
          l&apos;intérieur de <C>.list</C>) n&apos;est pas la même chose que{" "}
          <C>.list:first-child</C>.
        </P>
        <Pre label="CSS minifié">{`
.list :first-child{margin:0}.list *:first-child{margin:0}
`}</Pre>
        <P>
          Minifier ne vérifie pas la syntaxe et ne réécrit pas les valeurs : les couleurs, les
          unités, les zéros et le dernier point-virgule d&apos;une règle restent tels
          qu&apos;écrits, et les règles en double ne sont pas fusionnées. Des outils de build
          comme <Ext href="https://cssnano.github.io/cssnano/">cssnano</Ext> ou{" "}
          <Ext href="https://lightningcss.dev/">Lightning CSS</Ext> vont plus loin et font
          généralement gagner davantage. Les serveurs compressent en plus le CSS avec gzip ou
          Brotli, ce qui réduit bien les espaces répétés : la minification compte donc surtout
          pour les styles inline et les environnements à taille limitée.
        </P>
      </Section>

      <Section title="Comment CSS traite les espaces">
        <P>
          En dehors des chaînes, CSS traite toute suite d&apos;espaces, de tabulations et de sauts
          de ligne comme une seule espace, et autour des accolades, des points-virgules et des
          virgules, les espaces sont facultatifs. C&apos;est pourquoi les deux modes peuvent
          modifier librement la mise en forme sans changer le sens. Les exceptions sont le
          combinateur descendant, où une espace dans un sélecteur est elle-même un opérateur, et
          les opérateurs <C>+</C> et <C>-</C> dans <C>calc()</C>, qui ont besoin d&apos;espaces
          autour d&apos;eux. Les règles figurent dans le{" "}
          <Ext href="https://www.w3.org/TR/css-syntax-3/">CSS Syntax Module Level 3</Ext>.
        </P>
      </Section>

      <Section title="Privé par défaut">
        <P>
          Le formatage et la minification s&apos;exécutent dans votre navigateur. L&apos;outil
          n&apos;envoie rien sur le réseau et n&apos;enregistre rien.
        </P>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            <ToolLink id="html-formatter" locale="fr">Formateur HTML</ToolLink> et{" "}
            <ToolLink id="js-formatter" locale="fr">formateur JavaScript</ToolLink> pour le reste
            de la page.
          </Item>
          <Item>
            <ToolLink id="color-converter" locale="fr">Convertisseur de couleurs</ToolLink> pour
            les valeurs HEX, RGB et HSL.
          </Item>
          <Item>
            <ToolLink id="box-shadow-generator" locale="fr">Générateur de box-shadow</ToolLink>,{" "}
            <ToolLink id="gradient-generator" locale="fr">générateur de dégradé</ToolLink> et{" "}
            <ToolLink id="border-radius-generator" locale="fr">générateur de border-radius</ToolLink>{" "}
            pour écrire des déclarations visuellement.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment formater du CSS en ligne ?",
      answer:
        "Choisissez Formater, collez le CSS et appuyez sur Formater. Prettier place chaque déclaration sur sa propre ligne, indente les blocs imbriqués de 2 espaces et conserve les commentaires, les chaînes et les valeurs url() tels qu'écrits.",
    },
    {
      question: "Comment minifier du CSS ?",
      answer:
        "Choisissez Minifier, collez le CSS et appuyez sur Minifier. Les commentaires, les sauts de ligne et les espaces que CSS ignore sont supprimés, tandis que les chaînes, les valeurs url() et l'espace d'un sélecteur descendant sont conservés.",
    },
    {
      question: "Le formateur valide-t-il mon CSS ?",
      answer:
        "Formater, oui : il analyse la feuille de style et affiche une erreur de syntaxe, comme un bloc non fermé, avec sa ligne et sa colonne. Minifier ne vérifie pas la syntaxe.",
    },
    {
      question: "La minification peut-elle casser mon CSS ?",
      answer:
        "Elle est conçue pour ne pas le faire. Elle ne supprime que les commentaires et les espaces que CSS ignore, et conserve les chaînes, les valeurs url(), le combinateur descendant avant une pseudo-classe et les espaces dont calc() a besoin.",
    },
  ],
};
