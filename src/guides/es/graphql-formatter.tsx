import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/graphql-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Formateador de GraphQL: indenta queries y schemas",
  features: [
    "Formatea queries, mutations, fragments y definiciones de schema de GraphQL con Prettier",
    "Un campo por línea, con 2 espacios de sangría por nivel",
    "Las cadenas y los comentarios # se conservan tal como se escribieron",
    "Errores de sintaxis indicados con línea y columna",
    "Copia el resultado con un clic",
    "Funciona en tu navegador",
  ],
  body: (
    <>
      <Section title="Formatea una query de GraphQL">
        <P>
          Pega una query, mutation, subscription, fragment o schema en{" "}
          <strong>Query / Schema de GraphQL</strong> y pulsa <strong>Formatear GraphQL</strong>. El
          resultado aparece como <strong>GraphQL formateado</strong> con un botón de copiar, y{" "}
          <strong>Restablecer</strong> vacía ambos campos. Resulta especialmente útil con queries
          de una sola línea copiadas de un registro de red, de un comando cURL o del cuerpo JSON
          de una petición:
        </P>
        <Pre label="Entrada">{`query GetUser($id:ID!){user(id:$id){name,email,posts(first:5){title}}}`}</Pre>
        <Pre label="Formatear GraphQL">{`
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

      <Section title="Qué cambia el formateador">
        <P>
          La herramienta analiza el documento y lo vuelve a imprimir con el impresor de GraphQL de{" "}
          <Ext href="https://prettier.io/docs/">Prettier</Ext>, así que la disposición depende de
          la estructura de la query, no de cómo se escribió:
        </P>
        <List>
          <Item>
            cada campo de un selection set va en su propia línea, tanto si la entrada los separaba
            con espacios, con saltos de línea o con{" "}
            <Ext href="https://spec.graphql.org/October2021/#sec-Insignificant-Commas">
              comas no significativas
            </Ext>
            ;
          </Item>
          <Item>cada nivel de llaves se sangra con 2 espacios;</Item>
          <Item>
            los argumentos y las definiciones de variables se quedan en una línea con <C>, </C>{" "}
            entre ellos mientras quepan en 80 caracteres, y pasan a ocupar una línea cada uno
            cuando no caben;
          </Item>
          <Item>
            los dos puntos llevan un espacio detrás, y la llave de apertura un espacio delante.
          </Item>
        </List>
        <Pre label="Entrada">{`query Search($term: String!, $first: Int = 10, $after: String, $orderBy: SearchOrder) { search(term: $term, first: $first, after: $after, orderBy: $orderBy) { id } }`}</Pre>
        <Pre label="Formatear GraphQL">{`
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
          Los valores de cadena y los comentarios se conservan tal como se escribieron. Unos dos
          puntos o una coma dentro de una cadena forman parte del valor, y un comentario{" "}
          <C>#</C> se queda en su propia línea, o al final de la línea en la que se escribió:
        </P>
        <Pre label="Entrada">{`
# get user
query { user { id } # the id
 name }
`}</Pre>
        <Pre label="Formatear GraphQL">{`
# get user
query {
  user {
    id
  } # the id
  name
}
`}</Pre>
        <Pre label="Formatear GraphQL">{`
mutation {
  visit(url: "https://example.com", note: "a: b, c") {
    id
  }
}
`}</Pre>
      </Section>

      <Section title="Errores de sintaxis">
        <P>
          Un documento que no tiene una sintaxis GraphQL válida no se formatea. En su lugar, el
          error indica el problema con su línea y columna, por ejemplo{" "}
          <C>{"Syntax Error: Expected Name, found <EOF>. (1:15)"}</C> para el incompleto{" "}
          <C>{"query { user {"}</C>, o <C>{'Syntax Error: Unexpected "}". (1:32)'}</C> para una
          llave de cierre de más. Una selección de campos suelta, como{" "}
          <C>{"posts(first: 5) { title }"}</C>, tampoco es un documento; envuélvela antes en{" "}
          <C>{"query { ... }"}</C>.
        </P>
        <P>
          La herramienta solo comprueba la sintaxis. No conoce tu schema, así que un campo mal
          escrito o un argumento que falta se formatean sin ningún aviso. Es tu servidor o un IDE
          de GraphQL quien valida las queries contra el schema.
        </P>
      </Section>

      <Section title="Los documentos GraphQL en resumen">
        <P>
          La{" "}
          <Ext href="https://spec.graphql.org/October2021/">especificación de GraphQL</Ext> define
          dos tipos de documentos que esta herramienta puede formatear. Los documentos ejecutables
          contienen operaciones y fragments. El lenguaje de definición de schemas (SDL) describe
          los tipos que expone un servidor.
        </P>
        <Table
          caption="Palabras clave habituales de GraphQL"
          head={["Palabra clave", "Tipo", "Para qué sirve"]}
          rows={[
            [<C key="k">query</C>, "Operación", "Leer datos; la palabra clave se puede omitir en una query anónima"],
            [<C key="k">mutation</C>, "Operación", "Modificar datos y devolver el resultado"],
            [<C key="k">subscription</C>, "Operación", "Recibir un flujo de resultados a medida que ocurren eventos"],
            [<C key="k">fragment</C>, "Ejecutable", "Un selection set reutilizable, que se expande con ...Name"],
            [<C key="k">type</C>, "Schema", "Un tipo de objeto con campos"],
            [<C key="k">input</C>, "Schema", "Un tipo de objeto que se usa como argumento"],
            [<C key="k">enum</C>, "Schema", "Un conjunto fijo de valores permitidos"],
            [<C key="k">interface</C>, "Schema", "Campos que comparten varios tipos de objeto"],
          ]}
        />
        <P>Las definiciones de schema tienen un campo por línea, igual que los selection sets:</P>
        <Pre label="Formatear GraphQL">{`
type User {
  id: ID!
  name: String!
  email: String
  posts: [Post!]!
}
`}</Pre>
      </Section>

      <Section title="Privado por defecto">
        <P>
          El formateo se hace en tu navegador. La herramienta no envía tu query a ningún endpoint
          de GraphQL ni a ningún otro sitio, y no la guarda, así que las queries con IDs, tokens en
          los argumentos o nombres de campos internos se quedan en tu dispositivo.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <P>
          Las respuestas de GraphQL son JSON: dales formato con el{" "}
          <ToolLink id="json-formatter" locale="es">formateador de JSON</ToolLink> y extrae campos
          anidados con el{" "}
          <ToolLink id="json-path" locale="es">buscador de rutas JSON</ToolLink>. Para consultas de
          bases de datos usa el{" "}
          <ToolLink id="sql-formatter" locale="es">formateador de SQL</ToolLink>, y para el código
          de los resolvers el{" "}
          <ToolLink id="js-formatter" locale="es">formateador de JavaScript</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo formateo una query de GraphQL online?",
      answer:
        "Pega la query en la entrada y pulsa Formatear GraphQL. La herramienta la analiza e imprime un campo por línea, con dos espacios de sangría por nivel, y puedes copiar el resultado.",
    },
    {
      question: "¿Por qué mis argumentos están en una sola línea?",
      answer:
        "Los argumentos y las definiciones de variables se quedan en una línea mientras la línea quepa en 80 caracteres. Las listas más largas se dividen con un argumento por línea.",
    },
    {
      question: "¿El formateador de GraphQL valida mi query?",
      answer:
        "Comprueba la sintaxis: los documentos no válidos muestran un error con la línea y la columna en lugar de un resultado. No comprueba los campos ni los argumentos contra un schema; para eso usa tu servidor o tu IDE de GraphQL.",
    },
    {
      question: "¿Puede el formateador cambiar mi query?",
      answer:
        "Solo su disposición. Las cadenas, los comentarios, los nombres y los valores se conservan tal como se escribieron, así que la query formateada significa exactamente lo mismo que la original.",
    },
    {
      question: "¿Se envía mi query de GraphQL a algún sitio?",
      answer:
        "No. La query se formatea en tu navegador y no se envía a ningún servidor GraphQL ni se guarda.",
    },
  ],
};
