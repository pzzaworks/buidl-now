import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-to-table-guide.test.tsx (parser messages as produced by V8).

export const guide: ToolGuide = {
  heading: "JSON a CSV: convierte un array JSON en una tabla",
  features: [
    "Convierte un array JSON de objetos a CSV separado por comas",
    "Fila de cabecera construida con todas las claves que aparecen en cualquier objeto",
    "Las claves que faltan y los valores null se escriben como celdas vacías",
    "Los valores con comas, comillas dobles o saltos de línea se entrecomillan y se escapan",
    "Los arrays y objetos anidados se escriben como texto JSON, y los valores simples en una columna value",
    "Muestra el mensaje de error del parser de JSON para entradas no válidas",
    "Copia el CSV con un clic",
  ],
  body: (
    <>
      <Section title="Convierte un array JSON a CSV">
        <P>
          Pega un array JSON de objetos en <strong>Array JSON</strong> y pulsa{" "}
          <strong>Convertir a CSV</strong>. Cada objeto se convierte en una fila y cada clave en
          una columna. El resultado aparece en <strong>Salida CSV</strong> con un botón de copiar,
          listo para pegarlo en una hoja de cálculo, una importación a una base de datos o un
          ticket. <strong>Restablecer</strong> vacía ambos campos.
        </P>
        <P>
          La fila de cabecera es la unión de las claves de todos los objetos, en el orden en que
          aparecen por primera vez. Un objeto al que le falta una clave recibe una celda vacía en
          esa columna, así que los registros con formas distintas siguen alineados:
        </P>
        <Pre label="Array JSON">{`[{"name":"Ada","born":1815,"languages":"English, French"},{"name":"Alan","born":1912,"field":"computing"}]`}</Pre>
        <Pre label="Salida CSV">{`name,born,languages,field
Ada,1815,"English, French",
Alan,1912,,computing`}</Pre>
        <P>
          Ada no tiene <C>field</C> y Alan no tiene <C>languages</C>, así que las dos filas acaban
          con una celda vacía. El valor <C>English, French</C> contiene una coma, por lo que se
          envuelve en comillas dobles para que se quede en una sola columna.
        </P>
      </Section>

      <Section title="Cómo se escriben los valores">
        <P>
          La salida sigue las convenciones habituales de CSV descritas en{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4180">RFC 4180</Ext>: los campos se separan
          con comas, un campo que contiene una coma, una comilla doble, un salto de línea o
          espacios en cualquiera de sus extremos se encierra entre comillas dobles, y una comilla
          doble dentro de ese campo se duplica. Los nombres de la cabecera siguen la misma regla.
          Las filas se separan con un único salto de línea (line feed).
        </P>
        <Table
          caption="Cómo aparecen los valores JSON en la salida CSV"
          head={["Valor JSON", "Celda CSV"]}
          rows={[
            [<C key="j">1815</C>, <C key="c">1815</C>],
            [<C key="j">&quot;Ada&quot;</C>, <C key="c">Ada</C>],
            [<C key="j">null</C>, "Celda vacía"],
            ["Clave que falta en el objeto", "Celda vacía"],
            [<C key="j">{`"say \\"hi\\""`}</C>, <C key="c">{`"say ""hi"""`}</C>],
            [<C key="j">{`"line1\\nline2"`}</C>, <span key="c">Entrecomillado, con el salto de línea dentro de las comillas</span>],
            [<C key="j">{`["a","b"]`}</C>, <C key="c">{`"[""a"",""b""]"`}</C>],
            [<C key="j">{`{"x":1}`}</C>, <C key="c">{`"{""x"":1}"`}</C>],
          ]}
        />
        <P>
          Los números y los booleanos se escriben como texto, así que es la hoja de cálculo la que
          decide cómo leerlos al importar el archivo. Las cadenas se escriben sin comillas
          alrededor salvo que las necesiten.
        </P>
      </Section>

      <Section title="Errores y casos límite">
        <List>
          <Item>
            <strong>No es un array.</strong> Un solo objeto como <C>{`{"name":"Ada"}`}</C>{" "}
            muestra <C>La entrada debe ser un array JSON</C>. Envuélvelo entre corchetes para
            obtener una tabla de una fila.
          </Item>
          <Item>
            <strong>Array vacío.</strong> <C>[]</C> muestra <C>El array está vacío</C>, porque no
            hay ninguna fila con la que construir una cabecera.
          </Item>
          <Item>
            <strong>JSON no válido.</strong> La herramienta muestra el mensaje del propio parser
            del navegador. Para <C>{`[{"name": "Ada",}]`}</C>, los navegadores basados en Chromium
            indican{" "}
            <C>Expected double-quoted property name in JSON at position 16 (line 1 column 17)</C>.
            Si la causa no es evidente, pásalo antes por el{" "}
            <ToolLink id="json-formatter" locale="es">formateador de JSON</ToolLink>.
          </Item>
          <Item>
            <strong>Objetos y arrays anidados.</strong> La herramienta no divide los datos
            anidados en columnas adicionales. Cada valor anidado se escribe como texto JSON compacto
            en su celda, así que no se pierde nada y un programa puede volver a analizarlo. Para
            tener un campo anidado en su propia columna, extráelo antes con{" "}
            <ToolLink id="json-path" locale="es">JSON path</ToolLink>.
          </Item>
          <Item>
            <strong>Saltos de línea dentro de los valores.</strong> Una cadena con un salto de
            línea se entrecomilla, así que el salto de línea se queda dentro de una celda cuando una
            hoja de cálculo o un parser de CSV lee el archivo.
          </Item>
          <Item>
            <strong>Comas en las claves.</strong> Los nombres de la cabecera se entrecomillan igual
            que los valores, así que <C>{`[{"city, country":"London, UK"}]`}</C> da la cabecera{" "}
            <C>&quot;city, country&quot;</C> y la fila <C>&quot;London, UK&quot;</C>.
          </Item>
          <Item>
            <strong>Arrays de valores simples.</strong> Un array como <C>[1,2,3]</C> da una sola
            columna <C>value</C> con una fila por elemento. En un array mixto como{" "}
            <C>{`[{"name":"Ada"},"Alan"]`}</C>, los objetos rellenan sus propias columnas y los
            valores simples van a la columna <C>value</C>: <C>name,value</C>, después <C>Ada,</C>{" "}
            y <C>,Alan</C>.
          </Item>
        </List>
        <Pre label="Valores anidados, comillas y un salto de línea">{`[{"id":1,"tags":["a","b"],"meta":{"x":1},"quote":"say \\"hi\\"","note":"line1\\nline2","n":null}]

id,tags,meta,quote,note,n
1,"[""a"",""b""]","{""x"":1}","say ""hi""","line1
line2",`}</Pre>
        <Pre label="Array de valores simples">{`[1,2,3]

value
1
2
3`}</Pre>
      </Section>

      <Section title="Abrir el CSV en una hoja de cálculo">
        <P>
          La salida siempre va separada por comas. Excel, en las configuraciones regionales que
          usan la coma como separador decimal, como gran parte de Europa, espera punto y coma
          cuando abres directamente un archivo <C>.csv</C>. En ese caso, usa el cuadro de
          importación (Datos, Desde texto/CSV) y elige la coma como delimitador, o convierte con{" "}
          <ToolLink id="csv-json" locale="es">CSV a JSON</ToolLink>, que puede generar una salida
          separada por punto y coma o por tabuladores a partir del mismo JSON.
        </P>
        <P>
          Google Sheets y LibreOffice detectan la coma automáticamente cuando pegas o importas el
          texto.
        </P>
      </Section>

      <Section title="Funciona en tu navegador">
        <P>
          El análisis y la conversión se hacen en tu navegador con el <C>JSON.parse</C> integrado.
          La herramienta no hace ninguna petición de red con tus datos y no los guarda, así que
          sirve para exportaciones que contienen registros de clientes o campos internos, en un
          dispositivo de confianza.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            <ToolLink id="csv-json" locale="es">CSV a JSON</ToolLink> convierte en las dos
            direcciones y te deja elegir coma, punto y coma o tabulador.
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="es">Formateador de JSON</ToolLink> valida la
            entrada y la muestra de forma legible antes de convertirla.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="es">JSON a YAML</ToolLink> y{" "}
            <ToolLink id="json-toon" locale="es">JSON a TOON</ToolLink> convierten los mismos datos
            a otros formatos de texto.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo convierto JSON a CSV?",
      answer:
        "Pega un array JSON de objetos en el campo Array JSON y pulsa Convertir a CSV. Cada objeto se convierte en una fila y cada clave que aparece en cualquier objeto se convierte en una columna. Copia el resultado de Salida CSV.",
    },
    {
      question: "¿Por qué la herramienta dice «La entrada debe ser un array JSON»?",
      answer:
        "La entrada se ha analizado como JSON pero no es un array, normalmente porque es un solo objeto. Envuélvela entre corchetes, por ejemplo [{\"name\":\"Ada\"}], o extrae antes el array de una respuesta más grande.",
    },
    {
      question: "¿Qué pasa con los objetos y arrays anidados?",
      answer:
        "Se escriben como texto JSON compacto en una celda, por ejemplo {\"x\":1}, entrecomillados y con las comillas internas duplicadas. No se pierde nada, pero no se dividen en columnas separadas; extrae antes los campos anidados si los necesitas en sus propias columnas.",
    },
    {
      question: "¿Qué pasa si mis objetos tienen claves distintas?",
      answer:
        "La cabecera contiene todas las claves que aparecen en cualquier objeto, en el orden en que aparecen por primera vez. Las filas a las que les falta una clave reciben una celda vacía en esa columna, y los valores null también se escriben como celdas vacías.",
    },
  ],
};
