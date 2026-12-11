import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion shown below is asserted in
// src/tools/__tests__/markdown-html-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Conversor de Markdown a HTML, y de HTML de vuelta a Markdown",
  features: [
    "Markdown a HTML mientras escribes, con tablas y tachado de GitHub Flavored Markdown",
    "HTML a Markdown mientras escribes, con encabezados ATX y bloques de código delimitados",
    "El HTML generado a partir de Markdown se sanea: se eliminan los scripts, los controladores de eventos y los enlaces javascript:",
    "Botón para intercambiar el contenido de los dos campos",
    "Funciona en tu navegador",
  ],
  body: (
    <>
      <Section title="Convierte Markdown y HTML en ambos sentidos">
        <P>
          La página tiene dos campos, <strong>Markdown</strong> arriba y <strong>HTML</strong>{" "}
          debajo. Escribe o pega en cualquiera de los dos y el otro se reescribe con cada
          pulsación de tecla, así que no hay botón de convertir. El botón redondo{" "}
          <strong>Intercambiar</strong> que hay entre ellos intercambia los dos textos tal como
          están, sin volver a convertirlos; resulta práctico cuando quieres subir un resultado al
          otro campo y seguir editando desde ahí.
        </P>
        <P>
          Al vaciar un campo también se vacía el otro, de modo que nunca muestra un resultado que
          ya no corresponde. Si el analizador lanza un error, el otro campo se vacía y el mensaje
          aparece en un recuadro rojo entre los campos.
        </P>
        <Pre label="Markdown">{`
# Release notes

This is **bold**, *italic* and \`code\`.

- [Docs](https://example.com)
- Item two
`}</Pre>
        <Pre label="HTML">{`
<h1>Release notes</h1>
<p>This is <strong>bold</strong>, <em>italic</em> and <code>code</code>.</p>
<ul>
<li><a href="https://example.com">Docs</a></li>
<li>Item two</li>
</ul>
`}</Pre>
      </Section>

      <Section title="Qué variante de Markdown lee">
        <P>
          La conversión de Markdown a HTML usa el analizador{" "}
          <Ext href="https://marked.js.org/">marked</Ext> con su configuración por defecto, que
          sigue <Ext href="https://spec.commonmark.org/">CommonMark</Ext> más las extensiones de{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext>. En la
          práctica, eso significa que:
        </P>
        <List>
          <Item>
            Las tablas con barras verticales se convierten en <C>{"<table>"}</C> con{" "}
            <C>{"<thead>"}</C> y <C>{"<tbody>"}</C>.
          </Item>
          <Item>
            <C>~~old~~ new</C> se convierte en <C>{"<p><del>old</del> new</p>"}</C>.
          </Item>
          <Item>
            Un bloque delimitado con lenguaje, como <C>```js</C>, añade{" "}
            <C>class=&quot;language-js&quot;</C> al elemento <C>{"<code>"}</C>, listo para un
            resaltador de sintaxis.
          </Item>
          <Item>
            Un salto de línea simple dentro de un párrafo se mantiene como salto de línea en el
            HTML y no se convierte en <C>{"<br>"}</C>: <C>line one</C> y <C>line two</C> en dos
            líneas quedan dentro de un mismo <C>{"<p>"}</C>. Termina la línea con dos espacios o
            una barra invertida, o deja una línea en blanco, para cortarla.
          </Item>
        </List>
      </Section>

      <Section title="HTML a Markdown">
        <P>
          El sentido inverso usa{" "}
          <Ext href="https://github.com/mixmark-io/turndown">Turndown</Ext>, configurado para
          escribir encabezados con <C>#</C>, bloques de código delimitados y <C>*</C> para el
          énfasis. Las listas usan <C>*</C> seguido de tres espacios, algo que acepta cualquier
          renderizador de Markdown.
        </P>
        <Pre label="HTML">{`
<h2>Install</h2><p>Run <code>npm i</code> then <a href="https://example.com">read the docs</a>.</p><ul><li>One</li><li>Two</li></ul><pre><code>npm test</code></pre>
`}</Pre>
        <Pre label="Markdown">{`
## Install

Run \`npm i\` then [read the docs](https://example.com).

*   One
*   Two

\`\`\`
npm test
\`\`\`
`}</Pre>
        <P>
          Los caracteres que tendrían significado en Markdown se escapan cuando aparecen en texto
          normal: <C>{"<p>Use * and _ literally</p>"}</C> se convierte en{" "}
          <C>Use \* and \_ literally</C>.
        </P>
      </Section>

      <Section title="Lo que no sobrevive al viaje de ida y vuelta">
        <P>
          Markdown tiene menos funciones que HTML, así que al convertir HTML a Markdown se pierde
          todo lo que no tiene equivalente en Markdown. Estos casos salen directamente del
          conversor:
        </P>
        <Table
          caption="HTML que cambia al convertirlo a Markdown"
          head={["Entrada HTML", "Salida Markdown", "Por qué"]}
          rows={[
            [
              <C key="i">{"<table>...<th>Name</th>...<td>a</td>..."}</C>,
              "Cada celda en su propio párrafo",
              "Las tablas no forman parte de las reglas de HTML a Markdown que se usan aquí",
            ],
            [
              <C key="i">{"<p><del>old</del> <b>new</b> <i>it</i></p>"}</C>,
              <C key="o">{"old **new** *it*"}</C>,
              "La negrita y la cursiva se conservan, el tachado se descarta",
            ],
            [
              <C key="i">{`<div><span style="color:red">red</span></div>`}</C>,
              <C key="o">red</C>,
              "Las etiquetas sin forma en Markdown conservan solo su texto",
            ],
            [
              <C key="i">{"<style>p{color:red}</style><p>Hi</p><script>alert(1)</script>"}</C>,
              <C key="o">Hi</C>,
              "Los bloques de script y de estilo son código, así que se omiten por completo",
            ],
          ]}
        />
      </Section>

      <Section title="El HTML incrustado en Markdown se sanea">
        <P>
          Markdown permite HTML incrustado, y el analizador lo deja pasar tal como pide CommonMark.
          Como el campo HTML está pensado para pegarse en una página, el HTML generado pasa después
          por <Ext href="https://github.com/cure53/DOMPurify">DOMPurify</Ext> antes de mostrarse,
          como indica una nota bajo el campo. Se eliminan los scripts, los elementos{" "}
          <C>iframe</C>, los atributos de controladores de eventos como <C>onerror</C> y los
          destinos de enlace <C>javascript:</C>; las etiquetas inofensivas como <C>{"<kbd>"}</C>,{" "}
          <C>{"<details>"}</C> y <C>{"<img>"}</C> se mantienen.
        </P>
        <Pre label="Markdown">{`
Hi <img src="x" onerror="alert(1)"> [click](javascript:alert(1)) <kbd>Ctrl</kbd>
`}</Pre>
        <Pre label="HTML">{`
<p>Hi <img src="x"> <a>click</a> <kbd>Ctrl</kbd></p>
`}</Pre>
        <P>
          Un campo Markdown que solo contiene <C>{"<script>alert(1)</script>"}</C> deja vacío el
          campo HTML. El saneamiento también normaliza el marcado: los valores de los atributos
          siempre van entre comillas, y los caracteres como <C>&quot;</C> que el analizador había
          escapado se escriben como caracteres normales donde HTML lo permite. Lo que escribes o
          pegas tú mismo en el campo HTML no se sanea, porque ese texto solo se convierte a
          Markdown.
        </P>
      </Section>

      <Section title="Usos habituales">
        <List>
          <Item>
            Convertir un README o una entrada del changelog en HTML para un sitio web, un boletín
            o un campo de un CMS.
          </Item>
          <Item>
            Pasar una página de un CMS o de un editor de texto enriquecido a Markdown para un
            repositorio de documentación.
          </Item>
          <Item>
            Comprobar cómo se va a analizar un fragmento de Markdown, por ejemplo si se reconoce
            una lista o un bloque de código delimitado.
          </Item>
        </List>
        <P>
          Para ver el resultado renderizado en lugar del código HTML, usa la{" "}
          <ToolLink id="markdown-preview" locale="es">
            vista previa de Markdown
          </ToolLink>
          . Para indentar el HTML generado, pégalo en el{" "}
          <ToolLink id="html-formatter" locale="es">
            formateador de HTML
          </ToolLink>
          , y para mostrar HTML como texto literal en una página, escápalo con el{" "}
          <ToolLink id="html-encoder" locale="es">
            codificador de HTML
          </ToolLink>
          . ¿Empiezas un README desde cero? El{" "}
          <ToolLink id="readme-generator" locale="es">
            generador de README
          </ToolLink>{" "}
          crea el Markdown por ti.
        </P>
      </Section>

      <Section title="Privacidad">
        <P>
          Los dos conversores son bibliotecas de JavaScript que se ejecutan en tu navegador. La
          herramienta no hace ninguna petición de red con tu texto ni lo guarda, así que los
          borradores, la documentación interna y las publicaciones sin publicar se quedan en tu
          dispositivo.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo convierto Markdown a HTML?",
      answer:
        "Pega el Markdown en el campo Markdown. El HTML aparece en el campo HTML mientras escribes, con las reglas de CommonMark más las tablas y el tachado de GitHub Flavored Markdown.",
    },
    {
      question: "¿Puedo convertir HTML de vuelta a Markdown?",
      answer:
        "Sí. Pega HTML en el campo HTML y el campo Markdown se reescribe mientras escribes, con encabezados #, bloques de código delimitados y * para el énfasis y los elementos de lista.",
    },
    {
      question: "¿Por qué desapareció mi tabla HTML al convertirla a Markdown?",
      answer:
        "Las reglas de HTML a Markdown que se usan aquí no admiten tablas, así que el texto de cada celda sale como un párrafo propio. El tachado y las etiquetas de estilo como span también se descartan y solo se conserva su texto.",
    },
    {
      question: "¿El conversor elimina las etiquetas script del Markdown?",
      answer:
        "Sí. El HTML generado a partir de Markdown se sanea con DOMPurify, así que se eliminan las etiquetas script, los iframes, los atributos de controladores de eventos como onerror y los enlaces javascript:. El HTML inofensivo como kbd, details e img se conserva.",
    },
    {
      question: "¿Se sube mi texto a algún sitio?",
      answer:
        "No. Las dos conversiones se ejecutan en tu navegador y la herramienta no envía ni guarda lo que introduces.",
    },
  ],
};
