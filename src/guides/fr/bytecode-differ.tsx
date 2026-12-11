import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every score and message below is asserted in
// src/tools/__tests__/bytecode-differ-guide.test.tsx.

const metadataExample =
  "a2646970667358221220<32-byte IPFS hash>64736f6c6343<3-byte solc version>0033";

export const guide: ToolGuide = {
  heading: "Diff de bytecode EVM : comparer deux contrats",
  features: [
    "Comparez deux bytecodes collés, octet par octet",
    "Récupérez le code déployé de deux adresses avec eth_getCode sur n'importe quel RPC EVM",
    "Score de similarité et diff côte à côte des séquences identiques et différentes",
    "Affiche les métadonnées Solidity de chaque bytecode séparément du code",
  ],
  body: (
    <>
      <Section title="Comparer deux bytecodes">
        <P>
          En mode <strong>Bytecode direct</strong>, collez un bytecode dans{" "}
          <strong>Bytecode 1 (hex)</strong> et l&apos;autre dans <strong>Bytecode 2 (hex)</strong>,
          puis cliquez sur <strong>Comparer le bytecode</strong>. En mode{" "}
          <strong>Récupérer depuis RPC</strong>, saisissez plutôt une <strong>URL RPC</strong> et
          deux adresses de contrat ; l&apos;outil lit les deux avec <C>eth_getCode</C> au dernier
          bloc, remplit les deux champs de bytecode avec le résultat et les compare.
        </P>
        <P>Le résultat comporte trois parties :</P>
        <List>
          <Item>
            le <strong>Score de similarité</strong>, avec{" "}
            <strong>Les bytecodes sont identiques</strong> à 100 %, ou sinon le nombre de séquences
            différentes ;
          </Item>
          <Item>
            le <strong>Hash des métadonnées</strong> de chaque côté, lorsque l&apos;outil trouve
            des métadonnées Solidity à la fin ;
          </Item>
          <Item>
            la <strong>Vue des différences</strong>, qui liste le code sous forme de séquences
            alternées d&apos;octets identiques (en vert) et d&apos;octets différents (en rouge),
            suivies des deux blocs de métadonnées (en jaune).
          </Item>
        </List>
        <P>
          Le mode direct s&apos;exécute entièrement dans votre navigateur et n&apos;envoie rien. Le
          mode de récupération envoie deux requêtes <C>eth_getCode</C> depuis votre navigateur vers
          l&apos;URL RPC que vous saisissez, donc ce fournisseur voit les deux adresses. Le champ
          n&apos;a pas de valeur par défaut ; collez l&apos;URL RPC de la chaîne sur laquelle se
          trouvent les contrats.
        </P>
      </Section>

      <Section title="Calcul du score">
        <P>
          Les deux saisies sont mises en minuscules et perdent leur <C>0x</C>. Si une saisie se
          termine par un bloc de métadonnées Solidity, l&apos;outil le retire (voir plus bas) et ne
          compare que le code qui le précède. Il parcourt ensuite les deux codes octet par octet,
          par position : un octet ne compte comme identique que si l&apos;autre bytecode a le même
          octet au même offset. Le score est le nombre d&apos;octets identiques divisé par la
          longueur du code le plus long.
        </P>
        <Table
          caption="Scores pour de petits bytecodes d'exemple"
          head={["Différence entre les deux saisies", "Résultat"]}
          rows={[
            ["Même code, hash de métadonnées différent", "100%, Les bytecodes sont identiques"],
            ["Un octet modifié sur 21 octets de code", "95.24%, 1 différence(s) détectée(s)"],
            ["Un octet inséré vers la fin du même code", "72.73%, 1 différence(s) détectée(s)"],
            [<><C>0x</C> des deux côtés (aucun code)</>, "0%, 0 différence(s) détectée(s)"],
          ]}
        />
        <P>
          La comparaison est positionnelle, ce n&apos;est pas un alignement. Un seul octet inséré
          ou supprimé décale tout ce qui suit, et le reste du code apparaît comme différent même
          s&apos;il est identique. Un score bas signifie donc « pas identique », et non « en
          grande partie réécrit ». Le nombre de différences est le nombre de séquences rouges, pas
          le nombre d&apos;octets.
        </P>
      </Section>

      <Section title="Métadonnées Solidity et pourquoi un même source peut différer">
        <P>
          Le compilateur Solidity ajoute au code runtime une map encodée en CBOR, suivie de sa
          longueur sur deux octets. Avec les réglages par défaut, elle contient un hash IPFS du
          fichier de métadonnées du contrat et la version du compilateur, et la longueur vaut{" "}
          <C>0x0033</C> (51 octets). La{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/metadata.html">
            documentation Solidity sur les métadonnées
          </Ext>{" "}
          décrit la structure, et <Ext href="https://www.rfc-editor.org/rfc/rfc8949">RFC 8949</Ext>{" "}
          définit CBOR :
        </P>
        <Pre label="Bloc de métadonnées Solidity par défaut">{metadataExample}</Pre>
        <P>
          Le fichier de métadonnées inclut les hashes des sources et les réglages, donc un
          commentaire, un chemin de fichier ou un réglage du compilateur modifié change le hash
          alors que le code exécutable reste le même. C&apos;est pourquoi l&apos;outil signale
          comme identiques deux builds qui ne diffèrent qu&apos;à cet endroit et affiche les deux
          hashes séparément. Sourcify appelle cela une{" "}
          <Ext href="https://docs.sourcify.dev/docs/full-vs-partial-match/">
            correspondance partielle
          </Ext>{" "}
          (partial match).
        </P>
        <P>Autres raisons pour lesquelles deux déploiements du même source ont un code différent :</P>
        <List>
          <Item>
            <strong>Immutables.</strong> Les valeurs assignées aux variables <C>immutable</C> dans
            le constructeur sont écrites dans le code runtime, donc deux déploiements avec des
            arguments de constructeur différents diffèrent à ces offsets.
          </Item>
          <Item>
            <strong>Version et réglages du compilateur.</strong> Une autre version de solc, un
            autre réglage de l&apos;optimiseur ou <C>viaIR</C> produisent un code différent.
          </Item>
          <Item>
            <strong>Bibliothèques liées.</strong> Les adresses des bibliothèques font partie du
            code.
          </Item>
        </List>
        <P>
          Les arguments du constructeur ne font pas partie du code runtime que renvoie{" "}
          <C>eth_getCode</C>. Ils sont ajoutés au code de création dans la transaction de
          déploiement.
        </P>
      </Section>

      <Section title="Comment les métadonnées sont trouvées">
        <P>
          L&apos;outil lit les deux derniers octets de chaque saisie comme la longueur du blob CBOR
          qui les précède, et retire ce nombre d&apos;octets plus les deux octets de longueur. Il ne
          le fait que si le blob tient dans la saisie et commence comme les métadonnées de
          Solidity : un en-tête de map CBOR de <C>a1</C> à <C>a5</C> suivi d&apos;une clé texte
          comme <C>ipfs</C>, <C>bzzr0</C> ou <C>solc</C>. Comme la position de coupure vient de la
          longueur, un <C>a264</C> qui apparaît par hasard dans le code reste du code, et une
          modification située après est prise en compte dans le score : dans ce cas, l&apos;outil
          indique <strong>95.83%</strong> et <strong>1 différence(s) détectée(s)</strong> pour le
          code d&apos;exemple de 24 octets.
        </P>
        <List>
          <Item>
            Un bloc Solidity par défaut apparaît sous forme de 102 caractères hex commençant par{" "}
            <C>a2646970667358</C>.
          </Item>
          <Item>
            Avec <C>bytecodeHash: &quot;none&quot;</C>, le bloc ne contient que la version du
            compilateur et se termine par <C>000a</C> ; il est également reconnu et apparaît sous
            la forme <C>a164736f6c6343</C> suivi de la version sur 3 octets.
          </Item>
          <Item>
            Lorsque les deux derniers octets ne pointent pas vers une telle map, rien n&apos;est
            retiré et toute la saisie est comparée comme du code. Cela couvre Vyper, les contrats
            compilés sans métadonnées et le code de création suivi des arguments du constructeur.
          </Item>
          <Item>
            La saisie n&apos;est pas validée comme du hex. Les espaces ou sauts de ligne qu&apos;elle
            contient sont comparés comme s&apos;il s&apos;agissait d&apos;octets.
          </Item>
        </List>
        <P>
          Pour une réponse stricte, comparez les chaînes hex complètes ou leurs hashes. Avec
          Foundry, <C>cast code $ADDRESS --rpc-url $RPC_URL</C> affiche le code déployé d&apos;une
          adresse, et l&apos;
          <ToolLink id="keccak-hash" locale="fr">
            outil Keccak-256
          </ToolLink>{" "}
          en mode hex transforme chacun en un hash de 32 octets que vous pouvez comparer à
          l&apos;œil.
        </P>
      </Section>

      <Section title="Usages typiques">
        <List>
          <Item>
            Avant et après une mise à niveau de proxy, trouvez les deux implémentations avec le{" "}
            <ToolLink id="proxy-implementation-checker" locale="fr">
              vérificateur d&apos;implémentation de proxy
            </ToolLink>
            , puis récupérez-les et comparez-les ici.
          </Item>
          <Item>
            Vérifiez que le même contrat a été déployé sur deux chaînes (récupérez chaque adresse
            avec le RPC de sa propre chaîne et collez les résultats en mode direct).
          </Item>
          <Item>
            Comparez un build local au code déployé, en utilisant <C>deployedBytecode</C> de
            l&apos;artefact plutôt que le code de création.
          </Item>
        </List>
        <P>
          Pour voir à quel point un build est proche de la limite de déploiement de 24 KB, utilisez
          le{" "}
          <ToolLink id="contract-size-calculator" locale="fr">
            calculateur de taille de contrat
          </ToolLink>
          . Une valeur de 4 octets qui diffère dans le dispatcher est souvent un sélecteur de
          fonction ; recherchez-la avec l&apos;
          <ToolLink id="function-selector" locale="fr">
            outil de sélecteur de fonction
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Pourquoi un même code source Solidity produit-il un bytecode différent ?",
      answer:
        "Le compilateur ajoute un hash de métadonnées qui change avec les commentaires, les chemins de fichiers et les réglages. Les valeurs immutables définies dans le constructeur, les adresses des bibliothèques liées, la version du compilateur et les réglages de l'optimiseur modifient aussi le code déployé.",
    },
    {
      question: "Le comparateur de bytecode ignore-t-il les métadonnées ?",
      answer:
        "Oui, lorsqu'il les trouve. L'outil lit la longueur CBOR dans les 2 derniers octets, vérifie que les octets qui la précèdent commencent par une map de métadonnées Solidity, puis affiche ce bloc comme métadonnées et l'exclut du score de similarité. Sans bloc reconnaissable, toute la saisie est comparée comme du code.",
    },
    {
      question: "Pourquoi le score de similarité est-il si bas pour une petite modification ?",
      answer:
        "Les octets sont comparés par position. Un seul octet inséré ou supprimé décale tout ce qui suit, donc le reste du code n'est plus aligné même s'il n'a pas changé.",
    },
    {
      question: "Cet outil envoie-t-il mon bytecode quelque part ?",
      answer:
        "Le mode Bytecode direct s'exécute entièrement dans votre navigateur. Le mode Récupérer depuis RPC envoie des requêtes eth_getCode pour les deux adresses depuis votre navigateur vers l'URL RPC que vous saisissez.",
    },
  ],
};
