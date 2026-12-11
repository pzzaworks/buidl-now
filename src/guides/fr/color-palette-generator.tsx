import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every color value below is asserted in
// src/tools/__tests__/color-palette-generator-guide.test.tsx, with Math.random
// fixed so the base color is #3B82F6.

export const guide: ToolGuide = {
  heading: "Générateur de palettes de couleurs : aléatoire, complémentaire, analogue et monochromatique",
  features: [
    "Palettes aléatoires de 2 à 10 couleurs",
    "Palettes complémentaires, analogues et monochromatiques à partir d'une couleur de base aléatoire",
    "Chaque couleur affichée en HEX, RGB et HSL",
    "Copiez un code HEX ou tous les codes, un par ligne",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Générer une palette de couleurs">
        <P>
          Choisissez un <strong>Type de palette</strong>, puis cliquez sur{" "}
          <strong>Générer la palette</strong>. Chaque couleur apparaît sous forme
          d&apos;échantillon avec son code HEX (en majuscules), une valeur <C>rgb()</C> et une
          valeur <C>hsl()</C>. Le bouton rond à côté d&apos;un code HEX copie cette couleur, et{" "}
          <strong>Copier tous les codes hex</strong> copie tous les codes HEX de la palette, un par
          ligne, prêts pour un fichier de design tokens ou une liste de propriétés personnalisées
          CSS. Les deux confirment la copie : le bouton rond affiche une coche et Copier tous les
          codes hex indique <strong>Copié !</strong> pendant deux secondes.
        </P>
        <P>
          Chaque clic part d&apos;une nouvelle couleur aléatoire, vous ne pouvez donc pas
          verrouiller une couleur qui vous plaît et régénérer les autres. Copiez les codes à
          conserver avant de générer à nouveau.
        </P>
        <Table
          caption="Types de palette et nombre de couleurs produites"
          head={["Type de palette", "Couleurs", "Construction"]}
          rows={[
            ["Aléatoire", "2 à 10", "Chaque couleur est une valeur RGB aléatoire indépendante"],
            ["Complémentaire", "2", "Une couleur de base aléatoire et la teinte opposée (à 180 degrés)"],
            ["Analogue", "3", "Une couleur de base aléatoire et les teintes situées à 30 degrés de part et d'autre"],
            ["Monochromatique", "5", "La couleur de base et quatre autres niveaux de luminosité de sa teinte"],
          ]}
        />
        <P>
          <strong>Nombre de couleurs (2-10)</strong> n&apos;apparaît qu&apos;en mode Aléatoire et
          accepte un nombre entier de 2 à 10. Toute autre valeur, comme 0, 1, 25, 2.5 ou un champ
          vide, affiche <strong>Saisissez un nombre entier de 2 à 10.</strong> sous le champ et
          désactive Générer la palette jusqu&apos;à correction, pour que vous n&apos;obteniez
          jamais un nombre de couleurs différent de celui demandé.
        </P>
      </Section>

      <Section title="Fonctionnement de chaque type de palette">
        <P>
          Les schémas sont des rotations sur le cercle chromatique HSL, où la teinte est un angle
          de 0 à 360 degrés, et la saturation et la luminosité des pourcentages. Le HSL est défini
          dans{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/#the-hsl-notation">CSS Color Module Level 4</Ext>
          . Avec la même couleur de base, <C>#3B82F6</C> (<C>hsl(217, 91%, 60%)</C>), l&apos;outil
          produit :
        </P>
        <Pre label="Complémentaire">{`
#3B82F6  rgb(59, 130, 246)  hsl(217, 91%, 60%)
#F6AF3C  rgb(246, 175, 60)  hsl(37, 91%, 60%)
`}</Pre>
        <Pre label="Analogue">{`
#3B82F6  rgb(59, 130, 246)  hsl(217, 91%, 60%)
#523CF6  rgb(82, 60, 246)   hsl(247, 91%, 60%)
#3CE0F6  rgb(60, 224, 246)  hsl(187, 91%, 60%)
`}</Pre>
        <Pre label="Monochromatique">{`
#052861  hsl(217, 91%, 20%)
#0846AA  hsl(217, 91%, 35%)
#0B64F4  hsl(217, 91%, 50%)
#3B82F6  hsl(217, 91%, 60%)
#9EC1FA  hsl(217, 91%, 80%)
`}</Pre>
        <P>
          Complémentaire conserve la saturation et la luminosité et fait tourner la teinte de 180
          degrés, de 217 à 37, donc un bleu clair reçoit un orange tout aussi clair. Analogue
          conserve la saturation et la luminosité et décale la teinte de +30 et -30 degrés.
        </P>
        <P>
          Monochromatique conserve la teinte et la saturation et part de paliers de luminosité
          fixes de 20, 35, 50, 65 et 80 pour cent. La couleur de base prend toujours la place du
          palier le plus proche de sa propre luminosité, elle apparaît donc dans sa propre palette
          et les nuances restent ordonnées du foncé au clair. Ici, la base à 60 % remplace le palier
          de 65 %.
        </P>
        <P>
          Les couleurs générées partent des valeurs HSL de la base après arrondi à des nombres
          entiers. La reconversion en RGB peut donc tomber à un cran d&apos;une rotation
          mathématiquement exacte, ce qui ne se voit pas mais explique de petites différences avec
          d&apos;autres outils. Pour vérifier un code HEX dans un autre format, utilisez le{" "}
          <ToolLink id="color-converter" locale="fr">
            convertisseur de couleurs
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Pièges fréquents">
        <List>
          <Item>
            <strong>Aléatoire veut dire aléatoire.</strong> Le mode Aléatoire tire chaque canal de{" "}
            <C>Math.random()</C> sans règle d&apos;harmonie, c&apos;est donc une source rapide
            d&apos;idées, pas un schéma abouti. Utilisez l&apos;un des autres modes lorsque les
            couleurs doivent être liées entre elles.
          </Item>
          <Item>
            <strong>Le contraste n&apos;est pas vérifié.</strong> Des couleurs voisines dans une
            palette analogue peuvent être trop proches pour du texte sur un fond. Vérifiez les
            paires texte et fond par rapport au{" "}
            <Ext href="https://www.w3.org/TR/WCAG22/#contrast-minimum">contraste minimum WCAG</Ext>{" "}
            (4,5:1 pour le texte normal) avant de les utiliser.
          </Item>
          <Item>
            <strong>Bases très sombres ou grises.</strong> Lorsque la base a une faible saturation,
            toutes les couleurs analogues et monochromatiques sont elles aussi proches du gris, car
            la saturation est copiée telle quelle.
          </Item>
          <Item>
            <strong>Le nombre ne s&apos;applique qu&apos;à Aléatoire.</strong> Les autres modes
            renvoient toujours 2, 3 ou 5 couleurs, quelle que soit la valeur du champ avant le
            changement de mode.
          </Item>
        </List>
      </Section>

      <Section title="Utiliser les couleurs">
        <P>
          Copier tous les codes hex donne des lignes simples comme <C>#3B82F6</C>, qui
          s&apos;insèrent directement dans une liste de propriétés personnalisées CSS ou un
          fichier de thème. Ensuite, créez un arrière-plan avec le{" "}
          <ToolLink id="gradient-generator" locale="fr">
            générateur de dégradés CSS
          </ToolLink>
          , un anneau de focus coloré avec le{" "}
          <ToolLink id="box-shadow-generator" locale="fr">
            générateur de box-shadow
          </ToolLink>
          , ou une icône de site aux couleurs de la palette avec le{" "}
          <ToolLink id="favicon-generator" locale="fr">
            générateur de favicon
          </ToolLink>
          . Pour partir de couleurs que vous avez déjà dans une capture d&apos;écran ou un logo,
          prélevez-les avec le{" "}
          <ToolLink id="image-color-picker" locale="fr">
            sélecteur de couleur d&apos;image
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Confidentiel par défaut">
        <P>
          Les palettes sont générées par JavaScript dans votre navigateur. L&apos;outil
          n&apos;envoie aucune requête réseau, ne conserve rien et n&apos;a pas de lien de
          partage, donc rien des couleurs que vous générez ne quitte votre appareil.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment générer une palette de couleurs ?",
      answer:
        "Choisissez Aléatoire, Complémentaire, Analogue ou Monochromatique sous Type de palette et cliquez sur Générer la palette. Chaque couleur s'affiche en HEX, RGB et HSL, et Copier tous les codes hex copie toute la palette, un code par ligne.",
    },
    {
      question: "Combien de couleurs une palette peut-elle contenir ?",
      answer:
        "Les palettes aléatoires ont de 2 à 10 couleurs, définies dans Nombre de couleurs. Complémentaire donne toujours 2 couleurs, Analogue 3 et Monochromatique 5.",
    },
    {
      question: "Quelle est la différence entre couleurs analogues et monochromatiques ?",
      answer:
        "Les couleurs analogues ont des teintes voisines, ici à 30 degrés de part et d'autre de la base, avec la même saturation et la même luminosité. Les couleurs monochromatiques partagent une teinte et une saturation et ne diffèrent que par la luminosité : la couleur de base plus quatre des paliers 20, 35, 50, 65 et 80 pour cent, la base remplaçant le palier le plus proche de sa propre luminosité.",
    },
    {
      question: "Comment la couleur complémentaire est-elle calculée ?",
      answer:
        "La teinte tourne de 180 degrés sur le cercle chromatique HSL tandis que la saturation et la luminosité restent identiques, donc #3B82F6, hsl(217, 91%, 60%), donne #F6AF3C, hsl(37, 91%, 60%). Chaque échantillon affiche ses propres valeurs HEX, RGB et HSL.",
    },
    {
      question: "Le générateur de palettes vérifie-t-il le contraste des couleurs ?",
      answer:
        "Non. Il ne mesure pas le contraste entre les couleurs, vérifiez donc les paires texte et fond par rapport au minimum WCAG de 4,5:1 pour le texte normal avant de les utiliser.",
    },
  ],
};
