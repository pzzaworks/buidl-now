import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every signature, component and message below is asserted in
// src/tools/__tests__/ecdsa-signature-guide.test.tsx against the tool and viem. The
// example is "Hello World!" signed with personal_sign by the demo private key 1, a
// trivially guessable key that must never hold funds.
const demoKey = "0x0000000000000000000000000000000000000000000000000000000000000001";
const demoAddress = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";
const r = "0x7b994b87f3ce1d0be4082d5303642836b33df8ffcd3e112342792f99a1dd05c4";
const s = "0x56bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157";
const signature = `${r}${s.slice(2)}1c`;
const compactS = "0xd6bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157";
const highS = `${r}a9429e1d027a29a938cafa58c81fe01be6e870538a090e7cad7300dc7e44bfea1b`;

const vRows = [
  ["1b / 1c", "27 / 28", "0 (pair) / 1 (impair)", "personal_sign, EIP-712 et ce qu'attend le ecrecover de Solidity"],
  ["00 / 01", "0 / 1", "0 (pair) / 1 (impair)", "La parité Y brute, comme dans les transactions typées (EIP-2930, EIP-1559)"],
  ["25 / 26", "37 / 38", "0 (Chain ID : 1) / 1 (Chain ID : 1)", "Transaction legacy EIP-155 sur la chaîne 1"],
].map((row) => row.map((cell, index) => (index === 0 ? <C key="v">{cell}</C> : cell)));

