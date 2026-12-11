import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every parsed result and error message below is asserted in
// src/tools/__tests__/yaml-validator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Validador YAML: comprueba YAML y velo como JSON",
  features: [
    "Comprueba YAML 1.2 y muestra el resultado parseado como JSON",
    "Mappings, listas, listas de mappings y colecciones flow",
    "Cadenas de bloque literales y plegadas (| y >)",
    "Anclas, alias y claves de fusión <<",
    "Varios documentos separados por --- mostrados como un array JSON",
    "Claves duplicadas y errores de sintaxis indicados con línea y columna",
    "Copia el JSON con un clic",
  ],
  body: (
    <>
      <Section title="Valida YAML">
        <P>
          Pega YAML en <strong>Entrada YAML</strong> y pulsa <strong>Validar YAML</strong>. Un
          aviso verde de <strong>YAML válido</strong> significa que el texto se ha parseado, y el
          resultado aparece debajo como <strong>Parseado como JSON</strong>, indentado con 2
          espacios y listo para copiar. Un aviso rojo de <strong>YAML no válido</strong> viene con
          un mensaje que indica la línea y la columna, y las líneas de alrededor del problema.{" "}
          <strong>Restablecer</strong> lo borra todo.
        </P>
        <Pre label="Entrada YAML">{`
server:
  host: localhost
  port: 8080
  debug: true
db: ~
`}</Pre>
        <Pre label="Parseado como JSON">{`
{
  "server": {
    "host": "localhost",
    "port": 8080,
    "debug": true
  },
  "db": null
}
`}</Pre>
        <P>
          Ver el JSON es la forma más rápida de confirmar que el YAML significa lo que crees: aquí{" "}
          <C>8080</C> se ha convertido en un número, <C>true</C> en un booleano y <C>~</C> en un
          null, y la indentación ha convertido <C>host</C>, <C>port</C> y <C>debug</C> en hijos
          de <C>server</C>.
        </P>
      </Section>

      <Section title="Qué entiende el validador">
        <P>
          La herramienta parsea con js-yaml, una implementación completa de la{" "}
          <Ext href="https://yaml.org/spec/1.2.2/">especificación YAML 1.2</Ext>, usando el
          esquema core más las claves de fusión <C>&lt;&lt;</C>. Eso cubre lo que usan los
          manifiestos de Kubernetes, los workflows de GitHub Actions y los archivos de Docker
          Compose:
        </P>
        <List>
          <Item>
            <strong>Listas</strong>: <C>hobbies:</C> seguido de <C>{"  - reading"}</C> y{" "}
            <C>{"  - coding"}</C> da <C>{`"hobbies": ["reading", "coding"]`}</C>. También
            funcionan las listas de mappings, las listas de nivel superior y las listas escritas
            con la misma indentación que su clave.
          </Item>
          <Item>
            <strong>Colecciones flow</strong>: <C>tags: [a, b]</C> da un array y{" "}
            <C>{"limits: {cpu: 1, memory: 512Mi}"}</C> un objeto.
          </Item>
          <Item>
            <strong>Comentarios</strong>: todo lo que va desde un <C>#</C> precedido de un espacio
            hasta el final de la línea se ignora, así que <C>port: 8080 # comment</C> da el
            número <C>8080</C>.
          </Item>
          <Item>
            <strong>Cadenas de bloque</strong>: <C>|</C> conserva los saltos de línea y{" "}
            <C>&gt;</C> pliega las líneas en una sola, así que <C>&gt;</C> sobre las líneas{" "}
            <C>line one</C> y <C>line two</C> da <C>&quot;line one line two\n&quot;</C>.
          </Item>
          <Item>
            <strong>Anclas y claves de fusión</strong>: <C>&lt;&lt;: *base</C> copia las claves
            del mapping anclado con <C>&amp;base</C>, y las claves escritas a su lado tienen
            prioridad.
          </Item>
          <Item>
            <strong>Varios documentos</strong>: una línea <C>---</C> inicia un documento nuevo. Un
            solo documento se muestra como su valor JSON; <C>a: 1</C>, <C>---</C>, <C>b: 2</C> se
            muestra como <C>{`[{"a": 1}, {"b": 2}]`}</C> con la nota{" "}
            <C>2 documentos, mostrados como un array JSON</C>.
          </Item>
        </List>
        <P>
          Cualquier valor YAML es un documento válido, así que una frase simple como{" "}
          <C>just text</C> es válida y se parsea como la cadena <C>&quot;just text&quot;</C>.
        </P>
      </Section>

      <Section title="Mensajes de error">
        <P>
          Los errores vienen del parser y se muestran con una línea y una columna contadas desde
          1, seguidas de las líneas de alrededor del problema con un acento circunflejo bajo el
          punto exacto. Para <C>a: 1</C> seguido de <C>a: 2</C>:
        </P>
        <Pre label="YAML no válido">{`Línea 2, columna 1: duplicated mapping key

 1 | a: 1
 2 | a: 2
-----^`}</Pre>
        <Table
          caption="Mensajes de error habituales y su causa"
          head={["Entrada", "Mensaje"]}
          rows={[
            [
              <>
                <C>a: 1</C>, y luego <C>a: 2</C>
              </>,
              <C key="m">Línea 2, columna 1: duplicated mapping key</C>,
            ],
            [<C key="y">a: b: c</C>, <C key="m">Línea 1, columna 5: bad indentation of a mapping entry</C>],
            [
              <>
                <C>a:</C>, <C>{"  b: 1"}</C>, y luego <C>{" c: 2"}</C>
              </>,
              <C key="m">Línea 3, columna 2: bad indentation of a mapping entry</C>,
            ],
            [
              <C key="y">key: [1, 2</C>,
              <C key="m">Línea 2, columna 1: unexpected end of the stream within a flow collection</C>,
            ],
            [
              <C key="y">name: &quot;unterminated</C>,
              <C key="m">
                Línea 2, columna 1: unexpected end of the stream within a double quoted scalar
              </C>,
            ],
            [<C key="y">a: *missing</C>, <C key="m">Línea 1, columna 12: unidentified alias &quot;missing&quot;</C>],
          ]}
        />
        <P>
          Las claves duplicadas se rechazan porque la especificación YAML las prohíbe; muchos
          parsers se quedan en silencio con el último valor, lo que oculta errores en archivos de
          configuración largos. Un mensaje que apunta más allá del final de la entrada, como la
          línea 2 de un archivo de una sola línea, significa que el parser llegó al final con algo
          todavía abierto, normalmente un corchete o unas comillas.
        </P>
      </Section>

      <Section title="Sorpresas de tipos a vigilar">
        <P>
          YAML deduce los tipos por el aspecto de un valor, y la salida JSON hace visibles esas
          deducciones. Los valores sin comillas que parecen números se convierten en números, lo
          que pilla por sorpresa con valores que en realidad son texto:
        </P>
        <Table
          caption="Valores que cambian de tipo"
          head={["YAML", "Se parsea como", "Solución"]}
          rows={[
            [<C key="y">version: 1.10</C>, <C key="p">1.1</C>, <C key="f">{`version: "1.10"`}</C>],
            [<C key="y">zip: 01234</C>, <C key="p">1234</C>, <C key="f">{`zip: "01234"`}</C>],
            [<C key="y">hex: 0x1F</C>, <C key="p">31</C>, <C key="f">{`hex: "0x1F"`}</C>],
          ]}
        />
        <P>
          Palabras como <C>yes</C>, <C>no</C>, <C>on</C> y <C>off</C> se quedan aquí como
          cadenas, igual que en YAML 1.2, y las fechas como <C>2024-01-01</C> también se quedan
          como cadenas. Los parsers antiguos de YAML 1.1, todavía habituales en algunas
          herramientas, las leen como booleanos y fechas, así que ponlas entre comillas si un
          archivo se comparte entre herramientas. Las comillas solo se quitan cuando rodean un
          valor completo: <C>title: &quot;It&apos;s fine&quot;</C> da{" "}
          <C>&quot;It&apos;s fine&quot;</C>.
        </P>
      </Section>

      <Section title="Privado por defecto">
        <P>
          El parseo se ejecuta en tu navegador. El YAML no se sube ni se guarda, así que la
          configuración con nombres de host, puertos o credenciales se queda en tu equipo. Aun
          así, quita los secretos reales antes de pegar una configuración en cualquier sitio.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            <ToolLink id="json-yaml" locale="es">Convertidor de JSON a YAML</ToolLink> para
            convertir en ambas direcciones mientras escribes.
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="es">Formateador JSON</ToolLink> para validar y
            formatear la salida JSON.
          </Item>
          <Item>
            <ToolLink id="toml-json" locale="es">Convertidor de TOML a JSON</ToolLink> para
            archivos de configuración TOML.
          </Item>
          <Item>
            <ToolLink id="xml-formatter" locale="es">Formateador XML</ToolLink> para configuración
            en XML.
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="es">Comparador de textos</ToolLink> para comparar
            dos versiones de una configuración.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo valido YAML online?",
      answer:
        "Pega el YAML y pulsa Validar YAML. Si se puede parsear, la herramienta muestra YAML válido y el resultado como JSON; si no, muestra YAML no válido con la línea y la columna del problema y las líneas de alrededor.",
    },
    {
      question: "¿El validador admite listas YAML?",
      answer:
        "Sí. Las listas de bloque con guiones, las listas de mappings, las listas de nivel superior y las listas flow como [a, b] se parsean y se muestran como arrays JSON.",
    },
    {
      question: "¿Detecta las claves duplicadas?",
      answer:
        "Sí. Una clave repetida en el mismo mapping se indica como duplicated mapping key con su línea y su columna, porque la especificación YAML no lo permite.",
    },
    {
      question: "¿Por qué mi número de versión ha cambiado de 1.10 a 1.1?",
      answer:
        "Un 1.10 sin comillas parece un número, así que se parsea como el número 1.1. Pon entre comillas los valores que en realidad son texto, como versiones, códigos postales y cadenas hex.",
    },
    {
      question: "¿Puedo validar un archivo con varios documentos YAML?",
      answer:
        "Sí. Se parsean todos los documentos separados por --- y el resultado se muestra como un array JSON con una entrada por documento.",
    },
  ],
};
