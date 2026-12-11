import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted and minified result below is asserted in
// src/tools/__tests__/css-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Formateador y minificador de CSS",
  features: [
    "Formatea CSS con Prettier: una declaración por línea y bloques anidados con sangría",
    "Minifica CSS eliminando los comentarios y los espacios en blanco que CSS ignora",
    "Las cadenas, los valores url() y los espacios con significado en los selectores se conservan intactos",
    "Al formatear, los errores de sintaxis se indican con línea y columna",
    "Copia el resultado con un clic",
    "Funciona en tu navegador",
  ],
  body: (
    <>
      <Section title="Formatea o minifica CSS">
        <P>
          Elige <strong>Formatear</strong> o <strong>Minificar</strong> arriba, pega tu hoja de
          estilos en <strong>Entrada CSS</strong> y pulsa el botón que hay debajo, que se llama
          igual que el modo. El resultado aparece en <strong>CSS formateado</strong> o{" "}
          <strong>CSS minificado</strong> con un botón de copiar. Al cambiar de modo se borra el
          resultado, y <strong>Restablecer</strong> vacía los dos cuadros.
        </P>
        <Pre label="Entrada CSS">{`
/* nav */ .nav a:hover,.nav a:focus{color:#fff;padding:4px 8px}
`}</Pre>
        <Pre label="CSS formateado">{`
/* nav */
.nav a:hover,
.nav a:focus {
  color: #fff;
  padding: 4px 8px;
}
`}</Pre>
      </Section>

      <Section title="Cómo funciona Formatear">
        <P>
          Formatear analiza la hoja de estilos con <Ext href="https://prettier.io/">Prettier</Ext>{" "}
          y la vuelve a imprimir: cada selector de una lista en su propia línea, cada declaración
          en su propia línea con un espacio después de los dos puntos y un punto y coma al final,
          y cada nivel de anidamiento con dos espacios más de sangría. Eso incluye las reglas
          dentro de <C>@media</C> y <C>@supports</C>, y el anidamiento nativo de CSS:
        </P>
        <Pre label="CSS formateado">{`
@media (max-width: 600px) {
  .card {
    padding: 8px;
  }
  .title {
    font-size: 18px;
  }
}
`}</Pre>
        <Pre label="CSS formateado">{`
.card {
  padding: 8px;
  &:hover {
    color: red;
  }
}
`}</Pre>
        <P>
          Los comentarios se conservan. Las cadenas y los valores <C>url()</C> se dejan tal como
          están escritos, así que un punto y coma dentro de <C>{`content: "a;b"`}</C> o de una
          data URL se queda donde está:
        </P>
        <Pre label="CSS formateado">{`
a::before {
  content: "a;b";
}
.icon {
  background: url("data:image/svg+xml;utf8,<svg></svg>");
}
`}</Pre>
        <P>
          Como la hoja de estilos se analiza, el CSS no válido se notifica en lugar de
          formatearse: <C>{".a { color: red"}</C> muestra{" "}
          <C>CssSyntaxError: Unclosed block (1:1)</C>.
        </P>
      </Section>

      <Section title="Qué elimina Minificar">
        <P>
          Minificar lee la hoja de estilos token a token. Borra los comentarios, incluidos los de
          licencia marcados con <C>{"/*!"}</C>, los saltos de línea y la sangría, y elimina los
          espacios en blanco alrededor de <C>{"{"}</C>, <C>{"}"}</C>, <C>;</C>, <C>,</C>,{" "}
          <C>{">"}</C> y <C>~</C>, después de <C>:</C> y <C>(</C>, y antes de <C>)</C> y{" "}
          <C>!</C>. Las demás secuencias de espacios en blanco se convierten en un solo espacio,
          así que valores como <C>4px 8px</C> y los espacios que <C>calc()</C> necesita alrededor
          de <C>+</C> y <C>-</C> conservan su separador.
        </P>
        <Pre label="Entrada CSS">{`
@media (max-width: 600px) { .card { padding: 8px; } .title { font-size: 18px } }
`}</Pre>
        <Pre label="CSS minificado">{`
@media (max-width:600px){.card{padding:8px;}.title{font-size:18px}}
`}</Pre>
        <P>
          Las cadenas, los valores <C>url()</C> y los caracteres escapados se copian sin cambios.
          Un espacio antes de los dos puntos se conserva, porque en un selector es el combinador
          de descendientes: <C>.list :first-child</C> (cualquier primer hijo dentro de{" "}
          <C>.list</C>) no es lo mismo que <C>.list:first-child</C>.
        </P>
        <Pre label="CSS minificado">{`
.list :first-child{margin:0}.list *:first-child{margin:0}
`}</Pre>
        <P>
          Minificar no comprueba la sintaxis ni reescribe valores: los colores, las unidades, los
          ceros y el último punto y coma de una regla se quedan como están escritos, y las reglas
          duplicadas no se fusionan. Herramientas de build como{" "}
          <Ext href="https://cssnano.github.io/cssnano/">cssnano</Ext> o{" "}
          <Ext href="https://lightningcss.dev/">Lightning CSS</Ext> van más allá y suelen ahorrar
          más. Además, los servidores comprimen el CSS con gzip o Brotli, que reduce muy bien los
          espacios en blanco repetidos, así que minificar importa sobre todo en estilos en línea y
          en entornos con límite de tamaño.
        </P>
      </Section>

      <Section title="Cómo funcionan los espacios en blanco en CSS">
        <P>
          Fuera de las cadenas, CSS trata cualquier secuencia de espacios, tabulaciones y saltos
          de línea igual que un solo espacio, y alrededor de llaves, puntos y coma y comas los
          espacios en blanco son opcionales. Por eso los dos modos pueden cambiar la disposición
          libremente sin cambiar el significado. Las excepciones son el combinador de
          descendientes, donde un espacio en un selector es en sí un operador, y los operadores{" "}
          <C>+</C> y <C>-</C> de <C>calc()</C>, que necesitan espacios alrededor. Las reglas están
          en <Ext href="https://www.w3.org/TR/css-syntax-3/">CSS Syntax Module Level 3</Ext>.
        </P>
      </Section>

      <Section title="Privado por defecto">
        <P>
          El formateo y la minificación se ejecutan en tu navegador. La herramienta no envía nada
          por la red ni guarda nada.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            <ToolLink id="html-formatter" locale="es">
              Formateador de HTML
            </ToolLink>{" "}
            y{" "}
            <ToolLink id="js-formatter" locale="es">
              formateador de JavaScript
            </ToolLink>{" "}
            para el resto de la página.
          </Item>
          <Item>
            <ToolLink id="color-converter" locale="es">
              Conversor de colores
            </ToolLink>{" "}
            para valores HEX, RGB y HSL.
          </Item>
          <Item>
            <ToolLink id="box-shadow-generator" locale="es">
              Generador de box shadow
            </ToolLink>
            ,{" "}
            <ToolLink id="gradient-generator" locale="es">
              generador de degradados
            </ToolLink>{" "}
            y{" "}
            <ToolLink id="border-radius-generator" locale="es">
              generador de border radius
            </ToolLink>{" "}
            para escribir declaraciones de forma visual.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo formateo CSS online?",
      answer:
        "Elige Formatear, pega el CSS y pulsa Formatear. Prettier pone cada declaración en su propia línea, sangra los bloques anidados con 2 espacios y conserva los comentarios, las cadenas y los valores url() tal como están escritos.",
    },
    {
      question: "¿Cómo minifico CSS?",
      answer:
        "Elige Minificar, pega el CSS y pulsa Minificar. Se eliminan los comentarios, los saltos de línea y los espacios en blanco que CSS ignora, mientras que se conservan las cadenas, los valores url() y el espacio de un selector de descendientes.",
    },
    {
      question: "¿El formateador valida mi CSS?",
      answer:
        "Formatear sí: analiza la hoja de estilos y muestra un error de sintaxis, como un bloque sin cerrar, con su línea y columna. Minificar no comprueba la sintaxis.",
    },
    {
      question: "¿Minificar puede romper mi CSS?",
      answer:
        "Está diseñado para que no ocurra. Solo elimina comentarios y espacios en blanco que CSS ignora, y conserva las cadenas, los valores url(), el combinador de descendientes antes de una pseudoclase y los espacios que necesita calc().",
    },
  ],
};