export const guide: ToolGuide = {
  heading: "Analyseur de signature ECDSA : séparer r, s et v",
  features: [
    "Sépare une signature Ethereum de 65 octets en r, s et v",
    "Affiche la parité Y pour un v de 27/28 et de 0/1, et le chain id pour les valeurs v EIP-155 de 35 et plus",
    "Signale toute autre valeur de v comme invalide au lieu de deviner un chain id",
    "Décode les signatures compactes EIP-2098 de 64 octets en r, s, v et parité Y",
    "Avertit en cas de signature à s élevé (EIP-2) et affiche la signature équivalente à s bas",
    "Préfixe 0x facultatif, espaces autour ignorés",
    "Analyse au fil de la saisie, sans requête réseau",
  ],
  body: (
    <>
      <Section title="Séparer une signature en r, s et v">
        <P>
          Collez une signature dans <strong>Signature (chaîne hex)</strong>. L&apos;outil
          l&apos;analyse au fil de la saisie (le bouton <strong>Analyser</strong> relance la même
          étape) et affiche quatre champs : <strong>Composant : r</strong>,{" "}
          <strong>Composant : s</strong> et <strong>Composant : v</strong>, chacun en hex, et{" "}
          <strong>Parité Y</strong>. <strong>Réinitialiser</strong> efface tout.
        </P>
        <P>
          Voici <C>Hello World!</C> signé avec <C>personal_sign</C> par la clé privée de
          démonstration <C>{demoKey}</C> (adresse <C>{demoAddress}</C>). Les clés comme celle-ci
          sont des clés de démonstration triviales à deviner : n&apos;importe qui peut signer avec
          elles, alors n&apos;envoyez jamais de fonds à leurs adresses.
        </P>
        <Pre label="Entrée">{signature}</Pre>
        <Pre label="Sortie">{`
Component: r  ${r}
Component: s  ${s}
Component: v  0x1c (28)
Y Parity      1 (odd)
`}</Pre>
        <P>
          Le préfixe <C>0x</C> est facultatif, et les espaces et sauts de ligne autour sont
          ignorés. Un <C>0X</C> majuscule ou tout caractère non hexadécimal donne{" "}
          <C>Chaîne hex invalide</C> ; toute longueur autre que 128 ou 130 caractères hex donne{" "}
          <C>La signature doit faire 64 ou 65 octets (128 ou 130 caractères hex)</C>. L&apos;outil
          vérifie que r et s sont compris entre 1 et n - 1 et signale un s élevé, mais il ne
          vérifie pas que la signature correspond à un message quelconque.
        </P>
      </Section>

      <Section title="Ce que sont r, s et v">
        <P>
          Ethereum signe avec ECDSA sur la courbe{" "}
          <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext>. Le signataire choisit un
          nombre à usage unique k, calcule le point k·G et prend sa coordonnée x (mod n) comme{" "}
          <strong>r</strong>. <strong>s</strong> lie r au hash du message et à la clé privée.
          Chacun fait 32 octets. Avec r et s seuls, deux clés publiques auraient pu produire la
          signature ; <strong>v</strong> indique laquelle, en enregistrant si la coordonnée y de
          k·G est paire ou impaire (la parité Y). C&apos;est ce qui permet à <C>ecrecover</C> de
          retrouver une adresse à partir d&apos;un hash et d&apos;une signature.
        </P>
        <P>
          La forme de 65 octets se compose de r, puis s, puis un octet v. L&apos;octet v se
          présente sous trois styles :
        </P>
        <Table head={["Octet v", "Décimal", "Parité Y affichée", "Où on le rencontre"]} rows={vRows} />
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-155">EIP-155</Ext> définit{" "}
          <C>v = chainId × 2 + 35 + yParity</C> pour les transactions legacy, donc seul un v de 35
          ou plus porte un chain id : <C>chainId = (v - 35) &gt;&gt; 1</C> et la parité Y est le
          bit de poids faible de <C>v - 35</C>. Un seul octet ne peut contenir que des chain ids
          jusqu&apos;à 110 (v = 255), donc les valeurs EIP-155 de la plupart des réseaux
          n&apos;apparaissent jamais dans une signature de 65 octets. Tout autre v (de 2 à 26 et
          de 29 à 34) n&apos;est pas une valeur de récupération valide. L&apos;outil affiche alors
          la Parité Y comme <C>Inconnue (v invalide)</C> et avertit, pour v = 29 :{" "}
          <C>
            v = 29 n&apos;est pas une valeur de récupération valide. Valeurs attendues : 27 ou 28, 0
            ou 1, ou une valeur EIP-155 de 35 ou plus (chainId × 2 + 35 + parité Y).
          </C>{" "}
          Un tel v dans une signature de message signifie généralement une signature corrompue ou
          mal assemblée.
        </P>
      </Section>

      <Section title="Signatures compactes de 64 octets (EIP-2098)">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-2098">EIP-2098</Ext> supprime
          l&apos;octet v en stockant la parité Y dans le bit de poids fort de s, qui vaut toujours
          0 dans une signature canonique (à s bas). Les 32 octets suivants s&apos;appellent alors{" "}
          <C>yParityAndS</C>. Ne confondez pas cela avec un v de 0 ou 1 : il s&apos;agit alors
          d&apos;une signature de 65 octets qui porte la parité Y brute, pas d&apos;une signature
          compacte. La forme compacte de la signature d&apos;exemple est r suivi de :
        </P>
        <Pre label="yParityAndS">{compactS}</Pre>
        <P>
          L&apos;outil décode une entrée de 64 octets comme EIP-2098. Le bit de poids fort du
          second mot est la parité Y, et le mettre à zéro donne s : ici, le premier chiffre hex{" "}
          <C>d</C> devient <C>5</C>, donc <strong>Composant : s</strong> affiche <C>{s}</C>,{" "}
          <strong>Composant : v</strong> affiche <C>0x1c (28)</C> (27 + parité Y, puisqu&apos;une
          signature compacte ne stocke pas de v) et <strong>Parité Y</strong> affiche{" "}
          <C>1 (impair)</C> : les mêmes valeurs que pour la signature de 65 octets. Une note
          au-dessus des champs reprend le mot <C>yParityAndS</C> brut.
        </P>
        <Pre label="TypeScript (viem)">{`
import {
  compactSignatureToSignature,
  parseCompactSignature,
  parseSignature,
  serializeSignature,
} from "viem";

const { r, s, v, yParity } = parseSignature(signature65);
const signature65again = serializeSignature(
  compactSignatureToSignature(parseCompactSignature(compact64)),
);
`}</Pre>
      </Section>

      <Section title="s bas et malléabilité">
        <P>
          Pour toute signature valide (r, s), il en existe une seconde, (r, n − s) avec la parité
          opposée, qui donne la même adresse. Depuis{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-2">EIP-2</Ext>, les transactions doivent
          utiliser la valeur basse, s ≤ n/2 ={" "}
          <C>0x7fffffffffffffffffffffffffffffff5d576e7357a4501ddfe92f46681b20a0</C>, et des
          bibliothèques comme <C>ECDSA</C> d&apos;OpenZeppelin rejettent un s élevé. Le simple{" "}
          <C>ecrecover</C>, lui, ne le fait pas.
        </P>
        <P>
          L&apos;outil signale un s élevé. La jumelle inversée de la signature d&apos;exemple,{" "}
          <C>{highS}</C>, affiche s comme{" "}
          <C>0xa9429e1d027a29a938cafa58c81fe01be6e870538a090e7cad7300dc7e44bfea</C>, v comme{" "}
          <C>0x1b (27)</C> et la Parité Y comme <C>0 (pair)</C>, avec l&apos;avertissement{" "}
          <C>
            s élevé : s est supérieur à n/2. EIP-2 rejette cette forme dans les transactions, tout
            comme des bibliothèques telles que ECDSA d&apos;OpenZeppelin. La jumelle à s bas (n - s
            avec la parité Y opposée) donne le même signataire.
          </C>{" "}
          Sous les champs, <strong>Signature normalisée à s bas</strong> affiche la jumelle au
          même format que l&apos;entrée, ce qui donne ici de nouveau la signature d&apos;origine.
          L&apos;octet v bascule au sein de son style : 27 et 28 s&apos;échangent, 0 et 1
          s&apos;échangent, et un v EIP-155 se décale d&apos;une unité. Avec un v invalide, la
          parité est inconnue, donc seul l&apos;avertissement apparaît.
        </P>
      </Section>

      <Section title="Erreurs courantes et outils associés">
        <List>
          <Item>
            <strong>Passer 0/1 à ecrecover.</strong> Le <C>ecrecover</C> de Solidity attend 27 ou
            28 ; ajoutez d&apos;abord 27 à une parité Y brute.
          </Item>
          <Item>
            <strong>Mauvais ordre des octets.</strong> La disposition Ethereum sur 65 octets est
            r, s, v. Certaines API renvoient les trois sous forme de champs séparés, et les
            signatures de message de style Bitcoin placent l&apos;octet de récupération en premier ;
            reconstruisez les octets dans l&apos;ordre r, s, v avant de les coller.
          </Item>
          <Item>
            <strong>Découper au mauvais endroit.</strong> r correspond aux caractères hex 1 à 64
            après <C>0x</C>, s aux caractères 65 à 128 et v aux caractères 129 à 130. Un octet en
            trop n&apos;importe où décale tous les champs, c&apos;est pourquoi l&apos;outil rejette
            les autres longueurs.
          </Item>
          <Item>
            <strong>Attendre de l&apos;analyseur qu&apos;il vérifie.</strong> L&apos;analyse ne
            fait que découper des octets. Pour vérifier qui a signé un message, utilisez le{" "}
            <ToolLink id="signature-verifier" locale="fr">vérificateur de signature</ToolLink> ;
            pour calculer un digest EIP-712, utilisez le{" "}
            <ToolLink id="eip712-hasher" locale="fr">calculateur de hash EIP-712</ToolLink>.
          </Item>
        </List>
        <P>
          L&apos;outil s&apos;exécute dans votre navigateur et n&apos;effectue aucune requête
          réseau. Une signature est une donnée publique qui ne révèle pas la clé privée : en
          analyser une ici est donc sans risque.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment séparer une signature Ethereum en r, s et v ?",
      answer:
        "Prenez la signature hex de 65 octets : r correspond aux 32 premiers octets, s aux 32 octets suivants et v au dernier octet. Collez-la dans l'outil, qui affiche les trois parties et la parité Y. Dans viem, parseSignature fait la même chose.",
    },
    {
      question: "Quelle est la différence entre v = 27/28 et v = 0/1 ?",
      answer:
        "Les deux encodent le même bit de parité Y. 27 et 28 sont la convention pour personal_sign, EIP-712 et le ecrecover de Solidity ; 0 et 1 sont la parité brute utilisée dans les transactions typées. Ajoutez ou soustrayez 27 pour convertir.",
    },
    {
      question: "Qu'est-ce qu'une signature compacte EIP-2098 ?",
      answer:
        "Une signature de 64 octets qui stocke la parité Y dans le bit de poids fort de s au lieu d'un octet v séparé. L'outil la décode : le bit de poids fort donne la parité Y, le mettre à zéro donne s, et v est affiché comme 27 plus la parité. Un v de 0 ou 1 dans une signature de 65 octets est la parité Y brute, pas EIP-2098.",
    },
    {
      question: "Cet outil détecte-t-il les signatures à s élevé ou invalides ?",
      answer:
        "En partie. Il avertit quand s est supérieur à n/2 (interdit par EIP-2) et affiche la signature équivalente à s bas, signale un r ou un s hors de la plage 1 à n - 1, et signale un v qui n'est ni 0, ni 1, ni 27, ni 28, ni 35 ou plus. Il ne vérifie pas que la signature correspond à un message ; utilisez pour cela le vérificateur de signature.",
    },
  ],
};
