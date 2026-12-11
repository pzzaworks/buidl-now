import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted query and error below is asserted in
// src/tools/__tests__/sql-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Formateador SQL: cada cláusula en su propia línea",
  features: [
    "Formatea consultas de SQL estándar, PostgreSQL, MySQL, MariaDB, SQLite, SQL Server, Oracle PL/SQL, BigQuery, Snowflake y más",
    "Empieza cada cláusula en su propia línea y sangra su contenido con 2 espacios",
    "Pone en mayúsculas las palabras clave de SQL y mantiene juntas las de varias palabras, como LEFT JOIN",
    "Deja los literales de cadena, los identificadores entre comillas y los comentarios exactamente como están escritos",
    "Informa de las consultas que el dialecto elegido no puede leer",
    "Copia el resultado con un clic",
    "Funciona en tu navegador",
  ],
  body: (
    <>
      <Section title="Formatea una consulta SQL">
        <P>
          Elige tu base de datos en <strong>Dialecto SQL</strong>, pega una consulta en{" "}
          <strong>Entrada SQL</strong> y pulsa <strong>Formatear SQL</strong>. El resultado
          aparece en <strong>SQL formateado</strong> con un botón para copiarlo;{" "}
          <strong>Restablecer</strong> vacía los dos cuadros. Una consulta de una sola línea
          sacada de un log o de un ORM se vuelve legible de un vistazo:
        </P>
        <Pre label="Entrada SQL">{`
select status, count(*) as total from orders group by status having count(*) > 5 order by total desc
`}</Pre>
        <Pre label="SQL formateado">{`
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

      <Section title="Qué hace el formateador">
        <P>
          El formato lo aplica la biblioteca de código abierto{" "}
          <Ext href="https://github.com/sql-formatter-org/sql-formatter">sql-formatter</Ext>,
          que divide la consulta en tokens con las reglas del dialecto seleccionado antes de
          cambiar ningún espacio en blanco.
        </P>
        <List>
          <Item>
            Cada palabra clave de cláusula (<C>SELECT</C>, <C>FROM</C>, <C>WHERE</C>,{" "}
            <C>GROUP BY</C>, <C>ORDER BY</C>, etc.) empieza una línea, y el contenido de la
            cláusula se sangra con dos espacios, una columna o condición por línea.
          </Item>
          <Item>
            Las palabras clave como <C>AS</C>, <C>DESC</C> y <C>TRUE</C> se pasan a mayúsculas.
            Los nombres de función como <C>count</C> y los nombres de tus tablas y columnas
            conservan sus mayúsculas y minúsculas.
          </Item>
          <Item>
            Los joins se quedan en una línea con su condición, las listas cortas siguen en línea
            y las subconsultas se sangran dentro de sus paréntesis:
          </Item>
        </List>
        <Pre label="SQL formateado">{`
SELECT
  u.name,
  o.total
FROM
  users u
  LEFT JOIN orders o ON o.user_id = u.id
WHERE
  o.total > 100
`}</Pre>
        <Pre label="SQL formateado">{`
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
          Varias sentencias separadas por <C>;</C> se formatean una detrás de otra con una línea
          en blanco entre ellas. Las palabras clave de SQL no distinguen mayúsculas y minúsculas,
          así que ponerlas en mayúsculas no cambia nada para la base de datos; consulta, por
          ejemplo, la documentación de la{" "}
          <Ext href="https://www.postgresql.org/docs/current/sql-syntax-lexical.html">
            estructura léxica de PostgreSQL
          </Ext>
          .
        </P>
      </Section>

      <Section title="Las cadenas y los comentarios no se tocan">
        <P>
          Los literales de cadena, los identificadores entre comillas y los comentarios son un
          solo token, así que las palabras y las comas que contienen nunca se pasan a mayúsculas
          ni se dividen. Una consulta que compara con <C>{`'where are you, and why'`}</C>{" "}
          conserva ese valor tal cual:
        </P>
        <Pre label="SQL formateado">{`
SELECT
  *
FROM
  notes
WHERE
  body = 'where are you, and why'
`}</Pre>
        <P>
          Un comentario de línea <C>--</C> conserva su salto de línea, así que el código que va
          después sigue activo en la línea siguiente:
        </P>
        <Pre label="Entrada SQL">{`
select id from posts where public = 1 -- comment
and draft = 0
`}</Pre>
        <Pre label="SQL formateado">{`
SELECT
  id
FROM
  posts
WHERE
  public = 1 -- comment
  AND draft = 0
`}</Pre>
      </Section>

      <Section title="Elegir un dialecto">
        <P>
          Las bases de datos difieren en cómo entrecomillan los identificadores y escriben los
          placeholders, así que elige el dialecto para el que se escribió la consulta.{" "}
          <strong>SQL estándar</strong> acepta placeholders <C>?</C>, pero no los <C>$1</C>{" "}
          numerados de PostgreSQL; con <strong>PostgreSQL</strong> seleccionado,{" "}
          <C>select * from t where id = $1 and x = ?</C> se formatea así:
        </P>
        <Pre label="SQL formateado">{`
SELECT
  *
FROM
  t
WHERE
  id = $1
  AND x = ?
`}</Pre>
        <P>
          Los identificadores con comillas invertidas de MySQL, como <C>`name`</C>, y los
          identificadores entre corchetes de SQL Server, como <C>[name]</C>, funcionan con sus
          propios dialectos. Los placeholders se conservan tal cual, así que puedes formatear
          primero una consulta de un ORM y sustituir los valores después.
        </P>
      </Section>

      <Section title="Errores">
        <P>
          Cuando el dialecto seleccionado no puede leer la consulta, la herramienta muestra un
          error con la línea y la columna en lugar de un resultado. En{" "}
          <strong>SQL estándar</strong>, la consulta con <C>$1</C> de arriba da:
        </P>
        <Pre label="Error">{`
Parse error: Unexpected "$1 and x =" at line 1 column 28.
`}</Pre>
        <P>
          Una cadena o un paréntesis sin cerrar se indica de la misma forma. Aun así, el
          formateador no es un validador: solo comprueba lo que necesita para maquetar la
          consulta, así que una consulta a la que le falta el nombre de una tabla o con una
          columna desconocida se puede formatear igualmente. Ejecuta la consulta en tu base de
          datos para comprobarla.
        </P>
      </Section>

      <Section title="Privado por defecto">
        <P>
          El formato se aplica en tu navegador. La consulta no se envía a ningún servidor, no se
          ejecuta y no se guarda, así que los nombres de tablas, los nombres de columnas y los
          valores que contiene se quedan en tu equipo.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="es">
              Formateador JSON
            </ToolLink>{" "}
            para resultados de consultas devueltos como JSON.
          </Item>
          <Item>
            <ToolLink id="csv-json" locale="es">
              CSV a JSON
            </ToolLink>{" "}
            para conjuntos de resultados exportados.
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="es">
              Comparador de textos
            </ToolLink>{" "}
            para comprobar la consulta formateada frente a la original.
          </Item>
          <Item>
            <ToolLink id="epoch-converter" locale="es">
              Convertidor de timestamp Epoch
            </ToolLink>{" "}
            para columnas de timestamp.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo formateo una consulta SQL?",
      answer:
        "Elige el dialecto SQL, pega la consulta y pulsa Formatear SQL. Cada cláusula, como SELECT, FROM, WHERE, GROUP BY y ORDER BY, empieza una línea, su contenido se sangra con dos espacios y las palabras clave se pasan a mayúsculas.",
    },
    {
      question: "¿El formateador SQL valida mi consulta?",
      answer:
        "Solo en parte. Una consulta que el dialecto seleccionado no puede leer, como una cadena o un paréntesis sin cerrar o la sintaxis de otra base de datos, se indica con su línea y su columna. No se comprueban las tablas que faltan, las columnas desconocidas ni otros errores que detectaría la base de datos.",
    },
    {
      question: "¿Formatear puede cambiar lo que hace mi consulta?",
      answer:
        "No. Solo cambian los espacios en blanco y las mayúsculas de las palabras clave. Los literales de cadena, los identificadores entre comillas y los comentarios se conservan exactamente como están escritos, y un comentario de línea -- conserva su salto de línea, así que el código que va después no queda comentado.",
    },
    {
      question: "¿Qué dialectos SQL se admiten?",
      answer:
        "SQL estándar, PostgreSQL, MySQL, MariaDB, SQLite, SQL Server (T-SQL), Oracle PL/SQL, BigQuery, Snowflake, Amazon Redshift, DuckDB, Spark SQL, Trino / Presto, Hive y Db2. Elige aquel para el que se escribió la consulta para que se reconozcan sus identificadores, placeholders y palabras clave.",
    },
  ],
};
