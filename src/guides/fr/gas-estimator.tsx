import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/gas-estimator-guide.test.tsx against
// the rendered tool, with the ETH amounts cross-checked against viem's parseGwei and formatEther.
// ETH prices here are example inputs, not market data.
const exampleRows = [
  ["Transfert ETH (21,000)", "20", "$2,500", "420,000", "0.00042", "$1.05"],
  ["Transfert ERC20 (65,000)", "50", "$2,500", "3,250,000", "0.00325", "$8.13"],
  ["Swap DEX (150,000)", "100", "$2,500", "15,000,000", "0.015", "$37.50"],
  ["Interaction avec un contrat (200,000)", "30", "$2,000", "6,000,000", "0.006", "$12.00"],
].map(([type, gwei, price, totalGwei, totalEth, totalUsd]) => [
  type,
  gwei,
  price,
  <C key="g">{totalGwei}</C>,
  <C key="e">{totalEth}</C>,
  <C key="u">{totalUsd}</C>,
]);

export const guide: ToolGuide = {
  heading: "Calculateur de frais de gas Ethereum",
  features: [
    "Frais de transaction en gwei, ETH et USD à partir de la limite de gas, du prix du gas et du prix de l'ETH",
    "Limites de gas prédéfinies pour les transferts ETH, les transferts ERC-20, les swaps DEX, les transferts NFT et les appels de contrat",
    "Prix du gas prédéfinis de 10, 20, 50 et 100 gwei",
    "Limite de gas personnalisée facultative",
    "Calcul exact en bigint, pour que les frais minuscules des L2 ne s'affichent jamais à zéro",
    "Résultats mis à jour pendant la saisie",
  ],
  body: (
    <>
      <Section title="Estimer les frais d'une transaction">
        <P>Choisissez un type de transaction, saisissez un prix du gas et un prix de l&apos;ETH, puis lisez le résultat :</P>
        <List ordered>
          <Item>
            <strong>Type de transaction</strong> fixe une limite de gas typique : <strong>Transfert ETH</strong>{" "}
            21 000, <strong>Transfert ERC20</strong> 65 000, <strong>Transfert NFT</strong> 100 000,{" "}
            <strong>Swap DEX</strong> 150 000 et <strong>Interaction avec un contrat</strong> 200 000.
          </Item>
          <Item>
            <strong>Prix du gas (Gwei)</strong> est le prix par unité de gas. Les boutons en dessous
            remplissent <strong>Faible</strong> (10), <strong>Moyen</strong> (20), <strong>Élevé</strong> (50)
            ou <strong>Très élevé</strong> (100).
          </Item>
          <Item>
            <strong>Prix de l&apos;ETH (USD)</strong> convertit les frais en dollars.
          </Item>
          <Item>
            <strong>Limite de gas personnalisée (optionnel)</strong> remplace la limite prédéfinie quand
            vous connaissez le chiffre réel, par exemple grâce à <C>eth_estimateGas</C> ou à une
            transaction passée. Son placeholder indique la valeur prédéfinie qu&apos;elle remplace, comme{" "}
            <C>Par défaut : 21,000</C>.
          </Item>
        </List>
        <P>
          <strong>Limite de gas</strong>, <strong>Total Gwei</strong>, <strong>Total ETH</strong> et{" "}
          <strong>Total USD</strong> se mettent à jour pendant la saisie. <strong>Réinitialiser</strong>{" "}
          revient à un transfert ETH à 20 gwei et 2 500 $, sans limite personnalisée.
        </P>
        <P>
          L&apos;outil ne va rien chercher. Le prix du gas et le prix de l&apos;ETH sont des nombres que
          vous saisissez, et les valeurs de départ de 20 gwei et 2 500 $ ne sont que des valeurs par
          défaut, pas des données actuelles du réseau ou du marché. Le calcul s&apos;exécute dans votre
          navigateur, sans aucune requête réseau.
        </P>
      </Section>

      <Section title="Comment les frais sont calculés">
        <Pre label="Formule">{`
fee (gwei) = gas limit × gas price (gwei)
fee (ETH)  = fee (gwei) ÷ 10^9
fee (USD)  = fee (ETH) × ETH price
`}</Pre>
        <SubSection title="Exemples détaillés">
          <P>Avec ces valeurs d&apos;exemple, l&apos;outil affiche :</P>
          <Table
            head={["Type de transaction", "Gwei", "Prix de l'ETH", "Total Gwei", "Total ETH", "Total USD"]}
            rows={exampleRows}
          />
          <P>
            Un simple transfert ETH à 20 gwei coûte 420 000 gwei, soit 0,00042 ETH, quel que soit le
            cours de l&apos;ETH. Seule la colonne en dollars dépend du prix de l&apos;ETH que vous saisissez.
          </P>
        </SubSection>
      </Section>

      <Section title="Le prix du gas avec EIP-1559">
        <P>
          Depuis <Ext href="https://eips.ethereum.org/EIPS/eip-1559">EIP-1559</Ext>, une transaction
          ne fixe plus un prix du gas unique. Elle fixe un <C>maxFeePerGas</C> et un{" "}
          <C>maxPriorityFeePerGas</C>, et le prix par unité de gas réellement payé correspond aux frais
          de base du bloc plus les frais de priorité (le pourboire), sans jamais dépasser{" "}
          <C>maxFeePerGas</C>. Les frais de base sont brûlés et le pourboire revient au proposeur du bloc.
        </P>
        <P>
          Cet outil n&apos;a qu&apos;un seul champ <strong>Prix du gas (Gwei)</strong>. Pour estimer ce
          qu&apos;une transaction va coûter, saisissez les frais de base plus le pourboire que vous
          comptez payer. Pour voir le coût maximal, saisissez votre <C>maxFeePerGas</C>. La{" "}
          <Ext href="https://ethereum.org/en/developers/docs/gas/">page d&apos;ethereum.org sur le gas</Ext>{" "}
          explique le marché des frais plus en détail.
        </P>
        <SubSection title="Limite de gas et gas consommé">
          <P>
            Vous payez le gas qu&apos;une transaction consomme réellement, pas sa limite : la partie
            inutilisée n&apos;est pas facturée. La limite plafonne seulement ce qui peut être dépensé, et
            une transaction qui tombe à court de gas est annulée (revert) et paie quand même le gas
            consommé. L&apos;outil multiplie par la limite : avec une limite personnalisée généreuse, il
            affiche donc une borne supérieure plutôt que les frais probables.
          </P>
          <P>
            Seuls les 21 000 gas d&apos;un simple transfert ETH vers une adresse sans code sont fixes. Les
            autres valeurs prédéfinies sont des ordres de grandeur typiques : un vrai transfert ERC-20, un
            swap ou un transfert NFT consomme plus ou moins selon le contrat, la route et l&apos;état du
            stockage. Écrire dans un slot de stockage qui valait zéro, comme lors d&apos;un premier
            transfert vers un nouveau détenteur, coûte plus cher que mettre à jour un slot qui contient
            déjà une valeur.
          </P>
        </SubSection>
      </Section>

      <Section title="Précision et limites">
        <List>
          <Item>
            <strong>Chaque total découle des frais exacts en wei.</strong> L&apos;outil multiplie la
            limite de gas par le prix du gas en wei sous forme de <C>bigint</C>, comme le{" "}
            <C>parseGwei</C> de viem, et n&apos;arrondit qu&apos;au moment de formater un nombre pour
            l&apos;affichage. Les totaux en ETH et en USD décrivent donc toujours le même montant : à
            0,5 gwei, un transfert affiche <C>0.0000105</C> ETH, et à 2 500 $ cela fait 0,02625 $,
            affiché <C>$0.03</C>.
          </Item>
          <Item>
            <strong>Total ETH est exact.</strong> Il affiche tous les chiffres jusqu&apos;au wei, si bien
            que les prix du gas très bas, courants sur les L2, ne disparaissent jamais dans un arrondi :
            un transfert à 0,1 gwei fait 2 100 gwei et affiche <C>0.0000021</C> ETH, et à 0,001 gwei il
            affiche <C>0.000000021</C> ETH.
          </Item>
          <Item>
            <strong>Total USD est arrondi au centime, ou à 3 chiffres significatifs sous le
            centime.</strong> Le transfert à 0,1 gwei avec un ETH à 2 000 $ affiche <C>$0.0042</C>{" "}
            plutôt que $0.00, et le transfert à 0,001 gwei avec un ETH à 2 500 $ affiche{" "}
            <C>$0.0000525</C>. Les montants d&apos;un centime ou plus sont arrondis au demi supérieur à
            deux décimales.
          </Item>
          <Item>
            <strong>Total Gwei conserve toutes les décimales</strong>, avec des séparateurs de milliers
            selon le format numérique de votre navigateur : 0,123456 gwei × 21 000 affiche{" "}
            <C>2,592.576</C> en anglais. Les prix du gas de plus de 9 décimales sont arrondis au wei le
            plus proche, comme le fait <C>parseGwei</C>.
          </Item>
          <Item>
            <strong>Les limites de gas personnalisées sont des nombres entiers.</strong> Une décimale est
            tronquée (<C>21000.9</C> est utilisé comme 21 000), et une valeur vide, nulle ou négative
            revient à la valeur prédéfinie.
          </Item>
          <Item>
            <strong>Les prix vides comptent pour zéro.</strong> Effacer le prix du gas ou le prix de
            l&apos;ETH donne un total de 0 plutôt qu&apos;une erreur. Les prix négatifs ou mal formés
            comptent aussi pour zéro.
          </Item>
          <Item>
            <strong>Les frais de données L1 ne sont pas inclus.</strong> Les rollups comme Optimism,
            Arbitrum ou Base facturent aussi la publication des données de la transaction sur Ethereum,
            en plus du gas d&apos;exécution L2. L&apos;outil calcule uniquement le gas multiplié par le
            prix du gas.
          </Item>
        </List>
      </Section>

      <Section title="Obtenir les vraies valeurs dans le code">
        <P>
          Pour une estimation exacte, demandez à un nœud le gas nécessaire à un appel et les
          suggestions de frais actuelles. Avec{" "}
          <Ext href="https://viem.sh/docs/actions/public/estimateFeesPerGas">viem</Ext> :
        </P>
        <Pre label="TypeScript (viem)">{`
import { formatEther } from "viem";

const gas = await client.estimateGas({ account, to, value, data });
const { maxFeePerGas, maxPriorityFeePerGas } = await client.estimateFeesPerGas();

// Upper bound for the fee, in ETH
formatEther(gas * maxFeePerGas);
`}</Pre>
        <P>
          Avec Foundry, <C>cast gas-price</C> et <C>cast base-fee</C> lisent les prix actuels, et{" "}
          <C>cast estimate</C> renvoie le gas qu&apos;un appel consommerait. Collez ces nombres dans
          l&apos;outil pour les convertir en ETH et en USD.
        </P>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            Convertissez un prix du gas ou des frais entre wei, gwei et ETH avec le{" "}
            <ToolLink id="eth-unit-converter" locale="fr">
              convertisseur d&apos;unités ETH
            </ToolLink>
            .
          </Item>
          <Item>
            Lisez les champs de limite de gas et de frais d&apos;une transaction signée avec le{" "}
            <ToolLink id="transaction-decoder" locale="fr">
              décodeur de transactions
            </ToolLink>
            .
          </Item>
        </List>
        <P>
          Pour aller plus loin, consultez{" "}
          <PageLink href="/?category=web3" locale="fr">
            tous les outils de développement Web3
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment sont calculés les frais d'une transaction Ethereum ?",
      answer:
        "Multipliez le gas consommé par la transaction par le prix par unité de gas. À 20 gwei, un simple transfert ETH de 21 000 gas coûte 420 000 gwei, soit 0,00042 ETH. Avec EIP-1559, le prix par unité de gas correspond aux frais de base plus les frais de priorité.",
    },
    {
      question: "Combien de gas consomme un transfert ETH ?",
      answer:
        "Un simple transfert ETH vers une adresse sans code consomme exactement 21 000 gas. Les transferts vers des contrats, les transferts ERC-20 et les swaps en consomment davantage, et la quantité dépend du contrat.",
    },
    {
      question: "Cet estimateur de gas utilise-t-il des prix du gas ou de l'ETH en direct ?",
      answer:
        "Non. Vous saisissez vous-même le prix du gas et le prix de l'ETH ; les valeurs par défaut de 20 gwei et 2 500 USD ne sont que des valeurs de départ. L'outil n'envoie aucune requête réseau.",
    },
    {
      question: "Est-ce que je paie toute la limite de gas ?",
      answer:
        "Non. Vous payez le gas réellement consommé, et le reste de la limite n'est pas facturé. Si une transaction tombe à court de gas, elle est annulée (revert) et paie quand même le gas consommé.",
    },
  ],
};
