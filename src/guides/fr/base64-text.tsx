import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/base64-text-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Encoder et décoder du texte en Base64",
  features: [
    "Encodez du texte en Base64 standard au format UTF-8",
    "Décodez du Base64 en texte UTF-8, accents, CJK et emoji compris",
    "Accepte le Base64 sans remplissage et avec des espaces ou des sauts de ligne",
    "Messages d'erreur clairs pour le Base64 invalide et les données binaires",
    "Copiez le résultat en un clic",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Encoder ou décoder du Base64">
        <P>
          Choisissez <strong>Encoder</strong> ou <strong>Décoder</strong> en haut, collez votre
          saisie et cliquez sur le bouton sous le champ, qui porte le même nom. Le résultat
          apparaît dans la zone du bas avec un bouton de copie. Changer de mode efface le
          résultat ; <strong>Réinitialiser</strong> vide les deux zones.
        </P>
        <Table
          caption="Exemples Base64"
          head={["Mode", "Saisie", "Résultat"]}
          rows={[
            ["Encoder", <C key="i">Hello, World!</C>, <C key="o">SGVsbG8sIFdvcmxkIQ==</C>],
            ["Décoder", <C key="i">SGVsbG8sIFdvcmxkIQ==</C>, <C key="o">Hello, World!</C>],
            ["Décoder, sans remplissage", <C key="i">SGVsbG8sIFdvcmxkIQ</C>, <C key="o">Hello, World!</C>],
            ["Décoder, avec une espace", <C key="i">SGVs bG8=</C>, <C key="o">Hello</C>],
          ]}
        />
        <P>
          Le décodage est tolérant : les espaces et les sauts de ligne sont ignorés, et
          l&apos;absence de remplissage <C>=</C> est acceptée, donc le Base64 coupé en lignes
          d&apos;un e-mail ou d&apos;un fichier PEM se décode tel quel.
        </P>
      </Section>

      <Section title="Fonctionnement du Base64">
        <P>
          Le Base64, défini dans{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-4">RFC 4648</Ext>, écrit des
          données binaires avec 64 caractères sûrs : <C>A-Z</C>, <C>a-z</C>, <C>0-9</C>, <C>+</C>{" "}
          et <C>/</C>. Il prend l&apos;entrée par groupes de 3 octets (24 bits) et les écrit sous
          forme de 4 caractères de 6 bits chacun. Lorsque la longueur de l&apos;entrée n&apos;est
          pas un multiple de 3, le dernier groupe est complété par un ou deux signes <C>=</C>.
        </P>
        <P>
          La sortie est donc environ un tiers plus grande que l&apos;entrée. <C>Hello, World!</C>{" "}
          fait 13 octets et devient 20 caractères : quatre groupes complets de 3 octets, puis un
          octet restant écrit en 2 caractères suivis de <C>==</C>.
        </P>
        <P>
          Le Base64 est un encodage, pas un chiffrement. N&apos;importe qui peut le décoder, il ne
          cache donc ni mots de passe, ni clés API, ni données personnelles. Il sert à faire
          transiter des octets par des canaux conçus pour du texte : pièces jointes d&apos;e-mail
          (MIME), data URLs, champs JSON, en-têtes HTTP Basic auth et certificats PEM.
        </P>
      </Section>

      <Section title="Accents, autres écritures et emoji">
        <P>
          Le Base64 encode des octets, le texte doit donc d&apos;abord être converti en octets.
          L&apos;outil utilise l&apos;UTF-8, comme TextEncoder de JavaScript, Python, Node.js et la
          commande <C>base64</C>, donc sa sortie correspond à la leur :
        </P>
        <Table
          caption="Exemples UTF-8"
          head={["Texte", "Octets UTF-8", "Base64"]}
          rows={[
            [<C key="i">é</C>, "2", <C key="o">w6k=</C>],
            [<C key="i">café</C>, "5", <C key="o">Y2Fmw6k=</C>],
            [<C key="i">€</C>, "3", <C key="o">4oKs</C>],
            [<C key="i">Привет</C>, "12", <C key="o">0J/RgNC40LLQtdGC</C>],
            [<C key="i">😀</C>, "4", <C key="o">8J+YgA==</C>],
          ]}
        />
        <P>
          Le décodage relit les octets en UTF-8, donc <C>Y2Fmw6k=</C> se décode en <C>café</C> et{" "}
          <C>8J+YgA==</C> en <C>😀</C>. La même conversion en code :
        </P>
        <Pre label="Node.js">{`
Buffer.from("café", "utf8").toString("base64");   // "Y2Fmw6k="
Buffer.from("Y2Fmw6k=", "base64").toString("utf8"); // "café"
`}</Pre>
      </Section>

      <Section title="Erreurs">
        <List>
          <Item>
            <strong>Base64 URL-safe.</strong> La variante base64url (
            <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-5">RFC 4648 section 5</Ext>
            ), utilisée dans les JWT et de nombreuses URL, écrit <C>-</C> et <C>_</C> au lieu de{" "}
            <C>+</C> et <C>/</C>. Cet outil n&apos;accepte que l&apos;alphabet standard, donc{" "}
            <C>PDw_Pz8-Pg==</C> affiche «  Base64 invalide » tandis que <C>PDw/Pz8+Pg==</C> se
            décode en <C>{"<<???>>"}</C>. Remplacez d&apos;abord les deux caractères, ou utilisez le{" "}
            <ToolLink id="jwt-decoder" locale="fr">
              décodeur JWT
            </ToolLink>{" "}
            pour les tokens.
          </Item>
          <Item>
            <strong>Caractères ou longueur invalides.</strong> Les caractères hors de
            l&apos;alphabet, comme <C>$</C>, ou une longueur qui laisse un caractère isolé en trop,
            comme <C>A</C>, affichent le même message «  Base64 invalide ».
          </Item>
          <Item>
            <strong>Données binaires.</strong> Si le Base64 contient des octets qui ne sont pas du
            texte UTF-8, comme un en-tête PNG (<C>iVBORw0KGgo=</C>) ou du texte Latin-1 (
            <C>6Q==</C> est <C>é</C> sur un seul octet), l&apos;outil indique que les octets ne
            forment pas un texte UTF-8 valide au lieu d&apos;afficher des caractères illisibles.
            Utilisez le{" "}
            <ToolLink id="image-base64" locale="fr">
              convertisseur d&apos;image en Base64
            </ToolLink>{" "}
            pour les images.
          </Item>
        </List>
      </Section>

      <Section title="Confidentiel par défaut">
        <P>
          L&apos;encodage et le décodage s&apos;exécutent dans votre navigateur. L&apos;outil
          n&apos;envoie rien sur le réseau et ne conserve rien. Le Base64 enveloppe souvent des
          identifiants, comme les en-têtes Basic auth, il est donc bon de savoir que les décoder
          ici ne les expose pas, tant que vous faites confiance à l&apos;appareil que vous
          utilisez.
        </P>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            <ToolLink id="hex-text" locale="fr">
              Texte en hex
            </ToolLink>{" "}
            et{" "}
            <ToolLink id="binary-text" locale="fr">
              texte en binaire
            </ToolLink>{" "}
            affichent les mêmes octets dans d&apos;autres notations.
          </Item>
          <Item>
            <ToolLink id="url-encoder" locale="fr">
              Encodeur d&apos;URL
            </ToolLink>{" "}
            pour l&apos;encodage en pourcentage des valeurs de requête.
          </Item>
          <Item>
            <ToolLink id="jwt-decoder" locale="fr">
              Décodeur JWT
            </ToolLink>{" "}
            pour les tokens composés de segments base64url.
          </Item>
          <Item>
            <ToolLink id="hash-generator" locale="fr">
              Générateur de hash
            </ToolLink>{" "}
            quand vous avez besoin d&apos;une empreinte plutôt que d&apos;un encodage réversible.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment décoder une chaîne Base64 ?",
      answer:
        "Choisissez Décoder, collez le Base64 et cliquez sur Décoder. Par exemple, SGVsbG8sIFdvcmxkIQ== se décode en Hello, World!. Les espaces, les sauts de ligne et l'absence de remplissage sont acceptés.",
    },
    {
      question: "Le Base64 est-il un chiffrement ?",
      answer:
        "Non. Le Base64 est un encodage réversible sans clé. N'importe qui peut le décoder, il ne doit donc pas servir à protéger des secrets.",
    },
    {
      question: "Pourquoi le Base64 se termine-t-il par = ou == ?",
      answer:
        "Le Base64 encode 3 octets en 4 caractères. Lorsque la longueur de l'entrée n'est pas un multiple de 3, le dernier groupe est complété par un ou deux signes =.",
    },
    {
      question: "Gère-t-il les accents et les emoji ?",
      answer:
        "Oui. Le texte est encodé en UTF-8, donc é devient w6k= et 😀 devient 8J+YgA==, comme avec Node.js, Python et la commande base64. Le décodage relit les octets en UTF-8 ; s'ils ne forment pas de l'UTF-8 valide, l'outil le signale au lieu d'afficher des caractères illisibles.",
    },
    {
      question: "Cet outil prend-il en charge le Base64 URL-safe ?",
      answer:
        "Non. Il accepte l'alphabet standard avec + et /. Remplacez - par + et _ par / avant de décoder une entrée base64url.",
    },
  ],
};
