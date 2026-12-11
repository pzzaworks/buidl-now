import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/escape-unescape-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Échapper et déséchapper des chaînes pour JSON et JavaScript",
  features: [
    "Mode chaîne JSON : un résultat accepté par JSON.parse, apostrophes laissées telles quelles",
    "Mode chaîne JavaScript : un résultat qui fonctionne dans les littéraux '...' ou \"...\"",
    "Déséchapper est l'inverse exact d'Échapper, donc chaque chaîne fait l'aller-retour sans perte",
    "Déséchappe \\uXXXX dans les deux modes, plus \\xHH, \\u{...} et \\0 en mode JavaScript",
    "Erreur claire avec la position d'une séquence d'échappement invalide",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Échapper ou déséchapper une chaîne">
        <P>
          Choisissez <strong>Chaîne JSON</strong> ou <strong>Chaîne JavaScript</strong> en haut,
          collez du texte dans <strong>Texte d&apos;entrée</strong>, puis appuyez sur{" "}
          <strong>Échapper</strong> pour transformer les caractères spéciaux en séquences avec
          barre oblique inverse, ou sur <strong>Déséchapper</strong> pour retransformer ces
          séquences en vrais caractères. Le résultat apparaît dans <strong>Sortie</strong> avec
          un bouton de copie. Changer de mode efface le résultat ; <strong>Réinitialiser</strong>{" "}
          vide les deux champs.
        </P>
        <P>
          L&apos;échappement est nécessaire avant de placer du texte dans une chaîne entre
          guillemets : une ligne de log dans une fixture JSON, un message sur plusieurs lignes
          dans une constante JavaScript ou un chemin Windows dans une valeur de configuration. Le
          déséchappement fait l&apos;inverse, quand vous copiez une chaîne depuis un fichier JSON,
          du code source ou un log et voulez la lire avec ses vrais sauts de ligne.
        </P>
        <Pre label="Texte d'entrée">{`
He said "hi"
	it's C:\\temp
`}</Pre>
        <Pre label="Sortie (Chaîne JSON, Échapper)">{`
He said \\"hi\\"\\n\\tit's C:\\\\temp
`}</Pre>
        <Pre label="Sortie (Chaîne JavaScript, Échapper)">{`
He said \\"hi\\"\\n\\tit\\'s C:\\\\temp
`}</Pre>
        <P>
          Le saut de ligne est devenu <C>\n</C>, la tabulation <C>\t</C>, les guillemets doubles
          ont reçu une barre oblique inverse et la barre oblique inverse unique du chemin a été
          doublée. Seul le mode JavaScript échappe l&apos;apostrophe : JSON n&apos;a pas
          d&apos;échappement <C>\&apos;</C>, et un parseur JSON le rejette.
        </P>
      </Section>

      <Section title="Les deux modes">
        <Table
          caption="Ce qu'échappe chaque mode"
          head={["Caractère", "Chaîne JSON", "Chaîne JavaScript"]}
          rows={[
            ["Barre oblique inverse", <C key="j">\\</C>, <C key="s">\\</C>],
            ["Guillemet double", <C key="j">\&quot;</C>, <C key="s">\&quot;</C>],
            ["Apostrophe", "inchangée", <C key="s">\&apos;</C>],
            ["Saut de ligne, retour chariot, tabulation", <C key="j">\n \r \t</C>, <C key="s">\n \r \t</C>],
            ["Retour arrière, saut de page", <C key="j">\b \f</C>, <C key="s">\b \f</C>],
            ["Tabulation verticale", <C key="j">\u000b</C>, <C key="s">\v</C>],
            ["Autres caractères de contrôle, comme U+0001", <C key="j">\u0001</C>, <C key="s">\x01</C>],
            ["Séparateurs de ligne et de paragraphe (U+2028, U+2029)", "inchangés", <C key="s">\u2028 \u2029</C>],
          ]}
        />
        <P>
          Le mode JSON suit la{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc8259#section-7">RFC 8259</Ext> et donne le
          même résultat que <C>JSON.stringify</C> sans les guillemets qui l&apos;entourent. Le
          mode JavaScript suit les règles des littéraux de chaîne d&apos;
          <Ext href="https://tc39.es/ecma262/#sec-literals-string-literals">ECMAScript</Ext>, et
          son résultat fonctionne entre apostrophes comme entre guillemets doubles. Dans les deux
          modes, tous les autres caractères passent sans modification :{" "}
          <C>café 🚀 `tick`</C> s&apos;échappe en exactement le même texte. Pour les template
          literals, les backticks et <C>{"${"}</C> ne sont pas échappés.
        </P>
      </Section>

      <Section title="Déséchapper">
        <P>
          Déséchapper lit le texte une seule fois de gauche à droite, donc une barre oblique
          inverse échappée forme toujours une seule unité. C&apos;est ce qui en fait l&apos;inverse
          exact d&apos;Échapper : <C>C:\new</C> s&apos;échappe en <C>C:\\new</C>, et déséchapper{" "}
          <C>C:\\new</C> redonne <C>C:\new</C>, pas un saut de ligne. Les vrais sauts de ligne et
          les autres caractères non échappés de l&apos;entrée sont conservés.
        </P>
        <Pre label="Texte d'entrée (Déséchapper)">{`
Line 1\\nLine 2\\t\\"quoted\\"
`}</Pre>
        <Pre label="Sortie">{`
Line 1
Line 2	"quoted"
`}</Pre>
        <P>
          Les deux modes décodent <C>\uXXXX</C>, donc <C>caf\u00e9</C> devient <C>café</C> et la
          paire de substitution <C>\ud83d\ude80</C> devient <C>🚀</C>. Le mode JavaScript accepte
          aussi <C>\xHH</C>, <C>{"\\u{...}"}</C>, <C>\v</C>, <C>\0</C> et <C>\&apos;</C> :{" "}
          <C>{"\\x41 \\u00e9 \\u{1F680}"}</C> devient <C>A é 🚀</C>.
        </P>
        <P>
          Une séquence que la syntaxe choisie ne définit pas est signalée avec sa position au
          lieu d&apos;être devinée. En mode JSON, <C>\x41</C> affiche{" "}
          <C>Séquence d’échappement invalide \x à la position 1.</C> et <C>{"it\\'s"}</C>{" "}
          affiche <C>Séquence d’échappement invalide \&apos; à la position 3.</C> Il en va de
          même pour un <C>\u00e</C> incomplet, une barre oblique inverse isolée à la fin et les
          anciens échappements octaux comme <C>\1</C> en mode JavaScript.
        </P>
      </Section>

      <Section title="Limites">
        <List>
          <Item>
            <strong>Le texte non ASCII n&apos;est pas échappé.</strong> Les deux modes gardent les
            lettres accentuées et les emoji tels quels, ce qui est valide en JSON et en JavaScript
            UTF-8. Utilisez{" "}
            <ToolLink id="unicode-escape" locale="fr">l&apos;encodeur d&apos;échappement Unicode</ToolLink>{" "}
            pour les transformer en séquences <C>\uXXXX</C>.
          </Item>
          <Item>
            <strong>Pas pour le HTML ni les URL.</strong> Les échappements par barre oblique
            inverse ne signifient rien pour un navigateur. Pour le balisage, utilisez{" "}
            <ToolLink id="html-encoder" locale="fr">l&apos;encodeur HTML</ToolLink>, et pour les
            chaînes de requête, <ToolLink id="url-encoder" locale="fr">l&apos;encodeur URL</ToolLink>.
          </Item>
        </List>
      </Section>

      <Section title="Outils associés">
        <P>
          Pour vérifier qu&apos;un document JSON contenant des chaînes échappées est valide,
          collez-le dans le <ToolLink id="json-formatter" locale="fr">formateur JSON</ToolLink>.
          Pour examiner les octets bruts d&apos;une chaîne, caractères invisibles compris,
          convertissez-la avec <ToolLink id="hex-text" locale="fr">hex vers texte</ToolLink>, et
          pour encoder une chaîne entière en vue de son transport, utilisez{" "}
          <ToolLink id="base64-text" locale="fr">Texte Base64</ToolLink>.
        </P>
      </Section>

      <Section title="Confidentialité">
        <P>
          L&apos;échappement et le déséchappement s&apos;exécutent dans votre navigateur.
          L&apos;outil n&apos;envoie ni n&apos;enregistre votre texte, donc les lignes de log et
          les valeurs de configuration contenant des détails internes restent sur votre
          appareil.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment échapper une chaîne pour JSON ?",
      answer:
        "Choisissez Chaîne JSON, collez le texte dans Texte d'entrée et appuyez sur Échapper. Les barres obliques inverses sont doublées, les guillemets doubles reçoivent une barre oblique inverse et les caractères de contrôle comme les sauts de ligne deviennent \\n ou \\uXXXX. Les apostrophes restent telles quelles, donc le résultat est valide dans une chaîne JSON.",
    },
    {
      question: "Comment échapper une chaîne pour JavaScript ?",
      answer:
        "Choisissez Chaîne JavaScript et appuyez sur Échapper. Les barres obliques inverses, les deux types de guillemets et les caractères de contrôle sont échappés, donc le résultat fonctionne dans un littéral de chaîne entre apostrophes ou entre guillemets doubles.",
    },
    {
      question: "Comment transformer \\n en vrais sauts de ligne ?",
      answer:
        "Collez le texte échappé et appuyez sur Déséchapper. Chaque séquence d'échappement est remplacée par le caractère qu'elle représente, et une barre oblique inverse échappée suivie de n reste une barre oblique inverse suivie de la lettre n.",
    },
    {
      question: "Pourquoi Déséchapper signale-t-il une séquence d'échappement invalide ?",
      answer:
        "Le texte contient une séquence avec barre oblique inverse que le mode choisi ne définit pas, comme \\x41 ou \\' en mode JSON. Passez à Chaîne JavaScript si le texte provient de code source JavaScript, ou corrigez la séquence à la position indiquée.",
    },
  ],
};
