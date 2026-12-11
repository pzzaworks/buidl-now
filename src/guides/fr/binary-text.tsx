import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";
import { asciiBinaryTable } from "@/guides/en/binary-text";

const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const lowercase = "abcdefghijklmnopqrstuvwxyz";
const digits = "0123456789";

// The 8-bit codes come from the English guide's table, which the tool's tests check.
const bitsOf = new Map(asciiBinaryTable);
const toBits = (char: string) => bitsOf.get(char) ?? "";

const asciiRows = Array.from(uppercase, (upper, index) => {
  const lower = lowercase[index];
  const digit = digits[index];
  return [
    upper,
    <C key="upper">{toBits(upper)}</C>,
    lower,
    <C key="lower">{toBits(lower)}</C>,
    digit ?? "",
    digit ? <C key="digit">{toBits(digit)}</C> : "",
  ];
});

export const guide: ToolGuide = {
  heading: "Décodeur binaire : convertir du binaire en texte et du texte en binaire",
  features: [
    "Décodez du binaire (groupes de 8 bits) en texte",
    "Encodez du texte en binaire sur 8 bits séparé par des espaces",
    "Prise en charge de l'UTF-8 pour les lettres accentuées, les caractères CJK et les emoji",
    "Espaces et sauts de ligne facultatifs lors du décodage",
    "Erreurs claires pour les chiffres invalides, les octets incomplets et l'UTF-8 invalide",
  ],
  body: (
    <>
      <Section title="Décoder du binaire ou encoder du texte">
        <P>
          Choisissez un mode, collez votre saisie et cliquez sur le bouton.{" "}
          <strong>Décoder</strong> transforme une suite de 0 et de 1 en texte :{" "}
          <C>01001000 01101001</C> devient <C>Hi</C>. <strong>Encoder</strong> fait
          l&apos;inverse et écrit chaque octet de votre texte sous forme de 8 chiffres binaires,
          séparés par des espaces simples.
        </P>
        <P>
          Lors du décodage, les espaces, tabulations et sauts de ligne sont ignorés, donc{" "}
          <C>0100100001101001</C> et un dump de bits réparti sur plusieurs lignes se décodent de la
          même façon. Le texte est traité en UTF-8, donc les lettres accentuées, les caractères
          chinois, japonais ou coréens et les emoji se convertissent dans les deux sens, pas
          seulement l&apos;ASCII simple. La conversion s&apos;exécute dans votre navigateur ;
          l&apos;outil n&apos;envoie ni ne conserve votre saisie.
        </P>
      </Section>

      <Section title="Comment fonctionne la conversion du binaire en texte">
        <P>
          Les ordinateurs stockent le texte sous forme d&apos;octets, et un octet fait 8 bits. Le
          décodage se fait en trois étapes : découper les bits en groupes de 8, lire chaque groupe
          comme un nombre de 0 à 255, puis décoder cette suite d&apos;octets comme du texte UTF-8.
          En ASCII simple, chaque caractère fait exactement un octet :
        </P>
        <Table
          caption="Décodage de 01001000 01101001"
          head={["Binaire", "Décimal", "Hex", "Caractère"]}
          rows={[
            [<C key="b">01001000</C>, "72", "0x48", "H"],
            [<C key="b">01101001</C>, "105", "0x69", "i"],
          ]}
        />
        <P>
          Les caractères hors ASCII nécessitent deux à quatre octets en UTF-8. Les premiers bits de
          chaque octet indiquent sa place : <C>0xxxxxxx</C> est un caractère d&apos;un octet,{" "}
          <C>110xxxxx</C>, <C>1110xxxx</C> et <C>11110xxx</C> commencent un caractère de deux,
          trois ou quatre octets, et <C>10xxxxxx</C> marque un octet de continuation. C&apos;est
          pourquoi l&apos;encodeur peut produire plus de groupes que votre texte ne compte de
          caractères :
        </P>
        <Table
          caption="Octets UTF-8 de quelques caractères"
          head={["Caractère", "Point de code", "Octets", "Binaire"]}
          rows={[
            ["A", "U+0041", "1", <C key="b">01000001</C>],
            ["é", "U+00E9", "2", <C key="b">11000011 10101001</C>],
            ["ı (i sans point turc)", "U+0131", "2", <C key="b">11000100 10110001</C>],
            ["中", "U+4E2D", "3", <C key="b">11100100 10111000 10101101</C>],
            ["😀", "U+1F600", "4", <C key="b">11110000 10011111 10011000 10000000</C>],
          ]}
        />
        <P>
          La disposition des octets est définie dans{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3629#section-3">RFC 3629, section 3</Ext>.
          L&apos;encodage est simplement l&apos;inverse : d&apos;abord les octets UTF-8, puis
          chaque octet complété à 8 chiffres binaires.
        </P>
      </Section>

      <Section title="Erreurs possibles">
        <P>
          Le décodeur s&apos;arrête avec un message au lieu de deviner lorsque la saisie ne peut
          pas être du texte :
        </P>
        <List>
          <Item>
            <strong>Chaîne binaire invalide. Seuls 0 et 1 sont autorisés.</strong> La saisie
            contient autre chose que 0, 1 ou des espaces, comme un <C>2</C>, un <C>O</C> tapé à la
            place d&apos;un zéro, ou une virgule entre les octets. Une saisie vide donne le même
            message.
          </Item>
          <Item>
            <strong>La longueur de la chaîne binaire doit être un multiple de 8.</strong> Le nombre
            de bits ne se découpe pas en octets entiers. La cause habituelle est un zéro initial
            perdu : <C>1001000 01101001</C> n&apos;a que 15 bits parce que <C>H</C> a perdu son
            premier <C>0</C>. Complétez chaque groupe à 8 chiffres.
          </Item>
          <Item>
            <strong>Ces octets ne forment pas un texte UTF-8 valide.</strong> Les bits forment des
            octets entiers, mais ils ne se décodent pas en UTF-8, par exemple un{" "}
            <C>11101001</C> isolé (un octet de tête de trois octets sans rien derrière), un octet
            de continuation égaré comme <C>10000000</C>, ou un emoji tronqué. Vérifiez s&apos;il
            manque un octet ou s&apos;il y en a un de trop.
          </Item>
        </List>
      </Section>

      <Section title="Table binaire ASCII (A-Z, a-z, 0-9)">
        <P>
          Les majuscules commencent par <C>010</C>, les minuscules par <C>011</C>, et les chiffres
          par <C>0011</C> suivi du chiffre sur quatre bits. Majuscules et minuscules diffèrent
          d&apos;un seul bit (valeur 32).
        </P>
        <Table
          caption="Codes binaires de A-Z, a-z et 0-9"
          head={["Car.", "Binaire", "Car.", "Binaire", "Chiffre", "Binaire"]}
          rows={asciiRows}
        />
      </Section>

      <Section title="Encodages associés">
        <P>
          Les mêmes octets peuvent s&apos;écrire dans d&apos;autres notations. Utilisez le{" "}
          <ToolLink id="hex-text" locale="fr">
            convertisseur hex vers texte
          </ToolLink>{" "}
          pour deux chiffres hex par octet, l&apos;
          <ToolLink id="base64-text" locale="fr">
            encodeur et décodeur Base64
          </ToolLink>{" "}
          pour un transport compact compatible avec le texte. Quand les bits représentent un
          nombre plutôt que du texte,{" "}
          <ToolLink id="number-base" locale="fr">
            convertissez des nombres binaires en décimal ou en hex
          </ToolLink>{" "}
          avec le convertisseur de base numérique. Pour des points et des traits au lieu de bits,
          essayez le{" "}
          <ToolLink id="morse-code" locale="fr">
            traducteur de code Morse
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment convertir du binaire en texte ?",
      answer:
        "Choisissez Décoder, collez les bits et cliquez sur Décoder. L'outil supprime les espaces, découpe les bits en octets de 8 bits et les décode en UTF-8, donc 01001000 01101001 devient Hi.",
    },
    {
      question: "Que signifie 01001000 01101001 ?",
      answer:
        "C'est le mot Hi. 01001000 vaut 72, le code ASCII de H, et 01101001 vaut 105, le code de i.",
    },
    {
      question: "Pourquoi le binaire doit-il être un multiple de 8 bits ?",
      answer:
        "Le texte est stocké sous forme d'octets et chaque octet fait 8 bits, le décodeur a donc besoin d'octets entiers. Si le compte n'est pas bon, un groupe a généralement perdu un zéro initial : complétez-le à 8 chiffres.",
    },
    {
      question: "Comment convertir du texte en binaire ?",
      answer:
        "Choisissez Encoder, saisissez ou collez le texte et cliquez sur Encoder. Chaque octet UTF-8 est écrit sous forme de 8 chiffres binaires séparés par une espace, donc A devient 01000001.",
    },
    {
      question: "La conversion du binaire en texte fonctionne-t-elle avec les caractères UTF-8 ?",
      answer:
        "Oui. L'encodage utilise l'UTF-8, donc é devient 11000011 10101001 et 中 devient trois octets, et le décodage relit l'UTF-8. Les octets qui ne sont pas de l'UTF-8 valide produisent une erreur au lieu d'un texte illisible.",
    },
  ],
};
