import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every hash below is asserted in src/tools/__tests__/keccak-hash-guide.test.tsx by
// typing the input into the real KeccakHashTool component (and, for the storage
// slot example, the AbiEncoderTool). The SHA3-256 values come from Node's crypto.

export const guide: ToolGuide = {
  heading: "Calculateur de hash Keccak-256",
  features: [
    "Hash Keccak-256 tel qu'utilisé par Ethereum et le keccak256 de Solidity",
    "Le mode Texte hache les octets UTF-8 de la saisie, même quand elle ressemble à de l'hex",
    "Le mode Hex hache des octets bruts, avec ou sans préfixe 0x, et rejette l'hex invalide",
    "Le hash se met à jour pendant la saisie ; changer de mode recalcule le hash de la même saisie",
    "Copie du hash de 32 octets en un clic",
  ],
  body: (
    <>
      <Section title="Hacher du texte ou de l'hex avec Keccak-256">
        <P>
          Choisissez <strong>Texte</strong> ou <strong>Hex</strong> en haut, puis tapez ou collez
          votre contenu dans le champ <strong>Entrée</strong>. Le hash de 32 octets apparaît dans
          le champ <strong>Hash Keccak-256</strong> au fil de la saisie, sous forme de chaîne hex
          préfixée par <C>0x</C>, avec un bouton de copie. <strong>Hacher</strong> recalcule le
          hash, <strong>Réinitialiser</strong> vide l&apos;entrée et la sortie, et passer de Texte
          à Hex recalcule le hash de ce qui se trouve déjà dans le champ selon le nouveau mode.
        </P>
        <P>
          Le hash est calculé dans votre navigateur avec{" "}
          <Ext href="https://viem.sh/docs/utilities/keccak256">la fonction keccak256 de viem</Ext>,
          celle qu&apos;utilisent les bibliothèques Ethereum. Rien n&apos;est envoyé sur le réseau :
          vous pouvez donc hacher sans risque des données que vous ne colleriez pas dans un site
          doté d&apos;un backend.
        </P>
      </Section>

      <Section title="Mode Texte et mode Hex">
        <P>
          Un hash se calcule sur des octets : le mode détermine donc quels octets votre saisie
          représente. Le mode Texte utilise l&apos;encodage UTF-8 des caractères ; le mode Hex lit
          la saisie comme des chiffres hexadécimaux, deux par octet. Les mêmes huit caractères
          donnent deux hashs différents :
        </P>
        <Table
          caption="Exemples de saisies et leur hash Keccak-256"
          head={["Mode", "Saisie", "Keccak-256"]}
          rows={[
            ["Texte", <C key="i">Hello, World!</C>, <C key="h">0xacaf3289d7b601cbd114fb36c4d29c85bbfd5e133f14cb355c3fd8d99367964f</C>],
            ["Texte", <C key="i">transfer(address,uint256)</C>, <C key="h">0xa9059cbb2ab09eb219583f4a59a5d0623ade346d962bcd4e46b11da047c9049b</C>],
            ["Texte", <C key="i">deadbeef</C>, <C key="h">0x9f24c52e0fcd1ac696d00405c3bd5adc558c48936919ac5ab3718fcb7d70f93f</C>],
            ["Hex", <C key="i">0xdeadbeef</C>, <C key="h">0xd4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1</C>],
          ]}
        />
        <P>
          C&apos;est de la deuxième ligne que viennent les sélecteurs de fonction : les 4 premiers
          octets, <C>0xa9059cbb</C>, forment le sélecteur de <C>transfer(address,uint256)</C>.
        </P>
        <SubSection title="Détails de l'analyseur hex">
          <List>
            <Item>
              Le préfixe <C>0x</C> est facultatif : <C>deadbeef</C> et <C>0xdeadbeef</C> donnent le
              même hash, et les chiffres en majuscules sont acceptés.
            </Item>
            <Item>
              Les espaces et sauts de ligne avant et après l&apos;hex sont ignorés, mais pas ceux à
              l&apos;intérieur.
            </Item>
            <Item>
              Un hex invalide est refusé avec une erreur et aucun hash. Une saisie comme <C>zz</C>{" "}
              ou <C>0xde ad</C> (avec une espace) affiche{" "}
              <em>
                Hex invalide. Utilisez uniquement les chiffres 0-9 et a-f, avec un préfixe 0x
                facultatif et sans espaces. Pour hacher la saisie comme du texte, passez en mode
                Texte.
              </em>
            </Item>
            <Item>
              Un nombre impair de chiffres est également refusé, car il ne correspond pas à un
              nombre entier d&apos;octets : <C>0xabc</C> affiche{" "}
              <em>
                Hex invalide : la saisie a un nombre impair de chiffres et ne forme donc pas des
                octets entiers. Ajoutez un 0 en tête si c’est ce que vous vouliez.
              </em>{" "}
              Saisissez <C>0x0abc</C> pour hacher les octets <C>0a bc</C>.
            </Item>
          </List>
        </SubSection>
        <SubSection title="Du texte qui ressemble à de l'hex">
          <P>
            Le mode Texte hache toujours les caractères que vous avez tapés. Le texte{" "}
            <C>0xdeadbeef</C> fait 10 caractères, il donne donc{" "}
            <C>0x4f440a001006a49f24a7de53c04eca3f79aef851ac58e460c9630d044277c8b0</C>, et non le
            hash des 4 octets <C>0xd4fd4e18...</C> que donne le mode Hex. Attention à ce piège dans
            le code : la fonction <C>toBytes</C> de viem lit une chaîne qui commence par <C>0x</C>{" "}
            comme de l&apos;hex, utilisez donc <C>stringToBytes</C> pour du texte.
          </P>
        </SubSection>
        <SubSection title="Hacher une saisie vide">
          <P>
            Un champ vide n&apos;affiche aucun hash. Pour obtenir le hash de zéro octet, saisissez{" "}
            <C>0x</C>, qui est interprété comme des données vides :
          </P>
          <Pre label="keccak256 d'une saisie vide">{`
0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470
`}</Pre>
          <P>
            Vous croiserez cette valeur on-chain : c&apos;est le code hash d&apos;un compte qui
            existe mais n&apos;a pas de code, tel que renvoyé par <C>EXTCODEHASH</C>.
          </P>
        </SubSection>
      </Section>

      <Section title="Keccak-256 n'est pas SHA3-256">
        <P>
          Ethereum a adopté Keccak avant que le NIST ne finalise la norme SHA-3. La{" "}
          <Ext href="https://csrc.nist.gov/pubs/fips/202/final">FIPS 202</Ext>, le SHA-3 final, a
          conservé la{" "}
          <Ext href="https://keccak.team/keccak.html">permutation Keccak</Ext> mais a modifié le
          padding : SHA3-256 et Keccak-256 renvoient donc des hashs différents pour la même saisie.
          Les deux font 256 bits, ce qui rend la confusion facile à manquer :
        </P>
        <Table
          caption="Keccak-256 et SHA3-256 comparés"
          head={["Saisie", "Keccak-256 (Ethereum)", "SHA3-256 (FIPS 202)"]}
          rows={[
            [<C key="i">abc</C>, <C key="k">0x4e03657aea45a94fc7d47ba826c8d667c0d1e6e33a64a036ec44f58fa12d6c45</C>, <C key="s">3a985da74fe225b2045c172d6bd390bd855f086e3e9d525b46bfe24511431532</C>],
            ["vide", <C key="k">0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470</C>, <C key="s">a7ffc6f8bf1ed76651c14756a061d662f580ff4de43b49fa82d80a4b80f8434a</C>],
          ]}
        />
        <P>
          La fonction{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/units-and-global-variables.html#mathematical-and-cryptographic-functions">
            keccak256
          </Ext>{" "}
          de Solidity et l&apos;opcode <C>KECCAK256</C> de l&apos;EVM (autrefois appelé{" "}
          <C>SHA3</C>) sont du Keccak-256. Une fonction de bibliothèque nommée <C>sha3_256</C>, ou{" "}
          <C>crypto.createHash(&quot;sha3-256&quot;)</C> de Node, correspond à la version FIPS et
          ne donnera pas le même résultat qu&apos;Ethereum.
        </P>
      </Section>

      <Section title="Où Ethereum utilise Keccak-256">
        <List>
          <Item>
            <strong>Sélecteurs de fonctions et d&apos;erreurs</strong> : les 4 premiers octets du
            hash de la signature. Le{" "}
            <ToolLink id="function-selector" locale="fr">
              calculateur de sélecteur de fonction
            </ToolLink>{" "}
            fait le découpage pour vous.
          </Item>
          <Item>
            <strong>Topics d&apos;événements</strong> : le topic0 d&apos;un log est le hash complet
            de la signature de l&apos;événement ; voir le{" "}
            <ToolLink id="event-topic" locale="fr">
              calculateur de topic d&apos;événement
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Adresses</strong> : l&apos;adresse d&apos;un compte correspond aux 20 derniers
            octets du hash de sa clé publique (
            <ToolLink id="private-key-to-address" locale="fr">
              clé privée vers adresse
            </ToolLink>
            ), et le checksum EIP-55 met des lettres en majuscules en fonction du hash de
            l&apos;adresse en minuscules (
            <ToolLink id="address-checksum" locale="fr">
              checksum d&apos;adresse
            </ToolLink>
            ).
          </Item>
          <Item>
            <strong>Slots de stockage</strong> : la valeur d&apos;un mapping se trouve au hash de la
            clé et du slot du mapping (
            <ToolLink id="contract-storage-slot" locale="fr">
              calculateur de slot de stockage
            </ToolLink>
            ).
          </Item>
          <Item>
            <strong>Signatures et déploiements</strong> : les données typées EIP-712 (
            <ToolLink id="eip712-hasher" locale="fr">
              hacheur EIP-712
            </ToolLink>
            ) et les adresses CREATE2 (
            <ToolLink id="create2-address-predictor" locale="fr">
              prédicteur CREATE2
            </ToolLink>
            ) sont construites à partir de hashs Keccak-256 imbriqués.
          </Item>
        </List>
      </Section>

      <Section title="Reproduire keccak256(abi.encode(...))">
        <P>
          Solidity hache des octets : pour obtenir le même résultat que{" "}
          <C>keccak256(abi.encode(a, b))</C>, vous devez hacher les mêmes octets que le contrat.
          Encodez d&apos;abord les valeurs, puis hachez le résultat en mode Hex. Par exemple, le
          slot de stockage de <C>balances[0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045]</C> pour un{" "}
          <C>mapping(address =&gt; uint256)</C> au slot 0 :
        </P>
        <List ordered>
          <Item>
            Dans l&apos;
            <ToolLink id="abi-encoder" locale="fr">
              encodeur ABI
            </ToolLink>
            , encodez les types <C>address,uint256</C> avec les valeurs{" "}
            <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, 0]</C>.
          </Item>
          <Item>Collez ici les données encodées, en mode Hex.</Item>
        </List>
        <Pre label="Clé et slot encodés, puis le hash">{`
0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045
  0000000000000000000000000000000000000000000000000000000000000000

keccak256 = 0xfca351f4d96129454cfc8ef7930b638ac71fea35eb69ee3b8d959496beb04a33
`}</Pre>
        <P>
          <C>abi.encodePacked</C> concatène les valeurs sans padding, ses octets et son hash
          diffèrent donc de ceux de <C>abi.encode</C>. Construisez les octets packés à la main
          (pour une <C>string</C>, le mode Texte donne les mêmes octets) et méfiez-vous des
          collisions : <C>abi.encodePacked(&quot;ab&quot;, &quot;c&quot;)</C> et{" "}
          <C>abi.encodePacked(&quot;a&quot;, &quot;bc&quot;)</C> produisent les mêmes octets et le
          même hash.
        </P>
      </Section>

      <Section title="Erreurs courantes">
        <List>
          <Item>
            <strong>Hacher de l&apos;hex comme du texte.</strong> En mode Texte, <C>deadbeef</C> et{" "}
            <C>0xdeadbeef</C> font 8 et 10 caractères, pas 4 octets. Utilisez le mode Hex pour des
            données qui sont déjà des octets.
          </Item>
          <Item>
            <strong>Caractères invisibles.</strong> La casse, les espaces et un saut de ligne final
            modifient tous le hash : <C>hello</C> donne <C>0x1c8aff95...</C>, <C>Hello</C> donne{" "}
            <C>0x06b3dfae...</C>.
          </Item>
        </List>
      </Section>

      <Section title="Le calculer dans le code">
        <Pre label="TypeScript (viem)">{`
import { keccak256, stringToBytes, hexToBytes } from "viem";

keccak256(stringToBytes("Hello, World!")); // 0xacaf3289...7964f, always UTF-8
keccak256(hexToBytes("0xdeadbeef"));       // 0xd4fd4e18...006f1, raw bytes
`}</Pre>
        <P>
          Dans ethers v6, <C>id(text)</C> équivaut à <C>keccak256(toUtf8Bytes(text))</C>, et{" "}
          <C>keccak256(bytesLike)</C> hache des octets. En Solidity :
        </P>
        <Pre label="Solidity">{`
bytes32 h1 = keccak256(bytes("Hello, World!"));
bytes32 h2 = keccak256(abi.encode(account, uint256(0)));
`}</Pre>
        <P>
          Pour les sommes de contrôle MD5, SHA-1 et SHA-256, utilisez le{" "}
          <ToolLink id="hash-generator" locale="fr">
            générateur de hash
          </ToolLink>
          . Vous trouverez d&apos;autres outils pour travailler sur les contrats dans les{" "}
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
      question: "Keccak-256 est-il identique à SHA-3 ?",
      answer:
        "Non. Ethereum utilise le Keccak-256 d'origine, alors que SHA3-256, issu de la FIPS 202, utilise un padding différent : les deux donnent donc des hashs différents pour la même saisie. Par exemple, le hash d'une saisie vide vaut 0xc5d24601...5d85a470 avec Keccak-256 et a7ffc6f8...80f8434a avec SHA3-256.",
    },
    {
      question: "Dois-je hacher ma saisie comme du texte ou comme de l'hex ?",
      answer:
        "Utilisez Texte pour les chaînes comme les signatures de fonctions ou les messages, qui sont hachées en UTF-8. Utilisez Hex pour les données qui sont déjà des octets, comme des valeurs encodées en ABI ou une adresse, car les chiffres hex représentent alors des octets et non des caractères.",
    },
    {
      question: "Quel est le hash Keccak-256 d'une chaîne vide ?",
      answer:
        "0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470. Dans cet outil, un champ vide n'affiche rien : saisissez 0x pour hacher zéro octet. Cette même valeur est le code hash d'un compte existant sans code.",
    },
    {
      question: "Comment obtenir ici le même résultat que keccak256(abi.encode(...)) de Solidity ?",
      answer:
        "Encodez les valeurs avec l'encodeur ABI en utilisant les mêmes types que le contrat, puis collez l'hex encodé dans cet outil en mode Hex. Pour abi.encodePacked, construisez plutôt les octets sans padding, car les encodages packé et standard ne donnent pas le même hash.",
    },
  ],
};
