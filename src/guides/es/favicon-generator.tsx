import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Canvas sizes, font scaling, file names, the link tag and the two-character
// limit are asserted in src/tools/__tests__/favicon-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generador de favicon: favicons de texto y emoji en PNG",
  features: [
    "Favicons a partir de una o dos letras o de un emoji",
    "Preajustes de letras, emojis y colores",
    "Colores de fondo y de texto, familia tipográfica, tamaño de fuente y radio de las esquinas personalizables",
    "Vista previa a 64, 32 y 16 píxeles y en una pestaña del navegador",
    "Descargas PNG de 16, 32, 48, 64, 128, 180, 192 y 512 píxeles",
    "URL de datos Base64 del icono de 128px y una etiqueta link lista para pegar",
    "Funciona en tu navegador",
  ],
  body: (
    <>
      <Section title="Crea un favicon a partir de texto o de un emoji">
        <P>
          Escribe uno o dos caracteres en <strong>Texto o emoji</strong>, o elige uno de los{" "}
          <strong>Preajustes de letras</strong> (B, A, X, N, S, D) o de los{" "}
          <strong>Preajustes de emojis</strong>. Una muestra de <strong>Preajustes de colores</strong>{" "}
          fija a la vez el color de fondo y el del texto; <strong>Color de fondo</strong> y{" "}
          <strong>Color del texto</strong> los fijan de uno en uno con un selector o un código HEX.
          Después elige una <strong>Familia tipográfica</strong>, un{" "}
          <strong>Tamaño de fuente</strong> y un <strong>Radio de borde</strong> para las esquinas.
        </P>
        <P>
          La <strong>Vista previa</strong> muestra el icono a 64, 32 y 16 píxeles junto a una
          pestaña de navegador simulada, que es donde descubres si dos letras siguen siendo legibles
          a 16px. En <strong>Descargar</strong>, cada botón de tamaño guarda un PNG con el nombre de
          su tamaño, como <C>favicon-32x32.png</C>.
        </P>
      </Section>

      <Section title="Cómo se dibuja el icono">
        <P>
          La herramienta dibuja el icono con la API{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/canvas.html">canvas</Ext> del
          navegador: un cuadrado redondeado en el color de fondo y, encima, el texto centrado. La
          vista previa y la <strong>URL de datos Base64</strong> salen de un canvas de 128 x 128
          píxeles. Cada botón de descarga vuelve a dibujar el icono a su propio tamaño en lugar de
          redimensionar la vista previa, así que un icono de 512px se mantiene nítido.
        </P>
        <Table
          caption="Ajustes del favicon y cómo escalan"
          head={["Ajuste", "Rango", "Efecto"]}
          rows={[
            [
              "Tamaño de fuente",
              "24 a 96px",
              "Se mide sobre el canvas de 128px y escala con el icono: 64px pasan a ser 16px en la descarga de 32x32",
            ],
            [
              "Radio de borde",
              "0 a 100%",
              "Una proporción de la mitad del ancho del icono: 20 % da esquinas de 12,8px a 128px y de 3,2px a 32px",
            ],
          ]}
        />
        <P>
          Al 100 % las esquinas se juntan en el centro de cada lado y el icono se parece mucho a un
          círculo, pero no lo es del todo, porque las esquinas se dibujan como curvas y no como
          arcos de circunferencia. Las esquinas redondeadas quedan transparentes en el PNG.
        </P>
      </Section>

      <Section title="Qué tamaños descargar">
        <Table
          caption="Tamaños habituales de favicon y su uso"
          head={["Tamaño", "Uso típico"]}
          rows={[
            ["16x16, 32x32, 48x48", "Pestañas del navegador, marcadores y barra de direcciones, con densidad de píxeles normal y alta"],
            ["180x180", "Apple touch icon para la pantalla de inicio de iOS"],
            ["192x192, 512x512", "Iconos listados en un manifiesto de aplicación web, para Android y aplicaciones web instaladas"],
            ["64x64, 128x128", "Uso más grande dentro de la página, o como origen para otras herramientas"],
          ]}
        />
        <P>
          Los navegadores eligen un icono entre los elementos <C>link</C> del head de tu página.
          El{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/links.html#rel-icon">
            rel=&quot;icon&quot; del estándar HTML
          </Ext>{" "}
          te permite listar varios tamaños, y el{" "}
          <Ext href="https://www.w3.org/TR/appmanifest/#icons-member">manifiesto de aplicación web</Ext>{" "}
          tiene su propia lista de iconos. Con los archivos descargados en la raíz de tu sitio, un
          head típico tiene este aspecto:
        </P>
        <Pre label="HTML">{`
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/favicon-180x180.png">
`}</Pre>
        <P>
          iOS redondea por su cuenta los iconos de la pantalla de inicio, así que pon el Radio de
          borde a 0 antes de descargar el archivo de 180x180. La herramienta solo genera PNG; no
          crea un archivo <C>.ico</C>, un icono SVG ni un archivo de manifiesto.
        </P>
      </Section>

      <Section title="Los campos de etiqueta link y URL de datos">
        <P>
          El campo <strong>Etiqueta link HTML</strong> contiene una etiqueta completa con toda la
          URL de datos, con la forma{" "}
          <C>{`<link rel="icon" href="data:image/png;base64,…" type="image/png">`}</C>. Cópiala en
          el head de tu página y el icono funciona sin ningún archivo. El campo{" "}
          <strong>URL de datos Base64</strong> contiene la misma URL de datos sola.
        </P>
        <P>
          Una URL de datos incrusta el PNG de 128px en tu HTML, así que el icono no necesita
          ninguna petición adicional. La contrapartida es un archivo HTML más largo que los
          navegadores no pueden cachear por separado, lo cual está bien para prototipos y
          herramientas internas, pero suele ser peor que un archivo para un sitio público. Para
          convertir una imagen existente en una URL de datos, usa el convertidor de{" "}
          <ToolLink id="image-base64" locale="es">
            imagen a Base64
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Errores habituales">
        <List>
          <Item>
            <strong>Los emojis se ven distintos en otros sistemas.</strong> El emoji se dibuja con
            la fuente de emojis de tu sistema operativo, así que el PNG descargado muestra el
            diseño de Apple, Windows o Google del emoji que ves. Todos los que visiten tu sitio verán
            después esa misma imagen.
          </Item>
          <Item>
            <strong>Las fuentes tienen que estar instaladas.</strong> El canvas solo puede usar las
            fuentes de tu dispositivo. Si falta alguna de las fuentes de la lista, el navegador
            recurre a otra sin avisar, así que revisa la vista previa antes de descargar.
          </Item>
          <Item>
            <strong>Dos caracteres como máximo.</strong> El campo conserva dos caracteres tal como
            los ves. Un emoji formado por varios puntos de código, como una bandera, una variante
            de tono de piel o un emoji de familia, cuenta como uno, así que puedes combinar dos de
            ellos o una letra y un emoji. Si escribes o pegas más, solo se conservan los dos
            primeros.
          </Item>
          <Item>
            <strong>Poco contraste a 16px.</strong> Las fuentes finas y los colores parecidos se
            difuminan en una pestaña. Las letras en negrita y los colores con mucho contraste
            aguantan mejor a tamaños pequeños.
          </Item>
        </List>
      </Section>

      <Section title="Herramientas relacionadas">
        <P>
          Elige los colores de tu marca con el{" "}
          <ToolLink id="color-palette-generator" locale="es">
            generador de paletas de colores
          </ToolLink>{" "}
          o convierte un código de color con el{" "}
          <ToolLink id="color-converter" locale="es">
            convertidor de color
          </ToolLink>
          . Si tu logo es un SVG, inspecciónalo primero con el{" "}
          <ToolLink id="svg-viewer" locale="es">
            visor de SVG
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Privado por defecto">
        <P>
          El icono se dibuja en un canvas en tu navegador y las descargas se crean localmente a
          partir de ese canvas. La herramienta no hace ninguna petición de red ni sube nada.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo creo un favicon a partir de una letra o un emoji?",
      answer:
        "Escribe hasta dos caracteres en Texto o emoji, o elige un preajuste de letra o de emoji, y después elige los colores, la fuente, el tamaño de fuente y el radio de borde. Las banderas, las variantes de tono de piel y otros emojis compuestos cuentan como un solo carácter. Descarga los tamaños que necesites como archivos PNG.",
    },
    {
      question: "¿Qué tamaños de favicon necesito?",
      answer:
        "Normalmente 16x16 y 32x32 para las pestañas del navegador, 180x180 para el Apple touch icon, y 192x192 y 512x512 para un manifiesto de aplicación web. La herramienta descarga todos ellos como archivos PNG.",
    },
    {
      question: "¿Puedo copiar directamente la etiqueta link HTML?",
      answer:
        "Sí. El campo Etiqueta link HTML contiene la URL de datos completa del icono de 128px, así que puedes pegar la etiqueta tal cual en el head de tu página. Para un sitio público, enlazar los archivos PNG descargados suele ser mejor, porque los navegadores pueden cachearlos.",
    },
    {
      question: "¿El generador de favicon crea un archivo .ico?",
      answer:
        "No. Solo crea archivos PNG. Todos los navegadores actuales aceptan favicons PNG mediante una etiqueta link rel=\"icon\".",
    },
    {
      question: "¿Mi favicon se sube a algún sitio?",
      answer:
        "No. El icono se dibuja en un canvas en tu navegador y los archivos PNG se crean en tu dispositivo.",
    },
  ],
};
