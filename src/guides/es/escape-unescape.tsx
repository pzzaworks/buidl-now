import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/escape-unescape-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Escapar y desescapar cadenas para JSON y JavaScript",
  features: [
    "Modo cadena JSON: salida que JSON.parse acepta, sin tocar las comillas simples",
    "Modo cadena JavaScript: salida que funciona dentro de literales '...' o \"...\"",
    "Desescapar es la inversa exacta de Escapar, así que cada cadena hace el viaje de ida y vuelta",
    "Desescapa \\uXXXX en ambos modos, y además \\xHH, \\u{...} y \\0 en modo JavaScript",
    "Error claro con la posición de una secuencia de escape no válida",
    "Funciona en tu navegador",
  ],
  body: (
    <>
      <Section title="Escapa o desescapa una cadena">
        <P>
          Elige <strong>Cadena JSON</strong> o <strong>Cadena JavaScript</strong> arriba, pega el
          texto en <strong>Texto de entrada</strong> y pulsa <strong>Escapar</strong> para
          convertir los caracteres especiales en secuencias con barra invertida, o{" "}
          <strong>Desescapar</strong> para convertir esas secuencias de nuevo en caracteres reales.
          El resultado aparece en <strong>Salida</strong> con un botón para copiar. Cambiar de modo
          borra el resultado; <strong>Restablecer</strong> borra ambos campos.
        </P>
        <P>
          Escapar es lo que necesitas antes de meter texto dentro de una cadena entre comillas:
          una línea de log en un fixture JSON, un mensaje de varias líneas en una constante de
          JavaScript o una ruta de Windows en un valor de configuración. Desescapar es lo
          contrario, para cuando copias una cadena de un archivo JSON, de código fuente o de un log
          y quieres leerla con sus saltos de línea reales.
        </P>
        <Pre label="Texto de entrada">{`
He said "hi"
	it's C:\\temp
`}</Pre>
        <Pre label="Salida (Cadena JSON, Escapar)">{`
He said \\"hi\\"\\n\\tit's C:\\\\temp
`}</Pre>
        <Pre label="Salida (Cadena JavaScript, Escapar)">{`
He said \\"hi\\"\\n\\tit\\'s C:\\\\temp
`}</Pre>
        <P>
          El salto de línea se convirtió en <C>\n</C>, el tabulador en <C>\t</C>, las comillas
          dobles recibieron una barra invertida y la barra invertida de la ruta se duplicó. Solo el
          modo JavaScript escapa la comilla simple: JSON no tiene el escape <C>\&apos;</C>, y un
          parser de JSON lo rechaza.
        </P>
      </Section>

      <Section title="Los dos modos">
        <Table
          caption="Qué escapa cada modo"
          head={["Carácter", "Cadena JSON", "Cadena JavaScript"]}
          rows={[
            ["Barra invertida", <C key="j">\\</C>, <C key="s">\\</C>],
            ["Comilla doble", <C key="j">\&quot;</C>, <C key="s">\&quot;</C>],
            ["Comilla simple", "sin cambios", <C key="s">\&apos;</C>],
            ["Salto de línea, retorno de carro, tabulador", <C key="j">\n \r \t</C>, <C key="s">\n \r \t</C>],
            ["Retroceso, salto de página", <C key="j">\b \f</C>, <C key="s">\b \f</C>],
            ["Tabulador vertical", <C key="j">\u000b</C>, <C key="s">\v</C>],
            ["Otros caracteres de control, como U+0001", <C key="j">\u0001</C>, <C key="s">\x01</C>],
            ["Separadores de línea y de párrafo (U+2028, U+2029)", "sin cambios", <C key="s">\u2028 \u2029</C>],
          ]}
        />
        <P>
          El modo JSON sigue{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc8259#section-7">RFC 8259</Ext> y da el
          mismo resultado que <C>JSON.stringify</C> sin las comillas de los extremos. El modo
          JavaScript sigue las reglas de los literales de cadena de{" "}
          <Ext href="https://tc39.es/ecma262/#sec-literals-string-literals">ECMAScript</Ext>, y su
          salida funciona tanto entre comillas simples como dobles. En ambos modos, el resto de
          caracteres pasa sin cambios: <C>café 🚀 `tick`</C> se escapa exactamente al mismo
          texto. Para los template literals, los backticks y <C>{"${"}</C> no se escapan.
        </P>
      </Section>

      <Section title="Desescapar">
        <P>
          Desescapar lee el texto una sola vez de izquierda a derecha, así que una barra invertida
          escapada siempre es una unidad. Eso lo convierte en la inversa exacta de Escapar:{" "}
          <C>C:\new</C> se escapa a <C>C:\\new</C>, y al desescapar <C>C:\\new</C> se recupera{" "}
          <C>C:\new</C>, no un salto de línea. Los saltos de línea reales y los demás caracteres
          sin escapar de la entrada se mantienen.
        </P>
        <Pre label="Texto de entrada (Desescapar)">{`
Line 1\\nLine 2\\t\\"quoted\\"
`}</Pre>
        <Pre label="Salida">{`
Line 1
Line 2	"quoted"
`}</Pre>
        <P>
          Ambos modos decodifican <C>\uXXXX</C>, así que <C>caf\u00e9</C> se convierte en{" "}
          <C>café</C> y el par sustituto <C>\ud83d\ude80</C> se convierte en <C>🚀</C>. El modo
          JavaScript también acepta <C>\xHH</C>, <C>{"\\u{...}"}</C>, <C>\v</C>, <C>\0</C> y{" "}
          <C>\&apos;</C>: <C>{"\\x41 \\u00e9 \\u{1F680}"}</C> se convierte en <C>A é 🚀</C>.
        </P>
        <P>
          Una secuencia que la sintaxis elegida no define se informa con su posición en lugar de
          intentar adivinarla. En modo JSON, <C>\x41</C> muestra{" "}
          <C>Secuencia de escape no válida \x en la posición 1.</C> y <C>{"it\\'s"}</C> muestra{" "}
          <C>Secuencia de escape no válida \&apos; en la posición 3.</C> Lo mismo ocurre con un{" "}
          <C>\u00e</C> incompleto, con una barra invertida suelta al final y con los escapes octales
          heredados como <C>\1</C> en modo JavaScript.
        </P>
      </Section>

      <Section title="Límites">
        <List>
          <Item>
            <strong>El texto no ASCII no se escapa.</strong> Ambos modos mantienen las letras con
            tilde y los emojis tal cual, lo cual es válido en JSON y JavaScript con UTF-8. Usa el{" "}
            <ToolLink id="unicode-escape" locale="es">
              codificador de escape Unicode
            </ToolLink>{" "}
            para convertirlos en secuencias <C>\uXXXX</C>.
          </Item>
          <Item>
            <strong>No sirve para HTML ni URL.</strong> Los escapes con barra invertida no
            significan nada para un navegador. Para marcado usa el{" "}
            <ToolLink id="html-encoder" locale="es">
              codificador HTML
            </ToolLink>
            , y para query strings el{" "}
            <ToolLink id="url-encoder" locale="es">
              codificador de URL
            </ToolLink>
            .
          </Item>
        </List>
      </Section>

      <Section title="Herramientas relacionadas">
        <P>
          Para comprobar que un documento JSON con cadenas escapadas es válido, pégalo en el{" "}
          <ToolLink id="json-formatter" locale="es">
            formateador JSON
          </ToolLink>
          . Para ver los bytes en bruto de una cadena, incluidos los caracteres invisibles,
          conviértela con{" "}
          <ToolLink id="hex-text" locale="es">
            hex a texto
          </ToolLink>
          , y para codificar una cadena entera para transportarla usa{" "}
          <ToolLink id="base64-text" locale="es">
            texto Base64
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Privacidad">
        <P>
          El escapado y el desescapado se ejecutan en tu navegador. La herramienta no envía ni
          guarda tu texto, así que las líneas de log y los valores de configuración con detalles
          internos se quedan en tu dispositivo.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo escapo una cadena para JSON?",
      answer:
        "Elige Cadena JSON, pega el texto en Texto de entrada y pulsa Escapar. Las barras invertidas se duplican, las comillas dobles reciben una barra invertida y los caracteres de control, como los saltos de línea, se convierten en \\n o \\uXXXX. Las comillas simples se quedan como están, así que el resultado es válido dentro de una cadena JSON.",
    },
    {
      question: "¿Cómo escapo una cadena para JavaScript?",
      answer:
        "Elige Cadena JavaScript y pulsa Escapar. Se escapan las barras invertidas, los dos tipos de comillas y los caracteres de control, así que el resultado funciona dentro de un literal de cadena entre comillas simples o dobles.",
    },
    {
      question: "¿Cómo convierto \\n en saltos de línea reales?",
      answer:
        "Pega el texto escapado y pulsa Desescapar. Cada secuencia de escape se sustituye por el carácter que representa, y una barra invertida escapada seguida de n se queda como una barra invertida y la letra n.",
    },
    {
      question: "¿Por qué Desescapar informa de una secuencia de escape no válida?",
      answer:
        "El texto contiene una secuencia con barra invertida que el modo elegido no define, como \\x41 o \\' en modo JSON. Cambia a Cadena JavaScript si el texto viene de código fuente JavaScript, o corrige la secuencia en la posición indicada.",
    },
  ],
};
