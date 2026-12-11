import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/url-encoder-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Codificador y decodificador de URL (codificación porcentual)",
  features: [
    "Codifica texto con codificación porcentual para usarlo en un componente de URL",
    "Decodifica texto con codificación porcentual de vuelta a caracteres legibles",
    "Codificación UTF-8 para letras con tilde, caracteres CJK y emojis",
    "Dos cuadros editables para codificar y decodificar en cualquier dirección",
    "Se ejecuta en tu navegador",
  ],
  body: (
    <>
      <Section title="Codifica o decodifica un componente de URL">
        <P>
          Escribe en <strong>Texto decodificado</strong> y pulsa <strong>Codificar</strong> para
          rellenar <strong>Texto codificado en URL</strong>. Pega un valor codificado en el cuadro
          de abajo y pulsa <strong>Decodificar</strong> para obtener el texto legible en el de
          arriba. Los dos cuadros siguen siendo editables; <strong>Restablecer</strong> los
          vacía.
        </P>
        <Table
          caption="Ejemplos de codificación de URL"
          head={["Decodificado", "Codificado"]}
          rows={[
            [<C key="d">Hello World! How are you?</C>, <C key="e">Hello%20World!%20How%20are%20you%3F</C>],
            [<C key="d">a+b=c&amp;d/e?f#g</C>, <C key="e">a%2Bb%3Dc%26d%2Fe%3Ff%23g</C>],
            [<C key="d">café 😀</C>, <C key="e">caf%C3%A9%20%F0%9F%98%80</C>],
          ]}
        />
        <P>
          La herramienta usa{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/encodeURIComponent">
            encodeURIComponent()
          </Ext>{" "}
          y{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/decodeURIComponent">
            decodeURIComponent()
          </Ext>{" "}
          de JavaScript. Está pensada para una sola parte de una URL cada vez: el valor de un
          parámetro de consulta, un segmento de ruta o un fragmento.
        </P>
      </Section>

      <Section title="Cómo funciona la codificación porcentual">
        <P>
          Una URL solo puede contener un conjunto limitado de caracteres ASCII, y algunos de
          ellos, como <C>?</C>, <C>&amp;</C>, <C>=</C>, <C>/</C> y <C>#</C>, le dan estructura. La
          codificación porcentual, definida en{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.1">RFC 3986</Ext>, escribe
          cualquier otro byte como <C>%</C> seguido de dos dígitos hex. Primero el texto se
          convierte en bytes UTF-8, así que <C>é</C> (2 bytes) se convierte en <C>%C3%A9</C> y el
          emoji <C>😀</C> (4 bytes) en <C>%F0%9F%98%80</C>.
        </P>
        <P>
          Se dejan como están: <C>A-Z</C>, <C>a-z</C>, <C>0-9</C> y{" "}
          <C>{"- _ . ! ~ * ' ( )"}</C>. Todos los demás caracteres se codifican, incluidos todos
          los estructurales, que es justo lo que se busca: un valor como <C>a+b=c&amp;d</C> se
          conserva como un único parámetro en lugar de dividirse en varios.
        </P>
        <P>
          RFC 3986 solo considera siempre seguros <C>- _ . ~</C>. Los cinco caracteres extra{" "}
          <C>{"! * ' ( )"}</C> están permitidos en la mayoría de sitios, pero tienen un
          significado reservado en algunos esquemas. Si una API firma las peticiones con una
          codificación RFC 3986 estricta, como hacen OAuth 1.0 y AWS Signature Version 4, codifica
          también esos cinco.
        </P>
      </Section>

      <Section title="Espacios: ¿%20 o +?">
        <P>
          Esta herramienta escribe un espacio como <C>%20</C> y decodifica <C>+</C> como un signo
          más literal: <C>a+b%20c</C> se decodifica como <C>a+b c</C>. Es lo correcto para rutas
          y para la mayoría de las APIs.
        </P>
        <P>
          Los formularios HTML y <C>URLSearchParams</C> usan otro formato,{" "}
          <Ext href="https://url.spec.whatwg.org/#application/x-www-form-urlencoded">
            application/x-www-form-urlencoded
          </Ext>
          , en el que un espacio se escribe como <C>+</C>. Para decodificar una query string
          copiada del envío de un formulario, sustituye antes cada <C>+</C> por un espacio, o
          decodifícala en código:
        </P>
        <Pre label="JavaScript">{`
new URLSearchParams("q=hello+world&lang=en").get("q"); // "hello world"
encodeURIComponent("hello world");                     // "hello%20world"
`}</Pre>
      </Section>

      <Section title="Errores comunes">
        <List>
          <Item>
            <strong>Codificar una URL entera.</strong> Como la herramienta también codifica{" "}
            <C>:</C>, <C>/</C> y <C>?</C>, <C>https://example.com/a b?q=1</C> se convierte en{" "}
            <C>https%3A%2F%2Fexample.com%2Fa%20b%3Fq%3D1</C>, que ya no es un enlace que funcione.
            Codifica solo los valores que insertas y luego monta la URL.
          </Item>
          <Item>
            <strong>Entrada mal formada al decodificar.</strong> Un <C>%</C> suelto como en{" "}
            <C>100%</C>, una secuencia cortada como <C>%E0%A4%A</C> o un byte que no es UTF-8
            válido, como la antigua forma Latin-1 <C>caf%E9</C>, no se pueden decodificar. En ese
            caso el cuadro Texto decodificado se vacía en lugar de mostrar un error.
          </Item>
          <Item>
            <strong>Doble codificación.</strong> Codificar un valor ya codificado convierte{" "}
            <C>%20</C> en <C>%2520</C>. Si ves <C>%25</C> en una URL, decodifícala una vez y
            comprueba si estaba codificada dos veces.
          </Item>
        </List>
      </Section>

      <Section title="Privado por defecto">
        <P>
          La codificación y la decodificación se ejecutan en tu navegador con las funciones
          integradas de JavaScript. La herramienta no envía nada por la red ni guarda nada, lo
          que importa cuando la URL contiene tokens, parámetros firmados o direcciones de correo.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            <ToolLink id="html-encoder" locale="es">Codificador de entidades HTML</ToolLink> para
            texto que va dentro de HTML en lugar de en una URL.
          </Item>
          <Item>
            <ToolLink id="base64-text" locale="es">Codificador Base64</ToolLink> para texto seguro
            para datos binarios.
          </Item>
          <Item>
            <ToolLink id="punycode" locale="es">Convertidor Punycode</ToolLink> para nombres de
            dominio internacionales, que usan su propia codificación en lugar de la codificación
            porcentual.
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="es">Generador de slugs</ToolLink> para rutas de
            URL legibles que no necesitan ninguna codificación.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo codifico una cadena para una URL?",
      answer:
        "Escríbela en Texto decodificado y pulsa Codificar. Todos los caracteres salvo letras, dígitos y - _ . ! ~ * ' ( ) se sustituyen por % y el valor hex de sus bytes UTF-8, así que un espacio se convierte en %20.",
    },
    {
      question: "¿Por qué un + sigue siendo un + al decodificar?",
      answer:
        "En la codificación porcentual, un + es un signo más literal. Solo la codificación de formularios HTML usa + para un espacio. Sustituye + por un espacio antes de decodificar datos de formulario, o usa URLSearchParams en código.",
    },
    {
      question: "¿Debo codificar una URL entera con esta herramienta?",
      answer:
        "No. También codifica : / ? & = y #, lo que rompe la estructura de la URL. Codifica cada valor de parámetro o segmento de ruta por separado y luego construye la URL.",
    },
    {
      question: "¿Por qué el resultado decodificado está vacío?",
      answer:
        "La entrada no es una codificación porcentual válida: un % que no va seguido de dos dígitos hex, una secuencia cortada o bytes que no son UTF-8 válido. Corrige la entrada y vuelve a pulsar Decodificar.",
    },
  ],
};
