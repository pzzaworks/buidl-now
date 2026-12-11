import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted query and error below is asserted in
// src/tools/__tests__/sql-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Formateur SQL : chaque clause sur sa propre ligne",
  features: [
    "Formate les requêtes en SQL standard, PostgreSQL, MySQL, MariaDB, SQLite, SQL Server, Oracle PL/SQL, BigQuery, Snowflake et d'autres",
    "Commence chaque clause sur sa propre ligne et indente son contenu de 2 espaces",
    "Met les mots-clés SQL en majuscules et garde ensemble les mots-clés composés comme LEFT JOIN",
    "Laisse les chaînes littérales, les identifiants entre guillemets et les commentaires exactement tels qu'écrits",
    "Signale les requêtes que le dialecte choisi ne sait pas lire",
    "Copie du résultat en un clic",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Formater une requête SQL">
        <P>
          Choisissez votre base de données dans <strong>Dialecte SQL</strong>, collez une requête
          dans <strong>Entrée SQL</strong> et cliquez sur <strong>Formater le SQL</strong>. Le
          résultat apparaît dans <strong>SQL formaté</strong> avec un bouton de copie ;{" "}
          <strong>Réinitialiser</strong> vide les deux zones. Une requête sur une seule ligne
          tirée d&apos;un log ou d&apos;un ORM devient lisible d&apos;un coup d&apos;œil :
        </P>
        <Pre label="Entrée SQL">{`
select status, count(*) as total from orders group by status having count(*) > 5 order by total desc
`}</Pre>
        <Pre label="SQL formaté">{`
SELECT
  status,
  count(*) AS total
FROM
  orders
GROUP BY
  status
HAVING
  count(*) > 5
ORDER BY
  total DESC
`}</Pre>
      </Section>

      <Section title="Ce que fait le formateur">
        <P>
          Le formatage est effectué par la bibliothèque open source{" "}
          <Ext href="https://github.com/sql-formatter-org/sql-formatter">sql-formatter</Ext>, qui
          découpe la requête en tokens selon les règles du dialecte sélectionné avant de modifier
          le moindre espace.
        </P>
        <List>
          <Item>
            Chaque mot-clé de clause (<C>SELECT</C>, <C>FROM</C>, <C>WHERE</C>, <C>GROUP BY</C>,{" "}
            <C>ORDER BY</C> et ainsi de suite) commence une ligne, et le contenu de la clause est
            indenté de deux espaces, une colonne ou une condition par ligne.
          </Item>
          <Item>
            Les mots-clés comme <C>AS</C>, <C>DESC</C> et <C>TRUE</C> sont mis en majuscules. Les
            noms de fonctions comme <C>count</C> et vos noms de tables et de colonnes gardent
            leur casse.
          </Item>
          <Item>
            Les jointures restent sur une ligne avec leur condition, les listes courtes restent
            en ligne, et les sous-requêtes sont indentées à l&apos;intérieur de leurs
            parenthèses :
          </Item>
        </List>
        <Pre label="SQL formaté">{`
SELECT
  u.name,
  o.total
FROM
  users u
  LEFT JOIN orders o ON o.user_id = u.id
WHERE
  o.total > 100
`}</Pre>
        <Pre label="SQL formaté">{`
SELECT
  name,
  (
    SELECT
      count(*)
    FROM
      orders o
    WHERE
      o.user_id = u.id
  ) AS orders
FROM
  users u
`}</Pre>
        <P>
          Plusieurs instructions séparées par <C>;</C> sont formatées l&apos;une après
          l&apos;autre avec une ligne vide entre elles. Les mots-clés SQL ne sont pas sensibles à
          la casse, donc les mettre en majuscules ne change rien pour la base de données ;
          consultez par exemple la documentation sur la{" "}
          <Ext href="https://www.postgresql.org/docs/current/sql-syntax-lexical.html">
            structure lexicale de PostgreSQL
          </Ext>
          .
        </P>
      </Section>

      <Section title="Les chaînes et les commentaires restent intacts">
        <P>
          Les chaînes littérales, les identifiants entre guillemets et les commentaires sont des
          tokens uniques, donc les mots et les virgules qu&apos;ils contiennent ne sont jamais
          mis en majuscules ni découpés. Une requête qui compare avec{" "}
          <C>{`'where are you, and why'`}</C> garde cette valeur telle quelle :
        </P>
        <Pre label="SQL formaté">{`
SELECT
  *
FROM
  notes
WHERE
  body = 'where are you, and why'
`}</Pre>
        <P>
          Un commentaire de ligne <C>--</C> garde son saut de ligne, donc le code qui le suit
          reste actif sur la ligne suivante :
        </P>
        <Pre label="Entrée SQL">{`
select id from posts where public = 1 -- comment
and draft = 0
`}</Pre>
        <Pre label="SQL formaté">{`
SELECT
  id
FROM
  posts
WHERE
  public = 1 -- comment
  AND draft = 0
`}</Pre>
      </Section>

      <Section title="Choisir un dialecte">
        <P>
          Les bases de données diffèrent dans leur façon de citer les identifiants et
          d&apos;écrire les placeholders, donc choisissez le dialecte pour lequel la requête a
          été écrite. <strong>SQL standard</strong> accepte les placeholders <C>?</C>, mais pas
          le <C>$1</C> numéroté de PostgreSQL ; avec <strong>PostgreSQL</strong> sélectionné,{" "}
          <C>select * from t where id = $1 and x = ?</C> est formaté ainsi :
        </P>
        <Pre label="SQL formaté">{`
SELECT
  *
FROM
  t
WHERE
  id = $1
  AND x = ?
`}</Pre>
        <P>
          Les identifiants entre backticks de MySQL comme <C>`name`</C> et les identifiants entre
          crochets de SQL Server comme <C>[name]</C> fonctionnent avec leurs propres dialectes.
          Les placeholders sont conservés tels quels, vous pouvez donc formater une requête
          d&apos;ORM d&apos;abord et substituer les valeurs ensuite.
        </P>
      </Section>

      <Section title="Erreurs">
        <P>
          Quand le dialecte sélectionné ne sait pas lire la requête, l&apos;outil affiche une
          erreur avec la ligne et la colonne au lieu d&apos;un résultat. En{" "}
          <strong>SQL standard</strong>, la requête <C>$1</C> ci-dessus donne :
        </P>
        <Pre label="Erreur">{`
Parse error: Unexpected "$1 and x =" at line 1 column 28.
`}</Pre>
        <P>
          Une chaîne ou une parenthèse non fermée est signalée de la même manière. Le formateur
          n&apos;est cependant pas un validateur : il ne vérifie que ce dont il a besoin pour
          mettre la requête en forme, donc une requête avec un nom de table manquant ou une
          colonne inconnue peut tout de même être formatée. Exécutez la requête dans votre base
          de données pour la vérifier.
        </P>
      </Section>

      <Section title="Privé par défaut">
        <P>
          Le formatage s&apos;exécute dans votre navigateur. La requête n&apos;est ni envoyée à un
          serveur, ni exécutée, ni stockée, donc les noms de tables, les noms de colonnes et les
          valeurs qu&apos;elle contient restent sur votre machine.
        </P>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="fr">Formateur JSON</ToolLink> pour les résultats
            de requête renvoyés en JSON.
          </Item>
          <Item>
            <ToolLink id="csv-json" locale="fr">CSV vers JSON</ToolLink> pour les jeux de
            résultats exportés.
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="fr">Comparateur de textes</ToolLink> pour comparer
            la requête formatée à l&apos;originale.
          </Item>
          <Item>
            <ToolLink id="epoch-converter" locale="fr">Convertisseur d&apos;horodatage Epoch</ToolLink>{" "}
            pour les colonnes de timestamp.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment formater une requête SQL ?",
      answer:
        "Choisissez le dialecte SQL, collez la requête et cliquez sur Formater le SQL. Chaque clause comme SELECT, FROM, WHERE, GROUP BY et ORDER BY commence une ligne, son contenu est indenté de deux espaces et les mots-clés sont mis en majuscules.",
    },
    {
      question: "Le formateur SQL valide-t-il ma requête ?",
      answer:
        "En partie seulement. Une requête que le dialecte sélectionné ne sait pas lire, comme une chaîne ou une parenthèse non fermée ou une syntaxe d'une autre base de données, est signalée avec sa ligne et sa colonne. Les tables manquantes, les colonnes inconnues et les autres erreurs que la base de données détecterait ne sont pas vérifiées.",
    },
    {
      question: "Le formatage peut-il changer ce que fait ma requête ?",
      answer:
        "Non. Seuls les espaces et la casse des mots-clés changent. Les chaînes littérales, les identifiants entre guillemets et les commentaires sont conservés exactement tels qu'écrits, et un commentaire de ligne -- garde son saut de ligne, donc le code qui le suit n'est pas mis en commentaire.",
    },
    {
      question: "Quels dialectes SQL sont pris en charge ?",
      answer:
        "SQL standard, PostgreSQL, MySQL, MariaDB, SQLite, SQL Server (T-SQL), Oracle PL/SQL, BigQuery, Snowflake, Amazon Redshift, DuckDB, Spark SQL, Trino / Presto, Hive et Db2. Choisissez celui pour lequel la requête a été écrite afin que ses identifiants, ses placeholders et ses mots-clés soient reconnus.",
    },
  ],
};
