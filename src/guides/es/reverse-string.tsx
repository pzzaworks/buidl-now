import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every reversed output and count below is asserted in
// src/tools/__tests__/reverse-string-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Invertir texto: da la vuelta a un texto online",
  features: [
    "Invierte el texto carácter por carácter mientras escribes",
    "Los emojis, las banderas y las letras con tilde se mantienen intactos",
    "Funciona con texto de varias líneas",
    "Pasa el texto invertido de vuelta a la entrada",
    "Recuento de caracteres y palabras de la entrada",
    "Copia el texto invertido con un clic",
    "Funciona en tu navegador",
  ],
  body: (
    <>
      <Section title="Invierte cualquier texto">
        <P>
          Escribe o pega en <strong>Texto de entrada</strong> y la versión invertida aparece en{" "}
          <strong>Texto invertido</strong> mientras escribes, con un botón para copiarla. No hay
          ningún botón que pulsar. Debajo de los dos campos, <strong>Caracteres</strong> y{" "}
          <strong>Palabras</strong> muestran los recuentos de la entrada.
        </P>
        <Pre label="Texto de entrada → Texto invertido">{`Hello, World!
!dlroW ,olleH`}</Pre>
        <P>
          Aquí <strong>Caracteres</strong> muestra 13 y <strong>Palabras</strong> muestra 2. Las
          palabras se cuentan como tramos de texto separados por espacios, tabuladores o saltos
          de línea, así que la puntuación forma parte de la palabra con la que está pegada.
        </P>
        <List>
          <Item>
            <strong>Intercambiar entrada/salida</strong> copia el texto invertido en la entrada,
            lo que lo vuelve a invertir. Intercambiar <C>stressed</C> deja <C>desserts</C> en la
            entrada y otra vez <C>stressed</C> en la salida. El botón está desactivado mientras
            no haya nada que intercambiar.
          </Item>
          <Item>
            <strong>Restablecer</strong> borra la entrada y, con ella, la salida y los recuentos.
          </Item>
        </List>
      </Section>

      <Section title="Qué se invierte">
        <P>
          Toda la entrada se invierte como una sola cadena, incluidos los espacios, la
          puntuación y los saltos de línea. Eso significa que se invierte el orden de las líneas
          además de las letras que contienen, y también el orden de las palabras. No invierte el
          orden de las palabras manteniendo legible cada una.
        </P>
        <Table
          caption="Ejemplos de texto invertido"
          head={["Texto de entrada", "Texto invertido", "Nota"]}
          rows={[
            [<C key="i">Hello, World!</C>, <C key="o">!dlroW ,olleH</C>, "La puntuación y los espacios también se mueven"],
            [<C key="i">never odd or even</C>, <C key="o">neve ro ddo reven</C>, "Un palíndromo: las mismas letras, los espacios caen en otro sitio"],
            [<C key="i">stressed</C>, <C key="o">desserts</C>, "Un anagrama inverso: otra palabra al revés"],
            [<C key="i">first / second (two lines)</C>, <C key="o">dnoces / tsrif</C>, "La segunda línea pasa a ser la primera"],
            [<C key="i">0x1234</C>, <C key="o">4321x0</C>, "Invertido por carácter, no por byte"],
          ]}
        />
        <P>
          La última fila importa para los datos hex. Invertir <C>0x1234</C> carácter por
          carácter da <C>4321x0</C>, que no es un intercambio de bytes: los bytes <C>12 34</C> en
          orden inverso son <C>34 12</C>. Si estás convirtiendo entre big-endian y little-endian,
          invierte los bytes en pares de dígitos hex.
        </P>
      </Section>

      <Section title="Emojis y letras con tilde">
        <P>
          La herramienta invierte clústeres de grafemas, las unidades que un lector ve como un
          solo carácter, tal como los definen las reglas de{" "}
          <Ext href="https://www.unicode.org/reports/tr29/">segmentación de texto Unicode</Ext>.
          Muchos caracteres se guardan como más de una unidad de código, e invertir las unidades
          de código en bruto los rompería. Mantener los clústeres enteros significa que:
        </P>
        <List>
          <Item>
            <strong>Los emojis se mantienen intactos.</strong> <C>a😀b</C> se invierte como{" "}
            <C>b😀a</C>. Las banderas, los emojis de familia construidos con unificadores y los
            emojis con tono de piel son cada uno un solo clúster, así que{" "}
            <C>🇹🇷 👨‍👩‍👧 👍🏽</C> se convierte en <C>👍🏽 👨‍👩‍👧 🇹🇷</C>.
          </Item>
          <Item>
            <strong>Las tildes se quedan en su letra.</strong> Si <C>café</C> se escribe como{" "}
            <C>e</C> más el acento combinable U+0301, el acento se mueve con la <C>e</C> y el
            resultado es <C>éfac</C>, igual que con la <C>é</C> precompuesta (U+00E9).
          </Item>
          <Item>
            <strong>Caracteres cuenta lo que ves.</strong> Un emoji cuenta como 1, así que{" "}
            <C>a😀b</C> muestra 3 y <C>🇹🇷 👨‍👩‍👧 👍🏽</C> muestra 5, espacios incluidos.
          </Item>
        </List>
        <P>
          Para hacer lo mismo en tu propio código, divide el texto con{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
            Intl.Segmenter
          </Ext>{" "}
          en lugar de <C>split(&quot;&quot;)</C>:
        </P>
        <Pre label="JavaScript: invertir por clúster de grafemas">{`const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
const reversed = Array.from(segmenter.segment(text), (s) => s.segment)
  .reverse()
  .join("");`}</Pre>
      </Section>

      <Section title="Cuándo es útil el texto invertido">
        <List>
          <Item>Para comprobar si una palabra o una frase es un palíndromo.</Item>
          <Item>Para crear cadenas de prueba para parsers, índices de búsqueda y rutinas de ordenación.</Item>
          <Item>Para acertijos, juegos de palabras y efectos sencillos de texto en espejo.</Item>
        </List>
        <P>
          Invertir no es cifrar ni ofuscar: cualquiera puede deshacerlo con la misma herramienta.
        </P>
      </Section>

      <Section title="Herramientas de texto relacionadas">
        <P>
          Para otra transformación sencilla de letras, prueba el{" "}
          <ToolLink id="rot13" locale="es">
            cifrado ROT13
          </ToolLink>
          . Para ver las unidades de código y los escapes que hay detrás de un emoji o una tilde,
          usa el{" "}
          <ToolLink id="unicode-escape" locale="es">
            codificador de escape Unicode
          </ToolLink>{" "}
          o el{" "}
          <ToolLink id="hex-text" locale="es">
            codificador hex
          </ToolLink>
          . Para cambiar mayúsculas y minúsculas, usa el{" "}
          <ToolLink id="case-converter" locale="es">
            convertidor de mayúsculas y minúsculas
          </ToolLink>
          , y para estadísticas de palabras, frases y tiempo de lectura, el{" "}
          <ToolLink id="text-analyzer" locale="es">
            analizador de texto
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Privado por defecto">
        <P>
          El texto se invierte en tu navegador mientras escribes. La herramienta no hace ninguna
          petición de red con tu entrada y no la guarda.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo invierto un texto online?",
      answer:
        "Escribe o pega tu texto en Texto de entrada. La versión invertida aparece al instante en Texto invertido, con un botón para copiarla. Intercambiar entrada/salida pasa el resultado de vuelta a la entrada.",
    },
    {
      question: "¿Invierte las palabras o las letras?",
      answer:
        "Las letras. Todo el texto se invierte carácter por carácter, incluidos los espacios y los saltos de línea, así que se invierten tanto las letras de cada palabra como el orden de las palabras.",
    },
    {
      question: "¿Funciona con emojis y letras con tilde?",
      answer:
        "Sí. La herramienta invierte clústeres de grafemas en lugar de unidades de código UTF-16, así que los emojis, las banderas, los tonos de piel y las letras con acentos combinables se mantienen intactos. a😀b se invierte como b😀a, y el emoji cuenta como un carácter.",
    },
    {
      question: "¿Cómo compruebo si una palabra es un palíndromo?",
      answer:
        "Pégala y compara la entrada con el texto invertido: racecar se invierte como racecar. En las frases, quita antes los espacios y la puntuación y pásalo todo a minúsculas o a mayúsculas, porque el texto se invierte exactamente como está escrito, así que never odd or even vuelve como neve ro ddo reven.",
    },
  ],
};
