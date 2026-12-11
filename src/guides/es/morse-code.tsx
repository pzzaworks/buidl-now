import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/morse-code-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Traductor de código Morse con audio",
  features: [
    "Traduce texto a código Morse",
    "Decodifica código Morse a texto",
    "Letras, dígitos y 18 signos de puntuación",
    "Reproduce el código Morse como un tono de 600 Hz",
    "Tabla de referencia integrada de A-Z y 0-9",
    "Funciona en tu navegador",
  ],
  body: (
    <>
      <Section title="Traduce texto a código Morse y viceversa">
        <P>
          Elige <strong>Texto a Morse</strong> o <strong>Morse a texto</strong>, escribe o pega lo
          que quieras traducir y pulsa <strong>Convertir a Morse</strong> o{" "}
          <strong>Convertir a texto</strong>. El resultado aparece debajo con un botón para
          copiar. <strong>Restablecer</strong> borra la entrada y el resultado y detiene cualquier
          reproducción. Debajo de la herramienta, la <strong>Referencia de código Morse</strong>{" "}
          muestra los códigos de la A a la Z y del 0 al 9.
        </P>
        <Pre label="Texto a Morse">{`
Hello, World!

.... . .-.. .-.. --- --..-- / .-- --- .-. .-.. -.. -.-.--
`}</Pre>
        <P>
          La salida usa <C>.</C> para el punto y <C>-</C> para la raya, un espacio entre letras y{" "}
          <C>/</C> entre palabras. Mayúsculas y minúsculas dan el mismo código, porque el Morse
          no distingue entre ellas.
        </P>
        <P>
          Los saltos de línea se conservan. Cada línea se traduce por separado, así que un texto
          en varias líneas da Morse en el mismo número de líneas, y al decodificar ese Morse se
          recuperan los saltos de línea:
        </P>
        <Pre label="Dos líneas">{`
Hello
World

.... . .-.. .-.. ---
.-- --- .-. .-.. -..
`}</Pre>
      </Section>

      <Section title="Decodificar código Morse">
        <P>
          Escribe el código de la misma forma: puntos y rayas, un solo espacio entre letras y{" "}
          <C>/</C> entre palabras. Dos espacios seguidos también cuentan como separación entre
          palabras, y cada línea de Morse se decodifica en una línea de texto. El texto
          decodificado sale en mayúsculas.
        </P>
        <Table
          caption="Ejemplos de decodificación"
          head={["Entrada de código Morse", "Salida de texto"]}
          rows={[
            [<C key="i">... --- ...</C>, <C key="o">SOS</C>],
            [<C key="i">.... . .-.. .-.. --- / .-- --- .-. .-.. -..</C>, <C key="o">HELLO WORLD</C>],
            [<C key="i">{".-  -..."}</C>, <C key="o">A B</C>],
            [<C key="i">........ .-</C>, <C key="o">?A</C>],
          ]}
        />
        <P>
          Un código que no corresponde a ningún carácter se muestra como <C>?</C>, lo que hace
          fácil encontrar las erratas. Solo el punto y el guion ASCII se leen como punto y raya.
          Los códigos copiados de una página que usa la viñeta <C>•</C> o el signo menos{" "}
          <C>−</C>, o que separa las letras con <C>|</C>, se decodifican como <C>?</C>; sustituye
          antes esos caracteres.
        </P>
      </Section>

      <Section title="Caracteres admitidos">
        <P>
          El traductor conoce las 26 letras, los 10 dígitos y 18 signos de puntuación:{" "}
          <C>{`. , ? ' ! / ( ) & : ; = + - _ " $ @`}</C>. Las letras, los dígitos y la mayoría
          de los signos de puntuación siguen el estándar internacional,{" "}
          <Ext href="https://www.itu.int/rec/R-REC-M.1677-1-200910-I/">ITU-R M.1677-1</Ext>.
          Algunos símbolos, como <C>!</C>, <C>$</C>, <C>_</C> y <C>;</C>, no están en esa
          recomendación, pero los radioaficionados los usan mucho.
        </P>
        <Table
          caption="Algunos códigos de puntuación"
          head={["Carácter", "Código", "Carácter", "Código"]}
          rows={[
            [<C key="a">.</C>, <C key="b">.-.-.-</C>, <C key="c">?</C>, <C key="d">..--..</C>],
            [<C key="a">,</C>, <C key="b">--..--</C>, <C key="c">@</C>, <C key="d">.--.-.</C>],
            [<C key="a">/</C>, <C key="b">-..-.</C>, <C key="c">=</C>, <C key="d">-...-</C>],
          ]}
        />
        <P>Al codificar, los caracteres que no están en este conjunto se omiten sin avisar:</P>
        <List>
          <Item>
            Las letras acentuadas, otros sistemas de escritura y símbolos como <C>#</C> se
            descartan, pero los espacios que los rodean siguen generando separaciones entre
            palabras: <C># ok</C> se convierte en <C>/ --- -.-</C>.
          </Item>
          <Item>
            Los prosignos no se admiten. <C>SOS</C> se codifica como tres letras con separaciones,{" "}
            <C>... --- ...</C>, mientras que los radiooperadores lo envían como una sola señal
            continua.
          </Item>
        </List>
      </Section>

      <Section title="Escuchar el código">
        <P>
          Después de convertir texto a Morse, pulsa <strong>Reproducir audio</strong> para
          escucharlo; mientras suena, el botón cambia a <strong>Detener audio</strong>. El sonido
          se genera en el navegador con la Web Audio API como un tono sinusoidal de 600 Hz:
        </P>
        <List>
          <Item>un punto dura 80 ms y una raya 240 ms, el triple;</Item>
          <Item>la pausa entre los puntos y las rayas de una misma letra es de 80 ms (1 unidad);</Item>
          <Item>
            la pausa entre letras es de 240 ms (3 unidades) y entre palabras de 560 ms (7
            unidades). Un salto de línea suena como una separación entre palabras.
          </Item>
        </List>
        <P>
          Son los tiempos estándar, y un punto de 80 ms corresponde a una velocidad de 15
          palabras por minuto según el estándar habitual PARIS, así que la reproducción también
          sirve para practicar el ritmo.
        </P>
      </Section>

      <Section title="Cómo está estructurado el código Morse">
        <P>
          El código Morse da códigos cortos a las letras frecuentes: la <C>E</C> es un solo punto
          y la <C>T</C> una sola raya, mientras que letras menos comunes como la <C>Q</C> (
          <C>--.-</C>) necesitan cuatro elementos. El ritmo aporta el resto del significado: una
          raya dura tres puntos, la separación dentro de una letra es de un punto, entre letras de
          tres puntos y entre palabras de siete. El Morse escrito sustituye esas separaciones por
          espacios y barras.
        </P>
      </Section>

      <Section title="Privado por defecto">
        <P>
          La traducción y el audio se ejecutan en tu navegador. La herramienta no envía nada por
          la red ni guarda nada.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            <ToolLink id="binary-text" locale="es">
              Conversor de binario a texto
            </ToolLink>{" "}
            para otro código formado por dos símbolos.
          </Item>
          <Item>
            <ToolLink id="rot13" locale="es">
              Codificador ROT13
            </ToolLink>{" "}
            para una sustitución de letras sencilla.
          </Item>
          <Item>
            <ToolLink id="ascii-art" locale="es">
              Generador de ASCII art
            </ToolLink>{" "}
            para rótulos de texto grandes.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo traduzco texto a código Morse?",
      answer:
        "Elige Texto a Morse, escribe el texto y pulsa Convertir a Morse. Las letras se separan con espacios y las palabras con una barra; por ejemplo, SOS se convierte en ... --- ...",
    },
    {
      question: "¿Cómo decodifico código Morse?",
      answer:
        "Elige Morse a texto, introduce puntos y rayas con un espacio entre letras y una barra entre palabras, y pulsa Convertir a texto. Los códigos desconocidos se muestran como un signo de interrogación.",
    },
    {
      question: "¿El traductor conserva los saltos de línea?",
      answer:
        "Sí. Cada línea se traduce por separado, así que Hello y World en dos líneas se convierten en .... . .-.. .-.. --- y .-- --- .-. .-.. -.. en dos líneas, y al decodificar vuelves a obtener HELLO y WORLD en dos líneas.",
    },
    {
      question: "¿Puedo escuchar el código Morse?",
      answer:
        "Sí. Después de convertir texto a Morse, pulsa Reproducir audio. El código suena como un tono de 600 Hz con puntos de 80 ms, unas 15 palabras por minuto, con las separaciones estándar de 1, 3 y 7 puntos. Detener audio lo para.",
    },
    {
      question: "¿Qué caracteres se admiten?",
      answer:
        "Las letras de la A a la Z, los dígitos del 0 al 9 y 18 signos de puntuación: . , ? ' ! / ( ) & : ; = + - _ \" $ @. Los demás caracteres, como las letras acentuadas, se omiten al codificar, mientras que los saltos de línea se conservan.",
    },
  ],
};
