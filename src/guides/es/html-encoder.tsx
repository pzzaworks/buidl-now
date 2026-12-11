import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/html-encoder-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Codificador y decodificador de entidades HTML",
  features: [
    "Escapa & < > \" ' y / como entidades HTML",
    "Decodifica esas mismas entidades de vuelta a caracteres, además de &apos;, capa a capa",
    "Dos cuadros editables para codificar y decodificar en cualquier dirección",
    "El texto no ASCII se deja sin cambios",
    "Funciona en tu navegador",
  ],
  body: (
    <>
      <Section title="Codifica o decodifica entidades HTML">
        <P>
          La herramienta tiene dos cuadros. Escribe o pega en <strong>Texto plano</strong> y pulsa{" "}
          <strong>Codificar</strong> para rellenar <strong>Texto codificado en HTML</strong> con la
          versión escapada. Pega texto escapado en el cuadro inferior y pulsa{" "}
          <strong>Decodificar</strong> para recuperar los caracteres en el superior. Los dos
          cuadros siguen siendo editables, así que puedes ir y volver; <strong>Restablecer</strong>{" "}
          vacía ambos.
        </P>
        <Pre label="Texto plano">{`
<a href="/search?q=1&lang=en">Tom's page</a>
`}</Pre>
        <Pre label="Texto codificado en HTML">{`
&lt;a href=&quot;&#x2F;search?q=1&amp;lang=en&quot;&gt;Tom&#39;s page&lt;&#x2F;a&gt;
`}</Pre>
        <P>
          Si pegas la versión codificada en una página, muestra el marcado como texto en lugar de
          crear un enlace. Así es como la documentación muestra código fuente HTML, y como las
          plantillas evitan que la entrada del usuario se convierta en etiquetas.
        </P>
      </Section>

      <Section title="Qué caracteres se codifican">
        <Table
          caption="Caracteres que sustituye el codificador"
          head={["Carácter", "Entidad", "Por qué importa"]}
          rows={[
            [<C key="c">&amp;</C>, <C key="e">{"&amp;"}</C>, "Inicia toda entidad, así que uno literal debe escaparse primero"],
            [<C key="c">&lt;</C>, <C key="e">{"&lt;"}</C>, "Inicia una etiqueta"],
            [<C key="c">&gt;</C>, <C key="e">{"&gt;"}</C>, "Cierra una etiqueta"],
            [<C key="c">&quot;</C>, <C key="e">{"&quot;"}</C>, "Cierra un valor de atributo entre comillas dobles"],
            [<C key="c">&apos;</C>, <C key="e">{"&#39;"}</C>, "Cierra un valor de atributo entre comillas simples"],
            [<C key="c">/</C>, <C key="e">{"&#x2F;"}</C>, "HTML no lo exige; se escapa por precaución extra, sin efectos negativos"],
          ]}
        />
        <P>
          Todo lo demás pasa sin cambios, incluidas las letras acentuadas, los símbolos y los
          emoji: <C>café © 2024 →</C> se queda exactamente como está. Es lo correcto para páginas
          servidas como UTF-8, que hoy son casi todas. La herramienta no convierte caracteres en
          entidades con nombre como <C>{"&copy;"}</C> o <C>{"&eacute;"}</C>.
        </P>
        <P>
          Las reglas de las entidades, también llamadas referencias de caracteres, están en el{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#character-references">
            HTML Living Standard
          </Ext>
          .
        </P>
      </Section>

      <Section title="Qué entiende Decodificar">
        <P>
          Decodificar invierte exactamente las entidades del codificador, además de{" "}
          <C>{"&apos;"}</C>: <C>{"&amp;"}</C>, <C>{"&lt;"}</C>, <C>{"&gt;"}</C>,{" "}
          <C>{"&quot;"}</C>, <C>{"&#39;"}</C>, <C>{"&#x2F;"}</C> y <C>{"&apos;"}</C>. Así,{" "}
          <C>{"&lt;p&gt;Fish &amp; Chips&lt;&#x2F;p&gt;"}</C> se convierte en{" "}
          <C>{"<p>Fish & Chips</p>"}</C>.
        </P>
        <P>No es un decodificador completo de entidades HTML. Esto se queda como está:</P>
        <List>
          <Item>
            Otras entidades con nombre, como <C>{"&copy;"}</C>, <C>{"&nbsp;"}</C> o{" "}
            <C>{"&eacute;"}</C>.
          </Item>
          <Item>
            Referencias numéricas escritas de otra forma, como <C>{"&#60;"}</C>, <C>{"&#x27;"}</C>{" "}
            o la variante en minúsculas <C>{"&#x2f;"}</C>.
          </Item>
          <Item>
            Entidades con otra combinación de mayúsculas y minúsculas, como <C>{"&QUOT;"}</C>.
          </Item>
        </List>
        <P>
          Decodificar elimina exactamente una capa de escapado, así que es la inversa de
          Codificar. Un texto escapado dos veces, <C>{"&amp;lt;b&amp;gt;"}</C>, se convierte en{" "}
          <C>{"&lt;b&gt;"}</C>; al decodificar de nuevo ese resultado se obtiene <C>{"<b>"}</C>.
          Esto facilita ver cuántas veces se escapó un valor. Para referencias numéricas de
          cualquier carácter, la{" "}
          <ToolLink id="unicode-escape" locale="es">herramienta de escapes Unicode</ToolLink>{" "}
          decodifica las formas <C>{"&#x...;"}</C> y <C>{"&#...;"}</C> en su modo HTML.
        </P>
      </Section>

      <Section title="Escapado y XSS">
        <P>
          El cross-site scripting (XSS) se produce cuando la entrada del usuario llega a una página
          como marcado. Codificar la entrada convierte <C>{"<script>alert(1)</script>"}</C> en{" "}
          <C>{"&lt;script&gt;alert(1)&lt;&#x2F;script&gt;"}</C>, que el navegador muestra como
          texto y nunca ejecuta.
        </P>
        <P>
          Este tipo de escapado protege dos sitios: el texto entre etiquetas y los valores de
          atributo entre comillas. No hace segura la entrada dentro de un bloque{" "}
          <C>{"<script>"}</C>, un manejador de eventos como <C>onclick</C>, una URL (un enlace{" "}
          <C>javascript:</C> no necesita ningún carácter especial), CSS o un atributo sin comillas.
          La{" "}
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html">
            OWASP XSS Prevention Cheat Sheet
          </Ext>{" "}
          explica la regla para cada contexto.
        </P>
        <P>
          En el código de una aplicación, es preferible el escapado que hace tu framework por ti:
          React, Vue, Angular, Svelte y la mayoría de los motores de plantillas de servidor escapan
          por defecto los valores interpolados. Usa esta herramienta para tareas puntuales, como
          escribir ejemplos de HTML en la documentación, preparar un fragmento para un campo de un
          CMS o comprobar cómo queda un valor escapado.
        </P>
      </Section>

      <Section title="Privado por defecto">
        <P>
          Codificar y decodificar son simples sustituciones de texto en tu navegador. La
          herramienta no envía nada por la red ni guarda nada.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            <ToolLink id="url-encoder" locale="es">Codificador de URL</ToolLink> para valores que
            van en una URL o una query string.
          </Item>
          <Item>
            <ToolLink id="escape-unescape" locale="es">Escapa y desescapa cadenas</ToolLink> con
            secuencias de barra invertida como <C>{"\\n"}</C> y <C>{'\\"'}</C>, como en los
            literales de cadena.
          </Item>
          <Item>
            <ToolLink id="html-formatter" locale="es">Formateador de HTML</ToolLink> para indentar
            el marcado antes de escaparlo.
          </Item>
          <Item>
            <ToolLink id="markdown-html" locale="es">Markdown a HTML</ToolLink> para generar el
            marcado en primer lugar.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo escapo los caracteres especiales de HTML?",
      answer:
        "Pega el texto en Texto plano y pulsa Codificar. Los caracteres & < > \" ' y / se sustituyen por &amp; &lt; &gt; &quot; &#39; y &#x2F;, y todo lo demás se deja sin cambios.",
    },
    {
      question: "¿Cómo decodifico entidades HTML?",
      answer:
        "Pega el texto codificado en Texto codificado en HTML y pulsa Decodificar. Decodifica &amp; &lt; &gt; &quot; &#39; &#x2F; y &apos;. Las demás entidades con nombre y numéricas, como &copy; o &#60;, se dejan como están.",
    },
    {
      question: "¿La codificación HTML evita el XSS?",
      answer:
        "Evita el XSS en el texto entre etiquetas y en los valores de atributo entre comillas. No basta dentro de bloques script, atributos de manejadores de eventos, URLs, CSS o atributos sin comillas, que necesitan cada uno su propia codificación o validación.",
    },
    {
      question: "¿Por qué no se codifican las letras acentuadas ni los emoji?",
      answer:
        "No tienen ningún significado especial en HTML. En una página servida como UTF-8 pueden aparecer tal cual, así que la herramienta solo escapa los caracteres que pueden alterar el marcado.",
    },
  ],
};
