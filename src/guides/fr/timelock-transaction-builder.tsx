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

// Every output below is asserted in
// src/tools/__tests__/timelock-transaction-builder-guide.test.tsx, with the clock
// fixed at Unix time 1767225600. The Timelock rules are those of Compound's
// Timelock.sol and OpenZeppelin's TimelockController.sol.

export const guide: ToolGuide = {
  heading: "Constructeur de transaction timelock",
  features: [
    "Compound Timelock (queueTransaction) et OpenZeppelin TimelockController (schedule)",
    "Encode en ABI l'appel cible à partir d'une signature de fonction et de paramètres séparés par des virgules",
    "Calldata de mise en file/schedule et d'exécution prêt à envoyer au contrat timelock",
    "ETA avec une marge de sécurité configurable, en timestamp Unix et en heure locale",
    "Valeur en ETH convertie en wei, chaque saisie est validée avec un message d'erreur clair",
  ],
  body: (
    <>
      <Section title="Construire le calldata de mise en file et d'exécution d'un timelock">
        <P>
          Choisissez le <strong>Type de timelock</strong>, puis renseignez{" "}
          <strong>Adresse du contrat cible</strong> (le contrat que le timelock appellera),{" "}
          <strong>Signature de fonction</strong> (par exemple <C>transfer(address,uint256)</C>),{" "}
          <strong>Paramètres (séparés par des virgules)</strong>, <strong>Valeur (ETH)</strong>{" "}
          et le délai dans <strong>Délai (jours)</strong> et <strong>Délai (heures)</strong>, puis
          cliquez sur <strong>Générer les données de timelock</strong>. L&apos;outil
          affiche :
        </P>
        <List>
          <Item>
            <strong>Calldata de fonction</strong> : le sélecteur suivi des paramètres encodés
            en ABI, c&apos;est-à-dire l&apos;appel que le timelock adressera à la cible.
          </Item>
          <Item>
            Les arguments des fonctions de mise en file (ou schedule) et d&apos;exécution en JSON,
            ainsi que les mêmes appels encodés en ABI sous <strong>Calldata de queueTransaction</strong>{" "}
            et <strong>Calldata de executeTransaction</strong> (ou <strong>Calldata de schedule</strong>{" "}
            et <strong>Calldata de execute</strong>). Envoyez-les à l&apos;adresse du timelock, par
            exemple depuis un Safe ou une proposition de gouvernance.
          </Item>
          <Item>
            L&apos;heure d&apos;exécution au plus tôt, en timestamp Unix et selon la langue et le
            fuseau horaire de votre navigateur.
          </Item>
        </List>
        <P>
          Tout est calculé dans votre navigateur avec viem et l&apos;outil n&apos;effectue aucune
          requête réseau. Il ne connecte aucun wallet et n&apos;envoie rien on-chain. Une saisie
          invalide affiche un message au-dessus des résultats à la place de la sortie.
        </P>
      </Section>

      <Section title="Syntaxe des paramètres">
        <P>
          La signature peut contenir des noms de paramètres et un mot-clé <C>function</C> en
          tête ; <C>function transfer(address to, uint256 amount)</C> est normalisée en{" "}
          <C>transfer(address,uint256)</C> avant le calcul du sélecteur. Les paramètres sont
          séparés par des virgules, dans l&apos;ordre de la signature :
        </P>
        <Table
          head={["Type", "Comment l'écrire", "Exemple"]}
          rows={[
            [<C key="t">address</C>, "0x suivi de 40 caractères hex ; une casse mixte doit être un checksum valide", <C key="e">0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC</C>],
            [<C key="t">uint / int</C>, "Décimal ou hex 0x, sans exposant ni séparateurs ; conservé exactement sous forme de bigint", <C key="e">1000000</C>],
            [<C key="t">bool</C>, <><C>true</C> ou <C>false</C></>, <C key="e">true</C>],
            [<C key="t">bytes / bytesN</C>, "Hex 0x de longueur paire ; bytesN doit faire exactement N octets", <C key="e">0xa9059cbb</C>],
            [<C key="t">string</C>, "Texte brut, ou entre guillemets doubles s'il contient une virgule", <C key="e">&quot;a, b&quot;</C>],
            [<C key="t">T[]</C>, "Crochets", <C key="e">[1, 2, 3]</C>],
            [<C key="t">tuple</C>, "Parenthèses", <C key="e">(255, true)</C>],
          ]}
        />
        <P>
          <strong>Valeur (ETH)</strong> est un nombre décimal simple comme <C>0.5</C>, converti en
          wei (<C>500000000000000000</C>) ; <C>1,5</C>, <C>1e3</C>, les nombres négatifs et
          plus de 18 décimales sont refusés. Les champs de délai acceptent des jours et des heures
          entiers.
        </P>
      </Section>

      <Section title="Fonctionnement d'un Timelock de type Compound">
        <P>
          Le <Ext href="https://github.com/compound-finance/compound-protocol/blob/master/contracts/Timelock.sol">Compound Timelock</Ext>{" "}
          (également utilisé par de nombreux forks de Governor Alpha et Governor Bravo) permet
          uniquement à son <C>admin</C>, généralement un contrat de gouvernance, de mettre un
          appel en file puis de l&apos;exécuter plus tard :
        </P>
        <Pre label="Solidity (Compound Timelock)">{`
function queueTransaction(address target, uint value, string signature, bytes data, uint eta)
function executeTransaction(address target, uint value, string signature, bytes data, uint eta)
function cancelTransaction(address target, uint value, string signature, bytes data, uint eta)

txHash = keccak256(abi.encode(target, value, signature, data, eta))
`}</Pre>
        <Table
          head={["Règle", "Valeur dans le Timelock de Compound"]}
          rows={[
            ["Mise en file : eta doit valoir au moins", <C key="v">block.timestamp + delay</C>],
            ["Exécution : pas avant", <C key="v">eta</C>],
            ["Exécution : pas après", <><C>eta + GRACE_PERIOD</C> (14 jours), sinon l&apos;appel est périmé</>],
            ["Délai autorisé", "De MINIMUM_DELAY 2 jours à MAXIMUM_DELAY 30 jours"],
          ]}
        />
        <P>
          L&apos;exécution doit utiliser exactement les cinq arguments mis en file, car le
          timelock les retrouve par <C>txHash</C>. C&apos;est pourquoi les JSON de mise en file et
          d&apos;exécution sont identiques. L&apos;appel d&apos;exécution doit aussi transporter{" "}
          <C>value</C> wei, puisque le timelock les transmet.
        </P>
        <SubSection title="Signature et data">
          <P>
            Avec une signature non vide, le timelock construit l&apos;appel sous la forme{" "}
            <C>abi.encodePacked(bytes4(keccak256(bytes(signature))), data)</C>. Ainsi,{" "}
            <C>data</C> ne doit contenir que les arguments encodés en ABI ; un sélecteur dans{" "}
            <C>data</C> apparaîtrait deux fois. L&apos;outil remplit <C>data</C> avec l&apos;
            <strong>Argument data (paramètres encodés)</strong> et <C>signature</C> avec la
            signature canonique.
          </P>
        </SubSection>
        <SubSection title="La marge de sécurité de l'ETA">
          <P>
            L&apos;ETA correspond à l&apos;heure actuelle plus le délai plus la{" "}
            <strong>Marge de sécurité de l&apos;ETA (minutes)</strong>, 10 minutes par défaut.
            Sans marge, la transaction de mise en file est minée quelques secondes après le calcul
            de l&apos;ETA et échoue avec <C>Estimated execution block must satisfy delay.</C>{" "}
            Augmentez la marge lorsque la transaction de mise en file doit d&apos;abord recueillir
            des signatures multisig ou passer un vote de gouvernance ; mettez-la à <C>0</C>{" "}
            pour obtenir exactement maintenant plus le délai.
          </P>
        </SubSection>
      </Section>

      <Section title="Exemple détaillé : mettre en file un transfert de tokens">
        <P>
          Type de timelock <strong>Compound Timelock</strong>, cible USDC sur le mainnet (
          <C>0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48</C>), signature{" "}
          <C>transfer(address,uint256)</C>, paramètres{" "}
          <C>0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC, 1000000</C> (1 USDC vers une adresse de
          test publique), valeur <C>0</C>, un délai de 2 jours et la marge par défaut de 10
          minutes. Généré au temps Unix <C>1767225600</C>, l&apos;ETA vaut <C>1767399000</C>{" "}
          (172 800 secondes plus 600) et l&apos;outil donne :
        </P>
        <Pre label="Calldata de fonction">{`
0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240
`}</Pre>
        <Pre label="Données de mise en file de transaction">{`
{
  "target": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  "value": "0",
  "signature": "transfer(address,uint256)",
  "data": "0x0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
  "eta": "1767399000"
}
`}</Pre>
        <P>
          Le champ <C>data</C> est le calldata de fonction sans son sélecteur <C>0xa9059cbb</C>.
          L&apos;outil encode aussi l&apos;appel au timelock, qui commence par le sélecteur de{" "}
          <C>queueTransaction</C>, <C>0x3a66f901</C> :
        </P>
        <Pre label="Calldata de queueTransaction">{`
0x3a66f901000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000a000000000000000000000000000000000000000000000000000000000000000e00000000000000000000000000000000000000000000000000000000069585e5800000000000000000000000000000000000000000000000000000000000000197472616e7366657228616464726573732c75696e74323536290000000000000000000000000000000000000000000000000000000000000000000000000000400000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240
`}</Pre>
      </Section>

      <Section title="OpenZeppelin TimelockController">
        <P>
          Le <Ext href="https://docs.openzeppelin.com/contracts/5.x/api/governance#TimelockController">TimelockController d&apos;OpenZeppelin</Ext>{" "}
          fonctionne différemment : <C>schedule(target, value, data, predecessor, salt, delay)</C>{" "}
          prend le calldata complet (sélecteur compris) et un <C>delay</C> relatif en secondes, et
          le contrat calcule l&apos;heure de disponibilité à partir du bloc de la transaction
          schedule, si bien qu&apos;aucune marge de sécurité n&apos;est nécessaire.{" "}
          <C>execute(target, value, payload, predecessor, salt)</C> reprend les mêmes valeurs.{" "}
          <strong>Predecessor (bytes32)</strong> et <strong>Salt (bytes32)</strong> valent zéro
          par défaut. Il n&apos;y a pas de période de grâce : une opération prête reste
          exécutable jusqu&apos;à son exécution ou son annulation.
        </P>
        <P>
          Le même transfert avec le type <strong>OpenZeppelin TimelockController</strong> donne un{" "}
          <strong>Horodatage de disponibilité (Unix)</strong> de <C>1767398400</C> et :
        </P>
        <Pre label="Données de la transaction schedule">{`
{
  "target": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  "value": "0",
  "data": "0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
  "predecessor": "0x0000000000000000000000000000000000000000000000000000000000000000",
  "salt": "0x0000000000000000000000000000000000000000000000000000000000000000",
  "delay": "172800"
}
`}</Pre>
        <P>
          Le <strong>Calldata de schedule</strong> commence par <C>0x01d5062a</C> et le{" "}
          <strong>Calldata de execute</strong> par <C>0x134008d3</C>.
        </P>
      </Section>

      <Section title="Messages de validation">
        <Table
          head={["Message", "Cause"]}
          rows={[
            ["Adresse cible invalide", "La cible n'est pas une adresse valide (ou son checksum est incorrect)."],
            [<C key="m">La signature attend 2 paramètres, mais 1 ont été fournis</C>, "Le nombre de paramètres ne correspond pas à la signature."],
            [<C key="m">Le paramètre 2 (uint256) est invalide : 1e6</C>, "Une valeur ne correspond pas à son type ; écrivez les entiers en toutes lettres, sans notation abrégée."],
            [<C key="m">Value (ETH) doit être un nombre décimal positif ou nul avec au plus 18 décimales, par ex. 0.5</C>, <>Par exemple <C>1,5</C> ou <C>1e3</C>.</>],
            ["Les jours et heures du délai doivent être des nombres entiers positifs ou nuls", <>Par exemple <C>1.5</C> jour ; mettez les 12 heures restantes dans le champ des heures.</>],
            ["Le délai doit être supérieur à 0", "Les deux champs de délai sont vides ou à zéro."],
          ]}
        />
      </Section>

      <Section title="Erreurs courantes">
        <List>
          <Item>
            <strong>Le mauvais type de timelock.</strong> Le <C>data</C> de Compound n&apos;a pas
            de sélecteur et son <C>eta</C> est absolu ; le <C>data</C> de TimelockController
            est le calldata complet et son <C>delay</C> est relatif. Les confondre fait échouer
            l&apos;appel ou lui fait faire autre chose.
          </Item>
          <Item>
            <strong>Un délai inférieur au minimum du contrat.</strong> Lisez d&apos;abord{" "}
            <C>delay()</C> (Compound) ou <C>getMinDelay()</C> (TimelockController) ; un délai
            plus court fait échouer la transaction.
          </Item>
          <Item>
            <strong>Une marge trop faible.</strong> Si la transaction de mise en file attend des
            signatures multisig pendant une heure, une marge de 10 minutes ne suffit pas. L&apos;ETA
            est figée au moment où vous cliquez sur <strong>Générer les données de timelock</strong>.
          </Item>
          <Item>
            <strong>Lire l&apos;heure locale comme de l&apos;UTC.</strong> L&apos;heure lisible
            utilise le fuseau horaire de votre navigateur ; le timestamp Unix est la valeur
            qui part on-chain. Le{" "}
            <ToolLink id="epoch-converter" locale="fr">convertisseur epoch</ToolLink> l&apos;affiche
            en UTC.
          </Item>
          <Item>
            <strong>Exécuter trop tard (Compound).</strong> Après <C>eta</C> plus la période de
            grâce de 14 jours, l&apos;appel ne peut plus être exécuté et doit être remis en file.
          </Item>
        </List>
        <P>
          Pour vérifier un calldata, décodez-le avec l&apos;{" "}
          <ToolLink id="abi-encoder" locale="fr">encodeur ABI</ToolLink> ou retrouvez un sélecteur
          avec le{" "}
          <ToolLink id="function-selector" locale="fr">calculateur de sélecteur de fonction</ToolLink>.
          Si un multisig Safe est l&apos;admin ou le proposer du timelock, le{" "}
          <ToolLink id="safe-batch-builder" locale="fr">constructeur de batch Safe</ToolLink>{" "}
          transforme le calldata de mise en file en fichier Transaction Builder. D&apos;autres
          outils se trouvent dans les{" "}
          <PageLink href="/?category=web3" locale="fr">outils pour développeurs Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment l'ETA d'un timelock est-elle calculée ?",
      answer:
        "Pour un Timelock de type Compound, l'ETA est un timestamp Unix : l'heure actuelle plus le délai du timelock plus une marge de sécurité (10 minutes par défaut dans cet outil). Le contrat refuse un appel de mise en file dont l'eta est antérieure à block.timestamp plus delay, et l'appel peut être exécuté de eta jusqu'à eta plus la période de grâce de 14 jours. Le TimelockController d'OpenZeppelin prend à la place un délai relatif, il n'a donc pas d'argument ETA.",
    },
    {
      question: "Que faut-il mettre dans le champ data de queueTransaction ?",
      answer:
        "Lorsqu'une signature est définie, uniquement les arguments encodés en ABI : le Timelock ajoute lui-même bytes4(keccak256(signature)) en tête, donc un sélecteur dans data apparaîtrait deux fois. L'outil l'affiche sous Argument data (paramètres encodés) et l'utilise dans le calldata de mise en file et d'exécution.",
    },
    {
      question: "Pourquoi queueTransaction échoue-t-il avec « Estimated execution block must satisfy delay » ?",
      answer:
        "L'eta est inférieure au timestamp du bloc actuel plus le délai du timelock, généralement parce que la transaction de mise en file a été minée plus tard que prévu. Générez à nouveau avec une marge de sécurité de l'ETA plus grande.",
    },
    {
      question: "Cet outil fonctionne-t-il avec le TimelockController d'OpenZeppelin ?",
      answer:
        "Oui. Choisissez OpenZeppelin TimelockController : data devient le calldata complet, le délai est passé en secondes, predecessor et salt valent zéro par défaut, et l'outil encode les appels schedule et execute.",
    },
  ],
};
