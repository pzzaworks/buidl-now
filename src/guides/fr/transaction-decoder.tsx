import type { ToolGuide } from "@/guides/types";
import {
  C,
  Ext,
  Item,
  List,
  P,
  PageLink,
  Pre,
  Section,
  SubSection,
  Table,
  ToolLink,
} from "@/guides/blocks";

// Every decoded value, hash and sender below is asserted in
// src/tools/__tests__/transaction-decoder-guide.test.tsx. The legacy example is the
// signed transaction from EIP-155; the EIP-1559 one is signed with the demo private
// key 1, a trivially guessable key that must never hold funds.

const eip155Tx =
  "0xf86c098504a817c800825208943535353535353535353535353535353535353535880de0b6b3a76400008025a028ef61340bd939bc2195fe537567866003e1a15d3c71ff63e1590620aa636276a067cbe9d8997f761aecb703304b3800ccf555c9f3dc64214b297fb1966a3b6d83";

const eip1559Tx =
  "0x02f87201808459682f008506fc23ac008252089470997970c51812dc3a010c7d01b50e0d17dc79c8872386f26fc1000080c080a0ddcfb945dacf4064a94cea87eaaad560399f50c5eb534c9ee1d72f3142ae4f31a039348e33624cd313014bc7c0b719a920446f29fe0e4a7c540349400978165f41";

