import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every diff shown below is asserted against computeWordDiff / computeCharDiff
// in src/tools/__tests__/text-comparer.test.tsx.

export const guide: ToolGuide = {
  heading: "Comparateur de textes : trouver les différences entre deux textes",
  features: [
    "Diff au niveau des mots pour la prose, les e-mails et les contrats",
    "Diff au niveau des caractères pour les identifiants, les hashs et les fautes d'une lettre",
    "Texte ajouté surligné en vert, texte supprimé en rouge et barré",
    "Compteurs d'ajouts, de suppressions et de parties inchangées",
    "Fonctionne dans votre navigateur, sans compte",
  ],
  body: (
    <>
      <Section title="Comparer deux textes en ligne">
        <P>
          Collez le texte original dans la première zone (<strong>Texte original</strong>) et la
          version modifiée dans la seconde (<strong>Texte modifié</strong>), choisissez{" "}
          <strong>Niveau mot</strong> ou <strong>Niveau caractère</strong>, puis cliquez sur{" "}
          <strong>Comparer les textes</strong>. Le résultat fusionne les deux versions en une
          seule : le texte ajouté en vert, le texte supprimé en rouge et barré, et le reste
          inchangé. Au-dessus, trois compteurs indiquent le nombre d&apos;ajouts, de suppressions
          et de parties inchangées.
        </P>
        <P>
          C&apos;est gratuit, sans compte, et la comparaison s&apos;exécute dans votre
          navigateur : l&apos;outil n&apos;envoie ni ne stocke les textes que vous collez.
        </P>
      </Section>

      <Section title="Comment comparer deux textes">
        <List ordered>
          <Item>Collez le texte original dans <strong>Texte original</strong>.</Item>
          <Item>Collez le texte modifié dans <strong>Texte modifié</strong>.</Item>
          <Item>
            Choisissez <strong>Niveau mot</strong> (par défaut) ou{" "}
            <strong>Niveau caractère</strong>.
          </Item>
          <Item>
            Cliquez sur <strong>Comparer les textes</strong>. Si vous changez de mode ensuite,
            cliquez à nouveau pour recalculer.
          </Item>
          <Item>
            Lisez la zone <strong>Différences</strong> (vert pour les ajouts, rouge barré pour les
            suppressions) et les compteurs <strong>Ajouts</strong>, <strong>Suppressions</strong>{" "}
            et <strong>Inchangé</strong>.
          </Item>
        </List>
      </Section>

      <Section title="Diff par mot, par caractère ou par ligne : lequel utiliser">
        <P>
          Le mode détermine ce qui compte comme une unité de changement. Choisissez celui qui
          correspond à la structure de votre texte :
        </P>
        <Table
          caption="Modes de diff et leurs usages idéaux"
          head={["Mode", "Idéal pour", "Exemple"]}
          rows={[
            ["Mot (cet outil)", "Prose, e-mails, contrats, notes de version", <C key="w">brown fox</C>],
            ["Caractère (cet outil)", "Identifiants, hashs, fautes d'une lettre, orthographe", <C key="c">0042 vs 0043</C>],
            [
              <ToolLink key="l" id="diff-viewer" locale="fr">Ligne (Visualiseur de diff)</ToolLink>,
              "Code source, fichiers de configuration, CSV, JSON formaté",
              <C key="l2">one changed line</C>,
            ],
          ]}
        />
        <SubSection title="Mode mot">
          <P>
            Le mode mot découpe le texte en mots et en suites d&apos;espaces, et compare ces
            tokens. Un mot modifié apparaît comme l&apos;ancien mot supprimé et le nouveau mot
            ajouté, ce qui correspond à la façon dont on lit les modifications d&apos;une phrase.
            La ponctuation reste attachée à son mot, donc <C>grey.</C> et <C>gray.</C> sont deux
            mots différents.
          </P>
        </SubSection>
        <SubSection title="Mode caractère">
          <P>
            Le mode caractère compare un caractère à la fois. Utilisez-le quand le changement se
            trouve à l&apos;intérieur d&apos;un mot : une faute de frappe, un chiffre dans un
            numéro de facture, une lettre dans un hash ou une adresse. Sur des phrases entières, il
            peut être bruyant, car il fait aussi correspondre des lettres isolées que deux mots
            différents ont en commun par hasard.
          </P>
        </SubSection>
        <SubSection title="Mode ligne (Visualiseur de diff)">
          <P>
            Cet outil n&apos;a pas de mode ligne. Pour le code et les fichiers de configuration,
            utilisez le{" "}
            <ToolLink id="diff-viewer" locale="fr">diff ligne par ligne avec numéros de ligne</ToolLink> :
            il marque chaque ligne comme ajoutée (+) ou supprimée (-) et numérote les lignes des
            deux versions, ce qu&apos;il vous faut quand un fichier compte des centaines de lignes
            et que seules quelques-unes ont changé.
          </P>
        </SubSection>
      </Section>

      <Section title="Lire le résultat">
        <P>
          Le texte vert n&apos;existe que dans la version modifiée (un ajout). Le texte rouge et
          barré n&apos;existe que dans l&apos;original (une suppression). Tout le reste est
          inchangé et n&apos;apparaît qu&apos;une fois. Quand un mot est remplacé, le mot
          supprimé est affiché en premier, puis le mot ajouté.
        </P>
        <P>
          Voici un exemple détaillé en mode mot. Ci-dessous, <C>[-x-]</C> représente le texte
          rouge barré et <C>{"{+x+}"}</C> le texte vert :
        </P>
        <Pre label="Mode mot">{`
Original: The quick brown fox jumps over the lazy dog.
Modified: The quick red fox jumped over the lazy dog.

Result:   The quick [-brown-]{+red+} fox [-jumps-]{+jumped+} over the lazy dog.
Counters: Additions: 2  Deletions: 2  Unchanged: 15
`}</Pre>
        <P>
          Les compteurs comptent des parties, pas des lignes ni des caractères de texte. En mode
          mot, une partie est un mot ou une suite d&apos;espaces, donc les 15 parties inchangées
          sont 7 mots plus les 8 espaces qui les séparent. En mode caractère, chaque caractère
          est une partie. La même courte paire montre la différence entre les modes :
        </P>
        <Pre label="Mot ou caractère">{`
Original: The colour is grey.
Modified: The color is gray.

Word:      The [-colour-]{+color+} is [-grey.-]{+gray.+}
Character: The colo[-u-]r is gr[-e-]{+a+}y.
`}</Pre>
        <P>
          Le mode mot signale deux mots remplacés (2 ajouts, 2 suppressions). Le mode caractère
          repère les lettres exactes : un <C>u</C> supprimé, un <C>e</C> remplacé par <C>a</C>{" "}
          (1 ajout, 2 suppressions). Pour un identifiant comme <C>INV-2024-0042</C> comparé à{" "}
          <C>INV-2024-0043</C>, le mode caractère affiche <C>INV-2024-004[-2-]{"{+3+}"}</C>.
        </P>
      </Section>

      <Section title="Comparer des fichiers, des listes, du code et des pages web">
        <SubSection title="Deux fichiers texte">
          <P>
            L&apos;outil n&apos;ouvre pas de fichiers. Ouvrez chaque fichier dans un éditeur,
            copiez son contenu et collez-le dans les deux zones. Cela fonctionne pour tout format
            de texte brut : .txt, .md, .csv, logs, sous-titres. Il faut d&apos;abord copier le
            texte des documents Word ou PDF.
          </P>
        </SubSection>
        <SubSection title="Deux listes (l'ordre n'a pas d'importance)">
          <P>
            Un diff de texte tient compte de l&apos;ordre : les mêmes éléments dans un ordre
            différent apparaissent comme des changements. Pour savoir quels e-mails, SKU ou
            adresses manquent dans une liste, utilisez plutôt{" "}
            <ToolLink id="list-comparer" locale="fr">comparer deux listes</ToolLink>. Il renvoie
            les éléments présents uniquement dans la liste 1, uniquement dans la liste 2 et dans
            les deux.
          </P>
        </SubSection>
        <SubSection title="Code et fichiers de configuration">
          <P>
            Le code est organisé en lignes, donc un diff par ligne est plus facile à relire.
            Utilisez le <ToolLink id="diff-viewer" locale="fr">Visualiseur de diff</ToolLink>. Pour
            les smart contracts compilés, le{" "}
            <ToolLink id="bytecode-differ" locale="fr">Comparateur de bytecode</ToolLink> compare le
            bytecode EVM et sépare les métadonnées du compilateur en fin de code, qui diffèrent
            souvent même quand la logique est identique.
          </P>
        </SubSection>
        <SubSection title="Deux pages web">
          <P>
            L&apos;outil ne récupère pas d&apos;URL. Copiez le texte visible de chaque page (ou
            son code source, si le balisage vous intéresse) et collez les deux versions. Copier le
            code source de deux déploiements est un moyen rapide de repérer une balise meta ou un
            script modifié.
          </P>
        </SubSection>
        <SubSection title="JSON et XML">
          <P>
            Deux documents JSON ou XML contenant les mêmes données peuvent ne différer que par les
            espaces et les sauts de ligne. Passez d&apos;abord les deux dans le{" "}
            <ToolLink id="json-formatter" locale="fr">formateur JSON</ToolLink> ou le{" "}
            <ToolLink id="xml-formatter" locale="fr">formateur XML</ToolLink> pour qu&apos;ils
            partagent la même mise en forme, puis comparez la sortie formatée, idéalement ligne
            par ligne dans le Visualiseur de diff.
          </P>
        </SubSection>
      </Section>

      <Section title="Privé par conception : traité dans votre navigateur">
        <P>
          La comparaison est du JavaScript simple qui s&apos;exécute dans la page. L&apos;outil
          n&apos;effectue aucune requête réseau avec votre texte, ne l&apos;enregistre pas et ne
          crée pas de liens de partage, donc les brouillons, les contrats ou les données clients
          que vous collez ne sont ni envoyés à l&apos;outil ni stockés par lui. Il n&apos;y a pas
          de connexion et rien à installer. Fermer ou recharger l&apos;onglet vide les deux
          zones.
        </P>
      </Section>

      <Section title="Comment fonctionne la comparaison">
        <P>
          L&apos;outil calcule la{" "}
          <Ext href="https://en.wikipedia.org/wiki/Longest_common_subsequence_problem">
            plus longue sous-séquence commune
          </Ext>{" "}
          (LCS) des deux listes de tokens : les mots et les suites d&apos;espaces en mode mot,
          les caractères en mode caractère. Les tokens de cette sous-séquence commune sont
          inchangés. Les tokens de l&apos;original qui n&apos;y figurent pas sont des
          suppressions, et les tokens du texte modifié qui n&apos;y figurent pas sont des ajouts.
          C&apos;est la même idée que celle de l&apos;utilitaire classique{" "}
          <Ext href="https://en.wikipedia.org/wiki/Diff">diff</Ext>, appliquée aux mots ou aux
          caractères au lieu des lignes. La correspondance est exacte, donc la casse et les
          espaces comptent.
        </P>
      </Section>

      <Section title="Limites à connaître">
        <List>
          <Item>
            <strong>Taille.</strong> La LCS remplit un tableau avec une cellule par paire de
            tokens, donc le travail croît avec le produit des deux longueurs. Deux textes de
            5 000 caractères en mode caractère représentent environ 25 millions de cellules. Des
            pages de texte ne posent pas de problème ; les très grandes entrées deviennent lentes
            et peuvent figer l&apos;onglet. Le mode mot gère des textes plus longs que le mode
            caractère.
          </Item>
          <Item>
            <strong>Pas d&apos;options pour ignorer.</strong> Il n&apos;y a pas d&apos;option pour
            ignorer la casse ou les espaces : <C>Hello</C> et <C>hello</C> diffèrent, tout comme
            un et deux espaces. Normalisez d&apos;abord les deux textes avec le{" "}
            <ToolLink id="case-converter" locale="fr">convertisseur de casse</ToolLink> ou le{" "}
            <ToolLink id="whitespace-remover" locale="fr">suppresseur d&apos;espaces</ToolLink>.
          </Item>
          <Item>
            <strong>Ni fusion ni sauvegarde.</strong> L&apos;outil montre les différences ; il ne
            fusionne pas les versions, ne conserve pas d&apos;historique et ne crée pas de liens
            vers une comparaison.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment comparer deux textes en ligne ?",
      answer:
        "Collez l'original dans Texte original et la version modifiée dans Texte modifié, choisissez Niveau mot ou Niveau caractère, puis cliquez sur Comparer les textes. Le texte ajouté apparaît en vert, le texte supprimé en rouge et barré, et des compteurs indiquent le nombre d'ajouts, de suppressions et de parties inchangées.",
    },
    {
      question: "Mon texte est-il envoyé ou stocké quand je le compare ?",
      answer:
        "Non. La comparaison s'exécute en JavaScript dans votre navigateur. L'outil n'envoie pas votre texte à un serveur, ne l'enregistre pas et ne crée aucun lien de partage.",
    },
    {
      question: "Quelle est la différence entre la comparaison par mot et par caractère ?",
      answer:
        "Le mode mot compare des mots entiers, donc un mot modifié apparaît comme un mot supprimé et un mot ajouté. Le mode caractère compare des caractères isolés et repère une lettre ou un chiffre modifié, ce qui convient aux identifiants, aux hashs et aux fautes de frappe, mais il est plus bruyant sur de la prose.",
    },
    {
      question: "Puis-je comparer deux fichiers en ligne ?",
      answer:
        "Oui, en collant leur contenu : ouvrez chaque fichier, copiez le texte et collez-le dans les deux zones. L'outil n'envoie ni n'ouvre lui-même de fichiers. Pour le code ou les fichiers de configuration, le Visualiseur de diff affiche un diff ligne par ligne avec numéros de ligne.",
    },
    {
      question: "Comment comparer deux listes et trouver les éléments manquants ?",
      answer:
        "Utilisez le Comparateur de listes, qui ignore l'ordre et renvoie les éléments présents uniquement dans la liste 1, uniquement dans la liste 2 et dans les deux. Un diff de texte tient compte de l'ordre, donc il signale les éléments réordonnés comme des changements.",
    },
    {
      question: "Puis-je comparer deux pages web ?",
      answer:
        "Pas par URL : l'outil ne récupère pas les pages. Copiez le texte visible ou le code source de chaque page et collez les deux versions pour voir ce qui a changé.",
    },
    {
      question: "Y a-t-il une limite de taille ?",
      answer:
        "Il n'y a pas de limite fixe, mais la comparaison construit dans votre navigateur un tableau dont la taille est le produit des deux longueurs d'entrée. Des pages de texte se comparent rapidement ; les entrées très longues, surtout en mode caractère, deviennent lentes et peuvent figer l'onglet.",
    },
    {
      question: "L'outil ignore-t-il la casse ou les espaces en trop ?",
      answer:
        "Non. La correspondance est exacte, donc un changement de casse ou du nombre d'espaces compte comme une différence. Normalisez d'abord les deux textes avec le convertisseur de casse ou le suppresseur d'espaces si ces changements n'ont pas d'importance pour vous.",
    },
  ],
};
