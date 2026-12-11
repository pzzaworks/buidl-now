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

// Every slot below is asserted in src/lib/__tests__/storage-slot-guide.test.ts, with
// the formulas of https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html.
// The WETH9 values were also checked against mainnet storage.

export const guide: ToolGuide = {
  heading: "Calculateur de slots de stockage Solidity",
  features: [
    "Slot de stockage d'une valeur de mapping : keccak256(h(k) . p)",
    "Clés de mapping : address, uintN, intN, bytes1 à bytes32, bool, string et bytes",
    "Mappings imbriqués avec n'importe quel nombre de clés, avec le slot affiché après chaque clé",
    "Éléments de tableaux dynamiques, avec empaquetage pour les éléments de 32 octets ou moins",
    "Éléments de tableau sur plusieurs slots (64 ou 96 octets)",
    "Slot de base sous forme de nombre décimal ou de résultat 0x précédent",
  ],
  body: (
    <>
      <Section title="Calculer le slot de stockage d'un mapping">
        <P>
          En mode <strong>Mapping</strong>, saisissez le numéro de slot du mapping lui-même,
          choisissez le type de clé et saisissez la clé, puis cliquez sur{" "}
          <strong>Calculer</strong>. Le résultat est le slot de 32 octets qui contient la valeur.
          Pour les mappings imbriqués, cliquez sur <strong>Ajouter une clé imbriquée</strong> une
          fois par niveau supplémentaire ; l&apos;outil affiche le slot après chaque clé et le slot
          final en dernier. En mode <strong>Tableau dynamique</strong>, saisissez le slot du
          tableau, l&apos;index de l&apos;élément et la taille de l&apos;élément en octets pour
          obtenir le slot de l&apos;élément et son décalage en octets dans ce slot.
        </P>
        <P>
          Le calcul s&apos;exécute dans votre navigateur sans appel réseau, et l&apos;outil
          n&apos;envoie ni ne conserve votre saisie. Il ne lit pas non plus la chaîne : pour voir
          la valeur du slot, utilisez <C>eth_getStorageAt</C> comme indiqué plus bas.
        </P>
      </Section>

      <Section title="Comment Solidity organise le stockage">
        <P>
          Le stockage d&apos;un contrat est une table qui associe des numéros de slot de 32 octets
          à des mots de 32 octets. Les variables d&apos;état reçoivent des slots dans l&apos;ordre
          de déclaration, à partir de 0 (les contrats hérités d&apos;abord). Les règles de la{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            documentation Solidity sur la disposition du stockage
          </Ext> :
        </P>
        <List>
          <Item>Le premier élément d&apos;un slot est aligné sur les octets de poids faible (à l&apos;extrémité droite).</Item>
          <Item>Les types valeur n&apos;utilisent que le nombre d&apos;octets dont ils ont besoin.</Item>
          <Item>Si une valeur ne tient pas dans ce qui reste d&apos;un slot, elle passe au slot suivant.</Item>
          <Item>Les structs et les données de tableaux commencent toujours un nouveau slot, tout comme l&apos;élément qui les suit.</Item>
          <Item>
            Les mappings et les tableaux dynamiques occupent un slot à leur position, mais leur
            contenu se trouve à des slots hachés calculés à partir de celui-ci.
          </Item>
        </List>
        <SubSection title="Trouver le slot de base d'une variable">
          <P>
            Évitez de compter à la main si vous le pouvez. Avec Foundry,{" "}
            <C>forge inspect MyContract storageLayout</C> affiche chaque variable avec son slot,
            son décalage en octets et son type. Avec solc, demandez <C>storageLayout</C> dans le{" "}
            <C>outputSelection</C> du JSON standard. Les deux lisent la même sortie du compilateur,
            qui couvre aussi les variables héritées.
          </P>
        </SubSection>
        <SubSection title="Empaquetage des petites valeurs">
          <P>
            WETH9 déclare <C>string name</C>, <C>string symbol</C>, <C>uint8 decimals</C>, puis{" "}
            <C>mapping balanceOf</C> et <C>mapping allowance</C>. Chaque chaîne occupe un slot
            entier, donc <C>decimals</C> est seul dans le slot 2 (le mot se termine par{" "}
            <C>0x12</C>, soit 18), et <C>balanceOf</C> est au slot 3. Deux variables{" "}
            <C>uint128</C> déclarées l&apos;une après l&apos;autre partageraient un seul slot, la
            première dans les 16 octets de poids faible.
          </P>
        </SubSection>
      </Section>

      <Section title="Formule du slot d'un mapping">
        <P>
          Pour un mapping au slot <C>p</C>, la documentation place la valeur de la clé <C>k</C>{" "}
          à :
        </P>
        <Pre label="Documentation Solidity">{`keccak256(h(k) . p)`}</Pre>
        <P>
          Ici, <C>.</C> est la concaténation et <C>p</C> est écrit sur 32 octets. Pour les types
          valeur, <C>h</C> complète la clé à 32 octets comme elle est stockée en mémoire : les
          adresses et les entiers non signés complétés à gauche par des zéros, les entiers
          négatifs avec extension de signe, <C>bytesN</C> complété à droite, <C>bool</C> sous
          forme de 0 ou 1. En Solidity, cela donne <C>keccak256(abi.encode(key, slot))</C>.
          N&apos;utilisez pas <C>abi.encodePacked</C> pour les clés de type valeur : il ne
          complète pas, il hache donc des octets différents.
        </P>
        <SubSection title="Clés address et uint">
          <P>
            Pour <C>mapping(address =&gt; uint256) balances</C> au slot 0 et la clé{" "}
            <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>, le slot est{" "}
            <C>0xfca351f4d96129454cfc8ef7930b638ac71fea35eb69ee3b8d959496beb04a33</C>. La même clé
            dans le <C>balanceOf</C> de WETH9 (slot 3) se trouve à{" "}
            <C>0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca</C>. Une clé{" "}
            <C>uint</C> peut être saisie en décimal ou en hex ; <C>0x01</C> et <C>1</C> donnent le
            même slot.
          </P>
        </SubSection>
        <SubSection title="Clés string et bytes (sans remplissage)">
          <P>
            Pour les clés <C>string</C> et <C>bytes</C>, <C>h(k)</C> correspond aux données brutes
            sans remplissage ni longueur, donc l&apos;entrée du hash est constituée des octets de la
            clé suivis du slot sur 32 octets. Pour <C>mapping(string =&gt; uint256)</C> au slot 1,
            la clé <C>alice</C> se trouve à{" "}
            <C>0x1281c7c53ff683b605f21e9cb43dbe317bea1fc3ff47f34d3ab5cfdc47c2424f</C>. Choisissez
            le type de clé <C>string</C> et saisissez le texte tel quel ; choisissez <C>bytes</C>{" "}
            pour des données hex 0x.
          </P>
        </SubSection>
      </Section>

      <Section title="Mappings imbriqués">
        <P>
          Un mapping imbriqué applique la formule une fois par clé, en commençant par la plus
          externe : le slot trouvé pour la première clé devient <C>p</C> pour la deuxième.
          L&apos;exemple de la documentation déclare <C>uint x</C> au slot 0 et{" "}
          <C>mapping(uint =&gt; mapping(uint =&gt; S)) data</C> au slot 1, où{" "}
          <C>struct S {"{ uint16 a; uint16 b; uint256 c; }"}</C>. Réglez le slot sur 1, la
          première clé sur <C>uint</C> 4, ajoutez une clé imbriquée <C>uint</C> 9, et l&apos;outil
          affiche :
        </P>
        <Table
          head={["Étape", "Slot"]}
          rows={[
            [<>Après la clé 1 : <C>keccak256(4 . 1)</C></>, <C key="s">0xedc95719e9a3b28dd8e80877cb5880a9be7de1a13fc8b05e7999683b6b567643</C>],
            [<>Après la clé 2 : <C>data[4][9]</C></>, <C key="s">0x27a93c3e7d03e75f149a36691115f591e714097122c43aa51fa243e8f7faf082</C>],
            [<><C>data[4][9].c</C> (+1)</>, <C key="s">0x27a93c3e7d03e75f149a36691115f591e714097122c43aa51fa243e8f7faf083</C>],
          ]}
        />
        <P>
          L&apos;outil renvoie le premier slot du struct. Les membres du struct suivent ensuite les
          règles d&apos;empaquetage : <C>a</C> et <C>b</C> partagent le premier slot, donc{" "}
          <C>c</C> se trouve un slot plus loin. Ajoutez vous-même le décalage de slot du membre.
          Un <C>mapping(address =&gt;
          mapping(address =&gt; uint256)) allowance</C> fonctionne de la même façon avec deux clés
          address : d&apos;abord le propriétaire, puis le spender.
        </P>
      </Section>

      <Section title="Tableaux dynamiques, bytes et strings">
        <P>
          Un tableau dynamique au slot <C>p</C> stocke sa longueur en <C>p</C>. Ses données
          commencent à <C>keccak256(p)</C> et sont disposées comme un tableau statique : un élément
          après l&apos;autre, en partageant des slots lorsque les éléments font 16 octets ou moins.
          Pour <C>uint256[]</C> au slot 2, les données commencent à{" "}
          <C>0x405787fa12a823e0f2b7631cc41b3ba8828b3321ca811111fa75cd3aa3bb5ace</C> et
          l&apos;élément 5 se trouve à <C>...5ad3</C> (début + 5).
        </P>
        <Table
          head={["Taille de l'élément", "Par slot", "Exemple : index 40 dans un tableau au slot 2"]}
          rows={[
            ["32 octets (uint256, bytes32)", "1", "début + 40, décalage 0"],
            ["20 octets (address)", "1", "début + 40, décalage 0"],
            ["16 octets (uint128)", "2", "début + 20, décalage 0"],
            ["1 octet (uint8, bool)", "32", "début + 1, décalage 8"],
            ["64 octets (struct sur 2 slots)", "1 élément pour 2 slots", "début + 80, décalage 0"],
          ]}
        />
        <P>
          Le décalage se compte en octets depuis l&apos;extrémité droite (poids faible) du slot,
          donc un <C>uint8</C> au décalage 8 est le neuvième octet en partant de la droite.
          Choisissez la taille de l&apos;élément dans l&apos;outil ; pour les structs, utilisez 64
          ou 96 pour ceux qui remplissent deux ou trois slots entiers.
        </P>
        <P>
          Les variables d&apos;état <C>bytes</C> et <C>string</C> sont expliquées ici mais ne sont
          pas calculées par l&apos;outil. Jusqu&apos;à 31 octets, les données sont alignées à
          gauche dans le slot propre de la variable et l&apos;octet de poids faible contient{" "}
          <C>length * 2</C>. Le slot 0 de WETH9 contient{" "}
          <C>0x577261707065642045746865720000000000000000000000000000000000001a</C> : le texte{" "}
          <C>Wrapped Ether</C> et <C>0x1a</C> (13 * 2). À partir de 32 octets, le slot contient{" "}
          <C>length * 2 + 1</C> et les données commencent à <C>keccak256(p)</C>, donc le bit de
          poids faible distingue les formes courte et longue.
        </P>
      </Section>

      <Section title="Lire la valeur avec eth_getStorageAt">
        <P>
          Une fois le slot connu, n&apos;importe quel nœud renvoie le mot brut de 32 octets. Avec
          viem (l&apos;extrait que génère l&apos;outil) :
        </P>
        <Pre label="TypeScript (viem)">{`
const value = await client.getStorageAt({
  address: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2", // WETH9
  slot: "0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca",
});
`}</Pre>
        <Pre label="JSON-RPC">{`
{"jsonrpc": "2.0", "id": 1, "method": "eth_getStorageAt",
 "params": ["0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
            "0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca",
            "latest"]}
`}</Pre>
        <P>
          Foundry propose les mêmes étapes en ligne de commande : <C>cast index</C> calcule un
          slot de mapping et <C>cast storage</C> le lit. Dans les tests,{" "}
          <C>vm.store(target, slot, value)</C> écrit directement un slot, par exemple pour donner
          un solde de tokens à un compte ; vous pouvez{" "}
          <ToolLink id="foundry-cheatcode-generator" locale="fr">
            générer des cheatcodes vm.store
          </ToolLink>
          .
        </P>
        <Pre label="Shell (Foundry)">{`
cast index address 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045 3
cast storage 0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2 <slot> --rpc-url <url>
`}</Pre>
        <P>
          Pour vérifier une étape de hachage à la main, utilisez l&apos;outil{" "}
          <ToolLink id="keccak-hash" locale="fr">
            hash Keccak-256
          </ToolLink>{" "}
          sur les octets de la clé suivis du slot sur 32 octets.
        </P>
      </Section>

      <Section title="Contrats upgradeables : slots fixes et slots avec namespace">
        <P>
          Un proxy et son implémentation partagent un même espace de stockage, donc les proxies
          conservent leurs propres données à des slots hachés éloignés du slot 0.{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext> place l&apos;adresse
          de l&apos;implémentation à{" "}
          <C>0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc</C>, soit{" "}
          <C>keccak256(&quot;eip1967.proxy.implementation&quot;) - 1</C>. Vous pouvez{" "}
          <ToolLink id="proxy-implementation-checker" locale="fr">
            lire les slots de proxy EIP-1967
          </ToolLink>{" "}
          d&apos;un proxy déployé, et{" "}
          <ToolLink id="delegatecall-analyzer" locale="fr">
            vérifier la compatibilité de la disposition du stockage
          </ToolLink>{" "}
          avant une mise à niveau.
        </P>
        <P>
          Des patterns plus récents éloignent des groupes entiers de variables du slot 0 : le
          stockage avec namespace d&apos;ERC-7201 (<C>cast index-erc7201 &lt;id&gt;</C> calcule
          son slot de base), et le spécificateur <C>layout at</C> de Solidity, comme dans{" "}
          <C>contract C is A, B layout at 42</C>, qui décale les slots des variables d&apos;état
          d&apos;un contrat. Cet outil ne calcule pas les slots ERC-7201 ; une fois que vous avez
          un slot de base, vous pouvez le saisir ici en hex et calculer à partir de lui les slots
          de mappings et de tableaux. Pour plus d&apos;outils, consultez les{" "}
          <PageLink href="/?category=web3" locale="fr">
            outils pour développeurs Web3
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment calculer le slot de stockage d'un mapping en Solidity ?",
      answer:
        "Prenez le slot p du mapping et la clé k, complétez la clé à 32 octets (sauf s'il s'agit d'une clé string ou bytes), puis hachez : keccak256(abi.encode(k, p)). Pour mapping(address => uint256) au slot 0 et la clé 0xd8dA...6045, cela donne 0xfca351f4...4a33. Le calculateur ci-dessus le fait pour chaque type de clé.",
    },
    {
      question: "Comment les mappings imbriqués sont-ils stockés ?",
      answer:
        "Chaque niveau applique la formule du mapping au slot du niveau supérieur, en commençant par la clé la plus externe : data[a][b] se trouve à keccak256(b . keccak256(a . p)). Ajoutez une clé imbriquée par niveau dans l'outil et il affiche le slot après chaque clé.",
    },
    {
      question: "Où sont stockés les éléments d'un tableau dynamique ?",
      answer:
        "Le slot p du tableau contient sa longueur, et les éléments commencent à keccak256(p). L'élément i d'un uint256[] se trouve à keccak256(p) + i ; les éléments plus petits partagent des slots, donc 32 valeurs uint8 tiennent dans un slot. Le mode Tableau dynamique renvoie le slot et le décalage en octets.",
    },
    {
      question: "Comment savoir quel slot utilise une variable d'état ?",
      answer:
        "Demandez au compilateur : forge inspect MyContract storageLayout, ou la sortie storageLayout du JSON standard de solc, liste chaque variable avec son slot et son décalage. Compter à la main fonctionne pour les contrats simples mais devient vite source d'erreurs avec l'héritage et l'empaquetage.",
    },
    {
      question: "Comment lire une valeur de mapping avec eth_getStorageAt ?",
      answer:
        "Calculez le slot, puis appelez eth_getStorageAt avec l'adresse du contrat, le slot et un tag de bloc, ou utilisez getStorageAt de viem ou cast storage. Le résultat est le mot brut de 32 octets, donc les valeurs empaquetées doivent être extraites selon leur décalage et leur taille.",
    },
    {
      question: "Pourquoi le slot de stockage que j'ai calculé est-il faux ?",
      answer:
        "Les causes habituelles sont un mauvais slot de base (héritage ou empaquetage), abi.encodePacked au lieu de abi.encode pour une clé de type valeur, un mauvais type de clé, ou la lecture de l'implémentation d'un proxy au lieu du proxy lui-même. Vérifiez aussi que vous avez ajouté le décalage du membre du struct si la valeur se trouve dans un struct.",
    },
  ],
};