export const guide: ToolGuide = {
  heading: "Décodeur de transaction Ethereum",
  features: [
    "Décode les transactions Ethereum sérialisées, signées ou non, avec parseTransaction de viem",
    "Enveloppes legacy (avec ou sans chain id EIP-155), EIP-2930, EIP-1559, EIP-4844 et EIP-7702",
    "Retrouve l'expéditeur (Adresse d'origine) et calcule le hash des transactions signées",
    "Affiche le type, le chain id, le destinataire avec checksum EIP-55, la valeur en wei et en ETH, le calldata, le nonce et la limite de gas",
    "Prix du gas en wei et en gwei pour legacy et EIP-2930, max fee et priority fee en gwei pour EIP-1559 et suivants, frais nuls compris",
    "Affiche l'erreur d'analyse de viem lorsque la saisie n'est pas une transaction valide",
  ],
  body: (
    <>
      <Section title="Décoder une transaction brute">
        <P>
          Collez une transaction sérialisée (la chaîne hex <C>0x</C> que vous passez à{" "}
          <C>eth_sendRawTransaction</C>, ou la transaction brute qu&apos;exporte un explorateur de
          blocs ou un wallet) dans <strong>Transaction brute (Hex)</strong> et cliquez sur{" "}
          <strong>Décoder la transaction</strong>. Sous{" "}
          <strong>Champs de transaction décodés</strong>, l&apos;outil affiche le hash de la
          transaction, le type, le chain ID, l&apos;expéditeur, le destinataire, la valeur en wei
          et en ETH, le calldata, le nonce, la limite de gas et les champs de frais propres au type
          de transaction.
        </P>
        <P>
          Utilisez-le pour vérifier ce qu&apos;un wallet ou un script s&apos;apprête à diffuser
          avant de l&apos;envoyer, ou pour relire une transaction que vous n&apos;avez qu&apos;en
          hex. Le décodage se fait dans votre navigateur avec{" "}
          <Ext href="https://viem.sh/docs/utilities/parseTransaction">parseTransaction de viem</Ext>
           ; l&apos;outil n&apos;effectue aucune requête réseau, il ne peut donc pas vous dire
          si la transaction a été minée ni si elle réussira.
        </P>
        <P>
          Une transaction sérialisée n&apos;a pas de champ expéditeur. Pour une transaction
          signée, l&apos;outil retrouve l&apos;expéditeur à partir de la signature et l&apos;affiche
          sous <strong>Adresse d&apos;origine</strong>, et il affiche le{" "}
          <strong>Hash de transaction</strong>, c&apos;est-à-dire le hash Keccak-256 des octets
          signés (voir ci-dessous). Une transaction non signée n&apos;a ni l&apos;un ni
          l&apos;autre, l&apos;outil indique donc{" "}
          <C>Transaction non signée : sans signature, il n&apos;y a ni expéditeur à retrouver ni hash de transaction.</C>{" "}
          Le calldata est affiché en hex brut, il n&apos;est pas décodé en appel de fonction.
        </P>
      </Section>

      <Section title="Exemple détaillé : la transaction de test d'EIP-155">
        <P>
          La <Ext href="https://eips.ethereum.org/EIPS/eip-155">spécification EIP-155</Ext> se
          termine par un exemple signé : nonce 9, un prix du gas de 20 gwei, 21 000 gas
          et 1 ETH vers <C>0x3535...3535</C> sur la chain 1.
        </P>
        <Pre label="Entrée">{eip155Tx}</Pre>
        <Pre label="Résultat décodé">{`
Transaction Hash   0x33469b22e9f636356c4160a87eb19df52b7412e8eac32a4a55ffe88ea8350788
Type               legacy
Chain ID           1
From Address       0x9d8A62f656a8d1615C1294fd71e9CFb3E4855A4F
To Address         0x3535353535353535353535353535353535353535
Value (Wei)        1000000000000000000
Value (ETH)        1
Data               0x
Nonce              9
Gas Limit          21000
Gas Price (Wei)    20000000000
Gas Price (Gwei)   20
`}</Pre>
        <P>
          Un transfert EIP-1559 de 0,01 ETH signé avec la clé privée de démonstration{" "}
          <C>0x0000000000000000000000000000000000000000000000000000000000000001</C> (une clé de
          démonstration triviale à deviner qui ne doit jamais détenir de fonds) se décode avec le
          type <C>eip1559</C>, une valeur de <C>10000000000000000</C> wei,{" "}
          <strong>Max Fee Per Gas</strong> <C>30 gwei</C> et <strong>Max Priority Fee</strong>{" "}
          <C>1.5 gwei</C>. L&apos;expéditeur est l&apos;adresse de la clé de démonstration et le
          destinataire est affiché avec son checksum EIP-55 :
        </P>
        <Pre label="Entrée EIP-1559">{eip1559Tx}</Pre>
        <Pre label="Résultat décodé (extrait)">{`
Transaction Hash   0xfb6310730614acb27f9395a142d9b1af6883b1ecb060691f40ecb5b0ab11ee76
From Address       0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf
To Address         0x70997970C51812dc3A010C7d01b50e0d17dc79C8
`}</Pre>
      </Section>

      <Section title="Types de transaction et leur encodage">
        <P>
          Une transaction legacy est une simple liste{" "}
          <Ext href="https://ethereum.org/en/developers/docs/data-structures-and-encoding/rlp/">RLP</Ext>
          , donc son premier octet vaut <C>0xc0</C> ou plus (l&apos;exemple commence par{" "}
          <C>0xf8</C>). Depuis <Ext href="https://eips.ethereum.org/EIPS/eip-2718">EIP-2718</Ext>,
          les transactions plus récentes sont un octet de type suivi du payload RLP de ce type.
          L&apos;outil indique le type sous le nom qu&apos;utilise viem :
        </P>
        <Table
          head={["Premier octet", "Type affiché", "Champs de frais affichés", "Spécification"]}
          rows={[
            ["0xc0 à 0xff", <C key="t">legacy</C>, "Gas Price (Wei), Gas Price (Gwei)", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-155">EIP-155</Ext>],
            ["0x01", <C key="t">eip2930</C>, "Gas Price (Wei), Gas Price (Gwei)", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-2930">EIP-2930</Ext>],
            ["0x02", <C key="t">eip1559</C>, "Max Fee Per Gas, Max Priority Fee", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-1559">EIP-1559</Ext>],
            ["0x03", <C key="t">eip4844</C>, "Max Fee Per Gas, Max Priority Fee", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-4844">EIP-4844</Ext>],
            ["0x04", <C key="t">eip7702</C>, "Max Fee Per Gas, Max Priority Fee", <Ext key="s" href="https://eips.ethereum.org/EIPS/eip-7702">EIP-7702</Ext>],
          ]}
        />
        <P>
          Seuls les champs communs à tous les types sont affichés. L&apos;access list (EIP-2930 et
          suivants), le blob fee et les blob hashes (EIP-4844), l&apos;authorization list
          (EIP-7702) et les valeurs de signature <C>v</C>, <C>r</C> et <C>s</C> sont analysés mais
          pas affichés ; la signature sert à retrouver l&apos;expéditeur.
        </P>
        <SubSection title="Chain ID et EIP-155">
          <P>
            Les transactions typées portent le chain id dans un champ. Une transaction legacy
            l&apos;encode dans la valeur <C>v</C> de la signature :{" "}
            <C>v = chainId * 2 + 35</C> ou <C>+ 36</C>. L&apos;exemple a <C>v = 0x25</C> (37),
            donc la chain 1. Une transaction legacy signée avant EIP-155, avec un <C>v</C> de 27
            ou 28, n&apos;a pas de chain id ; elle est valide sur toutes les chains qui
            acceptent encore ce type de transaction, et le champ <strong>Chain ID</strong> reste
            vide.
          </P>
        </SubSection>
      </Section>

      <Section title="Cas particuliers et erreurs">
        <List>
          <Item>
            <strong>Les frais nuls sont affichés.</strong> viem omet un frais nul dans la
            transaction analysée, mais l&apos;outil affiche quand même tous les champs de frais du
            type : une priority fee de 0 donne <C>0 gwei</C> et un gas price legacy de 0
            donne <C>0</C>.
          </Item>
          <Item>
            <strong>Création de contrat.</strong> Une transaction sans destinataire déploie un
            contrat : <strong>Adresse de destination</strong> est vide et{" "}
            <strong>Données</strong> contient le code d&apos;initialisation.
          </Item>
          <Item>
            <strong>Destinataire avec checksum.</strong> Le destinataire est encodé en minuscules,
            et l&apos;outil l&apos;affiche sous sa forme avec checksum EIP-55, comme l&apos;
            <ToolLink id="address-checksum" locale="fr">outil de checksum d&apos;adresse</ToolLink>.
          </Item>
          <Item>
            <strong>Pas une transaction.</strong> Une saisie qui ne peut pas être analysée affiche
            le message propre à viem après <C>Erreur:</C>. Pour <C>0x1234</C>, c&apos;est{" "}
            <C>Serialized transaction type &quot;0x12&quot; is invalid.</C>, car <C>0x12</C>{" "}
            n&apos;est pas un octet de type connu. Une transaction tronquée liste ses attributs
            manquants.
          </Item>
          <Item>
            <strong>Un hash de transaction n&apos;est pas une transaction.</strong> Le hash de 32
            octets affiché sur les explorateurs ne peut pas être décodé ; il vous faut les
            octets sérialisés complets.
          </Item>
          <Item>
            <strong>Transactions blob avec sidecars.</strong> Une transaction EIP-4844 sous sa
            forme réseau transporte des blobs, des commitments et des proofs après le payload
            signé. Le hash ne couvre que la transaction signée, l&apos;outil la hache donc sans
            les sidecars.
          </Item>
          <Item>
            <strong>Signature invalide.</strong> Si les valeurs de signature ne permettent pas de
            retrouver l&apos;expéditeur, par exemple un <C>r</C> hors de l&apos;ordre de la courbe,
            le hash reste affiché et <strong>Adresse d&apos;origine</strong> reste vide avec{" "}
            <C>Impossible de retrouver l&apos;expéditeur :</C> suivi de la raison.
          </Item>
        </List>
      </Section>

      <Section title="Comment l'expéditeur et le hash sont obtenus">
        <P>
          Le hash de transaction est le keccak256 des octets signés sérialisés. L&apos;outil{" "}
          <ToolLink id="keccak-hash" locale="fr">hash Keccak-256</ToolLink> en mode Hex donne la
          même valeur pour l&apos;exemple EIP-155,{" "}
          <C>0x33469b22e9f636356c4160a87eb19df52b7412e8eac32a4a55ffe88ea8350788</C>.
          L&apos;expéditeur est retrouvé à partir de la signature du payload non signé, ce que fait
          l&apos;outil avec viem :
        </P>
        <Pre label="TypeScript (viem)">{`
import { keccak256, parseTransaction, recoverTransactionAddress } from "viem";

const tx = parseTransaction(raw);          // the fields the tool shows
const hash = keccak256(raw);               // the transaction hash
const from = await recoverTransactionAddress({ serializedTransaction: raw });
// EIP-155 example: 0x9d8A62f656a8d1615C1294fd71e9CFb3E4855A4F
// EIP-1559 example: 0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf (demo key 1)
`}</Pre>
        <P>
          Avec ethers v6, <C>Transaction.from(raw)</C> analyse les octets et expose <C>from</C> et{" "}
          <C>hash</C> pour les transactions signées.
        </P>
      </Section>

      <Section title="Outils associés">
        <P>
          Retrouvez la fonction derrière les quatre premiers octets du calldata avec le{" "}
          <ToolLink id="method-id-finder" locale="fr">chercheur d&apos;ID de méthode</ToolLink>, et
          décodez les arguments qui suivent avec l&apos;
          <ToolLink id="abi-encoder" locale="fr">encodeur et décodeur ABI</ToolLink>. Convertissez
          les montants en wei et en gwei avec le{" "}
          <ToolLink id="eth-unit-converter" locale="fr">convertisseur d&apos;unités ETH</ToolLink>.
          Si une transaction a échoué on-chain, le{" "}
          <ToolLink id="revert-reason-decoder" locale="fr">décodeur de raison de revert</ToolLink>{" "}
          explique pourquoi. D&apos;autres outils se trouvent dans les{" "}
          <PageLink href="/?category=web3" locale="fr">outils pour développeurs Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment décoder une transaction Ethereum brute ?",
      answer:
        "Collez la chaîne hex 0x dans le décodeur et cliquez sur Décoder la transaction. Il analyse l'enveloppe RLP ou typée avec parseTransaction de viem et affiche le type, le chain id, le destinataire, la valeur, le calldata, le nonce, la limite de gas et les champs de frais, ainsi que l'expéditeur et le hash de transaction pour une transaction signée. Dans le code, parseTransaction de viem ou Transaction.from d'ethers font la même chose.",
    },
    {
      question: "Comment le décodeur connaît-il l'adresse d'origine ?",
      answer:
        "Une transaction sérialisée n'a pas de champ from : l'expéditeur est retrouvé à partir de la signature avec recoverTransactionAddress de viem, comme avec Transaction.from(raw).from d'ethers. Une transaction non signée n'a pas de signature, le décodeur n'affiche donc ni expéditeur ni hash pour elle.",
    },
    {
      question: "Comment savoir de quel type est une transaction brute ?",
      answer:
        "Regardez le premier octet. 0x01 correspond à EIP-2930, 0x02 à EIP-1559, 0x03 à EIP-4844 et 0x04 à EIP-7702. Un premier octet de 0xc0 ou plus signifie une liste RLP legacy. Le décodeur affiche le type sous la forme legacy, eip2930, eip1559, eip4844 ou eip7702.",
    },
    {
      question: "Comment obtenir le hash de transaction à partir du hex de la transaction brute ?",
      answer:
        "Le hash est le keccak256 de la transaction signée sérialisée complète. Le décodeur l'affiche sous Hash de transaction pour toute transaction signée ; dans le code, appelez keccak256(raw) avec viem.",
    },
    {
      question: "Le décodeur de transaction envoie-t-il ma transaction quelque part ?",
      answer:
        "Non. L'analyse s'exécute dans votre navigateur et l'outil n'effectue aucune requête réseau. Il ne peut pas non plus diffuser la transaction ni vérifier si elle a été minée.",
    },
  ],
};
