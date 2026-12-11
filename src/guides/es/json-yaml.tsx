import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-yaml-guide.test.tsx (JSON parser messages as produced by V8).

export const guide: ToolGuide = {
  heading: "Conversor de JSON a YAML, y de YAML a JSON",
  features: [
    "Convierte JSON a YAML en estilo de bloque mientras escribes",
    "Convierte YAML de vuelta a JSON con sangría de 2 espacios",
    "Edición en ambos sentidos: escribe en cualquiera de los dos campos",
    "Entrecomilla las cadenas que de otro modo se leerían como números, booleanos, null o fechas",
    "Lectura completa de YAML 1.2: listas de mappings, estilo flow, comentarios, cadenas de bloque, anclas y claves de fusión",
    "Mensajes de error con línea y columna",
    "Botón de intercambio para invertir el sentido y convertir",
  ],
  body: (
    <>
      <Section title="Convierte entre JSON y YAML">
        <P>
          La página tiene dos campos, <strong>JSON</strong> arriba y <strong>YAML</strong> abajo.
          Escribe o pega en cualquiera de ellos y el otro se actualiza mientras escribes. El JSON se
          convierte en YAML con 2 espacios de sangría por nivel; el YAML se convierte en JSON
          formateado con 2 espacios.
        </P>
        <Pre label="JSON">{`{"name":"Ada","born":1815,"active":false,"languages":["English","French"],"address":{"city":"London","zip":null}}`}</Pre>
        <Pre label="YAML">{`name: Ada
born: 1815
active: false
languages:
  - English
  - French
address:
  city: London
  zip: null`}</Pre>
        <P>
          Los objetos se convierten en bloques <C>key: value</C> con sangría y los arrays en
          listas con elementos <C>- </C>. Un objeto dentro de un array empieza en la línea del
          guion:
        </P>
        <Pre label="Array de objetos">{`{"users":[{"name":"Ada","born":1815},{"name":"Alan","born":1912}]}

users:
  - name: Ada
    born: 1815
  - name: Alan
    born: 1912`}</Pre>
        <P>
          El botón redondo entre los campos, <strong>Intercambiar</strong>, invierte el sentido:
          el campo YAML pasa arriba y el JSON de abajo se vuelve a convertir a partir de ese YAML.
          Púlsalo otra vez para devolver el JSON arriba. Los dos campos siguen siendo editables en
          ambos casos.
        </P>
      </Section>

      <Section title="JSON y YAML en pocas palabras">
        <P>
          <Ext href="https://www.rfc-editor.org/rfc/rfc8259">JSON</Ext> usa llaves, corchetes y
          cadenas entre comillas. <Ext href="https://yaml.org/spec/1.2.2/">YAML 1.2</Ext> describe
          los mismos datos con sangría y se diseñó como un superconjunto de JSON, por lo que la
          mayoría de los parsers de YAML también leen JSON. El YAML en estilo de bloque es lo que
          la gente suele escribir a mano en los archivos de configuración. La tabla muestra cómo se
          corresponden las piezas principales:
        </P>
        <Table
          caption="JSON y el YAML que escribe esta herramienta"
          head={["JSON", "YAML escrito por la herramienta"]}
          rows={[
            [<C key="j">{`{"city":"London"}`}</C>, <C key="y">city: London</C>],
            [<C key="j">true, false, null</C>, <C key="y">true, false, null</C>],
            [<C key="j">1815</C>, <C key="y">1815</C>],
            [<C key="j">{`"1.0"`}</C>, <C key="y">&apos;1.0&apos;</C>],
            [<C key="j">{`[]`}</C>, <C key="y">{`[]`}</C>],
          ]}
        />
      </Section>

      <Section title="Las cadenas conservan su tipo">
        <P>
          Las cadenas normales se escriben sin comillas. Una cadena que un parser de YAML leería
          como otra cosa, o que contiene sintaxis YAML, se escribe entre comillas simples para que
          siga siendo una cadena cuando se vuelva a leer el YAML:
        </P>
        <Pre label="Cadenas que necesitan comillas">{`{"version":"1.0","note":"a: b","answer":"yes","date":"2024-01-01","empty":"","list":[],"obj":{}}

version: '1.0'
note: 'a: b'
answer: 'yes'
date: '2024-01-01'
empty: ''
list: []
obj: {}`}</Pre>
        <List>
          <Item>
            <C>&apos;1.0&apos;</C> sería de otro modo el número 1, y <C>&apos;yes&apos;</C> y{" "}
            <C>&apos;2024-01-01&apos;</C> van entre comillas porque los parsers de YAML 1.1, que
            muchas herramientas siguen usando, los leen como un booleano y una fecha.
          </Item>
          <Item>
            <C>&apos;a: b&apos;</C> va entre comillas porque dos puntos seguidos de un espacio
            iniciarían un nuevo mapping.
          </Item>
          <Item>
            Las cadenas, arrays y objetos vacíos se escriben como <C>&apos;&apos;</C>, <C>[]</C> y{" "}
            <C>{`{}`}</C>, para que no se conviertan en <C>null</C>.
          </Item>
        </List>
        <P>Una cadena con saltos de línea se convierte en un bloque literal:</P>
        <Pre label="Cadena de varias líneas">{`{"script":"echo one\\necho two"}

script: |-
  echo one
  echo two`}</Pre>
        <P>
          Un JSON no válido muestra el mensaje del parser del navegador, por ejemplo{" "}
          <C>Expected double-quoted property name in JSON at position 15 (line 1 column 16)</C>{" "}
          para <C>{`{"name": "Ada",}`}</C> en los navegadores basados en Chromium.
        </P>
      </Section>

      <Section title="Lectura de YAML">
        <P>
          El sentido de YAML a JSON usa un parser completo de YAML 1.2 (js-yaml con el esquema
          core). Las listas de mappings, las colecciones flow y los comentarios después de un valor
          funcionan:
        </P>
        <Pre label="YAML">{`users:
  - name: Ada
    born: 1815
tags: [a, b]
port: "8080"
url: https://example.com # home`}</Pre>
        <Pre label="JSON">{`{
  "users": [
    {
      "name": "Ada",
      "born": 1815
    }
  ],
  "tags": [
    "a",
    "b"
  ],
  "port": "8080",
  "url": "https://example.com"
}`}</Pre>
        <SubSection title="Cadenas de bloque, anclas y claves de fusión">
          <P>
            <C>|</C> conserva los saltos de línea y <C>&gt;</C> pliega las líneas en una sola, así
            que <C>folded: &gt;</C> sobre las líneas <C>one</C> y <C>two</C> da{" "}
            <C>&quot;one two\n&quot;</C>, mientras que <C>literal: |</C> da{" "}
            <C>&quot;one\ntwo\n&quot;</C>. Las anclas, los alias y las claves de fusión{" "}
            <C>&lt;&lt;</C>, habituales en archivos de Docker Compose y de CI, se resuelven:
          </P>
          <Pre label="Clave de fusión">{`base: &base
  image: node
  port: 80
web:
  <<: *base
  port: 8080`}</Pre>
          <Pre label="JSON">{`{
  "base": {
    "image": "node",
    "port": 80
  },
  "web": {
    "image": "node",
    "port": 8080
  }
}`}</Pre>
        </SubSection>
        <SubSection title="Cómo se asignan los tipos">
          <List>
            <Item>
              Las comillas solo se quitan cuando rodean un valor completo, así que{" "}
              <C>title: &quot;It&apos;s fine&quot;</C> da <C>&quot;It&apos;s fine&quot;</C>.
            </Item>
            <Item>
              Los números sin comillas son números: <C>version: 1.10</C> da <C>1.1</C>. Ponlo
              entre comillas, <C>&quot;1.10&quot;</C>, para conservar el texto.
            </Item>
            <Item>
              Se usa el esquema core de YAML 1.2, así que <C>yes</C>, <C>no</C>, <C>on</C> y{" "}
              <C>off</C> siguen siendo cadenas, y las fechas como <C>2024-01-01</C> siguen siendo
              cadenas en lugar de convertirse en marcas de tiempo.
            </Item>
            <Item>
              <C>.inf</C> y <C>.nan</C> no tienen equivalente en JSON y se convierten en{" "}
              <C>null</C>.
            </Item>
          </List>
        </SubSection>
        <SubSection title="Errores">
          <P>
            Los errores de sintaxis indican la línea y la columna, con las líneas problemáticas
            impresas debajo. Una clave repetida en el mismo mapping es un error, como exige la
            especificación de YAML: <C>a: 1</C> seguido de <C>a: 2</C> da{" "}
            <C>Línea 2, columna 1: duplicated mapping key</C>. El campo JSON contiene un solo valor,
            así que un archivo con varios documentos separados por <C>---</C> da{" "}
            <C>expected a single document in the stream, but found more</C>; el{" "}
            <ToolLink id="yaml-validator" locale="es">
              validador de YAML
            </ToolLink>{" "}
            lee esos archivos como un array.
          </P>
        </SubSection>
      </Section>

      <Section title="Privado por defecto">
        <P>
          Los dos sentidos se ejecutan en tu navegador. La herramienta no hace ninguna petición de
          red con tus datos ni los guarda, así que los archivos de configuración con nombres de
          host o ajustes internos se quedan en tu dispositivo. Aun así, quita los secretos, como
          las claves de API, de un archivo antes de pegarlo en cualquier sitio en un ordenador
          compartido.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            El{" "}
            <ToolLink id="json-formatter" locale="es">
              formateador de JSON
            </ToolLink>{" "}
            valida y formatea el lado JSON.
          </Item>
          <Item>
            El{" "}
            <ToolLink id="yaml-validator" locale="es">
              validador de YAML
            </ToolLink>{" "}
            comprueba un archivo YAML, incluidos los archivos con varios documentos.
          </Item>
          <Item>
            <ToolLink id="toml-json" locale="es">
              TOML a JSON
            </ToolLink>{" "}
            cubre el otro formato de configuración habitual.
          </Item>
          <Item>
            <ToolLink id="xml-json" locale="es">
              XML a JSON
            </ToolLink>{" "}
            y{" "}
            <ToolLink id="csv-json" locale="es">
              CSV a JSON
            </ToolLink>{" "}
            convierten datos de otros formatos.
          </Item>
          <Item>
            El{" "}
            <ToolLink id="text-comparer" locale="es">
              comparador de textos
            </ToolLink>{" "}
            muestra qué cambió entre dos versiones de una configuración.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo convierto JSON a YAML?",
      answer:
        "Pega el JSON en el campo JSON. El campo YAML se rellena mientras escribes, con sangría de 2 espacios, los objetos como bloques key: value y los arrays como listas con guiones. Las cadenas que cambiarían de tipo, como \"1.0\" o \"yes\", se ponen entre comillas.",
    },
    {
      question: "¿Puedo convertir YAML a JSON con esta herramienta?",
      answer:
        "Sí. Escribe o pega YAML en el campo YAML, o pulsa Intercambiar para ponerlo arriba. La herramienta usa un parser completo de YAML 1.2, así que las listas de mappings, el estilo flow como [a, b], los comentarios, las cadenas de bloque | y >, las anclas y las claves de fusión funcionan. Las claves duplicadas y los errores de sintaxis se indican con su línea y columna.",
    },
    {
      question: "¿Por qué mi cadena aparece entre comillas en el YAML?",
      answer:
        "Sin comillas, un parser de YAML la leería como otro tipo o como sintaxis YAML: \"1.0\" como número, \"yes\" como booleano en YAML 1.1, \"2024-01-01\" como fecha, \"a: b\" como un mapping anidado. Las comillas hacen que siga siendo una cadena cuando se vuelve a leer el YAML.",
    },
    {
      question: "¿Es YAML un superconjunto de JSON?",
      answer:
        "YAML 1.2 se diseñó para que el JSON válido también sea YAML válido, así que la mayoría de los parsers de YAML pueden leer JSON directamente. Convertir a YAML en estilo de bloque sirve sobre todo para ganar legibilidad.",
    },
  ],
};
