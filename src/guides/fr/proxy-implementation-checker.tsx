import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";
import { adminSlot, beaconSlot, implementationSlot, proxiableSlot } from "@/lib/web3/proxy-detection";

// Slot values come from the tool's own constants; the guide test
// (src/lib/__tests__/proxy-detection-guide.test.ts) checks them against EIP-1967 and EIP-1822.
const slotRows = [
  ["Implémentation", "bytes32(uint256(keccak256('eip1967.proxy.implementation')) - 1)", implementationSlot],
  ["Admin", "bytes32(uint256(keccak256('eip1967.proxy.admin')) - 1)", adminSlot],
  ["Beacon", "bytes32(uint256(keccak256('eip1967.proxy.beacon')) - 1)", beaconSlot],
  ["Logique EIP-1822 (PROXIABLE)", "keccak256('PROXIABLE')", proxiableSlot],
].map(([name, derivation, slot]) => [name, <C key="d">{derivation}</C>, <C key="s">{slot}</C>]);

export const guide: ToolGuide = {
  heading: "Vérificateur d'adresse d'implémentation de proxy",
  features: [
    "Lit les slots EIP-1967 d'implémentation, d'admin et de beacon via n'importe quel RPC EVM",
    "Suit un proxy beacon jusqu'à son implémentation",
    "Détecte les proxys minimaux ERC-1167 à partir de leur bytecode",
    "Se rabat sur l'ancien slot EIP-1822 PROXIABLE et sur une fonction implementation()",
    "Affiche chaque storage slot lu avec sa valeur brute",
    "Liens explorer pour Ethereum, Sepolia, OP Mainnet, Base, Arbitrum One, Polygon et BNB Smart Chain",
  ],
  body: (
    <>
      <Section title="Vérifier l'implémentation d'un proxy">
        <P>
          Collez l&apos;adresse du proxy, gardez ou remplacez l&apos;URL RPC et cliquez sur{" "}
          <strong>Vérifier le proxy</strong>. Le champ RPC contient au départ{" "}
          <C>https://eth.llamarpc.com</C>, un endpoint public Ethereum mainnet qui ne demande
          aucune clé. Pour toute autre chaîne EVM, collez l&apos;URL RPC de cette chaîne. Les
          lectures partent de votre navigateur directement vers cette URL, donc le fournisseur RPC
          voit l&apos;adresse que vous vérifiez.
        </P>
        <P>Le résultat affiche :</P>
        <List>
          <Item>le type de proxy détecté par l&apos;outil et le chain ID renvoyé par le RPC ;</Item>
          <Item>l&apos;adresse d&apos;implémentation, plus l&apos;admin et le beacon quand ces slots sont renseignés ;</Item>
          <Item>chaque storage slot lu, avec la valeur brute sur 32 octets ;</Item>
          <Item>
            des liens explorer pour Ethereum, Sepolia, OP Mainnet, Base, Arbitrum One, Polygon et
            BNB Smart Chain, choisis d&apos;après le chain ID (les autres chaînes n&apos;ont pas de liens) ;
          </Item>
          <Item>un extrait viem qui lit le slot d&apos;implémentation de ce proxy.</Item>
        </List>
        <P>
          Pour d&apos;autres outils de contrats, comme le{" "}
          <ToolLink id="contract-storage-slot" locale="fr">calculateur de storage slot</ToolLink>, consultez la catégorie{" "}
          <PageLink href="/?category=web3" locale="fr">Outils Web3</PageLink>.
        </P>
      </Section>

      <Section title="Les storage slots EIP-1967">
        <P>
          Un proxy conserve son état et transmet chaque appel par <C>delegatecall</C> à un contrat
          d&apos;implémentation. L&apos;adresse de l&apos;implémentation doit se trouver dans le
          stockage du proxy lui-même, dans un slot que les variables de l&apos;implémentation
          n&apos;utiliseront jamais.{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext> fixe ces slots, ce qui
          permet à n&apos;importe quel outil de les retrouver :
        </P>
        <Table
          caption="Storage slots de proxy EIP-1967 et EIP-1822"
          head={["Slot", "Dérivation", "Valeur"]}
          rows={slotRows}
        />
        <P>
          Le <C>- 1</C> sert à ce que le hash n&apos;ait aucune préimage connue : avec un simple{" "}
          <C>keccak256(&quot;eip1967.proxy.implementation&quot;)</C>, qui se termine par <C>...bbd</C>{" "}
          au lieu de <C>...bbc</C>, une clé de mapping fabriquée pourrait en théorie tomber sur le
          slot. Chaque slot contient une adresse complétée à gauche jusqu&apos;à 32 octets, donc
          l&apos;adresse correspond aux 20 derniers octets. Le slot beacon n&apos;est censé servir
          que lorsque le slot d&apos;implémentation est vide.
        </P>
        <P>
          EIP-1967 définit aussi les événements qui enregistrent les changements : <C>Upgraded(address indexed
          implementation)</C>, <C>BeaconUpgraded(address indexed beacon)</C> et{" "}
          <C>AdminChanged(address previousAdmin, address newAdmin)</C>. Le vérificateur lit
          uniquement l&apos;état actuel ; pour l&apos;historique des mises à jour, interrogez les
          logs <C>Upgraded</C> du proxy (topic{" "}
          <C>0xbc7cd75a20ee27fd9adebab32041f755214dbc6bffa90cc0225b39da2e5c2d3b</C>) avec{" "}
          <C>eth_getLogs</C> ou un block explorer.
        </P>
      </Section>

      <Section title="Les patterns de proxy et la façon dont chacun est détecté">
        <P>Le vérificateur exécute ces étapes dans l&apos;ordre et s&apos;arrête à la première correspondance :</P>
        <List ordered>
          <Item>
            <C>eth_getCode</C> : aucun code signifie que l&apos;adresse n&apos;est pas un contrat
            sur cette chaîne. Si le code est exactement le proxy minimal ERC-1167, l&apos;outil
            renvoie l&apos;implémentation tirée du bytecode.
          </Item>
          <Item>Les slots EIP-1967 d&apos;implémentation et d&apos;admin.</Item>
          <Item>
            Le slot beacon EIP-1967, puis un appel à <C>implementation()</C> sur le beacon.
          </Item>
          <Item>Le slot EIP-1822 <C>PROXIABLE</C>.</Item>
          <Item>
            Un appel à <C>implementation()</C> sur le contrat lui-même, pour les proxys
            personnalisés qui l&apos;exposent.
          </Item>
        </List>
        <P>Si aucune de ces étapes ne trouve d&apos;adresse, l&apos;outil indique que le contrat ne ressemble pas à un proxy.</P>
        <SubSection title="Proxy transparent">
          <P>
            Le <C>TransparentUpgradeableProxy</C> d&apos;OpenZeppelin stocke l&apos;implémentation
            dans le slot EIP-1967 et un admin dans le slot admin. Seul l&apos;admin peut faire la
            mise à jour, et les appels venant de l&apos;admin ne sont pas transmis à
            l&apos;implémentation. Dans OpenZeppelin Contracts 5.x, le proxy déploie son propre
            contrat <C>ProxyAdmin</C>, donc le slot admin contient ce contrat et c&apos;est son{" "}
            <C>owner()</C> qui peut faire la mise à jour.
          </P>
        </SubSection>
        <SubSection title="UUPS (slot ERC-1967, ancien slot ERC-1822)">
          <P>
            Dans les proxys UUPS, la fonction de mise à jour se trouve dans l&apos;implémentation,
            pas dans le proxy. Le <C>UUPSUpgradeable</C> d&apos;OpenZeppelin stocke l&apos;adresse
            dans le slot d&apos;implémentation EIP-1967 et n&apos;utilise le{" "}
            <C>proxiableUUID()</C> d&apos;ERC-1822 que comme contrôle de compatibilité pendant les
            mises à jour, donc l&apos;outil le trouve à l&apos;étape 2. Les proxys plus anciens
            construits sur le brouillon original{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1822">EIP-1822</Ext> (statut : Stagnant)
            gardent l&apos;adresse à <C>keccak256(&quot;PROXIABLE&quot;)</C>, que lit l&apos;étape
            4.
          </P>
          <P>
            Pour les proxys EIP-1967, l&apos;outil ajoute une indication tirée du slot admin :
            renseigné, il s&apos;agit généralement d&apos;un proxy transparent ; vide, c&apos;est
            typique d&apos;UUPS. C&apos;est une heuristique, pas une preuve ; lisez le code de
            l&apos;implémentation pour confirmer comment les mises à jour sont autorisées.
          </P>
        </SubSection>
        <SubSection title="Proxy beacon">
          <P>
            Un <C>BeaconProxy</C> stocke l&apos;adresse d&apos;un contrat beacon et lui demande
            l&apos;implémentation à chaque appel. Une seule mise à jour du beacon déplace tous les
            proxys qui pointent vers lui. L&apos;outil affiche l&apos;adresse du beacon et
            l&apos;implémentation que renvoie sa fonction <C>implementation()</C>.
          </P>
        </SubSection>
        <SubSection title="Proxys minimaux (clones ERC-1167) : non évolutifs, l'implémentation est dans le bytecode">
          <P>
            Un clone <Ext href="https://eips.ethereum.org/EIPS/eip-1167">ERC-1167</Ext> fait 45
            octets de code, avec l&apos;adresse d&apos;implémentation inscrite dedans :
          </P>
          <Pre label="Code runtime ERC-1167">{`
363d3d373d3d3d363d73 bebebebebebebebebebebebebebebebebebebebe 5af43d82803e903d91602b57fd5bf3
`}</Pre>
          <P>
            Les 20 octets du milieu (<C>bebebebe...</C> dans le standard) sont l&apos;implémentation.
            Rien ne peut les modifier, donc un clone n&apos;est pas évolutif et l&apos;outil ne lit
            aucun stockage pour lui. Seule cette forme exacte de 45 octets est reconnue ; la
            variante plus courte pour adresses vanity décrite dans ERC-1167 passe aux autres
            vérifications.
          </P>
        </SubSection>
        <SubSection title="Ce que le vérificateur ne détecte pas">
          <List>
            <Item>Les Diamonds (EIP-2535), qui routent chaque fonction vers une facet différente.</Item>
            <Item>
              Les proxys Safe, qui gardent l&apos;adresse de leur singleton dans le storage slot 0.
              Lisez-la vous-même avec <C>cast storage $PROXY 0</C>.
            </Item>
            <Item>Les anciens proxys OpenZeppelin, antérieurs à EIP-1967, qui utilisent leurs propres slots.</Item>
            <Item>L&apos;historique des mises à jour et la vérification du code source de l&apos;implémentation.</Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Lire le slot vous-même">
        <P>
          N&apos;importe quel nœud répond à <C>eth_getStorageAt</C> avec l&apos;adresse du proxy,
          le slot et un block tag. Définissez d&apos;abord <C>PROXY</C> sur l&apos;adresse du
          proxy :
        </P>
        <Pre label="Shell (JSON-RPC)">{`
curl -s https://eth.llamarpc.com \\
  -H 'Content-Type: application/json' \\
  -d '{"jsonrpc":"2.0","id":1,"method":"eth_getStorageAt",
       "params":["'"$PROXY"'","0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc","latest"]}'
`}</Pre>
        <P>
          La réponse est un mot de 32 octets. Un résultat{" "}
          <C>0x0000000000000000000000001234567890abcdef1234567890abcdef12345678</C> signifie que
          l&apos;implémentation est <C>0x1234567890AbcdEF1234567890aBcdef12345678</C> : retirez
          les 12 octets nuls et appliquez le checksum au reste. Un mot entièrement à zéro signifie
          que le slot est vide. Avec viem :
        </P>
        <Pre label="TypeScript (viem)">{`
import { createPublicClient, getAddress, http } from 'viem';

const client = createPublicClient({ transport: http('https://eth.llamarpc.com') });

const word = await client.getStorageAt({
  address: proxy,
  slot: '0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc',
});
const implementation = word && BigInt(word) !== 0n ? getAddress('0x' + word.slice(-40)) : undefined;
`}</Pre>
        <P>
          <Ext href="https://getfoundry.sh/cast/overview">Foundry</Ext> propose des raccourcis :{" "}
          <C>cast implementation</C> lit le slot d&apos;implémentation EIP-1967 (<C>--beacon</C>{" "}
          lit le slot beacon à la place), <C>cast admin</C> lit le slot admin, et{" "}
          <C>cast storage</C> lit n&apos;importe quel slot :
        </P>
        <Pre label="Shell (Foundry)">{`
cast implementation $PROXY --rpc-url $RPC_URL
cast admin $PROXY --rpc-url $RPC_URL
cast storage $PROXY 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc --rpc-url $RPC_URL
`}</Pre>
        <P>
          Dans un projet Hardhat avec le{" "}
          <Ext href="https://docs.openzeppelin.com/upgrades-plugins/api-hardhat-upgrades">
            plugin OpenZeppelin Upgrades
          </Ext>
          , <C>upgrades.erc1967.getImplementationAddress(proxy)</C>,{" "}
          <C>getAdminAddress</C> et <C>getBeaconAddress</C> font la même chose, et{" "}
          <C>upgrades.beacon.getImplementationAddress(beacon)</C> suit un beacon.
        </P>
      </Section>

      <Section title="Pourquoi c'est important : le risque de mise à jour">
        <P>
          Quiconque contrôle la mise à jour peut remplacer le code derrière l&apos;adresse, y
          compris la logique qui déplace vos tokens. Avant de vous intégrer à un proxy ou de lui
          donner une approbation, découvrez de qui il s&apos;agit :
        </P>
        <List>
          <Item>
            <strong>Transparent</strong> : le slot admin. S&apos;il contient un contrat{" "}
            <C>ProxyAdmin</C>, suivez son <C>owner()</C>.
          </Item>
          <Item>
            <strong>UUPS</strong> : le contrôle dans la fonction de mise à jour de
            l&apos;implémentation, souvent <C>owner()</C> ou un rôle. Vous pouvez{" "}
            <ToolLink id="access-control-visualizer" locale="fr">voir qui peut faire la mise à jour</ToolLink> à
            partir des rôles et des fonctions owner.
          </Item>
          <Item>
            <strong>Beacon</strong> : quiconque peut modifier le beacon, en général son{" "}
            <C>owner()</C>.
          </Item>
        </List>
        <P>
          Regardez ensuite ce qu&apos;est cette adresse. Un compte externe (EOA, sans code)
          signifie qu&apos;une seule clé peut faire la mise à jour à tout moment. Un multisig exige
          plusieurs signataires, et un timelock ajoute un délai pour que les utilisateurs puissent
          réagir avant que le changement prenne effet. Si c&apos;est vous qui faites la mise à
          jour, vous pouvez{" "}
          <ToolLink id="timelock-transaction-builder" locale="fr">construire une mise à jour avec timelock</ToolLink>{" "}
          ou regrouper l&apos;appel pour un multisig avec le{" "}
          <ToolLink id="safe-batch-builder" locale="fr">Safe batch builder</ToolLink>.
        </P>
        <P>
          Avant de faire pointer un proxy vers du nouveau code,{" "}
          <ToolLink id="delegatecall-analyzer" locale="fr">vérifiez le layout de stockage avant une mise à jour</ToolLink> :
          la nouvelle implémentation doit garder les variables existantes dans leurs slots. Après
          une mise à jour, relisez l&apos;implémentation avec ce vérificateur et{" "}
          <ToolLink id="bytecode-differ" locale="fr">comparez le bytecode des implémentations</ToolLink> entre
          l&apos;ancienne et la nouvelle adresse.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment trouver l'adresse d'implémentation d'un contrat proxy ?",
      answer:
        "Lisez le slot d'implémentation EIP-1967 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc avec eth_getStorageAt et prenez les 20 derniers octets. Le vérificateur ci-dessus le fait, et gère aussi les proxys beacon, les clones ERC-1167, l'ancien slot EIP-1822 et les contrats dotés d'une fonction implementation().",
    },
    {
      question: "Qu'est-ce que le slot d'implémentation EIP-1967 ?",
      answer:
        "C'est le storage slot bytes32(uint256(keccak256('eip1967.proxy.implementation')) - 1), soit 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc. Les proxys standard y stockent l'adresse de leur contrat de logique, complétée à gauche jusqu'à 32 octets.",
    },
    {
      question: "Quelle est la différence entre les proxys transparent, UUPS et beacon ?",
      answer:
        "Un proxy transparent a la fonction de mise à jour dans le proxy lui-même, appelable uniquement par un admin. Un proxy UUPS place la fonction de mise à jour dans l'implémentation. Un proxy beacon demande l'implémentation à un contrat beacon séparé, donc une seule mise à jour du beacon déplace plusieurs proxys à la fois.",
    },
    {
      question: "Comment savoir qui peut mettre à jour un proxy ?",
      answer:
        "Pour un proxy transparent, lisez le slot admin ; s'il contient un contrat ProxyAdmin, vérifiez son owner(). Pour UUPS, vérifiez le contrôle d'accès de la fonction de mise à jour de l'implémentation, souvent owner() ou un rôle. Pour un proxy beacon, vérifiez qui possède le beacon. Déterminez ensuite si cette adresse est une clé unique, un multisig ou un timelock.",
    },
    {
      question: "Pourquoi le vérificateur dit-il que mon contrat n'est pas un proxy ?",
      answer:
        "Aucune de ses vérifications n'a trouvé d'adresse : les slots EIP-1967 d'implémentation et de beacon et le slot EIP-1822 sont vides, le code n'est pas un clone ERC-1167, et le contrat n'a pas de fonction implementation(). Il peut s'agir d'un contrat ordinaire, ou d'un pattern que l'outil ne lit pas, comme un Diamond, un proxy Safe ou un ancien proxy personnalisé. Vérifiez aussi que l'URL RPC appartient bien à la chaîne sur laquelle se trouve le contrat.",
    },
    {
      question: "Est-ce que cela fonctionne sur d'autres chaînes qu'Ethereum ?",
      answer:
        "Oui, sur n'importe quelle chaîne EVM : remplacez l'URL RPC Ethereum mainnet par défaut par une URL RPC de cette chaîne. Les slots sont les mêmes partout. Des liens explorer apparaissent pour Ethereum, Sepolia, OP Mainnet, Base, Arbitrum One, Polygon et BNB Smart Chain ; sur les autres chaînes, vous obtenez les adresses sans liens.",
    },
  ],
};
