import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every escaped and decoded value below is asserted in
// src/tools/__tests__/unicode-escape-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Échappement et déséchappement Unicode : \\u, \\U, CSS et HTML",
  features: [
    "Échappe du texte en séquences JavaScript \\uXXXX, Python \\u / \\U, CSS \\XXXX ou HTML &#x...;",
    "Décode ces quatre mêmes formats en texte",
    "Gère les emoji et les autres caractères au-delà de U+FFFF, sous forme de paires de substitution en JavaScript",
    "Option pour échapper chaque caractère, ASCII compris",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Échapper ou déséchapper du texte Unicode">
        <P>
          Choisissez <strong>Encoder</strong> ou <strong>Décoder</strong>, sélectionnez un{" "}
          <strong>Format d&apos;échappement</strong> (<strong>JavaScript</strong>,{" "}
          <strong>Python</strong>, <strong>CSS</strong> ou <strong>HTML</strong>), collez votre
          texte et cliquez sur le bouton <strong>Encoder</strong> ou <strong>Décoder</strong> sous
          la saisie. La ligne sous les boutons de format indique la syntaxe du format
          sélectionné. Le résultat apparaît dans <strong>Sortie échappée</strong> ou{" "}
          <strong>Texte décodé</strong> avec un bouton de copie.
        </P>
        <P>
          À l&apos;encodage, les caractères ASCII imprimables (de l&apos;espace à <C>~</C>, U+0020
          à U+007E) restent tels quels et tout le reste est échappé, y compris les sauts de ligne
          et les tabulations. Cochez{" "}
          <strong>Encoder tous les caractères (y compris ASCII)</strong> pour échapper chaque
          caractère.
        </P>
        <Table
          caption="Le texte café 😀 suivi d'un saut de ligne, échappé dans chaque format"
          head={["Format", "Sortie échappée"]}
          rows={[
            ["JavaScript", <C key="o">{"caf\\u00e9 \\ud83d\\ude00\\u000a"}</C>],
            ["Python", <C key="o">{"caf\\u00e9 \\U0001f600\\u000a"}</C>],
            ["CSS", <C key="o">{"caf\\e9  \\1f600 \\a "}</C>],
            ["HTML", <C key="o">{"caf&#xe9; &#x1f600;&#xa;"}</C>],
          ]}
        />
        <P>
          Avec l&apos;option d&apos;encodage de tous les caractères cochée, <C>Hi!</C> devient{" "}
          <C>{"\\u0048\\u0069\\u0021"}</C> en JavaScript, <C>{"\\48 \\69 \\21 "}</C> en CSS et{" "}
          <C>{"&#x48;&#x69;&#x21;"}</C> en HTML.
        </P>
      </Section>

      <Section title="Les quatre formats">
        <List>
          <Item>
            <strong>JavaScript</strong> : <C>{"\\u"}</C> suivi d&apos;exactement quatre
            chiffres hex, la syntaxe des{" "}
            <Ext href="https://tc39.es/ecma262/#sec-literals-string-literals">
              littéraux de chaîne ECMAScript
            </Ext>{" "}
            et des chaînes JSON (
            <Ext href="https://www.rfc-editor.org/rfc/rfc8259#section-7">RFC 8259</Ext>). Un
            caractère au-delà de U+FFFF ne tient pas sur quatre chiffres, il est donc écrit sous
            forme de sa paire de substitution UTF-16 : 😀 (U+1F600) devient{" "}
            <C>{"\\ud83d\\ude00"}</C>.
          </Item>
          <Item>
            <strong>Python</strong> : <C>{"\\u"}</C> avec quatre chiffres pour le plan
            multilingue de base et <C>{"\\U"}</C> avec huit chiffres au-delà, comme décrit dans les{" "}
            <Ext href="https://docs.python.org/3/reference/lexical_analysis.html#escape-sequences">
              séquences d&apos;échappement de Python
            </Ext>
            . 😀 devient <C>{"\\U0001f600"}</C>.
          </Item>
          <Item>
            <strong>CSS</strong> : une barre oblique inverse et un à six chiffres hex, suivis
            d&apos;un espace qui termine l&apos;échappement, selon{" "}
            <Ext href="https://www.w3.org/TR/css-syntax-3/#escaping">CSS Syntax Level 3</Ext>. Cet
            espace fait partie de l&apos;échappement et n&apos;est pas affiché. Dans{" "}
            <C>café 😀</C>, l&apos;échappement <C>{"\\e9"}</C> est donc suivi de deux espaces dans
            la sortie de l&apos;outil : l&apos;un termine l&apos;échappement et l&apos;autre
            est l&apos;espace du texte.
          </Item>
          <Item>
            <strong>HTML</strong> : une référence numérique de caractère hexadécimale,{" "}
            <C>{"&#x"}</C>, le point de code et <C>;</C>, telle que définie dans le{" "}
            <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#character-references">
              standard HTML
            </Ext>
            .
          </Item>
        </List>
        <P>
          Les quatre formats écrivent les chiffres hex en minuscules à l&apos;encodage et
          acceptent les deux casses au décodage.
        </P>
      </Section>

      <Section title="Ce que le décodage accepte">
        <Table
          caption="Exemples de décodage"
          head={["Format", "Entrée échappée", "Texte décodé"]}
          rows={[
            ["JavaScript", <C key="i">{"\\u0048\\u0069 \\ud83d\\ude00"}</C>, <C key="o">Hi 😀</C>],
            ["Python", <C key="i">{"\\U0001f600 caf\\u00e9"}</C>, <C key="o">😀 café</C>],
            ["CSS", <C key="i">{"caf\\e9 \\1F600 !"}</C>, <C key="o">café😀!</C>],
            ["HTML", <C key="i">{"&#x48;&#105; &#x1F600;"}</C>, <C key="o">Hi 😀</C>],
          ]}
        />
        <P>
          Les paires de substitution d&apos;une saisie JavaScript sont recombinées en un seul
          caractère. Le mode HTML lit les références hexadécimales (<C>{"&#x48;"}</C>) comme
          décimales (<C>{"&#105;"}</C>). Tout ce que le format sélectionné ne reconnaît pas reste
          inchangé :
        </P>
        <List>
          <Item>
            Les formes JavaScript <C>{"\\u{1F600}"}</C> et <C>{"\\x41"}</C>, ainsi que les
            échappements comme <C>{"\\n"}</C>.
          </Item>
          <Item>
            Les échappements nommés de Python comme <C>{"\\N{BULLET}"}</C>.
          </Item>
          <Item>
            Les entités HTML nommées comme <C>{"&amp;"}</C> ou <C>{"&eacute;"}</C> ; utilisez
            le <ToolLink id="html-encoder" locale="fr">décodeur d&apos;entités HTML</ToolLink> pour
            les plus courantes.
          </Item>
        </List>
        <P>
          Une séquence qui désigne un point de code au-delà de U+10FFFF, comme l&apos;échappement
          CSS <C>{"\\110000"}</C>, ne peut pas être décodée et la sortie affiche{" "}
          <C>Erreur : entrée invalide</C>.
        </P>
      </Section>

      <Section title="Usages typiques">
        <List>
          <Item>
            <strong>Trouver des caractères invisibles.</strong> Encodez une chaîne qui refuse de
            correspondre et une espace de largeur nulle apparaît sous la forme{" "}
            <C>{"\\u200b"}</C>, une espace insécable sous la forme <C>{"\\u00a0"}</C>.
          </Item>
          <Item>
            <strong>Fichiers source uniquement en ASCII.</strong> Certains outils de build, les
            fichiers properties de Java et d&apos;anciens systèmes exigent que le texte non ASCII
            soit écrit sous forme d&apos;échappements <C>{"\\uXXXX"}</C>.
          </Item>
          <Item>
            <strong>Icônes et contenu CSS.</strong> Les polices d&apos;icônes et la propriété{" "}
            <C>content</C> désignent souvent les caractères par leur point de code, comme{" "}
            <C>{'content: "\\2192"'}</C> pour →.
          </Item>
          <Item>
            <strong>Lire des logs et du JSON.</strong> Les sérialiseurs échappent souvent le texte
            non ASCII ; décodez-le pour lire l&apos;original.
          </Item>
        </List>
        <P>
          L&apos;encodage n&apos;échappe que les caractères hors de l&apos;ASCII imprimable. Il
          n&apos;échappe ni les guillemets ni les barres obliques inverses, donc la sortie
          n&apos;est pas à elle seule un littéral de chaîne complet ; pour cela, utilisez
          aussi l&apos;
          <ToolLink id="escape-unescape" locale="fr">outil d&apos;échappement et de déséchappement</ToolLink>.
        </P>
      </Section>

      <Section title="Confidentiel par défaut">
        <P>
          L&apos;échappement et le déséchappement s&apos;exécutent dans votre navigateur.
          L&apos;outil n&apos;envoie rien sur le réseau et ne stocke rien.
        </P>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            <ToolLink id="url-encoder" locale="fr">Encodeur URL</ToolLink> pour les octets UTF-8
            encodés en pourcentage.
          </Item>
          <Item>
            <ToolLink id="punycode" locale="fr">Convertisseur Punycode</ToolLink> pour les noms de
            domaine internationalisés.
          </Item>
          <Item>
            <ToolLink id="hex-text" locale="fr">Texte vers hex</ToolLink> et{" "}
            <ToolLink id="binary-text" locale="fr">texte vers binaire</ToolLink> pour des vues au
            niveau de l&apos;octet.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment convertir du texte en séquences d'échappement \\u ?",
      answer:
        "Choisissez Encoder et le format JavaScript, collez le texte et cliquez sur Encoder. Les caractères hors de l'ASCII imprimable deviennent \\uXXXX, par exemple é devient \\u00e9.",
    },
    {
      question: "Comment les emoji sont-ils échappés en JavaScript ?",
      answer:
        "Sous forme de paire de substitution UTF-16 composée de deux échappements \\u, car \\u prend exactement quatre chiffres hex. 😀 (U+1F600) devient \\ud83d\\ude00. En Python, c'est \\U0001f600.",
    },
    {
      question: "Comment décoder \\u0048\\u0069 ?",
      answer:
        "Choisissez Décoder et le format JavaScript ou Python, collez le texte échappé et cliquez sur Décoder. \\u0048\\u0069 se décode en Hi.",
    },
    {
      question: "Pourquoi la sortie CSS contient-elle un espace après chaque échappement ?",
      answer:
        "En CSS, un échappement hex peut compter jusqu'à six chiffres, et un seul espace après lui le termine. Cet espace fait partie de l'échappement et n'est pas affiché sur la page.",
    },
  ],
};
