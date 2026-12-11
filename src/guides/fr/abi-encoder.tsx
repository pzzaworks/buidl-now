import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every encoding, decoded value and error message below is asserted in
// src/tools/__tests__/abi-encoder-guide.test.tsx, by running the inputs through the
// real AbiEncoderTool component.

export const guide: ToolGuide = {
  heading: "Encodeur et décodeur ABI",
  features: [
    "Encodez des valeurs en hex ABI, les mêmes octets que abi.encode de Solidity",
    "Décodez du hex ABI en valeurs, affichées en JSON",
    "Types statiques et dynamiques : address, bool, intN, uintN, bytesN, bytes, string",
    "Tableaux, tableaux de taille fixe et tuples, imbriqués dans n'importe quelle combinaison",
    "Valeurs sous forme d'un seul tableau JSON, avec des entiers de toute taille lus exactement",
    "Noms de paramètres facultatifs dans la liste des types",
    "L'entrée à décoder est nettoyée et le préfixe 0x manquant est ajouté",
    "Messages d'erreur pour les adresses invalides, les nombres hors limites et les longueurs incorrectes",
  ],
  body: (
    <>
      <Section title="Encoder et décoder des paramètres ABI">
        <P>La page comporte deux panneaux indépendants :</P>
        <List>
          <Item>
            <strong>Encoder les paramètres ABI</strong> : saisissez les types Solidity dans{" "}
            <strong>Types (séparés par des virgules)</strong> et les valeurs dans{" "}
            <strong>Valeurs (format tableau JSON)</strong>, puis cliquez sur <strong>Encoder</strong>.
            Le résultat apparaît sous <strong>Données encodées</strong> avec un bouton de copie.
          </Item>
          <Item>
            <strong>Décoder les paramètres ABI</strong> : saisissez les types et collez le hex dans{" "}
            <strong>Données encodées (hex)</strong>, puis cliquez sur <strong>Décoder</strong>. Les
            valeurs apparaissent sous <strong>Valeurs décodées</strong> en JSON.
          </Item>
        </List>
        <P>
          Chaque panneau a son propre bouton <strong>Réinitialiser</strong>. L&apos;encodage et le
          décodage s&apos;exécutent dans votre navigateur avec{" "}
          <Ext href="https://viem.sh/docs/abi/encodeAbiParameters">encodeAbiParameters</Ext> et{" "}
          <Ext href="https://viem.sh/docs/abi/decodeAbiParameters">decodeAbiParameters</Ext> de
          viem ; aucune requête réseau n&apos;est envoyée. La sortie est l&apos;encodage standard des
          seuls paramètres, ce que renvoie <C>abi.encode</C> de Solidity. Elle n&apos;est précédée
          d&apos;aucun sélecteur de fonction et ce n&apos;est pas l&apos;encodage compacté de{" "}
          <C>abi.encodePacked</C>.
        </P>
      </Section>

      <Section title="Écrire les types et les valeurs">
        <P>
          Les types s&apos;écrivent comme en Solidity, séparés par des virgules. Les espaces et les
          noms de paramètres sont autorisés (<C>address to, uint256 amount</C> s&apos;encode comme{" "}
          <C>address,uint256</C>). Les tuples se placent entre parenthèses, comme{" "}
          <C>(address,uint256)</C>, et les tableaux utilisent des crochets : <C>uint256[]</C>,{" "}
          <C>bytes32[3]</C>, <C>(address,uint256)[]</C>.
        </P>
        <P>
          Les valeurs forment un seul tableau JSON avec un élément par type, dans le même ordre que
          les types :{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, 1000000000000000000]</C>{" "}
          pour <C>address,uint256</C>. Sans les crochets extérieurs, l&apos;outil affiche{" "}
          <C>Les valeurs doivent former un tableau JSON avec un élément par type, par exemple [&quot;0x...&quot;, 1].</C>{" "}
          Les chaînes exigent des guillemets doubles ; les guillemets simples ne sont pas du JSON
          valide. Une valeur de tableau ou de tuple est elle-même un tableau JSON à l&apos;intérieur
          du tableau extérieur, donc un seul <C>uint256[]</C> s&apos;écrit <C>[[1, 2, 3]]</C>.
        </P>
        <Table
          caption="Comment écrire chaque valeur"
          head={["Type", "Valeur", "Remarques"]}
          rows={[
            [<C key="t">address</C>, <C key="v">&quot;0xd8dA...6045&quot;</C>, "Avec checksum ou tout en minuscules. Une adresse en casse mixte avec un checksum erroné est rejetée."],
            [<C key="t">uint256, int256, uint8...</C>, <C key="v">42, 1e18, &quot;1000000000000000000&quot;, &quot;0x10&quot;</C>, "Un nombre JSON, exact quelle que soit sa taille, ou une chaîne décimale ou hex 0x. Les fractions comme 1.5 sont rejetées."],
            [<C key="t">bool</C>, <C key="v">true</C>, "true ou false, sans guillemets"],
            [<C key="t">string</C>, <C key="v">&quot;Hello&quot;</C>, "Encodé en UTF-8"],
            [<C key="t">bytes</C>, <C key="v">&quot;0x1234&quot;</C>, "Chaîne hex de longueur quelconque"],
            [<C key="t">bytes32 (bytesN)</C>, <C key="v">&quot;0x00...01&quot;</C>, "Chaîne hex d'exactement N octets"],
            [<C key="t">T[] and T[k]</C>, <C key="v">[1, 2, 3]</C>, "Un tableau JSON ; les tableaux de taille fixe exigent exactement k éléments"],
            [<C key="t">(T1,T2)</C>, <C key="v">[&quot;0x...&quot;, 5]</C>, "Un tableau JSON des composants, dans l'ordre"],
          ]}
        />
        <SubSection title="Les grands entiers sont lus exactement">
          <P>
            Un simple <C>JSON.parse</C> transforme chaque nombre en double JavaScript, exact
            seulement jusqu&apos;à 2^53, donc <C>123456789012345678901</C> deviendrait sans
            prévenir <C>123456789012345683968</C>. L&apos;outil lit lui-même les littéraux
            numériques et conserve tous les chiffres : <C>[123456789012345678901]</C> pour un{" "}
            <C>uint256</C> encode exactement cette valeur, comme la version entre guillemets{" "}
            <C>[&quot;123456789012345678901&quot;]</C>. Les nombres entiers en notation
            exponentielle fonctionnent aussi (<C>1e18</C> vaut 10^18). Un nombre avec une partie
            décimale est rejeté au lieu d&apos;être arrondi : <C>[1.5]</C> affiche{" "}
            <C>1.5 n&apos;est pas un nombre entier qui tient dans un type entier ABI.</C> Pour les
            montants en wei et en tokens, le{" "}
            <ToolLink id="eth-unit-converter" locale="fr">
              convertisseur d&apos;unités ETH
            </ToolLink>{" "}
            donne l&apos;entier à coller.
          </P>
        </SubSection>
      </Section>

      <Section title="Structure de l'encodage">
        <P>
          La{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#formal-specification-of-the-encoding">
            spécification de l&apos;ABI Solidity
          </Ext>{" "}
          encode chaque valeur en mots de 32 octets. Les types statiques (<C>address</C>,{" "}
          <C>uintN</C>, <C>bool</C>, <C>bytesN</C>, et les tuples ou tableaux fixes de ces types)
          restent en place : les nombres et les adresses sont complétés à gauche, <C>bytesN</C> à
          droite. Types <C>address,uint256</C> avec les valeurs{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, &quot;1000000000000000000&quot;]</C> :
        </P>
        <Pre label="Données encodées, découpées en mots">{`
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   address
0000000000000000000000000000000000000000000000000de0b6b3a7640000   uint256 10^18
`}</Pre>
        <P>
          Les types dynamiques (<C>string</C>, <C>bytes</C>, <C>T[]</C>) placent dans la tête un
          offset qui pointe vers la queue, où sont stockés la longueur et le contenu. Types{" "}
          <C>string,uint256</C> avec les valeurs <C>[&quot;Hello&quot;, 42]</C> :
        </P>
        <Pre label="Données encodées, découpées en mots">{`
0000000000000000000000000000000000000000000000000000000000000040   offset of the string: 64 bytes
000000000000000000000000000000000000000000000000000000000000002a   uint256 42
0000000000000000000000000000000000000000000000000000000000000005   string length: 5 bytes
48656c6c6f000000000000000000000000000000000000000000000000000000   "Hello", padded on the right
`}</Pre>
        <P>
          Les entiers signés utilisent le complément à deux, donc <C>int256</C> <C>-1</C> vaut 32
          octets de <C>ff</C>. Une valeur négative pour un type <C>uint</C> est une erreur.
        </P>
      </Section>

      <Section title="Construire le calldata d'un appel de fonction">
        <P>
          Le calldata est le sélecteur de fonction de 4 octets suivi des arguments encodés, ce que
          renvoient <C>abi.encodeWithSelector</C> et <C>abi.encodeWithSignature</C>. Obtenez le
          sélecteur avec le{" "}
          <ToolLink id="function-selector" locale="fr">
            calculateur de sélecteur de fonction
          </ToolLink>{" "}
          (<C>0xa9059cbb</C> pour <C>transfer(address,uint256)</C>) et ajoutez à la suite les
          Données encodées de l&apos;exemple ci-dessus sans leur <C>0x</C> :
        </P>
        <Pre label="calldata de transfer">{`
0xa9059cbb000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa960450000000000000000000000000000000000000000000000000de0b6b3a7640000
`}</Pre>
      </Section>

      <Section title="Décodage : quoi coller">
        <P>
          Les valeurs uint et int reviennent sous forme de chaînes décimales, les adresses avec
          leur checksum EIP-55, et les tuples et tableaux sous forme de tableaux JSON imbriqués. Le
          décodage du premier exemple donne{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, &quot;1000000000000000000&quot;]</C>.
        </P>
        <List>
          <Item>
            <strong>Retirez le sélecteur.</strong> Coller du calldata avec ses 4 premiers octets
            décode chaque mot avec un décalage de 4 octets, sans erreur : l&apos;adresse ci-dessus
            revient sous la forme <C>0x00000000d8DA6bF26964af9D7eED9e03e53415d3</C>. Supprimez
            d&apos;abord les 8 chiffres hex qui suivent <C>0x</C>. Il en va de même pour les données
            de revert : après avoir retiré <C>0x08c379a0</C>, la charge utile{" "}
            <C>Error(string)</C> se décode avec le type <C>string</C> en message.
          </Item>
          <Item>
            <strong>Collez le hex tel quel.</strong> Les espaces et sauts de ligne autour sont
            supprimés et un <C>0x</C> manquant est ajouté, donc <C>000000...0000</C> se décode
            comme <C>0x000000...0000</C>.
          </Item>
          <Item>
            <strong>Fournissez assez de données.</strong> Trop peu d&apos;octets pour les types
            échoue avec, pour <C>uint256</C> et <C>0x1234</C>,{" "}
            <C>Data size of 2 bytes is too small for given parameters.</C>
          </Item>
          <Item>
            <strong>Le décodage ne prouve pas les types.</strong> N&apos;importe quels 64 octets se
            décodent en <C>address,uint256</C>. Vérifiez que les valeurs ont du sens, ou confirmez
            la signature avec le{" "}
            <ToolLink id="method-id-finder" locale="fr">
              chercheur de method ID
            </ToolLink>
            .
          </Item>
        </List>
      </Section>

      <Section title="Erreurs d'encodage">
        <Table
          caption="Erreurs d'encodage courantes et leurs causes"
          head={["Types", "Valeurs", "Message (première ligne)"]}
          rows={[
            [<C key="t">address,uint256</C>, <C key="v">[&quot;0xd8dA...6045&quot;]</C>, <C key="m">ABI encoding params/values length mismatch.</C>],
            [<C key="t">address,uint256</C>, <C key="v">[&quot;0x123&quot;, 1]</C>, <C key="m">Address &quot;0x123&quot; is invalid.</C>],
            [<C key="t">uint8</C>, <C key="v">[256]</C>, <C key="m">Number &quot;256&quot; is not in safe 8-bit unsigned integer range (0 to 255)</C>],
            [<C key="t">bytes32</C>, <C key="v">[&quot;0x1234&quot;]</C>, <C key="m">Size of bytes &quot;0x1234&quot; (bytes2) does not match expected size (bytes32).</C>],
          ]}
        />
        <P>
          La première ligne correspond à un nombre de valeurs différent du nombre de types, le plus
          souvent une valeur manquante. Un JSON invalide, comme des guillemets simples ou un{" "}
          <C>0x10</C> sans guillemets, indique le caractère où l&apos;analyse s&apos;est arrêtée :{" "}
          <C>[0x10]</C> donne{" "}
          <C>Les valeurs ne sont pas du JSON valide (problème au caractère 3). Les chaînes et les
          adresses doivent être entre guillemets doubles.</C> Une erreur de checksum sur une
          adresse fiable signifie généralement qu&apos;elle a été retapée ; l&apos;
          <ToolLink id="address-checksum" locale="fr">
            outil de checksum d&apos;adresse
          </ToolLink>{" "}
          donne la forme correcte.
        </P>
      </Section>

      <Section title="La même chose en code">
        <Pre label="TypeScript (viem)">{`
import { decodeAbiParameters, encodeAbiParameters, parseAbiParameters } from "viem";

const params = parseAbiParameters("address to, uint256 amount");
const data = encodeAbiParameters(params, ["0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", 10n ** 18n]);
const [to, amount] = decodeAbiParameters(params, data); // amount is a bigint
`}</Pre>
        <P>
          Dans ethers v6, <C>AbiCoder.defaultAbiCoder().encode(types, values)</C> et{" "}
          <C>.decode(types, data)</C> font la même chose avec un tableau de chaînes de types. En
          Solidity, <C>abi.encode(to, amount)</C> et <C>abi.decode(data, (address, uint256))</C>.
          Pour hacher les octets encodés, comme dans <C>keccak256(abi.encode(...))</C>, collez-les
          dans l&apos;
          <ToolLink id="keccak-hash" locale="fr">
            outil Keccak-256
          </ToolLink>{" "}
          en mode Hex. D&apos;autres outils se trouvent dans les{" "}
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
      question: "Comment saisir les valeurs dans l'encodeur ABI ?",
      answer:
        "Saisissez un seul tableau JSON avec une valeur par type, dans l'ordre des types : pour address,uint256, entrez [\"0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045\", 1000000000000000000]. Les chaînes et les adresses exigent des guillemets doubles, et les valeurs de tableau et de tuple sont des tableaux JSON imbriqués. Les entiers peuvent être écrits sans guillemets, quelle que soit leur taille.",
    },
    {
      question: "S'agit-il de abi.encode ou de abi.encodePacked ?",
      answer:
        "abi.encode. Chaque valeur occupe au moins un mot de 32 octets et les types dynamiques portent des offsets et des longueurs. abi.encodePacked concatène les valeurs sans remplissage et n'est pas pris en charge par cet outil.",
    },
    {
      question: "Pourquoi le décodage du calldata donne-t-il des valeurs étranges ?",
      answer:
        "Le calldata commence encore par le sélecteur de fonction de 4 octets. Le décodeur lit alors chaque mot avec un décalage de 4 octets, ce qui donne des valeurs comme une adresse précédée d'octets nuls, sans signaler d'erreur. Supprimez les 8 premiers chiffres hex après 0x et décodez à nouveau.",
    },
    {
      question: "Les grands entiers sont-ils encodés exactement ?",
      answer:
        "Oui. L'outil lit lui-même les littéraux numériques au lieu d'utiliser JSON.parse, donc un 123456789012345678901 sans guillemets reste exact au lieu de devenir le double 123456789012345683968. Les chaînes décimales ou hex 0x entre guillemets fonctionnent aussi. Les nombres avec une partie décimale sont rejetés au lieu d'être arrondis.",
    },
    {
      question: "Comment construire le calldata d'un appel de contrat ?",
      answer:
        "Encodez les arguments ici, puis placez le sélecteur de 4 octets de la fonction devant le hex encodé. Pour transfer(address,uint256), le sélecteur est 0xa9059cbb, que vous pouvez calculer avec le calculateur de sélecteur de fonction.",
    },
  ],
};
