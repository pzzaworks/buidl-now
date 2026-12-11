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

// Every address and hash below is asserted in src/lib/__tests__/create2-guide.test.ts
// (EIP-1014 test vectors, https://eips.ethereum.org/EIPS/eip-1014#examples).
const vectorRows = [
  [
    "0",
    "0x0000000000000000000000000000000000000000",
    "0x00...00 (32 zero bytes)",
    "0x00",
    "0x4D1A2e2bB4F88F0250f26Ffff098B0b30B26BF38",
  ],
  [
    "1",
    "0xdeadbeef00000000000000000000000000000000",
    "0x00...00 (32 zero bytes)",
    "0x00",
    "0xB928f69Bb1D91Cd65274e3c79d8986362984fDA3",
  ],
  [
    "2",
    "0xdeadbeef00000000000000000000000000000000",
    "0x000000000000000000000000feed000000000000000000000000000000000000",
    "0x00",
    "0xD04116cDd17beBE565EB2422F2497E06cC1C9833",
  ],
].map((row) => row.map((cell, index) => (index === 0 ? cell : <C key={index}>{cell}</C>)));

export const guide: ToolGuide = {
  heading: "Calculateur d'adresse CREATE2",
  features: [
    "Adresse de contrat CREATE2 à partir du déployeur, du salt et de l'init code (EIP-1014)",
    "Init code ou hash d'init code précalculé",
    "Salt en hex sur 32 octets ou nombre décimal complété à 32 octets",
    "Étapes de calcul numérotées : hash de l'init code, entrée empaquetée de 85 octets, keccak256 et les 20 derniers octets",
    "Résultat avec checksum EIP-55",
    "Recherche de préfixe vanity sur les salts de 0 à 99 999",
  ],
  body: (
    <>
      <Section title="Calculer une adresse CREATE2">
        <P>
          Saisissez trois valeurs et cliquez sur <strong>Calculer l&apos;adresse</strong>. Le{" "}
          <strong>déployeur</strong> est le contrat qui exécute <C>CREATE2</C>, généralement une
          factory, et non le wallet qui envoie la transaction. Le <strong>salt</strong> est une
          valeur hex de 32 octets (<C>0x</C> suivi de 64 chiffres) ou un nombre décimal, que
          l&apos;outil complète à gauche jusqu&apos;à 32 octets, comme{" "}
          <C>bytes32(uint256(n))</C>. La troisième saisie est l&apos;<strong>init code</strong>{" "}
          (bytecode de création) ou, si vous cochez{" "}
          <strong>J&apos;ai le hash du init code</strong>, son hash keccak256.
        </P>
        <P>
          Le résultat est l&apos;adresse prédite au format{" "}
          <ToolLink id="address-checksum" locale="fr">
            checksum d&apos;adresse EIP-55
          </ToolLink>
          , suivie d&apos;une liste numérotée de toutes les valeurs intermédiaires : le hash de
          l&apos;init code, le déployeur, le salt complété, l&apos;entrée empaquetée de 85 octets,
          son hash keccak256 et les 20 derniers octets. Vous pouvez vérifier chaque étape à la main
          avec un{" "}
          <ToolLink id="keccak-hash" locale="fr">
            calculateur de hash Keccak-256
          </ToolLink>
          . Le calcul s&apos;exécute dans votre navigateur sans appel réseau ; l&apos;outil
          n&apos;envoie ni ne conserve vos saisies.
        </P>
      </Section>

      <Section title="Comment l'adresse CREATE2 est calculée">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-1014">EIP-1014</Ext> définit
          l&apos;adresse ainsi :
        </P>
        <Pre label="EIP-1014">{`keccak256(0xff ++ address ++ salt ++ keccak256(init_code))[12:]`}</Pre>
        <SubSection title="La formule, octet par octet">
          <Table
            head={["Partie", "Octets", "Ce que c'est"]}
            rows={[
              [<C key="c">0xff</C>, "1", "Un préfixe constant"],
              ["address", "20", "Le déployeur (le contrat qui exécute CREATE2)"],
              ["salt", "32", "N'importe quelle valeur de 32 octets choisie par le déployeur"],
              [<C key="c">keccak256(init_code)</C>, "32", "Hash du bytecode de création"],
              ["Total haché", "85", "keccak256 donne 32 octets ; l'adresse correspond aux 20 derniers"],
            ]}
          />
          <P>
            L&apos;exemple 4 de l&apos;EIP, avec le déployeur{" "}
            <C>0x00000000000000000000000000000000deadbeef</C>, le salt <C>3405691582</C> (saisi en
            décimal, il devient <C>0x...cafebabe</C>) et l&apos;init code <C>0xdeadbeef</C>, montre
            chaque étape affichée par l&apos;outil :
          </P>
          <Pre label="Étapes de calcul">{`
Init code hash  0xd4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1
Salt            0x00000000000000000000000000000000000000000000000000000000cafebabe
Packed (85 B)   0xff 00000000000000000000000000000000deadbeef
                   00000000000000000000000000000000000000000000000000000000cafebabe
                   d4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1
keccak256       0xe9d4e29feca240e42ed1d3d360f3f640a8508fc6a86d45df051962668e1e8ac7
Last 20 bytes   0x60f3f640a8508fC6a86d45DF051962668E1e8AC7
`}</Pre>
        </SubSection>
        <SubSection title="Init code ou hash de l'init code">
          <P>
            L&apos;init code est le bytecode de création : la logique du constructeur plus le code
            runtime qu&apos;il renvoie, avec les arguments du constructeur encodés en ABI ajoutés
            à la fin. Ce n&apos;est pas le bytecode runtime visible sur un explorateur de blocs
            après le déploiement. Si un script ou une bibliothèque vous donne déjà{" "}
            <C>keccak256(initCode)</C>, collez plutôt ce hash ; le résultat est identique, et cela
            évite de coller une longue chaîne de bytecode.
          </P>
        </SubSection>
        <SubSection title="Pourquoi 0xff">
          <P>
            CREATE hache l&apos;encodage RLP de <C>[sender, nonce]</C>. EIP-1014 explique que{" "}
            <C>0xff</C> ne peut commencer que l&apos;encodage RLP de données longues de plusieurs
            pétaoctets, donc une entrée CREATE2 ne peut jamais entrer en collision avec une entrée
            CREATE, et les deux schémas ne peuvent pas produire la même adresse.
          </P>
        </SubSection>
      </Section>

      <Section title="Exemple détaillé : vérifier les vecteurs de test d'EIP-1014">
        <P>
          Collez n&apos;importe quelle ligne dans l&apos;outil et comparez. Voici les exemples 0, 1
          et 2 de l&apos;EIP, et l&apos;outil renvoie exactement ces adresses :
        </P>
        <Table head={["#", "Déployeur", "Salt", "Init code", "Adresse"]} rows={vectorRows} />
        <P>
          Chaque saisie modifie à elle seule le résultat. Les lignes 0 et 1 ne diffèrent que par le
          déployeur, les lignes 1 et 2 que par le salt. L&apos;exemple 3 de l&apos;EIP reprend le
          déployeur et le salt de la ligne 0 mais utilise l&apos;init code <C>0xdeadbeef</C>, et
          l&apos;adresse devient <C>0x70f2b2914A2a4b783FaEFb75f459A580616Fcb5e</C>.
        </P>
      </Section>

      <Section title="CREATE ou CREATE2">
        <Table
          head={["", "CREATE", "CREATE2"]}
          rows={[
            [
              "Adresse dérivée de",
              <>
                <C>keccak256(rlp([sender, nonce]))</C>, 20 derniers octets
              </>,
              <>
                <C>0xff</C>, déployeur, salt et <C>keccak256(init_code)</C>
              </>,
            ],
            ["Dépend de l'ordre de déploiement", "Oui, via le nonce", "Non"],
            ["Connue avant le déploiement", "Seulement si vous connaissez le nonce futur", "Oui, à partir des seules saisies"],
            ["Mêmes saisies, même adresse", "Non, le nonce ne fait qu'augmenter", "Oui ; le déploiement échoue tant que du code existe déjà à cette adresse"],
          ]}
        />
        <P>Cette page calcule uniquement les adresses CREATE2 ; elle ne calcule pas les adresses CREATE basées sur le nonce.</P>
      </Section>

      <Section title="Erreurs fréquentes qui donnent une mauvaise adresse">
        <List>
          <Item>
            <strong>Votre wallet comme déployeur.</strong> Lorsqu&apos;une factory déploie,
            c&apos;est l&apos;adresse de la factory qui entre dans le hash, pas l&apos;adresse qui a
            signé la transaction.
          </Item>
          <Item>
            <strong>Le bytecode runtime au lieu du code de création.</strong> Utilisez la sortie{" "}
            <C>bytecode</C> du compilateur, pas <C>deployedBytecode</C> ni du code lu sur la
            chaîne.
          </Item>
          <Item>
            <strong>Des arguments de constructeur manquants.</strong> Ils font partie de
            l&apos;init code, donc{" "}
            <ToolLink id="abi-encoder" locale="fr">
              encodez en ABI les arguments du constructeur
            </ToolLink>{" "}
            et ajoutez-les au bytecode. Des arguments différents donnent une adresse différente.
          </Item>
          <Item>
            <strong>Un salt qui ne fait pas 32 octets.</strong> <C>0x1234</C> est rejeté ;
            saisissez le nombre en décimal ou complétez-le vous-même à 64 chiffres hex. Notez que{" "}
            <C>0x00...01</C> (complété à gauche) et <C>0x01...00</C> sont des salts différents.
          </Item>
          <Item>
            <strong>Supposer que l&apos;adresse est la même sur toutes les chaînes.</strong> Elle
            n&apos;est la même que là où la même factory existe à la même adresse et où l&apos;init
            code est identique octet pour octet (mêmes réglages du compilateur, mêmes arguments du
            constructeur).
          </Item>
          <Item>
            <strong>Les chaînes avec leur propre VM.</strong> Sur ZKsync Era, les contrats compilés
            pour EraVM obtiennent leur adresse par une autre formule (elle hache aussi un préfixe{" "}
            <C>zksyncCreate2</C> et l&apos;entrée du constructeur), selon la{" "}
            <Ext href="https://docs.zksync.io/zksync-protocol/differences/evm-instructions">
              documentation ZKsync
            </Ext>
            . Cet outil implémente uniquement la formule d&apos;Ethereum.
          </Item>
        </List>
        <P>
          Un init code très volumineux peut aussi échouer au déploiement ; vous pouvez{" "}
          <ToolLink id="contract-size-calculator" locale="fr">
            vérifier la taille du contrat par rapport à la limite de 24 KB
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Factories de déploiement déterministe">
        <P>
          Comme le déployeur fait partie du hash, obtenir la même adresse sur plusieurs chaînes
          exige la même factory à la même adresse sur chacune d&apos;elles. Deux factories sont
          courantes :
        </P>
        <List>
          <Item>
            Le{" "}
            <Ext href="https://github.com/Arachnid/deterministic-deployment-proxy">
              proxy de déploiement déterministe
            </Ext>{" "}
            à l&apos;adresse <C>0x4e59b44847b379578588920cA78FbF26c0B4956C</C>. Son calldata est le
            salt de 32 octets suivi de l&apos;init code. C&apos;est le <C>create2_deployer</C> par
            défaut de Foundry : un <C>forge script</C> en mode broadcast fait passer{" "}
            <C>new Contract{"{salt: ...}"}()</C> par lui, et <C>cast create2</C> l&apos;utilise
            lorsque vous ne passez pas de <C>--deployer</C>.
          </Item>
          <Item>
            La factory singleton{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-2470">EIP-2470</Ext> à l&apos;adresse{" "}
            <C>0xce0042B868300000d44A59004Da54A005ffdcf9f</C>, avec{" "}
            <C>deploy(bytes _initCode, bytes32 _salt)</C>. Le statut de l&apos;EIP est Stagnant.
          </Item>
        </List>
        <P>
          Avant de compter sur l&apos;une ou l&apos;autre, vérifiez qu&apos;elle a du code à cette
          adresse sur votre chaîne cible. Cet outil ne consulte pas la chaîne et ne déploie rien.
        </P>
      </Section>

      <Section title="Trouver une adresse vanity par recherche de salt">
        <P>
          Passez en <strong>Mode vanity</strong>, saisissez le déployeur, l&apos;init code (ou son
          hash) et un préfixe hex, puis cliquez sur <strong>Trouver le salt vanity</strong>.
          L&apos;outil essaie les salts 0, 1, 2 et ainsi de suite jusqu&apos;à 99 999 dans votre
          navigateur et s&apos;arrête à la première adresse qui commence par le préfixe (la casse
          est ignorée). Le salt trouvé est affiché et copié dans le champ du salt, vous pouvez donc
          revenir en arrière et voir le calcul complet. Avec le proxy de déploiement déterministe
          comme déployeur, l&apos;init code <C>0x00</C> et le préfixe <C>cafe</C>, il trouve le
          salt 22486 (<C>0x...57d6</C>) et <C>0xcAFee44C28E4a940bB43f9C707f0CA7AED013215</C>.
        </P>
        <P>
          Chaque caractère hex supplémentaire rend une correspondance 16 fois plus rare : un
          préfixe de 4 caractères demande en moyenne 65 536 essais et un préfixe de 5 caractères
          1 048 576. Sur 100 000 salts, un préfixe de 3 caractères est pratiquement assuré, un
          préfixe de 4 caractères apparaît dans environ 78 % des cas et un préfixe de 5 caractères
          dans environ 9 %. Seuls les préfixes sont recherchés. Pour des motifs plus longs ou des
          suffixes, utilisez un mineur de salts dédié, multithread ou sur GPU, comme{" "}
          <C>cast create2</C> ci-dessous.
        </P>
      </Section>

      <Section title="Le calculer dans le code">
        <P>
          En Solidity, une factory peut prédire ses propres déploiements (le même code que celui
          affiché par l&apos;outil) :
        </P>
        <Pre label="Solidity">{`
function getAddress(bytes32 salt, bytes memory bytecode) external view returns (address) {
    bytes32 hash = keccak256(
        abi.encodePacked(bytes1(0xff), address(this), salt, keccak256(bytecode))
    );
    return address(uint160(uint256(hash)));
}
`}</Pre>
        <P>
          Avec <Ext href="https://viem.sh/docs/utilities/getContractAddress">viem</Ext>, passez
          soit <C>bytecode</C>, soit <C>bytecodeHash</C> :
        </P>
        <Pre label="TypeScript (viem)">{`
import { getContractAddress } from "viem";

const address = getContractAddress({
  opcode: "CREATE2",
  from: "0x00000000000000000000000000000000deadbeef",
  salt: "0x00000000000000000000000000000000000000000000000000000000cafebabe",
  bytecode: "0xdeadbeef", // creation code with constructor arguments appended
});
// 0x60f3f640a8508fC6a86d45DF051962668E1e8AC7
`}</Pre>
        <P>
          Avec Foundry, <C>cast compute-address</C> prend <C>--salt</C> plus{" "}
          <C>--init-code</C> ou <C>--init-code-hash</C>, et <C>cast create2</C> mine des salts avec{" "}
          <C>--starts-with</C>, <C>--ends-with</C> ou <C>--matching</C> :
        </P>
        <Pre label="Shell (Foundry)">{`
cast compute-address 0x00000000000000000000000000000000deadbeef \\
  --salt 0x00000000000000000000000000000000000000000000000000000000cafebabe \\
  --init-code 0xdeadbeef

cast create2 --starts-with cafe --init-code-hash <hash>
`}</Pre>
        <P>
          Pour d&apos;autres calculateurs comme celui-ci, consultez{" "}
          <PageLink href="/?category=web3" locale="fr">
            tous les outils pour développeurs Web3
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment calculer l'adresse d'un contrat CREATE2 ?",
      answer:
        "Hachez ensemble avec keccak256 0xff, l'adresse du déployeur sur 20 octets, le salt sur 32 octets et le keccak256 de l'init code (85 octets), et gardez les 20 derniers octets. Le calculateur ci-dessus le fait à partir du déployeur, du salt et de l'init code (ou de son hash) et liste chaque valeur intermédiaire.",
    },
    {
      question: "Quelle est la différence entre CREATE et CREATE2 ?",
      answer:
        "CREATE dérive l'adresse de l'expéditeur et de son nonce, elle dépend donc du nombre de contrats déployés auparavant. CREATE2 utilise le déployeur, un salt et le hash de l'init code, donc l'adresse est connue avant le déploiement et reste la même chaque fois que les mêmes saisies sont utilisées.",
    },
    {
      question: "Les arguments du constructeur modifient-ils l'adresse CREATE2 ?",
      answer:
        "Oui. Les arguments du constructeur encodés en ABI sont ajoutés au bytecode de création, et c'est tout cet init code qui est haché. Changez un argument et le hash de l'init code, et avec lui l'adresse, change.",
    },
    {
      question: "Une adresse CREATE2 est-elle la même sur toutes les chaînes ?",
      answer:
        "Seulement si la même factory est déployée à la même adresse sur chaque chaîne et que l'init code est identique octet pour octet. Les chaînes avec leur propre VM, comme ZKsync Era pour les contrats EraVM, utilisent une autre dérivation, donc l'adresse y est différente.",
    },
    {
      question: "Qu'est-ce que le salt dans CREATE2 et quelle longueur doit-il avoir ?",
      answer:
        "Le salt est une valeur de 32 octets choisie par le déployeur, pour qu'une même factory puisse placer le même code à de nombreuses adresses différentes. Il doit faire exactement 32 octets ; cet outil accepte aussi un nombre décimal et le complète à gauche, donc 1 devient 0x00...01.",
    },
    {
      question: "Puis-je obtenir une adresse de contrat vanity avec CREATE2 ?",
      answer:
        "Oui, en essayant des salts jusqu'à ce que l'adresse présente le motif voulu. Le mode vanity de l'outil essaie les salts de 0 à 99 999 pour un préfixe hex, ce qui suffit pour 3 caractères et souvent pour 4. Chaque caractère supplémentaire demande 16 fois plus d'essais, donc les préfixes plus longs nécessitent un mineur de salts dédié.",
    },
  ],
};
