import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/markdown-preview-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Vista previa de Markdown: ve el Markdown renderizado mientras escribes",
  features: [
    "Vista previa en vivo que se actualiza con cada pulsación de tecla",
    "Sintaxis CommonMark más tablas, tachado y listas de tareas",
    "Las URL sueltas se convierten en enlaces",
    "Los saltos de línea simples se mantienen como saltos de línea",
    "HTML incrustado permitido y saneado antes de renderizar",
    "Salida HTML generada con botón para copiar",
    "Funciona en tu navegador",
  ],
  body: (
    <>
      <Section title="Previsualiza Markdown en vivo">
        <P>
          Escribe o pega Markdown en <strong>Entrada Markdown</strong>. El panel{" "}
          <strong>Vista previa en vivo</strong> lo renderiza mientras escribes, sin ningún botón
          que pulsar, y el campo <strong>HTML generado</strong> de debajo muestra el HTML que hay
          detrás de la vista previa, listo para copiarlo en una página, un CMS o una plantilla de
          correo. Con la entrada vacía, la vista previa muestra en su lugar un breve mensaje de
          marcador.
        </P>
        <Pre label="Entrada Markdown">{`
# Release notes

Fixed **two** bugs and ~~one~~ typo.
See https://example.com
`}</Pre>
        <Pre label="HTML generado">{`
<h1>Release notes</h1>
<p>Fixed <strong>two</strong> bugs and <s>one</s> typo.<br>
See <a href="https://example.com">https://example.com</a></p>
`}</Pre>
        <P>
          Además de la sintaxis básica pasaron tres cosas: el salto de línea simple se convirtió
          en un <C>{"<br>"}</C>, la URL suelta se convirtió en un enlace y <C>~~one~~</C> se
          convirtió en texto tachado.
        </P>
      </Section>

      <Section title="Qué Markdown se admite">
        <P>
          La herramienta renderiza con{" "}
          <Ext href="https://github.com/markdown-it/markdown-it">markdown-it</Ext>, que sigue la{" "}
          <Ext href="https://spec.commonmark.org/">especificación CommonMark</Ext> y añade las
          tablas y el tachado de{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext>. Por encima, la
          herramienta añade las listas de tareas de GFM. Hay cuatro opciones de markdown-it
          activadas:
        </P>
        <Table
          caption="Opciones de renderizado y su efecto"
          head={["Opción", "Efecto", "Ejemplo"]}
          rows={[
            [
              "Saltos de línea",
              "Un salto de línea simple dentro de un párrafo se convierte en <br>",
              "Dos líneas siguen siendo dos líneas",
            ],
            ["Linkify", "Las URL sueltas se convierten en enlaces", <C key="e">https://example.com</C>],
            [
              "Typographer",
              "Las comillas rectas pasan a ser tipográficas, (c) pasa a ser ©, ... pasa a ser …",
              <C key="e">{'"quotes" (c) ...  →  “quotes” © …'}</C>,
            ],
            [
              "HTML",
              "Las etiquetas HTML incrustadas en la entrada se renderizan, tras sanearlas",
              <C key="e">{"<kbd>Ctrl</kbd>"}</C>,
            ],
          ]}
        />
        <P>
          Se renderizan los encabezados, el énfasis, los enlaces, las imágenes, las citas, las
          listas ordenadas y sin ordenar, el código en línea, los bloques de código delimitados,
          las líneas horizontales y las tablas con barras verticales. Un bloque delimitado con
          lenguaje, como <C>```js</C>, recibe <C>class=&quot;language-js&quot;</C> en su elemento{" "}
          <C>code</C>, para que un resaltador de tu propio sitio pueda detectarlo; la vista previa
          en sí no colorea el código.
        </P>
      </Section>

      <Section title="Listas de tareas">
        <P>
          Un elemento de lista que empieza por <C>[ ]</C> o <C>[x]</C> (o <C>[X]</C>) seguido de un
          espacio se convierte en una casilla, como en GitHub. Las casillas están desactivadas, así
          que muestran el estado escrito en el Markdown y no se pueden marcar en la vista previa.
          Los elementos de la misma lista sin marcador conservan su viñeta.
        </P>
        <Pre label="Entrada Markdown">{`
## Release checklist

- [x] Fix task lists
- [ ] Update the guide
- Ship it
`}</Pre>
        <Pre label="HTML generado">{`
<h2>Release checklist</h2>
<ul class="contains-task-list">
<li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled="" checked=""> Fix task lists</li>
<li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled=""> Update the guide</li>
<li>Ship it</li>
</ul>
`}</Pre>
        <P>
          Los nombres de clase son los que usa GitHub, así que las hojas de estilo escritas para
          listas de tareas al estilo de GitHub funcionan con el HTML copiado. El marcador debe ir
          al principio del elemento y estar seguido de un espacio: <C>- [ ]x</C> sigue siendo un
          elemento de lista normal con el texto <C>[ ]x</C>. Las listas de tareas también
          funcionan en listas ordenadas, anidadas y holgadas.
        </P>
      </Section>

      <Section title="Diferencias con GitHub">
        <P>
          La vista previa se parece mucho a GitHub, pero no es idéntica, algo que importa cuando
          revisas un README antes de subirlo:
        </P>
        <Table
          caption="En qué se diferencia la vista previa de GitHub"
          head={["Entrada", "Esta vista previa", "README en GitHub"]}
          rows={[
            [
              <C key="i">Text[^1]</C>,
              "Sin nota al pie; [^1] con una definición se renderiza como enlace",
              "Una nota al pie numerada",
            ],
            ["Un salto de línea simple", "Un salto de línea <br>", "Un espacio; las líneas se unen"],
            [<C key="i">{'"quotes"'}</C>, "Comillas tipográficas", "Comillas rectas"],
          ]}
        />
        <P>
          GitHub sí convierte los saltos de línea simples en <C>{"<br>"}</C> en los issues y en
          los comentarios de pull requests, así que ahí la vista previa coincide. En los archivos
          README, termina la línea con dos espacios o una barra invertida si necesitas un salto
          forzado que GitHub también muestre.
        </P>
      </Section>

      <Section title="HTML incrustado y seguridad">
        <P>
          Markdown permite HTML incrustado, así que un README pegado puede contener etiquetas.
          Antes de mostrar nada, el HTML renderizado pasa por{" "}
          <Ext href="https://github.com/cure53/DOMPurify">DOMPurify</Ext>, que elimina los
          scripts y los atributos de controladores de eventos. Además, markdown-it se niega a
          enlazar URL <C>javascript:</C> y las deja como texto normal:
        </P>
        <Pre label="Entrada Markdown">{`
<img src=x onerror="alert(1)"><script>alert(1)</script>

[link](javascript:alert(1))
`}</Pre>
        <Pre label="HTML generado">{`
<p><img src="x"></p>
<p>[link](javascript:alert(1))</p>
`}</Pre>
        <P>
          El HTML generado es esta versión saneada. Si lo pegas en otro sitio, ese sitio debería
          seguir saneando el contenido que no ha escrito él mismo.
        </P>
      </Section>

      <Section title="Privacidad">
        <P>
          El renderizado se hace en tu navegador; el Markdown no se sube ni se guarda. Hay una
          excepción que viene del propio contenido: una imagen como{" "}
          <C>![logo](https://example.com/logo.png)</C> la carga tu navegador desde esa dirección
          para mostrarla en la vista previa, como cualquier imagen de una página web.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <P>
          Para convertir Markdown a HTML sin la vista previa en vivo, usa{" "}
          <ToolLink id="markdown-html" locale="es">
            Markdown a HTML
          </ToolLink>
          . Empieza el README de un proyecto con el{" "}
          <ToolLink id="readme-generator" locale="es">
            generador de README
          </ToolLink>{" "}
          y previsualízalo aquí. Ordena el marcado generado con el{" "}
          <ToolLink id="html-formatter" locale="es">
            formateador de HTML
          </ToolLink>
          , o crea una tabla Markdown a partir de datos con el{" "}
          <ToolLink id="ascii-table" locale="es">
            generador de tablas ASCII
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo previsualizo Markdown online?",
      answer:
        "Escribe o pega Markdown en la entrada. La Vista previa en vivo se actualiza mientras escribes, y el campo HTML generado de debajo muestra el HTML, que puedes copiar.",
    },
    {
      question: "¿La vista previa admite GitHub Flavored Markdown?",
      answer:
        "En su mayor parte. Se renderizan las tablas, el tachado, las casillas de las listas de tareas y los enlaces automáticos. Las notas al pie no, y los saltos de línea simples se convierten en saltos de línea, algo que GitHub hace en los comentarios pero no en los archivos README.",
    },
    {
      question: "¿Puedo usar HTML dentro del Markdown?",
      answer:
        "Sí. Las etiquetas HTML incrustadas se renderizan, pero antes se sanea la salida, así que los scripts, los atributos de controladores de eventos y los enlaces javascript: se eliminan o se dejan como texto.",
    },
    {
      question: "¿Por qué mis comillas se ven distintas en el HTML?",
      answer:
        "La opción typographer está activada, así que las comillas rectas se convierten en comillas tipográficas y secuencias como (c) y ... se convierten en © y …. GitHub no hace esto.",
    },
    {
      question: "¿Se envía mi Markdown a un servidor?",
      answer:
        "No. Se renderiza en tu navegador y no se guarda. Las imágenes a las que hace referencia el Markdown se cargan desde sus URL para que la vista previa pueda mostrarlas.",
    },
  ],
};
