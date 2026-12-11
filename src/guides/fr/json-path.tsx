import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every path, result and message below is asserted in
// src/tools/__tests__/json-path-guide.test.tsx (the parser message as produced by V8).

export const guide: ToolGuide = {
  heading: "Chercheur de chemin JSON : extraire des valeurs avec JSONPath",
  features: [
    "Notation pointée et notation entre crochets pour les propriétés",
    "Index de tableau, y compris des index négatifs à partir de la fin",
    "Jokers pour chaque élément ou propriété",
    "Descente récursive avec ..",
    "Tranches de tableau avec [start:end:step] et unions comme [0,2]",
    "Expressions de filtre et fonctions RFC 9535, comme [?@.price < 10]",
    "Erreurs claires pour les chemins invalides au lieu d'un résultat vide",
    "Nombre de correspondances et résultats en JSON formaté",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Extraire des valeurs d'un JSON">
        <P>
          Collez un document dans <strong>Données JSON</strong>, saisissez une expression dans{" "}
          <strong>Expression de chemin</strong> et cliquez sur <strong>Extraire les valeurs</strong>.
          L&apos;outil indique combien de valeurs correspondent, par exemple{" "}
          <strong>3 correspondances trouvées</strong>, et les affiche sous{" "}
          <strong>Valeurs extraites</strong> avec un bouton de copie. Une correspondance unique est
          affichée comme la valeur elle-même ; plusieurs sont affichées sous forme de tableau JSON.{" "}
          <strong>Réinitialiser</strong> efface tout.
        </P>
        <P>Les exemples de cette page utilisent tous ce document :</P>
        <Pre label="Données JSON">{`
{
  "store": {
    "books": [
      { "title": "Dune", "author": "Frank Herbert", "price": 9.99 },
      { "title": "Neuromancer", "author": "William Gibson", "price": 7.5 },
      { "title": "Snow Crash", "author": "Neal Stephenson", "price": 12 }
    ],
    "bicycle": { "color": "red", "price": 19.95 }
  }
}
`}</Pre>
        <Pre label="$.store.books[*].title">{`
[
  "Dune",
  "Neuromancer",
  "Snow Crash"
]
`}</Pre>
      </Section>

      <Section title="Syntaxe de chemin prise en charge">
        <P>
          JSONPath est né d&apos;une proposition informelle de Stefan Goessner et a été standardisé
          dans <Ext href="https://www.rfc-editor.org/rfc/rfc9535">RFC 9535</Ext>. L&apos;outil évalue
          les chemins avec <Ext href="https://github.com/jg-rp/json-p3">json-p3</Ext>, une
          implémentation du standard complet, y compris les unions, les tranches avec un pas, les
          filtres et les fonctions de filtre standard :
        </P>
        <Table
          caption="Syntaxe JSONPath, avec les résultats pour le document d'exemple"
          head={["Syntaxe", "Signification", "Exemple", "Résultat"]}
          rows={[
            [<C key="s">$</C>, "La racine ; facultative au début", <C key="e">$</C>, "Le document entier"],
            [<C key="s">.name</C>, "Une propriété", <C key="e">store.bicycle.color</C>, <C key="r">&quot;red&quot;</C>],
            [<C key="s">[&apos;name&apos;]</C>, "Une propriété en notation entre crochets", <C key="e">$[&apos;store&apos;][&apos;bicycle&apos;].color</C>, <C key="r">&quot;red&quot;</C>],
            [<C key="s">[n]</C>, "Un élément de tableau, compté à partir de 0", <C key="e">$.store.books[0].title</C>, <C key="r">&quot;Dune&quot;</C>],
            [<C key="s">[-n]</C>, "Un élément compté à partir de la fin", <C key="e">$.store.books[-1].title</C>, <C key="r">&quot;Snow Crash&quot;</C>],
            [<C key="s">[*]</C>, "Chaque élément ou valeur de propriété", <C key="e">$.store.books[*].title</C>, "3 correspondances"],
            [<C key="s">[start:end]</C>, "Une tranche ; end est exclu", <C key="e">$.store.books[0:2].title</C>, <C key="r">Dune, Neuromancer</C>],
            [<C key="s">[start:]</C>, "Une tranche jusqu'à la fin", <C key="e">$.store.books[-2:].title</C>, <C key="r">Neuromancer, Snow Crash</C>],
            [<C key="s">[start:end:step]</C>, "Une tranche qui prend un élément tous les step", <C key="e">$.store.books[0:3:2].title</C>, <C key="r">Dune, Snow Crash</C>],
            [<C key="s">[::-1]</C>, "Un pas négatif parcourt à l'envers", <C key="e">$.store.books[::-1].title</C>, <C key="r">Snow Crash, Neuromancer, Dune</C>],
            [<C key="s">[a,b]</C>, "Une union de plusieurs sélecteurs", <C key="e">$.store.books[0,2].title</C>, <C key="r">Dune, Snow Crash</C>],
            [<C key="s">[&apos;a&apos;,&apos;b&apos;]</C>, "Une union de propriétés", <C key="e">$.store.bicycle[&apos;color&apos;,&apos;price&apos;]</C>, <C key="r">&quot;red&quot;, 19.95</C>],
            [<C key="s">..name</C>, "La propriété à n'importe quelle profondeur", <C key="e">$..price</C>, <C key="r">9.99, 7.5, 12, 19.95</C>],
            [<C key="s">[?filter]</C>, "Les éléments pour lesquels le filtre est vrai", <C key="e">$.store.books[?@.price &lt; 10].title</C>, <C key="r">Dune, Neuromancer</C>],
          ]}
        />
        <P>
          Utilisez la notation entre crochets pour les clés qui contiennent des points, des espaces
          ou d&apos;autres caractères qui termineraient sinon le nom, comme{" "}
          <C>$[&apos;content-type&apos;]</C>. La descente récursive liste <C>$..price</C> sous la
          forme des trois prix des livres suivis de celui du vélo.
        </P>
      </Section>

      <Section title="Expressions de filtre">
        <P>
          Un filtre conserve les éléments du tableau, ou les valeurs des membres d&apos;un objet,
          pour lesquels sa condition est vraie. Dans le filtre, <C>@</C> est l&apos;élément testé.
          Les conditions comparent avec <C>==</C>, <C>!=</C>, <C>&lt;</C>, <C>&lt;=</C>,{" "}
          <C>&gt;</C> et <C>&gt;=</C>, se combinent avec <C>&amp;&amp;</C>, <C>||</C> et <C>!</C>,
          et peuvent être entourées de parenthèses, donc l&apos;ancienne forme{" "}
          <C>[?(@.price &lt; 10)]</C> fonctionne aussi.
        </P>
        <Table
          caption="Exemples de filtres sur le document d'exemple"
          head={["Chemin", "Résultat"]}
          rows={[
            [<C key="p">$.store.books[?@.price &lt; 10].title</C>, <C key="r">Dune, Neuromancer</C>],
            [<C key="p">$.store.books[?@.price &lt; 10 &amp;&amp; @.author == &apos;Frank Herbert&apos;].title</C>, <C key="r">&quot;Dune&quot;</C>],
            [<C key="p">$.store.books[?length(@.title) &gt; 5].title</C>, <C key="r">Neuromancer, Snow Crash</C>],
            [<C key="p">$.store.books[?match(@.author, &apos;N.*&apos;)].title</C>, <C key="r">&quot;Snow Crash&quot;</C>],
            [<C key="p">$..[?@.price &gt; 15]</C>, <C key="r">{`{ "color": "red", "price": 19.95 }`}</C>],
          ]}
        />
        <P>
          Les fonctions standard sont <C>length()</C>, <C>count()</C>, <C>match()</C> (toute la
          chaîne doit correspondre à l&apos;expression régulière), <C>search()</C> (n&apos;importe
          quelle partie peut correspondre) et <C>value()</C>. Les expressions JavaScript ne sont pas
          évaluées, donc un chemin ne peut pas exécuter de code dans la page.
        </P>
      </Section>

      <Section title="Erreurs et résultats vides">
        <P>
          Un chemin qui ne respecte pas RFC 9535 est refusé avec{" "}
          <strong>Expression de chemin invalide :</strong> et la raison, au lieu de ne rien renvoyer
          en silence. La notation pointée pour les index de tableau en est un exemple ; écrivez{" "}
          <C>$.store.books[0]</C> au lieu de <C>$.store.books.0</C>, qui affiche :
        </P>
        <Pre label="Erreur">{`Expression de chemin invalide : expected a shorthand selector, found INTEGER LITERAL ("0")`}</Pre>
        <P>
          Les fonctions inconnues comme <C>first()</C> donnent « unknown function
          &apos;first&apos; », et une fonction utilisée là où une réponse vraie ou fausse est
          attendue, comme <C>[?count(@.price)]</C>, donne « result of count() must be compared ».
        </P>
        <P>
          Le JSON est analysé avec <C>JSON.parse</C> du navigateur, donc une entrée invalide affiche
          le message propre au parseur. Des guillemets simples, par exemple, donnent ceci dans les
          navigateurs basés sur Chromium :
        </P>
        <Pre label="Erreur">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</Pre>
        <P>
          Corrigez d&apos;abord le JSON avec le{" "}
          <ToolLink id="json-formatter" locale="fr">
            formateur JSON
          </ToolLink>{" "}
          s&apos;il ne s&apos;analyse pas. Un champ JSON vide affiche{" "}
          <strong>Veuillez saisir des données JSON</strong> et un chemin vide affiche{" "}
          <strong>Veuillez saisir une expression de chemin</strong>. Un chemin valide qui ne pointe
          vers rien, comme <C>$.missing</C>, n&apos;est pas une erreur : il affiche{" "}
          <strong>0 correspondance trouvée</strong>. Les noms de propriétés sont sensibles à la casse,
          donc <C>$.Store</C> ne trouve rien dans l&apos;exemple.
        </P>
      </Section>

      <Section title="Privé par défaut">
        <P>
          L&apos;analyse et l&apos;évaluation des chemins s&apos;exécutent dans votre navigateur.
          L&apos;outil n&apos;envoie aucune requête réseau avec votre JSON et ne le stocke pas : les
          réponses d&apos;API contenant des jetons, des fiches utilisateurs ou des identifiants
          internes restent sur votre appareil.
        </P>
      </Section>

      <Section title="Outils associés">
        <P>
          Pour voir un tableau d&apos;objets sous forme de lignes et de colonnes, utilisez{" "}
          <ToolLink id="json-to-table" locale="fr">
            JSON vers tableau
          </ToolLink>
          . Convertissez les données extraites avec{" "}
          <ToolLink id="json-yaml" locale="fr">
            JSON vers YAML
          </ToolLink>{" "}
          ou{" "}
          <ToolLink id="csv-json" locale="fr">
            CSV vers JSON
          </ToolLink>
          , ou comparez deux réponses avec le{" "}
          <ToolLink id="text-comparer" locale="fr">
            comparateur de texte
          </ToolLink>
          . Pour les métadonnées de contrats, le{" "}
          <ToolLink id="nft-metadata-validator" locale="fr">
            validateur de métadonnées NFT
          </ToolLink>{" "}
          vérifie les champs que lisent les marketplaces.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment utiliser JSONPath pour obtenir une valeur d'un JSON ?",
      answer:
        "Collez le JSON, saisissez un chemin comme $.store.books[0].title et cliquez sur Extraire les valeurs. L'outil affiche le nombre de correspondances et les valeurs trouvées en JSON formaté.",
    },
    {
      question: "Que signifie $.. en JSONPath ?",
      answer:
        "Deux points désignent la descente récursive : $..price trouve chaque propriété price à n'importe quelle profondeur du document. Sur le document d'exemple, il liste les trois prix des livres, puis celui du vélo.",
    },
    {
      question: "Cet outil prend-il en charge les expressions de filtre JSONPath ?",
      answer:
        "Oui. Les filtres suivent RFC 9535 : $.store.books[?@.price < 10].title renvoie Dune et Neuromancer, et l'ancienne forme [?(@.price < 10)] avec parenthèses fonctionne aussi. Les fonctions standard length, count, match, search et value sont disponibles. Les filtres invalides affichent une erreur au lieu d'un résultat vide.",
    },
    {
      question: "Dois-je commencer le chemin par $ ?",
      answer:
        "Non. Le $ initial est facultatif, donc store.bicycle.color et $.store.bicycle.color donnent le même résultat.",
    },
    {
      question: "Mon JSON est-il envoyé à un serveur ?",
      answer: "Non. Le JSON est analysé et interrogé dans votre navigateur, il n'est ni envoyé ni stocké.",
    },
  ],
};
