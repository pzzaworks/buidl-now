import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every diff, row and counter below is asserted against the tool in
// src/tools/__tests__/diff-viewer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Visualiseur de diff : comparer deux textes ligne par ligne",
  features: [
    "Diff ligne par ligne avec les numéros de ligne des deux versions",
    "Diff mot par mot avec surlignage dans le texte",
    "Compteurs d'ajouts, de suppressions et d'éléments inchangés",
    "Inversez le texte original et le texte modifié en un clic",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Comparer deux versions d'un texte">
        <P>
          Collez l&apos;ancienne version dans <strong>Texte original</strong> et la nouvelle dans{" "}
          <strong>Texte modifié</strong>. Sous <strong>Mode de comparaison</strong>, gardez{" "}
          <strong>Ligne par ligne</strong> (par défaut) ou choisissez{" "}
          <strong>Mot par mot</strong>, puis appuyez sur <strong>Comparer</strong>.{" "}
          <strong>Inverser</strong> échange les deux entrées et <strong>Réinitialiser</strong>{" "}
          efface tout. Une fois un résultat affiché, <strong>Inverser</strong> et les boutons de
          mode le recalculent immédiatement, de sorte qu&apos;il correspond toujours aux entrées
          et au mode sélectionné.
        </P>
        <P>
          Le résultat comporte deux parties. <strong>Statistiques</strong> compte les ajouts, les
          suppressions et les éléments inchangés (des lignes en mode ligne, des mots en mode
          mot). <strong>Différences</strong> affiche la vue fusionnée : le contenu ajouté en
          vert, le contenu supprimé en rouge, le reste tel quel.
        </P>
        <P>
          En mode ligne, chaque rangée a quatre colonnes : le numéro de ligne dans l&apos;original,
          le numéro de ligne dans le texte modifié, un marqueur <C>+</C> ou <C>-</C>, et la ligne
          elle-même. Voici un petit fichier de configuration dont une valeur a changé et auquel
          une ligne a été ajoutée à la fin :
        </P>
        <Table
          caption="Diff ligne par ligne de deux fichiers de configuration"
          head={["Original", "Modifié", "", "Ligne"]}
          rows={[
            ["1", "1", "", <C key="l">host=localhost</C>],
            ["2", "", "-", <C key="l">port=8080</C>],
            ["", "2", "+", <C key="l">port=9090</C>],
            ["3", "3", "", <C key="l">debug=true</C>],
            ["", "4", "+", <C key="l">log=info</C>],
          ]}
        />
        <P>
          Les statistiques de cette paire indiquent <strong>Ajouts : 2</strong>,{" "}
          <strong>Suppressions : 1</strong>, <strong>Inchangé : 2</strong>.
        </P>
      </Section>

      <Section title="Comment le diff est calculé">
        <P>
          L&apos;outil cherche la{" "}
          <Ext href="https://en.wikipedia.org/wiki/Longest_common_subsequence">
            plus longue sous-séquence commune
          </Ext>{" "}
          (LCS) des deux entrées : le plus grand ensemble de lignes (ou de jetons) présentes dans
          les deux, dans le même ordre. Tout ce qui, dans l&apos;original, n&apos;en fait pas
          partie est une suppression, et tout ce qui, dans le texte modifié, n&apos;en fait pas
          partie est un ajout. C&apos;est la même idée que celle du classique{" "}
          <Ext href="https://www.gnu.org/software/diffutils/manual/diffutils.html">diff</Ext>{" "}
          d&apos;Unix.
        </P>
        <P>Quelques conséquences à connaître pour lire le résultat :</P>
        <List>
          <Item>
            Il n&apos;existe pas de type « ligne modifiée ». Une ligne qui a changé apparaît comme
            une ligne supprimée suivie d&apos;une ligne ajoutée, comme <C>port=8080</C> et{" "}
            <C>port=9090</C> ci-dessus.
          </Item>
          <Item>
            Les lignes sont comparées comme des chaînes exactes. La casse, l&apos;indentation et
            les espaces en fin de ligne comptent tous, donc <C>x</C> et <C>x</C> suivi de deux
            espaces donnent une suppression et un ajout.
          </Item>
          <Item>
            La table LCS a une cellule par paire de lignes, donc le travail croît avec le produit
            des deux nombres de lignes. Des fichiers de quelques milliers de lignes ne posent pas
            de problème ; de très gros fichiers ralentissent la page.
          </Item>
        </List>
      </Section>

      <Section title="Ligne par ligne ou mot par mot">
        <P>
          <strong>Ligne par ligne</strong> convient au code, aux fichiers de configuration, au
          CSV et à tout ce dont l&apos;unité de changement est la ligne. Vous obtenez les numéros
          de ligne des deux côtés, ce qui permet de retrouver facilement un changement dans votre
          éditeur.
        </P>
        <P>
          <strong>Mot par mot</strong> découpe les deux textes sur les suites d&apos;espaces et
          compare les jetons obtenus : il convient donc à la prose, aux messages de commit et aux
          longues lignes uniques. Le résultat est un seul bloc de texte : les mots supprimés en
          rouge et barrés, les mots ajoutés en vert. Comparer <C>the quick brown fox</C> avec{" "}
          <C>the quick red fox</C> marque <C>brown</C> comme supprimé et <C>red</C> comme ajouté.
        </P>
        <P>
          Les statistiques ne comptent que les mots. Cet exemple indique{" "}
          <strong>Ajouts : 1</strong>, <strong>Suppressions : 1</strong> et{" "}
          <strong>Inchangé : 3</strong> : <C>the</C>, <C>quick</C> et <C>fox</C>. Les espaces
          entre les mots sont tout de même comparés et conservés dans le résultat : un simple
          changement d&apos;espacement est donc surligné, mais n&apos;ajoute rien aux compteurs.{" "}
          <C>a</C> et <C>b</C> séparés par une espace, face aux mêmes mots séparés par deux
          espaces, donnent 0 ajout, 0 suppression et 2 inchangés. Le mode mot n&apos;affiche pas
          de numéros de ligne. Pour des différences au niveau des caractères, comme une seule
          lettre erronée dans un hash ou un identifiant, utilisez le{" "}
          <ToolLink id="text-comparer" locale="fr">Comparateur de textes</ToolLink> dans son mode
          caractère.
        </P>
      </Section>

      <Section title="Cas limites et surprises">
        <List>
          <Item>
            <strong>Saut de ligne final.</strong> L&apos;entrée est découpée sur les sauts de
            ligne, donc un texte qui se termine par un saut de ligne a une dernière ligne vide en
            plus. Comparer <C>a</C>, <C>b</C> plus un saut de ligne final aux deux mêmes lignes
            sans celui-ci donne une suppression : une ligne 3 vide.
          </Item>
          <Item>
            <strong>Un côté vide.</strong> Une zone vide n&apos;a aucune ligne. Avec un original
            vide et <C>hello</C> comme texte modifié, vous obtenez un seul ajout et rien
            d&apos;autre.
          </Item>
          <Item>
            <strong>Fins de ligne.</strong> Les navigateurs normalisent en LF les sauts de ligne
            d&apos;une zone de texte : un fichier avec des fins de ligne Windows CRLF et le même
            fichier avec des fins de ligne Unix LF sont donc considérés comme identiques. Pour
            vérifier les fins de ligne, utilisez <C>git diff</C> ou <C>file</C> en ligne de
            commande.
          </Item>
          <Item>
            <strong>Modifier après une comparaison.</strong> Saisir du texte dans l&apos;une ou
            l&apos;autre zone ne met pas le résultat à jour ; appuyez de nouveau sur{" "}
            <strong>Comparer</strong>. <strong>Inverser</strong> et les boutons de mode, eux, le
            mettent à jour : inverser <C>a</C> face à <C>a</C>, <C>b</C> transforme un ajout en
            une suppression.
          </Item>
          <Item>
            <strong>Bruit dû au formatage.</strong> Un JSON reformaté ou des lignes réordonnées
            apparaissent comme de gros changements. Formatez d&apos;abord les deux côtés de la même
            façon avec le <ToolLink id="json-formatter" locale="fr">formateur JSON</ToolLink>,
            supprimez les espaces parasites avec le{" "}
            <ToolLink id="whitespace-remover" locale="fr">Suppresseur d&apos;espaces</ToolLink>, ou
            triez les deux listes avec le{" "}
            <ToolLink id="line-sorter" locale="fr">Trieur de lignes</ToolLink> quand l&apos;ordre
            n&apos;a pas d&apos;importance.
          </Item>
        </List>
      </Section>

      <Section title="Le même diff en ligne de commande">
        <P>
          La vue ligne contient les mêmes informations qu&apos;un{" "}
          <Ext href="https://www.gnu.org/software/diffutils/manual/html_node/Unified-Format.html">
            diff unifié
          </Ext>
          . Pour l&apos;exemple de configuration ci-dessus, <C>diff -u a.conf b.conf</C> affiche
          ce bloc après ses deux lignes d&apos;en-tête de fichier :
        </P>
        <Pre label="diff -u">{`
@@ -1,3 +1,4 @@
 host=localhost
-port=8080
+port=9090
 debug=true
+log=info
`}</Pre>
        <P>
          Git peut comparer deux fichiers quelconques, suivis ou non, avec <C>--no-index</C>, et{" "}
          <Ext href="https://git-scm.com/docs/git-diff">--word-diff</Ext> donne la vue par mots
          dans un terminal :
        </P>
        <Pre label="git diff --no-index --word-diff a.conf b.conf">{`
host=localhost
[-port=8080-]{+port=9090+}
debug=true
{+log=info+}
`}</Pre>
      </Section>

      <Section title="Confidentialité et outils associés">
        <P>
          La comparaison s&apos;exécute entièrement dans votre navigateur. Les textes que vous
          collez ne sont ni envoyés ni enregistrés : vous pouvez donc comparer des fichiers de
          configuration privés ou des brouillons non publiés.
        </P>
        <P>
          Pour comparer deux listes comme des ensembles (éléments uniquement dans A, uniquement
          dans B, ou dans les deux), utilisez le{" "}
          <ToolLink id="list-comparer" locale="fr">Comparateur de listes</ToolLink>. Pour les
          smart contracts déployés, le{" "}
          <ToolLink id="bytecode-differ" locale="fr">Comparateur de bytecode</ToolLink> compare le
          code compilé.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment comparer deux textes et voir ce qui a changé ?",
      answer:
        "Collez l'ancienne version dans Texte original et la nouvelle dans Texte modifié, choisissez Ligne par ligne ou Mot par mot, puis appuyez sur Comparer. Les lignes ou mots supprimés apparaissent en rouge, les ajouts en vert, et l'encadré Statistiques compte les ajouts, les suppressions et les éléments inchangés.",
    },
    {
      question: "Pourquoi une ligne modifiée apparaît-elle comme une suppression et un ajout ?",
      answer:
        "Le diff est construit à partir de la plus longue sous-séquence commune des deux textes, et deux lignes correspondent exactement ou pas du tout. Une ligne qui a changé ne figure pas dans les deux textes, elle est donc listée comme supprimée de l'original et ajoutée dans le texte modifié.",
    },
    {
      question: "Dois-je utiliser le mode ligne ou le mode mot ?",
      answer:
        "Utilisez Ligne par ligne pour le code, les fichiers de configuration et les données, quand vous voulez les numéros de ligne des deux versions. Utilisez Mot par mot pour la prose ou les longues lignes uniques, où le changement d'un seul mot marquerait sinon toute la ligne comme différente.",
    },
    {
      question: "Pourquoi le diff affiche-t-il une ligne vide comme supprimée ?",
      answer:
        "Le texte est découpé sur les sauts de ligne, donc un texte qui se termine par un saut de ligne a une dernière ligne vide que l'autre version n'a peut-être pas. Supprimez le saut de ligne final d'un côté, ou ignorez cette rangée.",
    },
    {
      question: "Mon texte est-il envoyé à un serveur ?",
      answer:
        "Non. Le diff est calculé dans votre navigateur et les textes ne sont ni envoyés ni enregistrés.",
    },
  ],
};
