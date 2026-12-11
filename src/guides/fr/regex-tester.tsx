import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every match list, copied text and error message below is asserted in
// src/tools/__tests__/regex-tester-guide.test.tsx (messages as produced by V8).

export const guide: ToolGuide = {
  heading: "Testeur de regex : tester des expressions régulières JavaScript en ligne",
  features: [
    "Testez un motif sur un texte avec le moteur regex JavaScript du navigateur",
    "Flags g, i, m, s, u et les autres flags pris en charge par JavaScript",
    "Chaque correspondance avec sa position et ses groupes de capture",
    "Message d'erreur du moteur pour les motifs ou flags invalides",
    "Copie de toutes les correspondances sous forme de texte",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Tester une expression régulière">
        <P>
          Tapez un motif dans <strong>Motif d&apos;expression régulière</strong> sans les slashs
          qui l&apos;entourent, réglez les <strong>Flags</strong> (le champ commence avec{" "}
          <C>g</C>) et collez votre texte dans <strong>Chaîne de test</strong>. Les résultats se
          mettent à jour dès que l&apos;un des trois champs change, que vous tapiez, colliez ou
          supprimiez.
        </P>
        <P>
          Sous <strong>Correspondances</strong>, vous obtenez le nombre et une entrée par
          correspondance : le texte reconnu, sa <strong>Position</strong> (un index de caractère
          à partir de zéro dans la chaîne de test) et, quand le motif a des groupes de capture,
          les <strong>Groupes</strong> sous la forme <C>$1</C>, <C>$2</C> et ainsi de suite.
          Quand rien ne correspond, vous voyez <strong>Aucune correspondance trouvée</strong>.
        </P>
        <Pre label="Motif, flags et chaîne de test">{`
(\\w+)@(\\w+)\\.com      flags: g
alice@example.com, bob@test.com
`}</Pre>
        <Pre label="Correspondances (2)">{`
Correspondance 1: "alice@example.com"
Position : 0
Groupes : $1="alice", $2="example"
Correspondance 2: "bob@test.com"
Position : 19
Groupes : $1="bob", $2="test"
`}</Pre>
        <P>
          Le bouton de copie à côté du nombre place toute la liste dans votre presse-papiers, une
          correspondance par ligne :
        </P>
        <Pre label="Texte copié">{`
Correspondance 1: "alice@example.com" (Position : 0) [Groupes : $1="alice", $2="example"]
Correspondance 2: "bob@test.com" (Position : 19) [Groupes : $1="bob", $2="test"]
`}</Pre>
      </Section>

      <Section title="Flags">
        <P>
          Le motif est compilé avec le <C>RegExp</C> de JavaScript, donc la syntaxe et les flags
          sont ceux des{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions">
            expressions régulières JavaScript
          </Ext>
          , définies dans la{" "}
          <Ext href="https://tc39.es/ecma262/#sec-regexp-regular-expression-objects">
            spécification ECMAScript
          </Ext>
          . Un motif qui fonctionne ici fonctionne de la même façon dans Node.js et dans le code
          exécuté par le navigateur.
        </P>
        <Table
          caption="Flags de regex et leur effet, avec des résultats de cet outil"
          head={["Flag", "Effet", "Exemple"]}
          rows={[
            [
              <C key="f">g</C>,
              "Trouve toutes les correspondances. Sans lui, seule la première est listée.",
              "Le motif d'e-mail ci-dessus donne 2 correspondances avec g et 1 sans.",
            ],
            [
              <C key="f">i</C>,
              "Ignore la casse.",
              <span key="e">
                <C>error</C> avec <C>gi</C> reconnaît Error, error et ERROR.
              </span>,
            ],
            [
              <C key="f">m</C>,
              <span key="d">
                <C>^</C> et <C>$</C> correspondent à chaque saut de ligne, pas seulement au début
                et à la fin.
              </span>,
              <span key="e">
                <C>^\w+</C> sur deux lignes : 1 correspondance avec <C>g</C>, 2 avec <C>gm</C>.
              </span>,
            ],
            [
              <C key="f">s</C>,
              <span key="d">
                <C>.</C> reconnaît aussi les sauts de ligne.
              </span>,
              <span key="e">
                <C>a.c</C> trouve <C>a</C>, saut de ligne, <C>c</C> uniquement avec <C>s</C>.
              </span>,
            ],
            [<C key="f">u</C>, "Mode Unicode : points de code, échappements \\u{...} et échappements de propriété comme \\p{L}.", "-"],
          ]}
        />
        <P>
          Le moteur accepte aussi <C>y</C> (sticky), <C>d</C> (indices de correspondance) et{" "}
          <C>v</C> (le mode Unicode sets, plus récent) dans les navigateurs qui les prennent en
          charge. Les lettres qu&apos;il ne connaît pas produisent une erreur.
        </P>
      </Section>

      <Section title="Erreurs et surprises">
        <Table
          caption="Motifs et flags invalides et message affiché"
          head={["Entrée", "Message (Chromium, Node.js)"]}
          rows={[
            [<C key="i">(abc</C>, <C key="m">Invalid regular expression: /(abc/g: Unterminated group</C>],
            [<C key="i">flags gx</C>, <C key="m">{"Invalid flags supplied to RegExp constructor 'gx'"}</C>],
          ]}
        />
        <P>
          Le message vient du navigateur, donc Firefox et Safari le formulent autrement. Quelques
          autres points à connaître :
        </P>
        <List>
          <Item>
            <strong>Les groupes nommés sont numérotés.</strong>{" "}
            <C>{"(?<year>\\d{4})-(?<month>\\d{2})"}</C> sur <C>v2024-05 and 2025-11</C> liste{" "}
            <C>$1=&quot;2024&quot;, $2=&quot;05&quot;</C> ; les noms ne sont pas affichés.
          </Item>
          <Item>
            <strong>Les groupes qui n&apos;ont pas participé</strong> sont marqués{" "}
            <C>(non capturé)</C> : <C>(a)(b)?</C> sur <C>a ab</C> donne{" "}
            <C>$1=&quot;a&quot;, $2 (non capturé)</C> pour la première correspondance et{" "}
            <C>$1=&quot;a&quot;, $2=&quot;b&quot;</C> pour la seconde. Un groupe qui a reconnu
            une chaîne vide s&apos;affiche comme <C>&quot;&quot;</C>, donc les deux cas restent
            distincts.
          </Item>
          <Item>
            <strong>Échappez une seule fois.</strong> Tapez le motif comme vous le feriez entre
            slashs : <C>\d+</C>, et non le <C>\\d+</C> doublé dont vous avez besoin dans une
            chaîne du code source.
          </Item>
          <Item>
            <strong>Les correspondances vides sont listées.</strong> Les motifs qui peuvent ne
            rien reconnaître, comme <C>a*</C> ou <C>^</C>, reconnaissent aussi la chaîne vide
            entre les caractères. L&apos;outil avance d&apos;un caractère après chaque
            correspondance vide, comme le fait <C>String.prototype.matchAll</C>, donc <C>a*</C>{" "}
            sur <C>baac</C> donne 4 correspondances : <C>&quot;&quot;</C> en 0,{" "}
            <C>&quot;aa&quot;</C> en 1, <C>&quot;&quot;</C> en 3 et <C>&quot;&quot;</C> en 4. Avec{" "}
            <C>u</C> ou <C>v</C>, il avance d&apos;un point de code entier, donc un emoji
            n&apos;est jamais coupé.
          </Item>
          <Item>
            <strong>Les résultats longs sont plafonnés.</strong> Le nombre couvre toutes les
            correspondances, mais seules les 1 000 premières sont listées et copiées, avec une
            note qui le signale.
          </Item>
        </List>
      </Section>

      <Section title="Motifs pour les données Web3">
        <P>
          Une façon rapide d&apos;extraire des valeurs hex de logs, de traces ou de pages
          d&apos;explorer est une classe de caractères de longueur fixe.{" "}
          <C>0x[0-9a-fA-F]{"{40}"}</C> trouve les adresses EVM :
        </P>
        <Pre label="Chaîne de test">{`
to 0x52908400098527886E0F7030069857D2E4169EE7 ok
`}</Pre>
        <Pre label="Correspondances (1)">{`
Correspondance 1: "0x52908400098527886E0F7030069857D2E4169EE7"
Position : 3
`}</Pre>
        <P>
          Utilisez <C>{"0x[0-9a-fA-F]{64}"}</C> pour les hashs de transaction et les storage
          slots, et <C>{"0x[0-9a-fA-F]{8}"}</C> pour les sélecteurs de fonction. Une regex ne
          vérifie que la forme : pour vérifier le checksum d&apos;une adresse, utilisez
          l&apos;<ToolLink id="address-checksum" locale="fr">outil de checksum d&apos;adresse</ToolLink>.
        </P>
      </Section>

      <Section title="Outils associés et confidentialité">
        <P>
          Besoin d&apos;un motif de départ pour des e-mails, des URL ou des dates ? Le{" "}
          <ToolLink id="regex-generator" locale="fr">générateur de regex</ToolLink> construit les
          plus courants avec une explication. Pour nettoyer les lignes reconnues, triez-les et
          dédoublonnez-les avec le{" "}
          <ToolLink id="line-sorter" locale="fr">trieur de lignes</ToolLink>.
        </P>
        <P>
          Les motifs et les chaînes de test sont évalués par le moteur JavaScript de votre
          navigateur. L&apos;outil n&apos;effectue aucune requête réseau avec eux et ne stocke
          rien, vous pouvez donc tester sur de vraies lignes de log.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Quelle variante de regex ce testeur utilise-t-il ?",
      answer:
        "JavaScript. Le motif est compilé avec le RegExp du navigateur, donc la syntaxe, les flags et les messages d'erreur sont les mêmes que dans le JavaScript du navigateur et dans Node.js. Le lookbehind, les groupes nommés et les échappements de propriété Unicode fonctionnent dans les navigateurs actuels.",
    },
    {
      question: "Pourquoi ma regex ne trouve-t-elle que la première correspondance ?",
      answer:
        "Le flag g manque. Sans g, seule la première correspondance est listée. Le champ Flags commence avec g, vérifiez donc qu'il n'a pas été retiré.",
    },
    {
      question: "Comment faire correspondre plusieurs lignes ?",
      answer:
        "Ajoutez m pour que ^ et $ correspondent au début et à la fin de chaque ligne, et ajoutez s pour que le point reconnaisse aussi les sauts de ligne.",
    },
    {
      question: "Que signifie Position dans les résultats ?",
      answer:
        "C'est l'index, à partir de zéro, du premier caractère de la correspondance dans la chaîne de test. La position 0 est le tout premier caractère.",
    },
    {
      question: "Mes chaînes de test sont-elles envoyées à un serveur ?",
      answer:
        "Non. La correspondance s'exécute dans votre navigateur avec son propre moteur regex, et l'outil n'envoie ni ne stocke ce que vous tapez.",
    },
  ],
};
