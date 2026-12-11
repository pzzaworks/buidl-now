import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every hex string and decoded value below is asserted in
// src/tools/__tests__/hex-text-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Convertisseur texte vers hex et hex vers texte",
  features: [
    "Encode le texte en octets UTF-8 hexadécimaux minuscules, deux chiffres par octet",
    "Décode l'hex en texte UTF-8, avec des messages d'erreur clairs pour les entrées invalides",
    "Accepte un préfixe 0x ou 0X et des espaces ou des retours à la ligne entre les octets",
    "Copiez le résultat en un clic",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Convertir du texte en hex et inversement">
        <P>
          Choisissez <strong>Encoder (Texte → Hex)</strong> ou <strong>Décoder (Hex → Texte)</strong>,
          collez votre entrée et cliquez sur <strong>Encoder en hex</strong> ou{" "}
          <strong>Décoder en texte</strong>. Le résultat apparaît en dessous avec un bouton de copie.
          Changer de mode efface le résultat, et <strong>Réinitialiser</strong> vide les deux zones.
        </P>
        <Table
          caption="Exemples de conversion hex"
          head={["Mode", "Entrée", "Résultat"]}
          rows={[
            ["Encoder", <C key="i">Hello</C>, <C key="o">48656c6c6f</C>],
            ["Encoder", <C key="i">Hello World</C>, <C key="o">48656c6c6f20576f726c64</C>],
            ["Décoder", <C key="i">48656c6c6f</C>, <C key="o">Hello</C>],
            ["Décoder", <C key="i">48 65 6c 6c 6f</C>, <C key="o">Hello</C>],
            ["Décoder", <C key="i">0x48656c6c6f</C>, <C key="o">Hello</C>],
          ]}
        />
        <P>
          La sortie encodée est en minuscules, sans séparateurs et sans préfixe <C>0x</C>. Au
          décodage, les espaces, tabulations et retours à la ligne sont d&apos;abord supprimés : un
          dump hex découpé en paires d&apos;octets ou en lignes se décode donc de la même façon, et un{" "}
          <C>0x</C> ou <C>0X</C> initial est accepté.
        </P>
      </Section>

      <Section title="Comment fonctionne l'encodage hexadécimal">
        <P>
          L&apos;hexadécimal est la base 16 : les chiffres <C>0-9</C> et les lettres <C>a-f</C>. Un
          chiffre hex contient 4 bits, donc deux chiffres décrivent un octet, de <C>00</C> à{" "}
          <C>ff</C>. En ASCII, chaque caractère occupe un octet : <C>H</C> vaut 72, soit <C>48</C> en
          hex, et <C>e</C> vaut 101, soit <C>65</C>. Écrire ces octets les uns à la suite des autres
          donne <C>48656c6c6f</C> pour <C>Hello</C>. Une espace vaut <C>20</C> et un saut de ligne
          (line feed) vaut <C>0a</C>.
        </P>
        <P>
          La correspondance complète se trouve dans la{" "}
          <ToolLink id="ascii-table" locale="fr">
            table ASCII
          </ToolLink>
          , et <Ext href="https://www.rfc-editor.org/rfc/rfc20">RFC 20</Ext> est la norme ASCII
          d&apos;origine pour l&apos;usage en réseau.
        </P>
      </Section>

      <Section title="Accents, autres écritures et emoji">
        <P>
          Le texte est converti en octets UTF-8 avant d&apos;être écrit en hex, donc la sortie
          correspond à celle de <C>xxd</C>, Node.js et viem. Les caractères ASCII restent sur un
          octet ; les autres caractères en prennent deux à quatre, et le décodage relit les octets
          comme de l&apos;UTF-8 :
        </P>
        <Table
          caption="Hex UTF-8 des caractères non ASCII"
          head={["Texte", "Hex"]}
          rows={[
            [<C key="i">é</C>, <C key="u">c3a9</C>],
            [<C key="i">€</C>, <C key="u">e282ac</C>],
            [<C key="i">😀</C>, <C key="u">f09f9880</C>],
          ]}
        />
      </Section>

      <Section title="Entrées refusées par le décodeur">
        <P>Le décodage affiche un message d&apos;erreur et laisse le résultat vide quand :</P>
        <List>
          <Item>
            l&apos;hex a un nombre impair de chiffres, comme <C>48656c6c6</C>, généralement à cause
            d&apos;un zéro initial manquant ou d&apos;une copie tronquée ;
          </Item>
          <Item>
            il contient autre chose que des chiffres hex, des espaces et un <C>0x</C> ou <C>0X</C>{" "}
            initial, comme les deux-points de <C>48:65</C> ou le <C>G</C> de <C>4G</C> ;
          </Item>
          <Item>
            les octets ne forment pas un texte UTF-8 valide, comme <C>e9</C> (<C>é</C> en Latin-1) ou{" "}
            <C>d83d</C> (la moitié d&apos;un emoji UTF-16).
          </Item>
        </List>
      </Section>

      <Section title="Les chaînes hex dans le Web3">
        <P>
          Les outils Ethereum écrivent les octets en hex préfixé par <C>0x</C>, si bien qu&apos;un
          texte court apparaît souvent en hex dans la calldata, les données d&apos;événements, les
          slots de stockage et les valeurs <C>bytes32</C>. Coller <C>0x48656c6c6f</C> ici affiche{" "}
          <C>Hello</C>. En Solidity, <C>bytes(&quot;Hello&quot;)</C> correspond à ce même{" "}
          <C>0x48656c6c6f</C>.
        </P>
        <P>
          Une valeur <C>bytes32</C> est complétée à droite par des octets nuls, qui se décodent en
          caractères NUL invisibles ; supprimez d&apos;abord les paires <C>00</C> finales. Dans le
          code, utilisez une fonction qui gère l&apos;UTF-8 :
        </P>
        <Pre label="TypeScript (viem)">{`
import { hexToString, stringToHex } from "viem";

stringToHex("Hello");          // "0x48656c6c6f"
hexToString("0x48656c6c6f");   // "Hello"
`}</Pre>
        <P>
          Les messages de revert sont encodés en ABI, ce n&apos;est pas du texte hex brut ;
          décodez-les avec le{" "}
          <ToolLink id="revert-reason-decoder" locale="fr">
            décodeur de raisons de revert
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Privé par défaut">
        <P>
          La conversion s&apos;exécute dans votre navigateur. L&apos;outil n&apos;envoie rien sur le
          réseau et ne stocke rien.
        </P>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            <ToolLink id="binary-text" locale="fr">
              Binaire vers texte
            </ToolLink>{" "}
            affiche les mêmes octets sous forme de 0 et de 1, avec prise en charge de l&apos;UTF-8.
          </Item>
          <Item>
            <ToolLink id="number-base" locale="fr">
              Convertisseur de base numérique
            </ToolLink>{" "}
            pour des nombres isolés en hex, en décimal et en binaire.
          </Item>
          <Item>
            <ToolLink id="base64-text" locale="fr">
              Encodeur Base64
            </ToolLink>{" "}
            pour un encodage texte plus compact des octets.
          </Item>
          <Item>
            <ToolLink id="keccak-hash" locale="fr">
              Hash Keccak-256
            </ToolLink>{" "}
            pour hacher une entrée texte ou hex.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment convertir de l'hex en texte ?",
      answer:
        "Choisissez Décoder (Hex → Texte), collez l'hex et cliquez sur Décoder en texte. Les espaces, les retours à la ligne et un 0x initial sont acceptés, donc 0x48656c6c6f et 48 65 6c 6c 6f se décodent tous deux en Hello.",
    },
    {
      question: "Que donne Hello en hex ?",
      answer: "48656c6c6f. Chaque caractère ASCII occupe un octet, écrit avec deux chiffres hex : 48 65 6c 6c 6f.",
    },
    {
      question: "Les accents et les emoji sont-ils pris en charge ?",
      answer:
        "Oui. Le texte est encodé en octets UTF-8, donc é devient c3a9, € devient e282ac et 😀 devient f09f9880, comme avec xxd, Node.js et viem. Le décodage relit les octets comme de l'UTF-8.",
    },
    {
      question: "Pourquoi le décodage affiche-t-il une erreur ?",
      answer:
        "L'entrée a un nombre impair de chiffres hex, contient des caractères autres que 0-9, a-f, des espaces et un 0x initial, ou ses octets ne forment pas un texte UTF-8 valide. Le message sous les boutons indique de quel cas il s'agit.",
    },
  ],
};
