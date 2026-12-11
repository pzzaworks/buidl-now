import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every border-radius and Tailwind value below is asserted in
// src/tools/__tests__/border-radius-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Générateur CSS de border-radius pour des coins arrondis",
  features: [
    "Un curseur par coin, ou les quatre liés",
    "Unités px, % et rem, converties lorsque vous changez d'unité",
    "12 préréglages, des coins carrés aux formes de blob et de feuille",
    "Raccourci border-radius le plus court, d'une à quatre valeurs",
    "Propriétés individuelles des coins et classe Tailwind",
    "Aperçu en direct avec couleur et taille réglables",
  ],
  body: (
    <>
      <Section title="Arrondir les coins d'un élément">
        <P>
          Choisissez une <strong>Unité</strong> (px, % ou rem) et faites glisser les curseurs{" "}
          <strong>En haut à gauche</strong>, <strong>En haut à droite</strong>,{" "}
          <strong>En bas à gauche</strong> et <strong>En bas à droite</strong>. Tant que{" "}
          <strong>Lier tous les coins</strong> est coché, déplacer n&apos;importe quel curseur
          applique cette valeur aux quatre coins ; décochez-le pour façonner chaque coin
          séparément. Les curseurs vont jusqu&apos;à 100 pour px et %, en nombres entiers, et
          jusqu&apos;à 10 pour rem par pas de 0,125rem, donc des valeurs comme <C>0.375rem</C> et{" "}
          <C>0.5rem</C> sont disponibles sur le curseur.
        </P>
        <P>
          L&apos;<strong>Aperçu</strong> affiche un carré dans la{" "}
          <strong>Couleur d&apos;aperçu</strong>, de 50 à 250px de large selon la{" "}
          <strong>Taille d&apos;aperçu</strong>. Le résultat est fourni sous trois formes. Avec la
          valeur de départ de 12px sur chaque coin :
        </P>
        <Pre label="Code CSS / Propriétés individuelles des coins / Classe Tailwind">{`
border-radius: 12px;

border-top-left-radius: 12px;
border-top-right-radius: 12px;
border-bottom-left-radius: 12px;
border-bottom-right-radius: 12px;

rounded-[12px]
`}</Pre>
      </Section>

      <Section title="Comment le raccourci est écrit">
        <P>
          <C>border-radius</C> accepte d&apos;une à quatre valeurs, définies dans{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#border-radius">
            CSS Backgrounds and Borders Module Level 3
          </Ext>
          . Les valeurs manquantes sont copiées depuis le coin opposé, et l&apos;outil écrit
          toujours la forme la plus courte qui donne la même forme :
        </P>
        <Table
          caption="Formes raccourcies de border-radius"
          head={["Valeurs", "Coins", "Exemple produit par l'outil"]}
          rows={[
            ["1", "Les quatre", <C key="e">12px</C>],
            ["2", "En haut à gauche et en bas à droite, puis en haut à droite et en bas à gauche", <C key="e">30px 70px</C>],
            ["3", "En haut à gauche, puis en haut à droite et en bas à gauche, puis en bas à droite", <C key="e">20px 12px 4px</C>],
            ["4", "En haut à gauche, en haut à droite, en bas à droite, en bas à gauche (sens horaire)", <C key="e">20px 12px 4px 0px</C>],
          ]}
        />
        <P>
          Attention à l&apos;ordre. La forme à quatre valeurs tourne dans le sens horaire à partir
          du coin en haut à gauche, mais les curseurs à l&apos;écran sont disposés en grille, avec
          En bas à gauche avant En bas à droite. Fiez-vous aux noms des coins, pas à la position
          des curseurs, lorsque vous les comparez au CSS.
        </P>
        <P>
          Lorsque les coins diffèrent, le champ Tailwind liste une classe par coin, par exemple{" "}
          <C>rounded-tl-[20px] rounded-tr-[12px] rounded-br-[4px] rounded-bl-[0px]</C>.
        </P>
      </Section>

      <Section title="Préréglages">
        <Table
          caption="Préréglages et le CSS qu'ils produisent"
          head={["Préréglage", "border-radius"]}
          rows={[
            ["none, sm, md, lg, xl, 2xl", <C key="v">0px, 4px, 8px, 12px, 16px, 24px</C>],
            ["full", <C key="v">9999px</C>],
            ["pill", <C key="v">9999px</C>],
            ["blob-1", <C key="v">30% 70%</C>],
            ["blob-2", <C key="v">60% 40%</C>],
            ["ticket", <C key="v">8px 8px 0px 0px</C>],
            ["leaf", <C key="v">0% 50%</C>],
          ]}
        />
        <P>
          Chaque préréglage définit sa propre unité en plus de ses valeurs, quelle que soit
          l&apos;unité sélectionnée auparavant, donc ticket donne toujours{" "}
          <C>8px 8px 0px 0px</C>. Les formes blob et leaf utilisent % pour garder leurs
          proportions quelle que soit la taille de l&apos;élément ; les autres utilisent px. Full
          et pill donnent le même CSS : full reprend le nom de <C>rounded-full</C> de Tailwind,
          pill nomme la forme obtenue sur un élément large.
        </P>
        <P>
          Les préréglages à quatre coins égaux laissent <strong>Lier tous les coins</strong> tel
          que vous l&apos;avez réglé. Blob-1, blob-2, ticket et leaf ont des coins inégaux, ils le
          décochent donc : le déplacement suivant d&apos;un curseur ne modifie alors que ce coin au
          lieu d&apos;aplatir la forme sur une seule valeur. Après ticket, régler En haut à gauche
          sur 16 donne <C>16px 8px 0px 0px</C>.
        </P>
      </Section>

      <Section title="Pilule, cercle et pourcentages">
        <P>
          Un rayon en pourcentage se mesure par rapport à la taille de l&apos;élément lui-même :
          horizontalement par rapport à sa largeur et verticalement par rapport à sa hauteur. Sur
          le carré de l&apos;aperçu, <C>50%</C> donne un cercle, mais sur un bouton large il donne
          une ellipse, pas une pilule. Pour une vraie forme de pilule avec des côtés droits et des
          extrémités arrondies, le préréglage pill utilise une très grande longueur,{" "}
          <C>9999px</C>. Lorsque les courbes de coins adjacents se chevaucheraient, les navigateurs
          réduisent tous les rayons jusqu&apos;à ce qu&apos;ils tiennent, comme le décrivent les
          règles de{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#corner-overlap">corner overlap</Ext>{" "}
          de la spécification, si bien que chaque extrémité devient un demi-cercle.
        </P>
      </Section>

      <Section title="Changer d'unité">
        <P>
          Changer d&apos;unité convertit le rayon pour que le coin garde sa taille. px et rem se
          convertissent avec la taille de police racine par défaut de 16px : le <C>12px</C> de
          départ devient <C>0.75rem</C> et inversement. Un pourcentage dépend de la taille de
          l&apos;élément, que l&apos;outil ne peut pas connaître, donc % est converti par rapport
          au carré de l&apos;aperçu : <C>12px</C> représente <C>8%</C> de l&apos;aperçu par défaut
          de 150px, et <C>6%</C> lorsque la <strong>Taille d&apos;aperçu</strong> est de 200px.
          Réglez la Taille d&apos;aperçu sur la taille de votre élément avant de passer à % ou de
          quitter % si vous voulez une correspondance exacte.
        </P>
        <P>
          Les pourcentages sont plafonnés au maximum du curseur, 100 %, donc le <C>9999px</C> du
          préréglage pill devient <C>100%</C>, ce qui dessine un cercle ou une ellipse plutôt
          qu&apos;une pilule. Gardez les pilules en px ou en rem.
        </P>
      </Section>

      <Section title="Erreurs fréquentes">
        <List>
          <Item>
            <strong>rem et une taille racine personnalisée.</strong> La conversion entre px et rem
            suppose une taille de police racine de 16px. Si votre site définit un autre{" "}
            <C>font-size</C> sur <C>html</C>, un rayon en rem sera plus grand ou plus petit que la
            valeur px dont il provient.
          </Item>
          <Item>
            <strong>Coins elliptiques.</strong> La syntaxe avec barre oblique, comme{" "}
            <C>50% / 30%</C>, définit des rayons horizontal et vertical différents. C&apos;est du
            CSS valide, mais cet outil ne la génère pas.
          </Item>
          <Item>
            <strong>Contenu qui dépasse.</strong> Les coins arrondis ne rognent pas les enfants
            comme les images. Ajoutez <C>overflow: hidden</C> à l&apos;élément arrondi, ou arrondissez
            aussi l&apos;enfant.
          </Item>
        </List>
      </Section>

      <Section title="Outils associés">
        <P>
          Un <C>box-shadow</C> suit les coins arrondis, ajoutez donc ensuite de la profondeur avec
          le{" "}
          <ToolLink id="box-shadow-generator" locale="fr">
            générateur de box-shadow
          </ToolLink>
          . Remplissez la forme avec le{" "}
          <ToolLink id="gradient-generator" locale="fr">
            générateur de dégradés
          </ToolLink>
          , ou créez une icône de site arrondie avec le{" "}
          <ToolLink id="favicon-generator" locale="fr">
            générateur de favicon
          </ToolLink>
          , qui a son propre curseur de rayon des coins.
        </P>
      </Section>

      <Section title="Confidentiel par défaut">
        <P>
          Le CSS est construit et prévisualisé dans votre navigateur. L&apos;outil n&apos;envoie
          aucune requête réseau et ne conserve rien ; recharger la page le remet à 12px.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment arrondir seulement certains coins ?",
      answer:
        "Décochez Lier tous les coins et déplacez le curseur de chaque coin à arrondir. Le champ Code CSS affiche alors le raccourci border-radius le plus court, par exemple 8px 8px 0px 0px pour arrondir uniquement les coins du haut.",
    },
    {
      question: "Dans quel ordre sont les quatre valeurs de border-radius ?",
      answer:
        "Dans le sens horaire à partir du coin en haut à gauche : en haut à gauche, en haut à droite, en bas à droite, en bas à gauche. Avec deux valeurs, la première vaut pour en haut à gauche et en bas à droite, la seconde pour en haut à droite et en bas à gauche.",
    },
    {
      question: "Comment créer un bouton en forme de pilule avec border-radius ?",
      answer:
        "Utilisez une très grande longueur comme 9999px, ce que donne le préréglage pill. Les navigateurs réduisent les rayons qui se chevaucheraient, donc les extrémités deviennent des demi-cercles. 50% donne une ellipse sur un élément large, pas une pilule.",
    },
    {
      question: "Puis-je copier le border-radius sous forme de classe Tailwind ?",
      answer:
        "Oui. Le champ Classe Tailwind affiche une classe à valeur arbitraire comme rounded-[12px] lorsque tous les coins sont égaux, ou une classe rounded-tl, rounded-tr, rounded-br et rounded-bl par coin lorsqu'ils diffèrent.",
    },
  ],
};
