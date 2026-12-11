import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every reversed output and count below is asserted in
// src/tools/__tests__/reverse-string-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Inverser une chaîne : retourner un texte en ligne",
  features: [
    "Inverse le texte caractère par caractère pendant la saisie",
    "Les emoji, drapeaux et lettres accentuées restent intacts",
    "Fonctionne sur du texte multiligne",
    "Renvoie le texte inversé dans l'entrée",
    "Nombre de caractères et de mots de l'entrée",
    "Copie du texte inversé en un clic",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Inverser n'importe quel texte">
        <P>
          Tapez ou collez votre texte dans <strong>Texte d&apos;entrée</strong> et la version
          inversée apparaît dans <strong>Texte inversé</strong> pendant la saisie, avec un bouton
          de copie. Il n&apos;y a aucun bouton à cliquer. Sous les deux champs,{" "}
          <strong>Caractères</strong> et <strong>Mots</strong> affichent les compteurs de
          l&apos;entrée.
        </P>
        <Pre label="Texte d'entrée → Texte inversé">{`Hello, World!
!dlroW ,olleH`}</Pre>
        <P>
          Ici, <strong>Caractères</strong> affiche 13 et <strong>Mots</strong> affiche 2. Les mots
          sont comptés comme des suites de texte séparées par des espaces, des tabulations ou des
          sauts de ligne, donc la ponctuation fait partie du mot qu&apos;elle touche.
        </P>
        <List>
          <Item>
            <strong>Inverser entrée/sortie</strong> copie le texte inversé dans l&apos;entrée, ce
            qui l&apos;inverse à nouveau. Échanger <C>stressed</C> donne <C>desserts</C> dans
            l&apos;entrée et de nouveau <C>stressed</C> dans la sortie. Le bouton est désactivé
            tant qu&apos;il n&apos;y a rien à échanger.
          </Item>
          <Item>
            <strong>Réinitialiser</strong> vide l&apos;entrée, et avec elle la sortie et les
            compteurs.
          </Item>
        </List>
      </Section>

      <Section title="Ce qui est inversé">
        <P>
          Toute l&apos;entrée est inversée comme une seule chaîne, espaces, ponctuation et sauts
          de ligne compris. L&apos;ordre des lignes s&apos;inverse donc en même temps que les
          lettres qu&apos;elles contiennent, et l&apos;ordre des mots aussi. L&apos;outil
          n&apos;inverse pas l&apos;ordre des mots en gardant chaque mot lisible.
        </P>
        <Table
          caption="Exemples de texte inversé"
          head={["Texte d'entrée", "Texte inversé", "Remarque"]}
          rows={[
            [<C key="i">Hello, World!</C>, <C key="o">!dlroW ,olleH</C>, "La ponctuation et les espaces bougent aussi"],
            [<C key="i">never odd or even</C>, <C key="o">neve ro ddo reven</C>, "Un palindrome : mêmes lettres, les espaces tombent ailleurs"],
            [<C key="i">stressed</C>, <C key="o">desserts</C>, "Un anacyclique : un autre mot à l'envers"],
            [<C key="i">first / second (two lines)</C>, <C key="o">dnoces / tsrif</C>, "La deuxième ligne passe en premier"],
            [<C key="i">0x1234</C>, <C key="o">4321x0</C>, "Inversé par caractère, pas par octet"],
          ]}
        />
        <P>
          La dernière ligne compte pour les données hex. Inverser <C>0x1234</C> caractère par
          caractère donne <C>4321x0</C>, ce qui n&apos;est pas une inversion d&apos;octets : les
          octets <C>12 34</C> dans l&apos;ordre inverse donnent <C>34 12</C>. Si vous convertissez
          entre big-endian et little-endian, inversez plutôt les octets par paires de chiffres
          hex.
        </P>
      </Section>

      <Section title="Emoji et lettres accentuées">
        <P>
          L&apos;outil inverse des grapheme clusters, les unités qu&apos;un lecteur perçoit comme
          un seul caractère, telles que définies par les règles de{" "}
          <Ext href="https://www.unicode.org/reports/tr29/">segmentation de texte Unicode</Ext>.
          Beaucoup de caractères sont stockés sur plus d&apos;une unité de code, et inverser les
          unités de code brutes les casserait. Garder les clusters entiers signifie :
        </P>
        <List>
          <Item>
            <strong>Les emoji restent intacts.</strong> <C>a😀b</C> s&apos;inverse en{" "}
            <C>b😀a</C>. Les drapeaux, les emoji de famille construits avec des joiners et les
            emoji avec couleur de peau forment chacun un seul cluster, donc{" "}
            <C>🇹🇷 👨‍👩‍👧 👍🏽</C> devient <C>👍🏽 👨‍👩‍👧 🇹🇷</C>.
          </Item>
          <Item>
            <strong>Les accents restent sur leur lettre.</strong> Si <C>café</C> est saisi comme{" "}
            <C>e</C> plus l&apos;accent combinant U+0301, l&apos;accent suit le <C>e</C> et le
            résultat est <C>éfac</C>, comme pour le <C>é</C> précomposé (U+00E9).
          </Item>
          <Item>
            <strong>Caractères compte ce que vous voyez.</strong> Un emoji compte pour 1, donc{" "}
            <C>a😀b</C> affiche 3 et <C>🇹🇷 👨‍👩‍👧 👍🏽</C> affiche 5, espaces compris.
          </Item>
        </List>
        <P>
          Pour faire la même chose dans votre propre code, découpez le texte avec{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
            Intl.Segmenter
          </Ext>{" "}
          au lieu de <C>split(&quot;&quot;)</C> :
        </P>
        <Pre label="JavaScript : inverser par grapheme cluster">{`const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
const reversed = Array.from(segmenter.segment(text), (s) => s.segment)
  .reverse()
  .join("");`}</Pre>
      </Section>

      <Section title="Quand le texte inversé est utile">
        <List>
          <Item>Vérifier si un mot ou une phrase est un palindrome.</Item>
          <Item>Produire des chaînes de test pour des parseurs, des index de recherche et des routines de tri.</Item>
          <Item>Énigmes, jeux de mots et effets simples de texte miroir.</Item>
        </List>
        <P>
          Inverser n&apos;est ni du chiffrement ni de l&apos;obfuscation : n&apos;importe qui peut
          l&apos;annuler avec le même outil.
        </P>
      </Section>

      <Section title="Outils de texte associés">
        <P>
          Pour une autre transformation de lettres simple, essayez le{" "}
          <ToolLink id="rot13" locale="fr">chiffrement ROT13</ToolLink>. Pour voir les unités de
          code et les échappements derrière un emoji ou un accent, utilisez l&apos;
          <ToolLink id="unicode-escape" locale="fr">encodeur d&apos;échappement Unicode</ToolLink>{" "}
          ou l&apos;<ToolLink id="hex-text" locale="fr">encodeur hex</ToolLink>. Pour changer la
          casse, utilisez le{" "}
          <ToolLink id="case-converter" locale="fr">convertisseur de casse</ToolLink>, et pour les
          statistiques de mots, de phrases et de temps de lecture, l&apos;
          <ToolLink id="text-analyzer" locale="fr">analyseur de texte</ToolLink>.
        </P>
      </Section>

      <Section title="Privé par défaut">
        <P>
          Le texte est inversé dans votre navigateur pendant la saisie. L&apos;outil
          n&apos;effectue aucune requête réseau avec votre entrée et ne la stocke pas.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment inverser une chaîne en ligne ?",
      answer:
        "Tapez ou collez votre texte dans Texte d'entrée. La version inversée apparaît immédiatement dans Texte inversé, avec un bouton de copie. Inverser entrée/sortie renvoie le résultat dans l'entrée.",
    },
    {
      question: "L'outil inverse-t-il les mots ou les lettres ?",
      answer:
        "Les lettres. Tout le texte est inversé caractère par caractère, espaces et sauts de ligne compris, donc les lettres de chaque mot et l'ordre des mots sont tous deux retournés.",
    },
    {
      question: "Est-ce que cela fonctionne avec les emoji et les lettres accentuées ?",
      answer:
        "Oui. L'outil inverse des grapheme clusters plutôt que des unités de code UTF-16, donc les emoji, les drapeaux, les couleurs de peau et les lettres avec accents combinants restent intacts. a😀b s'inverse en b😀a, et l'emoji compte pour un seul caractère.",
    },
    {
      question: "Comment vérifier si un mot est un palindrome ?",
      answer:
        "Collez-le et comparez l'entrée avec le texte inversé : racecar s'inverse en racecar. Pour les phrases, retirez d'abord les espaces et la ponctuation et passez tout dans une même casse, car le texte est inversé exactement tel qu'il est écrit, donc never odd or even revient sous la forme neve ro ddo reven.",
    },
  ],
};
