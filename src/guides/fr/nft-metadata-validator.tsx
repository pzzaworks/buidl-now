import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every score, error and warning below is asserted in
// src/tools/__tests__/nft-metadata-validator-guide.test.tsx (English strings); the
// French messages are the fr catalog strings of toolUI.nft-metadata-validator.

const scoreRows = [
  ["name", "20", "Obligatoire. Doit être une chaîne ; au-delà de 50 caractères, un avertissement est émis"],
  ["description", "20", "Obligatoire. Doit être une chaîne ; au-delà de 1000 caractères, un avertissement est émis"],
  ["image", "20", "Obligatoire. Doit commencer par ipfs://, https://, http://, ar:// ou data: (http:// donne un avertissement mais conserve les points). Si image est absent, une chaîne SVG brute dans image_data compte à la place"],
  ["attributes", "15", "Doit être un tableau ; ne rapporte des points que si chaque élément a trait_type et value et que tout display_type est valide"],
  ["external_url", "10", "Doit commencer par http"],
  ["animation_url", "10", "Une extension de fichier autre que mp4, webm, mp3, wav, ogg, gltf, glb ou html donne un avertissement ; les URI sans extension, comme ipfs://<CID>, passent"],
  ["background_color", "5", "Doit comporter six chiffres hex sans #"],
].map(([field, points, check]) => [<C key="f">{field}</C>, points, check]);

