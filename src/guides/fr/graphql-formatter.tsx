import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/graphql-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Formateur GraphQL : indentez vos requêtes et schémas",
  features: [
    "Formate les requêtes, mutations, fragments et définitions de schéma GraphQL avec Prettier",
    "Un champ par ligne, indenté de 2 espaces par niveau",
    "Chaînes et commentaires # conservés exactement tels qu'écrits",
    "Erreurs de syntaxe signalées avec la ligne et la colonne",
    "Copiez le résultat en un clic",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Formater une requête GraphQL">
        <P>
          Collez une requête, une mutation, une subscription, un fragment ou un schéma dans{" "}
          <strong>Requête / Schéma GraphQL</strong> et cliquez sur{" "}
          <strong>Formater le GraphQL</strong>. Le résultat apparaît sous{" "}
          <strong>GraphQL formaté</strong> avec un bouton de copie, et{" "}
          <strong>Réinitialiser</strong> vide les deux champs. C&apos;est surtout utile pour les
          requêtes sur une seule ligne copiées depuis un journal réseau, une commande cURL ou le corps
          JSON d&apos;une requête :
        </P>
        <Pre label="Entrée">{`query GetUser($id:ID!){user(id:$id){name,email,posts(first:5){title}}}`}</Pre>
        <Pre label="Formater le GraphQL">{`
query GetUser($id: ID!) {
  user(id: $id) {
    name
    email
    posts(first: 5) {
      title
    }
  }
}
`}</Pre>
      </Section>

      <Section title="Ce que le formateur modifie">
        <P>
          L&apos;outil analyse le document et le réimprime avec l&apos;imprimeur GraphQL de{" "}
          <Ext href="https://prettier.io/docs/">Prettier</Ext>, si bien que la mise en page dépend de
          la structure de la requête, pas de la façon dont elle a été saisie :
        </P>
        <List>
          <Item>
            chaque champ d&apos;un ensemble de sélection va sur sa propre ligne, que l&apos;entrée les
            sépare par des espaces, des retours à la ligne ou des{" "}
            <Ext href="https://spec.graphql.org/October2021/#sec-Insignificant-Commas">
              virgules non significatives
            </Ext> ;
          </Item>
          <Item>chaque niveau d&apos;accolades est indenté de 2 espaces ;</Item>
          <Item>
            les arguments et les définitions de variables restent sur une seule ligne, séparés par{" "}
            <C>, </C>, tant qu&apos;ils tiennent en 80 caractères, et passent à une ligne chacun
            sinon ;
          </Item>
          <Item>
            les deux-points sont suivis d&apos;une espace, et l&apos;accolade ouvrante est précédée
            d&apos;une espace.
          </Item>
        </List>
        <Pre label="Entrée">{`query Search($term: String!, $first: Int = 10, $after: String, $orderBy: SearchOrder) { search(term: $term, first: $first, after: $after, orderBy: $orderBy) { id } }`}</Pre>
        <Pre label="Formater le GraphQL">{`
query Search(
  $term: String!
  $first: Int = 10
  $after: String
  $orderBy: SearchOrder
) {
  search(term: $term, first: $first, after: $after, orderBy: $orderBy) {
    id
  }
}
`}</Pre>
        <P>
          Les valeurs de chaîne et les commentaires sont conservés tels qu&apos;écrits. Un deux-points
          ou une virgule à l&apos;intérieur d&apos;une chaîne fait partie de la valeur, et un
          commentaire <C>#</C> reste sur sa propre ligne, ou à la fin de la ligne où il a été écrit :
        </P>
        <Pre label="Entrée">{`
# get user
query { user { id } # the id
 name }
`}</Pre>
        <Pre label="Formater le GraphQL">{`
# get user
query {
  user {
    id
  } # the id
  name
}
`}</Pre>
        <Pre label="Formater le GraphQL">{`
mutation {
  visit(url: "https://example.com", note: "a: b, c") {
    id
  }
}
`}</Pre>
      </Section>

      <Section title="Erreurs de syntaxe">
        <P>
          Un document dont la syntaxe GraphQL n&apos;est pas valide n&apos;est pas formaté.
          L&apos;erreur indique alors le problème avec sa ligne et sa colonne, par exemple{" "}
          <C>{"Syntax Error: Expected Name, found <EOF>. (1:15)"}</C> pour le{" "}
          <C>{"query { user {"}</C> inachevé, ou <C>{'Syntax Error: Unexpected "}". (1:32)'}</C> pour
          une accolade fermante en trop. Une sélection de champs isolée, comme{" "}
          <C>{"posts(first: 5) { title }"}</C>, n&apos;est pas non plus un document ; enveloppez-la
          d&apos;abord dans <C>{"query { ... }"}</C>.
        </P>
        <P>
          L&apos;outil ne vérifie que la syntaxe. Il ne connaît pas votre schéma : un champ mal
          orthographié ou un argument manquant est donc formaté sans avertissement. C&apos;est votre
          serveur ou un IDE GraphQL qui vérifie les requêtes par rapport au schéma.
        </P>
      </Section>

      <Section title="Les documents GraphQL en bref">
        <P>
          La{" "}
          <Ext href="https://spec.graphql.org/October2021/">spécification GraphQL</Ext> définit
          deux types de documents que cet outil sait formater. Les documents exécutables contiennent
          des opérations et des fragments. Le langage de définition de schéma (SDL) décrit les types
          qu&apos;un serveur expose.
        </P>
        <Table
          caption="Mots-clés GraphQL courants"
          head={["Mot-clé", "Type", "Rôle"]}
          rows={[
            [<C key="k">query</C>, "Opération", "Lire des données ; le mot-clé peut être omis pour une requête anonyme"],
            [<C key="k">mutation</C>, "Opération", "Modifier des données et renvoyer le résultat"],
            [<C key="k">subscription</C>, "Opération", "Recevoir un flux de résultats au fil des événements"],
            [<C key="k">fragment</C>, "Exécutable", "Un ensemble de sélection réutilisable, étalé avec ...Name"],
            [<C key="k">type</C>, "Schéma", "Un type objet avec des champs"],
            [<C key="k">input</C>, "Schéma", "Un type objet utilisé comme argument"],
            [<C key="k">enum</C>, "Schéma", "Un ensemble fixe de valeurs autorisées"],
            [<C key="k">interface</C>, "Schéma", "Des champs partagés par plusieurs types objet"],
          ]}
        />
        <P>Les définitions de schéma ont un champ par ligne, comme les ensembles de sélection :</P>
        <Pre label="Formater le GraphQL">{`
type User {
  id: ID!
  name: String!
  email: String
  posts: [Post!]!
}
`}</Pre>
      </Section>

      <Section title="Privé par défaut">
        <P>
          Le formatage s&apos;exécute dans votre navigateur. L&apos;outil n&apos;envoie votre requête à
          aucun endpoint GraphQL ni ailleurs, et ne la stocke pas : les requêtes qui contiennent des
          identifiants, des jetons dans les arguments ou des noms de champs internes restent sur votre
          appareil.
        </P>
      </Section>

      <Section title="Outils associés">
        <P>
          Les réponses GraphQL sont du JSON : formatez-les avec le{" "}
          <ToolLink id="json-formatter" locale="fr">
            formateur JSON
          </ToolLink>{" "}
          et extrayez les champs imbriqués avec le{" "}
          <ToolLink id="json-path" locale="fr">
            chercheur de chemins JSON
          </ToolLink>
          . Pour les requêtes de base de données, utilisez le{" "}
          <ToolLink id="sql-formatter" locale="fr">
            formateur SQL
          </ToolLink>
          , et pour le code des resolvers le{" "}
          <ToolLink id="js-formatter" locale="fr">
            formateur JavaScript
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment formater une requête GraphQL en ligne ?",
      answer:
        "Collez la requête dans le champ d'entrée et cliquez sur Formater le GraphQL. L'outil l'analyse et l'affiche avec un champ par ligne, indenté de deux espaces par niveau, et vous pouvez copier le résultat.",
    },
    {
      question: "Pourquoi mes arguments sont-ils sur une seule ligne ?",
      answer:
        "Les arguments et les définitions de variables restent sur une seule ligne tant que la ligne tient en 80 caractères. Les listes plus longues sont découpées avec un argument par ligne.",
    },
    {
      question: "Le formateur GraphQL valide-t-il ma requête ?",
      answer:
        "Il vérifie la syntaxe : les documents invalides affichent une erreur avec la ligne et la colonne au lieu d'un résultat. Il ne vérifie pas les champs ni les arguments par rapport à un schéma ; utilisez votre serveur ou votre IDE GraphQL pour cela.",
    },
    {
      question: "Le formateur peut-il modifier ma requête ?",
      answer:
        "Uniquement sa mise en page. Les chaînes, les commentaires, les noms et les valeurs sont conservés tels qu'écrits, donc la requête formatée a exactement le même sens que l'originale.",
    },
    {
      question: "Ma requête GraphQL est-elle envoyée quelque part ?",
      answer:
        "Non. La requête est formatée dans votre navigateur et n'est ni envoyée à un serveur GraphQL ni stockée.",
    },
  ],
};
