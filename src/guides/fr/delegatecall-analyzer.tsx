import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every verdict, slot and message below is asserted in
// src/tools/__tests__/delegatecall-analyzer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Analyseur de collisions de stockage delegatecall",
  features: [
    "Attribue slots et offsets aux variables d'état selon les règles de packing de Solidity",
    "Calcule la taille des mappings, tableaux, structs, enums, strings et types de contrat",
    "Ignore les variables constant, immutable et transient, qui n'utilisent aucun slot",
    "Signale les variables différentes d'un proxy et d'une implémentation qui partagent du stockage",
    "Signale les incompatibilités de type entre variables à la même position",
    "Détecte un tableau __gap et indique combien de slots il réserve",
    "Verdict Sûr, Avertissement ou Dangereux avec recommandations",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Vérifier les collisions de slots entre un proxy et son implémentation">
        <P>
          Collez les variables d&apos;état du proxy dans{" "}
          <strong>Source du contrat proxy (ou ABI)</strong> et celles de l&apos;implémentation
          dans <strong>Source du contrat d&apos;implémentation (ou ABI)</strong>, puis appuyez
          sur <strong>Analyser l&apos;agencement du stockage</strong>. Le résultat affiche un{" "}
          <strong>Score de sécurité</strong>, les conflits trouvés, une{" "}
          <strong>Comparaison des agencements de stockage</strong> avec le slot, l&apos;offset et
          la taille de chaque variable reconnue, et une liste de recommandations.
        </P>
        <P>
          L&apos;analyse est un parseur de texte qui s&apos;exécute dans votre navigateur. Le code
          source n&apos;est pas compilé, n&apos;est envoyé nulle part et n&apos;est pas enregistré.
        </P>
      </Section>

      <Section title="Pourquoi delegatecall partage le stockage">
        <P>
          <C>delegatecall</C> exécute le code d&apos;un autre contrat sur le stockage de
          l&apos;appelant, avec le <C>msg.sender</C> et le <C>msg.value</C> de l&apos;appelant.
          Un proxy s&apos;en sert pour exécuter le code de l&apos;implémentation sur son propre
          état. Le stockage est adressé par numéro de slot, pas par nom de variable : la première
          variable de l&apos;implémentation se trouve dans le slot 0 du proxy, quoi que le proxy
          y conserve lui-même. Les{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            règles d&apos;agencement du stockage de Solidity
          </Ext>{" "}
          déterminent le slot attribué à chaque variable.
        </P>
        <P>
          Les premiers proxies déclaraient l&apos;adresse de l&apos;implémentation comme une
          variable ordinaire : elle se trouvait donc dans le slot 0 et l&apos;implémentation
          l&apos;écrasait. C&apos;est le cas que vérifie l&apos;outil :
        </P>
        <Pre label="Entrée">{`
contract Proxy {
    address private _implementation;
    address private _owner;
}

contract Implementation {
    uint256 private _value;
    address private _admin;
}
`}</Pre>
        <Pre label="Résultat">{`
Safety Score: Dangerous
Storage Conflicts (3)
Slot 0  high    Storage collision at slot 0: _implementation (proxy) conflicts with _value (implementation)
Slot 1  high    Storage collision at slot 1: _owner (proxy) conflicts with _admin (implementation)
Slot 0  medium  Type mismatch at slot 0: _implementation (address) vs _value (uint256)
`}</Pre>
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext> a résolu ce problème
          en déplaçant les données propres au proxy vers des slots pseudo-aléatoires, loin du 0.
          Un proxy EIP-1967 standard ne déclare aucune variable d&apos;état ordinaire, donc le
          champ du proxy peut contenir un simple <C>contract Proxy {"{}"}</C> vide. Une
          implémentation avec <C>uint256 public total;</C> et un{" "}
          <C>uint256[50] private __gap;</C> obtient alors <strong>Sûr</strong> et « Espace de
          stockage détecté : 50 slots réservés pour de futures variables ».
        </P>
      </Section>

      <Section title="Comment le verdict est établi">
        <Table
          caption="Conditions derrière chaque Score de sécurité"
          head={["Score de sécurité", "Quand"]}
          rows={[
            ["Dangereux", "Une variable du proxy et une variable différente de l'implémentation partagent des octets de stockage (élevée)"],
            ["Avertissement", "Uniquement des incompatibilités de type entre variables à la même position (moyenne)"],
            ["Sûr", "Aucun conflit"],
          ]}
        />
        <P>
          La même variable déclarée des deux côtés, avec le même nom et le même type au même slot
          et au même offset, constitue du stockage partagé et non un conflit : deux agencements
          identiques sont donc <strong>Sûr</strong>. L&apos;absence de <C>__gap</C> ne change pas
          le verdict ; elle ajoute la recommandation d&apos;en ajouter un.
        </P>
      </Section>

      <Section title="Comment les slots sont attribués">
        <P>
          L&apos;outil lit dans l&apos;ordre les variables d&apos;état des contrats que vous
          collez et suit les{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            règles d&apos;agencement du stockage de Solidity
          </Ext>
          . Les déclarations avec ou sans mot-clé de visibilité comptent ; les variables locales
          dans les fonctions, les commentaires et le contenu des chaînes ne comptent pas.
        </P>
        <List>
          <Item>
            Les types valeur sont regroupés dans l&apos;ordre de déclaration : <C>bool</C> et les
            enums occupent 1 octet, <C>address</C> et les types contrat ou interface 20,{" "}
            <C>uintN</C> N/8, <C>bytesN</C> N, et les types valeur définis par l&apos;utilisateur
            la taille de leur type sous-jacent. Une variable qui ne tient pas dans le reste du slot
            courant commence le suivant, donc <C>uint128 a; uint128 b;</C> partagent le slot 0
            aux offsets 0 et 16.
          </Item>
          <Item>
            Les mappings, les tableaux dynamiques, <C>string</C> et <C>bytes</C> occupent un slot
            entier.
          </Item>
          <Item>
            Les structs et les tableaux de taille fixe commencent un nouveau slot et occupent des
            slots entiers, et la variable qui les suit commence elle aussi un nouveau slot. Un{" "}
            <C>uint256[49] private __gap</C> placé après <C>bool public paused;</C> au slot 2
            commence donc au slot 3 et affiche « Espace de stockage détecté : 49 slots réservés
            pour de futures variables ».
          </Item>
          <Item>
            Les variables <C>constant</C>, <C>immutable</C> et <C>transient</C> n&apos;occupent
            aucun slot de stockage et sont exclues de la liste.
          </Item>
        </List>
        <P>
          Pour les déclarations qu&apos;il reconnaît, les slots correspondent à l&apos;agencement
          indiqué par solc. Collez les définitions de struct, d&apos;enum et de{" "}
          <C>type ... is ...</C> avec les variables pour que leurs tailles soient connues ; un nom
          de type que le texte collé ne définit pas est traité comme un type contrat ou interface
          (20 octets). Collez d&apos;abord les contrats de base, dans l&apos;ordre
          d&apos;héritage, car les imports ne sont pas suivis.
        </P>
        <P>
          Une déclaration dont la taille ne peut pas être déterminée, comme un struct issu
          d&apos;une bibliothèque tel que <C>Checkpoints.Trace224 private _history;</C>, une
          variable de type fonction ou un tableau dont la longueur n&apos;est ni un nombre ni une
          constante du texte collé, est listée sous l&apos;agencement avec « Non placées :
          _history. Leur taille est inconnue ici, donc les slots suivants peuvent être faux. ».
          Une ABI ne contient aucune information de stockage : en coller une donne « Aucune
          variable de stockage » de ce côté.
        </P>
        <P>
          Pour un agencement qui fait foi, interrogez le compilateur :{" "}
          <C>forge inspect MyContract storageLayout</C> avec Foundry, ou la sélection de sortie{" "}
          <C>storageLayout</C> de solc, liste chaque variable avec son slot, son offset et son
          type.
        </P>
      </Section>

      <Section title="Mises à niveau entre versions d'implémentation">
        <P>
          Vous pouvez aussi coller une version de l&apos;implémentation dans le champ du proxy et
          la suivante dans le champ de l&apos;implémentation. Les variables qui restent à leur
          place sont partagées, donc des agencements identiques sont <strong>Sûr</strong>. Une
          variable insérée avant des variables existantes les décale : avec{" "}
          <C>uint256 public fee;</C> ajouté au-dessus de <C>address public owner;</C> et{" "}
          <C>uint256 public total;</C>, l&apos;outil indique <strong>Dangereux</strong> avec
          « Collision de stockage au slot 0 : owner (proxy) entre en conflit avec fee
          (implémentation) ». Une variable renommée au même endroit est aussi signalée comme une
          collision : vérifiez donc ces cas à la main.
        </P>
        <P>Pour une mise à niveau, les règles sont les suivantes :</P>
        <List>
          <Item>conservez chaque variable existante dans le même ordre et avec le même type ;</Item>
          <Item>
            ajoutez les nouvelles variables uniquement après les existantes, ou prenez-les sur le
            gap ;
          </Item>
          <Item>
            quand vous ajoutez une variable, réduisez <C>__gap</C> du nombre de slots qu&apos;elle
            utilise pour que les variables suivantes gardent leurs slots.
          </Item>
        </List>
        <P>
          Le{" "}
          <Ext href="https://docs.openzeppelin.com/upgrades-plugins/writing-upgradeable">
            guide d&apos;OpenZeppelin sur l&apos;écriture de contrats évolutifs
          </Ext>{" "}
          explique ces règles, et ses plugins de mise à niveau comparent les agencements compilés
          d&apos;une version à l&apos;autre. Les contrats plus récents évitent souvent
          complètement les agencements ordonnés grâce au stockage par espaces de noms{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-7201">ERC-7201</Ext>. Pour calculer
          l&apos;emplacement d&apos;une variable ou d&apos;une entrée de mapping précise, utilisez
          le{" "}
          <ToolLink id="contract-storage-slot" locale="fr">calculateur de slot de stockage</ToolLink>.
          Pour voir vers quelle implémentation pointe un proxy déployé, utilisez le{" "}
          <ToolLink id="proxy-implementation-checker" locale="fr">
            vérificateur d&apos;implémentation de proxy
          </ToolLink>
          , et <ToolLink id="bytecode-differ" locale="fr">comparez le bytecode</ToolLink> de
          l&apos;ancienne et de la nouvelle implémentation après une mise à niveau.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Qu'est-ce qu'une collision de stockage dans un contrat proxy ?",
      answer:
        "Un proxy exécute le code de son implémentation avec delegatecall, donc les deux utilisent le stockage du proxy. Si le proxy garde sa propre variable dans un slot que l'implémentation utilise aussi, les écritures de l'un écrasent celles de l'autre. EIP-1967 évite cela en gardant les données du proxy dans des slots pseudo-aléatoires.",
    },
    {
      question: "Que vérifie l'analyseur delegatecall ?",
      answer:
        "Il lit les variables d'état des deux sources collées, attribue slots et offsets selon les règles d'agencement de Solidity, et signale les variables différentes qui partagent du stockage, les incompatibilités de type à la même position, ainsi que la présence ou non d'un tableau __gap dans l'implémentation.",
    },
    {
      question: "Puis-je l'utiliser pour comparer deux versions d'une implémentation ?",
      answer:
        "Oui, pour une première vérification. Collez l'ancienne version dans le champ du proxy et la nouvelle dans le champ de l'implémentation : les variables qui gardent leur nom, leur type et leur position sont partagées et non signalées, tandis que les variables insérées ou réordonnées apparaissent comme des collisions. Les variables renommées sont aussi signalées, et les contrats hérités doivent être collés : confirmez donc avec forge inspect ou les plugins de mise à niveau d'OpenZeppelin.",
    },
    {
      question: "Pourquoi certaines de mes variables manquent-elles dans le résultat ?",
      answer:
        "Les variables constant, immutable et transient n'utilisent aucun slot de stockage, elles sont donc exclues volontairement. Les déclarations dont la taille est inconnue, comme un struct issu d'une bibliothèque, sont listées comme non placées. Les contrats hérités ne sont pas suivis, alors collez d'abord les contrats de base.",
    },
    {
      question: "Qu'est-ce qu'un storage gap ?",
      answer:
        "Un tableau de taille fixe comme uint256[50] private __gap à la fin d'un contrat de base. Il réserve des slots pour qu'une version ultérieure puisse ajouter des variables sans décaler le stockage des contrats qui en héritent ; vous réduisez le gap du nombre de slots que vous ajoutez.",
    },
  ],
};
