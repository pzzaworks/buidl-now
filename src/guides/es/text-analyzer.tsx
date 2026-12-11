import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every statistic below is asserted in src/tools/__tests__/text-analyzer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Analizador de texto: recuento de palabras, de caracteres y tiempo de lectura",
  features: [
    "Recuento de caracteres con y sin espacios en blanco",
    "Recuento de líneas y párrafos",
    "Recuento total de palabras y de palabras únicas",
    "Longitud media de palabra y longitud media de oración",
    "Relación tipo-token (variedad de vocabulario)",
    "Cuenta palabras en cualquier idioma, incluidas letras con tilde y textos sin espacios",
    "Palabra más larga y más corta",
    "Tiempo de lectura a 200 palabras por minuto",
    "Las 15 letras y dígitos más frecuentes",
    "Se actualiza mientras escribes, en tu navegador",
  ],
  body: (
    <>
      <Section title="Analiza un texto">
        <P>
          Escribe o pega en <strong>Introduce el texto a analizar</strong>. Las estadísticas
          aparecen debajo del cuadro en cuanto hay algo de texto y se actualizan con cada
          pulsación; no hay ningún botón que pulsar. Se agrupan en tres bloques:
        </P>
        <List>
          <Item>
            <strong>Recuentos básicos</strong>: Caracteres, Caracteres (sin espacios), Líneas y
            Párrafos.
          </Item>
          <Item>
            <strong>Estadísticas de palabras</strong>: Total de palabras, Palabras únicas,
            Longitud media de palabra, Relación tipo-token, Palabra más larga, Palabra más corta,
            Longitud media de oración y Tiempo de lectura.
          </Item>
          <Item>
            <strong>Distribución de frecuencia de caracteres</strong>: las 15 letras y dígitos
            más comunes, cada uno con una barra, su recuento y su porcentaje sobre el total de
            letras y dígitos.
          </Item>
        </List>
        <P>Esto es lo que muestra la herramienta para un texto corto de dos párrafos:</P>
        <Pre label="Introduce el texto a analizar">{`The quick brown fox jumps over the lazy dog. The dog sleeps!

A second paragraph.`}</Pre>
        <Table
          caption="Estadísticas del texto de ejemplo"
          head={["Métrica", "Valor"]}
          rows={[
            ["Caracteres", "81"],
            ["Caracteres (sin espacios)", "66"],
            ["Líneas", "3"],
            ["Párrafos", "2"],
            ["Total de palabras", "15"],
            ["Palabras únicas", "12"],
            ["Longitud media de palabra", "4.20"],
            ["Relación tipo-token", "80.0%"],
            ["Palabra más larga", "paragraph (9 caracteres)"],
            ["Palabra más corta", "a (1 carácter)"],
            ["Longitud media de oración", "5.0 palabras"],
            ["Tiempo de lectura", "1 minuto"],
            ["Letras más frecuentes", "e 7 (11.1%), o 6 (9.5%), a 5 (7.9%)"],
          ]}
        />
      </Section>

      <Section title="Cómo se cuenta cada número">
        <Table
          caption="Reglas de recuento"
          head={["Métrica", "Regla"]}
          rows={[
            ["Caracteres", "Cada carácter tal como lo ves, incluidos espacios y saltos de línea; un emoji cuenta como 1"],
            ["Caracteres (sin espacios)", "Los caracteres menos espacios, tabulaciones y saltos de línea"],
            ["Líneas", "Saltos de línea más uno, así que un salto de línea final añade una línea vacía"],
            ["Párrafos", "Bloques separados por al menos una línea vacía"],
            ["Palabras", "Segmentación de palabras Unicode: letras y dígitos de cualquier escritura, con apóstrofos, guiones y puntos decimales dentro de la palabra"],
            ["Palabras únicas", "Palabras distintas, sin distinguir mayúsculas: The y the son una sola palabra"],
            ["Oraciones", "Segmentación de oraciones Unicode, así que 3.14, e.g. y tratamientos como Mr. y Dr. no terminan una oración"],
            ["Tiempo de lectura", "Total de palabras dividido entre 200, redondeado hacia arriba a minutos enteros"],
            ["Frecuencia de caracteres", "Letras y dígitos de cualquier escritura, sin distinguir mayúsculas, los 15 primeros"],
          ]}
        />
        <P>
          La <strong>Relación tipo-token</strong> es el número de palabras únicas (tipos) dividido
          entre el número total de palabras (tokens), expresado como porcentaje. Es una medida
          sencilla de{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lexical_diversity">diversidad léxica</Ext>, y no
          es lo mismo que la{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lexical_density">densidad léxica</Ext>, que
          compara las palabras de contenido (sustantivos, verbos, adjetivos) con el total de
          palabras. La relación baja a medida que el texto se alarga, porque las palabras comunes
          se repiten: 201 copias de la misma palabra dan 0,5 %. Compárala solo entre textos de
          longitud similar.
        </P>
      </Section>

      <Section title="Palabras, oraciones y caracteres en cualquier idioma">
        <P>
          Las palabras y las oraciones se detectan con las reglas de{" "}
          <Ext href="https://www.unicode.org/reports/tr29/">segmentación de texto Unicode</Ext>{" "}
          que usan los navegadores para seleccionar palabras y partir líneas, a través de{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
            Intl.Segmenter
          </Ext>
          . Los caracteres se cuentan de la misma forma, como los caracteres que ve un lector.
          Algunos ejemplos:
        </P>
        <Table
          caption="Cómo se cuentan algunas entradas habituales"
          head={["Entrada", "Resultado", "Por qué"]}
          rows={[
            [<C key="i">{"don't e-mail"}</C>, "Total de palabras 2, Palabra más larga e-mail", "Los apóstrofos y guiones dentro de una palabra la mantienen entera"],
            [<C key="i">café</C>, "Total de palabras 1, Palabra más larga café (4 caracteres)", "Las letras con tilde son letras, tanto precompuestas como escritas con un acento combinable"],
            [<C key="i">Привет мир</C>, "Total de palabras 2, Tiempo de lectura 1 minuto", "Cuenta cualquier escritura"],
            [<C key="i">你好世界，我是学生</C>, "Total de palabras 4", "El chino, el japonés y el tailandés se dividen en palabras sin espacios"],
            [<C key="i">Pi is 3.14 e.g. here</C>, "Total de palabras 5, Longitud media de oración 5.0 palabras", "Un punto decimal o una abreviatura no terminan una oración"],
            [<C key="i">Mr. Smith met Dr. Jones. They talked.</C>, "Total de palabras 7, Longitud media de oración 3.5 palabras", "Tratamientos como Mr. y Dr. no terminan una oración"],
            [<C key="i">😀 👍🏽</C>, "Caracteres 3, Caracteres (sin espacios) 2", "Un emoji, incluso con tono de piel, es un solo carácter"],
            [<C key="i">{"one\\ntwo\\n"}</C>, "Líneas 3", "El salto de línea final inicia una tercera línea"],
          ]}
        />
        <P>
          Como los caracteres se cuentan tal como aparecen en pantalla, las cifras pueden ser
          menores que la{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/length">
            String length
          </Ext>{" "}
          de JavaScript o que un límite <C>maxlength</C> de HTML, que cuentan unidades de código
          UTF-16, donde un emoji ocupa 2 o más. La detección de oraciones conoce las abreviaturas
          inglesas comunes; una abreviatura poco habitual seguida de mayúscula todavía puede
          iniciar una oración nueva.
        </P>
      </Section>

      <Section title="Tiempo de lectura">
        <P>
          El tiempo de lectura supone 200 palabras por minuto y siempre redondea hacia arriba, así
          que de 1 a 200 palabras se muestra <strong>1 minuto</strong> y 201 palabras muestran{" "}
          <strong>2 minutos</strong>. Un texto sin palabras contables muestra{" "}
          <strong>0 minutos</strong>. Los lectores adultos de inglés suelen leer no ficción un
          poco más rápido que 200 palabras por minuto, así que toma la cifra como una estimación
          conservadora para un artículo de blog o un README, no como una medición.
        </P>
      </Section>

      <Section title="Herramientas de texto relacionadas">
        <List>
          <Item>
            Para una tabla completa de cuántas veces aparece cada palabra, usa{" "}
            <ToolLink id="word-frequency" locale="es">frecuencia de palabras</ToolLink>.
          </Item>
          <Item>
            Para recortar un texto a un límite de caracteres, usa el{" "}
            <ToolLink id="string-truncator" locale="es">truncador de cadenas</ToolLink>.
          </Item>
          <Item>
            Para ordenar o eliminar duplicados de una lista, usa el{" "}
            <ToolLink id="line-sorter" locale="es">ordenador de líneas</ToolLink>.
          </Item>
          <Item>
            Para rellenar un diseño con texto de muestra de longitud conocida, usa el{" "}
            <ToolLink id="lorem-ipsum" locale="es">generador de Lorem Ipsum</ToolLink>.
          </Item>
          <Item>
            Para comparar dos borradores, usa el{" "}
            <ToolLink id="text-comparer" locale="es">comparador de textos</ToolLink>.
          </Item>
        </List>
      </Section>

      <Section title="Privado por defecto">
        <P>
          Todo el recuento ocurre en tu navegador mientras escribes. La herramienta no hace
          ninguna petición de red con tu texto ni lo guarda, así que borradores, contratos y
          documentos internos se quedan en tu dispositivo.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo cuento las palabras y los caracteres de un texto?",
      answer:
        "Pega el texto en Introduce el texto a analizar. Caracteres, Caracteres (sin espacios), Líneas, Párrafos y Total de palabras aparecen justo debajo del cuadro y se actualizan mientras editas.",
    },
    {
      question: "¿Cómo se calcula el tiempo de lectura?",
      answer:
        "El total de palabras se divide entre 200 palabras por minuto y se redondea hacia arriba al minuto entero, así que cualquier texto de 1 a 200 palabras se lee en 1 minuto.",
    },
    {
      question: "¿Qué es la relación tipo-token?",
      answer:
        "Es el número de palabras únicas dividido entre el número total de palabras, expresado como porcentaje, una medida de la variedad del vocabulario. Baja a medida que el texto se alarga, así que compárala solo entre textos de longitud similar.",
    },
    {
      question: "¿Por qué mi recuento de palabras es distinto del de mi procesador de textos?",
      answer:
        "Esta herramienta usa la segmentación de palabras Unicode en lugar de dividir por espacios, así que la puntuación, las rayas y los símbolos sueltos no son palabras, mientras que don't y e-mail cuentan como una palabra cada una. El texto en chino y japonés se divide en palabras de diccionario, mientras que algunos procesadores de textos cuentan cada carácter como una palabra.",
    },
    {
      question: "¿Cómo se cuentan los emojis?",
      answer:
        "Como un carácter cada uno. La herramienta cuenta los caracteres que ves (clústeres de grafemas), así que un emoji, una bandera o un emoji con tono de piel cuenta una vez, aunque la String length de JavaScript lo cuente como dos o más.",
    },
  ],
};
