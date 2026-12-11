import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-toon-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Conversor de JSON a TOON para prompts de LLM",
  features: [
    "Convierte JSON a TOON mientras escribes, siguiendo la especificación de TOON",
    "Los arrays de objetos con las mismas claves se escriben como una cabecera más filas de datos",
    "Convierte cualquier documento TOON de vuelta a JSON, comprobando longitudes y filas",
    "Conserva el orden de las claves y mantiene como cadenas los valores entrecomillados, como \"007\"",
    "Botón para intercambiar, que convierte la salida en la entrada y traduce en la otra dirección",
  ],
  body: (
    <>
      <Section title="Convierte JSON a TOON">
        <P>
          Pega JSON en el campo <strong>JSON</strong> y el campo <strong>TOON</strong> de debajo se
          rellena mientras escribes. También funciona al revés: escribe TOON en el campo inferior y
          el JSON se reconstruye, formateado con 2 espacios. El botón redondo{" "}
          <strong>Intercambiar</strong> invierte la dirección: el TOON pasa arriba como entrada, y
          el JSON de debajo se vuelve a convertir a partir de ese TOON. Bajo los campos,{" "}
          <strong>Acerca del formato TOON</strong> resume la idea del formato.
        </P>
        <P>
          El mayor ahorro llega con los arrays de objetos que comparten todos las mismas claves. En
          lugar de repetir cada clave en cada objeto, las claves se declaran una vez, seguidas de
          una fila de valores por objeto:
        </P>
        <Pre label="JSON">{`{"users":[{"id":1,"name":"Ada","role":"admin"},{"id":2,"name":"Bob","role":"user"}]}`}</Pre>
        <Pre label="TOON">{`users[2]{id,name,role}:
  1,Ada,admin
  2,Bob,user`}</Pre>
        <P>
          <C>[2]</C> es el número de filas y <C>{`{id,name,role}`}</C> enumera los campos. El JSON
          de arriba ocupa 84 caracteres incluso minificado; la versión TOON ocupa 50. Los tokens no
          son caracteres, pero para un modelo de lenguaje las claves, comillas y llaves repetidas
          de JSON cuestan tokens en cada fila, y eso es lo que elimina TOON.
        </P>
      </Section>

      <Section title="Qué es TOON">
        <P>
          TOON, Token-Oriented Object Notation, es una codificación en texto del modelo de datos de
          JSON pensada para pasar datos estructurados a los grandes modelos de lenguaje. Combina la
          sangría al estilo YAML para los objetos con filas al estilo CSV para los arrays
          uniformes. El formato se describe en la{" "}
          <Ext href="https://github.com/toon-format/spec/blob/main/SPEC.md">especificación de TOON</Ext>
          , y esta herramienta convierte con su implementación de referencia,{" "}
          <Ext href="https://github.com/toon-format/toon">toon-format/toon</Ext>, que sigue la
          versión 4.4 de la especificación.
        </P>
        <P>
          El ahorro depende de la forma de los datos. Los arrays largos de registros planos con las
          mismas claves son los que más se reducen. Los objetos muy anidados o los arrays en los
          que cada elemento tiene claves distintas ganan poco, y en esos casos un JSON minificado
          normal puede ser igual de compacto.
        </P>
      </Section>

      <Section title="Cómo se convierte JSON en TOON">
        <P>
          La forma de cada valor depende de su estructura, como exige la especificación. Las claves
          mantienen el orden que tienen en el JSON, y las columnas de las tablas siguen el orden de
          las claves del primer objeto:
        </P>
        <Pre label="Array de nivel superior">{`[{"sku":"A1","qty":2,"price":9.99},{"sku":"B2","qty":1,"price":14.5}]

[2]{sku,qty,price}:
  A1,2,9.99
  B2,1,14.5`}</Pre>
        <Table
          caption="Formas de JSON y el TOON que escribe esta herramienta"
          head={["JSON", "TOON"]}
          rows={[
            [<C key="j">{`{"city":"London"}`}</C>, <C key="t">city: London</C>],
            [<C key="j">{`{"tags":["math","poetry"]}`}</C>, <C key="t">tags[2]: math,poetry</C>],
            [<C key="j">{`{"empty":[]}`}</C>, <C key="t">empty: []</C>],
            [<C key="j">{`{"obj":{}}`}</C>, <C key="t">obj:</C>],
            [<C key="j">{`[{"a":1},{"b":2}]`}</C>, <C key="t">{`[2]: y luego - a: 1 y - b: 2`}</C>],
          ]}
        />
        <P>
          Los objetos anidados se sangran con 2 espacios, como en YAML. Un array cuyos objetos
          tienen claves distintas se convierte en una lista con un elemento <C>- </C> por cada
          elemento, con el primer campo en la línea del guion:
        </P>
        <Pre label="Objetos con claves distintas">{`[2]:
  - a: 1
  - b: 2`}</Pre>
        <P>
          Otras dos formas de tabla ahorran espacio en registros estructurados. Cuando una columna
          contiene objetos que tienen todos las mismas claves, esas claves pasan a la cabecera y la
          fila se mantiene plana. Un objeto cuyos valores son objetos uniformes se convierte en una
          tabla con claves, marcada por los dos puntos de <C>[2:]</C>, con la clave de cada entrada
          al principio de su fila:
        </P>
        <Pre label="Campos anidados y filas con clave">{`{"orders":[{"id":1,"customer":{"name":"Ada","country":"DK"},"total":99},{"id":2,"customer":{"name":"Bob","country":"UK"},"total":149}]}

orders[2]{id,customer{name,country},total}:
  1,Ada,DK,99
  2,Bob,UK,149

{"users":{"alice":{"age":30,"city":"Berlin"},"bob":{"age":25,"city":"Oslo"}}}

users[2:]{age,city}:
  alice: 30,Berlin
  bob: 25,Oslo`}</Pre>
        <List>
          <Item>
            Las cadenas solo se entrecomillan cuando, de otro modo, se leerían como otra cosa: las
            cadenas vacías, las que parecen un número, <C>true</C>, <C>false</C> o <C>null</C>, las
            que contienen una coma, dos puntos, comillas, corchetes o llaves, y las que empiezan por{" "}
            <C>-</C> o <C>#</C>. Así,{" "}
            <C>{`[{"id":"007","note":"a, b"},{"id":"008","note":""}]`}</C> da las filas{" "}
            <C>&quot;007&quot;,&quot;a, b&quot;</C> y <C>&quot;008&quot;,&quot;&quot;</C>, y{" "}
            <C>{`{"flag":"true"}`}</C> da <C>flag: &quot;true&quot;</C>.
          </Item>
          <Item>
            Un objeto JSON vacío da un documento TOON vacío, como exige la especificación.
          </Item>
        </List>
      </Section>

      <Section title="Convertir TOON de vuelta a JSON">
        <P>
          El campo TOON lee cualquier documento TOON: líneas clave-valor como <C>name: Ada</C>,
          objetos anidados, arrays en línea, listas y las dos formas de tabla. Los números sin
          comillas, <C>true</C>, <C>false</C> y <C>null</C> se convierten en sus tipos JSON; todo
          lo demás se queda como cadena.
        </P>
        <Pre label="TOON a JSON">{`users[2]{id,name,role}:
  1,Ada,admin
  2,Bob,user

{
  "users": [
    {
      "id": 1,
      "name": "Ada",
      "role": "admin"
    },
    {
      "id": 2,
      "name": "Bob",
      "role": "user"
    }
  ]
}`}</Pre>
        <List>
          <Item>
            Los valores entrecomillados se quedan como cadenas, y lo mismo ocurre con los números
            con un cero a la izquierda: las filas <C>&quot;007&quot;,&quot;a, b&quot;</C> y{" "}
            <C>008,</C> dan <C>{`{"id": "007", "note": "a, b"}`}</C> y{" "}
            <C>{`{"id": "008", "note": ""}`}</C>.
          </Item>
          <Item>
            El lector es estricto, como exige por defecto la especificación. Las filas dependen de
            una sangría de 2 espacios, y se comprueban las longitudes declaradas y el ancho de las
            filas.
          </Item>
        </List>
        <Table
          caption="Entradas TOON que fallan y el mensaje que dan"
          head={["Entrada", "Mensaje"]}
          rows={[
            [
              <C key="i">users[3]{"{id,name}"}: con 2 filas</C>,
              <C key="m">Error al parsear TOON: Line 3: Expected 3 tabular rows, but got 2</C>,
            ],
            [
              <C key="i">1,Ada,x bajo users[2]{"{id,name}"}:</C>,
              <C key="m">Error al parsear TOON: Line 2: Expected 2 tabular row values, but got 3</C>,
            ],
            [
              <C key="i">name: Ada y luego name: Bob</C>,
              <C key="m">Error al parsear TOON: Line 2: Duplicate sibling key &quot;name&quot;</C>,
            ],
          ]}
        />
      </Section>

      <Section title="Privado por defecto">
        <P>
          La conversión se hace en tu navegador y no hace ninguna petición de red, así que los
          datos que preparas para un prompt no se envían a ningún sitio hasta que tú mismo los
          pegas en un modelo.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="es">Formateador de JSON</ToolLink> valida y
            minifica JSON, la referencia con la que comparar TOON.
          </Item>
          <Item>
            <ToolLink id="csv-json" locale="es">CSV a JSON</ToolLink> convierte las exportaciones
            de hojas de cálculo en los arrays de objetos que TOON comprime mejor.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="es">JSON a YAML</ToolLink> es la alternativa basada en
            sangría para datos anidados.
          </Item>
          <Item>
            <ToolLink id="text-analyzer" locale="es">Analizador de texto</ToolLink> cuenta los
            caracteres y las palabras del resultado.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Qué es TOON?",
      answer:
        "TOON, Token-Oriented Object Notation, es una codificación en texto compacta de datos JSON para prompts de modelos de lenguaje. Escribe los arrays de objetos con las mismas claves como una cabecera que enumera los campos, como users[2]{id,name,role}:, seguida de una fila separada por comas por cada objeto.",
    },
    {
      question: "¿Cuánto más pequeño es TOON que JSON?",
      answer:
        "Depende de los datos. Los arrays grandes de objetos planos con claves idénticas son los que más se reducen, porque las claves se escriben una sola vez. En el ejemplo de esta página, 84 caracteres de JSON minificado se convierten en 50 caracteres de TOON. Los datos anidados o irregulares ahorran mucho menos.",
    },
    {
      question: "¿Puedo convertir TOON de vuelta a JSON?",
      answer:
        "Sí. Escribe o pega TOON en el campo TOON y el JSON aparece encima. El lector sigue la especificación de TOON en modo estricto, así que un número de filas incorrecto, una fila con demasiadas celdas o una clave repetida muestran un error con el número de línea.",
    },
    {
      question: "¿La salida es compatible con otros parsers de TOON?",
      answer:
        "Sí. La herramienta usa la implementación de referencia de la especificación de TOON, versión 4.4, así que la salida usa la forma de cabecera estándar, conserva el orden de las claves y escribe en línea los arrays de valores simples, como tags[2]: math,poetry.",
    },
  ],
};
