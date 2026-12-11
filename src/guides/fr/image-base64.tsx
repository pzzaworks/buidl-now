import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The data URLs, sizes and the size note below are asserted in
// src/tools/__tests__/image-base64-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Image vers Base64 : convertir une image en URL de données",
  features: [
    "Convertit les fichiers PNG, JPG, GIF, SVG, WebP et autres images en URL de données Base64",
    "Aperçu de l'image",
    "Taille originale et taille encodée côte à côte",
    "Copiez l'URL de données en un clic",
    "Fichiers jusqu'à 5 Mo",
    "Le fichier est lu dans votre navigateur, jamais envoyé",
  ],
  body: (
    <>
      <Section title="Convertir une image en Base64">
        <P>
          Sous <strong>Sélectionner une image</strong>, choisissez un fichier sur votre appareil.
          L&apos;outil le lit immédiatement et affiche un <strong>Aperçu de l&apos;image</strong>, la{" "}
          <strong>Taille originale</strong> du fichier, la <strong>Taille encodée</strong> du
          résultat et l&apos;<strong>URL de données Base64</strong> complète avec un bouton de copie.{" "}
          <strong>Réinitialiser</strong> efface tout pour que vous puissiez choisir un autre fichier.
        </P>
        <P>
          Le sélecteur de fichier accepte tous les types d&apos;image que votre navigateur reconnaît,
          dont PNG, JPEG, GIF, SVG et WebP, jusqu&apos;à 5 Mo. Un fichier qui n&apos;est pas une image
          affiche <strong>Veuillez sélectionner un fichier image valide</strong>, et un fichier plus
          gros affiche <strong>La taille de l&apos;image doit être inférieure à 5 Mo</strong>.
        </P>
        <P>Un PNG de 70 octets et 1×1 pixel donne cette URL de données, longue de 118 caractères :</P>
        <Pre label="URL de données Base64">{`
data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==
`}</Pre>
      </Section>

      <Section title="Qu'est-ce qu'une URL de données">
        <P>
          Une URL de données (data URL) transporte un fichier dans l&apos;URL elle-même au lieu de
          pointer vers lui. Le format est défini dans{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc2397">RFC 2397</Ext> :
        </P>
        <Pre label="Structure d'une URL de données">{`
data:<media type>;base64,<data>
data:image/png;base64,iVBORw0KGgo...
`}</Pre>
        <P>
          Le type de média vient du fichier lu par le navigateur, par exemple <C>image/png</C>,{" "}
          <C>image/jpeg</C> ou <C>image/svg+xml</C>. Les données sont les octets du fichier en Base64
          standard selon <Ext href="https://www.rfc-editor.org/rfc/rfc4648">RFC 4648</Ext> : chaque
          groupe de 3 octets devient 4 caractères parmi <C>A-Z</C>, <C>a-z</C>, <C>0-9</C>, <C>+</C>{" "}
          et <C>/</C>, avec un remplissage <C>=</C> à la fin. La sortie provient de{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/FileReader/readAsDataURL">
            FileReader.readAsDataURL
          </Ext>{" "}
          du navigateur, donc les octets sont encodés exactement tels quels ; l&apos;image n&apos;est
          ni redimensionnée ni recompressée.
        </P>
      </Section>

      <Section title="De combien l'image encodée grossit">
        <P>
          Base64 rend les données environ un tiers plus lourdes, car 3 octets deviennent 4
          caractères. La <strong>Taille encodée</strong> compte les caractères de toute l&apos;URL de
          données, préfixe <C>data:image/png;base64,</C> compris. Les tailles utilisent 1024 octets
          par Ko.
        </P>
        <Table
          caption="Tailles originales et encodées"
          head={["Fichier", "Taille originale", "Taille encodée", "Hausse indiquée dans la remarque"]}
          rows={[
            ["PNG 1×1", "70 Octets", "118 Octets", "69 %"],
            ["Petite icône SVG", "110 Octets", "174 Octets", "58 %"],
            ["PNG de 30 000 octets", "29.3 KB", "39.08 KB", "33 %"],
          ]}
        />
        <P>
          Sous l&apos;URL de données, une remarque indique la hausse pour votre fichier, par exemple{" "}
          <strong>
            Remarque : l’URL de données est 33 % plus lourde que le fichier d’origine. Base64 ajoute environ 33 % à tout fichier ; pour les grandes images, préférez un lien direct vers le fichier.
          </strong>{" "}
          Pour les très petits fichiers, le chiffre est plus élevé, car le préfixe{" "}
          <C>data:image/png;base64,</C> et le remplissage représentent une grande part du résultat.
        </P>
      </Section>

      <Section title="Quand intégrer une image en ligne">
        <P>
          L&apos;intégration en ligne économise une requête HTTP et rend un fichier autonome. Collez
          l&apos;URL partout où une URL est attendue :
        </P>
        <Pre label="HTML">{`<img src="data:image/png;base64,iVBORw0KGgo..." alt="Logo" width="32" height="32">`}</Pre>
        <Pre label="CSS">{`.icon {
  background-image: url("data:image/png;base64,iVBORw0KGgo...");
}`}</Pre>
        <List>
          <Item>
            <strong>Bons usages :</strong> petites icônes et images de remplacement, images dans des
            e-mails HTML ou des rapports en un seul fichier, fixtures de test et métadonnées NFT
            on-chain, où le champ <C>image</C> contient souvent une URL{" "}
            <C>data:image/svg+xml;base64,</C>.
          </Item>
          <Item>
            <strong>Mauvais usages :</strong> grandes photos et images utilisées sur de nombreuses
            pages. Une image intégrée ne peut pas être mise en cache séparément, elle est
            retéléchargée avec chaque page ou feuille de style qui la contient, et elle alourdit le
            HTML ou le CSS à analyser.
          </Item>
          <Item>
            <strong>SVG :</strong> l&apos;outil encode le SVG en Base64 comme n&apos;importe quel autre
            fichier. Le SVG étant du texte, vous pouvez aussi, pour le CSS, l&apos;encoder en URL à la
            place, ce qui est souvent plus compact.
          </Item>
        </List>
      </Section>

      <Section title="Privé par défaut">
        <P>
          Le fichier est lu avec l&apos;API FileReader du navigateur et ne quitte jamais votre
          appareil : l&apos;outil n&apos;effectue aucun envoi ni aucune requête réseau et ne stocke
          rien. Il convient donc aux captures d&apos;écran et aux maquettes non publiées, tant que vous
          faites confiance à l&apos;appareil que vous utilisez.
        </P>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            Encodez ou décodez du texte Base64 avec{" "}
            <ToolLink id="base64-text" locale="fr">
              Base64 vers texte
            </ToolLink>
            .
          </Item>
          <Item>
            Prévisualisez et inspectez du balisage SVG avec le{" "}
            <ToolLink id="svg-viewer" locale="fr">
              visualiseur SVG
            </ToolLink>
            , ou créez des tailles d&apos;icône avec le{" "}
            <ToolLink id="favicon-generator" locale="fr">
              générateur de favicon
            </ToolLink>
            .
          </Item>
          <Item>
            Placez l&apos;URL de données dans le champ <C>image</C> de vos métadonnées NFT, transformez
            les métadonnées en token URI avec le{" "}
            <ToolLink id="token-uri-generator" locale="fr">
              générateur de token URI
            </ToolLink>
            , et vérifiez-les avec le{" "}
            <ToolLink id="nft-metadata-validator" locale="fr">
              validateur de métadonnées NFT
            </ToolLink>
            , qui accepte les URL d&apos;image <C>data:</C>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment convertir une image en Base64 ?",
      answer:
        "Choisissez le fichier sous Sélectionner une image. L'outil le lit dans votre navigateur et affiche l'URL de données Base64, prête à copier, avec un aperçu ainsi que la taille originale et la taille encodée.",
    },
    {
      question: "Mon image est-elle envoyée à un serveur ?",
      answer:
        "Non. L'image est lue avec l'API FileReader du navigateur et encodée sur votre appareil. L'outil n'envoie aucune requête réseau et ne stocke pas le fichier.",
    },
    {
      question: "Pourquoi la version Base64 est-elle plus lourde que l'image ?",
      answer:
        "Base64 transforme chaque groupe de 3 octets en 4 caractères de texte, donc les données grossissent d'environ un tiers, plus le préfixe data:image/...;base64,. Un fichier de 30 000 octets devient une URL de données de 40 022 caractères.",
    },
    {
      question: "Comment utiliser une image Base64 en HTML ou en CSS ?",
      answer:
        "Utilisez l'URL de données complète partout où une URL est attendue : comme src d'une balise img, ou dans url(\"...\") pour un background-image CSS. Réservez-la aux petites images, car les images intégrées ne peuvent pas être mises en cache séparément.",
    },
  ],
};
