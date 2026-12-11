import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Canvas sizes, font scaling, file names, the link tag and the two-character
// limit are asserted in src/tools/__tests__/favicon-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Générateur de favicon : favicons texte et emoji en PNG",
  features: [
    "Favicons à partir d'une ou deux lettres ou d'un emoji",
    "Préréglages de lettres, d'emojis et de couleurs",
    "Couleurs d'arrière-plan et de texte, famille de police, taille de police et rayon des coins personnalisables",
    "Aperçu en 64, 32 et 16 pixels et dans un onglet de navigateur",
    "Téléchargements PNG en 16, 32, 48, 64, 128, 180, 192 et 512 pixels",
    "URL de données Base64 de l'icône de 128 px et balise link prête à coller",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Créer un favicon à partir de texte ou d'un emoji">
        <P>
          Saisissez un ou deux caractères dans <strong>Texte ou emoji</strong>, ou choisissez
          l&apos;un des <strong>Préréglages de lettres</strong> (B, A, X, N, S, D) ou des{" "}
          <strong>Préréglages d&apos;emojis</strong>. Une pastille sous{" "}
          <strong>Préréglages de couleurs</strong> définit à la fois la couleur d&apos;arrière-plan
          et celle du texte ; <strong>Couleur d&apos;arrière-plan</strong> et{" "}
          <strong>Couleur du texte</strong> les définissent une par une avec un sélecteur ou un
          code HEX. Choisissez ensuite une <strong>Famille de police</strong>, une{" "}
          <strong>Taille de police</strong> et un <strong>Rayon de bordure</strong> pour les
          coins.
        </P>
        <P>
          L&apos;<strong>Aperçu</strong> montre l&apos;icône en 64, 32 et 16 pixels à côté
          d&apos;une imitation d&apos;onglet de navigateur, ce qui permet de voir si deux lettres
          restent lisibles à 16 px. Sous <strong>Télécharger</strong>, chaque bouton de taille
          enregistre un PNG nommé d&apos;après sa taille, comme <C>favicon-32x32.png</C>.
        </P>
      </Section>

      <Section title="Comment l'icône est dessinée">
        <P>
          L&apos;outil dessine l&apos;icône avec l&apos;API{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/canvas.html">canvas</Ext> du
          navigateur : un carré arrondi de la couleur d&apos;arrière-plan, puis le texte centré
          par-dessus. L&apos;aperçu et l&apos;<strong>URL de données Base64</strong> proviennent
          d&apos;un canvas de 128 x 128 pixels. Chaque bouton de téléchargement redessine
          l&apos;icône à sa propre taille au lieu de redimensionner l&apos;aperçu, donc une icône
          de 512 px reste nette.
        </P>
        <Table
          caption="Réglages du favicon et leur mise à l'échelle"
          head={["Réglage", "Plage", "Effet"]}
          rows={[
            [
              "Taille de police",
              "24 à 96 px",
              "Mesurée sur le canvas de 128 px et mise à l'échelle avec l'icône : 64 px deviennent 16 px dans le téléchargement 32x32",
            ],
            [
              "Rayon de bordure",
              "0 à 100 %",
              "Une part de la moitié de la largeur de l'icône : 20 % donnent des coins de 12,8 px à 128 px et de 3,2 px à 32 px",
            ],
          ]}
        />
        <P>
          À 100 %, les coins se rejoignent au milieu de chaque côté et l&apos;icône est proche
          d&apos;un cercle, sans en être exactement un, car les coins sont dessinés comme des
          courbes et non comme des arcs de cercle. Les coins arrondis sont transparents dans le
          PNG.
        </P>
      </Section>

      <Section title="Quelles tailles télécharger">
        <Table
          caption="Tailles de favicon courantes et leur usage"
          head={["Taille", "Usage typique"]}
          rows={[
            ["16x16, 32x32, 48x48", "Onglets du navigateur, favoris et barre d'adresse, en densité de pixels normale et élevée"],
            ["180x180", "Apple touch icon pour les écrans d'accueil iOS"],
            ["192x192, 512x512", "Icônes listées dans un manifeste d'application web, pour Android et les applications web installées"],
            ["64x64, 128x128", "Usage plus grand dans la page, ou comme source pour d'autres outils"],
          ]}
        />
        <P>
          Les navigateurs choisissent une icône parmi les éléments <C>link</C> du head de votre
          page. Le{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/links.html#rel-icon">
            rel=&quot;icon&quot; du standard HTML
          </Ext>{" "}
          permet de lister plusieurs tailles, et le{" "}
          <Ext href="https://www.w3.org/TR/appmanifest/#icons-member">manifeste d&apos;application web</Ext>{" "}
          a sa propre liste d&apos;icônes. Avec les fichiers téléchargés à la racine de votre
          site, un head typique ressemble à ceci :
        </P>
        <Pre label="HTML">{`
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/favicon-180x180.png">
`}</Pre>
        <P>
          iOS arrondit lui-même les icônes de l&apos;écran d&apos;accueil, donc réglez Rayon de
          bordure sur 0 avant de télécharger le fichier 180x180. L&apos;outil produit uniquement
          du PNG ; il ne crée ni fichier <C>.ico</C>, ni icône SVG, ni fichier manifeste.
        </P>
      </Section>

      <Section title="Les champs balise link et URL de données">
        <P>
          Le champ <strong>Balise HTML link</strong> contient une balise complète avec toute
          l&apos;URL de données, sous la forme{" "}
          <C>{`<link rel="icon" href="data:image/png;base64,…" type="image/png">`}</C>. Copiez-la
          dans le head de votre page et l&apos;icône fonctionne sans aucun fichier. Le champ{" "}
          <strong>URL de données Base64</strong> contient la même URL de données seule.
        </P>
        <P>
          Une URL de données intègre le PNG de 128 px dans votre HTML, donc l&apos;icône ne
          nécessite aucune requête supplémentaire. La contrepartie est un fichier HTML plus long
          que les navigateurs ne peuvent pas mettre en cache séparément, ce qui convient aux
          prototypes et aux outils internes mais est généralement moins bien qu&apos;un fichier
          pour un site public. Pour transformer une image existante en URL de données, utilisez
          le <ToolLink id="image-base64" locale="fr">convertisseur image vers Base64</ToolLink>.
        </P>
      </Section>

      <Section title="Pièges courants">
        <List>
          <Item>
            <strong>Les emoji s&apos;affichent différemment sur d&apos;autres systèmes.</strong>{" "}
            L&apos;emoji est dessiné avec la police emoji de votre système d&apos;exploitation,
            donc le PNG téléchargé montre le design Apple, Windows ou Google de l&apos;emoji que
            vous voyez. Tous les visiteurs de votre site voient ensuite cette même image.
          </Item>
          <Item>
            <strong>Les polices doivent être installées.</strong> Le canvas ne peut utiliser que
            les polices présentes sur votre appareil. Si l&apos;une des polices proposées manque,
            le navigateur se rabat sur une autre police sans prévenir, donc vérifiez l&apos;aperçu
            avant de télécharger.
          </Item>
          <Item>
            <strong>Deux caractères au maximum.</strong> Le champ conserve deux caractères tels
            que vous les voyez. Un emoji composé de plusieurs points de code, comme un drapeau,
            une variante de couleur de peau ou un emoji famille, compte pour un seul : vous pouvez
            donc en combiner deux, ou une lettre et un emoji. Saisir ou coller davantage ne garde
            que les deux premiers.
          </Item>
          <Item>
            <strong>Contraste faible à 16 px.</strong> Les polices fines et les couleurs proches
            se confondent dans un onglet. Les lettres en gras et les couleurs très contrastées
            résistent le mieux aux petites tailles.
          </Item>
        </List>
      </Section>

      <Section title="Outils associés">
        <P>
          Choisissez les couleurs de votre marque avec le{" "}
          <ToolLink id="color-palette-generator" locale="fr">générateur de palette de couleurs</ToolLink>{" "}
          ou convertissez un code couleur avec le{" "}
          <ToolLink id="color-converter" locale="fr">convertisseur de couleurs</ToolLink>. Si
          votre logo est un SVG, inspectez-le d&apos;abord avec le{" "}
          <ToolLink id="svg-viewer" locale="fr">visualiseur SVG</ToolLink>.
        </P>
      </Section>

      <Section title="Privé par défaut">
        <P>
          L&apos;icône est dessinée sur un canvas dans votre navigateur et les téléchargements
          sont créés localement à partir de ce canvas. L&apos;outil n&apos;effectue aucune
          requête réseau et n&apos;envoie rien.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment créer un favicon à partir d'une lettre ou d'un emoji ?",
      answer:
        "Saisissez jusqu'à deux caractères dans Texte ou emoji, ou choisissez un préréglage de lettre ou d'emoji, puis choisissez les couleurs, la police, la taille de police et le rayon de bordure. Les drapeaux, les variantes de couleur de peau et les autres emoji composés comptent pour un seul caractère. Téléchargez les tailles dont vous avez besoin sous forme de fichiers PNG.",
    },
    {
      question: "De quelles tailles de favicon ai-je besoin ?",
      answer:
        "En général 16x16 et 32x32 pour les onglets du navigateur, 180x180 pour l'Apple touch icon, et 192x192 et 512x512 pour un manifeste d'application web. L'outil les télécharge toutes sous forme de fichiers PNG.",
    },
    {
      question: "Puis-je copier directement la balise HTML link ?",
      answer:
        "Oui. Le champ Balise HTML link contient l'URL de données complète de l'icône de 128 px, vous pouvez donc coller la balise telle quelle dans le head de votre page. Pour un site public, lier les fichiers PNG téléchargés est généralement préférable, car les navigateurs peuvent les mettre en cache.",
    },
    {
      question: "Le générateur de favicon crée-t-il un fichier .ico ?",
      answer:
        "Non. Il crée uniquement des fichiers PNG. Tous les navigateurs actuels acceptent les favicons PNG via une balise link rel=\"icon\".",
    },
    {
      question: "Mon favicon est-il envoyé quelque part ?",
      answer:
        "Non. L'icône est dessinée sur un canvas dans votre navigateur et les fichiers PNG sont créés sur votre appareil.",
    },
  ],
};
