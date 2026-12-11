import type { ToolGuide } from "@/guides/types";
import { C, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { wordFrequencySample } from "@/guides/en/word-frequency";

// The sample text and every count and percentage below are asserted in
// src/tools/__tests__/word-frequency-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Compteur de fréquence des mots",
  features: [
    "Compte le nombre d'occurrences de chaque mot pendant la saisie",
    "Liste classée avec nombres, pourcentages et barres",
    "Filtre facultatif de 119 mots vides anglais courants",
    "Insensible à la casse par défaut, avec une option sensible à la casse",
    "Filtre de longueur minimale des mots",
    "Fonctionne avec les lettres accentuées et n'importe quelle écriture",
    "Affiche les 1 à 500 mots les plus fréquents",
  ],
  body: (
    <>
      <Section title="Compter la fréquence des mots">
        <P>
          Collez du texte dans <strong>Entrée de texte</strong>. Les décomptes se mettent à jour
          pendant la saisie. Deux blocs affichent <strong>Total des mots</strong> et{" "}
          <strong>Mots uniques</strong>, et la liste <strong>Fréquence des mots</strong> classe les
          mots du plus fréquent au moins fréquent, chacun avec son nombre d&apos;occurrences, sa
          part du total et une barre proportionnelle au mot le plus fréquent.
        </P>
        <P>Quatre réglages déterminent le résultat :</P>
        <List>
          <Item>
            <strong>Afficher les N premiers mots</strong> : le nombre de lignes à lister, 25
            par défaut, jusqu&apos;à 500. Les totaux au-dessus couvrent toujours tous les mots.
          </Item>
          <Item>
            <strong>Longueur minimale des mots</strong> : ignore les mots plus courts que
            cette valeur, 1 par défaut.
          </Item>
          <Item>
            <strong>Ignorer les mots courants (le, et, est, etc.)</strong>, activé par
            défaut : exclut 119 mots vides anglais courants.
          </Item>
          <Item>
            <strong>Sensible à la casse</strong>, désactivé par défaut : lorsqu&apos;il est
            désactivé, <C>Cat</C> et <C>cat</C> sont comptés ensemble et listés en minuscules.
            Lorsqu&apos;il est activé, ils sont comptés séparément et listés tels qu&apos;écrits.
          </Item>
        </List>
      </Section>

      <Section title="Un exemple détaillé">
        <Pre label="Texte">{wordFrequencySample}</Pre>
        <P>Avec les réglages par défaut, on obtient 16 mots au total et 12 mots uniques :</P>
        <Table
          caption="Mots les plus fréquents avec les réglages par défaut"
          head={["Rang", "Mot", "Nombre", "Part"]}
          rows={[
            ["1", <C key="w">cat</C>, "2", "12.5%"],
            ["2", <C key="w">hat</C>, "2", "12.5%"],
            ["3", <C key="w">cats</C>, "2", "12.5%"],
            ["4", <C key="w">42</C>, "2", "12.5%"],
            ["5", <C key="w">sat</C>, "1", "6.3%"],
            ["6", <C key="w">mat</C>, "1", "6.3%"],
            ["7", <C key="w">cat&apos;s</C>, "1", "6.3%"],
          ]}
        />
        <P>Cet exemple illustre plusieurs points sur la façon dont les mots sont comptés :</P>
        <List>
          <Item>
            <strong>Les pourcentages portent sur les mots comptés.</strong> Les mots vides sont
            retirés en premier, donc 2 sur 16 donne 12,5 %. Décochez l&apos;option des mots
            vides et <C>the</C> prend la première place avec 5 mots sur 26, soit 19,2 %.
          </Item>
          <Item>
            <strong>Les ex aequo gardent l&apos;ordre de première apparition.</strong>{" "}
            <C>cat</C>, <C>hat</C>, <C>cats</C> et <C>42</C> apparaissent tous deux fois et sont
            listés dans l&apos;ordre où ils apparaissent pour la première fois.
          </Item>
          <Item>
            <strong>Il n&apos;y a pas de racinisation.</strong> <C>cat</C>, <C>cats</C> et{" "}
            <C>cat&apos;s</C> sont trois mots différents, tout comme <C>hat</C> et <C>hats</C>.
          </Item>
          <Item>
            <strong>Les nombres comptent comme des mots</strong>, donc <C>42</C> apparaît dans la
            liste. Montez la longueur minimale des mots à 4 et il ne reste que <C>cats</C> (2),{" "}
            <C>cat&apos;s</C>, <C>cat-lovers</C>, <C>rule</C> et <C>hats</C> : 6 mots, dont 5
            uniques.
          </Item>
        </List>
      </Section>

      <Section title="Comment les mots sont découpés">
        <P>
          Les mots sont repérés grâce à la segmentation en mots Unicode, les mêmes règles que
          celles qu&apos;utilisent les navigateurs pour sélectionner un mot lors d&apos;un double
          clic. Les lettres et les chiffres de n&apos;importe quelle écriture font partie d&apos;un
          mot, et le reste sert de séparateur. Par conséquent :
        </P>
        <List>
          <Item>
            Les contractions et les possessifs restent entiers : <C>cat&apos;s</C>,{" "}
            <C>don&apos;t</C>.
          </Item>
          <Item>
            Les mots composés avec trait d&apos;union restent entiers : <C>Cat-lovers</C>{" "}
            forme un seul mot, listé sous la forme <C>cat-lovers</C>.
          </Item>
          <Item>
            La ponctuation, comme les virgules, les points, les deux-points et les guillemets
            doubles, ne reste jamais collée à un mot.
          </Item>
          <Item>
            <strong>Les lettres accentuées et les autres écritures font partie du mot.</strong>{" "}
            <C>Café naïve résumé café</C> donne <C>café</C> (2), <C>naïve</C> et <C>résumé</C>, et{" "}
            <C>Привет мир, привет</C> donne <C>привет</C> (2) et <C>мир</C>. Un accent saisi sous
            forme de signe diacritique combinant séparé compte comme le même mot que la lettre
            précomposée.
          </Item>
        </List>
      </Section>

      <Section title="Mots vides et casse">
        <P>
          Les mots vides sont des mots courts et fréquents comme les articles, les pronoms, les
          prépositions et les verbes auxiliaires (<C>the</C>, <C>and</C>, <C>is</C>, <C>of</C>,{" "}
          <C>you</C>, <C>would</C>). Les filtrer fait remonter en tête les mots qui portent le
          sujet d&apos;un texte, ce qui est généralement le but pour vérifier des mots-clés ou
          analyser un contenu. La liste est uniquement en anglais.
        </P>
        <P>
          Les mots vides sont reconnus sans tenir compte de la casse, même lorsque{" "}
          <strong>Sensible à la casse</strong> est activé, donc un <C>The</C> avec majuscule en
          début de phrase est filtré comme <C>the</C>. Dans l&apos;exemple ci-dessus, le mode
          sensible à la casse compte toujours 16 mots, dont 12 uniques ; la seule différence
          est que <C>Cat-lovers</C> garde sa majuscule. Activez la sensibilité à la casse lorsque
          vous devez distinguer des noms propres ou des acronymes des mots ordinaires.
        </P>
      </Section>

      <Section title="À quoi ça sert">
        <List>
          <Item>Repérer les mots trop utilisés dans un brouillon, un README ou des notes de version.</Item>
          <Item>Vérifier les termes qu&apos;une landing page ou un article met réellement en avant.</Item>
          <Item>
            Trouver les valeurs les plus courantes dans une colonne collée, comme des codes de
            statut, des tags ou des noms d&apos;événements.
          </Item>
        </List>
        <P>
          Tout s&apos;exécute dans votre navigateur pendant la saisie ; le texte n&apos;est
          envoyé nulle part ni stocké.
        </P>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            <ToolLink id="text-analyzer" locale="fr">Analyseur de texte</ToolLink> pour compter les
            caractères, les mots, les phrases et les lignes.
          </Item>
          <Item>
            <ToolLink id="remove-duplicates" locale="fr">Supprimez les lignes en double</ToolLink>{" "}
            pour obtenir les valeurs distinctes d&apos;une liste.
          </Item>
          <Item>
            <ToolLink id="line-sorter" locale="fr">Triez les lignes</ToolLink> de A à Z ou de Z à A.
          </Item>
          <Item>
            <ToolLink id="case-converter" locale="fr">Convertissez la casse du texte</ToolLink>{" "}
            avant de compter, si vous voulez des décomptes sensibles à la casse sur un texte à la
            casse homogène.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment compter le nombre d'apparitions de chaque mot ?",
      answer:
        "Collez le texte dans la zone de saisie. L'outil liste chaque mot avec son nombre d'occurrences et son pourcentage du total, du plus fréquent au moins fréquent, et se met à jour pendant la saisie.",
    },
    {
      question: "Que sont les mots vides ?",
      answer:
        "Les mots vides sont des mots très courants comme the, and, is et of. Avec l'option Ignorer les mots courants activée, 119 mots vides anglais sont exclus des décomptes et des pourcentages pour que les mots porteurs de sens ressortent.",
    },
    {
      question: "Cat et cats sont-ils comptés comme le même mot ?",
      answer:
        "Non. L'outil ne racinise pas les mots, donc les formes au singulier et au pluriel, les possessifs comme cat's et les autres variantes sont comptés séparément.",
    },
    {
      question: "Le compteur de mots fonctionne-t-il avec les lettres accentuées ?",
      answer:
        "Oui. Les mots sont repérés grâce à la segmentation en mots Unicode, donc café, naïve et les mots en cyrillique, en grec ou dans d'autres écritures sont comptés entiers. La liste des mots vides est uniquement en anglais.",
    },
  ],
};
