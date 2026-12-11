import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every escaped and decoded value below is asserted in
// src/tools/__tests__/unicode-escape-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Escapar y desescapar Unicode: \\u, \\U, CSS y HTML",
  features: [
    "Escapa texto como secuencias \\uXXXX de JavaScript, \\u / \\U de Python, \\XXXX de CSS o &#x...; de HTML",
    "Decodifica esos mismos cuatro formatos de vuelta a texto",
    "Admite emojis y otros caracteres por encima de U+FFFF, como pares sustitutos en JavaScript",
    "Opción para escapar todos los caracteres, ASCII incluido",
    "Se ejecuta en tu navegador",
  ],
  body: (
    <>
      <Section title="Escapa o desescapa texto Unicode">
        <P>
          Elige <strong>Codificar</strong> o <strong>Decodificar</strong>, selecciona un{" "}
          <strong>Formato de escape</strong> (<strong>JavaScript</strong>,{" "}
          <strong>Python</strong>, <strong>CSS</strong> o <strong>HTML</strong>), pega tu texto y
          pulsa el botón <strong>Codificar</strong> o <strong>Decodificar</strong> que hay debajo
          de la entrada. La línea bajo los botones de formato muestra la sintaxis del formato
          seleccionado. El resultado aparece en <strong>Salida escapada</strong> o en{" "}
          <strong>Texto decodificado</strong> con un botón de copiar.
        </P>
        <P>
          Al codificar, los caracteres ASCII imprimibles (del espacio a <C>~</C>, de U+0020 a
          U+007E) se quedan como están y todo lo demás se escapa, incluidos los saltos de línea y
          las tabulaciones. Marca{" "}
          <strong>Codificar todos los caracteres (incluido ASCII)</strong> para escapar todos los
          caracteres.
        </P>
        <Table
          caption="El texto café 😀 seguido de un salto de línea, escapado en cada formato"
          head={["Formato", "Salida escapada"]}
          rows={[
            ["JavaScript", <C key="o">{"caf\\u00e9 \\ud83d\\ude00\\u000a"}</C>],
            ["Python", <C key="o">{"caf\\u00e9 \\U0001f600\\u000a"}</C>],
            ["CSS", <C key="o">{"caf\\e9  \\1f600 \\a "}</C>],
            ["HTML", <C key="o">{"caf&#xe9; &#x1f600;&#xa;"}</C>],
          ]}
        />
        <P>
          Con la opción de codificar todo marcada, <C>Hi!</C> se convierte en{" "}
          <C>{"\\u0048\\u0069\\u0021"}</C> en JavaScript, <C>{"\\48 \\69 \\21 "}</C> en CSS y{" "}
          <C>{"&#x48;&#x69;&#x21;"}</C> en HTML.
        </P>
      </Section>

      <Section title="Los cuatro formatos">
        <List>
          <Item>
            <strong>JavaScript</strong>: <C>{"\\u"}</C> y exactamente cuatro dígitos hex, la
            sintaxis de los{" "}
            <Ext href="https://tc39.es/ecma262/#sec-literals-string-literals">
              literales de cadena de ECMAScript
            </Ext>{" "}
            y de las cadenas JSON (
            <Ext href="https://www.rfc-editor.org/rfc/rfc8259#section-7">RFC 8259</Ext>). Un
            carácter por encima de U+FFFF no cabe en cuatro dígitos, así que se escribe como su
            par sustituto UTF-16: 😀 (U+1F600) se convierte en <C>{"\\ud83d\\ude00"}</C>.
          </Item>
          <Item>
            <strong>Python</strong>: <C>{"\\u"}</C> con cuatro dígitos para el Plano Multilingüe
            Básico y <C>{"\\U"}</C> con ocho dígitos por encima de él, como se describe en las{" "}
            <Ext href="https://docs.python.org/3/reference/lexical_analysis.html#escape-sequences">
              secuencias de escape de Python
            </Ext>
            . 😀 se convierte en <C>{"\\U0001f600"}</C>.
          </Item>
          <Item>
            <strong>CSS</strong>: una barra invertida y de uno a seis dígitos hex, seguidos de un
            espacio que cierra el escape, según{" "}
            <Ext href="https://www.w3.org/TR/css-syntax-3/#escaping">CSS Syntax Level 3</Ext>.
            Ese espacio forma parte del escape y no se muestra. Por eso, en <C>café 😀</C>, el
            escape <C>{"\\e9"}</C> va seguido de dos espacios en la salida de la herramienta: uno
            cierra el escape y el otro es el espacio del texto.
          </Item>
          <Item>
            <strong>HTML</strong>: una referencia de carácter numérica hexadecimal,{" "}
            <C>{"&#x"}</C>, el code point y <C>;</C>, tal como se define en el{" "}
            <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#character-references">
              estándar HTML
            </Ext>
            .
          </Item>
        </List>
        <P>
          Los cuatro formatos escriben los dígitos hex en minúsculas al codificar y aceptan
          mayúsculas o minúsculas al decodificar.
        </P>
      </Section>

      <Section title="Qué acepta Decodificar">
        <Table
          caption="Ejemplos de decodificación"
          head={["Formato", "Entrada escapada", "Texto decodificado"]}
          rows={[
            ["JavaScript", <C key="i">{"\\u0048\\u0069 \\ud83d\\ude00"}</C>, <C key="o">Hi 😀</C>],
            ["Python", <C key="i">{"\\U0001f600 caf\\u00e9"}</C>, <C key="o">😀 café</C>],
            ["CSS", <C key="i">{"caf\\e9 \\1F600 !"}</C>, <C key="o">café😀!</C>],
            ["HTML", <C key="i">{"&#x48;&#105; &#x1F600;"}</C>, <C key="o">Hi 😀</C>],
          ]}
        />
        <P>
          Los pares sustitutos de una entrada JavaScript se vuelven a unir en un solo carácter. El
          modo HTML lee tanto referencias hexadecimales (<C>{"&#x48;"}</C>) como decimales (
          <C>{"&#105;"}</C>). Todo lo que el formato seleccionado no reconoce se deja sin
          cambios:
        </P>
        <List>
          <Item>
            Las formas <C>{"\\u{1F600}"}</C> y <C>{"\\x41"}</C> de JavaScript, y escapes como{" "}
            <C>{"\\n"}</C>.
          </Item>
          <Item>
            Los escapes con nombre de Python, como <C>{"\\N{BULLET}"}</C>.
          </Item>
          <Item>
            Las entidades HTML con nombre, como <C>{"&amp;"}</C> o <C>{"&eacute;"}</C>; para las
            habituales, usa el{" "}
            <ToolLink id="html-encoder" locale="es">decodificador de entidades HTML</ToolLink>.
          </Item>
        </List>
        <P>
          Una secuencia que indica un code point más allá de U+10FFFF, como el escape CSS{" "}
          <C>{"\\110000"}</C>, no se puede decodificar y la salida muestra{" "}
          <C>Error: entrada no válida</C>.
        </P>
      </Section>

      <Section title="Usos habituales">
        <List>
          <Item>
            <strong>Encontrar caracteres invisibles.</strong> Codifica una cadena que se niega a
            coincidir y un espacio de ancho cero aparecerá como <C>{"\\u200b"}</C>, y un espacio
            de no separación como <C>{"\\u00a0"}</C>.
          </Item>
          <Item>
            <strong>Archivos fuente solo ASCII.</strong> Algunas herramientas de build, los
            archivos properties de Java y los sistemas más antiguos necesitan el texto no ASCII
            escrito como escapes <C>{"\\uXXXX"}</C>.
          </Item>
          <Item>
            <strong>Iconos y contenido en CSS.</strong> Las fuentes de iconos y la propiedad{" "}
            <C>content</C> suelen referirse a los caracteres por su code point, como{" "}
            <C>{'content: "\\2192"'}</C> para →.
          </Item>
          <Item>
            <strong>Leer logs y JSON.</strong> Los serializadores suelen escapar el texto no
            ASCII; decodifícalo para leer el original.
          </Item>
        </List>
        <P>
          Al codificar solo se escapan los caracteres fuera del ASCII imprimible. No se escapan
          las comillas ni las barras invertidas, así que la salida no es por sí sola un literal
          de cadena completo; para eso, usa también la{" "}
          <ToolLink id="escape-unescape" locale="es">herramienta de escape y unescape</ToolLink>.
        </P>
      </Section>

      <Section title="Privado por defecto">
        <P>
          El escape y el desescape se ejecutan en tu navegador. La herramienta no envía nada por
          la red ni guarda nada.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            <ToolLink id="url-encoder" locale="es">Codificador de URL</ToolLink> para bytes UTF-8
            con codificación porcentual.
          </Item>
          <Item>
            <ToolLink id="punycode" locale="es">Convertidor Punycode</ToolLink> para nombres de
            dominio internacionalizados.
          </Item>
          <Item>
            <ToolLink id="hex-text" locale="es">Texto a hex</ToolLink> y{" "}
            <ToolLink id="binary-text" locale="es">texto a binario</ToolLink> para ver los datos
            byte a byte.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo convierto texto en secuencias de escape \\u?",
      answer:
        "Elige Codificar y el formato JavaScript, pega el texto y pulsa Codificar. Los caracteres fuera del ASCII imprimible se convierten en \\uXXXX; por ejemplo, é se convierte en \\u00e9.",
    },
    {
      question: "¿Cómo se escapan los emojis en JavaScript?",
      answer:
        "Como un par sustituto UTF-16 de dos escapes \\u, porque \\u admite exactamente cuatro dígitos hex. 😀 (U+1F600) se convierte en \\ud83d\\ude00. En Python es \\U0001f600.",
    },
    {
      question: "¿Cómo decodifico \\u0048\\u0069?",
      answer:
        "Elige Decodificar y el formato JavaScript o Python, pega el texto escapado y pulsa Decodificar. \\u0048\\u0069 se decodifica como Hi.",
    },
    {
      question: "¿Por qué la salida CSS tiene un espacio después de cada escape?",
      answer:
        "En CSS, un escape hex puede tener hasta seis dígitos, y un único espacio detrás lo cierra. El espacio forma parte del escape y no se muestra en la página.",
    },
  ],
};
