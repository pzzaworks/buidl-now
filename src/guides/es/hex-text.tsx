import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every hex string and decoded value below is asserted in
// src/tools/__tests__/hex-text-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Conversor de texto a hex y de hex a texto",
  features: [
    "Codifica texto como bytes UTF-8 en hexadecimal en minúsculas, dos dígitos por byte",
    "Decodifica hex de vuelta a texto UTF-8, con mensajes de error claros para entradas no válidas",
    "Acepta el prefijo 0x o 0X y espacios o saltos de línea entre bytes",
    "Copia el resultado con un clic",
    "Funciona en tu navegador",
  ],
  body: (
    <>
      <Section title="Convierte texto a hex y viceversa">
        <P>
          Elige <strong>Codificar (Texto → Hex)</strong> o{" "}
          <strong>Decodificar (Hex → Texto)</strong>, pega tu entrada y pulsa{" "}
          <strong>Codificar a Hex</strong> o <strong>Decodificar a texto</strong>. El resultado
          aparece debajo con un botón de copiar. Al cambiar de modo se borra el resultado, y{" "}
          <strong>Restablecer</strong> vacía ambos cuadros.
        </P>
        <Table
          caption="Ejemplos de conversión a hex"
          head={["Modo", "Entrada", "Resultado"]}
          rows={[
            ["Codificar", <C key="i">Hello</C>, <C key="o">48656c6c6f</C>],
            ["Codificar", <C key="i">Hello World</C>, <C key="o">48656c6c6f20576f726c64</C>],
            ["Decodificar", <C key="i">48656c6c6f</C>, <C key="o">Hello</C>],
            ["Decodificar", <C key="i">48 65 6c 6c 6f</C>, <C key="o">Hello</C>],
            ["Decodificar", <C key="i">0x48656c6c6f</C>, <C key="o">Hello</C>],
          ]}
        />
        <P>
          La salida codificada va en minúsculas, sin separadores y sin prefijo <C>0x</C>. Al
          decodificar, primero se eliminan los espacios, tabuladores y saltos de línea, así que un
          volcado hex dividido en pares de bytes o en líneas se decodifica igual, y se acepta un{" "}
          <C>0x</C> o <C>0X</C> inicial.
        </P>
      </Section>

      <Section title="Cómo funciona la codificación hex">
        <P>
          El hexadecimal es base 16: los dígitos <C>0-9</C> y las letras <C>a-f</C>. Un dígito hex
          contiene 4 bits, así que dos dígitos describen un byte, de <C>00</C> a <C>ff</C>. En
          ASCII cada carácter es un byte: <C>H</C> es 72, que en hex es <C>48</C>, y <C>e</C> es
          101, que es <C>65</C>. Escribir esos bytes uno detrás de otro da <C>48656c6c6f</C> para{" "}
          <C>Hello</C>. Un espacio es <C>20</C> y un salto de línea es <C>0a</C>.
        </P>
        <P>
          La correspondencia completa está en la{" "}
          <ToolLink id="ascii-table" locale="es">tabla ASCII</ToolLink>, y{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc20">RFC 20</Ext> es el estándar ASCII
          original para uso en redes.
        </P>
      </Section>

      <Section title="Acentos, otros alfabetos y emoji">
        <P>
          El texto se convierte a sus bytes UTF-8 antes de escribirse en hex, así que la salida
          coincide con <C>xxd</C>, Node.js y viem. Los caracteres ASCII siguen ocupando un byte;
          los demás ocupan de dos a cuatro bytes, y al decodificar los bytes se vuelven a leer como
          UTF-8:
        </P>
        <Table
          caption="Hex UTF-8 de caracteres no ASCII"
          head={["Texto", "Hex"]}
          rows={[
            [<C key="i">é</C>, <C key="u">c3a9</C>],
            [<C key="i">€</C>, <C key="u">e282ac</C>],
            [<C key="i">😀</C>, <C key="u">f09f9880</C>],
          ]}
        />
      </Section>

      <Section title="Entradas que el decodificador rechaza">
        <P>Al decodificar se muestra un mensaje de error y el resultado queda vacío cuando:</P>
        <List>
          <Item>
            el hex tiene un número impar de dígitos, como <C>48656c6c6</C>, normalmente por un
            cero inicial que falta o una copia que se cortó;
          </Item>
          <Item>
            contiene algo que no sean dígitos hex, espacios en blanco y un <C>0x</C> o <C>0X</C>{" "}
            inicial, como los dos puntos de <C>48:65</C> o la <C>G</C> de <C>4G</C>;
          </Item>
          <Item>
            los bytes no son texto UTF-8 válido, como <C>e9</C> (<C>é</C> en Latin-1) o{" "}
            <C>d83d</C> (la mitad de un emoji en UTF-16).
          </Item>
        </List>
      </Section>

      <Section title="Cadenas hex en Web3">
        <P>
          Las herramientas de Ethereum escriben los bytes como hex con prefijo <C>0x</C>, así que
          los textos cortos suelen aparecer como hex en el calldata, los datos de eventos, los
          slots de almacenamiento y los valores <C>bytes32</C>. Si pegas <C>0x48656c6c6f</C> aquí,
          verás <C>Hello</C>. En Solidity, <C>bytes(&quot;Hello&quot;)</C> es ese mismo{" "}
          <C>0x48656c6c6f</C>.
        </P>
        <P>
          Un valor <C>bytes32</C> se rellena por la derecha con bytes cero, que se decodifican como
          caracteres NUL invisibles; recorta primero los pares <C>00</C> finales. En código, usa
          una función auxiliar que entienda UTF-8:
        </P>
        <Pre label="TypeScript (viem)">{`
import { hexToString, stringToHex } from "viem";

stringToHex("Hello");          // "0x48656c6c6f"
hexToString("0x48656c6c6f");   // "Hello"
`}</Pre>
        <P>
          Los mensajes de revert están codificados en ABI, no son texto hex simple; decodifícalos
          con el{" "}
          <ToolLink id="revert-reason-decoder" locale="es">decodificador de motivos de revert</ToolLink>.
        </P>
      </Section>

      <Section title="Privado por defecto">
        <P>
          La conversión se hace en tu navegador. La herramienta no envía nada por la red ni guarda
          nada.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            <ToolLink id="binary-text" locale="es">Binario a texto</ToolLink> muestra los mismos
            bytes como ceros y unos, con soporte para UTF-8.
          </Item>
          <Item>
            <ToolLink id="number-base" locale="es">Conversor de bases numéricas</ToolLink> para
            números sueltos en hex, decimal y binario.
          </Item>
          <Item>
            <ToolLink id="base64-text" locale="es">Codificador Base64</ToolLink> para una
            codificación de bytes en texto más compacta.
          </Item>
          <Item>
            <ToolLink id="keccak-hash" locale="es">Hash Keccak-256</ToolLink> para calcular el hash
            de una entrada de texto o hex.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo convierto hex a texto?",
      answer:
        "Elige Decodificar (Hex → Texto), pega el hex y pulsa Decodificar a texto. Se aceptan espacios, saltos de línea y un 0x inicial, así que 0x48656c6c6f y 48 65 6c 6c 6f se decodifican ambos como Hello.",
    },
    {
      question: "¿Cómo se escribe Hello en hex?",
      answer: "48656c6c6f. Cada carácter ASCII es un byte, escrito con dos dígitos hex: 48 65 6c 6c 6f.",
    },
    {
      question: "¿Funciona con acentos y emoji?",
      answer:
        "Sí. El texto se codifica como bytes UTF-8, así que é se convierte en c3a9, € en e282ac y 😀 en f09f9880, igual que con xxd, Node.js y viem. Al decodificar, los bytes se vuelven a leer como UTF-8.",
    },
    {
      question: "¿Por qué la decodificación muestra un error?",
      answer:
        "La entrada tiene un número impar de dígitos hex, contiene caracteres distintos de 0-9, a-f, espacios en blanco y un 0x inicial, o sus bytes no son texto UTF-8 válido. El mensaje que aparece bajo los botones indica cuál de los casos es.",
    },
  ],
};
