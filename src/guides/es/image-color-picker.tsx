import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The pixel-to-color conversion and the dominant color ranking described below are
// asserted in src/tools/__tests__/image-color-picker-guide.test.tsx, with a stubbed
// canvas because jsdom cannot decode images.

export const guide: ToolGuide = {
  heading: "Selector de color de imagen: obtén HEX y RGB de una imagen",
  features: [
    "Haz clic en cualquier punto de una imagen para leer su color",
    "Color elegido en HEX, RGB y HSL",
    "Extrae hasta 5 colores dominantes, agrupando tonos parecidos e ignorando la transparencia",
    "Copia cada valor con un clic",
    "Imágenes de hasta 5MB, leídas en tu navegador y nunca subidas",
  ],
  body: (
    <>
      <Section title="Elige un color de una imagen">
        <List ordered>
          <Item>
            En <strong>Seleccionar imagen</strong>, elige una captura de pantalla, un logo, una
            foto o un mockup de tu dispositivo. Sirve cualquier tipo de imagen que tu navegador
            pueda mostrar, de hasta 5MB.
          </Item>
          <Item>
            La imagen aparece bajo{" "}
            <strong>Haz clic en la imagen para elegir un color</strong>, con un cursor en forma de
            cruz. Haz clic en el punto que quieras.
          </Item>
          <Item>
            <strong>Color elegido</strong> muestra una muestra del color y su valor en{" "}
            <strong>HEX</strong>, <strong>RGB</strong> y <strong>HSL</strong>, cada uno con un botón
            de copiar. Haz clic de nuevo en cualquier punto para sustituirlo.
          </Item>
        </List>
        <P>
          Un píxel con rojo 98, verde 126 y azul 234 se lee así:
        </P>
        <Pre label="Color elegido">{`
HEX  #627EEA
RGB  rgb(98, 126, 234)
HSL  hsl(228, 76%, 65%)
`}</Pre>
        <P>
          Un archivo que no es una imagen muestra{" "}
          <strong>Selecciona un archivo de imagen válido</strong>, y uno que supera el límite
          muestra <strong>El tamaño de la imagen debe ser inferior a 5MB</strong>.{" "}
          <strong>Restablecer</strong> quita la imagen y todos los resultados.
        </P>
      </Section>

      <Section title="Cómo lee un píxel el selector">
        <P>
          La imagen se dibuja a resolución completa en un canvas oculto, y la herramienta lee un
          píxel con la API{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/getImageData">
            getImageData
          </Ext>{" "}
          del canvas. La posición de tu clic se escala del tamaño mostrado al tamaño real de la
          imagen, así que una imagen grande que se ve más pequeña en pantalla sigue dando el píxel
          que hay bajo el cursor.
        </P>
        <P>
          Lee exactamente un píxel, sin promediar. Eso es preciso para los colores planos de logos,
          capturas de interfaces e iconos, pero en fotos y archivos JPEG los píxeles vecinos suelen
          diferir en unos pocos pasos por el ruido y la compresión. Haz clic en varios puntos de la
          zona y compara, o usa los colores dominantes de abajo para tener una visión más amplia.
        </P>
      </Section>

      <Section title="Extrae los colores dominantes">
        <P>
          Pulsa <strong>Extraer colores dominantes</strong> para listar en{" "}
          <strong>Colores dominantes</strong> hasta cinco de los colores más frecuentes de toda la
          imagen, del más frecuente al menos. Cada entrada muestra una muestra del color, sus
          valores HEX y RGB y un botón que copia el código HEX.
        </P>
        <P>Saber cómo se construye la lista ayuda a interpretarla:</P>
        <Table
          caption="Cómo se calculan los colores dominantes"
          head={["Paso", "Qué significa para el resultado"]}
          rows={[
            [
              "En imágenes de hasta 250,000 píxeles se lee cada píxel",
              "Las imágenes más grandes se leen sobre una cuadrícula regular, por ejemplo uno de cada 2 píxeles en ambas direcciones a 1000×1000, para que el resultado siga siendo rápido",
            ],
            [
              "Se ignoran los píxeles mayormente transparentes",
              <span key="t">
                Los píxeles con un alfa inferior a 128 (de 255) no se cuentan, así que el fondo
                transparente de un logo no aparece como negro. Una imagen sin píxeles visibles
                muestra{" "}
                <strong>
                  La imagen no tiene píxeles visibles: es total o casi totalmente transparente.
                </strong>
              </span>,
            ],
            [
              "Se agrupan los tonos parecidos",
              <span key="e">
                Los colores a una distancia de 24 o menos en RGB se cuentan como un solo color, que
                se muestra como su media. Así, el ruido, el antialiasing y los artefactos de JPEG no
                dividen un color en casi duplicados
              </span>,
            ],
          ]}
        />
        <P>
          Por ejemplo, un logo de 10×10 con 50 píxeles transparentes, 30 de <C>#627EEA</C>, 10 del
          tono de antialiasing <C>#637EEA</C>, 6 de <C>#FF5733</C> y 4 blancos lista{" "}
          <C>#627EEA</C>, <C>#FF5733</C> y <C>#FFFFFF</C>, en ese orden. Los dos azules se funden
          en una sola entrada, y la zona transparente se deja fuera.
        </P>
        <P>
          Como los colores agrupados son medias, una entrada puede diferir en uno o dos pasos de
          cualquier píxel concreto. Para colores de marca exactos, usa la lista de dominantes para
          encontrar los candidatos principales y luego haz clic en la zona para leer el valor
          exacto. Si el navegador no puede leer los píxeles de la imagen, la herramienta muestra{" "}
          <strong>
            Tu navegador no pudo leer los píxeles de la imagen. Inténtalo de nuevo o usa otro
            navegador.
          </strong>
        </P>
      </Section>

      <Section title="HEX, RGB y HSL">
        <P>
          Las tres salidas describen el mismo color sRGB. HEX escribe el rojo, el verde y el azul
          con dos dígitos hexadecimales cada uno, RGB los escribe de 0 a 255, y HSL da el ángulo
          del tono, la saturación y la luminosidad, redondeados a números enteros. Las tres se
          pueden usar directamente en CSS; están definidas en{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/">CSS Color Module Level 4</Ext>. El alfa
          del píxel elegido no se muestra.
        </P>
      </Section>

      <Section title="Privado por defecto">
        <P>
          La imagen se carga con el FileReader del navegador y se analiza en un canvas dentro de la
          página. No se sube nada ni se guarda nada, así que los diseños sin publicar y las
          capturas con datos privados se quedan en tu dispositivo.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            Convierte el HEX elegido a HSV, o comprueba otro formato, con el{" "}
            <ToolLink id="color-converter" locale="es">conversor de colores</ToolLink>.
          </Item>
          <Item>
            Crea una paleta completa a partir de un color base elegido con el{" "}
            <ToolLink id="color-palette-generator" locale="es">generador de paletas de colores</ToolLink>
            , o un fondo CSS con el{" "}
            <ToolLink id="gradient-generator" locale="es">generador de degradados</ToolLink>.
          </Item>
          <Item>
            Incrusta la propia imagen en HTML o CSS con{" "}
            <ToolLink id="image-base64" locale="es">imagen a Base64</ToolLink>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo obtengo el código HEX de un color de una imagen?",
      answer:
        "Elige la imagen en Seleccionar imagen y haz clic en el punto que quieras. El panel Color elegido muestra sus valores HEX, RGB y HSL, cada uno con un botón de copiar.",
    },
    {
      question: "¿Se sube mi imagen?",
      answer:
        "No. La imagen se lee con el FileReader del navegador y se analiza en un canvas dentro de la página. La herramienta no hace ninguna petición de red y no guarda nada.",
    },
    {
      question: "¿Por qué obtengo colores ligeramente distintos al hacer clic en puntos cercanos?",
      answer:
        "El selector lee exactamente un píxel, sin promediar. Las fotos y los archivos JPEG tienen ruido y artefactos de compresión, así que los píxeles vecinos pueden diferir en unos pocos pasos. Los gráficos planos, como logos y capturas de interfaces, dan valores constantes.",
    },
    {
      question: "¿Un fondo transparente cuenta como color dominante?",
      answer:
        "No. Los píxeles con un alfa inferior a 128 de 255 se ignoran, así que la zona transparente alrededor de un logo no aparece como negro ni como blanco. Solo se cuentan los colores visibles.",
    },
  ],
};
