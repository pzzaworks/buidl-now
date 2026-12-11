import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { knownRoleIds } from "@/lib/web3/access-control";

// Role ids come from the tool's own constants. The analysis results quoted below
// are asserted in src/tools/__tests__/access-control-visualizer-guide.test.tsx.
const roleRows = Object.entries(knownRoleIds).map(([name, id]) => [
  <C key="n">{name}</C>,
  name === "DEFAULT_ADMIN_ROLE" ? "0x00 (bytes32 à zéro)" : <C key="d">{`keccak256("${name}")`}</C>,
  <C key="i">{id}</C>,
]);

export const guide: ToolGuide = {
  heading: "Visualiseur du contrôle d'accès des smart contracts",
  features: [
    "Classez une ABI comme AccessControl, Ownable ou basée sur des rôles d'après ses noms de fonctions",
    "Regroupez les fonctions privilégiées sous OWNER, DEFAULT_ADMIN_ROLE et les rôles conventionnels",
    "Avertissements pour le transfert de propriété en une étape, renounceOwnership et les fonctions non protégées",
    "Analysez un contrat déployé sans ABI ni clé API, en suivant les proxies jusqu'à l'implémentation",
    "Lisez on-chain le propriétaire, le propriétaire en attente, l'admin par défaut, l'état de pause, les admins et les membres des rôles",
  ],
  body: (
    <>
      <Section title="Analyser qui contrôle un contrat">
        <P>
          L&apos;outil propose deux modes de saisie. En mode <strong>ABI directe</strong>, collez
          l&apos;ABI du contrat dans <strong>ABI du contrat (JSON)</strong>. En mode{" "}
          <strong>Adresse du contrat</strong>, saisissez l&apos;adresse et conservez ou remplacez
          l&apos;<strong>URL RPC</strong>. Cliquez ensuite sur{" "}
          <strong>Analyser le contrôle d&apos;accès</strong>.
        </P>
        <P>Le résultat affiche :</P>
        <List>
          <Item>
            le <strong>Type de contrôle d&apos;accès</strong> : <C>AccessControl</C> lorsque les
            fonctions incluent <C>hasRole</C> et <C>getRoleAdmin</C>, <C>Ownable</C> avec{" "}
            <C>owner</C> et <C>transferOwnership</C>, <C>Roles</C> avec seulement <C>hasRole</C>,
            sinon <C>Unknown</C> ;
          </Item>
          <Item>les <strong>Avertissements de sécurité</strong>, s&apos;il y en a ;</Item>
          <Item>
            la <strong>Hiérarchie des rôles</strong>, chaque rôle étant indenté sous son rôle
            admin ;
          </Item>
          <Item>
            les <strong>Rôles et fonctions</strong>, les fonctions regroupées sous chaque rôle ;
          </Item>
          <Item>
            les <strong>Fonctions modifiant l&apos;état</strong> dont le nom contient <C>set</C>,{" "}
            <C>change</C>, <C>update</C>, <C>withdraw</C>, <C>transfer</C>, <C>grant</C> ou{" "}
            <C>revoke</C>, sous forme de liste à vérifier à la main.
          </Item>
        </List>
        <P>
          Le mode ABI s&apos;exécute entièrement dans votre navigateur. Le mode adresse envoie des
          requêtes JSON-RPC en lecture seule depuis votre navigateur vers l&apos;URL RPC du champ,
          qui est au départ un endpoint public Ethereum mainnet (
          <C>https://ethereum-rpc.publicnode.com</C>), donc ce fournisseur voit l&apos;adresse.
          Pour une autre chaîne EVM, collez l&apos;URL RPC de cette chaîne.
        </P>
      </Section>

      <Section title="Lire une ABI : un exemple Ownable">
        <P>
          L&apos;analyse de l&apos;ABI s&apos;appuie sur les noms des fonctions et leur mutabilité,
          pas sur le code. Une ABI avec <C>owner</C>, <C>transferOwnership</C>,{" "}
          <C>renounceOwnership</C>, <C>mint</C>, <C>setFee</C> et <C>withdraw</C> donne :
        </P>
        <Pre label="Résultat">{`
Access Control Type   Ownable
Security Warnings     Single-step ownership transfer detected - consider using two-step transfer
                      renounceOwnership() present - ensure it's intentional to allow abandoning the contract
Roles and Functions   OWNER: transferOwnership(), renounceOwnership()
                      MINTER_ROLE: mint()
State-Changing        transferOwnership() setFee() withdraw()
`}</Pre>
        <P>
          Ici, <C>MINTER_ROLE</C> est une étiquette, pas un rôle on-chain : les fonctions dont le
          nom contient <C>mint</C>, <C>pause</C>, <C>burn</C> ou <C>upgrade</C> sont regroupées
          sous le nom de rôle conventionnel correspondant. Ce n&apos;est que dans un contrat{" "}
          <C>AccessControl</C> que ces rôles reçoivent <C>DEFAULT_ADMIN_ROLE</C> comme admin
          supposé, ce qui les place un niveau en dessous dans la hiérarchie. Les fonctions qui
          prennent un argument dont le nom contient <C>role</C> sont aussi rassemblées dans un
          groupe <C>ROLE_BASED_ACCESS</C>.
        </P>
        <P>
          Comme il se base sur les noms, le mode ABI ne peut pas savoir si <C>setFee</C> est
          réellement protégée par <C>onlyOwner</C>, et des fonctions ordinaires comme le{" "}
          <C>transfer</C> d&apos;un ERC-20 apparaissent dans la liste des fonctions modifiant
          l&apos;état. Lisez le code source pour confirmer chacune d&apos;elles. L&apos;ABI doit
          être un tableau JSON ; un artefact de build complet comme <C>{`{"abi": [...]}`}</C> est
          rejeté, collez donc uniquement sa valeur <C>abi</C>.
        </P>
      </Section>

      <Section title="Analyser un contrat déployé par son adresse">
        <P>
          Le mode adresse ne nécessite ni ABI ni clé API d&apos;explorateur. Il détermine
          d&apos;abord si l&apos;adresse est un proxy (clone ERC-1167, slot d&apos;implémentation
          ou de beacon EIP-1967, slot EIP-1822, fonction <C>implementation()</C>, ou ancien slot
          OpenZeppelin <C>org.zeppelinos.proxy.implementation</C>), puis lit le code de
          l&apos;implémentation. Le dispatcher de fonctions de Solidity compare le sélecteur de 4
          octets de l&apos;appel à des constantes poussées sur la pile, donc l&apos;outil parcourt
          le bytecode à la recherche des sélecteurs d&apos;une liste fixe de fonctions connues :
          les fonctions Ownable et Ownable2Step, les fonctions AccessControl avec les getters
          énumérables, <C>defaultAdmin</C>, les getters <C>DEFAULT_ADMIN_ROLE</C>,{" "}
          <C>MINTER_ROLE</C>, <C>PAUSER_ROLE</C>, <C>BURNER_ROLE</C> et <C>UPGRADER_ROLE</C>,{" "}
          <C>paused</C>, <C>pause</C>, <C>unpause</C>, <C>mint</C>, <C>burn</C>,{" "}
          <C>burnFrom</C>, <C>upgradeTo</C> et <C>upgradeToAndCall</C>.
        </P>
        <P>
          Il appelle ensuite les fonctions de lecture trouvées, via le proxy, et les affiche sous{" "}
          <strong>État on-chain</strong> : le type de proxy et l&apos;implémentation, l&apos;admin
          du proxy, les adresses <C>owner()</C>, <C>pendingOwner()</C> et <C>defaultAdmin()</C>,
          la valeur de <C>paused()</C>, et pour chaque rôle connu son admin issu de{" "}
          <C>getRoleAdmin</C> et, sur les contrats AccessControlEnumerable, son nombre de membres
          avec jusqu&apos;à 10 membres. L&apos;admin lu sur la chaîne remplace l&apos;admin supposé
          dans la hiérarchie.
        </P>
        <P>
          Les fonctions portant d&apos;autres noms, ou d&apos;autres types de paramètres, ne sont
          pas dans la liste et ne sont pas signalées, et les rôles personnalisés portant
          d&apos;autres noms ne sont pas lus. Pour une vue complète, collez aussi l&apos;ABI
          vérifiée en mode ABI directe.
        </P>
      </Section>

      <Section title="Identifiants des rôles">
        <P>
          Dans{" "}
          <Ext href="https://docs.openzeppelin.com/contracts/5.x/access-control">
            OpenZeppelin AccessControl
          </Ext>
          , un rôle est un <C>bytes32</C>, généralement le hash keccak256 de son nom. Chaque rôle a
          un rôle admin dont les détenteurs peuvent l&apos;accorder et le révoquer, et{" "}
          <C>DEFAULT_ADMIN_ROLE</C> est l&apos;admin par défaut de tous les rôles, y compris de
          lui-même. Voici les identifiants utilisés par l&apos;outil :
        </P>
        <Table caption="Identifiants de rôles utilisés par le visualiseur" head={["Rôle", "Dérivation", "Id"]} rows={roleRows} />
        <P>
          Pour calculer l&apos;identifiant de n&apos;importe quel autre nom de rôle, hachez-le avec
          l&apos;
          <ToolLink id="keccak-hash" locale="fr">
            outil Keccak-256
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Signification des avertissements">
        <List>
          <Item>
            <strong>Transfert de propriété en une étape</strong> : le contrat a{" "}
            <C>transferOwnership</C> mais pas <C>acceptOwnership</C>. Une faute de frappe dans
            l&apos;adresse du nouveau propriétaire confie le contrat à une adresse que personne ne
            contrôle. Ownable2Step d&apos;OpenZeppelin oblige le nouveau propriétaire à accepter
            d&apos;abord.
          </Item>
          <Item>
            <strong>renounceOwnership() présent</strong> : le propriétaire peut renoncer
            définitivement à la propriété, ce qui désactive aussi toutes les fonctions{" "}
            <C>onlyOwner</C>.
          </Item>
          <Item>
            <strong>
              Fonctions privilégiées détectées mais aucun contrôle d&apos;accès trouvé
            </strong> : une fonction contenant <C>mint</C>, <C>burn</C>, <C>pause</C>, <C>upgrade</C> ou{" "}
            <C>withdraw</C> dans son nom existe, mais rien ne la protège : pas de <C>owner</C>,{" "}
            <C>hasRole</C>, <C>getRoleAdmin</C> ni <C>defaultAdmin</C>, aucune fonction prenant un
            argument de rôle, aucun helper <C>onlyX</C> et aucune fonction de rôle OpenZeppelin 2.x
            comme <C>isMinter</C>. Les groupes de rôles conventionnels (MINTER_ROLE pour{" "}
            <C>mint</C>, etc.) ne sont que des regroupements par nom et ne comptent pas comme un
            contrôle d&apos;accès, donc une ABI avec un <C>mint</C> isolé reçoit
            l&apos;avertissement. Les fonctions standard <C>burn(uint256)</C> et{" "}
            <C>burnFrom(address,uint256)</C> d&apos;ERC20Burnable ne sont pas considérées comme
            privilégiées, puisqu&apos;elles ne brûlent que les tokens de l&apos;appelant ou ceux
            qu&apos;il a approuvés.
          </Item>
          <Item>
            <strong>Fonctions modifiant l&apos;état</strong> : plus de cinq fonctions avec{" "}
            <C>set</C>, <C>change</C> ou <C>update</C> dans leur nom.
          </Item>
        </List>
        <P>
          Une fois le propriétaire ou l&apos;admin connu, vérifiez de quoi il s&apos;agit. Un
          compte simple signifie qu&apos;une seule clé contrôle le contrat ; un multisig ou un
          timelock ajoute des signataires ou un délai. Pour les proxies, le{" "}
          <ToolLink id="proxy-implementation-checker" locale="fr">
            vérificateur d&apos;implémentation de proxy
          </ToolLink>{" "}
          affiche les slots d&apos;implémentation et d&apos;admin, et le{" "}
          <ToolLink id="timelock-transaction-builder" locale="fr">
            constructeur de transactions timelock
          </ToolLink>{" "}
          aide à préparer les appels admin qui passent par un timelock.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment savoir à qui appartient un smart contract ?",
      answer:
        "Appelez sa fonction owner(), ou utilisez le mode Adresse du contrat de cet outil : il détecte owner(), pendingOwner() et defaultAdmin() dans le bytecode, les appelle via l'URL RPC que vous indiquez et affiche les adresses, en suivant d'abord un proxy jusqu'à son implémentation.",
    },
    {
      question: "Qu'est-ce que DEFAULT_ADMIN_ROLE ?",
      answer:
        "Dans OpenZeppelin AccessControl, c'est le rôle d'identifiant 0x00. C'est l'admin par défaut de tous les rôles, y compris de lui-même, donc ses détenteurs peuvent accorder et révoquer tous les rôles qui n'ont pas d'autre admin défini.",
    },
    {
      question: "Ai-je besoin de l'ABI pour analyser un contrat déployé ?",
      answer:
        "Non. Le mode adresse recherche les sélecteurs de fonctions de contrôle d'accès connues dans le bytecode déployé et lit l'état on-chain. Les fonctions portant d'autres noms ne sont pas trouvées, donc coller l'ABI vérifiée en mode ABI directe donne une liste plus complète.",
    },
    {
      question: "Pourquoi l'outil affiche-t-il des rôles que le contrat n'a pas ?",
      answer:
        "En mode ABI, les rôles sont déduits des noms de fonctions : une fonction contenant mint est regroupée sous MINTER_ROLE même dans un contrat Ownable qui n'a aucun rôle. Considérez les noms de rôles comme des groupes de fonctions privilégiées et confirmez les vérifications réelles dans le code source.",
    },
    {
      question: "Le visualiseur envoie-t-il mes données quelque part ?",
      answer:
        "Le mode ABI directe s'exécute uniquement dans votre navigateur. Le mode Adresse du contrat envoie des requêtes JSON-RPC en lecture seule depuis votre navigateur vers l'URL RPC du formulaire, un endpoint public Ethereum mainnet par défaut.",
    },
  ],
};
