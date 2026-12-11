import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/html-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Formateador de HTML: embellece o minifica HTML online",
  features: [
    "Formatea HTML con Prettier, 2 espacios por nivel de anidamiento",
    "Gestiona correctamente los elementos en línea, los bloques pre y los scripts y estilos en línea",
    "Minifica HTML eliminando comentarios y espacios en blanco que el navegador no muestra",
    "Al formatear, el marcado mal formado se indica con línea y columna",
    "Copia el resultado con un clic",
    "Funciona en tu navegador",
  ],
  body: (
    <>
      <Section title="Formatea o minifica HTML">
        <P>
          Elige un modo arriba, <strong>Formatear</strong> o <strong>Minificar</strong>, pega tu
          marcado en <strong>Entrada HTML</strong> y pulsa <strong>Formatear HTML</strong> o{" "}
          <strong>Minificar HTML</strong>. El resultado aparece debajo como{" "}
          <strong>HTML formateado</strong> o <strong>HTML minificado</strong> con un botón de
          copiar. Al cambiar de modo se borra el resultado anterior, y{" "}
          <strong>Restablecer</strong> vacía ambos campos.
        </P>
        <P>
          Formatear analiza el marcado con <Ext href="https://prettier.io/">Prettier</Ext> y
          sangra los hijos con dos espacios. Los elementos cortos, como un encabezado o un
          elemento de lista, se quedan en una línea. Los elementos vacíos, los que el{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#void-elements">
            estándar HTML
          </Ext>{" "}
          define sin etiqueta de cierre (<C>meta</C>, <C>img</C>, <C>br</C>, <C>input</C>,{" "}
          <C>link</C> y el resto), terminan en <C>{" />"}</C>, y los comentarios se conservan:
        </P>
        <Pre label="Entrada">{`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Docs</title></head><body><!-- main --><main><h1>Hello</h1><ul><li>One</li><li>Two</li></ul></main></body></html>`}</Pre>
        <Pre label="Formatear HTML">{`
<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>Docs</title>
  </head>
  <body>
    <!-- main -->
    <main>
      <h1>Hello</h1>
      <ul>
        <li>One</li>
        <li>Two</li>
      </ul>
    </main>
  </body>
</html>
`}</Pre>
        <P>
          Minificar sobre la misma entrada elimina el comentario y los espacios en blanco entre
          etiquetas, y conserva todo lo demás:
        </P>
        <Pre label="Minificar HTML">{`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Docs</title></head><body><main><h1>Hello</h1><ul><li>One</li><li>Two</li></ul></main></body></html>`}</Pre>
      </Section>

      <Section title="Cómo lee Formatear tu marcado">
        <P>
          Como el marcado se analiza, el formateador sabe qué elementos son en línea. El texto con
          enlaces y énfasis se mantiene unido como un párrafo y se ajusta a 80 caracteres, sin
          cambiar dónde muestra espacios el navegador:
        </P>
        <Pre label="Formatear HTML">{`
<div>
  <p>
    Read the <a href="/docs">documentation</a> and the
    <strong>changelog</strong> before you upgrade to the next major version of
    the library.
  </p>
</div>
`}</Pre>
        <P>
          Cuando dos elementos en línea se tocan sin espacio entre ellos, añadir un salto de línea
          añadiría un espacio visible. Por eso Prettier hace el salto dentro de la etiqueta, y el{" "}
          <C>{">"}</C> pasa a la línea siguiente. Parece raro, pero la página se ve exactamente
          igual que antes:
        </P>
        <Pre label="Formatear HTML">{`
<p>
  <span class="label label-primary">First label</span
  ><span class="label label-secondary">Second label</span>
</p>
`}</Pre>
        <P>
          El contenido de <C>{"<script>"}</C> y <C>{"<style>"}</C> se formatea como JavaScript y
          CSS, así que un <C>{"<"}</C> en un script es una comparación, no una etiqueta. El
          contenido de <C>{"<pre>"}</C> conserva sus espacios exactos; el formateador solo añade un
          salto de línea justo después de <C>{"<pre>"}</C>, que los navegadores ignoran:
        </P>
        <Pre label="Formatear HTML">{`
<script>
  if (a < b) {
    go();
  }
</script>
<p>x</p>
`}</Pre>
        <Pre label="Formatear HTML">{`
<pre>
a
   b</pre>
`}</Pre>
        <P>
          El marcado que el analizador no puede leer se indica en lugar de formatearse. Para{" "}
          <C>{"<div><span>x</div>"}</C>, el error empieza con{" "}
          <C>{'Unexpected closing tag "div".'}</C> y termina con la posición <C>(1:13)</C>. Aun
          así, el formateador no es un validador: usa el{" "}
          <Ext href="https://validator.w3.org/nu/">W3C Nu HTML Checker</Ext> para una
          comprobación completa.
        </P>
      </Section>

      <Section title="Qué elimina Minificar">
        <P>
          Minificar lee el marcado como etiquetas, texto y texto en bruto. Elimina los
          comentarios, reduce cada secuencia de espacios en blanco del texto a un solo espacio y
          descarta los espacios en blanco que tocan una etiqueta de bloque como <C>p</C>,{" "}
          <C>div</C>, <C>li</C> o <C>body</C>, o que están entre los elementos de <C>head</C>,
          porque los navegadores no los muestran ahí. Entre elementos en línea se mantiene el
          espacio único, para que las palabras no se junten:
        </P>
        <Pre label="Entrada">{`
<!-- nav -->
<p>
  <b>Bold</b> <i>italic</i>
</p>
`}</Pre>
        <Pre label="Minificar HTML">{`<p><b>Bold</b> <i>italic</i></p>`}</Pre>
        <P>
          Dentro de las etiquetas, el espacio en blanco entre atributos se convierte en un solo
          espacio, mientras que los valores de los atributos se conservan tal como se escribieron.
          El contenido de <C>pre</C>, <C>textarea</C>, <C>script</C>, <C>style</C> y{" "}
          <C>title</C> se copia sin cambios, así que un bloque <C>pre</C> que contiene <C>a</C>, un
          salto de línea y una <C>b</C> sangrada se queda exactamente como estaba. Los scripts y
          estilos en línea no se minifican; pásalos antes por el minificador de{" "}
          <ToolLink id="js-formatter" locale="es">JavaScript</ToolLink> o de{" "}
          <ToolLink id="css-formatter" locale="es">CSS</ToolLink> si lo necesitas.
        </P>
        <P>
          Minificar no comprueba el marcado, y decide qué es en línea a partir del nombre de la
          etiqueta. Si tu CSS convierte un elemento en línea en uno de bloque o al revés, o aplica{" "}
          <C>white-space: pre</C> a un elemento que no sea <C>pre</C>, revisa esa parte de la
          salida.
        </P>
      </Section>

      <Section title="Cuándo formatear y cuándo minificar">
        <P>
          Formatea para leer marcado que no has escrito tú: el código fuente de una página, una
          plantilla renderizada por un framework, una plantilla de email o HTML copiado de las
          herramientas para desarrolladores del navegador. También es una forma rápida de ver
          dónde se cierra cada elemento antes de editar a mano.
        </P>
        <P>
          Minifica cuando el tamaño importa más que la legibilidad, como en un fragmento HTML
          guardado en una cadena JSON o en una variable de entorno. En las páginas de producción,
          la compresión gzip o Brotli del servidor suele ahorrar más que eliminar espacios, y las
          herramientas de build pueden minificar a la vez los scripts y estilos en línea.
        </P>
      </Section>

      <Section title="Privado por defecto">
        <P>
          El formateo y la minificación se hacen en tu navegador. La herramienta no envía tu
          marcado a ningún sitio, no lo guarda y no tiene enlaces para compartir, así que pegar una
          plantilla con URLs internas o datos de clientes no la publica.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <P>
          Para mostrar HTML como texto dentro de una página, escápalo con el{" "}
          <ToolLink id="html-encoder" locale="es">codificador de HTML</ToolLink>. Para convertir
          Markdown en HTML, usa{" "}
          <ToolLink id="markdown-html" locale="es">Markdown a HTML</ToolLink> o míralo renderizado
          en directo en la{" "}
          <ToolLink id="markdown-preview" locale="es">vista previa de Markdown</ToolLink>. Para
          documentos y feeds XML, el{" "}
          <ToolLink id="xml-formatter" locale="es">formateador de XML</ToolLink> también comprueba
          que la entrada esté bien formada.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo embellezco HTML online?",
      answer:
        "Elige Formatear, pega el HTML en la entrada y pulsa Formatear HTML. Prettier lo sangra con dos espacios por nivel de anidamiento, mantiene los elementos en línea junto a su texto y formatea los scripts y estilos en línea, y puedes copiar el resultado.",
    },
    {
      question: "¿El formateador de HTML valida mi HTML?",
      answer:
        "Formatear indica, con la línea y la columna, el marcado que no puede analizar, como una etiqueta de cierre que no coincide. No es un validador completo; para eso usa el W3C Nu HTML Checker. Minificar no comprueba el marcado.",
    },
    {
      question: "¿Qué elimina la minificación de HTML?",
      answer:
        "Los comentarios, los espacios en blanco junto a etiquetas de bloque y entre los elementos de head, los espacios de más dentro de las etiquetas y los espacios en blanco repetidos en el texto, que se convierten en un solo espacio. Se conservan los valores de los atributos y el contenido de pre, textarea, script y style.",
    },
    {
      question: "¿Puede minificar el HTML romper mi página?",
      answer:
        "Conserva los espacios en blanco que los navegadores muestran por defecto: un espacio entre elementos en línea y todo lo que hay dentro de pre y textarea. Solo un CSS que cambie el display o el white-space de un elemento puede hacer que importe un espacio eliminado.",
    },
    {
      question: "¿Se envía mi HTML a un servidor?",
      answer:
        "No. El formateo y la minificación se hacen en tu navegador, y la herramienta no sube ni guarda el marcado.",
    },
  ],
};
