import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/uniswap-price-calculator-guide.test.tsx:
// the swap results against the rendered tool and the Uniswap V2 getAmountOut integer formula,
// the sqrtPriceX96 and tick values against the Uniswap V3 price formulas.
const feeRows = [
  ["0.01%", "998.901199", "0.100000", "0.0999"],
  ["0.05%", "998.501997", "0.500000", "0.0999"],
  ["0.3%", "996.006981", "3.000000", "0.0996"],
  ["1.0%", "989.020869", "10.000000", "0.0989"],
].map(([tier, out, fee, impact]) => [
  tier,
  <C key="o">{out}</C>,
  <C key="f">{fee}</C>,
  <C key="i">{impact}</C>,
]);

export const guide: ToolGuide = {
  heading: "Calculateur de prix de swap et d'impact sur le prix Uniswap V2",
  features: [
    "Sortie du swap à partir des réserves du pool avec la formule du produit constant d'Uniswap V2 (x * y = k)",
    "Prix spot (moyen) du token1 en token0",
    "Frais et impact sur le prix affichés séparément",
    "Impermanent loss pour le mouvement de prix provoqué par l'échange",
    "Paliers de frais de 0,01 %, 0,05 %, 0,3 % et 1 %, tous appliqués à la formule V2",
  ],
  body: (
    <>
      <Section title="Calculer un swap à partir des réserves du pool">
        <P>
          Saisissez <strong>Réserve Token0</strong> et <strong>Réserve Token1</strong> du pool, le{" "}
          <strong>Montant entrant (Token0)</strong> que vous voulez vendre, choisissez des{" "}
          <strong>Frais du pool</strong> (0.01%, 0.05%, 0.3% ou 1.0%, 0.3% étant sélectionné au
          départ) et cliquez sur <strong>Calculer le prix et la sortie</strong>. L&apos;outil
          affiche :
        </P>
        <List>
          <Item>
            <strong>Prix (Token1 par Token0)</strong> : le prix moyen (spot) avant
            l&apos;échange, reserve1 ÷ reserve0.
          </Item>
          <Item>
            <strong>Montant sortant (Token1)</strong> : ce que rapporte le swap après les
            frais.
          </Item>
          <Item>
            <strong>Frais (Token0)</strong> : la part de l&apos;entrée que le pool conserve
            pour les fournisseurs de liquidité, amountIn × fee.
          </Item>
          <Item>
            <strong>Impact sur le prix (%)</strong> : l&apos;écart du prix d&apos;exécution
            sous le prix moyen, hors frais.
          </Item>
          <Item>
            <strong>Impermanent Loss (%)</strong> : la perte que subirait un fournisseur de
            liquidité si le prix restait là où cet échange le laisse.
          </Item>
        </List>
        <P>
          Le swap va toujours du token0 vers le token1 ; pour modéliser l&apos;autre sens,
          intervertissez les deux réserves. Les réserves et les montants sont de simples nombres
          dans les unités de votre choix, généralement des tokens entiers, et rien n&apos;est lu
          on-chain. Les résultats ne se mettent pas à jour quand vous modifiez les saisies,
          cliquez donc à nouveau sur le bouton. Si une réserve ou le montant est vide, nul ou
          négatif, les résultats disparaissent sans message.{" "}
          <strong>Réinitialiser le calculateur</strong> efface tout. Les calculs s&apos;exécutent
          dans votre navigateur, sans requête réseau.
        </P>
      </Section>

      <Section title="La formule du produit constant">
        <P>
          Un pool <Ext href="https://uniswap.org/whitepaper.pdf">Uniswap V2</Ext> maintient
          constant le produit de ses deux réserves, <C>x * y = k</C>, au cours d&apos;un swap,
          après avoir prélevé les frais sur l&apos;entrée. L&apos;outil applique la même règle, et
          uniquement celle-ci :
        </P>
        <Pre label="Formules">{`
fee              = amountIn × fee%
amountInAfterFee = amountIn - fee
amountOut        = amountInAfterFee × reserve1 / (reserve0 + amountInAfterFee)
executionPrice   = amountOut / amountInAfterFee
priceImpact      = (midPrice - executionPrice) / midPrice × 100
                 = amountInAfterFee / (reserve0 + amountInAfterFee) × 100
`}</Pre>
        <P>
          Les contrats V2 calculent la sortie en entiers, avec les frais de 0,3 % écrits
          997/1000 :{" "}
          <C>amountIn * 997 * reserveOut / (reserveIn * 1000 + amountIn * 997)</C>. Pour le pool
          ci-dessous, les deux donnent 197,4316 tokens en sortie.
        </P>
        <SubSection title="Exemple détaillé">
          <P>
            Avec des réserves de 10 000 token0 et 20 000 token1, un swap de 100 token0 à
            0,3 % donne un prix de <C>2.000000</C>, une sortie de <C>197.431607</C> token1,
            des frais de <C>0.300000</C> token0, un impact sur le prix de <C>0.9872</C> % et
            une impermanent loss de <C>0.0049</C> %. Sans frais ni slippage, 100 token0
            achèteraient 200 token1. Sur les 2,57 manquants, 0,60 correspondent aux frais (0,3
            token0 au prix moyen de 2) et 1,97 au déplacement le long de la courbe, ce que mesure
            l&apos;impact sur le prix : les 99,7 token0 qui atteignent le pool achètent à
            1,980257 au lieu de 2.
          </P>
          <P>
            Le palier de frais compte surtout sur les pools profonds, où l&apos;impact sur le prix
            est minime. Swap de 1 000 dans un pool de 1 000 000 et
            1 000 000 :
          </P>
          <Table head={["Frais du pool", "Montant sortant", "Frais (Token0)", "Impact sur le prix (%)"]} rows={feeRows} />
        </SubSection>
      </Section>

      <Section title="Comment lire les résultats">
        <SubSection title="Les frais et l'impact sur le prix sont distincts">
          <P>
            Les frais sont prélevés sur l&apos;entrée et affichés dans{" "}
            <strong>Frais (Token0)</strong>. L&apos;impact sur le prix les exclut : il compare
            le prix d&apos;exécution de l&apos;entrée qui a atteint le pool, amountOut ÷
            amountInAfterFee, au prix moyen. Dans le pool profond ci-dessus, l&apos;impact sur le
            prix reste proche de 0,1 % pour chaque palier tandis que les frais passent de 0,1
            à 10 token0 : la sortie plus faible aux paliers élevés vient donc des frais, pas
            d&apos;un mouvement de prix plus important. Pour voir le coût total par rapport au prix
            moyen, ajoutez le pourcentage de frais à l&apos;impact sur le prix ; un montant
            légèrement plus faible atteint le pool aux paliers élevés, donc l&apos;impact lui-même
            baisse un peu.
          </P>
        </SubSection>
        <SubSection title="Impermanent loss du mouvement de prix de l'échange">
          <P>
            Après le swap, le pool détient reserve0 + amountIn (les frais restent dans le pool) et
            reserve1 - amountOut. L&apos;outil prend le ratio r entre ce nouveau prix et
            l&apos;ancien et applique la formule standard <C>2 × √r / (1 + r) - 1</C>, affichée
            en pourcentage positif. C&apos;est la perte par rapport à la simple détention des deux
            tokens, avant tout frais perçu, si le prix restait à ce niveau. Un petit échange la
            fait à peine bouger (<C>0.0000</C> % dans le pool profond ci-dessus), alors
            qu&apos;un swap de 1 000 dans un pool de 1 000 et 1 000 rapporte{" "}
            <C>499.248873</C> après des frais de <C>3.000000</C>, a un impact sur le prix de{" "}
            <C>49.9249</C> % et déplace suffisamment le prix pour une impermanent loss de{" "}
            <C>19.9640</C> %.
          </P>
        </SubSection>
      </Section>

      <Section title="Calculs V2 uniquement, avec les paliers de frais V3">
        <P>
          Le calculateur implémente les calculs du produit constant d&apos;Uniswap V2 et rien
          d&apos;autre. Un pool V2 facture toujours 0,3 % ; 0,01 %, 0,05 % et
          1 % sont des paliers de frais{" "}
          <Ext href="https://docs.uniswap.org/contracts/v3/overview">Uniswap V3</Ext>, proposés
          pour comparer les frais, mais ils sont appliqués à la même formule V2. Les pools V3 et
          V4 concentrent la liquidité sur des plages de prix, et les pools V4 peuvent exécuter des
          hooks qui modifient le swap. Tant qu&apos;un swap V3 reste dans la plage courante, le
          pool se comporte comme un pool V2 avec des réserves « virtuelles » plus grandes, mais
          l&apos;outil ne peut pas voir où se trouve cette liquidité ; pour un pool V3 ou V4,
          considérez donc le résultat comme une estimation grossière. Pour une cotation exacte,
          appelez le contrat Quoter du pool ou simulez le swap.
        </P>
      </Section>

      <Section title="Lire un prix V3 à partir de sqrtPriceX96 et des ticks">
        <P>
          Le calculateur ne lit pas l&apos;état d&apos;un pool V3, mais il faut souvent le
          convertir en prix avant de pouvoir l&apos;utiliser. Un pool V3 stocke{" "}
          <C>sqrtPriceX96</C>, la racine carrée du prix sous forme de nombre à virgule fixe
          Q64.96, et le <C>tick</C> courant. Les deux décrivent le token1 par token0 en unités
          brutes, il faut donc encore appliquer les décimales des tokens :
        </P>
        <Pre label="Formules">{`
rawPrice   = (sqrtPriceX96 / 2^96)^2     = 1.0001^tick
humanPrice = rawPrice × 10^(decimals0 - decimals1)     (token1 per token0)
`}</Pre>
        <P>
          Exemple : dans un pool USDC/WETH, le token0 est l&apos;USDC (6 décimales) car son
          adresse est la plus petite dans l&apos;ordre de tri, et le token1 est le WETH (18
          décimales). À un prix d&apos;exemple de 2 000 USDC par WETH :
        </P>
        <Pre label="USDC/WETH à un prix d'exemple">{`
sqrtPriceX96 = 1771595571142957102961017161607260
rawPrice     = (sqrtPriceX96 / 2^96)^2 = 500000000
humanPrice   = 500000000 × 10^(6 - 18) = 0.0005 WETH per USDC
inverted     = 1 / 0.0005              = 2000 USDC per WETH

tick 200311  → 1.0001^200311 × 10^-12  → about 2000.04 USDC per WETH
tick 200312  →                            about 1999.84 USDC per WETH
`}</Pre>
        <P>
          Chaque tick correspond à un pas de 0,01 % du prix, et comme l&apos;USDC est le
          token0, un tick plus élevé signifie un prix du WETH en dollars plus bas. Pour utiliser le
          calculateur avec un tel pool, convertissez d&apos;abord les montants en tokens entiers,
          par exemple avec le{" "}
          <ToolLink id="token-decimals-converter" locale="fr">convertisseur de décimales de token</ToolLink>.
        </P>
      </Section>

      <Section title="Erreurs courantes">
        <List>
          <Item>
            <strong>L&apos;ordre des tokens.</strong> On-chain, le token0 est le token dont
            l&apos;adresse est la plus petite, pas celui qui est listé en premier dans une
            interface. Placez chaque réserve dans le bon champ, sinon le prix sort inversé.
          </Item>
          <Item>
            <strong>Des unités mélangées.</strong> <C>getReserves()</C> renvoie des entiers bruts.
            Vous pouvez saisir des valeurs brutes, mais le montant entrant doit alors lui aussi
            être en unités brutes de token0, et le prix et le montant sortant sont en unités
            brutes. L&apos;impact sur le prix et l&apos;impermanent loss sont des ratios et donnent
            le même résultat dans les deux cas.
          </Item>
          <Item>
            <strong>Utiliser le résultat comme sortie minimale.</strong> L&apos;outil utilise des
            nombres à virgule flottante JavaScript. C&apos;est suffisant pour une estimation, mais
            calculez <C>amountOutMin</C> pour un vrai swap en entiers, à partir d&apos;un état
            on-chain récent, avec une marge de slippage.
          </Item>
        </List>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            Planifiez le prix de départ, la capitalisation et la FDV d&apos;un pool avec le{" "}
            <ToolLink id="token-launch-calculator" locale="fr">calculateur de lancement de token</ToolLink>.
          </Item>
          <Item>
            Estimez le coût de la transaction de swap elle-même avec l&apos;
            <ToolLink id="gas-estimator" locale="fr">estimateur de prix du gas</ToolLink>.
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
      question: "Comment la sortie d'un swap Uniswap V2 est-elle calculée ?",
      answer:
        "Retirez les frais de l'entrée, puis amountOut = amountInWithFee × reserveOut / (reserveIn + amountInWithFee). Avec des réserves de 10 000 et 20 000, un swap de 100 tokens à 0,3 % rapporte environ 197,43 tokens.",
    },
    {
      question: "L'impact sur le prix inclut-il les frais du pool ?",
      answer:
        "Non. Les frais sont affichés sur leur propre ligne sous forme de montant de token0, et l'impact sur le prix compare le prix d'exécution de l'entrée après frais, amountOut divisé par amountInAfterFee, au prix moyen. Avec des réserves de 10 000 et 20 000, un swap de 100 tokens à 0,3 % a des frais de 0,3 token0 et un impact sur le prix de 0,9872 %.",
    },
    {
      question: "Le calculateur prend-il en charge les pools Uniswap V3 ?",
      answer:
        "Non. Il propose les paliers de frais V3 de 0,01 %, 0,05 % et 1 % à côté des frais V2 de 0,3 %, mais utilise toujours la formule du produit constant V2 sur les réserves que vous saisissez. Il ne modélise ni la liquidité concentrée, ni les ticks, ni sqrtPriceX96, ni les hooks V4 : les résultats pour les pools V3 et V4 sont donc des estimations grossières.",
    },
    {
      question: "Comment convertir sqrtPriceX96 en prix ?",
      answer:
        "Divisez sqrtPriceX96 par 2^96 et élevez au carré pour obtenir le token1 par token0 en unités brutes, puis multipliez par 10^(decimals0 - decimals1). Pour un pool USDC/WETH, un prix brut de 500000000 devient 0,0005 WETH par USDC, soit 2 000 USDC par WETH.",
    },
  ],
};
