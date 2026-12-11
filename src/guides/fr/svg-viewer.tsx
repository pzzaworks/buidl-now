import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// The sample's size figures and the error messages are asserted in
// src/tools/__tests__/svg-viewer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Visualiseur SVG : prévisualiser du code SVG en ligne",
  features: [
    "Aperçu en direct du balisage SVG collé",
    "Largeur et hauteur de l'aperçu réglables",
    "Vue du code avec coloration syntaxique et numéros de ligne",
    "Longueur du code en caractères et taille du fichier en KB",
    "Aperçu sûr : le SVG est affiché comme une image, donc les scripts ne s'exécutent pas",
    "Exemple de SVG pour démarrer",
  ],
  body: (
    <>
      <Section title="Prévisualiser du code SVG">
        <P>
          Collez du balisage SVG dans <strong>Code SVG</strong>. Dès que le texte contient une
          balise <C>{"<svg"}</C>, l&apos;outil affiche :
        </P>
        <List>
          <Item>
            <strong>Aperçu SVG</strong> : le dessin, mis à l&apos;échelle pour tenir dans le cadre
            défini par <strong>Largeur de l&apos;aperçu (px)</strong> et{" "}
            <strong>Hauteur de l&apos;aperçu (px)</strong> (300 sur 300 par défaut) tout en
            conservant ses proportions ;
          </Item>
          <Item>
            une copie du code avec coloration syntaxique, numéros de ligne et bouton de copie ;
          </Item>
          <Item>
            <strong>Longueur du code</strong> en caractères et <strong>Taille du fichier</strong>{" "}
            en KB, mesurée en octets UTF-8.
          </Item>
        </List>
        <P>
          <strong>Charger un exemple de SVG</strong> insère un petit smiley pour essayer
          l&apos;outil : 351 caractères, affichés comme 0.34 KB. <strong>Réinitialiser</strong>{" "}
          efface le code et remet la taille de l&apos;aperçu à 300 sur 300.
        </P>
        <P>
          Si le champ ne contient que des espaces, l&apos;outil vous demande de saisir du code
          SVG. Sans balise <C>{"<svg>"}</C>, il affiche{" "}
          <strong>SVG invalide : doit contenir une balise &lt;svg&gt;</strong> au lieu d&apos;un
          aperçu. Le SVG est du XML, où les noms de balise sont sensibles à la casse, donc un{" "}
          <C>{"<SVG>"}</C> ou un <C>{"<Svg>"}</C> en majuscules ne s&apos;afficherait pas : dans
          ce cas, l&apos;outil indique{" "}
          <strong>
            SVG invalide : les noms de balise sont sensibles à la casse, écrivez donc &lt;svg&gt;
            en minuscules
          </strong>
          .
        </P>
      </Section>

      <Section title="Pourquoi l'aperçu est une image">
        <P>
          L&apos;aperçu est dessiné comme une balise <C>{"<img>"}</C> dessine un fichier SVG, et
          non en insérant le balisage dans la page. Les navigateurs appliquent des règles strictes
          au SVG utilisé comme image :
        </P>
        <List>
          <Item>
            Les éléments <C>{"<script>"}</C> et les gestionnaires d&apos;événements comme{" "}
            <C>onload</C> ne s&apos;exécutent pas, donc un fichier collé ne peut pas agir dans ce
            site.
          </Item>
          <Item>
            Les ressources externes ne sont pas chargées : les images, polices et feuilles de
            style référencées par URL restent vides. Intégrez-les sous forme de data URL si elles
            doivent s&apos;afficher.
          </Item>
          <Item>
            Les animations écrites en SMIL ou en CSS dans le fichier sont toujours jouées.
          </Item>
        </List>
        <P>
          Il est donc sûr d&apos;ouvrir ici des fichiers SVG de provenance inconnue. Cela signifie
          aussi que l&apos;aperçu correspond à l&apos;apparence du fichier sur une page web via{" "}
          <C>{"<img>"}</C> ou un <C>background-image</C> CSS. Si le SVG n&apos;a pas
          d&apos;attribut <C>xmlns</C>, dont le SVG inline en HTML n&apos;a pas besoin,
          l&apos;outil ajoute <C>xmlns=&quot;http://www.w3.org/2000/svg&quot;</C> pour
          l&apos;aperçu afin que le navigateur puisse quand même le lire comme du SVG. Votre code
          n&apos;est pas modifié.
        </P>
      </Section>

      <Section title="Quand l'aperçu reste vide ou semble incorrect">
        <List>
          <Item>
            <strong>XML cassé.</strong> L&apos;outil vérifie seulement la présence de la balise{" "}
            <C>{"<svg"}</C> ; il n&apos;analyse pas le balisage. Une balise non fermée, un{" "}
            <C>&amp;</C> non échappé ou un guillemet égaré empêche toute l&apos;image de
            s&apos;afficher.
          </Item>
          <Item>
            <strong>Pas de viewBox.</strong> Sans <C>viewBox</C>, un SVG ne peut pas adapter son
            contenu au cadre de l&apos;aperçu, donc le dessin apparaît à sa propre taille ou est
            coupé. Ajoutez un <C>viewBox</C> qui correspond au système de coordonnées, par exemple{" "}
            <C>viewBox=&quot;0 0 24 24&quot;</C> pour une icône de 24 pixels.
          </Item>
          <Item>
            <strong>Dessin hors du viewBox.</strong> Les formes dont les coordonnées tombent hors
            du <C>viewBox</C> sont rognées.
          </Item>
          <Item>
            <strong>Remplissages currentColor.</strong> Les icônes qui utilisent{" "}
            <C>fill=&quot;currentColor&quot;</C> prennent leur couleur du texte environnant, et une
            image n&apos;en a pas, donc elles s&apos;affichent en noir.
          </Item>
        </List>
        <Pre label="Un SVG minimal et valide">{`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
  <circle cx="12" cy="12" r="10" fill="#4F46E5" />
</svg>
`}</Pre>
        <P>
          Les éléments et attributs sont définis dans la{" "}
          <Ext href="https://www.w3.org/TR/SVG2/">spécification SVG 2</Ext> ; la{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/viewBox">
            référence viewBox sur MDN
          </Ext>{" "}
          explique le système de coordonnées.
        </P>
      </Section>

      <Section title="Privé par défaut">
        <P>
          L&apos;aperçu est construit dans votre navigateur à partir d&apos;une data URL. Le SVG
          n&apos;est ni envoyé, ni stocké, et n&apos;a pas de lien de partage, donc les icônes
          internes et les illustrations non publiées restent sur votre machine.
        </P>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            <ToolLink id="image-base64" locale="fr">Image vers Base64</ToolLink> pour transformer
            un fichier image en data URL.
          </Item>
          <Item>
            <ToolLink id="favicon-generator" locale="fr">Générateur de favicon</ToolLink> pour
            créer des icônes de site.
          </Item>
          <Item>
            <ToolLink id="xml-formatter" locale="fr">Formateur XML</ToolLink> pour indenter le
            balisage SVG et vérifier qu&apos;il est bien formé.
          </Item>
          <Item>
            <ToolLink id="color-converter" locale="fr">Convertisseur de couleurs</ToolLink> pour
            les couleurs de remplissage et de contour.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment prévisualiser du code SVG ?",
      answer:
        "Collez le balisage SVG dans le champ Code SVG. L'aperçu apparaît dès que le texte contient une balise <svg>, avec une copie du code en couleur et sa taille.",
    },
    {
      question: "Est-il sûr d'ouvrir ici un SVG de provenance inconnue ?",
      answer:
        "Oui. L'aperçu est rendu comme une image, et les navigateurs n'exécutent ni scripts ni gestionnaires d'événements et ne chargent aucune ressource externe dans les images SVG. Le fichier n'est pas non plus envoyé où que ce soit.",
    },
    {
      question: "Pourquoi mon SVG ne s'affiche-t-il pas ?",
      answer:
        "Les causes courantes sont un XML mal formé, comme une balise non fermée ou une esperluette non échappée, une balise <svg> manquante, ou un viewBox manquant, qui empêche le dessin de s'adapter au cadre de l'aperçu.",
    },
    {
      question: "Pourquoi mon icône s'affiche-t-elle en noir ?",
      answer:
        "Elle utilise probablement fill=\"currentColor\", qui prend sa couleur du texte environnant. Un SVG affiché comme image n'a pas de couleur de texte environnante, donc il retombe sur le noir.",
    },
  ],
};
