import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Versions, capacities, the error correction level, the PNG sizes, the quiet
// zone and the messages below are asserted in
// src/tools/__tests__/qr-code-generator-guide.test.tsx by running the tool and
// the same qrcode library it uses.

export const guide: ToolGuide = {
  heading: "Generador de códigos QR: de texto y URLs a PNG",
  features: [
    "Códigos QR a partir de cualquier texto, URL o payload estructurado",
    "Tamaño de imagen de 128 a 1024 píxeles, 256 por defecto",
    "Descarga como archivo PNG del tamaño exacto elegido",
    "Zona de silencio estándar de 4 módulos (ISO/IEC 18004)",
    "La versión QR más pequeña se elige automáticamente, nivel de corrección de errores M",
    "Funciona en tu navegador",
  ],
  body: (
    <>
      <Section title="Crea un código QR">
        <P>
          Escribe o pega en <strong>Texto o URL</strong>, ajusta{" "}
          <strong>Tamaño del código QR (128-1024)</strong> en píxeles y pulsa{" "}
          <strong>Generar código QR</strong>. El código aparece debajo como una imagen negra
          sobre blanco, y <strong>Descargar código QR</strong> lo guarda como{" "}
          <C>qrcode.png</C>.
        </P>
        <P>
          El tamaño empieza en 256 y admite números enteros de 128 a 1024. Cualquier otro valor,
          incluidos 0 o un campo vacío, muestra{" "}
          <strong>El tamaño debe ser un número entero de píxeles de 128 a 1024.</strong> bajo el
          campo y no genera nada. Una entrada vacía, o con solo espacios, muestra{" "}
          <strong>Introduce texto o una URL</strong>. Una entrada demasiado grande para cualquier
          código QR muestra <strong>Error al generar el código QR</strong>. Aparte de esa
          comprobación, el texto se codifica exactamente como se escribió, así que un espacio o
          un salto de línea al final pasa a formar parte de los datos.
        </P>
      </Section>

      <Section title="Qué va dentro del código">
        <P>
          La herramienta usa la biblioteca{" "}
          <Ext href="https://github.com/soldair/node-qrcode">node-qrcode</Ext>, que sigue el
          estándar QR Code, ISO/IEC 18004. Elige la más pequeña de las 40 versiones QR en la que
          caben tus datos, desde 21 × 21 módulos (versión 1) hasta 177 × 177 (versión 40), y
          divide el texto en segmentos numéricos, alfanuméricos y de bytes para que el código
          quede pequeño. La corrección de errores está fijada en el nivel M, que puede recuperar
          aproximadamente el 15 % de los módulos dañados o tapados.
        </P>
        <Table
          caption="Entradas de ejemplo y la versión QR que necesitan"
          head={["Entrada", "Versión", "Módulos"]}
          rows={[
            [<C key="i">HELLO WORLD</C>, "1", "21 × 21"],
            [<C key="i">https://example.com</C>, "2", "25 × 25"],
            [<C key="i">WIFI:T:WPA;S:NetworkName;P:password;;</C>, "3", "29 × 29"],
          ]}
        />
        <P>
          Menos caracteres significa módulos más grandes y en menor número, que se escanean
          mejor a distancia o cuando se imprimen en pequeño, así que acorta las URLs largas
          siempre que puedas.
        </P>
      </Section>

      <Section title="Cuánto cabe en un código QR">
        <Table
          caption="Datos máximos con el nivel de corrección de errores M (versión 40)"
          head={["Contenido", "Máximo"]}
          rows={[
            ["Solo dígitos", "5,596 dígitos"],
            ["Mayúsculas A-Z, dígitos, espacio y $%*+-./:", "3,391 caracteres"],
            ["Cualquier otro texto (bytes UTF-8)", "2,331 bytes"],
          ]}
        />
        <P>
          Todo lo que queda fuera del conjunto alfanumérico, incluidas las minúsculas, usa el
          modo byte, y los caracteres no ASCII ocupan más de un byte cada uno en UTF-8:{" "}
          <C>é</C> son 2 bytes, así que solo caben 1,165. Los códigos cerca de estos límites son
          densos y difíciles de escanear con un móvil; limita el payload a unos cientos de
          caracteres para todo lo que vaya a escanear la gente.
        </P>
      </Section>

      <Section title="Formatos de payload para Wi-Fi, contactos y más">
        <P>
          Un código QR solo guarda texto. Los teléfonos actúan sobre ese texto cuando sigue un
          formato conocido, y la herramienta codifica lo que escribas, así que el formato lo
          escribes tú. La página{" "}
          <Ext href="https://github.com/zxing/zxing/wiki/Barcode-Contents">
            ZXing barcode contents
          </Ext>{" "}
          documenta los formatos que entienden la mayoría de las apps de escaneo:
        </P>
        <Pre label="Payloads habituales">{`
https://example.com/page
WIFI:T:WPA;S:NetworkName;P:password;;
MECARD:N:Doe,John;TEL:+1234567890;EMAIL:john@example.com;;
mailto:john@example.com
tel:+1234567890
geo:52.3676,4.9041
`}</Pre>
        <P>
          En los payloads <C>WIFI:</C>, los caracteres <C>\</C>, <C>;</C>,{" "}
          <C>,</C>, <C>:</C> y <C>&quot;</C> dentro de un valor deben escaparse con una barra
          invertida; si no, un nombre de red o una contraseña que los contenga se corta. Los
          parámetros de query de una URL deben codificarse con porcentajes con el{" "}
          <ToolLink id="url-encoder" locale="es">
            codificador de URL
          </ToolLink>
          , y un dominio internacionalizado puede escribirse en su forma ASCII con el{" "}
          <ToolLink id="punycode" locale="es">
            convertidor de Punycode
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Tamaño, márgenes e impresión">
        <List>
          <Item>
            <strong>Tamaño en píxeles.</strong> El PNG descargado tiene exactamente el tamaño
            que eliges. Cada módulo recibe el mismo número entero de píxeles, así que ningún
            módulo sale borroso ni más ancho que sus vecinos, y los píxeles que sobran ensanchan
            el borde blanco. Por ejemplo, <C>https://example.com</C> a 256 píxeles tiene módulos
            de 7 píxeles con un borde de 40 píxeles arriba y a la izquierda y de 41 píxeles abajo
            y a la derecha. 5,596 dígitos a 1024 píxeles reciben módulos de 5 píxeles.
          </Item>
          <Item>
            <strong>Datos demasiado densos para el tamaño.</strong> Un código necesita al menos un
            píxel por módulo más el borde. Si no cabe, la herramienta muestra un mensaje como{" "}
            <strong>
              Este texto necesita un tamaño de al menos 185 píxeles para que cada módulo ocupe un
              píxel completo. Aumenta el tamaño o acorta el texto.
            </strong>{" "}
            (5,596 dígitos a 128 píxeles) en lugar de crear un archivo más grande.
          </Item>
          <Item>
            <strong>Zona de silencio.</strong> La herramienta añade un borde blanco de al menos 4
            módulos en cada lado, como exige ISO/IEC 18004. Mantén ese borde blanco cuando
            coloques el código sobre un fondo oscuro o recargado.
          </Item>
          <Item>
            <strong>Contraste.</strong> Mantén el código oscuro sobre claro. Los colores
            invertidos o de poco contraste fallan en algunos escáneres.
          </Item>
          <Item>
            <strong>Contenido estático.</strong> Los datos están en la propia imagen. No hay
            redirección, contador de escaneos ni caducidad, y no puedes cambiar un código ya
            impreso, así que pruébalo con un móvil antes de imprimirlo.
          </Item>
        </List>
      </Section>

      <Section title="Privado por defecto">
        <P>
          El código QR se dibuja en tu navegador y el PNG se crea allí como una data URL. Tu
          texto no se envía a ningún servidor ni se guarda, así que puedes codificar una
          contraseña de Wi-Fi sin que pase por un servicio de terceros. Para incrustar la imagen
          en HTML o CSS, el{" "}
          <ToolLink id="image-base64" locale="es">
            convertidor de imagen a Base64
          </ToolLink>{" "}
          convierte el PNG descargado en una data URI.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo hago un código QR para una URL?",
      answer:
        "Pega la URL completa, incluido https://, en Texto o URL, elige un tamaño y pulsa Generar código QR. Después pulsa Descargar código QR para guardarlo como PNG.",
    },
    {
      question: "¿Cómo creo un código QR para Wi-Fi?",
      answer:
        "Escribe un payload como WIFI:T:WPA;S:YourNetwork;P:YourPassword;; y genera el código. Escapa con una barra invertida cualquier barra invertida, punto y coma, coma, dos puntos o comilla doble que haya en el nombre o en la contraseña.",
    },
    {
      question: "¿Los códigos QR caducan?",
      answer:
        "No. El contenido se guarda en la propia imagen, sin ningún servicio de redirección ni de seguimiento, así que el código funciona mientras el contenido sea válido. Tampoco se puede editar después de imprimirlo.",
    },
    {
      question: "¿Cuánto texto cabe en un código QR?",
      answer:
        "Con el nivel de corrección de errores que usa esta herramienta (M), hasta 5,596 dígitos, 3,391 caracteres alfanuméricos en mayúsculas o 2,331 bytes de otro texto. Una entrada más larga muestra Error al generar el código QR.",
    },
    {
      question: "¿Se envían mis datos a algún sitio?",
      answer:
        "No. El código QR se genera en tu navegador y el texto no se sube ni se guarda.",
    },
  ],
};
