import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every box-shadow and Tailwind value below is asserted in
// src/tools/__tests__/box-shadow-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Générateur CSS de box-shadow avec ombres superposées",
  features: [
    "Jusqu'à 5 ombres superposées",
    "Décalage horizontal et vertical, flou, étalement, couleur et opacité pour chaque ombre",
    "Ombres intérieures (inset)",
    "Six préréglages : Subtil, Moyen, Grand, XL, Intérieur et Contour",
    "Aperçu en direct sur la couleur d'arrière-plan de votre choix",
    "Copie en CSS ou en valeur arbitraire Tailwind",
  ],
  body: (
    <>
      <Section title="Concevoir une ombre portée">
        <P>
          Partez d&apos;un préréglage ou de l&apos;ombre par défaut à deux couches, puis ajustez
          chaque ombre sous <strong>Ombres</strong>. Chaque ombre dispose de curseurs pour le
          décalage <strong>Horizontal</strong> et <strong>Vertical</strong> (-50 à 50px), le{" "}
          <strong>Flou</strong> (0 à 100px) et l&apos;<strong>Étalement</strong> (-50 à 50px),
          d&apos;un sélecteur de <strong>Couleur</strong> avec un champ texte, d&apos;un curseur{" "}
          <strong>Opacité</strong> et d&apos;une case <strong>Intérieur</strong>.{" "}
          <strong>Ajouter une ombre</strong> ajoute une couche, jusqu&apos;à cinq, et{" "}
          <strong>Supprimer</strong> en retire une tant qu&apos;il en reste plus d&apos;une.
        </P>
        <P>
          L&apos;<strong>Aperçu</strong> affiche un carré blanc arrondi sur la couleur définie dans{" "}
          <strong>Arrière-plan de l&apos;aperçu</strong>, pour vérifier le rendu d&apos;une ombre
          sur la couleur de votre page. En dessous, <strong>Code CSS</strong> contient la
          déclaration et <strong>Valeur arbitraire Tailwind</strong> la même ombre sous forme de
          classe Tailwind :
        </P>
        <Pre label="Ombre par défaut">{`
box-shadow: 0px 4px 6px -1px rgba(0, 0, 0, 0.1), 0px 2px 4px -2px rgba(0, 0, 0, 0.1);
shadow-[0px_4px_6px_-1px_rgba(0,_0,_0,_0.1),_0px_2px_4px_-2px_rgba(0,_0,_0,_0.1)]
`}</Pre>
      </Section>

      <Section title="Les préréglages">
        <P>
          Cliquer sur un préréglage remplace toutes les ombres actuelles. Les préréglages
          d&apos;élévation empilent deux couches noires douces, une plus grande et floue et une plus
          serrée, ce qui paraît plus naturel qu&apos;une ombre unique.
        </P>
        <Table
          caption="Préréglages de box-shadow et leur CSS"
          head={["Préréglage", "Valeur de box-shadow"]}
          rows={[
            ["Subtil", <C key="v">0px 1px 3px 0px rgba(0, 0, 0, 0.1), 0px 1px 2px -1px rgba(0, 0, 0, 0.1)</C>],
            ["Moyen", <C key="v">0px 4px 6px -1px rgba(0, 0, 0, 0.1), 0px 2px 4px -2px rgba(0, 0, 0, 0.1)</C>],
            ["Grand", <C key="v">0px 10px 15px -3px rgba(0, 0, 0, 0.1), 0px 4px 6px -4px rgba(0, 0, 0, 0.1)</C>],
            ["XL", <C key="v">0px 20px 25px -5px rgba(0, 0, 0, 0.1), 0px 8px 10px -6px rgba(0, 0, 0, 0.1)</C>],
            ["Intérieur", <C key="v">inset 0px 2px 4px 0px rgba(0, 0, 0, 0.06)</C>],
            ["Contour", <C key="v">0px 0px 0px 3px rgba(59, 130, 246, 0.5)</C>],
          ]}
        />
        <P>
          Contour n&apos;a ni décalage ni flou, seulement de l&apos;étalement, il dessine donc un
          anneau plein qui suit les coins arrondis de l&apos;élément. C&apos;est pourquoi il sert
          souvent d&apos;indicateur de focus. Contrairement à <C>border</C>, une ombre
          n&apos;occupe aucune place dans la mise en page, donc l&apos;ajouter ne décale jamais
          les éléments voisins.
        </P>
      </Section>

      <Section title="Fonctionnement des valeurs de box-shadow">
        <P>
          La syntaxe est définie dans{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#box-shadow">
            CSS Backgrounds and Borders Module Level 3
          </Ext>
          . Chaque ombre s&apos;écrit <C>[inset] offset-x offset-y blur spread color</C>, et
          plusieurs ombres sont séparées par des virgules.
        </P>
        <List>
          <Item>
            <strong>Les décalages</strong> déplacent l&apos;ombre vers la droite et vers le bas ;
            les valeurs négatives la déplacent vers la gauche et vers le haut.
          </Item>
          <Item>
            <strong>Le flou</strong> adoucit le bord. Il ne peut pas être négatif, c&apos;est
            pourquoi le curseur s&apos;arrête à 0.
          </Item>
          <Item>
            <strong>L&apos;étalement</strong> agrandit l&apos;ombre avant le flou ; un étalement
            négatif la réduit, ce qui évite qu&apos;une ombre douce apparaisse sur les côtés de
            l&apos;élément.
          </Item>
          <Item>
            <strong>Intérieur</strong> dessine l&apos;ombre à l&apos;intérieur de la bordure, comme
            si l&apos;élément était enfoncé.
          </Item>
          <Item>
            <strong>L&apos;ordre</strong> compte : la première ombre de la liste est peinte
            au-dessus. L&apos;Ombre 1 de l&apos;outil est la première dans le CSS.
          </Item>
        </List>
        <P>
          La couleur et l&apos;opacité sont combinées en une seule valeur <C>rgba()</C>, donc une
          ombre noire à 10 % d&apos;opacité devient <C>rgba(0, 0, 0, 0.1)</C>. Une nouvelle ombre
          créée avec Ajouter une ombre démarre à <C>0px 4px 8px 0px rgba(0, 0, 0, 0.15)</C>.
        </P>
      </Section>

      <Section title="Formats de couleur">
        <P>
          Le champ de couleur accepte les quatre formes HEX du CSS, avec ou sans le <C>#</C>{" "}
          initial : <C>#rgb</C>, <C>#rgba</C>, <C>#rrggbb</C> et <C>#rrggbbaa</C>. Les codes
          courts sont développés, donc <C>#f00</C> sur le préréglage Contour donne{" "}
          <C>0px 0px 0px 3px rgba(255, 0, 0, 0.5)</C>, comme <C>#ff0000</C>. Un alpha présent
          dans le code est multiplié par le curseur Opacité : <C>#ff000080</C> (environ 50 %
          d&apos;alpha) à 50 % d&apos;opacité donne <C>rgba(255, 0, 0, 0.251)</C>.
        </P>
        <P>
          Toute autre saisie, comme un nom de couleur tel que <C>red</C> ou une valeur{" "}
          <C>rgb()</C>, affiche une erreur sous le champ et laisse les champs Code CSS et Tailwind
          vides jusqu&apos;à ce que la couleur soit corrigée, pour ne jamais copier une ombre de la
          mauvaise couleur. Convertissez les autres formats en HEX avec le{" "}
          <ToolLink id="color-converter" locale="fr">
            convertisseur de couleurs
          </ToolLink>
          . Le champ Arrière-plan de l&apos;aperçu accepte les mêmes formes.
        </P>
      </Section>

      <Section title="Utiliser la valeur Tailwind">
        <P>
          Les noms de classes Tailwind ne peuvent pas contenir d&apos;espaces, donc l&apos;outil
          remplace chaque espace par un tiret bas, et Tailwind retransforme les tirets bas en
          espaces lorsqu&apos;il génère le CSS. C&apos;est la syntaxe des{" "}
          <Ext href="https://tailwindcss.com/docs/adding-custom-styles#using-arbitrary-values">
            valeurs arbitraires
          </Ext>
          , donc la classe fonctionne sans ajouter d&apos;ombre à votre thème Tailwind. Collez la
          classe telle quelle : remettre des espaces à la place des tirets bas la découpe en
          plusieurs classes cassées.
        </P>
      </Section>

      <Section title="Erreurs fréquentes">
        <List>
          <Item>
            <strong>Des ombres qui paraissent sales.</strong> Une opacité élevée avec un grand flou
            se transforme en voile gris. Deux couches à faible opacité, comme dans les
            préréglages, rendent généralement mieux qu&apos;une seule ombre marquée.
          </Item>
          <Item>
            <strong>Des ombres rognées.</strong> Un parent avec <C>overflow: hidden</C> coupe la
            partie de l&apos;ombre qui en dépasse. Ajoutez du padding au parent ou déplacez
            l&apos;ombre sur le parent.
          </Item>
          <Item>
            <strong>Des ombres sur du texte.</strong> <C>box-shadow</C> suit la boîte de
            l&apos;élément, pas ses glyphes. Le texte nécessite <C>text-shadow</C>.
          </Item>
        </List>
      </Section>

      <Section title="Outils associés">
        <P>
          Les ombres suivent <C>border-radius</C>, façonnez donc d&apos;abord les coins avec le{" "}
          <ToolLink id="border-radius-generator" locale="fr">
            générateur de border-radius
          </ToolLink>
          . Associez la carte à un arrière-plan issu du{" "}
          <ToolLink id="gradient-generator" locale="fr">
            générateur de dégradés
          </ToolLink>
          , choisissez une couleur de marque pour un anneau coloré avec le{" "}
          <ToolLink id="color-palette-generator" locale="fr">
            générateur de palettes de couleurs
          </ToolLink>
          , et mettez en forme la feuille de style finale avec le{" "}
          <ToolLink id="css-formatter" locale="fr">
            formateur CSS
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Confidentiel par défaut">
        <P>
          La chaîne de l&apos;ombre est construite et prévisualisée dans votre navigateur.
          L&apos;outil n&apos;envoie aucune requête réseau et ne conserve rien ; recharger la page
          rétablit l&apos;ombre par défaut.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment ajouter plusieurs ombres portées ?",
      answer:
        "Cliquez sur Ajouter une ombre pour ajouter une couche, jusqu'à cinq. L'outil les écrit sous forme d'une seule valeur box-shadow séparée par des virgules, et la première ombre de la liste est peinte au-dessus.",
    },
    {
      question: "À quoi sert l'étalement (spread) dans box-shadow ?",
      answer:
        "L'étalement agrandit l'ombre de tous les côtés avant le flou, et un étalement négatif la réduit. Sans décalage ni flou, l'étalement seul dessine un anneau plein, comme dans le préréglage Contour.",
    },
    {
      question: "Comment utiliser l'ombre dans Tailwind CSS ?",
      answer:
        "Copiez le champ Valeur arbitraire Tailwind, par exemple shadow-[0px_0px_0px_3px_rgba(59,_130,_246,_0.5)] pour le préréglage Contour. Les tirets bas remplacent les espaces et Tailwind les reconvertit lorsqu'il génère le CSS.",
    },
    {
      question: "Quels formats de couleur puis-je saisir pour une ombre ?",
      answer:
        "Toute forme HEX du CSS : #rgb, #rgba, #rrggbb ou #rrggbbaa, avec ou sans le #. Un alpha présent dans le code est multiplié par le curseur Opacité. Les noms de couleur et les valeurs rgb() affichent une erreur et les champs CSS restent vides jusqu'à ce que vous saisissiez un code HEX.",
    },
  ],
};
