import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The data URLs, sizes and the size note below are asserted in
// src/tools/__tests__/image-base64-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Imagen a Base64: convierte una imagen en una URL de datos",
  features: [
    "Convierte archivos PNG, JPG, GIF, SVG, WebP y otras imágenes en una URL de datos Base64",
    "Vista previa de la imagen",
    "Tamaño original y codificado uno al lado del otro",
    "Copia la URL de datos con un clic",
    "Archivos de hasta 5MB",
    "El archivo se lee en tu navegador, nunca se sube",
  ],
  body: (
    <>
      <Section title="Convierte una imagen a Base64">
        <P>
          En <strong>Seleccionar imagen</strong>, elige un archivo de tu dispositivo. La
          herramienta lo lee al instante y muestra la <strong>Vista previa de la imagen</strong>,
          el <strong>Tamaño original</strong> del archivo, el <strong>Tamaño codificado</strong>{" "}
          del resultado y la <strong>URL de datos Base64</strong> completa con un botón de copiar.{" "}
          <strong>Restablecer</strong> lo borra todo para que puedas elegir otro archivo.
        </P>
        <P>
          El selector de archivos acepta cualquier tipo de imagen que reconozca tu navegador,
          incluidos PNG, JPEG, GIF, SVG y WebP, de hasta 5MB. Un archivo que no es una imagen
          muestra <strong>Selecciona un archivo de imagen válido</strong>, y uno más grande muestra{" "}
          <strong>El tamaño de la imagen debe ser inferior a 5MB</strong>.
        </P>
        <P>Un PNG de 1×1 píxeles y 70 bytes da esta URL de datos, de 118 caracteres:</P>
        <Pre label="URL de datos Base64">{`
data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==
`}</Pre>
      </Section>

      <Section title="Qué es una URL de datos">
        <P>
          Una URL de datos lleva un archivo dentro de la propia URL en lugar de apuntar a él. El
          formato está definido en <Ext href="https://www.rfc-editor.org/rfc/rfc2397">RFC 2397</Ext>:
        </P>
        <Pre label="Estructura de una URL de datos">{`
data:<media type>;base64,<data>
data:image/png;base64,iVBORw0KGgo...
`}</Pre>
        <P>
          El tipo de medio sale del archivo que leyó el navegador, como <C>image/png</C>,{" "}
          <C>image/jpeg</C> o <C>image/svg+xml</C>. Los datos son los bytes del archivo en Base64
          estándar según <Ext href="https://www.rfc-editor.org/rfc/rfc4648">RFC 4648</Ext>: cada 3
          bytes se convierten en 4 caracteres de <C>A-Z</C>, <C>a-z</C>, <C>0-9</C>, <C>+</C> y{" "}
          <C>/</C>, con relleno <C>=</C> al final. La salida viene de{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/FileReader/readAsDataURL">
            FileReader.readAsDataURL
          </Ext>{" "}
          del navegador, así que los bytes se codifican exactamente como son; la imagen no se
          redimensiona ni se vuelve a comprimir.
        </P>
      </Section>

      <Section title="Cuánto crece la imagen codificada">
        <P>
          Base64 hace que los datos ocupen aproximadamente un tercio más, porque 3 bytes se
          convierten en 4 caracteres. El <strong>Tamaño codificado</strong> cuenta los caracteres
          de toda la URL de datos, incluido el prefijo <C>data:image/png;base64,</C>. Los tamaños
          usan 1024 bytes por KB.
        </P>
        <Table
          caption="Tamaños original y codificado"
          head={["Archivo", "Tamaño original", "Tamaño codificado", "Crecimiento según la nota"]}
          rows={[
            ["PNG de 1×1", "70 bytes", "118 bytes", "69 %"],
            ["Icono SVG pequeño", "110 bytes", "174 bytes", "58 %"],
            ["PNG de 30,000 bytes", "29.3 KB", "39.08 KB", "33 %"],
          ]}
        />
        <P>
          Debajo de la URL de datos, una nota indica el crecimiento de tu archivo, por ejemplo{" "}
          <strong>
            Nota: la URL de datos es un 33 % más grande que el archivo original. Base64 añade
            alrededor de un 33 % a cualquier archivo, así que para imágenes grandes conviene
            enlazar el archivo directamente.
          </strong>{" "}
          En archivos muy pequeños la cifra es más alta, porque el prefijo{" "}
          <C>data:image/png;base64,</C> y el relleno suponen una parte importante del resultado.
        </P>
      </Section>

      <Section title="Cuándo incrustar una imagen">
        <P>Incrustar ahorra una petición HTTP y mantiene un archivo autocontenido. Pega la URL en cualquier sitio donde se espere una URL:</P>
        <Pre label="HTML">{`<img src="data:image/png;base64,iVBORw0KGgo..." alt="Logo" width="32" height="32">`}</Pre>
        <Pre label="CSS">{`.icon {
  background-image: url("data:image/png;base64,iVBORw0KGgo...");
}`}</Pre>
        <List>
          <Item>
            <strong>Buenos casos:</strong> iconos pequeños y placeholders, imágenes en emails HTML
            o informes de un solo archivo, fixtures de tests y metadatos de NFT on-chain, donde el
            campo <C>image</C> suele contener una URL <C>data:image/svg+xml;base64,</C>.
          </Item>
          <Item>
            <strong>Malos casos:</strong> fotos grandes e imágenes que se usan en muchas páginas.
            Una imagen incrustada no se puede cachear por separado, se vuelve a descargar con cada
            página u hoja de estilos que la contiene y hace más grande el HTML o el CSS que hay que
            analizar.
          </Item>
          <Item>
            <strong>SVG:</strong> la herramienta codifica el SVG en Base64 como cualquier otro
            archivo. El SVG es texto, así que para CSS también puedes codificarlo como URL, lo que a
            menudo ocupa menos.
          </Item>
        </List>
      </Section>

      <Section title="Privado por defecto">
        <P>
          El archivo se lee con la API FileReader del navegador y nunca sale de tu dispositivo: la
          herramienta no sube nada, no hace ninguna petición de red y no guarda nada. Por eso sirve
          para capturas de pantalla y diseños sin publicar, siempre que confíes en el dispositivo
          que estás usando.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            Codifica o decodifica texto Base64 con{" "}
            <ToolLink id="base64-text" locale="es">Base64 a texto</ToolLink>.
          </Item>
          <Item>
            Previsualiza e inspecciona marcado SVG con el{" "}
            <ToolLink id="svg-viewer" locale="es">visor de SVG</ToolLink>, o crea tamaños de icono
            con el <ToolLink id="favicon-generator" locale="es">generador de favicons</ToolLink>.
          </Item>
          <Item>
            Pon la URL de datos en el campo <C>image</C> de los metadatos de tu NFT, convierte los
            metadatos en un token URI con el{" "}
            <ToolLink id="token-uri-generator" locale="es">generador de token URI</ToolLink> y
            compruébalos con el{" "}
            <ToolLink id="nft-metadata-validator" locale="es">validador de metadatos de NFT</ToolLink>,
            que acepta URLs de imagen <C>data:</C>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo convierto una imagen a Base64?",
      answer:
        "Elige el archivo en Seleccionar imagen. La herramienta lo lee en tu navegador y muestra la URL de datos Base64, lista para copiar, junto con una vista previa y los tamaños original y codificado.",
    },
    {
      question: "¿Se sube mi imagen a un servidor?",
      answer:
        "No. La imagen se lee con la API FileReader del navegador y se codifica en tu dispositivo. La herramienta no hace ninguna petición de red y no guarda el archivo.",
    },
    {
      question: "¿Por qué la versión Base64 es más grande que la imagen?",
      answer:
        "Base64 convierte cada 3 bytes en 4 caracteres de texto, así que los datos crecen alrededor de un tercio, más el prefijo data:image/...;base64,. Un archivo de 30,000 bytes se convierte en una URL de datos de 40,022 caracteres.",
    },
    {
      question: "¿Cómo uso una imagen Base64 en HTML o CSS?",
      answer:
        "Usa la URL de datos completa en cualquier sitio donde vaya una URL: como src de una etiqueta img, o dentro de url(\"...\") en un background-image de CSS. Resérvala para imágenes pequeñas, porque las imágenes incrustadas no se pueden cachear por separado.",
    },
  ],
};
