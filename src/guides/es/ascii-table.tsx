import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Rows, counts and search results below are asserted against the tool in
// src/tools/__tests__/ascii-table-guide.test.tsx.

const controlRows = [
  ["0", "0x00", "NUL", <C key="e">\0</C>, "Terminador de cadenas en C"],
  ["9", "0x09", "HT", <C key="e">\t</C>, "Tabulador"],
  ["10", "0x0A", "LF", <C key="e">\n</C>, "Fin de línea en Linux y macOS"],
  ["13", "0x0D", "CR", <C key="e">\r</C>, "Junto con LF (CR LF) en Windows y en las cabeceras HTTP"],
  ["27", "0x1B", "ESC", <C key="e">\x1b</C>, "Inicia las secuencias de color y de cursor de la terminal"],
  ["127", "0x7F", "DEL", "", "Borrar"],
];

export const guide: ToolGuide = {
  heading: "Tabla ASCII: códigos en decimal, hex, octal y binario",
  features: [
    "Los 128 caracteres ASCII con sus valores en decimal, hex, octal y binario de 8 bits",
    "Nombres y abreviaturas de los 33 caracteres de control",
    "Búsqueda por decimal, hex, carácter o descripción",
    "Filtro por rango decimal",
    "Muestra solo los caracteres imprimibles o solo los de control",
  ],
  body: (
    <>
      <Section title="Encuentra el código de un carácter">
        <P>
          La tabla muestra los 128 caracteres ASCII, uno por fila, con las columnas{" "}
          <strong>Dec</strong>, <strong>Hex</strong>, <strong>Oct</strong>,{" "}
          <strong>Binario</strong>, <strong>Carácter</strong> y <strong>Descripción</strong>.
          Puedes acotarla de tres formas, que se pueden combinar:
        </P>
        <List>
          <Item>
            <strong>Buscar</strong> compara con el valor decimal, el valor hex, el carácter y los
            nombres de los caracteres de control, sin distinguir mayúsculas y minúsculas. Los
            valores hex, octales y binarios con un prefijo como <C>0x41</C> se buscan de forma
            exacta.
          </Item>
          <Item>
            <strong>Filtrar por rango (decimal)</strong> deja las filas desde Inicio hasta Fin,
            ambos incluidos. De 48 a 57 se obtienen los diez dígitos.
          </Item>
          <Item>
            <strong>Todos (128)</strong>, <strong>Imprimibles (95)</strong> y{" "}
            <strong>Control (33)</strong> cambian entre grupos de caracteres.{" "}
            <strong>Restablecer</strong> borra todos los filtros.
          </Item>
        </List>
        <P>
          Una búsqueda de <C>65</C> devuelve dos filas, porque 65 es un valor decimal y también un
          valor hex:
        </P>
        <Table
          caption="Resultado de la búsqueda de 65"
          head={["Dec", "Hex", "Oct", "Binario", "Carácter", "Descripción"]}
          rows={[
            ["65", "0x41", "101", "01000001", "A", "Carácter «A»"],
            ["101", "0x65", "145", "01100101", "e", "Carácter «e»"],
          ]}
        />
      </Section>

      <Section title="Consejos de búsqueda">
        <List>
          <Item>
            <strong>Los números con prefijo son exactos.</strong> <C>0x41</C> o <C>\x41</C> (hex),{" "}
            <C>0o101</C> (octal) y <C>0b1000001</C> (binario) devuelven cada uno solo la fila del
            65, <C>A</C>.
          </Item>
          <Item>
            <strong>Los números sin prefijo coinciden en cualquier parte de Dec o Hex.</strong>{" "}
            <C>41</C> encuentra tanto el 41 (<C>)</C>) como el 0x41 (<C>A</C>).
          </Item>
          <Item>
            <strong>Un solo carácter encuentra ese carácter.</strong> <C>a</C> (o{" "}
            <C>&apos;a&apos;</C> entre comillas) devuelve <C>A</C> y <C>a</C>, porque la búsqueda
            no distingue mayúsculas y minúsculas. Un solo dígito también coincide con el código
            que tiene ese valor decimal: <C>5</C> devuelve ENQ (5) y el dígito <C>5</C> (53).
          </Item>
          <Item>
            <strong>Busca los caracteres de control por su nombre.</strong> <C>LF</C> encuentra el
            salto de línea (10), <C>del</C> encuentra el 127, y <C>esc</C> encuentra tanto ESC
            (27) como DLE (16), cuyo nombre es Data Link Escape. La etiqueta «Carácter &apos;X&apos;»
            de las filas imprimibles no entra en la búsqueda, así que una palabra como{" "}
            <C>character</C> no encuentra nada.
          </Item>
          <Item>
            <strong>Los espacios alrededor de la consulta se ignoran.</strong> Pegar{" "}
            <C> 65 </C> funciona igual que <C>65</C>.
          </Item>
          <Item>
            <strong>Inicio debe ser menor que Fin.</strong> Un rango como de 90 a 65 no muestra
            ninguna fila.
          </Item>
        </List>
      </Section>

      <Section title="Cómo se organiza ASCII">
        <P>
          ASCII es un código de 7 bits: 128 valores, de 0 a 127, estandarizado como ANSI X3.4 y
          descrito para su uso en redes en{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc20">RFC 20</Ext>. La herramienta muestra
          la columna binaria con 8 dígitos, ya que el valor ocupa un byte con el bit más alto a
          cero.
        </P>
        <Table
          caption="Rangos ASCII"
          head={["Rango (decimal)", "Hex", "Contenido"]}
          rows={[
            ["0-31 y 127", "0x00-0x1F, 0x7F", "Caracteres de control (33)"],
            ["32", "0x20", "Espacio, que se muestra como ␣ en la columna Carácter"],
            ["48-57", "0x30-0x39", "Dígitos 0-9"],
            ["65-90", "0x41-0x5A", "Mayúsculas A-Z"],
            ["97-122", "0x61-0x7A", "Minúsculas a-z"],
            ["Resto de 33-126", "", "Signos de puntuación y símbolos"],
          ]}
        />
        <P>Esta organización tiene algunas propiedades útiles:</P>
        <List>
          <Item>
            Una letra mayúscula y su minúscula se diferencian en 32 (<C>0x20</C>, un único bit):{" "}
            <C>A</C> es 65 y <C>a</C> es 97, así que al invertir ese bit cambia la mayúscula o
            minúscula.
          </Item>
          <Item>
            El valor de un dígito es su código menos 48: <C>7</C> es 55.
          </Item>
          <Item>
            El grupo Imprimibles (de 32 a 126) incluye el espacio. El grupo Control va de 0 a 31
            más el 127 (DEL), por eso tiene 33 entradas.
          </Item>
        </List>
      </Section>

      <Section title="Caracteres de control con los que te vas a encontrar">
        <Table
          caption="Caracteres de control habituales"
          head={["Dec", "Hex", "Nombre", "Escape", "Dónde lo ves"]}
          rows={controlRows}
        />
        <P>
          Los finales de línea son la fuente habitual de problemas: un archivo escrito en Windows
          termina cada línea con CR LF (13 10), mientras que las herramientas de Unix esperan solo
          LF. Un <C>\r</C> suelto al final de una línea rompe los scripts de shell y las
          comparaciones de cadenas. El{" "}
          <ToolLink id="hex-text" locale="es">codificador/decodificador hex</ToolLink> muestra los
          bytes en bruto de un texto, para que puedas localizar los pares <C>0d 0a</C>.
        </P>
      </Section>

      <Section title="ASCII en código">
        <Pre label="JavaScript">{`
"A".charCodeAt(0);                       // 65
String.fromCharCode(0x41);               // "A"
(65).toString(16);                       // "41"
(65).toString(2).padStart(8, "0");       // "01000001"
String.fromCharCode("g".charCodeAt(0) ^ 0x20); // "G"
`}</Pre>
        <Pre label="Shell">{`
printf '%d\\n' "'A"    # 65
printf '\\x41\\n'      # A
printf 'A' | xxd      # hex dump shows the byte 41
`}</Pre>
      </Section>

      <Section title="Más allá del 127">
        <P>
          La tabla termina en 127 porque ASCII termina ahí. Los valores de 128 a 255 no son
          ASCII: las llamadas tablas de ASCII extendido son páginas de códigos distintas, como
          ISO-8859-1 o Windows 1252, que no coinciden entre sí. Hoy el texto es casi siempre{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3629">UTF-8</Ext>, que conserva del 0 al 127
          exactamente como en ASCII y codifica cualquier otro carácter con entre dos y cuatro
          bytes, cada uno de 128 o más. Por tanto, cualquier archivo ASCII también es UTF-8
          válido.
        </P>
        <P>
          Para caracteres que no son ASCII, usa el{" "}
          <ToolLink id="unicode-escape" locale="es">codificador de escapes Unicode</ToolLink>; para
          convertir cadenas completas, el{" "}
          <ToolLink id="binary-text" locale="es">codificador/decodificador binario</ToolLink>; y para
          valores sueltos en cualquier base, el{" "}
          <ToolLink id="number-base" locale="es">conversor de bases numéricas</ToolLink>.
        </P>
      </Section>

      <Section title="Privacidad">
        <P>
          La tabla se genera en tu navegador y las búsquedas nunca salen de la página. Nada de lo
          que escribes se envía a un servidor.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cuál es el código ASCII de la A?",
      answer:
        "La A mayúscula es 65 en decimal, 0x41 en hex, 101 en octal y 01000001 en binario. La a minúscula es 97 (0x61), exactamente 32 más, y eso se cumple con todas las letras.",
    },
    {
      question: "¿Cuántos caracteres ASCII hay?",
      answer:
        "128, numerados del 0 al 127. 95 son imprimibles (del 32 al 126, incluido el espacio) y 33 son caracteres de control (del 0 al 31, más el 127 para DEL).",
    },
    {
      question: "¿Qué diferencia hay entre LF y CR?",
      answer:
        "LF (line feed, salto de línea, 10, \\n) termina una línea en Linux y macOS. CR (carriage return, retorno de carro, 13, \\r) se usa junto con LF como CR LF en Windows y en protocolos como HTTP. Mezclarlos es una causa habitual de scripts rotos y de comparaciones de texto que fallan.",
    },
    {
      question: "¿Cómo busco un carácter por su código hex?",
      answer:
        "Escribe el código con su prefijo, como 0x41 o \\x41, y la tabla muestra exactamente esa fila (65, A). Sin el prefijo, 41 coincide en cualquier parte de las columnas decimal y hex, así que devuelve tanto el 41 como el 0x41. Los prefijos octal (0o101) y binario (0b1000001) funcionan igual.",
    },
    {
      question: "¿Se incluye el ASCII extendido (de 128 a 255)?",
      answer:
        "No. ASCII solo define del 0 al 127. Los valores superiores pertenecen a otras codificaciones, como ISO-8859-1, Windows 1252 o UTF-8, y en cada una significan caracteres distintos, así que la tabla no los muestra.",
    },
  ],
};
