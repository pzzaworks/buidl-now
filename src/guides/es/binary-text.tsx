import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";
import { asciiBinaryTable } from "@/guides/en/binary-text";

// asciiBinaryTable holds A-Z, then a-z, then 0-9, as [character, 8-bit binary].
const upperRows = asciiBinaryTable.slice(0, 26);
const lowerRows = asciiBinaryTable.slice(26, 52);
const digitRows = asciiBinaryTable.slice(52);

const asciiRows = upperRows.map(([upper, upperBits], index) => {
  const [lower, lowerBits] = lowerRows[index];
  const digit = digitRows[index];
  return [
    upper,
    <C key="upper">{upperBits}</C>,
    lower,
    <C key="lower">{lowerBits}</C>,
    digit ? digit[0] : "",
    digit ? <C key="digit">{digit[1]}</C> : "",
  ];
});

export const guide: ToolGuide = {
  heading: "Decodificador binario: convierte binario a texto y texto a binario",
  features: [
    "Decodifica binario (grupos de 8 bits) a texto",
    "Codifica texto a binario de 8 bits separado por espacios",
    "Compatible con UTF-8 para letras con tilde, caracteres CJK y emojis",
    "Espacios y saltos de línea opcionales al decodificar",
    "Errores claros para dígitos no válidos, bytes incompletos y UTF-8 no válido",
  ],
  body: (
    <>
      <Section title="Decodifica binario o codifica texto">
        <P>
          Elige un modo, pega tu entrada y pulsa el botón. <strong>Decodificar</strong> convierte
          una cadena de ceros y unos en texto: <C>01001000 01101001</C> se convierte en{" "}
          <C>Hi</C>. <strong>Codificar</strong> hace lo contrario y escribe cada byte de tu texto
          como 8 dígitos binarios, separados por un solo espacio.
        </P>
        <P>
          Al decodificar se ignoran los espacios, los tabuladores y los saltos de línea, así que{" "}
          <C>0100100001101001</C> y un volcado de bits repartido en varias líneas se decodifican
          igual. El texto se trata como UTF-8, de modo que las letras con tilde, los caracteres
          chinos, japoneses o coreanos y los emojis se convierten en ambos sentidos, no solo el
          ASCII básico. La conversión se ejecuta en tu navegador; la herramienta no envía ni
          guarda tu entrada.
        </P>
      </Section>

      <Section title="Cómo funciona la conversión de binario a texto">
        <P>
          Los ordenadores guardan el texto como bytes, y un byte son 8 bits. Decodificar consta de
          tres pasos: dividir los bits en grupos de 8, leer cada grupo como un número de 0 a 255
          y, por último, decodificar esa secuencia de bytes como texto UTF-8. En ASCII básico cada
          carácter ocupa exactamente un byte:
        </P>
        <Table
          caption="Decodificación de 01001000 01101001"
          head={["Binario", "Decimal", "Hex", "Carácter"]}
          rows={[
            [<C key="b">01001000</C>, "72", "0x48", "H"],
            [<C key="b">01101001</C>, "105", "0x69", "i"],
          ]}
        />
        <P>
          Los caracteres fuera de ASCII necesitan de dos a cuatro bytes en UTF-8. Los primeros
          bits de cada byte indican a qué parte pertenece: <C>0xxxxxxx</C> es un carácter de un
          byte, <C>110xxxxx</C>, <C>1110xxxx</C> y <C>11110xxx</C> inician un carácter de dos,
          tres o cuatro bytes, y <C>10xxxxxx</C> marca un byte de continuación. Por eso el
          codificador puede generar más grupos que caracteres tiene tu texto:
        </P>
        <Table
          caption="Bytes UTF-8 de algunos caracteres"
          head={["Carácter", "Punto de código", "Bytes", "Binario"]}
          rows={[
            ["A", "U+0041", "1", <C key="b">01000001</C>],
            ["é", "U+00E9", "2", <C key="b">11000011 10101001</C>],
            ["ı (i sin punto del turco)", "U+0131", "2", <C key="b">11000100 10110001</C>],
            ["中", "U+4E2D", "3", <C key="b">11100100 10111000 10101101</C>],
            ["😀", "U+1F600", "4", <C key="b">11110000 10011111 10011000 10000000</C>],
          ]}
        />
        <P>
          La estructura de los bytes se define en{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3629#section-3">RFC 3629, sección 3</Ext>.
          Codificar es simplemente el proceso inverso: primero los bytes UTF-8 y luego cada byte
          rellenado hasta 8 dígitos binarios.
        </P>
      </Section>

      <Section title="Errores que puedes ver">
        <P>
          El decodificador se detiene con un mensaje en lugar de adivinar cuando la entrada no
          puede ser texto:
        </P>
        <List>
          <Item>
            <strong>Cadena binaria no válida. Solo se permiten 0 y 1.</strong> En la entrada hay
            algo que no es 0, 1 ni espacio en blanco, como un <C>2</C>, una <C>O</C> escrita en
            lugar de un cero, o una coma entre bytes. Una entrada vacía da el mismo mensaje.
          </Item>
          <Item>
            <strong>La longitud de la cadena binaria debe ser múltiplo de 8.</strong> El número de
            bits no se divide en bytes completos. La causa habitual es un cero inicial perdido:{" "}
            <C>1001000 01101001</C> solo tiene 15 bits porque la <C>H</C> perdió su primer{" "}
            <C>0</C>. Rellena cada grupo de nuevo hasta 8 dígitos.
          </Item>
          <Item>
            <strong>Estos bytes no son texto UTF-8 válido.</strong> Los bits forman bytes
            completos, pero no se decodifican como UTF-8: por ejemplo, un <C>11101001</C> aislado
            (un byte inicial de tres bytes sin nada detrás), un byte de continuación suelto como{" "}
            <C>10000000</C> o un emoji cortado. Comprueba si falta o sobra algún byte.
          </Item>
        </List>
      </Section>

      <Section title="Tabla binaria ASCII (A-Z, a-z, 0-9)">
        <P>
          Las mayúsculas empiezan por <C>010</C>, las minúsculas por <C>011</C> y los dígitos por{" "}
          <C>0011</C> seguido del dígito en cuatro bits. Una mayúscula y su minúscula se
          diferencian en un solo bit (valor 32).
        </P>
        <Table
          caption="Códigos binarios de A-Z, a-z y 0-9"
          head={["Carácter", "Binario", "Carácter", "Binario", "Dígito", "Binario"]}
          rows={asciiRows}
        />
      </Section>

      <Section title="Codificaciones relacionadas">
        <P>
          Los mismos bytes se pueden escribir en otras notaciones. Usa el{" "}
          <ToolLink id="hex-text" locale="es">conversor de hex a texto</ToolLink> para dos dígitos
          hex por byte, y el{" "}
          <ToolLink id="base64-text" locale="es">codificador y decodificador Base64</ToolLink> para
          un transporte compacto y seguro como texto. Cuando los bits son un número y no texto,{" "}
          <ToolLink id="number-base" locale="es">convierte números binarios a decimal o hex</ToolLink>{" "}
          con el conversor de bases numéricas. Para puntos y rayas en lugar de bits, prueba el{" "}
          <ToolLink id="morse-code" locale="es">traductor de código Morse</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo convierto binario a texto?",
      answer:
        "Elige Decodificar, pega los bits y pulsa Decodificar. La herramienta elimina los espacios en blanco, divide los bits en bytes de 8 bits y los decodifica como UTF-8, así que 01001000 01101001 se convierte en Hi.",
    },
    {
      question: "¿Qué significa 01001000 01101001?",
      answer:
        "Es la palabra Hi. 01001000 es 72, el código ASCII de la H, y 01101001 es 105, el código de la i.",
    },
    {
      question: "¿Por qué el binario tiene que ser múltiplo de 8 bits?",
      answer:
        "El texto se guarda como bytes y cada byte son 8 bits, así que el decodificador necesita bytes completos. Si la cuenta no cuadra, normalmente a algún grupo le falta un cero inicial: rellénalo de nuevo hasta 8 dígitos.",
    },
    {
      question: "¿Cómo convierto texto a binario?",
      answer:
        "Elige Codificar, escribe o pega el texto y pulsa Codificar. Cada byte UTF-8 se escribe como 8 dígitos binarios separados por un espacio, así que A se convierte en 01000001.",
    },
    {
      question: "¿La conversión de binario a texto funciona con caracteres UTF-8?",
      answer:
        "Sí. La codificación usa UTF-8, así que é se convierte en 11000011 10101001 y 中 en tres bytes, y la decodificación vuelve a leer UTF-8. Los bytes que no son UTF-8 válido producen un error en lugar de texto ilegible.",
    },
  ],
};
