import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every sorted output below is asserted in src/tools/__tests__/line-sorter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trieur de lignes : trier des lignes par ordre alphabétique et supprimer les doublons",
  features: [
    "Tri des lignes en ordre croissant (A à Z) ou décroissant (Z à A)",
    "Comparaison sensible ou non à la casse",
    "Suppression des lignes en double, en gardant la première occurrence",
    "Suppression des lignes vides ou ne contenant que des espaces",
    "Copie du résultat trié en un clic",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Trier une liste de lignes">
        <P>
          Collez votre liste dans <strong>Texte d&apos;entrée (un élément par ligne)</strong>,
          choisissez un <strong>Ordre de tri</strong>, réglez les trois options et cliquez sur{" "}
          <strong>Trier les lignes</strong>. Le résultat apparaît dans{" "}
          <strong>Résultat trié</strong> avec un bouton de copie. Rien ne se passe tant que vous
          n&apos;avez pas cliqué sur le bouton : vous pouvez donc modifier les options et trier à
          nouveau autant de fois que vous le souhaitez. <strong>Réinitialiser</strong> vide
          l&apos;entrée et la sortie.
        </P>
        <List>
          <Item>
            <strong>Croissant (A → Z)</strong> ou <strong>Décroissant (Z → A)</strong> définit le
            sens du tri. Croissant est sélectionné à l&apos;ouverture de la page.
          </Item>
          <Item>
            <strong>Sensible à la casse</strong> (désactivé par défaut) détermine si{" "}
            <C>Apple</C> et <C>apple</C> sont considérés comme le même texte, aussi bien pour le
            tri que pour la suppression des doublons.
          </Item>
          <Item>
            <strong>Supprimer les doublons</strong> (désactivé par défaut) ne garde que la
            première occurrence de chaque ligne.
          </Item>
          <Item>
            <strong>Supprimer les lignes vides</strong> (activé par défaut) retire les lignes
            vides et celles qui ne contiennent que des espaces ou des tabulations.
          </Item>
        </List>
        <P>
          Les étapes s&apos;exécutent toujours dans le même ordre : les lignes vides sont
          d&apos;abord supprimées, puis les doublons, et ce n&apos;est qu&apos;ensuite que les
          lignes restantes sont triées.
        </P>
      </Section>

      <Section title="Comment les options modifient le résultat">
        <P>Les quatre résultats ci-dessous partent des mêmes six lignes, dont une vide :</P>
        <Pre label="Entrée">{`banana
Apple
cherry

apple
Banana`}</Pre>
        <Table
          caption="Résultat trié pour chaque combinaison d'options"
          head={["Options", "Résultat trié"]}
          rows={[
            ["Par défaut (croissant, non sensible à la casse)", <C key="o">Apple, apple, banana, Banana, cherry</C>],
            ["Supprimer les doublons", <C key="o">Apple, banana, cherry</C>],
            ["Supprimer les doublons + Sensible à la casse", <C key="o">apple, Apple, banana, Banana, cherry</C>],
            ["Supprimer les doublons + Décroissant (Z → A)", <C key="o">cherry, banana, Apple</C>],
          ]}
        />
        <P>
          La sortie contient un élément par ligne ; le tableau les sépare par des virgules
          uniquement pour gagner de la place. Quelques détails sont bons à savoir :
        </P>
        <List>
          <Item>
            Quand Sensible à la casse est désactivé, les lignes qui ne diffèrent que par la casse
            sont égales et restent donc dans l&apos;ordre qu&apos;elles avaient dans
            l&apos;entrée : <C>Apple</C> venait avant <C>apple</C>, et <C>banana</C> avant{" "}
            <C>Banana</C>.
          </Item>
          <Item>
            La suppression des doublons garde la graphie rencontrée en premier. <C>banana</C>{" "}
            apparaît avant <C>Banana</C> dans l&apos;entrée, c&apos;est donc la version en
            minuscules qui est conservée.
          </Item>
          <Item>
            Quand Sensible à la casse est activé, la ligne en minuscules passe avant celle qui
            commence par une majuscule si elles sont identiques par ailleurs. C&apos;est
            l&apos;ordre du dictionnaire, et non l&apos;ordre ASCII d&apos;une simple commande{" "}
            <C>sort</C>, où toutes les majuscules passent avant toutes les minuscules.
          </Item>
        </List>
      </Section>

      <Section title="Ordre de tri et collation">
        <P>
          Les lignes sont comparées avec{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/localeCompare">
            String.prototype.localeCompare
          </Ext>{" "}
          de JavaScript, qui suit les règles de collation de la langue de votre navigateur. Ces
          règles viennent de l&apos;
          <Ext href="https://www.unicode.org/reports/tr10/">Unicode Collation Algorithm</Ext> :
          les lettres accentuées sont donc triées à côté de leur lettre de base (<C>é</C> près de{" "}
          <C>e</C>) au lieu d&apos;arriver après <C>z</C>. Certaines langues ont leurs propres
          règles, par exemple le suédois qui place <C>å</C> après <C>z</C> : l&apos;ordre exact
          d&apos;un texte non anglais peut donc dépendre du réglage de langue du navigateur.
        </P>
      </Section>

      <Section title="Surprises fréquentes">
        <List>
          <Item>
            <strong>Les nombres sont triés comme du texte.</strong> La comparaison se fait
            caractère par caractère, donc <C>10</C>, <C>9</C>, <C>100</C>, <C>2</C> devient{" "}
            <C>10</C>, <C>100</C>, <C>2</C>, <C>9</C>. Complétez les nombres avec des zéros en
            tête (<C>002</C>, <C>009</C>, <C>010</C>) si vous avez besoin d&apos;un ordre
            numérique.
          </Item>
          <Item>
            <strong>Les espaces en début de ligne comptent.</strong> Les lignes ne sont pas
            nettoyées, et une espace est triée avant les lettres : <C>{"  zebra"}</C> se retrouve
            donc au-dessus de <C>apple</C>. Supprimez d&apos;abord l&apos;indentation si elle
            n&apos;a pas de sens.
          </Item>
          <Item>
            <strong>Les espaces en fin de ligne empêchent la suppression des doublons.</strong>{" "}
            <C>apple</C> et <C>{"apple "}</C> (avec une espace à la fin) sont des lignes
            différentes, et les deux sont donc conservées.
          </Item>
          <Item>
            <strong>Les lignes vides remontent en haut.</strong> Si vous désactivez Supprimer les
            lignes vides, une ligne vide passe avant tout le reste en ordre croissant : <C>b</C>,
            ligne vide, <C>a</C> donne une première ligne vide suivie de <C>a</C> et <C>b</C>.
          </Item>
          <Item>
            <strong>Une entrée vide ne donne rien.</strong> Trier un champ vide n&apos;affiche
            aucune sortie, et c&apos;est aussi le cas d&apos;une entrée qui devient vide une fois
            les lignes vides supprimées.
          </Item>
        </List>
      </Section>

      <Section title="Outils de texte associés">
        <List>
          <Item>
            Pour trouver les lignes présentes dans une liste mais pas dans une autre, utilisez le{" "}
            <ToolLink id="list-comparer" locale="fr">
              comparateur de listes
            </ToolLink>
            .
          </Item>
          <Item>
            Pour voir ce qui a changé entre deux versions d&apos;un fichier, utilisez le{" "}
            <ToolLink id="text-comparer" locale="fr">
              comparateur de textes
            </ToolLink>{" "}
            ou le{" "}
            <ToolLink id="diff-viewer" locale="fr">
              visualiseur de diff
            </ToolLink>
            . Trier les deux côtés au préalable masque les changements qui ne sont que des
            réordonnancements.
          </Item>
          <Item>
            Pour compter combien de fois chaque mot apparaît dans un texte, utilisez le{" "}
            <ToolLink id="word-frequency" locale="fr">
              compteur de fréquence des mots
            </ToolLink>
            .
          </Item>
          <Item>
            Pour uniformiser la casse avant le tri, passez les lignes dans le{" "}
            <ToolLink id="case-converter" locale="fr">
              convertisseur de casse
            </ToolLink>
            .
          </Item>
        </List>
      </Section>

      <Section title="Confidentiel par défaut">
        <P>
          Le tri, la déduplication et la suppression des lignes vides se font tous dans votre
          navigateur. L&apos;outil n&apos;envoie votre liste nulle part et ne l&apos;enregistre
          pas : il convient donc aux listes d&apos;adresses e-mail, de noms d&apos;hôtes ou
          d&apos;adresses de wallets, du moment que vous faites confiance à l&apos;appareil que
          vous utilisez.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment trier des lignes par ordre alphabétique ?",
      answer:
        "Collez votre texte avec un élément par ligne, laissez Croissant (A → Z) sélectionné et cliquez sur Trier les lignes. Choisissez Décroissant (Z → A) pour l'ordre inverse. Le résultat apparaît dans Résultat trié avec un bouton de copie.",
    },
    {
      question: "Comment supprimer les lignes en double ?",
      answer:
        "Cochez Supprimer les doublons avant de cliquer sur Trier les lignes. La première occurrence de chaque ligne est conservée. Quand Sensible à la casse est désactivé, les lignes qui ne diffèrent que par les majuscules et minuscules comptent comme des doublons.",
    },
    {
      question: "Pourquoi 10 arrive-t-il avant 2 ?",
      answer:
        "Le trieur compare les lignes comme du texte, caractère par caractère, et le caractère 1 vient avant 2. Pour trier des nombres selon leur valeur avec cet outil, complétez-les avec des zéros en tête afin qu'ils aient tous la même longueur.",
    },
    {
      question: "Pourquoi deux lignes qui semblent identiques ont-elles été conservées ?",
      answer:
        "Les lignes sont comparées exactement telles qu'elles sont écrites : une espace finale, une tabulation ou un autre type d'espace les rend différentes. Quand Sensible à la casse est activé, une différence de majuscules conserve aussi les deux lignes.",
    },
  ],
};
