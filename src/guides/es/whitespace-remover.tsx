import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { whitespaceExample } from "@/guides/en/whitespace-remover";

// Spaces and tabs are invisible in a code block, so the example shows them as · and →.
const visible = (text: string) => text.replace(/ /g, "·").replace(/\t/g, "→");

export const guide: ToolGuide = {
  heading: "Eliminador de espacios en blanco: recorta, colapsa o quita espacios",
  features: [
    "Recorta los espacios en blanco al principio y al final de cada línea",
    "Elimina todos los espacios en blanco, incluidas tabulaciones y saltos de línea",
    "Normaliza: colapsa las secuencias de espacios en blanco y quita las líneas vacías",
    "Maneja tabulaciones y espacios de no separación",
    "Copia el resultado con un clic",
    "Se ejecuta en tu navegador",
  ],
  body: (
    <>
      <Section title="Tres formas de limpiar los espacios en blanco">
        <P>
          Pega tu texto en <strong>Texto de entrada</strong> y pulsa uno de los tres botones.
          Cada uno parte de tu entrada original, así que puedes probarlos uno tras otro y
          comparar. El resultado aparece en <strong>Salida</strong> con un botón de copiar;{" "}
          <strong>Restablecer</strong> lo borra todo.
        </P>
        <Table
          caption="Qué hace cada botón"
          head={["Botón", "Qué cambia", "Qué conserva"]}
          rows={[
            [
              <strong key="b">Recortar líneas</strong>,
              "Quita los espacios y tabulaciones al principio y al final de cada línea",
              "Los saltos de línea, las líneas vacías y el espaciado dentro de una línea",
            ],
            [
              <strong key="b">Eliminar todo</strong>,
              "Borra todos los caracteres de espacio en blanco: espacios, tabulaciones y saltos de línea",
              "Solo los caracteres visibles, todos seguidos",
            ],
            [
              <strong key="b">Normalizar</strong>,
              "Recorta cada línea, convierte cualquier secuencia de espacios en blanco en un solo espacio y quita las líneas vacías",
              "Una línea por cada línea de entrada no vacía, con un solo espacio",
            ],
          ]}
        />
      </Section>

      <Section title="Un ejemplo de cada modo">
        <P>
          La entrada de abajo tiene una secuencia de cuatro espacios entre palabras, espacios al
          final, una línea vacía y una tabulación al principio y en medio de la tercera línea.
          Para hacer visibles los caracteres invisibles, <C>·</C> marca un espacio y <C>→</C>{" "}
          marca una tabulación:
        </P>
        <Pre label="Entrada">{visible(whitespaceExample.input)}</Pre>
        <Pre label="Recortar líneas">{visible(whitespaceExample.trimLines)}</Pre>
        <Pre label="Eliminar todo">{visible(whitespaceExample.removeAll)}</Pre>
        <Pre label="Normalizar">{visible(whitespaceExample.normalize)}</Pre>
        <P>
          Recortar líneas dejó intactos los cuatro espacios y la tabulación interior y conservó la
          línea vacía. Normalizar sustituyó ambos por un solo espacio y quitó la línea vacía.
          Eliminar todo lo juntó todo en una sola palabra.
        </P>
      </Section>

      <Section title="Qué caracteres cuentan como espacio en blanco">
        <P>
          La herramienta usa la propia definición de JavaScript: <C>trim()</C> para los extremos
          de las líneas y la clase de expresión regular <C>\s</C> para todo lo demás. Ambas
          cubren el espacio, la tabulación, el salto de línea, el retorno de carro, el salto de
          página, la tabulación vertical, el espacio de no separación (U+00A0) y los demás
          separadores de espacio de Unicode. La lista completa está en la{" "}
          <Ext href="https://tc39.es/ecma262/#sec-white-space">tabla de espacios en blanco de ECMAScript</Ext>{" "}
          y en la{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Character_classes">
            página de MDN sobre clases de caracteres
          </Ext>
          .
        </P>
        <P>
          Los espacios de no separación son un motivo habitual por el que el texto copiado de una
          página web o de un procesador de textos no coincide: parecen espacios normales, pero son
          un carácter distinto. Los tres modos los tratan como espacio en blanco, así que
          Normalizar convierte dos seguidos en un único espacio normal.
        </P>
        <P>
          El espacio de ancho cero (U+200B) <strong>no</strong> es un espacio en blanco en
          JavaScript y ningún modo lo toca. Si un valor sigue sin coincidir después de limpiarlo,
          es probable que la causa sea un carácter invisible como este; la{" "}
          <ToolLink id="unicode-escape" locale="es">herramienta de escape Unicode</ToolLink> lo
          hace visible como{" "}
          <C>​</C>.
        </P>
      </Section>

      <Section title="Cuándo usar cada uno">
        <List>
          <Item>
            <strong>Recortar líneas</strong> para listas y valores de configuración copiados con
            sangría sobrante o espacios al final, cuando la estructura de líneas debe quedarse
            exactamente como está.
          </Item>
          <Item>
            <strong>Normalizar</strong> para prosa y párrafos copiados: desaparecen los espacios
            dobles, las tabulaciones y las líneas en blanco, pero las palabras siguen separadas.
          </Item>
          <Item>
            <strong>Eliminar todo</strong> para valores que nunca deben contener espacios en
            blanco, como una cadena hex, un blob en Base64 o una dirección de wallet partida en
            varias líneas. No lo uses con frases, porque las palabras quedan pegadas.
          </Item>
        </List>
        <P>
          Ninguno de los modos trata la sangría del código de forma inteligente: Normalizar y
          Recortar líneas quitan la sangría inicial, lo que rompe Python o YAML. Para código, usa
          un formateador.
        </P>
      </Section>

      <Section title="Privado por defecto">
        <P>
          Las tres operaciones se ejecutan en tu navegador. La herramienta no hace ninguna
          petición de red con tu texto ni lo guarda.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            <ToolLink id="remove-duplicates" locale="es">Elimina las líneas duplicadas</ToolLink>{" "}
            después de recortar, para que las líneas que solo se diferenciaban por un espacio
            final se fusionen en una.
          </Item>
          <Item>
            <ToolLink id="text-analyzer" locale="es">Cuenta caracteres y palabras</ToolLink> antes
            y después de limpiar.
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="es">Convierte un título en un slug de URL</ToolLink>,
            lo que también sustituye los espacios.
          </Item>
          <Item>
            <ToolLink id="case-converter" locale="es">Cambia las mayúsculas y minúsculas</ToolLink>{" "}
            del texto limpio.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo quito los espacios de más entre palabras?",
      answer:
        "Pega el texto y pulsa Normalizar. Cada secuencia de espacios o tabulaciones se convierte en un solo espacio, cada línea se recorta y se quitan las líneas vacías.",
    },
    {
      question: "¿Cómo elimino todos los espacios en blanco, incluidos los saltos de línea?",
      answer:
        "Pulsa Eliminar todo. Borra todos los caracteres de espacio en blanco, incluidos espacios, tabulaciones, saltos de línea y espacios de no separación, y une el resto en una sola línea.",
    },
    {
      question: "¿Recortar líneas quita las líneas vacías?",
      answer:
        "No. Recortar líneas solo quita los espacios en blanco al principio y al final de cada línea y conserva las líneas vacías. Normalizar sí quita las líneas vacías.",
    },
    {
      question: "¿Por qué mi texto sigue teniendo un carácter invisible después de limpiarlo?",
      answer:
        "Probablemente sea un espacio de ancho cero (U+200B) o un carácter de formato parecido. JavaScript no los considera espacios en blanco, así que ningún modo los elimina.",
    },
  ],
};
