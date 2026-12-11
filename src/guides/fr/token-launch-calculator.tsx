import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/token-launch-calculator-guide.test.tsx
// against the rendered tool. All supplies, ETH amounts and prices are example inputs.
const exampleRows = [
  ["1,000,000,000", "30", "10", "300,000,000", "0.0000000333", "10.00", "33.33", "20.0000"],
  ["100,000,000", "40", "75", "40,000,000", "0.0000018750", "75.00", "187.50", "150.0000"],
  ["1,000,000", "35", "10", "350,000", "0.0000285714", "10.00", "28.57", "20.0000"],
].map((row) => row.map((cell, index) => (index < 3 ? cell : <C key={index}>{cell}</C>)));

export const guide: ToolGuide = {
  heading: "Calculateur de lancement de token : prix initial, capitalisation et FDV",
  features: [
    "Tokens destinés au pool de liquidité à partir de l'offre totale et de l'allocation",
    "Prix de départ par token à partir de l'ETH et des tokens du pool",
    "Capitalisation initiale et valeur entièrement diluée en ETH",
    "Valeur totale de la position de liquidité initiale",
    "Barre de distribution des tokens pour l'allocation au pool, avec un avertissement hors de 0-100 %",
    "Prix cible facultatif, avec l'ETH nécessaire pour démarrer le pool à ce prix",
  ],
  body: (
    <>
      <Section title="Planifier les chiffres d'un lancement de token">
        <P>
          Remplissez les champs et cliquez sur <strong>Calculer les métriques de lancement</strong> :
        </P>
        <List>
          <Item>
            <strong>Offre totale de tokens</strong> : tous les tokens qui existeront un jour.
          </Item>
          <Item>
            <strong>Allocation au pool de liquidité (%)</strong> : la part de l&apos;offre qui
            va dans le pool. Dès que vous la saisissez, une barre{" "}
            <strong>Distribution des tokens</strong> affiche la répartition, par exemple{" "}
            <C>Pool de liquidité : 30%</C> et <C>Restant : 70.0%</C>.
          </Item>
          <Item>
            <strong>Montant d&apos;ETH pour la liquidité</strong> : l&apos;ETH que vous
            associez à ces tokens.
          </Item>
          <Item>
            <strong>Prix initial souhaité (ETH par token)</strong> : facultatif, voir la
            remarque ci-dessous.
          </Item>
        </List>
        <P>
          Les résultats sont <strong>Tokens pour le pool de liquidité</strong>,{" "}
          <strong>Prix réel par token (ETH)</strong>, <strong>Capitalisation initiale (ETH)</strong>,{" "}
          <strong>Valeur entièrement diluée (ETH)</strong> et <strong>Valeur du token LP (ETH)</strong>,
          suivis des formules utilisées et d&apos;une courte checklist de lancement. Les résultats
          ne se rafraîchissent pas quand vous modifiez un champ ; cliquez à nouveau sur le
          bouton. <strong>Réinitialiser le calculateur</strong> efface tout. Toutes les valeurs
          sont en ETH : l&apos;outil ne récupère aucun cours de l&apos;ETH, et il
          s&apos;exécute dans votre navigateur sans requête réseau.
        </P>
        <SubSection title="Le prix souhaité est facultatif">
          <P>
            Vous pouvez laisser <strong>Prix initial souhaite</strong> vide ; les résultats
            n&apos;en dépendent pas. Le prix obtenu est toujours le montant d&apos;ETH divisé par
            les tokens du pool. Lorsque vous saisissez un prix cible, les résultats affichent aussi{" "}
            <strong>ETH nécessaire pour le prix souhaité</strong>, calculé à rebours selon{" "}
            <C>ETH = target price × tokens for pool</C>. Par exemple, 300 000 000 tokens
            de pool à 0,00000005 ETH nécessitent <C>15.0000</C> ETH, et saisir 15 ETH affiche un
            prix de <C>0.0000000500</C>. Un prix cible nul ou négatif affiche{" "}
            <C>Le prix initial souhaité doit être un nombre positif. Les autres résultats n&apos;en dépendent pas.</C>{" "}
            et les autres résultats restent affichés.
          </P>
        </SubSection>
      </Section>

      <Section title="Comment chaque chiffre est calculé">
        <Pre label="Formules">{`
tokensForPool = totalSupply × allocation% / 100
price         = ethAmount / tokensForPool
marketCap     = tokensForPool × price        (always equals ethAmount)
FDV           = totalSupply × price          (equals ethAmount × 100 / allocation%)
lpValue       = ethAmount × 2
`}</Pre>
        <SubSection title="Exemples détaillés">
          <Table
            head={["Offre", "% du pool", "ETH", "Tokens du pool", "Prix (ETH)", "Capitalisation", "FDV", "Valeur LP"]}
            rows={exampleRows}
          />
        </SubSection>
      </Section>

      <Section title="Ce que les résultats supposent">
        <List>
          <Item>
            <strong>Seuls les tokens du pool circulent.</strong> La capitalisation ne compte que
            les tokens du pool, elle est donc toujours égale à l&apos;ETH que vous ajoutez. Si des
            tokens de l&apos;équipe, de la vente ou d&apos;un airdrop sont débloqués au lancement,
            l&apos;offre réellement en circulation et la capitalisation sont plus élevées.
          </Item>
          <Item>
            <strong>La FDV varie avec l&apos;allocation.</strong> La FDV est le montant d&apos;ETH
            multiplié par 100 puis divisé par le pourcentage du pool : avec 30 % dans le
            pool, elle vaut 3,33 fois l&apos;ETH, avec 100 % elle est égale à la
            capitalisation. Une faible part dans le pool donne une FDV élevée pour peu de
            liquidité.
          </Item>
          <Item>
            <strong>La valeur LP est le double de l&apos;ETH.</strong> Au prix de départ, le côté
            token du pool vaut autant que le côté ETH. Une fois les échanges lancés, la valeur de
            la position évolue avec le prix, et un pool contenant peu d&apos;ETH bouge beaucoup à
            chaque échange. Le{" "}
            <ToolLink id="uniswap-price-calculator" locale="fr">calculateur de prix Uniswap</ToolLink>{" "}
            montre l&apos;impact sur le prix d&apos;un échange donné avec ces réserves.
          </Item>
          <Item>
            <strong>Un pool à produit constant sur toute la plage.</strong> Le prix ETH ÷ tokens
            s&apos;applique à un pool de type Uniswap V2. Dans un pool V3 ou V4, le créateur fixe
            directement le prix de départ, et une position concentrée n&apos;a pas besoin que les
            deux côtés respectent ce ratio.
          </Item>
        </List>
        <P>
          L&apos;outil ne fait que de l&apos;arithmétique. Il ne dit pas si une offre, une
          allocation ou un prix est judicieux pour un projet.
        </P>
      </Section>

      <Section title="Précision et limites de saisie">
        <List>
          <Item>
            <strong>Le prix a 10 décimales.</strong> Les tokens très bon marché sont arrondis à
            zéro : avec une offre de 1 000 000 000 000, 50 % dans le
            pool et 1 ETH, le prix affiche <C>0.0000000000</C>, alors que la capitalisation (
            <C>1.00</C>) et la FDV (<C>2.00</C>) restent justes. Divisez vous-même l&apos;ETH par
            les tokens du pool pour obtenir plus de chiffres.
          </Item>
          <Item>
            <strong>Les tokens du pool utilisent le format numérique de votre navigateur</strong>{" "}
            avec jusqu&apos;à 3 décimales : 33,3333 % de 1 000 affiche{" "}
            <C>333.333</C>.
          </Item>
          <Item>
            <strong>L&apos;allocation doit être supérieure à 0 et au plus égale à 100.</strong>{" "}
            Sinon, aucun résultat n&apos;apparaît et la barre de distribution affiche{" "}
            <C>L&apos;allocation au pool de liquidité doit être supérieure à 0% et d&apos;au plus 100%. La barre est limitée à 0-100%.</C>{" "}
            La barre elle-même est bornée à cette plage, donc 101 % s&apos;affiche comme{" "}
            <C>Pool de liquidité : 100%</C> et <C>Restant : 0.0%</C>, jamais comme un reste
            négatif. L&apos;offre et l&apos;ETH doivent être positifs ; sinon aucun résultat
            n&apos;apparaît.
          </Item>
        </List>
      </Section>

      <Section title="Du plan au pool">
        <P>
          Sur un exchange de type{" "}
          <Ext href="https://docs.uniswap.org/contracts/v2/concepts/protocol-overview/how-uniswap-works">
            Uniswap V2
          </Ext>
          , la personne qui ajoute la première liquidité à une nouvelle paire en fixe le prix,
          sous la forme du ratio entre les deux montants déposés. Si la paire existe déjà avec des
          réserves, le router ajoute plutôt la liquidité au ratio existant. Le premier dépôt émet{" "}
          <C>sqrt(amount0 × amount1) - 1000</C> tokens LP ; les 1 000 unités de{" "}
          <C>MINIMUM_LIQUIDITY</C> sont bloquées pour toujours.
        </P>
        <P>
          Les contrats reçoivent les montants de tokens sous forme d&apos;entiers bruts, donc
          300 000 000 tokens à 18 décimales s&apos;écrivent <C>300000000</C> suivi de 18
          zéros. Le{" "}
          <ToolLink id="token-decimals-converter" locale="fr">convertisseur de décimales de token</ToolLink>{" "}
          effectue cette conversion, et l&apos;
          <ToolLink id="gas-estimator" locale="fr">estimateur de prix du gas</ToolLink> aide à
          budgéter l&apos;ETH des transactions de déploiement et de liquidité.
        </P>
        <P>
          Pour aller plus loin, consultez{" "}
          <PageLink href="/?category=web3" locale="fr">tous les outils pour développeurs Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment le prix de départ d'un token dans un pool de liquidité est-il fixé ?",
      answer:
        "Dans un pool à produit constant comme Uniswap V2, c'est la première liquidité qui le fixe : le prix est l'ETH déposé divisé par les tokens déposés. 10 ETH avec 300 000 000 tokens donnent environ 0,0000000333 ETH par token.",
    },
    {
      question: "Pourquoi la capitalisation initiale est-elle toujours égale au montant d'ETH ?",
      answer:
        "Le calculateur suppose que seuls les tokens du pool circulent au lancement. La capitalisation correspond à ces tokens multipliés par le prix, et le prix est l'ETH divisé par ces mêmes tokens, le résultat est donc le montant d'ETH. Si d'autres tokens sont débloqués au lancement, la capitalisation réelle est plus élevée.",
    },
    {
      question: "Quelle est la différence entre la capitalisation et la FDV ici ?",
      answer:
        "La capitalisation ne compte que les tokens du pool ; la valeur entièrement diluée compte toute l'offre au même prix. Avec 30 % de l'offre dans le pool, la FDV vaut 100 / 30, soit environ 3,33 fois la capitalisation.",
    },
    {
      question: "Le prix initial souhaité modifie-t-il les résultats ?",
      answer:
        "Non. Il est facultatif, et le prix affiché est toujours le montant d'ETH divisé par les tokens du pool. Si vous en saisissez un, le calculateur affiche aussi l'ETH nécessaire pour démarrer à ce prix, soit le prix cible multiplié par les tokens du pool : 300 000 000 tokens de pool à 0,00000005 ETH nécessitent 15 ETH.",
    },
  ],
};
