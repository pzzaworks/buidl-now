import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The limits, messages, alphabet and collision figures below are asserted in
// src/tools/__tests__/nanoid-generator-guide.test.tsx (English output). The French
// messages and figures are what the tool shows in the fr locale: the fr catalog
// strings of toolUI.nanoid-generator with numbers formatted by Intl for "fr".

export const guide: ToolGuide = {
  heading: "Générateur de Nano ID : des ID uniques courts et compatibles avec les URL",
  features: [
    "Nano ID tirés de l'alphabet de 64 caractères compatible avec les URL",
    "Longueur de 1 à 128 caractères, 21 par défaut",
    "Génération en masse, de 1 à 100 ID à la fois",
    "Estimation des collisions en direct pour la longueur choisie",
    "Aléatoire cryptographiquement sûr via crypto.getRandomValues",
    "Un ID par ligne, tout copier en un clic",
  ],
  body: (
    <>
      <Section title="Générer des Nano ID">
        <P>
          Réglez <strong>Longueur (1-128)</strong> et <strong>Nombre d&apos;IDs (1-100)</strong>,
          puis cliquez sur <strong>Générer un Nanoid</strong> (le bouton devient{" "}
          <strong>Générer des Nanoids</strong> quand vous en demandez plus d&apos;un). Un ID unique
          apparaît dans un champ ; plusieurs ID apparaissent un par ligne, et le bouton de copie
          copie toute la liste.
        </P>
        <P>
          Les deux champs n&apos;acceptent que des nombres entiers. Une longueur de 0, un champ
          vide, un nombre décimal ou une valeur supérieure à 128 affiche{" "}
          <strong>La longueur doit être un nombre entier de 1 à 128.</strong> sous le champ, et
          le nombre d&apos;ID affiche de la même manière{" "}
          <strong>Le nombre d’ID doit être un nombre entier de 1 à 100.</strong> Tant
          qu&apos;un champ est invalide, cliquer sur le bouton ne génère rien et efface le
          résultat précédent.
        </P>
      </Section>

      <Section title="L'alphabet et l'aléatoire">
        <P>
          Chaque caractère provient du même alphabet de 64 symboles que la bibliothèque{" "}
          <Ext href="https://github.com/ai/nanoid">nanoid</Ext> utilise par défaut :{" "}
          <C>A-Z</C>, <C>a-z</C>, <C>0-9</C>, <C>_</C> et <C>-</C>. C&apos;est le jeu base64url
          de la <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-5">RFC 4648</Ext>, et
          tous ses caractères font partie de l&apos;ensemble non réservé de la{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.3">RFC 3986</Ext> : un ID
          peut donc figurer dans le chemin ou la query string d&apos;une URL sans encodage
          pourcent.
        </P>
        <P>
          L&apos;outil utilise sa propre petite implémentation au lieu de charger le paquet. Il
          remplit un tableau d&apos;octets avec{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>{" "}
          et garde les 6 bits de poids faible de chaque octet. Comme 256 est un multiple exact de
          64, chaque caractère est équiprobable et il n&apos;y a aucun biais de modulo. Chaque
          caractère porte exactement 6 bits : un ID de 21 caractères a donc 126 bits aléatoires.
        </P>
      </Section>

      <Section title="Quelle longueur choisir pour un ID ?">
        <P>
          La question est de savoir combien d&apos;ID vous créerez avant que deux d&apos;entre
          eux n&apos;entrent en collision. Sous le champ <strong>Longueur</strong>, l&apos;outil
          affiche la réponse pour la longueur saisie, calculée à partir de la taille de
          l&apos;alphabet et de la longueur. Pour les 21 caractères par défaut, il indique :
        </P>
        <Pre label="Estimation des collisions pour une longueur de 21">{`
Environ 1,3 × 10¹⁸ ID donnent 1 % de risque de collision. À 1 million d’ID par seconde, il faut 41,4 mille ans.
`}</Pre>
        <P>
          Il utilise la même formule de la borne des anniversaires que le{" "}
          <Ext href="https://zelark.github.io/nano-id-cc/">Nano ID collision calculator</Ext> :
          le nombre d&apos;ID pour 1 % de risque d&apos;au moins une collision est la racine
          carrée de 2 × 2<sup>bits</sup> × ln(1 / 0.99). L&apos;estimation se met à jour quand
          vous changez la longueur :
        </P>
        <Table
          caption="Longueur du Nano ID, bits aléatoires et estimation des collisions de l'outil"
          head={["Longueur", "Bits aléatoires", "ID pour 1 % de risque d'une collision", "Durée à 1 million d'ID par seconde"]}
          rows={[
            ["8", "48", "2,38 millions", "2 secondes"],
            ["10", "60", "152 millions", "3 minutes"],
            ["12", "72", "9,74 milliards", "3 heures"],
            ["16", "96", "39,9 billions", "1,26 an"],
            ["21 (par défaut)", "126", "1,3 × 10¹⁸", "41,4 mille ans"],
            ["32", "192", "1,1 × 10²⁸", "356 billions ans"],
          ]}
        />
        <P>
          Les ID courts entrent vite en collision : 8 caractères semblent aléatoires, mais
          atteignent 1 % de risque de collision après quelques millions d&apos;ID. Un ID court
          utilisé comme clé de base de données a donc besoin d&apos;une contrainte d&apos;unicité
          et d&apos;une nouvelle tentative en cas de conflit. Le calculateur mentionné ci-dessus
          accepte aussi d&apos;autres alphabets et rythmes de génération.
        </P>
      </Section>

      <Section title="Points d'attention">
        <List>
          <Item>
            <strong>
              Les ID peuvent commencer par <C>-</C> ou <C>_</C>.
            </strong>{" "}
            Un ID comme <C>-abc…</C> passé à un outil en ligne de commande peut être lu comme une
            option : mettez-le entre guillemets ou placez-le après <C>--</C>.
          </Item>
          <Item>
            <strong>La casse compte.</strong> <C>aBc</C> et <C>abc</C> sont des ID différents.
            Une collation de colonne ou un système de fichiers insensible à la casse les confond et
            réduit discrètement le nombre de valeurs possibles.
          </Item>
          <Item>
            <strong>Sélection des mots.</strong> Beaucoup d&apos;éditeurs et de terminaux arrêtent
            la sélection par double-clic au <C>-</C>, et vous risquez de ne copier que la moitié
            d&apos;un ID. Utilisez le bouton de copie.
          </Item>
          <Item>
            <strong>Non triables.</strong> Les Nano ID sont aléatoires : ils ne disent rien de
            l&apos;ordre de création et dispersent les insertions dans un index B-tree, comme les
            UUID v4.
          </Item>
        </List>
      </Section>

      <Section title="Nano ID ou UUID">
        <P>
          Un UUID v4 fait 36 caractères avec les tirets et porte 122 bits aléatoires. Un Nano ID
          par défaut fait 21 caractères et en porte 126, car chaque caractère contient 6 bits au
          lieu des 4 d&apos;un chiffre hexadécimal. Choisissez un UUID quand une colonne de base
          de données, une API ou une bibliothèque attend ce format, et un Nano ID quand la valeur
          apparaît dans des URL, des noms de fichiers ou tout ce qu&apos;une personne lit. Le{" "}
          <ToolLink id="uuid-generator" locale="fr">
            générateur d&apos;UUID
          </ToolLink>{" "}
          crée des UUID v4, et le{" "}
          <ToolLink id="random-string-generator" locale="fr">
            générateur de chaîne aléatoire
          </ToolLink>{" "}
          couvre d&apos;autres alphabets, comme l&apos;hexadécimal ou les chiffres seuls.
        </P>
        <Pre label="JavaScript (paquet nanoid)">{`
import { nanoid, customAlphabet } from "nanoid";

nanoid();     // 21 characters, URL-safe alphabet
nanoid(10);   // 10 characters

const hexId = customAlphabet("0123456789abcdef", 16);
hexId();      // 16 hex characters
`}</Pre>
      </Section>

      <Section title="Confidentiel par défaut">
        <P>
          Les ID sont générés dans votre navigateur. L&apos;outil ne les envoie nulle part et ne
          les enregistre pas, et ils disparaissent quand vous rechargez la page : copiez donc
          d&apos;abord ce dont vous avez besoin.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Qu'est-ce qu'un Nano ID ?",
      answer:
        "Un ID aléatoire court composé de caractères compatibles avec les URL : A-Z, a-z, 0-9, tiret bas et trait d'union. La longueur par défaut est de 21 caractères, soit 126 bits aléatoires.",
    },
    {
      question: "Un Nano ID est-il plus court qu'un UUID ?",
      answer:
        "Oui. Un Nano ID par défaut fait 21 caractères contre 36 pour un UUID avec tirets, et il contient un peu plus d'aléatoire : 126 bits contre 122 pour un UUID v4.",
    },
    {
      question: "Quelle est la probabilité d'une collision de Nano ID ?",
      answer:
        "Avec les 21 caractères par défaut, il faut environ 1,3 × 10¹⁸ ID pour 1 % de risque d'une seule collision, ce qui prend 41,4 mille ans à 1 million d'ID par seconde. Les ID plus courts entrent en collision bien plus tôt : avec 8 caractères, ce même risque de 1 % arrive après environ 2,38 millions d'ID. L'outil affiche cette estimation sous le champ Longueur pour la longueur que vous saisissez.",
    },
    {
      question: "Puis-je utiliser un Nano ID dans une URL ?",
      answer:
        "Oui. Chaque caractère fait partie de l'ensemble non réservé de la RFC 3986 : l'ID n'a besoin d'aucun encodage pourcent dans un chemin ou une query string.",
    },
    {
      question: "Puis-je générer plusieurs Nano ID à la fois ?",
      answer:
        "Oui. Réglez Nombre d'IDs sur une valeur de 1 à 100 et cliquez sur Générer des Nanoids. Les ID apparaissent un par ligne, et un seul bouton de copie les copie tous.",
    },
  ],
};
