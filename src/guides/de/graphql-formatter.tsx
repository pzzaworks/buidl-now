import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/graphql-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "GraphQL-Formatter: Queries und Schemas einrücken",
  features: [
    "GraphQL-Queries, Mutations, Fragments und Schema-Definitionen mit Prettier formatieren",
    "Ein Feld pro Zeile, 2 Leerzeichen Einrückung pro Ebene",
    "Strings und #-Kommentare bleiben genau wie geschrieben",
    "Syntaxfehler mit Zeile und Spalte",
    "Ergebnis mit einem Klick kopieren",
    "Läuft in deinem Browser",
  ],
  body: (
    <>
      <Section title="Eine GraphQL-Query formatieren">
        <P>
          Füge eine Query, Mutation, Subscription, ein Fragment oder ein Schema in{" "}
          <strong>GraphQL-Query / -Schema</strong> ein und klicke auf{" "}
          <strong>GraphQL formatieren</strong>. Das Ergebnis erscheint als{" "}
          <strong>Formatiertes GraphQL</strong> mit einem Kopieren-Button, und{" "}
          <strong>Zurücksetzen</strong> leert beide Felder. Am nützlichsten ist das für
          einzeilige Queries, die du aus einem Netzwerk-Log, einem cURL-Befehl oder einem
          JSON-Request-Body kopiert hast:
        </P>
        <Pre label="Eingabe">{`query GetUser($id:ID!){user(id:$id){name,email,posts(first:5){title}}}`}</Pre>
        <Pre label="GraphQL formatieren">{`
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

      <Section title="Was der Formatter ändert">
        <P>
          Das Tool parst das Dokument und gibt es mit dem GraphQL-Printer von{" "}
          <Ext href="https://prettier.io/docs/">Prettier</Ext> neu aus, sodass das Layout von der
          Struktur der Query abhängt, nicht davon, wie sie getippt wurde:
        </P>
        <List>
          <Item>
            jedes Feld eines Selection Sets kommt in eine eigene Zeile, egal ob die Eingabe sie
            durch Leerzeichen, Zeilenumbrüche oder{" "}
            <Ext href="https://spec.graphql.org/October2021/#sec-Insignificant-Commas">
              bedeutungslose Kommas
            </Ext>{" "}
            getrennt hat;
          </Item>
          <Item>jede Klammerebene wird um 2 Leerzeichen eingerückt;</Item>
          <Item>
            Argumente und Variablendefinitionen bleiben mit <C>, </C> dazwischen in einer Zeile,
            solange sie in 80 Zeichen passen, und bekommen sonst jeweils eine eigene Zeile;
          </Item>
          <Item>
            nach Doppelpunkten steht ein Leerzeichen, vor der öffnenden geschweiften Klammer
            ebenfalls eins.
          </Item>
        </List>
        <Pre label="Eingabe">{`query Search($term: String!, $first: Int = 10, $after: String, $orderBy: SearchOrder) { search(term: $term, first: $first, after: $after, orderBy: $orderBy) { id } }`}</Pre>
        <Pre label="GraphQL formatieren">{`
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
          String-Werte und Kommentare bleiben wie geschrieben. Ein Doppelpunkt oder Komma in einem
          String gehört zum Wert, und ein <C>#</C>-Kommentar bleibt in seiner eigenen Zeile oder am
          Ende der Zeile, in der er stand:
        </P>
        <Pre label="Eingabe">{`
# get user
query { user { id } # the id
 name }
`}</Pre>
        <Pre label="GraphQL formatieren">{`
# get user
query {
  user {
    id
  } # the id
  name
}
`}</Pre>
        <Pre label="GraphQL formatieren">{`
mutation {
  visit(url: "https://example.com", note: "a: b, c") {
    id
  }
}
`}</Pre>
      </Section>

      <Section title="Syntaxfehler">
        <P>
          Ein Dokument, das keine gültige GraphQL-Syntax hat, wird nicht formatiert. Stattdessen
          nennt der Fehler das Problem mit Zeile und Spalte, zum Beispiel{" "}
          <C>{"Syntax Error: Expected Name, found <EOF>. (1:15)"}</C> für das unvollständige{" "}
          <C>{"query { user {"}</C> oder <C>{'Syntax Error: Unexpected "}". (1:32)'}</C> für eine
          überzählige schließende Klammer. Eine einzelne Feldauswahl wie{" "}
          <C>{"posts(first: 5) { title }"}</C> ist ebenfalls kein Dokument; setze sie zuerst in{" "}
          <C>{"query { ... }"}</C>.
        </P>
        <P>
          Das Tool prüft nur die Syntax. Es kennt dein Schema nicht, daher wird ein falsch
          geschriebenes Feld oder ein fehlendes Argument ohne Warnung formatiert. Dein Server oder
          eine GraphQL-IDE prüft Queries gegen das Schema.
        </P>
      </Section>

      <Section title="GraphQL-Dokumente kurz erklärt">
        <P>
          Die{" "}
          <Ext href="https://spec.graphql.org/October2021/">GraphQL-Spezifikation</Ext> definiert
          zwei Arten von Dokumenten, die dieses Tool formatieren kann. Ausführbare Dokumente
          enthalten Operationen und Fragments. Die Schema Definition Language (SDL) beschreibt die
          Typen, die ein Server bereitstellt.
        </P>
        <Table
          caption="Häufige GraphQL-Schlüsselwörter"
          head={["Schlüsselwort", "Art", "Zweck"]}
          rows={[
            [<C key="k">query</C>, "Operation", "Daten lesen; bei einer anonymen Query kann das Schlüsselwort entfallen"],
            [<C key="k">mutation</C>, "Operation", "Daten ändern und das Ergebnis zurückgeben"],
            [<C key="k">subscription</C>, "Operation", "Einen Strom von Ergebnissen empfangen, sobald Ereignisse eintreten"],
            [<C key="k">fragment</C>, "Ausführbar", "Ein wiederverwendbares Selection Set, eingebunden mit ...Name"],
            [<C key="k">type</C>, "Schema", "Ein Objekttyp mit Feldern"],
            [<C key="k">input</C>, "Schema", "Ein Objekttyp, der als Argument verwendet wird"],
            [<C key="k">enum</C>, "Schema", "Eine feste Menge erlaubter Werte"],
            [<C key="k">interface</C>, "Schema", "Felder, die mehrere Objekttypen gemeinsam haben"],
          ]}
        />
        <P>Schema-Definitionen bekommen wie Selection Sets ein Feld pro Zeile:</P>
        <Pre label="GraphQL formatieren">{`
type User {
  id: ID!
  name: String!
  email: String
  posts: [Post!]!
}
`}</Pre>
      </Section>

      <Section title="Standardmäßig privat">
        <P>
          Das Formatieren läuft in deinem Browser. Das Tool sendet deine Query an keinen
          GraphQL-Endpunkt oder sonst wohin und speichert sie nicht, sodass Queries mit IDs, Tokens
          in Argumenten oder internen Feldnamen auf deinem Gerät bleiben.
        </P>
      </Section>

      <Section title="Verwandte Tools">
        <P>
          GraphQL-Antworten sind JSON: Formatiere sie mit dem{" "}
          <ToolLink id="json-formatter" locale="de">
            JSON-Formatter
          </ToolLink>{" "}
          und hole verschachtelte Felder mit dem{" "}
          <ToolLink id="json-path" locale="de">
            JSON-Path-Finder
          </ToolLink>{" "}
          heraus. Für Datenbankabfragen nimm den{" "}
          <ToolLink id="sql-formatter" locale="de">
            SQL-Formatter
          </ToolLink>{" "}
          und für Resolver-Code den{" "}
          <ToolLink id="js-formatter" locale="de">
            JavaScript-Formatter
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Wie formatiere ich eine GraphQL-Query online?",
      answer:
        "Füge die Query in die Eingabe ein und klicke auf GraphQL formatieren. Das Tool parst sie und gibt ein Feld pro Zeile aus, eingerückt um zwei Leerzeichen pro Ebene, und du kannst das Ergebnis kopieren.",
    },
    {
      question: "Warum stehen meine Argumente in einer Zeile?",
      answer:
        "Argumente und Variablendefinitionen bleiben in einer Zeile, solange die Zeile in 80 Zeichen passt. Längere Listen werden mit einem Argument pro Zeile umbrochen.",
    },
    {
      question: "Validiert der GraphQL-Formatter meine Query?",
      answer:
        "Er prüft die Syntax: Ungültige Dokumente zeigen statt eines Ergebnisses einen Fehler mit Zeile und Spalte. Felder oder Argumente prüft er nicht gegen ein Schema; nutze dafür deinen GraphQL-Server oder deine IDE.",
    },
    {
      question: "Kann der Formatter meine Query verändern?",
      answer:
        "Nur ihr Layout. Strings, Kommentare, Namen und Werte bleiben wie geschrieben, sodass die formatierte Query genau dasselbe bedeutet wie das Original.",
    },
    {
      question: "Wird meine GraphQL-Query irgendwohin gesendet?",
      answer:
        "Nein. Die Query wird in deinem Browser formatiert und weder an einen GraphQL-Server gesendet noch gespeichert.",
    },
  ],
};
