import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/base64-text-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Codificar y decodificar texto en Base64",
  features: [
    "Codifica texto a Base64 estándar como UTF-8",
    "Decodifica Base64 de vuelta a texto UTF-8, incluidas tildes, CJK y emojis",
    "Acepta Base64 sin relleno y con espacios o saltos de línea",
    "Mensajes de error claros para Base64 no válido y datos binarios",
    "Copia el resultado con un clic",
    "Se ejecuta en tu navegador",
  ],
  body: (
    <>
      <Section title="Codifica o decodifica Base64">
        <P>
          Elige <strong>Codificar</strong> o <strong>Decodificar</strong> arriba, pega tu entrada
          y pulsa el botón que hay debajo del campo, que lleva el mismo nombre. El resultado
          aparece en el cuadro inferior con un botón para copiar. Al cambiar de modo se borra el
          resultado; <strong>Restablecer</strong> vacía los dos cuadros.
        </P>
        <Table
          caption="Ejemplos de Base64"
          head={["Modo", "Entrada", "Resultado"]}
          rows={[
            ["Codificar", <C key="i">Hello, World!</C>, <C key="o">SGVsbG8sIFdvcmxkIQ==</C>],
            ["Decodificar", <C key="i">SGVsbG8sIFdvcmxkIQ==</C>, <C key="o">Hello, World!</C>],
            ["Decodificar, sin relleno", <C key="i">SGVsbG8sIFdvcmxkIQ</C>, <C key="o">Hello, World!</C>],
            ["Decodificar, con un espacio", <C key="i">SGVs bG8=</C>, <C key="o">Hello</C>],
          ]}
        />
        <P>
          La decodificación es tolerante: los espacios y saltos de línea se ignoran, y se acepta
          que falte el relleno <C>=</C>, así que el Base64 partido en líneas de un correo o de un
          archivo PEM se decodifica tal cual.
        </P>
      </Section>

      <Section title="Cómo funciona Base64">
        <P>
          Base64, definido en{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-4">RFC 4648</Ext>, escribe
          datos binarios con 64 caracteres seguros: <C>A-Z</C>, <C>a-z</C>, <C>0-9</C>, <C>+</C>{" "}
          y <C>/</C>. Toma la entrada de 3 en 3 bytes (24 bits) y los escribe como 4 caracteres
          de 6 bits cada uno. Cuando la longitud de la entrada no es múltiplo de 3, el último
          grupo se rellena con uno o dos signos <C>=</C>.
        </P>
        <P>
          Por eso la salida es aproximadamente un tercio más grande que la entrada.{" "}
          <C>Hello, World!</C> tiene 13 bytes y se convierte en 20 caracteres: cuatro grupos
          completos de 3 bytes y luego un byte sobrante escrito como 2 caracteres más{" "}
          <C>==</C>.
        </P>
        <P>
          Base64 es una codificación, no un cifrado. Cualquiera puede decodificarlo, así que no
          oculta contraseñas, claves de API ni datos personales. Existe para transportar bytes por
          canales pensados para texto: adjuntos de correo (MIME), data URLs, campos JSON,
          cabeceras HTTP de autenticación Basic y certificados PEM.
        </P>
      </Section>

      <Section title="Tildes, otras escrituras y emojis">
        <P>
          Base64 codifica bytes, así que primero hay que convertir el texto en bytes. La
          herramienta usa UTF-8, igual que TextEncoder de JavaScript, Python, Node.js y el comando{" "}
          <C>base64</C>, así que su salida coincide con la de ellos:
        </P>
        <Table
          caption="Ejemplos en UTF-8"
          head={["Texto", "Bytes UTF-8", "Base64"]}
          rows={[
            [<C key="i">é</C>, "2", <C key="o">w6k=</C>],
            [<C key="i">café</C>, "5", <C key="o">Y2Fmw6k=</C>],
            [<C key="i">€</C>, "3", <C key="o">4oKs</C>],
            [<C key="i">Привет</C>, "12", <C key="o">0J/RgNC40LLQtdGC</C>],
            [<C key="i">😀</C>, "4", <C key="o">8J+YgA==</C>],
          ]}
        />
        <P>
          La decodificación vuelve a leer los bytes como UTF-8, así que <C>Y2Fmw6k=</C> se
          decodifica como <C>café</C> y <C>8J+YgA==</C> como <C>😀</C>. La misma conversión en
          código:
        </P>
        <Pre label="Node.js">{`
Buffer.from("café", "utf8").toString("base64");   // "Y2Fmw6k="
Buffer.from("Y2Fmw6k=", "base64").toString("utf8"); // "café"
`}</Pre>
      </Section>

      <Section title="Errores">
        <List>
          <Item>
            <strong>Base64 seguro para URL.</strong> La variante base64url (
            <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-5">RFC 4648 sección 5</Ext>
            ), que se usa en los JWT y en muchas URLs, escribe <C>-</C> y <C>_</C> en lugar de{" "}
            <C>+</C> y <C>/</C>. Esta herramienta solo acepta el alfabeto estándar, así que{" "}
            <C>PDw_Pz8-Pg==</C> muestra «Base64 no válido» mientras que <C>PDw/Pz8+Pg==</C> se
            decodifica como <C>{"<<???>>"}</C>. Sustituye antes esos dos caracteres, o usa el{" "}
            <ToolLink id="jwt-decoder" locale="es">decodificador JWT</ToolLink> para los tokens.
          </Item>
          <Item>
            <strong>Caracteres o longitud no válidos.</strong> Los caracteres fuera del alfabeto,
            como <C>$</C>, o una longitud que deja un único carácter suelto, como <C>A</C>,
            muestran el mismo mensaje «Base64 no válido».
          </Item>
          <Item>
            <strong>Datos binarios.</strong> Si el Base64 contiene bytes que no son texto UTF-8,
            como la cabecera de un PNG (<C>iVBORw0KGgo=</C>) o texto en Latin-1 (<C>6Q==</C> es{" "}
            <C>é</C> en un solo byte), la herramienta indica que los bytes no son texto UTF-8
            válido en lugar de mostrar caracteres ilegibles. Usa el{" "}
            <ToolLink id="image-base64" locale="es">conversor de imagen a Base64</ToolLink> para las
            imágenes.
          </Item>
        </List>
      </Section>

      <Section title="Privado por defecto">
        <P>
          La codificación y la decodificación se ejecutan en tu navegador. La herramienta no envía
          nada por la red ni guarda nada. Base64 suele envolver credenciales, como las cabeceras
          de autenticación Basic, así que conviene saber que decodificarlas aquí no las expone,
          siempre que confíes en el dispositivo que estás usando.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            <ToolLink id="hex-text" locale="es">Texto a hex</ToolLink> y{" "}
            <ToolLink id="binary-text" locale="es">texto a binario</ToolLink> muestran los mismos
            bytes en otras notaciones.
          </Item>
          <Item>
            <ToolLink id="url-encoder" locale="es">Codificador de URL</ToolLink> para codificar con
            porcentajes los valores de una query.
          </Item>
          <Item>
            <ToolLink id="jwt-decoder" locale="es">Decodificador JWT</ToolLink> para tokens
            formados por segmentos base64url.
          </Item>
          <Item>
            <ToolLink id="hash-generator" locale="es">Generador de hashes</ToolLink> cuando
            necesitas una huella en lugar de una codificación reversible.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo decodifico una cadena Base64?",
      answer:
        "Elige Decodificar, pega el Base64 y pulsa Decodificar. Por ejemplo, SGVsbG8sIFdvcmxkIQ== se decodifica como Hello, World!. Se aceptan espacios, saltos de línea y la falta de relleno.",
    },
    {
      question: "¿Base64 es un cifrado?",
      answer:
        "No. Base64 es una codificación reversible sin clave. Cualquiera puede decodificarlo, así que no debe usarse para proteger secretos.",
    },
    {
      question: "¿Por qué Base64 termina en = o ==?",
      answer:
        "Base64 codifica 3 bytes como 4 caracteres. Cuando la longitud de la entrada no es múltiplo de 3, el último grupo se rellena con uno o dos signos =.",
    },
    {
      question: "¿Funciona con tildes y emojis?",
      answer:
        "Sí. El texto se codifica como UTF-8, así que é se convierte en w6k= y 😀 en 8J+YgA==, igual que en Node.js, Python y el comando base64. La decodificación vuelve a leer los bytes como UTF-8; si no son UTF-8 válido, la herramienta lo indica en lugar de mostrar caracteres ilegibles.",
    },
    {
      question: "¿Esta herramienta admite Base64 seguro para URL?",
      answer:
        "No. Acepta el alfabeto estándar con + y /. Sustituye - por + y _ por / antes de decodificar una entrada base64url.",
    },
  ],
};
