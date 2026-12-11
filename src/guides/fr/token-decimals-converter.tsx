import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/token-decimals-converter-guide.test.tsx,
// against the rendered tool and, where they agree, against viem's parseUnits and formatUnits.
const tokenRows = [
  ["USDC, USDT", "6", "100", "100000000"],
  ["WBTC", "8", "0.1", "10000000"],
  ["DAI, WETH", "18", "1.5", "1500000000000000000"],
].map(([token, decimals, human, raw]) => [
  token,
  decimals,
  <C key="human">{human}</C>,
  <C key="raw">{raw}</C>,
]);

export const guide: ToolGuide = {
  heading: "Convertisseur de décimales de token : montants lisibles vers unités brutes",
  features: [
    "Convertit des montants de tokens lisibles en unités entières brutes",
    "Reconvertit des unités brutes en montant lisible",
    "N'importe quelle valeur de décimales de 0 à 77",
    "Conversion exacte en bigint avec parseUnits et formatUnits de viem, sans virgule flottante",
    "Erreurs claires pour une saisie invalide et pour plus de décimales que n'en a le token",
    "Boutons de copie sur les deux résultats",
  ],
  body: (
    <>
      <Section title="Convertir des montants de tokens en unités brutes et inversement">
        <P>
          Réglez <strong>Décimales</strong> sur la valeur <C>decimals()</C> du token (18 par
          défaut), puis utilisez l&apos;un des deux sens :
        </P>
        <List ordered>
          <Item>
            <strong>Lisible → Brut</strong> : saisissez le montant dans{" "}
            <strong>Montant (lisible)</strong> et cliquez sur <strong>Convertir en brut</strong>.
            Le résultat apparaît dans <strong>Montant brut (type Wei)</strong>.
          </Item>
          <Item>
            <strong>Brut → Lisible</strong> : cliquez sur <strong>Convertir en lisible</strong>.
            Le bouton lit le champ <strong>Montant brut (type Wei)</strong>, que vous pouvez aussi
            modifier ou dans lequel vous pouvez coller directement une valeur, par exemple un
            résultat de <C>balanceOf</C>, et écrit le résultat dans{" "}
            <strong>Montant lisible</strong>.
          </Item>
        </List>
        <P>
          Les résultats ne se mettent pas à jour tout seuls quand vous changez les décimales ;
          cliquez à nouveau sur le bouton. <strong>Réinitialiser</strong> vide les montants et
          remet les décimales à 18. La conversion utilise <C>parseUnits</C> et{" "}
          <C>formatUnits</C> de viem sur des valeurs <C>bigint</C>, elle est donc exacte quelle
          que soit la longueur du nombre. Une saisie invalide affiche un message d&apos;erreur
          sous le bouton à la place d&apos;un résultat. Tout s&apos;exécute dans votre navigateur,
          sans requête réseau.
        </P>
      </Section>

      <Section title="Ce que sont les décimales d'un token">
        <P>
          Les contrats ERC-20 stockent chaque solde et chaque montant de transfert sous forme
          d&apos;entier non signé. La fonction optionnelle <C>decimals()</C> d&apos;
          <Ext href="https://eips.ethereum.org/EIPS/eip-20">ERC-20</Ext> indique aux wallets et
          aux applications où placer la virgule lorsqu&apos;ils affichent cet entier. Le standard
          la déclare optionnelle et destinée à l&apos;ergonomie ; <C>balanceOf</C>,{" "}
          <C>transfer</C> et <C>approve</C> prennent et renvoient toujours l&apos;entier brut.
        </P>
        <Pre label="Formule">{`
raw   = human × 10^decimals
human = raw ÷ 10^decimals
`}</Pre>
        <SubSection title="Décimales des tokens courants">
          <P>
            Voici les décimales des principaux contrats sur le mainnet Ethereum, avec une
            conversion donnée par l&apos;outil pour chacun :
          </P>
          <Table head={["Token", "Décimales", "Montant lisible", "Montant brut"]} rows={tokenRows} />
          <P>
            Dans l&apos;autre sens, le brut <C>1234567</C> avec 6 décimales donne{" "}
            <C>1.234567</C>, et le brut <C>1</C> avec 18 décimales donne{" "}
            <C>0.000000000000000001</C>. Les versions bridgées ou redéployées d&apos;un token sur
            d&apos;autres chaînes peuvent utiliser d&apos;autres décimales que l&apos;original,
            lisez donc <C>decimals()</C> sur le contrat exact avec lequel vous travaillez.
          </P>
        </SubSection>
      </Section>

      <Section title="Comment le convertisseur gère les cas limites">
        <List>
          <Item>
            <strong>Uniquement des nombres décimaux simples et non négatifs.</strong> Utilisez des
            chiffres et au plus un point ; les formes partielles comme <C>1.</C> et{" "}
            <C>.5</C> sont acceptées. Tout le reste, comme <C>1,5</C>, <C>1e3</C>,{" "}
            <C>1.2.3</C> ou <C>-0.5</C>, affiche l&apos;erreur{" "}
            <C>Saisissez un nombre décimal non négatif composé uniquement de chiffres et d&apos;au plus un point, par exemple 1.5.</C>{" "}
            et laisse le résultat vide. Le champ brut n&apos;accepte que des chiffres, donc{" "}
            <C>1.5</C>, <C>-1</C> ou <C>0x10</C> y affichent{" "}
            <C>Saisissez le montant brut sous forme de nombre entier non négatif composé uniquement de chiffres.</C>
          </Item>
          <Item>
            <strong>Les décimales en trop sont une erreur, jamais tronquées en silence.</strong>{" "}
            <C>1.2345678</C> avec 6 décimales affiche{" "}
            <C>Trop de décimales : ce token a 6 décimales. Supprimez les chiffres en trop ; le convertisseur n&apos;arrondit pas.</C>{" "}
            à la place d&apos;un résultat, tout comme <C>1.9</C> avec 0 décimale.{" "}
            <C>parseUnits</C> de viem arrondirait la même saisie à <C>1234568</C> ; le
            convertisseur vous oblige à choisir vous-même les chiffres. Les zéros finaux ne
            comptent pas : <C>1.50000000</C> avec 6 décimales donne <C>1500000</C>.
          </Item>
          <Item>
            <strong>Les zéros sont supprimés.</strong> La conversion vers la forme lisible retire
            les zéros finaux de la partie fractionnaire et les zéros initiaux de la valeur
            brute : le brut <C>1000000</C> avec 6 décimales donne <C>1</C>, et le brut{" "}
            <C>000123</C> avec 2 décimales donne <C>1.23</C>.
          </Item>
          <Item>
            <strong>Les décimales sont des entiers de 0 à 77.</strong> Toute autre valeur, y
            compris une fraction comme <C>6.5</C>, affiche <C>Décimales invalides (0-77)</C>. La
            limite de 77 découle de <C>uint256</C> : son maximum, 2^256 - 1, compte 78
            chiffres (environ 1,16 × 10^77), donc avec 77 décimales un token pourrait contenir au
            plus environ 1,16 token entier.
          </Item>
        </List>
      </Section>

      <Section title="Erreurs courantes avec les décimales">
        <List>
          <Item>
            <strong>Supposer 18.</strong> Envoyer <C>parseEther(&quot;100&quot;)</C> à un
            transfert USDC demande 100 × 10^12 USDC. Utilisez toujours les décimales propres au
            token.
          </Item>
          <Item>
            <strong>Comparer les montants bruts de tokens différents.</strong> Le brut{" "}
            <C>1000000</C> vaut 1 USDC mais seulement 0,000000000001 WETH. Ramenez les deux en
            unités lisibles, ou mettez-les à l&apos;échelle sur les mêmes décimales, avant de les
            comparer ou de les diviser.
          </Item>
          <Item>
            <strong>La virgule flottante.</strong> <C>amount * 10 ** decimals</C> sur un{" "}
            <C>number</C> JavaScript perd en précision pour les tokens à 18 décimales. Gardez les
            montants sous forme de chaînes et de <C>bigint</C>, comme le font cet outil et viem.
          </Item>
          <Item>
            <strong>Diviser trop tôt en Solidity.</strong> La division entière tronque, donc
            multipliez avant de diviser lorsque vous convertissez un montant entre deux nombres de
            décimales.
          </Item>
        </List>
      </Section>

      <Section title="Convertir dans le code">
        <P>
          Avec <Ext href="https://viem.sh/docs/utilities/parseUnits">viem</Ext>, lisez les
          décimales sur le contrat et passez-les à <C>parseUnits</C> et <C>formatUnits</C> :
        </P>
        <Pre label="TypeScript (viem)">{`
import { erc20Abi, formatUnits, parseUnits } from "viem";

const decimals = await client.readContract({
  address: token,
  abi: erc20Abi,
  functionName: "decimals",
});

parseUnits("100", 6);          // 100000000n
formatUnits(1234567n, 6);      // "1.234567"
parseUnits("1.2345678", 6);    // 1234568n (viem rounds; this tool shows an error)
`}</Pre>
        <P>
          En Solidity, mettez à l&apos;échelle avec les décimales du token, en multipliant
          d&apos;abord :
        </P>
        <Pre label="Solidity">{`
uint256 raw = 100 * 10 ** IERC20Metadata(token).decimals();
`}</Pre>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            Pour l&apos;ETH lui-même, avec le wei et le gwei côte à côte, utilisez le{" "}
            <ToolLink id="eth-unit-converter" locale="fr">convertisseur d&apos;unités ETH</ToolLink>.
          </Item>
          <Item>
            Pour placer un montant brut dans du calldata, par exemple pour{" "}
            <C>transfer(address,uint256)</C>, utilisez l&apos;
            <ToolLink id="abi-encoder" locale="fr">encodeur ABI</ToolLink> ; pour en relire un
            dans une transaction, utilisez le{" "}
            <ToolLink id="transaction-decoder" locale="fr">décodeur de transaction</ToolLink>.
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
      question: "Que sont les décimales d'un token ERC-20 ?",
      answer:
        "Les décimales indiquent aux wallets où placer la virgule. Un token stocke les montants sous forme d'entiers, et avec 6 décimales la valeur brute 1000000 s'affiche comme 1 token. La fonction decimals() n'affecte que l'affichage ; les calculs du contrat utilisent toujours l'entier brut.",
    },
    {
      question: "Combien de décimales ont USDC, WBTC et DAI ?",
      answer:
        "Sur le mainnet Ethereum, USDC et USDT ont 6 décimales, WBTC en a 8, et DAI et WETH en ont 18. Les versions sur d'autres chaînes peuvent différer, lisez donc decimals() sur le contrat que vous utilisez.",
    },
    {
      question: "Comment convertir un montant de token en valeur brute ?",
      answer:
        "Multipliez le montant par 10 puissance le nombre de décimales du token. 100 USDC avec 6 décimales donnent 100000000, et 1,5 DAI avec 18 décimales donnent 1500000000000000000. Le convertisseur ci-dessus le fait exactement, sans erreurs de virgule flottante.",
    },
    {
      question: "Que se passe-t-il si je saisis plus de décimales que n'en a le token ?",
      answer:
        "Ce convertisseur affiche une erreur à la place d'un résultat : 1.2345678 avec 6 décimales est donc refusé au lieu d'être tronqué à 1234567 ou arrondi. parseUnits de viem arrondit silencieusement la même saisie à 1234568, vérifiez donc les chiffres avant de convertir.",
    },
  ],
};
