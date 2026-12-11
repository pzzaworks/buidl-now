import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { asciiArtExamples } from "@/guides/en/ascii-art";

// A code block trims its content, which would shift the first row of the art. Shown as a
// code comment instead, the way banners usually end up in source files.
const asComment = (art: string, marker: string) =>
  art
    .split("\n")
    .map((line) => `${marker} ${line}`.trimEnd())
    .filter((line) => line !== marker)
    .join("\n");

export const guide: ToolGuide = {
  heading: "Generador de texto en arte ASCII",
  features: [
    "Convierte texto en banners de arte ASCII mientras escribes",
    "10 fuentes FIGlet: Standard, Banner, Doom, Big, Slant, Small, Script, Mini, Block y Lean",
    "Salida en texto plano para copiar en código, READMEs y terminales",
    "Panel de vista previa oscuro",
    "Se ejecuta en tu navegador",
  ],
  body: (
    <>
      <Section title="Crea arte ASCII a partir de texto">
        <P>
          Escribe una palabra o una línea corta en <strong>Entrada de texto</strong> y elige una
          fuente en <strong>Estilo de fuente</strong>. El arte aparece mientras escribes en{" "}
          <strong>Salida de arte ASCII</strong>, que tiene un botón para copiar, y otra vez en un
          panel de <strong>Vista previa</strong> con texto claro sobre fondo oscuro, más o menos
          como se ve en una terminal. <strong>Restablecer</strong> borra el texto y vuelve a la
          fuente Standard.
        </P>
        <P>
          La salida es texto plano hecho con caracteres normales del teclado, como <C>_</C>,{" "}
          <C>|</C>, <C>/</C> y <C>#</C>, así que se puede pegar en cualquier sitio que use una
          fuente monoespaciada. Este es <C>Hi</C> con la fuente Standard, pegado en un comentario
          de JavaScript:
        </P>
        <Pre label="Standard">{asComment(asciiArtExamples.standard, "//")}</Pre>
        <P>La misma palabra en Small y Mini, como comentarios de shell:</P>
        <Pre label="Small">{asComment(asciiArtExamples.small, "#")}</Pre>
        <Pre label="Mini">{asComment(asciiArtExamples.mini, "#")}</Pre>
      </Section>

      <Section title="Las fuentes">
        <P>
          El arte lo dibuja{" "}
          <Ext href="https://github.com/patorjk/figlet.js">figlet.js</Ext>, una versión en
          JavaScript de <Ext href="http://www.figlet.org/">FIGlet</Ext>, el programa que crea
          banners de texto desde 1991. Cada fuente es un archivo de fuente FIGlet que define cada
          carácter como un pequeño bloque de filas, además de reglas sobre cómo pueden solaparse
          las letras vecinas. La herramienta usa el espaciado por defecto de cada fuente.
        </P>
        <Table
          caption="Las diez fuentes y la altura de su salida"
          head={["Fuente", "Aspecto", "Líneas para Hi"]}
          rows={[
            ["Standard", "El aspecto clásico de FIGlet, dibujado con | y _", "6"],
            ["Small", "Una versión compacta de Standard", "5"],
            ["Mini", "Dos filas de trazos, la fuente más pequeña de esta lista", "4"],
            ["Big", "Una versión más alta de Standard", "8"],
            ["Doom", "Letras altas como Big, con esquinas en ángulo", "8"],
            ["Slant", "Letras en cursiva inclinadas a la derecha, dibujadas con / y _", "6"],
            ["Banner", "Letras dibujadas con caracteres #", "8"],
            ["Block", "Letras dibujadas con trazos _|", "8"],
            ["Lean", "Letras inclinadas dibujadas con trazos _/", "8"],
            ["Script", "Letras finas, con estilo de escritura a mano", "7"],
          ]}
        />
        <P>
          El número de líneas incluye las filas de relleno en blanco que algunas fuentes añaden
          encima o debajo de las letras. Todas las fuentes son más anchas que el texto normal, así
          que comprueba el ancho de un texto largo antes de pegarlo en una terminal que corta las
          líneas a 80 columnas.
        </P>
      </Section>

      <Section title="Caracteres que no se dibujan">
        <P>
          Las fuentes FIGlet cubren los caracteres ASCII imprimibles, y algunas añaden unas pocas
          letras con tilde. Los caracteres que una fuente no define se omiten sin dar error:
        </P>
        <List>
          <Item>
            Los emojis desaparecen: en <C>Hello 😀 World</C> solo se dibujan las dos palabras y
            los espacios que rodean al emoji.
          </Item>
          <Item>
            Los símbolos fuera de ASCII, como <C>€</C> en la fuente Standard, no producen ninguna
            salida cuando son la única entrada.
          </Item>
          <Item>Las escrituras no latinas, como el cirílico, el griego o el chino, no se dibujan.</Item>
        </List>
        <P>
          Además, cada línea del arte necesita una fuente monoespaciada para quedar alineada. Con
          fuentes proporcionales, como las de la mayoría de apps de chat y procesadores de texto,
          las letras se descomponen. Mete el arte en un bloque de código (tres acentos graves en
          Markdown) cuando lo pegues en un README, una issue o un chat.
        </P>
      </Section>

      <Section title="Dónde se usan los banners ASCII">
        <List>
          <Item>
            <strong>Las herramientas CLI y los servidores</strong> imprimen uno al arrancar con el
            nombre y la versión.
          </Item>
          <Item>
            <strong>Los archivos de código</strong> los usan como encabezados de sección en
            archivos de configuración largos o como firma al principio de un contrato o un script.
          </Item>
          <Item>
            <strong>Los READMEs</strong> los usan como logo de texto que funciona sin imágenes.
          </Item>
          <Item>
            <strong>Los logs</strong> los usan para marcar el inicio de un despliegue o de una
            ejecución de tests, de modo que sea fácil encontrarlo al hacer scroll.
          </Item>
        </List>
        <P>
          El dibujo se hace en tu navegador con fuentes incluidas en la página; el texto no se
          envía a ningún sitio.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            <ToolLink id="ascii-table" locale="es">Tabla ASCII</ToolLink> para consultar códigos
            de caracteres.
          </Item>
          <Item>
            <ToolLink id="readme-generator" locale="es">Generador de README</ToolLink> para crear
            el resto del README alrededor de tu banner.
          </Item>
          <Item>
            <ToolLink id="morse-code" locale="es">Traductor de código Morse</ToolLink> y{" "}
            <ToolLink id="binary-text" locale="es">conversor de texto a binario</ToolLink> para
            otras formas de escribir texto.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo creo arte ASCII a partir de texto?",
      answer:
        "Escribe tu texto, elige una de las 10 fuentes y copia el resultado de Salida de arte ASCII. El arte se actualiza mientras escribes.",
    },
    {
      question: "¿Qué es FIGlet?",
      answer:
        "FIGlet es un programa de 1991 que dibuja letras grandes con caracteres normales usando archivos de fuente. Esta herramienta usa figlet.js, una versión en JavaScript, con 10 fuentes FIGlet incluidas.",
    },
    {
      question: "¿Por qué no aparecen algunos caracteres?",
      answer:
        "Las fuentes FIGlet solo definen el ASCII imprimible y unas pocas letras adicionales. Los emojis, la mayoría de los símbolos fuera de ASCII y las escrituras no latinas se omiten sin dar error.",
    },
    {
      question: "¿Por qué mi arte ASCII se ve roto al pegarlo?",
      answer:
        "El arte ASCII necesita una fuente monoespaciada. Pégalo en un bloque de código o en una terminal; con fuentes proporcionales las columnas dejan de estar alineadas.",
    },
  ],
};
