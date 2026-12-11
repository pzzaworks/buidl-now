import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion and message below is asserted in
// src/tools/__tests__/color-converter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Convertisseur de couleurs : HEX, RGB, HSL et HSV",
  features: [
    "Convertissez du HEX, du RGB, du HSL ou un nom de couleur CSS dans les quatre formats",
    "HEX à 3, 4, 6 et 8 chiffres, rgba() et hsla() avec transparence",
    "Syntaxe CSS avec virgules ou espaces, valeurs décimales",
    "Sortie HSV pour les outils de design",
    "Échantillon d'aperçu de la couleur en direct",
    "Copiez chaque format en un clic",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Convertir une couleur d'un format à l'autre">
        <P>
          Saisissez ou collez une couleur dans <strong>Saisie de couleur</strong> et cliquez sur{" "}
          <strong>Convertir</strong>. L&apos;outil affiche un échantillon{" "}
          <strong>Aperçu de la couleur</strong> et la même couleur en <strong>HEX</strong>,{" "}
          <strong>RGB</strong>, <strong>HSL</strong> et <strong>HSV</strong>, chacun avec son
          propre bouton de copie. <strong>Réinitialiser</strong> vide le champ et les résultats.
        </P>
        <P>La saisie peut prendre l&apos;une de ces formes de couleur CSS :</P>
        <List>
          <Item>
            <strong>HEX</strong> à 3, 4, 6 ou 8 chiffres, avec ou sans le <C>#</C>, en majuscules
            ou en minuscules. Les formes courtes répètent chaque chiffre, donc <C>#F53</C> vaut{" "}
            <C>#FF5533</C>, et le quatrième chiffre ou les deux derniers forment le canal alpha.
          </Item>
          <Item>
            <strong>RGB</strong> sous forme <C>rgb()</C> ou <C>rgba()</C>, avec des canaux de 0 à
            255 ou en pourcentages. La syntaxe avec virgules <C>rgb(255, 87, 51)</C> et la syntaxe
            moderne avec espaces <C>rgb(255 87 51 / 50%)</C> fonctionnent toutes deux, la casse est
            ignorée et les décimales comme <C>rgb(127.5, 0, 0)</C> sont acceptées.
          </Item>
          <Item>
            <strong>HSL</strong> sous forme <C>hsl()</C> ou <C>hsla()</C>, avec une teinte en
            degrés (ou avec une unité <C>deg</C>, <C>rad</C>, <C>grad</C> ou <C>turn</C>) et une
            saturation et une luminosité de 0 à 100. Les signes de pourcentage sont facultatifs et
            les décimales sont acceptées.
          </Item>
          <Item>
            <strong>Noms de couleurs</strong> : les 148 couleurs nommées de CSS, comme <C>red</C>,{" "}
            <C>tomato</C> ou <C>RebeccaPurple</C>, plus <C>transparent</C>.
          </Item>
        </List>
        <Pre label="Saisie #FF5733">{`
HEX  #FF5733
RGB  rgb(255, 87, 51)
HSL  hsl(11, 100%, 60%)
HSV  hsv(11, 80%, 100%)
`}</Pre>
        <P>
          Les fonctions <C>rgb()</C> et <C>hsl()</C> sont repérées n&apos;importe où dans le
          texte, vous pouvez donc coller une déclaration CSS entière : <C>color: rgb(1, 2, 3);</C>{" "}
          se convertit en <C>#010203</C>. La sortie HEX est toujours en majuscules avec un{" "}
          <C>#</C> initial, et <C>red</C> donne <C>#FF0000</C>.
        </P>
      </Section>

      <Section title="HEX, RGB, HSL et HSV expliqués">
        <P>
          Les quatre formats décrivent les mêmes couleurs sRGB, l&apos;espace colorimétrique
          utilisé par défaut sur le web. Ils diffèrent par la façon dont ils décomposent une
          couleur en nombres :
        </P>
        <Table
          caption="Formats de couleur et signification de leurs nombres"
          head={["Format", "Exemple", "Nombres", "Usage typique"]}
          rows={[
            ["HEX", <C key="e">#627EEA</C>, "Rouge, vert, bleu sur deux chiffres hex chacun (00 à FF)", "CSS, transmission des maquettes, chartes de marque"],
            ["RGB", <C key="e">rgb(98, 126, 234)</C>, "Rouge, vert, bleu de 0 à 255", "CSS, canvas, bibliothèques d'images"],
            ["HSL", <C key="e">hsl(228, 76%, 65%)</C>, "Angle de teinte, saturation, luminosité", "Thèmes CSS, variantes plus claires ou plus sombres"],
            ["HSV", <C key="e">hsv(228, 58%, 92%)</C>, "Angle de teinte, saturation, valeur (brillance)", "Sélecteurs de couleur des applications de design et de dessin"],
          ]}
        />
        <P>
          HEX et RGB sont les mêmes nombres dans des bases différentes : <C>62</C> en hex vaut 98,{" "}
          <C>7E</C> vaut 126 et <C>EA</C> vaut 234. HSL et HSV partagent la teinte, un angle sur
          le cercle chromatique où 0 est le rouge, 120 le vert et 240 le bleu, mais mesurent les
          deux autres axes différemment. En HSL, une luminosité de 50 % donne la couleur pure et
          100 % le blanc. En HSV, une valeur de 100 % est la version la plus brillante de la
          teinte, et le blanc nécessite une saturation de 0 %. C&apos;est pourquoi{" "}
          <C>#627EEA</C> a une saturation de 76 % en HSL mais de 58 % en HSV.
        </P>
        <P>
          CSS prend directement en charge HEX, <C>rgb()</C> et <C>hsl()</C> ; HSV n&apos;est pas
          une fonction CSS, utilisez-le donc uniquement dans les outils qui le demandent. Les
          formats sont définis dans{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/">CSS Color Module Level 4</Ext>.
        </P>
      </Section>

      <Section title="Arrondis et allers-retours">
        <P>
          RGB, HSL et HSV sont affichés en nombres entiers, comme on les écrit généralement en
          CSS, donc <C>rgb(127.5, 0, 0)</C> donne <C>rgb(128, 0, 0)</C> et <C>#800000</C>.
          L&apos;arrondi est faible mais pas sans perte. <C>#FF5733</C> devient{" "}
          <C>hsl(11, 100%, 60%)</C>, et reconvertir <C>hsl(11, 100%, 60%)</C> donne{" "}
          <C>#FF5833</C>, avec un écart d&apos;un cran sur le canal vert. Lorsque vous avez besoin
          d&apos;une couleur de marque exacte, gardez la valeur HEX ou RGB comme référence et
          traitez le HSL comme une valeur dérivée.
        </P>
        <P>
          Lorsque vous saisissez du HSL, le champ HSL conserve vos nombres, décimales comprises,
          et HEX, RGB et HSV en sont calculés : <C>hsl(9.5, 100%, 60%)</C> donne <C>#FF5333</C>.
          La teinte est un angle, elle fait donc le tour du cercle chromatique :{" "}
          <C>hsl(360, 100%, 50%)</C> s&apos;affiche <C>hsl(0, 100%, 50%)</C> et donne{" "}
          <C>#FF0000</C>, et <C>hsl(0.5turn 100% 50%)</C> vaut <C>hsl(180, 100%, 50%)</C>. Les gris
          n&apos;ont pas de teinte, donc <C>#808080</C> indique une teinte de 0 et une saturation
          de 0 %.
        </P>
      </Section>

      <Section title="Transparence">
        <P>
          Lorsqu&apos;une couleur a un canal alpha inférieur à 1, toutes les sorties CSS le
          conservent : le HEX reçoit deux chiffres supplémentaires, le RGB devient <C>rgba()</C> et
          le HSL devient <C>hsla()</C>. HSV n&apos;a pas d&apos;alpha, il affiche donc la couleur
          opaque. L&apos;aperçu est dessiné avec la transparence.
        </P>
        <Pre label="Saisie rgb(255 87 51 / 50%)">{`
HEX  #FF573380
RGB  rgba(255, 87, 51, 0.5)
HSL  hsla(11, 100%, 60%, 0.5)
HSV  hsv(11, 80%, 100%)
`}</Pre>
        <P>
          <C>#FF573380</C> et <C>rgba(255, 87, 51, 0.5)</C> donnent le même résultat. L&apos;alpha
          s&apos;écrit sous forme de nombre de 0 à 1 ou de pourcentage, et <C>transparent</C>{" "}
          devient <C>rgba(0, 0, 0, 0)</C>.
        </P>
      </Section>

      <Section title="Saisies refusées par le convertisseur">
        <P>
          Une saisie illisible affiche{" "}
          <strong>
            Couleur non valide. Utilisez HEX (#RGB, #RRGGBB, avec alpha en option), rgb(), rgba(),
            hsl(), hsla() ou un nom de couleur CSS.
          </strong>{" "}
          Un champ vide affiche <strong>Veuillez saisir une valeur de couleur</strong>. Les valeurs
          hors limites sont signalées plutôt que ramenées dans la plage, pour qu&apos;une faute de
          frappe ne change pas discrètement la couleur :
        </P>
        <Table
          caption="Saisies de couleur refusées"
          head={["Saisie", "Raison de l'échec"]}
          rows={[
            [<C key="i">rgb(300, 0, 0)</C>, "Canal supérieur à 255"],
            [<C key="i">rgba(255, 0, 0, 1.5)</C>, "Alpha supérieur à 1"],
            [<C key="i">hsl(11, 120%, 60%)</C>, "Saturation supérieure à 100 %"],
            [<C key="i">#12345</C>, "Cinq chiffres hex"],
            [<C key="i">rgb(1, 2)</C>, "Canal manquant"],
          ]}
        />
        <P>
          Le HSV peut être lu dans les résultats mais pas saisi, car ce n&apos;est pas une fonction
          de couleur CSS.
        </P>
      </Section>

      <Section title="Confidentiel par défaut">
        <P>
          La conversion est un simple calcul en JavaScript dans votre navigateur. L&apos;outil
          n&apos;envoie aucune requête réseau contenant votre saisie et ne la conserve pas.
        </P>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            Prélevez une couleur directement dans une capture d&apos;écran ou un logo avec le{" "}
            <ToolLink id="image-color-picker" locale="fr">
              sélecteur de couleur d&apos;image
            </ToolLink>
            .
          </Item>
          <Item>
            Créez un ensemble de couleurs assorties avec le{" "}
            <ToolLink id="color-palette-generator" locale="fr">
              générateur de palettes de couleurs
            </ToolLink>
            , ou mélangez-en deux dans le{" "}
            <ToolLink id="gradient-generator" locale="fr">
              générateur de dégradés CSS
            </ToolLink>
            .
          </Item>
          <Item>
            Convertissez un canal isolé comme <C>EA</C> entre hex et décimal avec le{" "}
            <ToolLink id="number-base" locale="fr">
              convertisseur de base numérique
            </ToolLink>
            .
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment convertir du HEX en RGB ?",
      answer:
        "Collez le code HEX, avec ou sans le #, et cliquez sur Convertir. Chaque paire de chiffres hex correspond à un canal de 0 à 255, donc #FF5733 devient rgb(255, 87, 51). La forme courte #F53 est lue comme #FF5533.",
    },
    {
      question: "Quelle est la différence entre HSL et HSV ?",
      answer:
        "Les deux utilisent le même angle de teinte. HSL mesure la luminosité, où 50 % est la couleur pure et 100 % le blanc. HSV mesure la valeur, où 100 % est la forme la plus brillante de la teinte. Une même couleur a donc des valeurs de saturation différentes : #627EEA vaut hsl(228, 76%, 65%) et hsv(228, 58%, 92%).",
    },
    {
      question: "Pourquoi reconvertir du HSL en HEX donne-t-il une couleur légèrement différente ?",
      answer:
        "Le HSL est arrondi à des nombres entiers, donc un peu de précision est perdue. #FF5733 se convertit en hsl(11, 100%, 60%), et cette valeur HSL se reconvertit en #FF5833. Gardez le HEX ou le RGB comme valeur exacte.",
    },
    {
      question: "Le convertisseur de couleurs prend-il en charge l'alpha, le HEX à 3 chiffres et les noms de couleurs ?",
      answer:
        "Oui. Il lit le HEX à 3, 4, 6 et 8 chiffres, rgb(), rgba(), hsl() et hsla() en syntaxe avec virgules ou espaces avec décimales, ainsi que les 148 noms de couleurs CSS. Une couleur avec alpha s'affiche en HEX à 8 chiffres, en rgba() et en hsla(), donc #FF573380 devient rgba(255, 87, 51, 0.5).",
    },
  ],
};
