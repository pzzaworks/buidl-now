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

// The JSON, calldata and messages below are asserted in
// src/tools/__tests__/safe-batch-builder-guide.test.tsx (clock fixed at
// 1767225600000 ms). The file format, checksum and import behaviour of Safe's
// Transaction Builder are taken from its source, safe-global/safe-react-apps
// (apps/tx-builder).

const exampleJson = `
{
  "version": "1.0",
  "chainId": "1",
  "createdAt": 1767225600000,
  "meta": {
    "name": "Custom Transaction Batch",
    "description": "Generated with BUIDL NOW Safe Batch Builder",
    "txBuilderVersion": "1.18.3",
    "createdFromSafeAddress": "",
    "createdFromOwnerAddress": "",
    "checksum": "0x009e1a59f36dd7f74512f4881e2511761fd94daed40b4312c6fde319c3f4369b"
  },
  "transactions": [
    {
      "to": "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
      "value": "10000000000000000",
      "data": "0x",
      "contractMethod": null,
      "contractInputsValues": null
    },
    {
      "to": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      "value": "0",
      "data": "0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
      "contractMethod": null,
      "contractInputsValues": null
    }
  ]
}
`;

export const guide: ToolGuide = {
  heading: "Constructeur de transactions par lot Safe",
  features: [
    "Autant de transactions que nécessaire, chacune avec une adresse de destination, une valeur en wei et des calldata hex",
    "Sélecteur de réseau pour le chainId, ou n'importe quel chain ID personnalisé",
    "Fichier de lot au format du Safe Transaction Builder, avec le même meta.checksum que celui qu'écrit l'app",
    "Téléchargement en fichier .json à déposer sur le Transaction Builder, ou copie du JSON",
    "Vérifie chaque adresse, valeur et calldata avant la génération",
  ],
  body: (
    <>
      <Section title="Construire un lot de transactions Safe">
        <P>
          Choisissez le <strong>Réseau</strong> de votre Safe (ou{" "}
          <strong>Autre (saisir le chain ID)</strong> pour taper un <strong>Chain ID</strong>).
          Chaque carte correspond à une transaction : remplissez{" "}
          <strong>Adresse de destination</strong>, <strong>Valeur (en Wei)</strong> et{" "}
          <strong>Données (Hex)</strong>, puis cliquez sur{" "}
          <strong>+ Ajouter une transaction</strong> pour la suivante (<strong>Supprimer</strong>{" "}
          retire une carte dès qu&apos;il y en a plus d&apos;une). Cliquez sur{" "}
          <strong>Générer le batch</strong> pour obtenir la <strong>Sortie JSON du batch</strong>.
        </P>
        <P>
          La sortie est un fichier de lot pour l&apos;app Safe{" "}
          <Ext href="https://github.com/safe-global/safe-react-apps/tree/main/apps/tx-builder">Transaction Builder</Ext>.
          Le Transaction Builder importe des fichiers, pas du texte collé : cliquez sur{" "}
          <strong>Télécharger le fichier JSON</strong> pour l&apos;enregistrer sous{" "}
          <C>safe-batch-1.json</C> (le nombre est le chain ID), ouvrez le Transaction Builder dans
          votre Safe et glissez-déposez le fichier dessus, ou cliquez sur sa zone de dépôt pour
          choisir le fichier. Le Safe propose alors toutes les transactions sous la forme
          d&apos;une seule transaction multisig que les owners signent une fois. Si un appel du
          lot fait un revert, tout le lot fait un revert.
        </P>
        <P>
          L&apos;outil fonctionne dans votre navigateur et n&apos;effectue aucune requête réseau.
          Il ne se connecte ni à votre Safe ni à un wallet, et il ne vérifie pas que les calldata
          font ce que vous voulez.
        </P>
      </Section>

      <Section title="Exemple détaillé : envoyer de l'ETH et des USDC dans un seul lot">
        <P>
          Réseau Ethereum (chain ID 1). La transaction 1 envoie 0,01 ETH (
          <C>10000000000000000</C> wei) avec des données vides. La transaction 2 appelle
          l&apos;USDC du mainnet avec la valeur <C>0</C> et les calldata de{" "}
          <C>transfer(0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC, 1000000)</C>, soit 1 USDC
          puisque l&apos;USDC a 6 décimales. Les deux destinataires sont des comptes de test
          publics de Hardhat/Anvil.
        </P>
        <Pre label="Sortie JSON du batch">{exampleJson}</Pre>
        <P>
          Les calldata sont le sélecteur <C>0xa9059cbb</C> suivi du destinataire et du montant,
          chacun complété à 32 octets. <C>createdAt</C> est le moment où vous avez cliqué sur{" "}
          <strong>Générer le batch</strong>, en millisecondes, donc le checksum change à chaque
          génération.
        </P>
      </Section>

      <Section title="Le format du fichier de lot">
        <Table
          head={["Champ", "Ce que l'outil écrit", "Remarques"]}
          rows={[
            [<C key="f">version</C>, <C key="w">&quot;1.0&quot;</C>, "Version du format de fichier de lot"],
            [<C key="f">chainId</C>, "Le réseau sélectionné, sous forme de chaîne", "Chain ID décimal"],
            [<C key="f">createdAt</C>, "Heure actuelle en ms", "Informatif"],
            [<C key="f">meta.txBuilderVersion</C>, <C key="w">&quot;1.18.3&quot;</C>, "La version du Transaction Builder dont ce format est tiré"],
            [<C key="f">meta.createdFrom…Address</C>, <C key="w">&quot;&quot;</C>, "L'outil ne connaît ni votre Safe ni votre owner"],
            [<C key="f">meta.checksum</C>, "keccak256 du lot", "Voir ci-dessous"],
            [<C key="f">transactions[].to</C>, "Votre adresse, telle que saisie", "Avec checksum ou tout en minuscules"],
            [<C key="f">transactions[].value</C>, "Votre valeur, sous forme de chaîne", "Wei, en nombre entier"],
            [<C key="f">transactions[].data</C>, "Vos calldata", <><C>0x</C> pour un simple transfert</>],
            [<C key="f">contractMethod</C>, <C key="w">null</C>, "L'outil ne prend pas d'ABI"],
          ]}
        />
        <P>
          Il n&apos;y a pas de champ <C>operation</C> : le format n&apos;en a pas, et le
          Transaction Builder propose chaque entrée comme un appel normal.
        </P>
        <SubSection title="Le checksum">
          <P>
            À l&apos;import, le Transaction Builder recalcule <C>meta.checksum</C> et, quand il est
            absent ou ne correspond pas, avertit que le lot contient des propriétés modifiées.
            L&apos;outil le calcule exactement comme le <C>checksum.ts</C> de l&apos;app : le lot
            sans <C>meta.checksum</C> et avec <C>meta.name</C> mis à <C>null</C> est sérialisé
            avec des clés triées, et le checksum est le hash keccak256 de cette chaîne. La suite
            de tests vérifie l&apos;implémentation avec la fixture de checksum des propres tests
            de l&apos;app. Comme <C>meta.name</C> est exclu, vous pouvez renommer le lot dans le
            fichier sans avertissement ; modifier toute autre valeur le déclenche.
          </P>
        </SubSection>
        <SubSection title="Choisir le bon réseau">
          <P>
            Le Transaction Builder compare <C>chainId</C> au réseau du Safe ouvert et avertit que
            le lot vient d&apos;une autre chaîne quand ils diffèrent. La liste couvre des réseaux
            comme <C>10</C> (OP Mainnet), <C>137</C> (Polygon), <C>8453</C> (Base),{" "}
            <C>42161</C> (Arbitrum One) et <C>11155111</C> (Sepolia) ; tout autre chain ID peut
            être saisi sous forme de nombre entier positif.
          </P>
        </SubSection>
      </Section>

      <Section title="Validation et erreurs courantes">
        <Table
          head={["Message", "Cause"]}
          rows={[
            ["Toutes les transactions doivent avoir une adresse 'to'", "Une carte a une Adresse de destination vide."],
            [<C key="m">Adresse invalide : 0x1234</C>, "Pas 0x suivi de 40 caractères hex, ou une adresse en casse mixte avec un checksum incorrect."],
            [<C key="m">Valeur invalide : 0.5</C>, "La valeur n'est pas un nombre entier de wei (de même pour 1e18, -1 ou 1,000)."],
            [<C key="m">{"Data doit être 0x suivi d'un nombre pair de chiffres hex : 0xzz"}</C>, "Les calldata ne sont pas en hex, n'ont pas de 0x ou ont une longueur impaire."],
            [<C key="m">Chain ID invalide : 0. Saisissez un nombre entier positif, par ex. 11155111</C>, "Le chain ID personnalisé est vide, nul ou n'est pas un nombre entier."],
          ]}
        />
        <List>
          <Item>
            <strong>Valeur en ETH au lieu de wei.</strong> La valeur est en wei. Le{" "}
            <ToolLink id="eth-unit-converter" locale="fr">convertisseur d&apos;unités ETH</ToolLink>{" "}
            transforme 0,01 ETH en <C>10000000000000000</C>.
          </Item>
          <Item>
            <strong>Montants de tokens sans décimales.</strong> Les montants de tokens vont dans
            les calldata, dans la plus petite unité du token : 1 USDC vaut <C>1000000</C>, 1 DAI
            vaut <C>1000000000000000000</C>. Le{" "}
            <ToolLink id="token-decimals-converter" locale="fr">convertisseur de décimales de token</ToolLink>{" "}
            fait la conversion.
          </Item>
          <Item>
            <strong>Calldata en hex valide mais fausses.</strong> L&apos;outil vérifie la forme,
            pas le sens. Construisez les calldata à partir du{" "}
            <ToolLink id="function-selector" locale="fr">sélecteur de fonction</ToolLink> plus les
            arguments{" "}
            <ToolLink id="abi-encoder" locale="fr">encodés en ABI</ToolLink>, et vérifiez-les avec
            le <ToolLink id="method-id-finder" locale="fr">chercheur d&apos;ID de méthode</ToolLink>.
          </Item>
          <Item>
            <strong>Envoyer de l&apos;ETH à un contrat de token.</strong> Un transfert de token a
            une valeur de <C>0</C> ; la valeur en ETH ne va que sur les transactions qui doivent
            recevoir de l&apos;ETH.
          </Item>
        </List>
      </Section>

      <Section title="Construire le même lot en code">
        <P>viem construit les calldata que l&apos;outil attend dans le champ data :</P>
        <Pre label="TypeScript (viem)">{`
import { encodeFunctionData, erc20Abi, parseEther } from "viem";

const transactions = [
  { to: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", value: parseEther("0.01").toString(), data: "0x" },
  {
    to: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
    value: "0",
    data: encodeFunctionData({
      abi: erc20Abi,
      functionName: "transfer",
      args: ["0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", 1_000_000n],
    }),
  },
];
`}</Pre>
        <P>
          Dans une Safe App, le <C>sdk.txs.send({"{ txs }"})</C> du Safe Apps SDK propose un tel
          tableau sous forme d&apos;un seul lot ; c&apos;est ce qu&apos;appelle le Transaction
          Builder après l&apos;import. Pour des flux de gouvernance avec délai, consultez le{" "}
          <ToolLink id="timelock-transaction-builder" locale="fr">constructeur de transaction timelock</ToolLink>.
          D&apos;autres outils se trouvent dans les{" "}
          <PageLink href="/?category=web3" locale="fr">outils pour développeurs Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment importer un lot dans le Safe Transaction Builder ?",
      answer:
        "Choisissez le réseau de votre Safe, générez le lot et cliquez sur Télécharger le fichier JSON. Ouvrez l'app Transaction Builder dans votre Safe et glissez-déposez le fichier dessus, ou cliquez sur la zone de dépôt pour choisir le fichier. Vérifiez les transactions listées, puis créez le lot et faites-le signer par les owners.",
    },
    {
      question: "Pourquoi le Transaction Builder avertit-il de propriétés modifiées ou d'une autre chaîne ?",
      answer:
        "L'avertissement de propriétés modifiées signifie que meta.checksum ne correspond pas au fichier, ce qui arrive quand le fichier a été modifié après sa génération (renommer meta.name est l'exception). L'avertissement de chaîne apparaît quand chainId diffère du réseau du Safe ; générez à nouveau avec le bon réseau.",
    },
    {
      question: "La valeur est-elle en ETH ou en wei ?",
      answer:
        "En wei, en nombre entier écrit sous forme de chaîne décimale. 0,01 ETH vaut 10000000000000000. Les montants de tokens ne se règlent pas ici : ils font partie des calldata, dans la plus petite unité du token.",
    },
    {
      question: "Puis-je faire un DelegateCall avec le Transaction Builder ?",
      answer:
        "Non. Son format de fichier de lot n'a pas de champ operation et chaque entrée est proposée comme un appel normal, donc cet outil n'a pas d'option DelegateCall. Les delegatecalls exécutent du code avec le stockage propre du Safe et peuvent modifier ses owners ; utilisez-les uniquement avec des contrats audités et un flux conçu pour eux.",
    },
    {
      question: "Que se passe-t-il si une transaction d'un lot Safe échoue ?",
      answer:
        "Le lot est exécuté via le MultiSend de Safe, qui annule toutes les transactions si l'une d'elles échoue. Rien dans le lot ne prend effet, mais l'exécutant paie quand même le gas.",
    },
  ],
};
