import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// A-M pair with N-Z: each row reads both ways, because ROT13 is its own inverse.
const alphabetRows = Array.from(alphabet.slice(0, 13), (letter, index) => {
  const partner = alphabet[index + 13];
  return [letter, partner, partner, letter];
});

export const guide: ToolGuide = {
  heading: "Décodeur et encodeur ROT13",
  features: [
    "Décode du texte ROT13",
    "Encode du texte avec ROT13",
    "Conserve les majuscules et les minuscules",
    "Laisse inchangés les chiffres, la ponctuation, les espaces et les sauts de ligne",
    "Copie du résultat en un clic",
  ],
  body: (
    <>
      <Section title="Décoder ou encoder en ROT13">
        <P>
          Collez votre texte et cliquez sur <strong>Convertir (ROT13)</strong>. Le même bouton
          décode et encode, car appliquer ROT13 deux fois redonne le texte d&apos;origine :{" "}
          <C>Uryyb</C> devient <C>Hello</C>, et <C>Hello</C> devient <C>Uryyb</C>.
        </P>
        <P>
          Seules les 26 lettres latines A-Z et a-z bougent. Chacune est décalée de 13 places et
          garde sa casse. Les chiffres, la ponctuation, les espaces et les sauts de ligne restent
          exactement à leur place, tout comme les lettres accentuées et les autres écritures :{" "}
          <C>café</C> devient <C>pnsé</C>. La conversion s&apos;exécute dans votre navigateur ;
          l&apos;outil n&apos;envoie ni ne stocke votre texte.
        </P>
      </Section>

      <Section title="Comment fonctionne ROT13">
        <P>
          ROT13 signifie « rotation de 13 places ». Écrivez l&apos;alphabet en cercle et remplacez
          chaque lettre par celle qui se trouve 13 pas plus loin. Comme l&apos;alphabet compte 26
          lettres, 13 correspond exactement à la moitié du cercle, donc A et N s&apos;échangent, B
          et O s&apos;échangent, et ainsi de suite :
        </P>
        <Table
          caption="Table de substitution ROT13"
          head={["Lettre", "Devient", "Lettre", "Devient"]}
          rows={alphabetRows}
        />
        <P>
          Les minuscules suivent la même table. Un exemple détaillé : <C>Hello, World!</C>{" "}
          devient <C>Uryyb, Jbeyq!</C>. H passe à U, e à r, les deux l à y, o à b, et la virgule,
          l&apos;espace et le point d&apos;exclamation sont recopiés sans changement.
        </P>
      </Section>

      <Section title="Comment reconnaître un texte en ROT13">
        <P>ROT13 conserve la longueur des mots, les espaces et la ponctuation, donc un texte anglais ressemble toujours à des phrases, juste avec une orthographe bizarre. Cherchez ces indices :</P>
        <List>
          <Item>
            Des mots courts qui reviennent : <C>gur</C> (the), <C>naq</C> (and), <C>vf</C> (is),{" "}
            <C>bs</C> (of), <C>gb</C> (to). Une ligne comme <C>Gur dhvpx oebja sbk</C> se décode
            en <C>The quick brown fox</C>.
          </Item>
          <Item>Le nom lui-même encodé : <C>EBG13</C> est ROT13.</Item>
          <Item>
            Des nombres et des symboles qui ont du sens alors que les lettres n&apos;en ont pas,
            comme une date, un prix ou une structure d&apos;URL autour de mots illisibles.
          </Item>
          <Item>
            Des lettres doublées à des endroits étranges : le « ll » anglais devient <C>yy</C> et
            « ee » devient <C>rr</C>.
          </Item>
        </List>
        <P>
          En cas de doute, convertissez-le une fois. Un vrai texte ROT13 devient immédiatement
          lisible ; tout le reste reste brouillé.
        </P>
      </Section>

      <Section title="ROT13, chiffre de César et ROT47">
        <P>
          ROT13 est un chiffre de César avec un décalage fixe de 13. Un{" "}
          <Ext href="https://en.wikipedia.org/wiki/Caesar_cipher">chiffre de César</Ext> général
          peut utiliser n&apos;importe quel décalage de 1 à 25, et le décodage demande alors le
          décalage inverse. Seul 13 est son propre inverse, c&apos;est pourquoi un seul bouton
          suffit ici.
        </P>
        <P>
          ROT47 fait tourner les 94 caractères ASCII imprimables de <C>!</C> (33) à <C>~</C> (126)
          de 47 places, donc les chiffres et la ponctuation changent aussi. ROT5 ne fait tourner
          que les chiffres 0-9 de 5, et ROT18 combine ROT13 pour les lettres et ROT5 pour les
          chiffres. Cet outil fait uniquement du ROT13 : il laisse les chiffres et les symboles
          tels quels.
        </P>
      </Section>

      <Section title="ROT13 est-il un chiffrement ?">
        <P>
          Non. Il n&apos;y a pas de clé, et n&apos;importe qui peut l&apos;inverser en une étape,
          donc ROT13 n&apos;apporte aucune confidentialité. Il cache le texte d&apos;un coup
          d&apos;œil rapide, et c&apos;est à cela qu&apos;il sert : spoilers et chutes de blagues
          sur Usenet, indices d&apos;énigmes et de géocaches, et défis d&apos;échauffement dans
          les compétitions CTF.
        </P>
        <P>
          Pour protéger des données, utilisez un vrai chiffrement issu d&apos;une bibliothèque
          éprouvée. Pour calculer l&apos;empreinte de données ou les comparer sans les stocker,
          utilisez un hash, par exemple avec le{" "}
          <ToolLink id="hash-generator" locale="fr">générateur de hash</ToolLink>. Pour
          d&apos;autres encodages ludiques, essayez le{" "}
          <ToolLink id="morse-code" locale="fr">traducteur de code Morse</ToolLink> ou le{" "}
          <ToolLink id="binary-text" locale="fr">décodeur binaire</ToolLink>.
        </P>
      </Section>

      <Section title="Exemples">
        <Table
          caption="Exemples ROT13"
          head={["Cas", "Entrée", "Sortie"]}
          rows={[
            ["Texte simple", <C key="i">Hello World</C>, <C key="o">Uryyb Jbeyq</C>],
            ["Avec des chiffres et des symboles", <C key="i">Test123!</C>, <C key="o">Grfg123!</C>],
            ["Une double conversion redonne l'original", <C key="i">ABC</C>, <C key="o">NOP → ABC</C>],
          ]}
        />
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment décoder du ROT13 ?",
      answer:
        "Collez le texte ROT13 et cliquez sur Convertir (ROT13). Décoder et encoder sont la même opération, donc la sortie est le texte d'origine : par exemple, Uryyb, Jbeyq! devient Hello, World!.",
    },
    {
      question: "Pourquoi deux chiffrements ROT13 s'annulent-ils ?",
      answer:
        "L'alphabet compte 26 lettres et ROT13 décale de 13, donc deux décalages font 26, un tour complet qui ramène à la lettre de départ. ROT13 est donc son propre inverse.",
    },
    {
      question: "Quelle est la différence entre ROT13 et le chiffre de César ?",
      answer:
        "ROT13 est un chiffre de César dont le décalage est fixé à 13. Un chiffre de César peut utiliser n'importe quel décalage, et seul un décalage de 13 se décode avec la même étape que celle qui l'a encodé.",
    },
    {
      question: "Comment reconnaître un texte en ROT13 ?",
      answer:
        "Cherchez des longueurs de mots et une ponctuation normales avec une orthographe bizarre, et des mots courants comme gur (the), naq (and) et vf (is). Le convertir une fois suffit à trancher : un vrai texte ROT13 devient lisible.",
    },
    {
      question: "ROT13 est-il sûr ?",
      answer:
        "Non. Il n'a pas de clé et n'importe qui peut l'inverser instantanément. Utilisez-le pour cacher des spoilers ou des réponses d'énigmes, jamais pour protéger des mots de passe ou des données privées.",
    },
    {
      question: "Qu'est-ce que ROT47 ?",
      answer:
        "ROT47 fait tourner les 94 caractères ASCII imprimables de ! à ~ de 47 places, donc les chiffres et les symboles changent en plus des lettres. Cet outil applique uniquement ROT13 et laisse les chiffres et les symboles inchangés.",
    },
  ],
};
