import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The pixel-to-color conversion and the dominant color ranking described below are
// asserted in src/tools/__tests__/image-color-picker-guide.test.tsx, with a stubbed
// canvas because jsdom cannot decode images.

export const guide: ToolGuide = {
  heading: "Pipette de couleur d'image : obtenir le HEX et le RGB d'une image",
  features: [
    "Cliquez sur n'importe quel point d'une image pour lire sa couleur",
    "Couleur sélectionnée en HEX, RGB et HSL",
    "Extraction de jusqu'à 5 couleurs dominantes, avec regroupement des teintes proches et transparence ignorée",
    "Copiez chaque valeur en un clic",
    "Images jusqu'à 5 Mo, lues dans votre navigateur et jamais envoyées",
  ],
  body: (
    <>
      <Section title="Choisir une couleur dans une image">
        <List ordered>
          <Item>
            Sous <strong>Sélectionner une image</strong>, choisissez une capture d&apos;écran, un logo,
            une photo ou une maquette sur votre appareil. Tout type d&apos;image que votre navigateur
            sait afficher fonctionne, jusqu&apos;à 5 Mo.
          </Item>
          <Item>
            L&apos;image apparaît sous <strong>Cliquez sur l&apos;image pour choisir une couleur</strong>,
            avec un curseur en forme de croix. Cliquez à l&apos;endroit voulu.
          </Item>
          <Item>
            <strong>Couleur sélectionnée</strong> affiche un échantillon et la couleur en{" "}
            <strong>HEX</strong>, <strong>RGB</strong> et <strong>HSL</strong>, chacune avec un bouton
            de copie. Cliquez de nouveau n&apos;importe où pour la remplacer.
          </Item>
        </List>
        <P>
          Un pixel avec un rouge de 98, un vert de 126 et un bleu de 234 donne :
        </P>
        <Pre label="Couleur sélectionnée">{`
HEX  #627EEA
RGB  rgb(98, 126, 234)
HSL  hsl(228, 76%, 65%)
`}</Pre>
        <P>
          Un fichier qui n&apos;est pas une image affiche{" "}
          <strong>Veuillez sélectionner un fichier image valide</strong>, et un fichier qui dépasse la
          limite affiche <strong>La taille de l&apos;image doit être inférieure à 5 Mo</strong>.{" "}
          <strong>Réinitialiser</strong> retire l&apos;image et tous les résultats.
        </P>
      </Section>

      <Section title="Comment la pipette lit un pixel">
        <P>
          L&apos;image est dessinée en pleine résolution sur un canvas caché, et l&apos;outil lit un
          pixel avec l&apos;API{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/getImageData">
            getImageData
          </Ext>{" "}
          du canvas. La position de votre clic est convertie de la taille affichée à la taille réelle
          de l&apos;image, si bien qu&apos;une grande image affichée en plus petit à l&apos;écran donne
          quand même le pixel situé sous votre curseur.
        </P>
        <P>
          Elle lit exactement un pixel, sans moyenne. C&apos;est précis pour les couleurs unies des
          logos, des captures d&apos;interface et des icônes, mais dans les photos et les fichiers JPEG,
          des pixels voisins diffèrent souvent de quelques niveaux à cause du bruit et de la
          compression. Cliquez sur quelques points de la zone et comparez, ou utilisez les couleurs
          dominantes ci-dessous pour une vue plus large.
        </P>
      </Section>

      <Section title="Extraire les couleurs dominantes">
        <P>
          Cliquez sur <strong>Extraire les couleurs dominantes</strong> pour lister jusqu&apos;à cinq
          des couleurs les plus fréquentes de toute l&apos;image sous{" "}
          <strong>Couleurs dominantes</strong>, de la plus fréquente à la moins fréquente. Chaque entrée
          affiche un échantillon, ses valeurs HEX et RGB et un bouton de copie qui copie le code HEX.
        </P>
        <P>Savoir comment la liste est construite aide à la lire :</P>
        <Table
          caption="Comment les couleurs dominantes sont calculées"
          head={["Étape", "Ce que cela implique pour le résultat"]}
          rows={[
            [
              "Chaque pixel est lu dans les images jusqu'à 250 000 pixels",
              "Les images plus grandes sont lues selon une grille régulière, par exemple un pixel sur 2 dans les deux directions à 1000×1000, pour que le résultat reste rapide",
            ],
            [
              "Les pixels majoritairement transparents sont ignorés",
              <span key="t">
                Les pixels dont l&apos;alpha est inférieur à 128 (sur 255) ne sont pas comptés, donc
                le fond transparent d&apos;un logo n&apos;apparaît pas en noir. Une image sans pixel
                visible affiche{" "}
                <strong>
                  L’image n’a aucun pixel visible : elle est entièrement ou presque entièrement transparente.
                </strong>
              </span>,
            ],
            [
              "Les teintes proches sont regroupées",
              <span key="e">
                Les couleurs à une distance d&apos;au plus 24 en RGB comptent comme une seule couleur,
                affichée comme leur moyenne. Le bruit, l&apos;anticrénelage et les artefacts JPEG ne
                scindent donc pas une couleur en quasi-doublons
              </span>,
            ],
          ]}
        />
        <P>
          Par exemple, un logo de 10×10 avec 50 pixels transparents, 30 pixels <C>#627EEA</C>, 10 de
          la teinte d&apos;anticrénelage <C>#637EEA</C>, 6 de <C>#FF5733</C> et 4 blancs liste{" "}
          <C>#627EEA</C>, <C>#FF5733</C> et <C>#FFFFFF</C>, dans cet ordre. Les deux bleus fusionnent
          en une seule entrée, et la zone transparente est laissée de côté.
        </P>
        <P>
          Comme les couleurs regroupées sont des moyennes, une entrée peut différer d&apos;un ou deux
          niveaux de n&apos;importe quel pixel pris isolément. Pour des couleurs de marque exactes,
          utilisez la liste des dominantes pour repérer les principales candidates, puis cliquez sur
          la zone pour lire la valeur exacte. Si le navigateur ne peut pas lire les pixels de
          l&apos;image, l&apos;outil affiche{" "}
          <strong>
            Votre navigateur n’a pas pu lire les pixels de l’image. Réessayez ou utilisez un autre navigateur.
          </strong>
        </P>
      </Section>

      <Section title="HEX, RGB et HSL">
        <P>
          Les trois sorties décrivent la même couleur sRGB. HEX écrit le rouge, le vert et le bleu
          avec deux chiffres hexadécimaux chacun, RGB les écrit de 0 à 255, et HSL donne l&apos;angle
          de teinte, la saturation et la luminosité, arrondis à des nombres entiers. Les trois peuvent
          aller directement dans du CSS ; elles sont définies dans{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/">CSS Color Module Level 4</Ext>. L&apos;alpha
          d&apos;un pixel sélectionné n&apos;est pas indiqué.
        </P>
      </Section>

      <Section title="Privé par défaut">
        <P>
          L&apos;image est chargée avec le FileReader du navigateur et analysée sur un canvas dans la
          page. Rien n&apos;est envoyé et rien n&apos;est stocké : les maquettes non publiées et les
          captures d&apos;écran contenant des données privées restent sur votre appareil.
        </P>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            Convertissez le HEX sélectionné en HSV, ou vérifiez un autre format, avec le{" "}
            <ToolLink id="color-converter" locale="fr">
              convertisseur de couleurs
            </ToolLink>
            .
          </Item>
          <Item>
            Construisez une palette complète à partir d&apos;une couleur de base sélectionnée avec le{" "}
            <ToolLink id="color-palette-generator" locale="fr">
              générateur de palettes de couleurs
            </ToolLink>
            , ou un arrière-plan CSS avec le{" "}
            <ToolLink id="gradient-generator" locale="fr">
              générateur de dégradés
            </ToolLink>
            .
          </Item>
          <Item>
            Intégrez l&apos;image elle-même dans du HTML ou du CSS avec{" "}
            <ToolLink id="image-base64" locale="fr">
              image vers Base64
            </ToolLink>
            .
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment obtenir le code HEX d'une couleur dans une image ?",
      answer:
        "Choisissez l'image sous Sélectionner une image et cliquez à l'endroit voulu. Le panneau Couleur sélectionnée affiche ses valeurs HEX, RGB et HSL, chacune avec un bouton de copie.",
    },
    {
      question: "Mon image est-elle envoyée ?",
      answer:
        "Non. L'image est lue avec le FileReader du navigateur et analysée sur un canvas dans la page. L'outil n'envoie aucune requête réseau et ne stocke rien.",
    },
    {
      question: "Pourquoi est-ce que j'obtiens des couleurs légèrement différentes en cliquant sur des points voisins ?",
      answer:
        "La pipette lit exactement un pixel, sans moyenne. Les photos et les fichiers JPEG contiennent du bruit et des artefacts de compression, donc des pixels voisins peuvent différer de quelques niveaux. Les graphismes en aplats comme les logos et les captures d'interface donnent des valeurs constantes.",
    },
    {
      question: "Un fond transparent compte-t-il comme couleur dominante ?",
      answer:
        "Non. Les pixels dont l'alpha est inférieur à 128 sur 255 sont ignorés, donc la zone transparente autour d'un logo n'est pas listée comme noire ou blanche. Seules les couleurs visibles sont comptées.",
    },
  ],
};
