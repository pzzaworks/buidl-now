import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Versions, capacities, the error correction level, the PNG sizes, the quiet
// zone and the messages below are asserted in
// src/tools/__tests__/qr-code-generator-guide.test.tsx by running the tool and
// the same qrcode library it uses.

export const guide: ToolGuide = {
  heading: "Générateur de QR code : texte et URL en PNG",
  features: [
    "QR codes à partir de n'importe quel texte, URL ou payload structuré",
    "Taille d'image de 128 à 1024 pixels, 256 par défaut",
    "Téléchargement en fichier PNG exactement à la taille choisie",
    "Zone de silence standard de 4 modules (ISO/IEC 18004)",
    "Plus petite version de QR choisie automatiquement, niveau de correction d'erreur M",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Créer un QR code">
        <P>
          Saisissez ou collez votre contenu dans <strong>Texte ou URL</strong>, réglez{" "}
          <strong>Taille du QR code (128-1024)</strong> en pixels et cliquez sur{" "}
          <strong>Générer le QR code</strong>. Le code apparaît en dessous sous forme d&apos;image
          noire sur fond blanc, et <strong>Télécharger le QR code</strong> l&apos;enregistre sous{" "}
          <C>qrcode.png</C>.
        </P>
        <P>
          La taille commence à 256 et accepte des nombres entiers de 128 à 1024. Toute autre
          valeur, y compris 0 ou un champ vide, affiche{" "}
          <strong>La taille doit être un nombre entier de pixels de 128 à 1024.</strong> sous le
          champ et ne génère rien. Une entrée vide, ou ne contenant que des espaces, affiche{" "}
          <strong>Veuillez saisir un texte ou une URL</strong>. Une entrée trop grande pour
          n&apos;importe quel QR code affiche <strong>Échec de la génération du QR code</strong>.
          En dehors de ce contrôle, le texte est encodé exactement tel que saisi, donc un espace
          ou un saut de ligne final fait partie des données.
        </P>
      </Section>

      <Section title="Ce qui entre dans le code">
        <P>
          L&apos;outil utilise la bibliothèque{" "}
          <Ext href="https://github.com/soldair/node-qrcode">node-qrcode</Ext>, qui suit le
          standard QR Code, ISO/IEC 18004. Elle choisit la plus petite des 40 versions de QR qui
          peut contenir vos données, de 21 × 21 modules (version 1) jusqu&apos;à 177 × 177
          (version 40), et découpe le texte en segments numériques, alphanumériques et octets
          pour garder le code compact. La correction d&apos;erreur est fixée au niveau M, qui peut
          restaurer environ 15 % des modules endommagés ou masqués.
        </P>
        <Table
          caption="Exemples d'entrées et version de QR nécessaire"
          head={["Entrée", "Version", "Modules"]}
          rows={[
            [<C key="i">HELLO WORLD</C>, "1", "21 × 21"],
            [<C key="i">https://example.com</C>, "2", "25 × 25"],
            [<C key="i">WIFI:T:WPA;S:NetworkName;P:password;;</C>, "3", "29 × 29"],
          ]}
        />
        <P>
          Moins de caractères signifie des modules moins nombreux et plus grands, qui se scannent
          plus facilement à distance ou une fois imprimés en petit ; raccourcissez donc les URL
          longues quand c&apos;est possible.
        </P>
      </Section>

      <Section title="Combien de données tiennent dans un QR code">
        <Table
          caption="Données maximales au niveau de correction d'erreur M (version 40)"
          head={["Contenu", "Maximum"]}
          rows={[
            ["Chiffres uniquement", "5 596 chiffres"],
            ["Majuscules A-Z, chiffres, espace et $%*+-./:", "3 391 caractères"],
            ["Tout autre texte (octets UTF-8)", "2 331 octets"],
          ]}
        />
        <P>
          Tout ce qui sort du jeu alphanumérique, y compris les lettres minuscules, utilise le
          mode octet, et les caractères non ASCII occupent chacun plus d&apos;un octet en UTF-8 :{" "}
          <C>é</C> fait 2 octets, donc seuls 1 165 d&apos;entre eux tiennent. Les codes proches de
          ces limites sont denses et difficiles à scanner avec un téléphone ; limitez les
          payloads à quelques centaines de caractères pour tout ce que des personnes vont scanner.
        </P>
      </Section>

      <Section title="Formats de payload pour le Wi-Fi, les contacts et plus">
        <P>
          Un QR code ne stocke que du texte. Les téléphones agissent sur ce texte quand il suit un
          format connu, et l&apos;outil encode ce que vous saisissez, donc c&apos;est à vous
          d&apos;écrire le format. La page{" "}
          <Ext href="https://github.com/zxing/zxing/wiki/Barcode-Contents">
            ZXing barcode contents
          </Ext>{" "}
          documente les formats que comprennent la plupart des applications de scan :
        </P>
        <Pre label="Payloads courants">{`
https://example.com/page
WIFI:T:WPA;S:NetworkName;P:password;;
MECARD:N:Doe,John;TEL:+1234567890;EMAIL:john@example.com;;
mailto:john@example.com
tel:+1234567890
geo:52.3676,4.9041
`}</Pre>
        <P>
          Dans les payloads <C>WIFI:</C>, les caractères <C>\</C>, <C>;</C>,{" "}
          <C>,</C>, <C>:</C> et <C>&quot;</C> présents dans une valeur doivent être échappés avec
          une barre oblique inverse, sinon un nom de réseau ou un mot de passe qui les contient
          est tronqué. Les paramètres de query d&apos;une URL doivent être percent-encodés avec
          l&apos;<ToolLink id="url-encoder" locale="fr">encodeur d&apos;URL</ToolLink>, et un
          domaine internationalisé peut s&apos;écrire sous sa forme ASCII avec le{" "}
          <ToolLink id="punycode" locale="fr">convertisseur Punycode</ToolLink>.
        </P>
      </Section>

      <Section title="Taille, marges et impression">
        <List>
          <Item>
            <strong>Taille en pixels.</strong> Le PNG téléchargé fait exactement la taille que
            vous avez choisie. Chaque module reçoit le même nombre entier de pixels, donc aucun
            module n&apos;est flou ou plus large que ses voisins, et les pixels restants
            élargissent la bordure blanche. Par exemple, <C>https://example.com</C> à 256 pixels
            a des modules de 7 pixels avec une bordure de 40 pixels en haut et à gauche et de 41
            pixels en bas et à droite. 5 596 chiffres à 1024 pixels donnent des modules de 5
            pixels.
          </Item>
          <Item>
            <strong>Données trop denses pour la taille.</strong> Un code a besoin d&apos;au moins
            un pixel par module, plus la bordure. S&apos;il ne tient pas, l&apos;outil affiche un
            message comme{" "}
            <strong>
              Ce texte nécessite une taille d’au moins 185 pixels pour que chaque module occupe
              un pixel entier. Augmentez la taille ou raccourcissez le texte.
            </strong>{" "}
            (5 596 chiffres à 128 pixels) au lieu de produire un fichier plus grand.
          </Item>
          <Item>
            <strong>Zone de silence.</strong> L&apos;outil ajoute une bordure blanche d&apos;au
            moins 4 modules de chaque côté, comme l&apos;exige ISO/IEC 18004. Gardez cette
            bordure blanche quand vous placez le code sur un fond sombre ou chargé.
          </Item>
          <Item>
            <strong>Contraste.</strong> Gardez le code foncé sur fond clair. Les couleurs inversées
            ou peu contrastées échouent sur certains scanners.
          </Item>
          <Item>
            <strong>Contenu statique.</strong> Les données sont dans l&apos;image elle-même. Il
            n&apos;y a ni redirection, ni compteur de scans, ni expiration, et vous ne pouvez pas
            modifier un code imprimé par la suite ; testez-le donc avec un téléphone avant
            d&apos;imprimer.
          </Item>
        </List>
      </Section>

      <Section title="Privé par défaut">
        <P>
          Le QR code est dessiné dans votre navigateur et le PNG y est créé sous forme de data
          URL. Votre texte n&apos;est ni envoyé à un serveur ni stocké, vous pouvez donc encoder
          un mot de passe Wi-Fi sans qu&apos;il passe par un service tiers. Pour intégrer
          l&apos;image dans du HTML ou du CSS, le{" "}
          <ToolLink id="image-base64" locale="fr">convertisseur d&apos;image en Base64</ToolLink>{" "}
          transforme le PNG téléchargé en data URI.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment créer un QR code pour une URL ?",
      answer:
        "Collez l'URL complète, https:// compris, dans Texte ou URL, choisissez une taille et cliquez sur Générer le QR code. Cliquez ensuite sur Télécharger le QR code pour l'enregistrer en PNG.",
    },
    {
      question: "Comment créer un QR code pour le Wi-Fi ?",
      answer:
        "Saisissez un payload comme WIFI:T:WPA;S:YourNetwork;P:YourPassword;; et générez le code. Échappez avec une barre oblique inverse toute barre oblique inverse, point-virgule, virgule, deux-points ou guillemet double présent dans le nom ou le mot de passe.",
    },
    {
      question: "Les QR codes expirent-ils ?",
      answer:
        "Non. Le contenu est stocké dans l'image elle-même, sans service de redirection ni de suivi, donc le code fonctionne tant que le contenu est valide. Il ne peut pas non plus être modifié une fois imprimé.",
    },
    {
      question: "Combien de texte un QR code peut-il contenir ?",
      answer:
        "Avec le niveau de correction d'erreur qu'utilise cet outil (M), jusqu'à 5 596 chiffres, 3 391 caractères alphanumériques en majuscules ou 2 331 octets d'autre texte. Une entrée plus longue affiche Échec de la génération du QR code.",
    },
    {
      question: "Mes données sont-elles envoyées quelque part ?",
      answer:
        "Non. Le QR code est généré dans votre navigateur et le texte n'est ni envoyé ni stocké.",
    },
  ],
};
