import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in
// src/tools/__tests__/block-timestamp-converter-guide.test.tsx. The reference pair
// (block 20,000,000 at 1717281407), the real timestamps of blocks 21,000,000
// (1729345547) and 18,000,000 (1693066895) and the built-in references are
// mainnet block headers.

export const guide: ToolGuide = {
  heading: "Convertisseur de numéro de bloc en timestamp",
  features: [
    "Estimez le timestamp d'un numéro de bloc",
    "Estimez le numéro de bloc correspondant à un timestamp Unix ou à une date",
    "Temps de bloc d'Ethereum, Polygon, BSC, Arbitrum et Optimism",
    "Bloc de référence récent intégré pour chaque chaîne, ou votre propre point de référence",
    "Accepte les nombres avec séparateurs de milliers",
    "Blocs par jour pour la chaîne sélectionnée",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Estimer l'heure d'un bloc ou le bloc d'une heure">
        <P>
          Choisissez une chaîne sous <strong>Sélectionner la chaîne</strong>, puis un mode :{" "}
          <strong>Bloc → Timestamp</strong> ou <strong>Timestamp → Bloc</strong>. Saisissez le{" "}
          <strong>Numéro de bloc</strong> (ou un <strong>Timestamp cible (Unix)</strong> ou une{" "}
          <strong>Date cible</strong>) et cliquez sur <strong>Convertir</strong>. Le résultat
          affiche le bloc ou le timestamp Unix estimé, la date dans le fuseau horaire de votre
          navigateur avec sa forme ISO 8601 UTC en dessous, le nombre de blocs par jour et le temps
          de bloc utilisé.
        </P>
        <P>
          L&apos;outil n&apos;interroge pas la chaîne. Il multiplie un temps de bloc fixe par
          chaîne par la distance à un point de référence, un bloc dont le timestamp est connu :
        </P>
        <Pre label="Formules">{`
timestamp = referenceTimestamp + (block - referenceBlock) * blockTime
block     = referenceBlock + floor((timestamp - referenceTimestamp) / blockTime)
`}</Pre>
        <P>
          Si vous laissez <strong>Bloc de référence</strong> et{" "}
          <strong>Timestamp de référence</strong> vides, l&apos;outil utilise un bloc récent de la
          chaîne sélectionnée dont le timestamp d&apos;en-tête est intégré, et une note sous le
          résultat l&apos;indique. Remplissez les deux champs pour utiliser votre propre référence ;
          n&apos;en remplir qu&apos;un seul est une erreur.
        </P>
        <Table
          caption="Temps de bloc et références intégrées"
          head={["Chaîne", "Temps de bloc utilisé", "Blocs par jour", "Référence intégrée"]}
          rows={[
            ["Ethereum", "12 s", "7 200", "bloc 26 600 000 à 1796908139"],
            ["Polygon", "1,5 s", "57 600", "bloc 98 800 000 à 1796905507"],
            ["BSC", "0,45 s", "192 000", "bloc 138 000 000 à 1796666834"],
            ["Arbitrum", "0,25 s", "345 600", "bloc 530 000 000 à 1796360537"],
            ["Optimism", "2 s", "43 200", "bloc 160 000 000 à 1795598777"],
          ]}
        />
        <P>
          Les champs numériques acceptent les séparateurs de milliers, donc <C>20,000,000</C>,{" "}
          <C>20_000_000</C> et <C>20 000 000</C> désignent tous le bloc 20 000 000. Tout le reste
          qui n&apos;est pas un nombre entier, comme <C>20abc</C> ou <C>1,0000</C>, est rejeté avec
          une erreur. Changer de chaîne ou de mode efface le résultat mais conserve ce que vous avez
          saisi, point de référence compris. Tout est calculé dans votre navigateur, et rien de ce
          que vous saisissez n&apos;est envoyé nulle part.
        </P>
      </Section>

      <Section title="Un exemple détaillé et l'ampleur de la dérive">
        <P>
          Le bloc Ethereum 20 000 000 a pour timestamp d&apos;en-tête <C>1717281407</C>. Avec cette
          référence, le bloc 21 000 000 donne :
        </P>
        <Pre label="Bloc → Timestamp, Ethereum">{`
Reference Block      20000000
Reference Timestamp  1717281407
Block Number         21000000

Unix Timestamp       1729281407
ISO:                 2024-10-18T19:56:47.000Z
`}</Pre>
        <P>
          Le timestamp réel du bloc 21 000 000 est <C>1729345547</C>, soit 64 140 secondes (près de
          18 heures) plus tard. Ethereum a un slot toutes les 12 secondes, mais certains slots ne
          reçoivent aucun bloc, donc un million de blocs prennent plus de 12 millions de secondes.
          Dans l&apos;autre sens, le timestamp réel <C>1729345547</C> se convertit en bloc{" "}
          <C>21,005,345</C> au lieu de 21 000 000.
        </P>
        <P>
          L&apos;erreur augmente avec la distance à la référence. Avec les champs de référence
          vides, le même timestamp compte à rebours depuis le bloc intégré 26 600 000 et aboutit au
          bloc <C>20,969,784</C>, et le bloc 18 000 000 donne <C>1693708139</C>{" "}
          (2023-09-03T02:28:59Z), 641 244 secondes (environ 7,4 jours) après son timestamp réel{" "}
          <C>1693066895</C>. Pour les anciens blocs, saisissez une référence proche de votre cible.
          Les chaînes dérivent aussi pour leurs propres raisons :
        </P>
        <List>
          <Item>
            <strong>Arbitrum</strong> produit des blocs au fil des transactions, pas selon une
            horloge fixe, donc 0,25 seconde n&apos;est qu&apos;une moyenne approximative. Sa{" "}
            <Ext href="https://docs.arbitrum.io/build-decentralized-apps/arbitrum-vs-ethereum/block-numbers-and-time">
              documentation sur les numéros de bloc et le temps
            </Ext>{" "}
            explique aussi pourquoi <C>block.number</C> dans un contrat y renvoie un numéro de bloc
            Ethereum.
          </Item>
          <Item>
            <strong>BNB Smart Chain</strong> et <strong>Polygon</strong> ont raccourci leur
            intervalle de bloc lors de hard forks passés (BSC a commencé à 3 secondes, Polygon à
            environ 2), donc le temps de bloc actuel ne vaut pas pour les blocs plus anciens.
            Utilisez un point de référence proche de votre cible.
          </Item>
          <Item>
            <strong>Ethereum</strong> avant The Merge (bloc 15 537 394) avait des blocs en
            proof-of-work d&apos;environ 13 secondes en moyenne. Gardez la référence du même côté
            de ce bloc que votre cible.
          </Item>
        </List>
      </Section>

      <Section title="Erreurs fréquentes">
        <List>
          <Item>
            <strong>Cliquer sur Utiliser maintenant sans le bloc correspondant.</strong>{" "}
            <strong>Utiliser maintenant</strong> remplit seulement le timestamp de référence avec
            l&apos;heure actuelle. Le bloc de référence doit être le dernier numéro de bloc de la
            chaîne à ce moment, pris dans un explorateur ou sur un nœud ; si un seul des deux champs
            est rempli, l&apos;outil demande l&apos;autre.
          </Item>
          <Item>
            <strong>Des millisecondes au lieu de secondes.</strong> Les timestamps de bloc sont en
            secondes Unix, 10 chiffres pour les dates actuelles. Une valeur à 13 chiffres issue de{" "}
            <C>Date.now()</C> en JavaScript est en millisecondes.
          </Item>
          <Item>
            <strong>Une référence d&apos;une autre chaîne.</strong> Le point de référence doit
            provenir de la chaîne sélectionnée sous <strong>Sélectionner la chaîne</strong> ; un
            numéro de bloc d&apos;une chaîne ne signifie rien sur une autre.
          </Item>
        </List>
        <P>
          Une <strong>Date cible</strong> est lue comme minuit UTC : <C>2024-10-19</C> devient{" "}
          <C>1729296000</C>, qui se convertit en bloc <C>21,001,216</C> avec la référence du bloc
          20 000 000 ci-dessus. Les estimations de bloc sont arrondies à l&apos;inférieur, et une
          heure antérieure au premier bloc de la chaîne est rejetée.
        </P>
      </Section>

      <Section title="Obtenir la valeur exacte">
        <P>
          Chaque en-tête de bloc stocke son propre timestamp, donc lorsque vous avez besoin de la
          valeur réelle plutôt que d&apos;une estimation, interrogez un nœud. La méthode JSON-RPC{" "}
          <Ext href="https://ethereum.org/en/developers/docs/apis/json-rpc/#eth_getblockbynumber">
            eth_getBlockByNumber
          </Ext>{" "}
          le renvoie en hex, et{" "}
          <Ext href="https://getfoundry.sh/cast/overview">cast de Foundry</Ext> propose des
          commandes dans les deux sens :
        </P>
        <Pre label="Shell (Foundry)">{`
# Timestamp of a block
cast block 21000000 --field timestamp --rpc-url $RPC_URL

# Block closest to a timestamp
cast find-block 1729345547 --rpc-url $RPC_URL
`}</Pre>
        <P>
          L&apos;estimation reste utile pour planifier : combien de blocs couvre un timelock de 2
          jours, ou à peu près quand se clôturera un vote de gouvernance qui se termine à un bloc
          donné. Pour convertir le résultat Unix dans d&apos;autres formats, utilisez le{" "}
          <ToolLink id="epoch-converter" locale="fr">
            convertisseur de timestamp Unix
          </ToolLink>
          . Pour les délais mesurés en secondes, le{" "}
          <ToolLink id="timelock-transaction-builder" locale="fr">
            constructeur de transactions timelock
          </ToolLink>{" "}
          vous aide à préparer l&apos;appel planifié.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment convertir un numéro de bloc Ethereum en date ?",
      answer:
        "Pour une réponse exacte, lisez l'en-tête du bloc : eth_getBlockByNumber renvoie son timestamp en secondes Unix. Pour une estimation, saisissez le bloc dans ce convertisseur ; il ajoute 12 secondes par bloc sur Ethereum, en comptant à partir d'un bloc récent intégré ou d'un bloc et d'un timestamp de référence que vous saisissez.",
    },
    {
      question: "Combien de blocs sont produits par jour ?",
      answer:
        "Avec les temps de bloc utilisés par cet outil : 7 200 sur Ethereum (12 s), 57 600 sur Polygon (1,5 s), 192 000 sur BSC (0,45 s), 345 600 sur Arbitrum (0,25 s) et 43 200 sur Optimism (2 s). Les chiffres réels diffèrent, car Ethereum manque certains slots et Arbitrum crée des blocs à la demande.",
    },
    {
      question: "Pourquoi l'estimation diffère-t-elle de l'explorateur de blocs ?",
      answer:
        "L'outil suppose que chaque bloc prend exactement le temps de bloc de la chaîne. Les chaînes réelles sautent des slots, produisent des blocs irrégulièrement ou ont changé leur temps de bloc lors d'un hard fork, donc l'erreur augmente avec la distance au bloc de référence. Du bloc 20 000 000 au bloc 21 000 000 sur Ethereum, l'estimation a environ 18 heures d'avance.",
    },
    {
      question: "Ai-je besoin d'un bloc de référence ?",
      answer:
        "Non. Sans référence, l'outil compte à partir d'un bloc récent de la chaîne sélectionnée dont le timestamp d'en-tête est connu. Pour des blocs ou des dates éloignés de ce bloc, saisissez un bloc de référence et son timestamp proches de votre cible pour une meilleure estimation.",
    },
    {
      question: "Le convertisseur appelle-t-il un nœud RPC ?",
      answer:
        "Non. Il fait le calcul dans votre navigateur à partir de temps de bloc fixes et du point de référence intégré ou saisi, et n'envoie rien sur le réseau.",
    },
  ],
};
