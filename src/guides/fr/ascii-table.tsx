import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Rows, counts and search results below are asserted against the tool in
// src/tools/__tests__/ascii-table-guide.test.tsx.

const controlRows = [
  ["0", "0x00", "NUL", <C key="e">\0</C>, "Terminateur de chaîne en C"],
  ["9", "0x09", "HT", <C key="e">\t</C>, "Tabulation"],
  ["10", "0x0A", "LF", <C key="e">\n</C>, "Fin de ligne sous Linux et macOS"],
  ["13", "0x0D", "CR", <C key="e">\r</C>, "Associé à LF (CR LF) sous Windows et dans les en-têtes HTTP"],
  ["27", "0x1B", "ESC", <C key="e">\x1b</C>, "Commence les séquences de couleur et de curseur du terminal"],
  ["127", "0x7F", "DEL", "", "Suppression"],
];

export const guide: ToolGuide = {
  heading: "Table ASCII : codes décimaux, hexadécimaux, octaux et binaires",
  features: [
    "Les 128 caractères ASCII avec leurs valeurs décimale, hex, octale et binaire sur 8 bits",
    "Noms et abréviations des 33 caractères de contrôle",
    "Recherche par décimal, hex, caractère ou description",
    "Filtre par plage décimale",
    "Affichage des seuls caractères imprimables ou des seuls caractères de contrôle",
  ],
  body: (
    <>
      <Section title="Trouver le code d'un caractère">
        <P>
          La table liste les 128 caractères ASCII, un par ligne, avec les colonnes{" "}
          <strong>Déc</strong>, <strong>Hex</strong>, <strong>Oct</strong>, <strong>Binaire</strong>,{" "}
          <strong>Car</strong> et <strong>Description</strong>. Vous pouvez la restreindre de trois
          façons, combinables entre elles :
        </P>
        <List>
          <Item>
            <strong>Rechercher</strong> compare la valeur décimale, la valeur hex, le caractère et
            les noms des caractères de contrôle, sans tenir compte de la casse. Les valeurs hex,
            octales et binaires avec un préfixe comme <C>0x41</C> sont recherchées exactement.
          </Item>
          <Item>
            <strong>Filtrer par plage (décimal)</strong> conserve les lignes de Début à Fin,
            bornes incluses. De 48 à 57, vous obtenez les dix chiffres.
          </Item>
          <Item>
            <strong>Tous (128)</strong>, <strong>Imprimable (95)</strong> et{" "}
            <strong>Contrôle (33)</strong> basculent entre les groupes de caractères.{" "}
            <strong>Réinitialiser</strong> efface tous les filtres.
          </Item>
        </List>
        <P>
          Une recherche de <C>65</C> renvoie deux lignes, car 65 est à la fois une valeur décimale
          et une valeur hex :
        </P>
        <Table
          caption="Résultat de la recherche pour 65"
          head={["Déc", "Hex", "Oct", "Binaire", "Car", "Description"]}
          rows={[
            ["65", "0x41", "101", "01000001", "A", "Caractère « A »"],
            ["101", "0x65", "145", "01100101", "e", "Caractère « e »"],
          ]}
        />
      </Section>

      <Section title="Astuces de recherche">
        <List>
          <Item>
            <strong>Les nombres avec préfixe sont exacts.</strong> <C>0x41</C> ou <C>\x41</C>{" "}
            (hex), <C>0o101</C> (octal) et <C>0b1000001</C> (binaire) renvoient chacun uniquement
            la ligne de 65, <C>A</C>.
          </Item>
          <Item>
            <strong>Les nombres sans préfixe correspondent n&apos;importe où dans Déc ou Hex.</strong>{" "}
            <C>41</C> trouve à la fois 41 (<C>)</C>) et 0x41 (<C>A</C>).
          </Item>
          <Item>
            <strong>Un caractère isolé trouve ce caractère.</strong> <C>a</C> (ou{" "}
            <C>&apos;a&apos;</C> avec des guillemets) renvoie <C>A</C> et <C>a</C>, car la
            recherche ignore la casse. Un chiffre isolé correspond aussi au code ayant cette valeur
            décimale : <C>5</C> renvoie ENQ (5) et le chiffre <C>5</C> (53).
          </Item>
          <Item>
            <strong>Recherchez les caractères de contrôle par leur nom.</strong> <C>LF</C> trouve
            le saut de ligne (10), <C>del</C> trouve 127, et <C>esc</C> trouve à la fois ESC (27)
            et DLE (16), dont le nom est Data Link Escape. Le libellé Caractère « X » des lignes
            imprimables n&apos;est pas inclus dans la recherche, donc un mot comme{" "}
            <C>character</C> ne trouve rien.
          </Item>
          <Item>
            <strong>Les espaces autour de la requête sont ignorés.</strong> Coller <C> 65 </C>{" "}
            fonctionne comme <C>65</C>.
          </Item>
          <Item>
            <strong>Début doit être inférieur à Fin.</strong> Une plage comme 90 à 65
            n&apos;affiche aucune ligne.
          </Item>
        </List>
      </Section>

      <Section title="Organisation de l'ASCII">
        <P>
          L&apos;ASCII est un code sur 7 bits : 128 valeurs, de 0 à 127, normalisé sous le nom
          ANSI X3.4 et décrit pour l&apos;usage réseau dans{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc20">RFC 20</Ext>. L&apos;outil affiche la
          colonne binaire sur 8 chiffres, car la valeur tient dans un octet dont le bit de poids
          fort est à zéro.
        </P>
        <Table
          caption="Plages ASCII"
          head={["Plage (décimal)", "Hex", "Contenu"]}
          rows={[
            ["0-31 et 127", "0x00-0x1F, 0x7F", "Caractères de contrôle (33)"],
            ["32", "0x20", "Espace, affiché ␣ dans la colonne Car"],
            ["48-57", "0x30-0x39", "Chiffres 0-9"],
            ["65-90", "0x41-0x5A", "Majuscules A-Z"],
            ["97-122", "0x61-0x7A", "Minuscules a-z"],
            ["Reste de 33-126", "", "Ponctuation et symboles"],
          ]}
        />
        <P>Cette organisation a quelques propriétés utiles :</P>
        <List>
          <Item>
            Une lettre majuscule et sa forme minuscule diffèrent de 32 (<C>0x20</C>, un seul
            bit) : <C>A</C> vaut 65 et <C>a</C> vaut 97, donc inverser ce bit change la casse.
          </Item>
          <Item>
            La valeur d&apos;un chiffre est son code moins 48 : <C>7</C> vaut 55.
          </Item>
          <Item>
            Le groupe Imprimable (32 à 126) inclut l&apos;espace. Le groupe Contrôle va de 0 à 31,
            plus 127 (DEL), d&apos;où ses 33 entrées.
          </Item>
        </List>
      </Section>

      <Section title="Les caractères de contrôle que vous rencontrerez">
        <Table
          caption="Caractères de contrôle courants"
          head={["Déc", "Hex", "Nom", "Échappement", "Où vous le voyez"]}
          rows={controlRows}
        />
        <P>
          Les fins de ligne sont la source de problèmes habituelle : un fichier écrit sous Windows
          termine chaque ligne par CR LF (13 10), alors que les outils Unix attendent LF seul. Un{" "}
          <C>\r</C> parasite en fin de ligne casse les scripts shell et les comparaisons de
          chaînes. L&apos;
          <ToolLink id="hex-text" locale="fr">
            encodeur/décodeur hex
          </ToolLink>{" "}
          affiche les octets bruts d&apos;un texte, ce qui permet de repérer les paires{" "}
          <C>0d 0a</C>.
        </P>
      </Section>

      <Section title="L'ASCII dans le code">
        <Pre label="JavaScript">{`
"A".charCodeAt(0);                       // 65
String.fromCharCode(0x41);               // "A"
(65).toString(16);                       // "41"
(65).toString(2).padStart(8, "0");       // "01000001"
String.fromCharCode("g".charCodeAt(0) ^ 0x20); // "G"
`}</Pre>
        <Pre label="Shell">{`
printf '%d\\n' "'A"    # 65
printf '\\x41\\n'      # A
printf 'A' | xxd      # hex dump shows the byte 41
`}</Pre>
      </Section>

      <Section title="Au-delà de 127">
        <P>
          La table s&apos;arrête à 127 parce que l&apos;ASCII s&apos;arrête là. Les valeurs de 128
          à 255 ne sont pas de l&apos;ASCII : les tables dites d&apos;ASCII étendu sont des pages de
          code distinctes, comme ISO-8859-1 ou Windows 1252, qui ne concordent pas entre elles.
          Aujourd&apos;hui, le texte est presque toujours en{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3629">UTF-8</Ext>, qui conserve 0 à 127
          exactement comme l&apos;ASCII et encode tous les autres caractères sur deux à quatre
          octets, chacun valant 128 ou plus. Tout fichier ASCII est donc aussi de l&apos;UTF-8
          valide.
        </P>
        <P>
          Pour les caractères non ASCII, utilisez l&apos;
          <ToolLink id="unicode-escape" locale="fr">
            encodeur d&apos;échappements Unicode
          </ToolLink> ; pour convertir des chaînes entières, l&apos;
          <ToolLink id="binary-text" locale="fr">
            encodeur/décodeur binaire
          </ToolLink> ; et pour des valeurs isolées dans n&apos;importe quelle base, le{" "}
          <ToolLink id="number-base" locale="fr">
            convertisseur de base numérique
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Confidentialité">
        <P>
          La table est générée dans votre navigateur et la recherche ne quitte jamais la page.
          Rien de ce que vous saisissez n&apos;est envoyé à un serveur.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Quel est le code ASCII de A ?",
      answer:
        "Le A majuscule vaut 65 en décimal, 0x41 en hex, 101 en octal et 01000001 en binaire. Le a minuscule vaut 97 (0x61), exactement 32 de plus, ce qui vaut pour toutes les lettres.",
    },
    {
      question: "Combien y a-t-il de caractères ASCII ?",
      answer:
        "128, numérotés de 0 à 127. 95 d'entre eux sont imprimables (32 à 126, espace compris) et 33 sont des caractères de contrôle (0 à 31, plus 127 pour DEL).",
    },
    {
      question: "Quelle est la différence entre LF et CR ?",
      answer:
        "LF (line feed, saut de ligne, 10, \\n) termine une ligne sous Linux et macOS. CR (carriage return, retour chariot, 13, \\r) s'utilise avec LF sous la forme CR LF sous Windows et dans des protocoles comme HTTP. Les mélanger est une cause fréquente de scripts cassés et de comparaisons de texte qui échouent.",
    },
    {
      question: "Comment rechercher un caractère par son code hex ?",
      answer:
        "Saisissez le code avec son préfixe, comme 0x41 ou \\x41, et la table affiche exactement cette ligne (65, A). Sans le préfixe, 41 est recherché n'importe où dans les colonnes décimale et hex, il renvoie donc à la fois 41 et 0x41. Les préfixes octal (0o101) et binaire (0b1000001) fonctionnent de la même façon.",
    },
    {
      question: "L'ASCII étendu (128 à 255) est-il inclus ?",
      answer:
        "Non. L'ASCII ne définit que 0 à 127. Les valeurs au-delà appartiennent à d'autres encodages comme ISO-8859-1, Windows 1252 ou UTF-8, et désignent des caractères différents dans chacun, donc la table ne les liste pas.",
    },
  ],
};
