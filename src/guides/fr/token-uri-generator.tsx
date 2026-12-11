import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every generated value below is asserted in
// src/tools/__tests__/token-uri-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Générateur d'URI de token NFT",
  features: [
    "CIDv1 IPFS calculé à partir du SHA-256 de vos métadonnées, avec des URLs de gateway",
    "Valeur provisoire ar:// au format Arweave et data URI Base64 (data:application/json;base64)",
    "Les boutons Type de stockage basculent entre les sorties IPFS, Arweave et data URI",
    "Encodage UTF-8, pour que les lettres accentuées et les emoji soient préservés",
    "Vérifie que le JSON est valide et contient name, description et image",
    "Boutons de copie sur chaque sortie",
  ],
  body: (
    <>
      <Section title="Ce que produit le générateur">
        <P>
          Collez vos métadonnées dans <strong>JSON de métadonnées NFT</strong> et cliquez sur{" "}
          <strong>Générer les URIs</strong>. Le JSON doit être valide et contenir <C>name</C>,{" "}
          <C>description</C> et <C>image</C>, sinon vous obtenez « Format JSON invalide » ou
          « Les métadonnées doivent inclure au moins : name, description et image ». L&apos;outil
          formate le JSON avec une indentation de 2 espaces, l&apos;affiche dans{" "}
          <strong>Aperçu des métadonnées</strong> et calcule chaque sortie à partir de ces octets
          exacts (UTF-8, sans saut de ligne final). Les boutons <strong>Type de stockage</strong>{" "}
          choisissent la sortie affichée :
        </P>
        <List>
          <Item>
            <strong>IPFS</strong> : l&apos;URI <C>ipfs://</C>, le CID et les URLs de gateway
            sur ipfs.io, dweb.link, Pinata et 4EVERLAND.
          </Item>
          <Item>
            <strong>Arweave</strong> : une URI <C>ar://</C> et son URL{" "}
            <C>https://arweave.net/</C>.
          </Item>
          <Item>
            <strong>Data URI</strong> : les métadonnées elles-mêmes sous forme de{" "}
            <strong>Data URI Base64</strong>.
          </Item>
        </List>
        <P>
          Changer de type après la génération ne nécessite pas de nouveau calcul. Tout est calculé
          dans votre navigateur, et l&apos;outil l&apos;indique : « Calculé localement dans
          votre navigateur : rien n&apos;est envoyé ni épinglé. » Pour ces métadonnées :
        </P>
        <Pre label="Entrée">{`
{"name":"Example #1","description":"A sample token.","image":"ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.png"}
`}</Pre>
        <Pre label="Sortie">{`
ipfs:// URI       ipfs://bafkreiacz6j2f3zr7m4y2q2pfqxzov5jhpbvveeop2ipb7i3zengg5z4o4
Base64 Data URI   data:application/json;base64,ewogICJuYW1lIjogIkV4YW1wbGUgIzEiLAo...
`}</Pre>
      </Section>

      <Section title="Comment les identifiants sont calculés">
        <P>
          Le CID est un CIDv1 avec le codec <C>raw</C> et un multihash SHA-256, écrit en base32 (il
          commence par <C>bafkrei</C>). C&apos;est ce que renvoie{" "}
          <C>ipfs add --cid-version=1</C> pour un fichier de 256 Kio au plus, ce qui couvre presque
          tous les fichiers de métadonnées : l&apos;outil donne{" "}
          <C>bafkreihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku</C> pour un fichier vide,
          la même valeur qu&apos;IPFS. Un service de pinning peut tout de même renvoyer un CID
          différent pour le même fichier lorsqu&apos;il utilise CIDv0 (<C>Qm...</C>), enveloppe le
          fichier dans un nœud UnixFS ou le découpe autrement ; mettez donc dans le contrat le
          CID renvoyé par votre service. Une URL de gateway ne fonctionne qu&apos;une fois le
          fichier épinglé quelque part.
        </P>
        <P>
          La valeur Arweave n&apos;est qu&apos;une valeur provisoire au bon format : 43
          caractères base64url du SHA-256 des métadonnées. Un véritable ID de transaction Arweave
          est le hash de la transaction d&apos;upload signée, il n&apos;existe donc qu&apos;après
          l&apos;upload ; remplacez la valeur provisoire par celui-ci. Comme les deux valeurs
          proviennent d&apos;un vrai hash, toute modification du JSON, même un simple réordonnancement
          de caractères, donne des identifiants différents.
        </P>
      </Section>

      <Section title="Formats d'URI de token">
        <P>
          Une URI de token est la chaîne que renvoie <C>tokenURI(tokenId)</C> dans{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-721">ERC-721</Ext> (ou <C>uri(id)</C> dans{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1155">ERC-1155</Ext>). Elle pointe vers le
          JSON de métadonnées, que les wallets et les marketplaces récupèrent à cet endroit.
        </P>
        <Table
          caption="Schémas d'URI de token"
          head={["Schéma", "Forme", "Origine de l'identifiant"]}
          rows={[
            [
              "IPFS",
              <C key="f">ipfs://&lt;CID&gt;/&lt;path&gt;</C>,
              <>Le hash du contenu : un CIDv0 commence par <C>Qm</C> (46 caractères base58), un CIDv1 par <C>bafy</C> pour un fichier ou répertoire UnixFS et par <C>bafkrei</C> pour un bloc brut</>,
            ],
            ["Gateway IPFS", <C key="f">https://ipfs.io/ipfs/&lt;CID&gt;</C>, "N'importe quelle gateway HTTP servant le même CID"],
            ["Arweave", <C key="f">ar://&lt;transaction ID&gt;</C>, "L'ID de 43 caractères de la transaction d'upload ; servi sur https://arweave.net/<ID>"],
            ["Data URI", <C key="f">data:application/json;base64,&lt;base64&gt;</C>, "Les métadonnées elles-mêmes, encodées dans l'URI"],
          ]}
        />
        <P>
          Un CID est calculé à partir des octets du fichier, donc modifier un seul octet du JSON le
          change ; voir{" "}
          <Ext href="https://docs.ipfs.tech/concepts/content-addressing/">l&apos;adressage par contenu dans la documentation IPFS</Ext>.
          Le contenu n&apos;est accessible qu&apos;une fois ajouté avec <C>ipfs add</C>, un nœud
          IPFS local ou un service de pinning. Un ID Arweave provient de l&apos;upload sur{" "}
          <Ext href="https://docs.arweave.org/developers">Arweave</Ext>. Les data URIs suivent la{" "}
          <Ext href="https://datatracker.ietf.org/doc/html/rfc2397">RFC 2397</Ext>.
        </P>
      </Section>

      <Section title="Utiliser la data URI on-chain">
        <P>
          La data URI est le base64 du JSON tel que l&apos;aperçu l&apos;affiche, indenté avec 2
          espaces. Un contrat peut la renvoyer directement, ce qui garde les métadonnées on-chain au
          prix du gas de stockage. La plupart des collections on-chain construisent plutôt la
          chaîne dans <C>tokenURI</C> au lieu de la stocker :
        </P>
        <Pre label="Solidity (OpenZeppelin)">{`
import {Base64} from "@openzeppelin/contracts/utils/Base64.sol";
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";

function tokenURI(uint256 tokenId) public view override returns (string memory) {
    _requireOwned(tokenId);
    bytes memory json = abi.encodePacked(
        '{"name":"Example #', Strings.toString(tokenId),
        '","description":"A sample token.","image":"ipfs://<CID>/', Strings.toString(tokenId), '.png"}'
    );
    return string.concat("data:application/json;base64,", Base64.encode(json));
}
`}</Pre>
        <P>
          L&apos;indentation ajoute des octets que vous payez on-chain ; minifiez le JSON avec
          le <ToolLink id="json-formatter" locale="fr">formateur JSON</ToolLink> si vous le stockez.
          Pour les fichiers hébergés sur IPFS, le schéma habituel est une URI de base comme{" "}
          <C>ipfs://&lt;CID&gt;/</C> suivie de l&apos;ID du token, ce que fait le <C>ERC721</C>{" "}
          d&apos;OpenZeppelin lorsque vous surchargez <C>_baseURI()</C>.
        </P>
      </Section>

      <Section title="Cas particuliers">
        <List>
          <Item>
            <strong>Texte non ASCII.</strong> La data URI encode le JSON en UTF-8 avant le base64,
            donc un nom comme <C>Café 🚀</C> se décode à l&apos;identique. Le CID et la valeur
            provisoire Arweave sont calculés à partir des mêmes octets UTF-8.
          </Item>
          <Item>
            <strong>Limites de débit des gateways.</strong> Les gateways publiques comme ipfs.io et
            dweb.link limitent les usages intensifs et répondent HTTP 429. Les fournisseurs de
            pinning proposent leurs propres gateways dédiées.
          </Item>
          <Item>
            <strong>Gateways dans les contrats.</strong> Stockez des URIs <C>ipfs://</C>, pas des
            URLs de gateway. Une gateway peut disparaître, alors que n&apos;importe quel client peut
            résoudre une URI <C>ipfs://</C> via la gateway en laquelle il a confiance.
          </Item>
          <Item>
            <strong>Pinning.</strong> Un contenu IPFS ne reste disponible que tant qu&apos;un nœud
            le conserve. Épinglez vos métadonnées et vos images avec un service ou votre propre
            nœud.
          </Item>
        </List>
      </Section>

      <Section title="Confidentialité">
        <P>
          Tout s&apos;exécute dans votre navigateur : l&apos;outil encode le JSON localement,
          n&apos;effectue aucune requête réseau et n&apos;envoie rien vers IPFS ni Arweave. Avant
          d&apos;uploader les vrais fichiers, vérifiez le JSON avec le{" "}
          <ToolLink id="nft-metadata-validator" locale="fr">validateur de métadonnées NFT</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Le CID de cet outil est-il un vrai hash IPFS ?",
      answer:
        "C'est un vrai CIDv1 (codec raw, SHA-256) des métadonnées telles que l'aperçu les affiche, calculé dans votre navigateur, et il correspond à ce que renvoie ipfs add --cid-version=1 pour un fichier de 256 Kio au plus. Rien n'est envoyé ni épinglé, et un service de pinning utilisant CIDv0 ou d'autres réglages renvoie un CID différent pour le même fichier, utilisez donc le CID fourni par votre service. La valeur Arweave n'est qu'une valeur provisoire correctement formatée jusqu'à l'upload.",
    },
    {
      question: "Quel est le format d'une URI de token NFT ?",
      answer:
        "Généralement ipfs://<CID>/<file>, une URL https://, ar://<transaction ID> pour Arweave, ou data:application/json;base64,<base64 JSON> pour des métadonnées stockées on-chain. La fonction tokenURI(tokenId) du contrat renvoie cette chaîne et les clients en récupèrent le JSON.",
    },
    {
      question: "Comment stocker des métadonnées NFT entièrement on-chain ?",
      answer:
        "Renvoyez une data URI depuis tokenURI : encodez le JSON de métadonnées en base64 et préfixez-le par data:application/json;base64,. Les contrats construisent généralement le JSON dans tokenURI et l'encodent avec une bibliothèque Base64 comme celle d'OpenZeppelin, plutôt que de stocker une chaîne fixe.",
    },
    {
      question: "La data URI prend-elle en charge les lettres accentuées et les emoji ?",
      answer:
        "Oui. L'outil encode le JSON en octets UTF-8 avant le base64, donc tout texte Unicode se décode à l'identique. Le texte JSON est en UTF-8 par définition (RFC 8259), ce qu'attendent les clients qui décodent l'URI.",
    },
  ],
};
