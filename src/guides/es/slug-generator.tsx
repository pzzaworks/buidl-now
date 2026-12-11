import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every slug below is asserted in src/tools/__tests__/slug-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generador de slugs: convierte un título en un slug de URL",
  features: [
    "Slug apto para URL generado mientras escribes",
    "Separador con guion o guion bajo",
    "Conversión opcional a minúsculas",
    "Transliteración de letras latinas con tilde (é a e, ő a o, İ a I, ß a ss, ł a l)",
    "Se eliminan la puntuación y los símbolos, y los separadores repetidos se unifican",
    "Copia el slug con un clic",
  ],
  body: (
    <>
      <Section title="Genera un slug">
        <P>
          Escribe o pega un título en <strong>Entrada de texto</strong>. El slug aparece en{" "}
          <strong>Slug generado</strong> mientras escribes, con un botón para copiarlo; no hay
          ningún botón que pulsar. <C>Hello World!</C> se convierte en <C>hello-world</C>.
        </P>
        <P>
          Tres opciones cambian el resultado, y el slug se actualiza en cuanto cambias una:
        </P>
        <List>
          <Item>
            <strong>Convertir a minúsculas</strong> (activada por defecto). Desactívala para
            conservar las mayúsculas originales: <C>Hello-World</C>.
          </Item>
          <Item>
            <strong>Transliterar caracteres especiales</strong> (activada por defecto). Sustituye
            las letras latinas con tilde por letras simples antes que nada.
          </Item>
          <Item>
            <strong>Separador</strong>: <strong>Guion (-)</strong> o{" "}
            <strong>Guion bajo (_)</strong>. Con guion bajo, <C>Hello World!</C> se convierte en{" "}
            <C>hello_world</C>.
          </Item>
        </List>
        <P>
          <strong>Restablecer</strong> borra el texto y deja tus opciones como están.
        </P>
      </Section>

      <Section title="Cómo se construye el slug">
        <List ordered>
          <Item>
            Las letras con tilde se transliteran, si esa opción está activada: <C>é</C> a{" "}
            <C>e</C>, <C>ş</C> a <C>s</C>, <C>İ</C> a <C>I</C>, <C>ß</C> a <C>ss</C>, <C>æ</C> a{" "}
            <C>ae</C>, <C>ł</C> a <C>l</C>. Las mayúsculas siguen siendo mayúsculas.
          </Item>
          <Item>El texto se pasa a minúsculas, si esa opción está activada.</Item>
          <Item>
            Se borra todo carácter que no sea una letra ASCII, un dígito, un guion bajo, un guion
            o un espacio. Los apóstrofos desaparecen sin dejar hueco, así que{" "}
            <C>Don&apos;t</C> se convierte en <C>dont</C>.
          </Item>
          <Item>
            Cada tramo de espacios, guiones y guiones bajos se convierte en un solo separador, y
            se eliminan los separadores del principio y del final.
          </Item>
        </List>
        <Table
          caption="Slugs de ejemplo con las opciones por defecto"
          head={["Entrada", "Slug"]}
          rows={[
            [<C key="i">Crème Brûlée &amp; Café</C>, <C key="o">creme-brulee-cafe</C>],
            [<C key="i">Top 10 Tips (2024 Edition)</C>, <C key="o">top-10-tips-2024-edition</C>],
            [<C key="i">Don&apos;t Stop Me Now</C>, <C key="o">dont-stop-me-now</C>],
            [<C key="i">C++ vs C#</C>, <C key="o">c-vs-c</C>],
            [<C key="i">--Already--slugged__text</C>, <C key="o">already-slugged-text</C>],
            [<C key="i">İstanbul&apos;da Şehir Gezisi</C>, <C key="o">istanbulda-sehir-gezisi</C>],
            [<C key="i">Ærø Øl</C>, <C key="o">aero-ol</C>],
          ]}
        />
      </Section>

      <Section title="Tildes, otros sistemas de escritura y símbolos">
        <P>
          La transliteración aplica primero la descomposición canónica de Unicode (
          <Ext href="https://unicode.org/reports/tr15/">NFD</Ext>), que separa una letra como{" "}
          <C>é</C>, <C>ő</C> o <C>İ</C> en su letra base y sus marcas diacríticas, y después
          descarta las marcas. Eso cubre todas las letras latinas con tilde que Unicode puede
          descomponer, en cualquier idioma: <C>Szőlő és bor</C> se convierte en{" "}
          <C>szolo-es-bor</C>. Las letras que no tienen descomposición salen de una pequeña
          tabla: <C>æ</C>, <C>œ</C>, <C>ß</C>, <C>ð</C>, <C>đ</C>, <C>þ</C>, <C>ø</C>, <C>ł</C>,{" "}
          <C>ı</C> y algunas más raras, así que <C>Đorđe Łódź</C> se convierte en{" "}
          <C>dorde-lodz</C>. Cada letra se convierte en una sola forma simple, así que las
          diéresis del alemán pierden los puntos en lugar de ganar una <C>e</C>:{" "}
          <C>Ärger über Straße</C> se convierte en <C>arger-uber-strasse</C>, no en{" "}
          <C>aerger-ueber-strasse</C>.
        </P>
        <P>Algunos resultados que se pasan por alto fácilmente:</P>
        <List>
          <Item>
            <strong>Las mayúsculas sobreviven a la transliteración.</strong> Con{" "}
            <strong>Convertir a minúsculas</strong> desactivada,{" "}
            <C>İstanbul&apos;da Şehir Gezisi</C> se convierte en{" "}
            <C>Istanbulda-Sehir-Gezisi</C> y <C>Ærø Øl Straße</C> en <C>Aero-Ol-Strasse</C>.
          </Item>
          <Item>
            <strong>Los sistemas de escritura no latinos desaparecen por completo.</strong> El
            cirílico, el griego, el árabe, el chino y otros sistemas no se transliteran, así que{" "}
            <C>Привет мир</C> no deja nada y no se muestra ningún slug. Escribe un título en
            alfabeto latino para esas páginas, o conserva la escritura original y deja que el
            navegador la codifique con porcentajes.
          </Item>
          <Item>
            <strong>Los símbolos no aportan significado.</strong> <C>C++</C> y <C>C#</C> se
            convierten los dos en <C>c</C>, y <C>&amp;</C> se elimina en lugar de escribirse con
            letras. Escribe <C>and</C>, <C>plus</C> o <C>sharp</C> en el título si la diferencia
            importa.
          </Item>
          <Item>
            <strong>Desactivar la transliteración borra las letras con tilde.</strong>{" "}
            <C>Crème Brûlée &amp; Café</C> da entonces <C>crme-brle-caf</C>, así que mantén la
            opción activada salvo que tu entrada sea ASCII simple.
          </Item>
        </List>
      </Section>

      <Section title="¿Guiones o guiones bajos?">
        <P>
          Usa guiones para las URLs. Las{" "}
          <Ext href="https://developers.google.com/search/docs/crawling-indexing/url-structure">
            directrices de estructura de URL
          </Ext>{" "}
          de Google recomiendan guiones en lugar de guiones bajos para separar palabras, y la
          mayoría de los blogs, CMS y frameworks generan slugs con guiones. Los guiones bajos
          vienen bien para identificadores que no son URLs, como nombres de archivo, claves de
          base de datos o nombres al estilo de las variables de entorno.
        </P>
        <P>
          Los dos separadores están entre los caracteres no reservados de{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.3">RFC 3986</Ext>, junto
          con las letras ASCII, los dígitos, el punto y la tilde (~). Como un slug de esta
          herramienta solo contiene esos caracteres, nunca necesita codificación por porcentajes
          y se lee igual en la barra de direcciones, en los logs y en los enlaces.
        </P>
        <P>
          La herramienta no acorta los slugs ni elimina palabras como <C>a</C> o <C>the</C>, así
          que un título largo da un slug largo. Acorta el título, o edita el slug a mano, si
          quieres una URL compacta.
        </P>
      </Section>

      <Section title="Privado por defecto">
        <P>
          El slug se calcula en tu navegador mientras escribes. No se envía nada a ningún
          servidor ni se guarda.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            <ToolLink id="case-converter" locale="es">
              Convierte entre camelCase, snake_case y kebab-case
            </ToolLink>{" "}
            para identificadores de código.
          </Item>
          <Item>
            <ToolLink id="url-encoder" locale="es">
              Codifica texto para URL
            </ToolLink>{" "}
            cuando necesites conservar caracteres que un slug eliminaría.
          </Item>
          <Item>
            <ToolLink id="punycode" locale="es">
              Convierte un nombre de dominio internacionalizado
            </ToolLink>{" "}
            a su forma <C>xn--</C>.
          </Item>
          <Item>
            <ToolLink id="whitespace-remover" locale="es">
              Limpia los espacios en blanco
            </ToolLink>{" "}
            del texto de origen.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Qué es un slug de URL?",
      answer:
        "Un slug es la parte legible de una URL que da nombre a una página, como hello-world en example.com/blog/hello-world. Normalmente solo contiene letras minúsculas, dígitos y guiones.",
    },
    {
      question: "¿Los slugs deben usar guiones o guiones bajos?",
      answer:
        "Guiones. Google recomienda guiones en lugar de guiones bajos para separar palabras en las URLs. Esta herramienta usa guion por defecto y ofrece la opción de guion bajo para identificadores que no son URLs.",
    },
    {
      question: "¿Cómo se tratan los caracteres con tilde?",
      answer:
        "Con Transliterar caracteres especiales activada, las tildes se eliminan mediante la descomposición de Unicode, así que é se convierte en e, ő en o e İ en I, y las letras sin descomposición salen de una pequeña tabla; por ejemplo, ß se convierte en ss y ł en l. Los sistemas de escritura no latinos se eliminan.",
    },
    {
      question: "¿Por qué mi slug está vacío?",
      answer:
        "Se elimina todo lo que no sea una letra ASCII, un dígito, un espacio, un guion o un guion bajo. Un título escrito solo en cirílico, en chino o en otro sistema de escritura no latino, o solo con símbolos, no deja nada.",
    },
  ],
};