export const guide: ToolGuide = {
  heading: "Validateur de métadonnées NFT",
  features: [
    "Valide du JSON collé ou récupère les métadonnées depuis une URI ipfs://, https:// ou http://",
    "Vérifie name, description, image ou image_data, attributes, external_url, animation_url et background_color",
    "Score de conformité de 0 à 100 %",
    "Listes séparées pour les erreurs et les avertissements",
    "Vérifie le display_type des attributs par rapport aux valeurs d'OpenSea",
    "Aperçu du nom, de la description, de l'URI de l'image et des traits",
  ],
  body: (
    <>
      <Section title="Valider des métadonnées NFT">
        <P>
          Choisissez <strong>Entrée JSON</strong> et collez les métadonnées, ou{" "}
          <strong>Entrée URI</strong> et saisissez l&apos;URL que renvoie le <C>tokenURI</C> de
          votre contrat. Cliquez sur <strong>Valider les métadonnées</strong>. Le résultat
          affiche un <strong>Score de conformité</strong>, une liste d&apos;
          <strong>Erreurs</strong> et d&apos;<strong>Avertissements</strong> avec leur nombre, et
          un <strong>Aperçu OpenSea</strong> avec le nom, la description, les 50 premiers
          caractères de l&apos;URI de l&apos;image (ou du SVG de <C>image_data</C>) et chaque
          trait. Quand il n&apos;y a aucune erreur, vous obtenez aussi « Les métadonnées sont
          valides et respectent les standards OpenSea/ERC-721/ERC-1155 ! ». Les avertissements ne
          rendent pas les métadonnées invalides.
        </P>
        <P>Ces métadonnées obtiennent 100 %, sans erreur ni avertissement :</P>
        <Pre label="JSON">{`
{
  "name": "Example #1",
  "description": "A sample token.",
  "image": "ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.png",
  "external_url": "https://example.com/token/1",
  "animation_url": "ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.mp4",
  "background_color": "0F172A",
  "attributes": [
    { "trait_type": "Background", "value": "Blue" },
    { "trait_type": "Level", "value": 5, "display_type": "number" }
  ]
}
`}</Pre>
      </Section>

      <Section title="Les standards de métadonnées">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-721">ERC-721</Ext> définit une extension
          de métadonnées facultative : <C>tokenURI(tokenId)</C> renvoie une URI vers un fichier
          JSON contenant <C>name</C>, <C>description</C> et <C>image</C>. Son schéma liste les
          trois champs sans marquer aucun d&apos;eux comme obligatoire ; le validateur les traite
          tous les trois comme obligatoires, car les wallets et les marketplaces les attendent.{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1155">ERC-1155</Ext> utilise les trois
          mêmes champs, ajoute <C>decimals</C>, <C>properties</C> et <C>localization</C>, et
          permet à l&apos;URI de contenir <C>{"{id}"}</C>, que les clients remplacent par
          l&apos;ID du token sous forme de 64 chiffres hex en minuscules.
        </P>
        <P>
          Le reste provient des{" "}
          <Ext href="https://docs.opensea.io/docs/metadata-standards">
            standards de métadonnées d&apos;OpenSea
          </Ext>
          , que suivent la plupart des marketplaces : <C>attributes</C> avec <C>trait_type</C>,{" "}
          <C>value</C> et un <C>display_type</C> facultatif (<C>number</C>,{" "}
          <C>boost_number</C>, <C>boost_percentage</C> ou <C>date</C>), <C>external_url</C>,{" "}
          <C>animation_url</C>, <C>background_color</C>, <C>youtube_url</C> et{" "}
          <C>image_data</C>, du balisage SVG brut pour les images générées on-chain, que les
          marketplaces n&apos;utilisent que si <C>image</C> est absent.
        </P>
      </Section>

      <Section title="Comment le score est calculé">
        <P>
          Chaque champ n&apos;ajoute ses points que s&apos;il est présent et passe sa
          vérification, jusqu&apos;à 100. Un champ qui échoue ajoute une erreur ou un
          avertissement au lieu des points :
        </P>
        <Table caption="Champs, points et vérifications" head={["Champ", "Points", "Vérification"]} rows={scoreRows} />
        <P>
          Une <C>image</C> avec un mauvais protocole, un <C>background_color</C> précédé d&apos;un
          # ou un attribut sans <C>trait_type</C> ne rapporte rien pour ce champ. Les
          avertissements consultatifs, comme un nom de plus de 50 caractères ou une image en{" "}
          <C>http://</C>, conservent les points. Le nom, la description et l&apos;image seuls
          obtiennent 60 % avec un avertissement : « Aucun champ &apos;attributes&apos; (recommandé
          pour les NFT basés sur des traits) ». Des métadonnées entièrement on-chain avec name,
          description, <C>image_data</C> et un tableau <C>attributes</C> vide obtiennent 75 %
          sans aucun signalement. Toute autre clé de premier niveau en dehors de{" "}
          <C>properties</C> et <C>youtube_url</C> ajoute un avertissement « Champ inconnu » qui
          nomme la clé.
        </P>
      </Section>

      <Section title="Erreurs courantes">
        <P>
          Ces métadonnées présentent six problèmes typiques et obtiennent 20 %, grâce au seul nom :
        </P>
        <Pre label="JSON">{`
{
  "name": "Example #1",
  "image": "QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG",
  "background_color": "#0F172A",
  "attributes": [
    { "value": "Gold" },
    { "trait_type": "Level", "value": 5, "display_type": "integer" }
  ],
  "edition": 1
}
`}</Pre>
        <Table
          caption="Ce que signale le validateur et comment le corriger"
          head={["Message", "Correction"]}
          rows={[
            [<C key="m">Champ requis manquant : &apos;description&apos;</C>, "Ajoutez une chaîne description"],
            [<C key="m">&apos;image&apos; doit utiliser une URI ipfs://, https://, ar:// ou data:</C>, <>Un CID seul n&apos;est pas une URI ; écrivez <C>ipfs://Qm...</C></>],
            [<C key="m">L&apos;attribut 0 n&apos;a pas de &apos;trait_type&apos;</C>, "Nommez le trait (les attributs sont comptés à partir de 0)"],
            [<C key="m">L&apos;attribut 1 a un &apos;display_type&apos; invalide : integer</C>, <>Utilisez <C>number</C> pour les traits numériques</>],
            [<C key="m">&apos;background_color&apos; doit être une couleur hex de 6 caractères (sans #)</C>, <>Écrivez <C>0F172A</C></>],
            [<C key="m">Champ inconnu : &apos;edition&apos; (peut ne pas s&apos;afficher sur toutes les plateformes)</C>, "Déplacez les données personnalisées dans attributes, ou ignorez si c'est voulu"],
          ]}
        />
        <P>Sachez quelles vérifications l&apos;outil ne fait pas :</P>
        <List>
          <Item>
            Les champs ERC-1155 comme <C>decimals</C> et <C>localization</C> sont signalés comme
            inconnus.
          </Item>
          <Item>
            L&apos;outil n&apos;ouvre pas les URL de l&apos;image ou de l&apos;animation : un lien
            mort passe donc la validation.
          </Item>
        </List>
      </Section>

      <Section title="Récupération depuis une URI et confidentialité">
        <P>
          En mode URI, une URI <C>ipfs://</C> est réécrite en <C>https://ipfs.io/ipfs/</C> suivi
          du reste du chemin ; toute autre valeur est récupérée telle que saisie. <C>ar://</C>{" "}
          n&apos;est pas réécrit : utilisez plutôt l&apos;URL <C>https://arweave.net/</C>. Une
          erreur serveur est signalée, par exemple, sous la forme <C>HTTP 404: Not Found</C>. La
          requête part de votre navigateur : le serveur doit donc autoriser les requêtes
          cross-origin, et ce serveur (ou ipfs.io) voit votre adresse IP et l&apos;URL. Pour une
          URI <C>data:application/json;base64,...</C>, décodez-la avec le{" "}
          <ToolLink id="base64-text" locale="fr">
            décodeur Base64
          </ToolLink>{" "}
          et collez le JSON.
        </P>
        <P>
          En mode JSON, rien ne quitte votre navigateur. Pour mettre d&apos;abord le JSON au
          propre, utilisez le{" "}
          <ToolLink id="json-formatter" locale="fr">
            formateur JSON
          </ToolLink>
          ; pour produire des URI et une data URI à partir de métadonnées terminées, consultez le{" "}
          <ToolLink id="token-uri-generator" locale="fr">
            générateur d&apos;URI de token
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Quels champs les métadonnées NFT doivent-elles contenir ?",
      answer:
        "ERC-721 et ERC-1155 décrivent name, description et image. Les marketplaces lisent aussi attributes (un tableau de trait_type et value), external_url, animation_url et background_color, issus du standard de métadonnées d'OpenSea. Le validateur exige name, description et image (ou image_data, du SVG brut, quand il n'y a pas d'image) et attribue des points au reste.",
    },
    {
      question: "Pourquoi mon score est-il inférieur à 100 % alors qu'il n'y a aucune erreur ?",
      answer:
        "Le score ajoute des points pour chaque champ présent qui passe sa vérification : 20 chacun pour name, description et image, 15 pour attributes, 10 chacun pour external_url et animation_url, et 5 pour background_color. Les champs facultatifs absents font baisser le score sans provoquer d'erreur, et un champ qui échoue à sa vérification ne rapporte aucun point.",
    },
    {
      question: "L'image doit-elle utiliser ipfs:// ou https:// ?",
      answer:
        "Les deux sont acceptés. ipfs:// lie l'image à son hash de contenu et fonctionne avec n'importe quelle passerelle IPFS, c'est pourquoi la plupart des collections l'utilisent. Une URL https:// dépend du maintien en ligne de ce serveur. Un CID seul sans ipfs:// est rejeté.",
    },
    {
      question: "Pourquoi background_color avec # donne-t-il un avertissement ?",
      answer:
        "Le standard d'OpenSea définit background_color comme six caractères hexadécimaux sans # initial, par exemple 0F172A.",
    },
    {
      question: "Peut-il valider des métadonnées directement depuis mon contrat ?",
      answer:
        "Pas directement : il n'appelle pas le contrat. Lisez tokenURI(tokenId) avec un explorateur de blocs ou cast call, puis collez l'URI en mode Entrée URI. Pour les URI data: renvoyées par des métadonnées on-chain, décodez la partie base64 et collez le JSON.",
    },
  ],
};
