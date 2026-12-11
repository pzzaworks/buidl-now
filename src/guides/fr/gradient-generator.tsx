import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The CSS output below is asserted in
// src/tools/__tests__/gradient-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Générateur de dégradés CSS : dégradés linéaires et radiaux",
  features: [
    "Dégradés linéaires avec un angle de 0 à 360 degrés",
    "Dégradés radiaux circulaires centrés",
    "2 à 5 arrêts de couleur avec un sélecteur de couleur, un champ de texte et un curseur de position",
    "Dégradé aléatoire à deux couleurs avec un angle aléatoire",
    "Aperçu en direct",
    "Copie sous forme de déclaration background, de valeur seule ou de déclaration background-image",
  ],
  body: (
    <>
      <Section title="Créer un dégradé CSS">
        <P>
          Choisissez <strong>Linéaire</strong> ou <strong>Radial</strong> sous{" "}
          <strong>Type de dégradé</strong>. Pour un dégradé linéaire, faites glisser le curseur{" "}
          <strong>Angle</strong> pour régler la direction. Sous <strong>Arrêts de couleur</strong>,
          chaque arrêt a un sélecteur de couleur, un champ de texte pour la couleur et un curseur
          pour sa position de 0 % à 100 %. L&apos;<strong>Aperçu du dégradé</strong> se met à jour dès
          que vous modifiez quelque chose.
        </P>
        <P>
          <strong>Ajouter un arrêt de couleur</strong> ajoute une couleur aléatoire à 50 %, jusqu&apos;à
          cinq arrêts, et <strong>Supprimer</strong> apparaît sur chaque arrêt tant qu&apos;il y en a
          plus de deux. <strong>Générer un dégradé aléatoire</strong> remplace tous les arrêts par deux
          couleurs aléatoires à 0 % et 100 % et choisit un angle aléatoire ; il ne change pas le type
          de dégradé.
        </P>
        <P>L&apos;outil démarre avec ce dégradé, présenté sous trois formes prêtes à copier :</P>
        <Pre label="Code CSS / Valeur de propriété CSS / Image d'arrière-plan">{`
background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
linear-gradient(90deg, #667eea 0%, #764ba2 100%)
background-image: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
`}</Pre>
      </Section>

      <Section title="Quelle sortie copier">
        <Table
          caption="Les trois champs de sortie"
          head={["Champ", "À utiliser quand"]}
          rows={[
            [
              "Code CSS",
              <>
                Vous voulez un corps de règle complet. <C>background</C> est un raccourci (shorthand),
                il réinitialise donc aussi <C>background-color</C>, <C>background-size</C> et les
                autres propriétés d&apos;arrière-plan définies plus tôt sur l&apos;élément.
              </>,
            ],
            [
              "Valeur de propriété CSS",
              "Vous avez besoin de la valeur seule : une propriété personnalisée, un objet de style en JavaScript, ou un mask ou un border-image.",
            ],
            [
              "Image d'arrière-plan",
              <>
                Vous voulez conserver un <C>background-color</C> de secours ou d&apos;autres réglages
                d&apos;arrière-plan sur le même élément.
              </>,
            ],
          ]}
        />
      </Section>

      <Section title="Angles, arrêts et forme radiale">
        <P>
          Les dégradés sont définis dans{" "}
          <Ext href="https://www.w3.org/TR/css-images-3/#gradients">CSS Images Module Level 3</Ext>
          . Pour <C>linear-gradient</C>, <C>0deg</C> pointe vers le haut et les angles tournent dans
          le sens des aiguilles d&apos;une montre : <C>90deg</C> va donc de gauche à droite,{" "}
          <C>180deg</C> de haut en bas et <C>270deg</C> de droite à gauche. <C>360deg</C> donne la
          même direction que <C>0deg</C>.
        </P>
        <P>
          Les arrêts sont écrits dans l&apos;ordre de leur position, quel que soit leur ordre dans la
          liste. Ajouter un arrêt puis déplacer le premier à 80 % donne :
        </P>
        <Pre label="Arrêts triés par position">{`
linear-gradient(90deg, #7fffff 50%, #667eea 80%, #764ba2 100%)
`}</Pre>
        <P>
          Entre deux arrêts, le navigateur fond les couleurs. Quand deux arrêts partagent la même
          position, la transition se fait à cet endroit sans fondu : c&apos;est ainsi qu&apos;on obtient
          des rayures et des bords nets.
        </P>
        <P>
          Le type Radial écrit toujours <C>radial-gradient(circle, ...)</C> : un cercle centré dans
          l&apos;élément qui s&apos;étend jusqu&apos;au coin le plus éloigné, la taille par défaut en CSS.
          Avec les arrêts par défaut, cela donne{" "}
          <C>radial-gradient(circle, #667eea 0%, #764ba2 100%)</C>. Pour une ellipse, une origine
          décentrée ou une autre taille, modifiez la valeur copiée, par exemple{" "}
          <C>radial-gradient(ellipse at top left, ...)</C>.
        </P>
      </Section>

      <Section title="Saisir des couleurs">
        <P>
          Le champ de texte de chaque arrêt accepte les quatre formes HEX de CSS : <C>#rgb</C>,{" "}
          <C>#rgba</C>, <C>#rrggbb</C> et <C>#rrggbbaa</C>. Le code est écrit dans le CSS tel que
          saisi, donc <C>#f00</C> donne <C>linear-gradient(90deg, #f00 0%, #764ba2 100%)</C>, et un{" "}
          <C>#</C> manquant est ajouté pour vous. Les formes avec alpha créent des arrêts
          transparents : <C>#667eea00</C> est la première couleur par défaut entièrement
          transparente, pratique pour fondre une image dans la page.
        </P>
        <P>
          Toute autre valeur, comme un code à cinq chiffres tel que <C>#66eea</C>, un nom de couleur
          comme <C>tomato</C> ou une valeur <C>rgb()</C>, affiche une erreur sous cet arrêt et laisse
          les trois champs de sortie vides jusqu&apos;à sa correction. Une seule couleur invalide
          suffirait à faire ignorer toute la déclaration par le navigateur, c&apos;est pourquoi
          l&apos;outil ne propose jamais ce CSS à la copie. Convertissez les autres formats en HEX avec
          le{" "}
          <ToolLink id="color-converter" locale="fr">
            convertisseur de couleurs
          </ToolLink>
          . Le sélecteur de couleur affiche la partie RGB du code et ignore son alpha.
        </P>
      </Section>

      <Section title="Erreurs courantes">
        <List>
          <Item>
            <strong>Dégradé sur <C>background-color</C>.</strong> Un dégradé est une image : il ne
            fonctionne donc que dans <C>background</C> ou <C>background-image</C> (et d&apos;autres
            propriétés d&apos;image), jamais dans <C>background-color</C>.
          </Item>
          <Item>
            <strong>Texte sur un dégradé.</strong> Le contraste varie le long du dégradé. Vérifiez que
            le texte reste lisible sur les deux couleurs d&apos;extrémité, pas seulement au milieu.
          </Item>
          <Item>
            <strong>S&apos;attendre à plus de contrôle.</strong> Il n&apos;y a pas d&apos;option
            répétée ni conique, ni d&apos;angle pour les dégradés radiaux. Ce sont des CSS valides, mais
            vous devez modifier la valeur copiée à la main.
          </Item>
        </List>
      </Section>

      <Section title="Outils associés">
        <P>
          Besoin de couleurs qui vont bien ensemble ? Commencez par le{" "}
          <ToolLink id="color-palette-generator" locale="fr">
            générateur de palettes de couleurs
          </ToolLink>
          , ou convertissez une couleur entre HEX, RGB et HSL avec le{" "}
          <ToolLink id="color-converter" locale="fr">
            convertisseur de couleurs
          </ToolLink>
          . Pour finir une carte ou un bouton, ajoutez de la profondeur avec le{" "}
          <ToolLink id="box-shadow-generator" locale="fr">
            générateur de box-shadow
          </ToolLink>{" "}
          et arrondissez ses coins avec le{" "}
          <ToolLink id="border-radius-generator" locale="fr">
            générateur de border-radius
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Privé par défaut">
        <P>
          Le dégradé est assemblé sous forme de chaîne et prévisualisé par votre navigateur. L&apos;outil
          n&apos;envoie aucune requête réseau et ne stocke rien ; recharger la page ramène le dégradé
          par défaut.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment créer un dégradé CSS ?",
      answer:
        "Choisissez Linéaire ou Radial, réglez l'angle pour un dégradé linéaire, puis choisissez les couleurs et les positions des arrêts de couleur. Copiez le résultat depuis Code CSS, Valeur de propriété CSS ou Image d'arrière-plan.",
    },
    {
      question: "Combien d'arrêts de couleur un dégradé peut-il avoir ici ?",
      answer:
        "Entre 2 et 5. Ajouter un arrêt de couleur ajoute une couleur aléatoire à 50 %, et chaque arrêt peut être supprimé tant qu'il y en a plus de deux.",
    },
    {
      question: "Dans quelle direction pointe l'angle d'un dégradé CSS ?",
      answer:
        "0deg pointe vers le haut et les angles tournent dans le sens des aiguilles d'une montre : 90deg va donc de gauche à droite et 180deg de haut en bas.",
    },
    {
      question: "Faut-il utiliser background ou background-image pour un dégradé ?",
      answer:
        "Les deux fonctionnent. background est un raccourci qui réinitialise aussi les autres propriétés d'arrière-plan, comme background-color. Utilisez background-image quand vous voulez conserver une couleur de secours ou d'autres réglages d'arrière-plan sur l'élément.",
    },
    {
      question: "Quels formats de couleur puis-je saisir dans un arrêt de couleur ?",
      answer:
        "Des codes HEX sous l'une des quatre formes CSS : #rgb, #rgba, #rrggbb ou #rrggbbaa. Les autres valeurs, comme les noms de couleur ou un code HEX à cinq chiffres, affichent une erreur et les champs de sortie restent vides jusqu'à la correction de la couleur, si bien que vous ne copiez jamais un dégradé que le navigateur ignorerait.",
    },
  ],
};
