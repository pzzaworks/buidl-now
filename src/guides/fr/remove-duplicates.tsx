import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input, output and count below is asserted in
// src/tools/__tests__/remove-duplicates-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Supprimer les lignes en double d'une liste",
  features: [
    "Supprime les lignes répétées et garde la première occurrence",
    "Ordre d'origine des lignes conservé",
    "Insensible à la casse par défaut, avec une option Sensible à la casse",
    "Nombre de lignes d'origine, de lignes uniques et de doublons supprimés",
    "Copie du résultat en un clic",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Supprimer les lignes en double">
        <P>
          Collez votre liste dans <strong>Texte d&apos;entrée (une ligne par élément)</strong> et
          cliquez sur <strong>Supprimer les doublons</strong>. Chaque ligne est un élément.
          L&apos;outil parcourt les lignes de haut en bas, garde une ligne la première fois
          qu&apos;il la rencontre et écarte toutes les copies suivantes. Rien n&apos;est trié,
          donc le résultat conserve l&apos;ordre de votre liste d&apos;origine.
        </P>
        <P>
          Au-dessus du résultat, vous obtenez trois compteurs : <strong>Lignes d&apos;origine</strong>,{" "}
          <strong>Lignes uniques</strong> et <strong>Doublons supprimés</strong>. La liste
          nettoyée apparaît dans <strong>Sortie (doublons supprimés)</strong> avec un bouton de
          copie. <strong>Réinitialiser</strong> vide les deux champs.
        </P>
        <Pre label="Entrée">{`
apple
banana
Apple
cherry
banana
apple
`}</Pre>
        <Pre label="Sortie (par défaut, insensible à la casse)">{`
apple
banana
cherry
`}</Pre>
        <P>
          Ici, les compteurs indiquent 6 lignes d&apos;origine, 3 lignes uniques et 3 doublons
          supprimés. Notez que <C>Apple</C> en ligne 3 est écarté parce que <C>apple</C> est
          arrivé en premier : quand deux lignes ne diffèrent que par la casse, c&apos;est
          l&apos;écriture de la première qui l&apos;emporte.
        </P>
      </Section>

      <Section title="Sensible à la casse ou non">
        <P>
          Par défaut, la comparaison ignore la casse, donc <C>Apple</C>, <C>apple</C> et{" "}
          <C>APPLE</C> comptent comme le même élément. Cochez{" "}
          <strong>Sensible à la casse</strong> pour les traiter comme des lignes différentes.
          Changer l&apos;option efface le résultat actuel, donc cliquez à nouveau sur le bouton
          ensuite.
        </P>
        <Table
          caption="La même entrée avec et sans Sensible à la casse"
          head={["Mode", "Sortie", "Origine", "Uniques", "Supprimés"]}
          rows={[
            ["Par défaut", <C key="o">apple, banana, cherry</C>, "6", "3", "3"],
            ["Sensible à la casse", <C key="o">apple, banana, Apple, cherry</C>, "6", "4", "2"],
          ]}
        />
        <P>
          Pour ignorer la casse, l&apos;outil applique la méthode{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/toLowerCase">
            toLowerCase()
          </Ext>{" "}
          de JavaScript à chaque ligne avant la comparaison. C&apos;est une simple conversion en
          minuscules, pas un case folding Unicode complet, donc quelques paires que l&apos;on lit
          comme identiques restent séparées : <C>Straße</C> et <C>STRASSE</C> sont deux lignes
          différentes, tout comme le turc <C>İstanbul</C> et <C>istanbul</C>.
        </P>
      </Section>

      <Section title="Ce qui compte comme doublon">
        <P>
          En dehors de l&apos;option de casse, deux lignes doivent correspondre caractère pour
          caractère. La surprise la plus fréquente vient des espaces :
        </P>
        <List>
          <Item>
            <strong>Les espaces de fin et de début comptent.</strong> <C>apple</C>,{" "}
            <C>{"apple "}</C> (avec un espace final) et <C>{" apple"}</C> (avec un espace initial)
            sont trois lignes différentes, donc rien n&apos;est supprimé. Nettoyez d&apos;abord la
            liste avec le{" "}
            <ToolLink id="whitespace-remover" locale="fr">suppresseur d&apos;espaces</ToolLink> en
            cliquant sur Rogner les lignes, puis supprimez les doublons.
          </Item>
          <Item>
            <strong>Les lignes vides sont aussi des lignes.</strong> La première ligne vide est
            gardée et les lignes vides suivantes sont supprimées comme n&apos;importe quelle
            autre répétition. L&apos;entrée <C>a</C>, vide, <C>b</C>, vide, <C>c</C> donne{" "}
            <C>a</C>, vide, <C>b</C>, <C>c</C> : 5 lignes d&apos;origine, 4 uniques, 1 supprimée.
          </Item>
          <Item>
            <strong>Seules des lignes entières sont comparées.</strong> Les virgules, tabulations
            et autres séparateurs à l&apos;intérieur d&apos;une ligne font partie de la ligne.
            Pour dédoublonner une liste séparée par des virgules, placez d&apos;abord un élément
            par ligne.
          </Item>
        </List>
      </Section>

      <Section title="La même tâche en code">
        <P>
          Quand la liste se trouve dans un fichier ou un script, ces commandes gardent la
          première occurrence et l&apos;ordre d&apos;origine, comme cet outil :
        </P>
        <Pre label="JavaScript / TypeScript">{`
const unique = [...new Set(text.split("\\n"))].join("\\n");
`}</Pre>
        <Pre label="Shell (awk)">{`
awk '!seen[$0]++' list.txt            # case-sensitive
awk '!seen[tolower($0)]++' list.txt   # ignore case
`}</Pre>
        <P>
          <C>sort -u</C> supprime aussi les doublons, mais il trie également les lignes, et{" "}
          <C>uniq</C> seul ne supprime que les répétitions qui se suivent.
        </P>
      </Section>

      <Section title="Privé par défaut">
        <P>
          Les lignes sont comparées dans votre navigateur. L&apos;outil n&apos;effectue aucune
          requête réseau avec votre texte et ne le stocke pas, il convient donc aux listes
          d&apos;e-mails, aux listes d&apos;adresses de wallet ou aux lignes de log que vous
          préférez ne pas envoyer en ligne.
        </P>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            <ToolLink id="line-sorter" locale="fr">Triez les lignes</ToolLink> de A à Z ou de Z à
            A une fois la liste dédoublonnée.
          </Item>
          <Item>
            <ToolLink id="list-comparer" locale="fr">Comparez deux listes</ToolLink> pour trouver
            les éléments présents dans l&apos;une mais pas dans l&apos;autre.
          </Item>
          <Item>
            <ToolLink id="word-frequency" locale="fr">Comptez la fréquence des mots</ToolLink>{" "}
            quand vous voulez savoir combien de fois chaque élément se répète, et pas seulement
            supprimer les répétitions.
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="fr">Comparez deux textes</ToolLink> ligne par
            ligne pour voir ce qui a changé.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment supprimer les lignes en double d'une liste ?",
      answer:
        "Collez la liste avec un élément par ligne et cliquez sur Supprimer les doublons. L'outil garde la première occurrence de chaque ligne, supprime les copies suivantes et conserve l'ordre d'origine.",
    },
    {
      question: "La comparaison est-elle sensible à la casse ?",
      answer:
        "Pas par défaut : Apple et apple comptent comme la même ligne, et la première écriture est conservée. Cochez Sensible à la casse pour traiter comme des éléments différents les lignes qui ne diffèrent que par la casse.",
    },
    {
      question: "Pourquoi certains doublons ne sont-ils pas supprimés ?",
      answer:
        "Les lignes doivent correspondre caractère pour caractère, donc un espace final ou initial rend deux lignes différentes. Rognez d'abord les lignes avec un suppresseur d'espaces, puis supprimez à nouveau les doublons.",
    },
    {
      question: "La suppression des doublons change-t-elle l'ordre de mes lignes ?",
      answer:
        "Non. Les lignes restent dans leur ordre d'origine et seules les répétitions suivantes sont supprimées. Triez le résultat séparément si vous en avez besoin trié.",
    },
  ],
};
