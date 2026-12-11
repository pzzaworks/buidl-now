import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// A-M pair with N-Z: each row reads both ways, because ROT13 is its own inverse.
const alphabetRows = Array.from(alphabet.slice(0, 13), (letter, index) => {
  const partner = alphabet[index + 13];
  return [letter, partner, partner, letter];
});

export const guide: ToolGuide = {
  heading: "Decodificador y codificador ROT13",
  features: [
    "Decodifica texto en ROT13",
    "Codifica texto con ROT13",
    "Respeta las mayúsculas y las minúsculas",
    "Deja sin cambios los dígitos, la puntuación, los espacios y los saltos de línea",
    "Copia el resultado con un clic",
  ],
  body: (
    <>
      <Section title="Decodifica o codifica ROT13">
        <P>
          Pega tu texto y pulsa <strong>Convertir (ROT13)</strong>. El mismo botón decodifica y
          codifica, porque aplicar ROT13 dos veces devuelve el texto original: <C>Uryyb</C> se
          convierte en <C>Hello</C>, y <C>Hello</C> se convierte en <C>Uryyb</C>.
        </P>
        <P>
          Solo se mueven las 26 letras latinas A-Z y a-z. Cada una se desplaza 13 posiciones y
          conserva si es mayúscula o minúscula. Los dígitos, la puntuación, los espacios y los
          saltos de línea se quedan exactamente donde están, igual que las letras con tilde y
          otros sistemas de escritura: <C>café</C> se convierte en <C>pnsé</C>. La conversión se
          hace en tu navegador; la herramienta no envía ni guarda tu texto.
        </P>
      </Section>

      <Section title="Cómo funciona ROT13">
        <P>
          ROT13 significa «rotar 13 posiciones». Escribe el alfabeto en un círculo y sustituye
          cada letra por la que está 13 pasos más adelante. Como el alfabeto tiene 26 letras, 13
          es exactamente la mitad del círculo, así que la A y la N se intercambian, la B y la O se
          intercambian, y así sucesivamente:
        </P>
        <Table
          caption="Tabla de sustitución de ROT13"
          head={["Letra", "Se convierte en", "Letra", "Se convierte en"]}
          rows={alphabetRows}
        />
        <P>
          Las minúsculas siguen la misma tabla. Un ejemplo paso a paso: <C>Hello, World!</C> se
          convierte en <C>Uryyb, Jbeyq!</C>. La H pasa a U, la e a r, las dos l a y, la o a b, y
          la coma, el espacio y el signo de exclamación se copian sin cambios.
        </P>
      </Section>

      <Section title="Cómo reconocer un texto en ROT13">
        <P>
          ROT13 conserva la longitud de las palabras, los espacios y la puntuación, así que un
          texto en inglés sigue pareciendo frases, solo que con una ortografía rara. Busca estas
          pistas:
        </P>
        <List>
          <Item>
            Palabras cortas que se repiten: <C>gur</C> (the), <C>naq</C> (and), <C>vf</C> (is),{" "}
            <C>bs</C> (of), <C>gb</C> (to). Una línea como <C>Gur dhvpx oebja sbk</C> se
            decodifica como <C>The quick brown fox</C>.
          </Item>
          <Item>El propio nombre codificado: <C>EBG13</C> es ROT13.</Item>
          <Item>
            Números y símbolos que tienen sentido mientras que las letras no, como una fecha, un
            precio o la estructura de una URL alrededor de palabras ilegibles.
          </Item>
          <Item>
            Letras dobles en sitios raros: la «ll» del inglés se convierte en <C>yy</C> y la «ee»
            en <C>rr</C>.
          </Item>
        </List>
        <P>
          Si tienes dudas, conviértelo una vez. Un ROT13 de verdad se convierte al instante en
          texto legible; cualquier otra cosa sigue revuelta.
        </P>
      </Section>

      <Section title="ROT13 frente al cifrado César y ROT47">
        <P>
          ROT13 es un cifrado César con un desplazamiento fijo de 13. Un{" "}
          <Ext href="https://en.wikipedia.org/wiki/Caesar_cipher">cifrado César</Ext> general
          puede usar cualquier desplazamiento de 1 a 25, y entonces para decodificar hace falta el
          desplazamiento opuesto. Solo el 13 es su propio inverso, y por eso aquí basta con un
          botón.
        </P>
        <P>
          ROT47 rota 47 posiciones los 94 caracteres ASCII imprimibles, de <C>!</C> (33) a{" "}
          <C>~</C> (126), así que también cambian los dígitos y la puntuación. ROT5 rota solo los
          dígitos 0-9 cinco posiciones, y ROT18 combina ROT13 para las letras con ROT5 para los
          dígitos. Esta herramienta solo hace ROT13: deja los dígitos y los símbolos como están.
        </P>
      </Section>

      <Section title="¿ROT13 es cifrado?">
        <P>
          No. No hay clave y cualquiera puede revertirlo en un paso, así que ROT13 no da ningún
          secreto. Oculta el texto a una mirada rápida, que es para lo que se usa: spoilers y
          remates de chistes en Usenet, pistas de acertijos y de geocaching, y retos de
          calentamiento en competiciones CTF.
        </P>
        <P>
          Para proteger datos, usa cifrado de verdad de una biblioteca contrastada. Para obtener
          la huella de unos datos o compararlos sin guardarlos, usa un hash, por ejemplo con el{" "}
          <ToolLink id="hash-generator" locale="es">
            generador de hash
          </ToolLink>
          . Para otras codificaciones lúdicas, prueba el{" "}
          <ToolLink id="morse-code" locale="es">
            traductor de código Morse
          </ToolLink>{" "}
          o el{" "}
          <ToolLink id="binary-text" locale="es">
            decodificador binario
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Ejemplos">
        <Table
          caption="Ejemplos de ROT13"
          head={["Caso", "Entrada", "Salida"]}
          rows={[
            ["Texto simple", <C key="i">Hello World</C>, <C key="o">Uryyb Jbeyq</C>],
            ["Con números y símbolos", <C key="i">Test123!</C>, <C key="o">Grfg123!</C>],
            ["Convertir dos veces devuelve el original", <C key="i">ABC</C>, <C key="o">NOP → ABC</C>],
          ]}
        />
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo decodifico ROT13?",
      answer:
        "Pega el texto en ROT13 y pulsa Convertir (ROT13). Decodificar y codificar son la misma operación, así que la salida es el texto original; por ejemplo, Uryyb, Jbeyq! se convierte en Hello, World!.",
    },
    {
      question: "¿Por qué dos cifrados ROT13 se anulan entre sí?",
      answer:
        "El alfabeto tiene 26 letras y ROT13 desplaza 13, así que dos desplazamientos suman 26, una vuelta completa hasta la letra de partida. Eso hace que ROT13 sea su propio inverso.",
    },
    {
      question: "¿Cuál es la diferencia entre ROT13 y el cifrado César?",
      answer:
        "ROT13 es un cifrado César con el desplazamiento fijado en 13. Un cifrado César puede usar cualquier desplazamiento, y solo un desplazamiento de 13 se decodifica con el mismo paso con el que se codificó.",
    },
    {
      question: "¿Cómo reconozco un texto en ROT13?",
      answer:
        "Busca longitudes de palabra y puntuación normales con una ortografía rara, y palabras comunes como gur (the), naq (and) y vf (is). Convertirlo una vez lo aclara: un ROT13 de verdad se convierte en texto legible.",
    },
    {
      question: "¿ROT13 es seguro?",
      answer:
        "No. No tiene clave y cualquiera puede revertirlo al instante. Úsalo para ocultar spoilers o respuestas de acertijos, nunca para proteger contraseñas o datos privados.",
    },
    {
      question: "¿Qué es ROT47?",
      answer:
        "ROT47 rota 47 posiciones los 94 caracteres ASCII imprimibles, de ! a ~, así que cambian los dígitos y los símbolos además de las letras. Esta herramienta solo aplica ROT13 y deja sin cambios los dígitos y los símbolos.",
    },
  ],
};
