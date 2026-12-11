import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/graphql-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Formattatore GraphQL: indenta query e schemi",
  features: [
    "Formatta query, mutation, fragment e definizioni di schema GraphQL con Prettier",
    "Un campo per riga, con un'indentazione di 2 spazi per livello",
    "Stringhe e commenti # mantenuti esattamente come scritti",
    "Errori di sintassi segnalati con riga e colonna",
    "Copia il risultato con un clic",
    "Funziona nel tuo browser",
  ],
  body: (
    <>
      <Section title="Formatta una query GraphQL">
        <P>
          Incolla una query, una mutation, una subscription, un fragment o uno schema in{" "}
          <strong>Query / Schema GraphQL</strong> e premi <strong>Formatta GraphQL</strong>. Il
          risultato compare come <strong>GraphQL formattato</strong> con un pulsante di copia, e{" "}
          <strong>Reimposta</strong> svuota entrambi i campi. È particolarmente utile per le query
          su una sola riga copiate da un log di rete, da un comando cURL o dal corpo JSON di una
          richiesta:
        </P>
        <Pre label="Input">{`query GetUser($id:ID!){user(id:$id){name,email,posts(first:5){title}}}`}</Pre>
        <Pre label="Formatta GraphQL">{`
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

      <Section title="Cosa cambia il formattatore">
        <P>
          Lo strumento analizza il documento e lo stampa di nuovo con il printer GraphQL di{" "}
          <Ext href="https://prettier.io/docs/">Prettier</Ext>, quindi il layout dipende dalla
          struttura della query, non da come è stata scritta:
        </P>
        <List>
          <Item>
            ogni campo di un selection set va su una riga a sé, che nell&apos;input fossero
            separati da spazi, a capo o{" "}
            <Ext href="https://spec.graphql.org/October2021/#sec-Insignificant-Commas">
              virgole non significative
            </Ext>
            ;
          </Item>
          <Item>ogni livello di parentesi graffe è indentato di 2 spazi;</Item>
          <Item>
            gli argomenti e le definizioni di variabili restano su una riga, separati da{" "}
            <C>, </C>, finché ci stanno in 80 caratteri, e ottengono una riga ciascuno quando non
            ci stanno;
          </Item>
          <Item>
            i due punti ricevono uno spazio dopo, e la parentesi graffa di apertura uno spazio
            prima.
          </Item>
        </List>
        <Pre label="Input">{`query Search($term: String!, $first: Int = 10, $after: String, $orderBy: SearchOrder) { search(term: $term, first: $first, after: $after, orderBy: $orderBy) { id } }`}</Pre>
        <Pre label="Formatta GraphQL">{`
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
          I valori stringa e i commenti vengono mantenuti come scritti. I due punti o una virgola
          dentro una stringa fanno parte del valore, e un commento <C>#</C> resta su una riga a sé,
          oppure alla fine della riga su cui è stato scritto:
        </P>
        <Pre label="Input">{`
# get user
query { user { id } # the id
 name }
`}</Pre>
        <Pre label="Formatta GraphQL">{`
# get user
query {
  user {
    id
  } # the id
  name
}
`}</Pre>
        <Pre label="Formatta GraphQL">{`
mutation {
  visit(url: "https://example.com", note: "a: b, c") {
    id
  }
}
`}</Pre>
      </Section>

      <Section title="Errori di sintassi">
        <P>
          Un documento che non rispetta la sintassi GraphQL non viene formattato. Al suo posto,
          l&apos;errore indica il problema con la riga e la colonna, ad esempio{" "}
          <C>{"Syntax Error: Expected Name, found <EOF>. (1:15)"}</C> per la query incompleta{" "}
          <C>{"query { user {"}</C>, oppure <C>{'Syntax Error: Unexpected "}". (1:32)'}</C> per una
          parentesi graffa di chiusura in più. Anche una selezione di campi da sola, come{" "}
          <C>{"posts(first: 5) { title }"}</C>, non è un documento; racchiudila prima in{" "}
          <C>{"query { ... }"}</C>.
        </P>
        <P>
          Lo strumento controlla solo la sintassi. Non conosce il tuo schema, quindi un campo
          scritto male o un argomento mancante viene formattato senza alcun avviso. È il tuo
          server o un IDE GraphQL a verificare le query rispetto allo schema.
        </P>
      </Section>

      <Section title="I documenti GraphQL in breve">
        <P>
          La{" "}
          <Ext href="https://spec.graphql.org/October2021/">specifica GraphQL</Ext> definisce due
          tipi di documenti che questo strumento può formattare. I documenti eseguibili contengono
          operazioni e fragment. Lo schema definition language (SDL) descrive i tipi che un server
          espone.
        </P>
        <Table
          caption="Parole chiave GraphQL comuni"
          head={["Parola chiave", "Tipo", "Scopo"]}
          rows={[
            [<C key="k">query</C>, "Operazione", "Legge dati; la parola chiave si può omettere per una query anonima"],
            [<C key="k">mutation</C>, "Operazione", "Modifica dati e restituisce il risultato"],
            [<C key="k">subscription</C>, "Operazione", "Riceve un flusso di risultati man mano che si verificano gli eventi"],
            [<C key="k">fragment</C>, "Eseguibile", "Un selection set riutilizzabile, espanso con ...Name"],
            [<C key="k">type</C>, "Schema", "Un tipo oggetto con dei campi"],
            [<C key="k">input</C>, "Schema", "Un tipo oggetto usato come argomento"],
            [<C key="k">enum</C>, "Schema", "Un insieme fisso di valori ammessi"],
            [<C key="k">interface</C>, "Schema", "Campi condivisi da più tipi oggetto"],
          ]}
        />
        <P>Le definizioni di schema hanno un campo per riga, come i selection set:</P>
        <Pre label="Formatta GraphQL">{`
type User {
  id: ID!
  name: String!
  email: String
  posts: [Post!]!
}
`}</Pre>
      </Section>

      <Section title="Privato per impostazione predefinita">
        <P>
          La formattazione avviene nel tuo browser. Lo strumento non invia la tua query a nessun
          endpoint GraphQL né altrove, e non la salva, quindi le query che contengono ID, token
          negli argomenti o nomi di campi interni restano sul tuo dispositivo.
        </P>
      </Section>

      <Section title="Strumenti correlati">
        <P>
          Le risposte GraphQL sono JSON: formattale con il{" "}
          <ToolLink id="json-formatter" locale="it">
            formattatore JSON
          </ToolLink>{" "}
          ed estrai i campi annidati con la{" "}
          <ToolLink id="json-path" locale="it">
            ricerca di percorsi JSON
          </ToolLink>
          . Per le query di database usa il{" "}
          <ToolLink id="sql-formatter" locale="it">
            formattatore SQL
          </ToolLink>
          , e per il codice dei resolver il{" "}
          <ToolLink id="js-formatter" locale="it">
            formattatore JavaScript
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Come formatto una query GraphQL online?",
      answer:
        "Incolla la query nell'input e premi Formatta GraphQL. Lo strumento la analizza e stampa un campo per riga, con un'indentazione di due spazi per livello, e puoi copiare il risultato.",
    },
    {
      question: "Perché i miei argomenti sono su una sola riga?",
      answer:
        "Gli argomenti e le definizioni di variabili restano su una riga finché la riga ci sta in 80 caratteri. Gli elenchi più lunghi vengono divisi con un argomento per riga.",
    },
    {
      question: "Il formattatore GraphQL valida la mia query?",
      answer:
        "Ne controlla la sintassi: i documenti non validi mostrano un errore con la riga e la colonna invece di un risultato. Non verifica campi o argomenti rispetto a uno schema; per questo usa il tuo server GraphQL o il tuo IDE.",
    },
    {
      question: "Il formattatore può modificare la mia query?",
      answer:
        "Solo il suo layout. Stringhe, commenti, nomi e valori vengono mantenuti come scritti, quindi la query formattata significa esattamente la stessa cosa dell'originale.",
    },
    {
      question: "La mia query GraphQL viene inviata da qualche parte?",
      answer:
        "No. La query viene formattata nel tuo browser e non viene inviata a un server GraphQL né salvata.",
    },
  ],
};
