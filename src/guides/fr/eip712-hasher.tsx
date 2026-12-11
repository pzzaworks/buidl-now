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

// Every hash below is asserted in src/lib/__tests__/eip712-guide.test.ts: the Mail
// values against the EIP-712 reference implementation (assets/eip-712/Example.js),
// the USDC domain separator against DOMAIN_SEPARATOR() read from mainnet.

export const guide: ToolGuide = {
  heading: "Calculateur de hash de données typées EIP-712",
  features: [
    "Séparateur de domaine EIP-712, hash de struct et digest final 0x1901",
    "Affiche la chaîne de type du domaine, la chaîne du type primaire et son hash de type",
    "Déduit EIP712Domain des champs du domaine quand les types l'omettent",
    "Structs imbriqués, tableaux, string, bytes, bytesN, entiers, address et bool",
    "Messages d'erreur qui nomment le champ manquant ou mal typé",
    "Exemple Mail EIP-712 de la spécification en un clic",
  ],
  body: (
    <>
      <Section title="Hacher des données typées EIP-712">
        <P>
          Collez les quatre parties d&apos;une charge utile <C>signTypedData</C> : le JSON du{" "}
          <strong>domaine</strong>, le JSON des <strong>types</strong>, le JSON du{" "}
          <strong>message</strong> et le <strong>type primaire</strong> (le struct signé, comme{" "}
          <C>Permit</C> ou <C>Mail</C>). Appuyez sur <strong>Calculer le hash</strong> pour obtenir
          le séparateur de domaine (étape 1), le hash de struct du message (étape 2) et le digest
          final que signe un wallet (étape 3), ainsi que la chaîne de type du domaine, la chaîne
          du type primaire et son hash de type. Comparez chaque valeur avec ce que calcule votre
          contrat pour trouver où une signature échoue.
        </P>
        <P>
          Vous pouvez omettre <C>EIP712Domain</C> dans les types ; l&apos;outil le construit alors
          à partir des champs du domaine que vous avez remplis. Les entiers peuvent être des
          nombres JSON, des chaînes décimales ou des chaînes hex 0x (utilisez des chaînes
          au-delà de 2^53). Le hachage se fait dans votre navigateur avec{" "}
          <Ext href="https://viem.sh/docs/utilities/hashTypedData">viem</Ext>, sans appel réseau ;
          l&apos;outil n&apos;envoie ni n&apos;enregistre vos données. Il ne fait que hacher : il
          ne signe pas et ne retrouve pas de signataire.
        </P>
      </Section>

      <Section title="Comment le digest EIP-712 est construit">
        <P>
          La <Ext href="https://eips.ethereum.org/EIPS/eip-712">spécification EIP-712</Ext>{" "}
          définit trois étapes imbriquées :
        </P>
        <Pre label="EIP-712">{`
digest          = keccak256("\\x19\\x01" ‖ domainSeparator ‖ hashStruct(message))
domainSeparator = hashStruct(eip712Domain)
hashStruct(s)   = keccak256(typeHash ‖ encodeData(s))
typeHash        = keccak256(encodeType(typeOf(s)))
`}</Pre>
        <SubSection title="Étape 1 : le séparateur de domaine">
          <P>
            Le domaine est lui-même un struct, <C>EIP712Domain</C>, haché avec <C>hashStruct</C>.
            Il lie une signature à une application, une version, une chaîne et un contrat, de
            sorte qu&apos;une signature destinée à un testnet ou à un autre contrat ne peut pas
            être rejouée.
          </P>
        </SubSection>
        <SubSection title="Étape 2 : typeHash et encodeData">
          <P>
            Le hash de type est le keccak256 de la chaîne de type, par exemple{" "}
            <C>Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)</C>.
            encodeData écrit ensuite chaque champ sous forme d&apos;un mot de 32 octets, dans
            l&apos;ordre où le type les liste, et le keccak256 du hash de type suivi de ces mots
            donne le hash de struct.
          </P>
        </SubSection>
        <SubSection title="Étape 3 : le préfixe 0x1901 et le digest final">
          <P>
            EIP-712 est une version du standard de données signées{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-191">ERC-191</Ext> : <C>0x19</C> marque
            des données signées qui ne peuvent pas être une transaction RLP valide, et l&apos;octet
            de version <C>0x01</C> indique que les 32 octets suivants sont un séparateur de
            domaine. Le digest est le keccak256 de ces 66 octets suivis du hash de struct de
            32 octets.
          </P>
        </SubSection>
      </Section>

      <Section title="Les champs d'EIP712Domain (et ceux que vous pouvez omettre)">
        <Table
          head={["Champ", "Type", "Signification"]}
          rows={[
            [<C key="c">name</C>, "string", "Nom de l'application ou du protocole"],
            [<C key="c">version</C>, "string", "Version majeure actuelle du domaine de signature"],
            [<C key="c">chainId</C>, "uint256", "Chain id EIP-155"],
            [<C key="c">verifyingContract</C>, "address", "Le contrat qui vérifie la signature"],
            [<C key="c">salt</C>, "bytes32", "Un sel de désambiguïsation, en dernier recours"],
          ]}
        />
        <P>
          Les cinq sont facultatifs : la spécification indique que les concepteurs de protocoles
          n&apos;ont besoin d&apos;inclure que les champs pertinents pour leur domaine. Le type de
          domaine doit lister exactement les champs que le contrat hache, car{" "}
          <C>EIP712Domain(string name,string version,uint256 chainId)</C> et la version à quatre
          champs donnent des séparateurs différents pour les mêmes valeurs. Quand l&apos;outil
          déduit le type de domaine, il utilise les champs présents dans votre JSON de domaine,
          dans l&apos;ordre ci-dessus ; si votre contrat utilise un autre ordre, placez un{" "}
          <C>EIP712Domain</C> explicite dans le JSON des types. L&apos;outil affiche le type de
          domaine qu&apos;il a utilisé pour que vous puissiez comparer.
        </P>
        <P>
          Pour voir ce qu&apos;utilise le contrat, appelez sa fonction de lecture{" "}
          <C>DOMAIN_SEPARATOR()</C> et comparez le résultat avec l&apos;étape 1 ou, s&apos;il
          implémente <Ext href="https://eips.ethereum.org/EIPS/eip-5267">ERC-5267</Ext>, lisez
          les champs depuis <C>eip712Domain()</C>. Tous les contrats ne l&apos;ont pas : USDC sur
          le mainnet revert sur <C>eip712Domain()</C> mais expose <C>DOMAIN_SEPARATOR()</C>.
        </P>
      </Section>

      <Section title="Règles d'encodage qui cassent les signatures">
        <SubSection title="Structs imbriqués et chaîne de type">
          <P>
            Un struct qui référence d&apos;autres structs ajoute leurs définitions à sa chaîne de
            type, triées par nom. Cliquez sur <strong>Charger l&apos;exemple EIP-712</strong> pour
            charger l&apos;exemple Mail de la spécification, où <C>Mail</C> a deux champs{" "}
            <C>Person</C>. L&apos;outil affiche :
          </P>
          <Pre label="Exemple Mail (EIP-712)">{`
Type string       Mail(Person from,Person to,string contents)Person(string name,address wallet)
Type hash         0xa0cedeb2dc280ba39b857546d74f5549c3a1d7bdc2dd96bf881f76108e23dac2
Domain separator  0xf2cee375fa42b42143804025fc449deafd50cc031ca257e0b194a650a912090f
Struct hash       0xc52c0ee5d84264471806290a3f2c4cecfc5490626bf912d01f240d7a274b371e
Digest            0xbe609aee343fb3c4b28e1df9e632fca64fcfaede20f02e86244efddf30957bd2
`}</Pre>
          <P>
            Ces valeurs correspondent à l&apos;implémentation de référence fournie avec l&apos;EIP.
            La valeur d&apos;un struct imbriqué est encodée par son propre <C>hashStruct</C>, donc
            un seul champ erroné en profondeur change tous les hashs au-dessus de lui.
          </P>
        </SubSection>
        <SubSection title="string, bytes et tableaux">
          <P>
            Les valeurs <C>string</C> et <C>bytes</C> sont encodées comme le keccak256 de leur
            contenu, et non comme des données encodées en ABI. Un tableau est encodé comme le
            keccak256 de la concaténation des encodeData de ses éléments, ce qui, pour un tableau
            de structs, signifie leurs hashs de struct. Les tableaux de taille fixe comme{" "}
            <C>uint256[3]</C> doivent contenir exactement ce nombre d&apos;éléments.
          </P>
        </SubSection>
        <SubSection title="Entiers, adresses et booléens">
          <P>
            Les entiers sont étendus avec leur signe à 256 bits, les adresses sont encodées comme{" "}
            <C>uint160</C> et les booléens comme 0 ou 1, chacun dans un mot de 32 octets. Un champ
            dont le type dans le JSON est <C>uint256</C> alors que le struct Solidity indique{" "}
            <C>uint64</C> change la chaîne de type et donc le hash de type, même si la valeur est
            identique.
          </P>
        </SubSection>
      </Section>

      <Section title="Exemple détaillé : permit ERC-2612">
        <P>
          Le domaine ci-dessous est celui d&apos;USDC sur le mainnet (
          <C>0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48</C>), tel que lu depuis le contrat :{" "}
          <C>name()</C> renvoie <C>USD Coin</C> et <C>version()</C> renvoie <C>2</C>. Le owner, le
          spender, la valeur, le nonce et la deadline sont donnés à titre d&apos;illustration :
          1 USDC (6 décimales), nonce 0 et une deadline au 2027-01-01 00:00 UTC.
        </P>
        <Pre label="Entrées">{`
Domain   {"name": "USD Coin", "version": "2", "chainId": 1,
          "verifyingContract": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48"}
Types    {"Permit": [{"name": "owner", "type": "address"},
                     {"name": "spender", "type": "address"},
                     {"name": "value", "type": "uint256"},
                     {"name": "nonce", "type": "uint256"},
                     {"name": "deadline", "type": "uint256"}]}
Message  {"owner": "0x1111111111111111111111111111111111111111",
          "spender": "0x2222222222222222222222222222222222222222",
          "value": "1000000", "nonce": 0, "deadline": 1798761600}
Primary type  Permit
`}</Pre>
        <Pre label="Sortie">{`
Domain separator  0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335
Type hash         0x6e71edae12b1b97f4d1f60370fef10105fa2faae0126114a169c64845d6126c9
Struct hash       0x20e1c7850a9e91d327ad5dc58748f4f67480e873f3e4f227d024a2c3ac8b884a
Digest            0xa63a97a7ede854c8fe9a0ab478abcb2f60c3ed8517b2991ee3712f3864d39b62
`}</Pre>
        <P>
          Le séparateur de domaine est égal à ce que renvoie le contrat via{" "}
          <C>DOMAIN_SEPARATOR()</C>, et le hash de type est égal à son{" "}
          <C>PERMIT_TYPEHASH()</C> : le domaine est donc correct. Avec <C>version</C> réglé sur{" "}
          <C>1</C> ou <C>chainId</C> réglé sur un testnet, le hash de struct reste le même mais
          le séparateur de domaine et le digest changent, et le token rejette la signature. Pour
          un vrai permit, lisez le nonce actuel du owner avec <C>nonces(owner)</C>. Pour préparer
          les champs du Permit, consultez le{" "}
          <ToolLink id="erc20-permit-generator" locale="fr">
            générateur de permit ERC-20 (EIP-2612)
          </ToolLink>
          , puis collez ici le domaine et le message pour vérifier les hashs.
        </P>
      </Section>

      <Section title="Déboguer une signature qui ne se vérifie pas">
        <P>
          Parcourez les hashs de l&apos;extérieur vers l&apos;intérieur : si le séparateur de
          domaine diffère, le problème est dans le domaine ; si seul le hash de struct diffère, il
          est dans les types ou le message.
        </P>
        <List>
          <Item>
            <strong>Mauvais chainId.</strong> Une signature faite sur un testnet ne se vérifie pas
            sur le mainnet, et un wallet connecté au mauvais réseau signe le mauvais domaine.
          </Item>
          <Item>
            <strong>Mauvais verifyingContract.</strong> Derrière un proxy, utilisez l&apos;adresse
            du proxy (celle qu&apos;appellent les utilisateurs), pas celle de
            l&apos;implémentation.
          </Item>
          <Item>
            <strong>Version ou nom incorrects.</strong> Utilisez exactement les chaînes que le
            contrat hache ; USDC sur le mainnet utilise <C>USD Coin</C> et <C>2</C>, pas{" "}
            <C>USDC</C> et <C>1</C>.
          </Item>
          <Item>
            <strong>Champs de domaine manquants ou en trop.</strong> Un domaine avec <C>salt</C>,
            ou sans <C>verifyingContract</C>, a une chaîne de type de domaine différente.
          </Item>
          <Item>
            <strong>Ordre ou types des champs différents du struct Solidity.</strong> La chaîne de
            type doit correspondre caractère pour caractère au hash de type du contrat.
          </Item>
          <Item>
            <strong>Nonce déjà utilisé ou deadline dépassée.</strong> Les hashs peuvent être
            corrects et l&apos;appel revert quand même.
          </Item>
        </List>
        <P>
          Une fois que le digest correspond, un problème de signature se trouve dans la signature
          elle-même. Vous pouvez{" "}
          <ToolLink id="ecdsa-signature" locale="fr">séparer une signature en r, s, v</ToolLink>{" "}
          pour vérifier ses parties, ou calculer un hash de type seul avec l&apos;outil{" "}
          <ToolLink id="keccak-hash" locale="fr">Hash Keccak-256</ToolLink>.
        </P>
      </Section>

      <Section title="Le calculer dans du code">
        <P>viem prend les mêmes quatre parties que l&apos;outil :</P>
        <Pre label="TypeScript (viem)">{`
import { hashTypedData } from "viem";

const digest = hashTypedData({ domain, types, primaryType: "Permit", message });
`}</Pre>
        <P>
          Dans ethers v6, <C>TypedDataEncoder.hash(domain, types, value)</C> renvoie le digest.
          Passez les types sans <C>EIP712Domain</C> : ethers construit le type de domaine à partir
          de l&apos;objet domain et détermine lui-même le type primaire.
        </P>
        <Pre label="TypeScript (ethers v6)">{`
import { TypedDataEncoder } from "ethers";

const digest = TypedDataEncoder.hash(domain, { Permit: types.Permit }, message);
`}</Pre>
        <P>
          On-chain, le contrat <C>EIP712</C> d&apos;OpenZeppelin construit le domaine à partir de{" "}
          <C>name</C>, <C>version</C>, du chain id courant et de <C>address(this)</C>, et{" "}
          <C>_hashTypedDataV4(structHash)</C> renvoie le digest :
        </P>
        <Pre label="Solidity (OpenZeppelin)">{`
bytes32 digest = _hashTypedDataV4(keccak256(abi.encode(
    keccak256("Mail(address to,string contents)"),
    mailTo,
    keccak256(bytes(mailContents))
)));
address signer = ECDSA.recover(digest, signature);
`}</Pre>
        <P>
          D&apos;autres outils pour la signature et le travail sur les contrats se trouvent dans
          les <PageLink href="/?category=web3" locale="fr">outils pour développeurs Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment calculer un digest EIP-712 pour signTypedData ?",
      answer:
        "Collez le domaine, les types, le message et le type primaire de la charge utile signTypedData dans le calculateur ci-dessus et appuyez sur Calculer le hash. Le digest est le keccak256 de 0x1901, du séparateur de domaine et du hash de struct du message ; dans du code, hashTypedData de viem ou TypedDataEncoder.hash d'ethers renvoient la même valeur.",
    },
    {
      question: "Qu'est-ce que le séparateur de domaine EIP-712 ?",
      answer:
        "C'est le hashStruct du struct EIP712Domain : le nom de l'application, la version, le chain id, le contrat de vérification et un sel facultatif. Il lie une signature à un contrat sur une chaîne, de sorte qu'elle ne peut pas être rejouée ailleurs. Les contrats l'exposent généralement sous le nom DOMAIN_SEPARATOR().",
    },
    {
      question: "Pourquoi ma signature EIP-712 ne se vérifie-t-elle pas on-chain ?",
      answer:
        "Le plus souvent, le domaine diffère de celui du contrat : un mauvais chainId, l'adresse de l'implémentation au lieu de celle du proxy, une chaîne de nom ou de version différente, ou un champ de domaine en trop ou manquant. Si le séparateur de domaine correspond, comparez la chaîne de type et le hash de struct, puis vérifiez le nonce et la deadline.",
    },
    {
      question: "Que signifie le préfixe 0x1901 ?",
      answer:
        "0x19 est le préfixe ERC-191 qui empêche les données signées d'être une transaction Ethereum valide, et 0x01 est l'octet de version des données structurées, qui indique que les 32 octets suivants sont le séparateur de domaine. Le hash de struct du message vient ensuite.",
    },
    {
      question: "Quels champs d'EIP712Domain sont obligatoires ?",
      answer:
        "Aucun individuellement : la spécification laisse chaque protocole n'inclure que les champs qui ont du sens pour lui, parmi name, version, chainId, verifyingContract et salt. Ce qui compte, c'est que le signataire et le contrat utilisent exactement le même ensemble, dans le même ordre.",
    },
    {
      question: "Comment les structs imbriqués et les tableaux sont-ils hachés dans EIP-712 ?",
      answer:
        "Un champ de struct imbriqué est encodé comme le hashStruct de ce struct, et sa définition est ajoutée à la chaîne de type du parent, triée par nom. Un tableau est encodé comme le keccak256 de la concaténation des encodages de ses éléments, et les valeurs string et bytes comme le keccak256 de leur contenu.",
    },
  ],
};
