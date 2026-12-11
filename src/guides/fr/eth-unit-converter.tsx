import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/eth-unit-converter-guide.test.tsx,
// against the rendered tool and against viem's parseEther, parseGwei, formatEther and formatGwei.
const exampleRows = [
  ["1", "1000000000", "1000000000000000000", "Un ether"],
  ["0.01", "10000000", "10000000000000000", "Un petit transfert"],
  ["0.00000002", "20", "20000000000", "Un prix du gas de 20 gwei"],
  ["0.000021", "21000", "21000000000000", "21 000 gas à 1 gwei, les frais d'un simple transfert"],
  ["0.000000000000000001", "0.000000001", "1", "Le plus petit montant possible"],
].map(([eth, gwei, wei, note]) => [
  <C key="eth">{eth}</C>,
  <C key="gwei">{gwei}</C>,
  <C key="wei">{wei}</C>,
  note,
]);

export const guide: ToolGuide = {
  heading: "Convertisseur d'unités ETH : wei, gwei et ether",
  features: [
    "Convertissez entre wei, gwei et ETH dans les deux sens au fil de la saisie",
    "Calcul entier exact sur des valeurs bigint, sans arrondi en virgule flottante",
    "Saisie stricte : les valeurs invalides et les fractions inférieures à un wei affichent une erreur",
    "Aucune limite supérieure, jusqu'au maximum de uint256 et au-delà",
    "Bouton de copie sur chaque champ et bouton Réinitialiser",
  ],
  body: (
    <>
      <Section title="Convertir wei, gwei et ETH">
        <P>
          Le convertisseur comporte trois champs : <strong>Wei</strong>,{" "}
          <strong>Gwei (Shannon)</strong> et <strong>ETH (Ether)</strong>. Saisissez un montant
          dans l&apos;un d&apos;eux et les deux autres se mettent à jour à chaque frappe ; il
          n&apos;y a pas de bouton de conversion. Chaque champ a un bouton de copie, et{" "}
          <strong>Réinitialiser</strong> remet les trois à <C>0</C>. Vider un champ a le même
          effet.
        </P>
        <P>
          Le calcul utilise <C>parseUnits</C> de viem avec 18 et 9 décimales (ce que font{" "}
          <C>parseEther</C> et <C>parseGwei</C>) ainsi que <C>formatEther</C> et{" "}
          <C>formatGwei</C>, qui travaillent sur des entiers <C>bigint</C> de wei. La saisie est
          vérifiée d&apos;abord, donc viem n&apos;a jamais à arrondir. Les résultats sont exacts
          quelle que soit leur taille et ne subissent jamais le bruit de la virgule flottante.
          Tout s&apos;exécute dans votre navigateur, sans requête réseau.
        </P>
      </Section>

      <Section title="Les dénominations d'Ethereum">
        <P>
          Le wei est la plus petite unité de l&apos;ether et la seule que connaît le protocole :
          les soldes, les valeurs et les frais sont stockés en nombres entiers de wei. Le gwei et
          l&apos;ether sont des unités d&apos;affichage, définies sur{" "}
          <Ext href="https://ethereum.org/en/developers/docs/intro-to-ether/#denominations">
            ethereum.org
          </Ext>{" "}
          comme des puissances de dix :
        </P>
        <Table
          head={["Unité", "En wei", "En ETH", "Usage typique"]}
          rows={[
            ["wei", <C key="w">1</C>, <C key="e">10^-18</C>, "Valeurs brutes dans les transactions, les contrats et les réponses RPC"],
            ["gwei (shannon)", <C key="w">10^9</C>, <C key="e">10^-9</C>, "Prix du gas et frais"],
            ["ether (ETH)", <C key="w">10^18</C>, <C key="e">1</C>, "Soldes et montants affichés aux utilisateurs"],
          ]}
        />
        <P>
          Des noms plus anciens comme szabo (10^12 wei) et finney (10^15 wei) existent aussi, mais
          ils sont rarement utilisés aujourd&apos;hui et l&apos;outil ne propose que les trois
          unités ci-dessus.
        </P>
        <SubSection title="Conversions courantes">
          <P>Saisissez n&apos;importe quelle valeur d&apos;une colonne et l&apos;outil remplit les deux autres :</P>
          <Table head={["ETH", "Gwei", "Wei", "De quoi il s'agit"]} rows={exampleRows} />
        </SubSection>
      </Section>

      <Section title="Ce qu'acceptent les champs">
        <List>
          <Item>
            <strong>Des nombres décimaux simples et non négatifs.</strong> Les champs ETH et Gwei
            acceptent des chiffres et au plus un point, y compris une saisie partielle comme{" "}
            <C>1.</C> ou <C>.5</C> pendant la frappe. Le champ Wei n&apos;accepte que des
            chiffres, car rien n&apos;est plus petit qu&apos;un wei.
          </Item>
          <Item>
            <strong>Une saisie invalide affiche une erreur.</strong> La notation scientifique (
            <C>1e18</C>), les séparateurs de milliers ou une virgule décimale (<C>1,5</C>), un
            signe moins (<C>-0.5</C>) ou une espace en tête laissent votre texte dans le champ, le
            marquent comme invalide et affichent{" "}
            <C>Saisissez un nombre décimal non négatif composé uniquement de chiffres et d&apos;au plus un point.</C>{" "}
            en dessous. Les deux autres champs sont vidés jusqu&apos;à ce que la valeur redevienne
            valide. Dans le champ Wei, un point, un signe ou de l&apos;hex <C>0x</C> affiche{" "}
            <C>Le wei doit être un nombre entier non négatif composé uniquement de chiffres.</C>{" "}
            Pour convertir une valeur hex issue d&apos;une réponse RPC, transformez-la d&apos;abord
            en décimal avec le{" "}
            <ToolLink id="number-base" locale="fr">convertisseur de base numérique</ToolLink>.
          </Item>
          <Item>
            <strong>Trop de décimales provoquent une erreur, pas un arrondi.</strong> L&apos;ETH a
            18 décimales et le gwei 9, et rien de plus petit qu&apos;un wei n&apos;existe.
            Saisissez <C>0.0000000000000000015</C> ETH (19 décimales) et l&apos;outil affiche{" "}
            <C>Trop de décimales : ETH en accepte au plus 18. Les montants plus petits ne peuvent pas être exprimés en wei.</C>{" "}
            au lieu d&apos;un résultat ; <C>0.0000000005</C> gwei affiche le même message pour Gwei
            avec un maximum de 9. <C>parseEther</C> et <C>parseGwei</C> de viem les arrondiraient
            silencieusement à 2 wei et 1 wei. Les zéros finaux ne comptent pas :{" "}
            <C>1.0000000000</C> gwei vaut <C>1000000000</C> wei.
          </Item>
          <Item>
            <strong>Aucune limite supérieure.</strong> Le plus grand <C>uint256</C>, 2^256 - 1 wei,
            se convertit en{" "}
            <C>115792089237316195423570985008687907853269984665640564039457.584007913129639935</C>{" "}
            ETH sans perdre un seul chiffre.
          </Item>
        </List>
      </Section>

      <Section title="Pourquoi le calcul en wei exige des entiers, pas des flottants">
        <P>
          Un <C>number</C> JavaScript est un flottant de 64 bits. Il ne représente exactement les
          entiers que jusqu&apos;à 2^53 - 1 (<C>9007199254740991</C>), soit environ 0,009 ETH en
          wei. Au-delà, des chiffres sont perdus :{" "}
          <C>Number(&quot;1000000000000000001&quot;)</C> vaut <C>1000000000000000000</C>. Les
          fractions décimales ne sont pas exactes non plus, donc multiplier d&apos;abord et
          convertir ensuite donne des montants en wei erronés :
        </P>
        <Pre label="TypeScript">{`
BigInt(1.1 * 1e18)   // 1100000000000000128n  (128 wei too many)
parseEther("1.1")    // 1100000000000000000n  (exact)
`}</Pre>
        <P>
          Gardez les montants sous forme de chaînes pour la saisie et l&apos;affichage, et sous
          forme de <C>bigint</C> (ou de <C>uint256</C> en Solidity) pour tout le reste. C&apos;est
          l&apos;approche du convertisseur, donc son résultat peut être collé sans risque dans une
          transaction ou un test.
        </P>
      </Section>

      <Section title="Convertir les unités dans du code">
        <P>
          Avec <Ext href="https://viem.sh/docs/utilities/parseEther">viem</Ext>, les mêmes
          conversions que celles de l&apos;outil :
        </P>
        <Pre label="TypeScript (viem)">{`
import { formatEther, formatGwei, parseEther, parseGwei } from "viem";

parseEther("0.01");            // 10000000000000000n
parseGwei("20");               // 20000000000n
formatEther(21000000000000n);  // "0.000021"
formatGwei(1n);                // "0.000000001"
`}</Pre>
        <P>
          Solidity dispose de{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/units-and-global-variables.html#ether-units">
            suffixes d&apos;unités ether
          </Ext>{" "}
          pour les littéraux numériques : <C>1 ether == 1e18</C>, <C>1 gwei == 1e9</C> et{" "}
          <C>1 wei == 1</C>. Les suffixes <C>finney</C> et <C>szabo</C> ont été supprimés dans
          Solidity 0.7.0. Avec Foundry, <C>cast to-wei 0.01 ether</C> et{" "}
          <C>cast from-wei 21000000000000</C> font les mêmes conversions en ligne de commande.
        </P>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            Les tokens ERC-20 ont leurs propres décimales, souvent différentes de 18 (USDC en
            utilise 6). Utilisez pour eux le{" "}
            <ToolLink id="token-decimals-converter" locale="fr">convertisseur de décimales de token</ToolLink>.
          </Item>
          <Item>
            Pour transformer un prix du gas en gwei en frais en ETH et en USD, utilisez{" "}
            <ToolLink id="gas-estimator" locale="fr">l&apos;estimateur de prix du gas</ToolLink>.
          </Item>
          <Item>
            Pour lire une <C>value</C> ou un <C>gasPrice</C> en hex dans une transaction brute,
            utilisez le{" "}
            <ToolLink id="transaction-decoder" locale="fr">décodeur de transaction</ToolLink> ou le{" "}
            <ToolLink id="number-base" locale="fr">convertisseur de base numérique</ToolLink>.
          </Item>
        </List>
        <P>
          Pour aller plus loin, consultez{" "}
          <PageLink href="/?category=web3" locale="fr">tous les outils pour développeurs Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Combien de wei y a-t-il dans un ETH ?",
      answer:
        "Un ETH vaut 10^18 wei, soit 1 000 000 000 000 000 000 wei. Le wei est la plus petite unité de l'ether, et tous les montants on-chain sont stockés en nombres entiers de wei.",
    },
    {
      question: "Combien de gwei y a-t-il dans un ETH ?",
      answer:
        "Un ETH vaut 10^9 gwei, soit 1 000 000 000 gwei, et un gwei vaut 10^9 wei. Le gwei est l'unité dans laquelle les prix du gas sont généralement exprimés.",
    },
    {
      question: "Que se passe-t-il si je saisis plus de décimales que l'unité n'en autorise ?",
      answer:
        "Le convertisseur affiche une erreur au lieu d'arrondir, car rien de plus petit qu'un wei n'existe. L'ETH autorise au plus 18 décimales et le gwei au plus 9, donc 0.0000000000000000015 ETH ou 0.0000000005 gwei sont rejetés. parseEther et parseGwei de viem les arrondiraient à 2 wei et 1 wei.",
    },
    {
      question: "Puis-je utiliser ce convertisseur pour des tokens ERC-20 ?",
      answer:
        "Seulement pour les tokens à 18 décimales, comme DAI ou WETH. Des tokens comme USDC (6 décimales) ou WBTC (8 décimales) nécessitent un convertisseur qui permet de régler les décimales, comme le convertisseur de décimales de token.",
    },
  ],
};
