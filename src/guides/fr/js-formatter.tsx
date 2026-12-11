import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted and minified result below is asserted in
// src/tools/__tests__/js-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Formateur et minifieur JavaScript",
  features: [
    "Formate le JavaScript, le TypeScript et le JSX avec le style par défaut de Prettier",
    "Minifie le JavaScript avec Terser : commentaires et espaces supprimés, noms locaux raccourcis",
    "Chaînes, template literals, commentaires et code sans points-virgules correctement gérés",
    "Erreurs de syntaxe signalées avec la ligne et la colonne",
    "Copiez le résultat en un clic",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Formater ou minifier du JavaScript">
        <P>
          Choisissez <strong>Formater</strong> ou <strong>Minifier</strong>, collez du code dans{" "}
          <strong>Saisie JavaScript / TypeScript</strong> et cliquez sur{" "}
          <strong>Formater le code</strong> ou <strong>Minifier le code</strong>. Le résultat
          apparaît dans <strong>Code formaté</strong> ou <strong>Code minifié</strong> avec un bouton
          de copie. Changer de mode efface le résultat, et <strong>Réinitialiser</strong> vide les
          deux zones.
        </P>
        <Pre label="Entrée">{`
const greeting = 'Hello'; function sayHello() { console.log(greeting); }
`}</Pre>
        <Pre label="Code formaté">{`
const greeting = "Hello";
function sayHello() {
  console.log(greeting);
}
`}</Pre>
        <Pre label="Code minifié">{`
const greeting="Hello";function sayHello(){console.log("Hello")}
`}</Pre>
      </Section>

      <Section title="Comment fonctionne Formater">
        <P>
          Formater analyse le code avec <Ext href="https://prettier.io/">Prettier</Ext> et le
          réimprime dans le style par défaut de Prettier : indentation de 2 espaces, guillemets
          doubles, points-virgules en fin d&apos;instruction, virgules finales là où elles sont
          autorisées et lignes renvoyées à 80 caractères. Le code qui tient sur une ligne reste sur
          une ligne, et les chaînes d&apos;appels plus longues sont découpées :
        </P>
        <Pre label="Code formaté">{`
const user = { name: "Ada", langs: ["en", "fr"] };
for (let i = 0; i < 3; i++) {
  log(i);
}
`}</Pre>
        <Pre label="Code formaté">{`
const items = [1, 2, 3]
  .map((n) => n * 2)
  .filter((n) => n > 2)
  .reduce((sum, n) => sum + n, 0);
`}</Pre>
        <P>
          Comme le code est analysé, le texte à l&apos;intérieur des chaînes, des template literals et
          des expressions régulières n&apos;est jamais modifié, à part le style des guillemets, et les
          commentaires restent là où vous les avez écrits. Le code qui omet les points-virgules est lu
          comme un moteur JavaScript le lit, donc la version formatée les ajoute aux bons endroits :
        </P>
        <Pre label="Entrée">{`
const url = "https://example.com/a" // home page
const label = \`Go to \${url}\`
let n = a
++b
`}</Pre>
        <Pre label="Code formaté">{`
const url = "https://example.com/a"; // home page
const label = \`Go to \${url}\`;
let n = a;
++b;
`}</Pre>
        <P>
          Le TypeScript et le JSX sont formatés aussi. Le parseur TypeScript lit également le
          JavaScript simple, et Babel prend le relais pour la syntaxe que lui seul connaît, comme
          les types Flow ou des propositions comme l&apos;opérateur pipeline.
        </P>
        <Pre label="Code formaté">{`
type User = { id: number; name?: string };
export function getName(user: User): string {
  return user.name ?? "anonymous";
}
`}</Pre>
      </Section>

      <Section title="Comment fonctionne Minifier">
        <P>
          Minifier lance <Ext href="https://terser.org/">Terser</Ext> avec ses réglages par défaut.
          Il supprime les commentaires et les espaces, renomme les variables locales et les
          paramètres avec des noms courts, et réécrit le code simple en un équivalent plus court, par
          exemple en regroupant des déclarations ou en intégrant une constante utilisée une seule
          fois. Les noms déclarés au niveau supérieur sont conservés, pour que d&apos;autres scripts
          puissent toujours les appeler. Les commentaires de bloc qui commencent par <C>{"/*!"}</C>{" "}
          ou contiennent <C>@license</C>, <C>@preserve</C> ou <C>@copyright</C> sont conservés.
        </P>
        <Pre label="Code minifié">{`
function add(t,d){return t+d}const total=add(1,2);
`}</Pre>
        <P>
          Les chaînes et les règles des points-virgules sont respectées, donc l&apos;exemple
          ci-dessus avec l&apos;URL et les points-virgules manquants se minifie en code qui
          fonctionne :
        </P>
        <Pre label="Code minifié">{`
const url="https://example.com/a",label=\`Go to \${url}\`;let n=a;++b;
`}</Pre>
        <P>
          Minifier n&apos;accepte que du JavaScript. Les types TypeScript y sont une erreur de
          syntaxe : formatez donc le TypeScript, ou compilez-le d&apos;abord en JavaScript, puis
          minifiez le résultat.
        </P>
      </Section>

      <Section title="Erreurs de syntaxe">
        <P>
          Quand le code ne peut pas être analysé, aucun résultat n&apos;est affiché. À la place, une
          erreur indique le problème avec sa ligne et sa colonne, par exemple{" "}
          <C>Expression expected. (1:11)</C> avec Formater ou{" "}
          <C>Unexpected token: punc (;) (1:11)</C> avec Minifier pour <C>const x = ;</C>.
        </P>
      </Section>

      <Section title="Privé par défaut">
        <P>
          Prettier et Terser s&apos;exécutent dans votre navigateur. Le code n&apos;est ni envoyé à un
          serveur, ni exécuté, ni stocké.
        </P>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="fr">
              Formateur JSON
            </ToolLink>{" "}
            pour le JSON, qu&apos;il analyse et valide.
          </Item>
          <Item>
            <ToolLink id="css-formatter" locale="fr">
              Formateur CSS
            </ToolLink>{" "}
            et{" "}
            <ToolLink id="html-formatter" locale="fr">
              formateur HTML
            </ToolLink>{" "}
            pour le reste d&apos;une page.
          </Item>
          <Item>
            <ToolLink id="diff-viewer" locale="fr">
              Visualiseur de diff
            </ToolLink>{" "}
            pour comparer la sortie avec votre code d&apos;origine.
          </Item>
          <Item>
            <ToolLink id="regex-tester" locale="fr">
              Testeur de regex
            </ToolLink>{" "}
            pour les expressions régulières de votre code.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment formater du JavaScript minifié ?",
      answer:
        "Choisissez Formater, collez le code et cliquez sur Formater le code. Prettier analyse le code et l'affiche avec une indentation de 2 espaces, des guillemets doubles et des points-virgules, en renvoyant les lignes à 80 caractères. Les erreurs de syntaxe sont signalées avec leur ligne et leur colonne.",
    },
    {
      question: "Comment minifier du JavaScript ?",
      answer:
        "Choisissez Minifier, collez le code et cliquez sur Minifier le code. Terser supprime les commentaires et les espaces, raccourcit les noms locaux et compresse les expressions simples. Les chaînes et le code sans points-virgules sont correctement gérés.",
    },
    {
      question: "Le formateur prend-il en charge TypeScript ?",
      answer:
        "Formater, oui : il utilise le parseur TypeScript de Prettier, qui lit aussi le JavaScript et le JSX. Minifier n'accepte que du JavaScript, donc compilez le TypeScript en JavaScript avant de le minifier.",
    },
    {
      question: "La minification renomme-t-elle les variables ?",
      answer:
        "Oui, les variables locales et les paramètres reçoivent des noms courts. Les noms de niveau supérieur sont conservés, donc les fonctions et variables utilisées par d'autres scripts continuent de fonctionner.",
    },
  ],
};
