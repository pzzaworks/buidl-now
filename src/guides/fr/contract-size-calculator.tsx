import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every size, percentage and message below is asserted in
// src/tools/__tests__/contract-size-calculator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Calculateur de taille de smart contract (limite EIP-170 de 24 KB)",
  features: [
    "Taille en octets d'un bytecode hex, avec ou sans le préfixe 0x",
    "Part de la limite EIP-170 de 24 576 octets et octets restants",
    "Trois niveaux de statut avec des conseils d'optimisation à l'approche de la limite",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Mesurer la taille du bytecode d'un contrat">
        <P>
          Collez du hex dans <strong>Bytecode du contrat (Hex)</strong> et cliquez sur{" "}
          <strong>Calculer la taille</strong>. L&apos;outil retire un <C>0x</C> initial, vérifie
          que le reste est hexadécimal avec un nombre pair de chiffres et compte deux chiffres hex
          pour un octet. Vous obtenez la taille en octets et en KB, une barre de progression par
          rapport à la limite de 24 576 octets, la <strong>Taille actuelle</strong> et les octets{" "}
          <strong>Restant</strong>.
        </P>
        <P>
          Petit exemple vérifiable : le code runtime d&apos;un proxy minimal ERC-1167 fait 45
          octets :
        </P>
        <Pre label="Saisie et résultat">{`
0x363d3d373d3d3d363d73bebebebebebebebebebebebebebebebebebebebe5af43d82803e903d91602b57fd5bf3

Contract size is within safe limits
45 bytes (0.04 KB)   Size Limit Progress 0.2%   Remaining 24531 bytes
`}</Pre>
        <P>
          Tout est calculé dans votre navigateur. Votre bytecode n&apos;est envoyé nulle part et
          rien n&apos;est conservé. L&apos;outil mesure uniquement du bytecode compilé ; il
          n&apos;estime pas une taille à partir du code source Solidity, car la taille réelle
          dépend de la version du compilateur, de l&apos;optimiseur et de chaque contrat et
          bibliothèque hérités.
        </P>
      </Section>

      <Section title="La limite EIP-170 et ce qui compte">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-170">EIP-170</Ext>, actif sur Ethereum
          depuis le fork Spurious Dragon, fait échouer la création d&apos;un contrat lorsque le code
          qu&apos;elle renvoie dépasse <C>0x6000</C> octets, soit 24 576. Ce code renvoyé est le
          code runtime, les octets qui se retrouvent à l&apos;adresse du contrat. Un contrat
          d&apos;exactement 24 576 octets se déploie encore ; un octet de plus, non.
        </P>
        <P>
          Le code de création (initcode) qui exécute le constructeur a sa propre limite, plus
          élevée, depuis Shanghai :{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-3860">EIP-3860</Ext> la plafonne au double
          de la limite du code, 49 152 octets. Cet outil compare uniquement à 24 576, collez donc
          le code runtime pour obtenir une réponse pertinente :
        </P>
        <Table
          caption="Où trouver le bytecode runtime"
          head={["Source", "Champ ou commande"]}
          rows={[
            ["Artefact Hardhat", <C key="h">deployedBytecode</C>],
            ["Artefact Foundry (out/<File>.sol/<Contract>.json)", <C key="f">deployedBytecode.object</C>],
            ["solc", <C key="s">solc --bin-runtime</C>],
            ["Un contrat déployé", <><C>eth_getCode</C>, ou <C>cast code</C> avec Foundry</>],
          ]}
        />
        <P>
          Le champ <C>bytecode</C> d&apos;un artefact est le code de création. Il est plus long que
          le code runtime, car il contient aussi le constructeur et une copie du code runtime, donc
          le mesurer surestime la taille que vérifie EIP-170. Les métadonnées Solidity ajoutées à
          la fin du code runtime, décrites dans la{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/metadata.html">
            documentation Solidity
          </Ext>
          , font partie du code déployé et comptent dans la limite.
        </P>
      </Section>

      <Section title="Comment les niveaux de statut sont définis">
        <Table
          caption="Seuils de statut utilisés par le calculateur"
          head={["Taille en octets", "Statut affiché"]}
          rows={[
            ["Moins de 20 480", "La taille du contrat est dans les limites sûres"],
            ["De 20 480 à 24 576", "Le contrat approche de la limite de taille - envisagez une optimisation"],
            ["24 577 et plus", "Le contrat dépasse la limite de 24 Ko et ne pourra pas être déployé !"],
          ]}
        />
        <P>
          La limite est inclusive, donc le statut rouge signifie que le contrat ne peut pas être
          déployé : 24 576 octets affiche le statut jaune avec 100.0% et 0 octet restant, et 24 577
          octets est la première taille affichée en rouge. Hors de la plage sûre, l&apos;outil
          liste aussi des conseils d&apos;optimisation et de courts exemples de code, dont un
          extrait Hardhat qui lit <C>deployedBytecode</C> dans l&apos;artefact et retire le{" "}
          <C>0x</C> avant de diviser la longueur par deux.
        </P>
      </Section>

      <Section title="Erreurs fréquentes">
        <List>
          <Item>
            <strong>Des espaces ou des sauts de ligne dans le hex.</strong> Seuls les espaces au
            début et à la fin sont supprimés ; tout le reste renvoie{" "}
            <C>Le bytecode doit être un hexadécimal valide</C>.
          </Item>
          <Item>
            <strong>Des bibliothèques non liées.</strong> Un bytecode qui contient encore un
            emplacement de liaison <C>__$...$__</C> n&apos;est pas du hex et reçoit la même erreur.
            Liez d&apos;abord la bibliothèque ou remplacez l&apos;emplacement par une adresse de 20
            octets de même longueur.
          </Item>
          <Item>
            <strong>Des copies tronquées.</strong> Un nombre impair de chiffres hex, comme{" "}
            <C>0x123</C>, est rejeté avec{" "}
            <C>Le bytecode contient un nombre impair de chiffres hexadécimaux</C>, car une partie
            du bytecode manque probablement.
          </Item>
          <Item>
            <strong>Se fier à un test local.</strong> Les réseaux de développement peuvent lever la
            limite, par exemple avec l&apos;option <C>allowUnlimitedContractSize</C> de Hardhat ou{" "}
            <C>--disable-code-size-limit</C> d&apos;Anvil. Un contrat qui s&apos;y déploie peut
            quand même échouer sur une chaîne publique.
          </Item>
        </List>
      </Section>

      <Section title="Passer sous la limite">
        <P>
          Activer l&apos;optimiseur avec une faible valeur de <C>runs</C> privilégie un code plus
          petit au détriment d&apos;appels moins chers. Les erreurs personnalisées à la place des
          chaînes <C>require</C> retirent les chaînes du bytecode. Déplacer du code dans des
          fonctions de bibliothèques externes ou dans des contrats séparés (par exemple derrière un
          proxy ou sous forme de facets) répartit la taille sur plusieurs déploiements. Mesurez à
          nouveau après chaque modification ; avec Foundry, <C>forge build --sizes</C> affiche la
          taille runtime et initcode de chaque contrat d&apos;un projet.
        </P>
        <Pre label="Solidity">{`
// The revert string is stored in the bytecode
require(msg.sender == owner, "Only owner can call this function");

// A custom error only stores its 4-byte selector
error NotOwner();
if (msg.sender != owner) revert NotOwner();
`}</Pre>
        <P>
          Pour voir quels octets ont changé entre deux builds, vous pouvez{" "}
          <ToolLink id="bytecode-differ" locale="fr">
            comparer les deux bytecodes
          </ToolLink>
          . Si vous répartissez un contrat derrière un proxy,{" "}
          <ToolLink id="delegatecall-analyzer" locale="fr">
            vérifiez la disposition du stockage
          </ToolLink>{" "}
          du proxy et de l&apos;implémentation, et{" "}
          <ToolLink id="proxy-implementation-checker" locale="fr">
            trouvez l&apos;implémentation d&apos;un proxy déployé
          </ToolLink>{" "}
          pour mesurer le code qui s&apos;exécute réellement.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Quelle est la taille maximale d'un smart contract sur Ethereum ?",
      answer:
        "24 576 octets (0x6000) de code runtime, fixés par EIP-170. Un contrat d'exactement 24 576 octets se déploie ; tout code plus long fait échouer la création. Depuis Shanghai, EIP-3860 limite aussi le code de création (initcode) à 49 152 octets.",
    },
    {
      question: "Dois-je coller bytecode ou deployedBytecode ?",
      answer:
        "Collez le code runtime : deployedBytecode dans les artefacts Hardhat, deployedBytecode.object dans les artefacts Foundry, ou le résultat de eth_getCode pour un contrat déployé. Le champ bytecode est le code de création, qui contient aussi le constructeur, donc il surestime la taille que vérifie EIP-170.",
    },
    {
      question: "Comment le calculateur compte-t-il les octets ?",
      answer:
        "Il retire un 0x initial, vérifie que le reste est hexadécimal avec un nombre pair de chiffres et divise le nombre de chiffres hex par deux. Le résultat est comparé à 24 576 octets pour obtenir le pourcentage et les octets restants.",
    },
    {
      question: "Peut-il estimer la taille à partir du code source Solidity ?",
      answer:
        "Non. La taille du code compilé dépend de la version du compilateur, des réglages de l'optimiseur, des imports et de l'héritage, donc toute estimation à partir des lignes de source serait trompeuse. Compilez le contrat et collez son bytecode runtime, ou lancez forge build --sizes avec Foundry.",
    },
    {
      question: "Comment réduire la taille de mon contrat ?",
      answer:
        "Activez l'optimiseur avec une faible valeur de runs, remplacez les chaînes de revert par des erreurs personnalisées, supprimez le code inutilisé et déplacez la logique dans des bibliothèques externes ou dans des contrats séparés derrière un proxy. Mesurez à nouveau après chaque modification.",
    },
  ],
};
