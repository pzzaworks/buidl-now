import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// The sample's size figures and the error messages are asserted in
// src/tools/__tests__/svg-viewer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Visor de SVG: previsualiza código SVG online",
  features: [
    "Vista previa en tiempo real del markup SVG pegado",
    "Ancho y alto de la vista previa ajustables",
    "Vista del código con resaltado de sintaxis y números de línea",
    "Longitud del código en caracteres y tamaño del archivo en KB",
    "Vista previa segura: el SVG se muestra como imagen, así que los scripts no se ejecutan",
    "SVG de ejemplo para empezar",
  ],
  body: (
    <>
      <Section title="Previsualiza código SVG">
        <P>
          Pega el markup SVG en <strong>Código SVG</strong>. En cuanto el texto contiene una
          etiqueta <C>{"<svg"}</C>, la herramienta muestra:
        </P>
        <List>
          <Item>
            <strong>Vista previa del SVG</strong>: el dibujo, escalado para caber en el cuadro
            definido por <strong>Ancho de la vista previa (px)</strong> y{" "}
            <strong>Alto de la vista previa (px)</strong> (300 por 300 por defecto) manteniendo
            su relación de aspecto;
          </Item>
          <Item>
            una copia del código con resaltado de sintaxis, números de línea y un botón para
            copiarla;
          </Item>
          <Item>
            <strong>Longitud del código</strong> en caracteres y{" "}
            <strong>Tamaño del archivo</strong> en KB, medido en bytes UTF-8.
          </Item>
        </List>
        <P>
          <strong>Cargar SVG de ejemplo</strong> rellena una pequeña cara sonriente para probar
          la herramienta: 351 caracteres, que se muestran como 0.34 KB.{" "}
          <strong>Restablecer</strong> borra el código y devuelve el tamaño de la vista previa a
          300 por 300.
        </P>
        <P>
          Si el campo solo contiene espacios, la herramienta te pide que introduzcas código SVG.
          Sin una etiqueta <C>{"<svg>"}</C> muestra{" "}
          <strong>SVG no válido: debe contener una etiqueta &lt;svg&gt;</strong> en lugar de una
          vista previa. SVG es XML, donde los nombres de etiqueta distinguen mayúsculas y
          minúsculas, así que un <C>{"<SVG>"}</C> o un <C>{"<Svg>"}</C> no se dibujaría: en esos
          casos la herramienta dice{" "}
          <strong>
            SVG no válido: los nombres de etiqueta distinguen mayúsculas y minúsculas, así que
            escribe &lt;svg&gt; en minúsculas
          </strong>
          .
        </P>
      </Section>

      <Section title="Por qué la vista previa es una imagen">
        <P>
          La vista previa se dibuja igual que una etiqueta <C>{"<img>"}</C> dibuja un archivo
          SVG, no insertando el markup en la página. Los navegadores aplican reglas estrictas al
          SVG usado como imagen:
        </P>
        <List>
          <Item>
            Los elementos <C>{"<script>"}</C> y los manejadores de eventos como <C>onload</C> no
            se ejecutan, así que un archivo pegado no puede actuar dentro de este sitio.
          </Item>
          <Item>
            No se cargan recursos externos: las imágenes, las fuentes y las hojas de estilo
            referenciadas por URL se quedan en blanco. Incrústalas como data URLs si tienen que
            verse.
          </Item>
          <Item>
            Las animaciones escritas en SMIL o en CSS dentro del archivo siguen reproduciéndose.
          </Item>
        </List>
        <P>
          Eso hace que sea seguro abrir aquí archivos SVG de fuentes desconocidas. También
          significa que la vista previa coincide con cómo se verá el archivo en una página web
          mediante <C>{"<img>"}</C> o un <C>background-image</C> de CSS. Si el SVG no tiene
          atributo <C>xmlns</C>, que el SVG en línea dentro de HTML no necesita, la herramienta
          añade <C>xmlns=&quot;http://www.w3.org/2000/svg&quot;</C> para la vista previa, de modo
          que el navegador pueda seguir leyéndolo como SVG. Tu código no se modifica.
        </P>
      </Section>

      <Section title="Cuando la vista previa se queda vacía o se ve mal">
        <List>
          <Item>
            <strong>XML roto.</strong> La herramienta solo comprueba que esté la etiqueta{" "}
            <C>{"<svg"}</C>; no analiza el markup. Una etiqueta sin cerrar, un <C>&amp;</C> sin
            escapar o unas comillas sueltas hacen que no se dibuje la imagen entera.
          </Item>
          <Item>
            <strong>Sin viewBox.</strong> Sin un <C>viewBox</C>, un SVG no puede escalar su
            contenido al cuadro de la vista previa, así que el dibujo aparece a su propio tamaño o
            cortado. Añade un <C>viewBox</C> que coincida con el sistema de coordenadas, por
            ejemplo <C>viewBox=&quot;0 0 24 24&quot;</C> para un icono de 24 píxeles.
          </Item>
          <Item>
            <strong>Dibujo fuera del viewBox.</strong> Las formas cuyas coordenadas caen fuera del{" "}
            <C>viewBox</C> se recortan.
          </Item>
          <Item>
            <strong>Rellenos con currentColor.</strong> Los iconos que usan{" "}
            <C>fill=&quot;currentColor&quot;</C> toman el color del texto que los rodea, y una
            imagen no tiene ninguno, así que se muestran en negro.
          </Item>
        </List>
        <Pre label="Un SVG mínimo y válido">{`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
  <circle cx="12" cy="12" r="10" fill="#4F46E5" />
</svg>
`}</Pre>
        <P>
          Los elementos y atributos están definidos en la{" "}
          <Ext href="https://www.w3.org/TR/SVG2/">especificación SVG 2</Ext>; la{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/viewBox">
            referencia de viewBox en MDN
          </Ext>{" "}
          explica el sistema de coordenadas.
        </P>
      </Section>

      <Section title="Privado por defecto">
        <P>
          La vista previa se crea en tu navegador a partir de una data URL. El SVG no se sube, no
          se guarda y no tiene enlace para compartir, así que los iconos internos y el arte
          todavía no publicado se quedan en tu equipo.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            <ToolLink id="image-base64" locale="es">
              Imagen a Base64
            </ToolLink>{" "}
            para convertir un archivo de imagen en una data URL.
          </Item>
          <Item>
            <ToolLink id="favicon-generator" locale="es">
              Generador de favicon
            </ToolLink>{" "}
            para crear iconos de sitio.
          </Item>
          <Item>
            <ToolLink id="xml-formatter" locale="es">
              Formateador XML
            </ToolLink>{" "}
            para sangrar el markup SVG y comprobar que está bien formado.
          </Item>
          <Item>
            <ToolLink id="color-converter" locale="es">
              Convertidor de color
            </ToolLink>{" "}
            para los colores de relleno y de trazo.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo previsualizo código SVG?",
      answer:
        "Pega el markup SVG en el campo Código SVG. La vista previa aparece en cuanto el texto contiene una etiqueta <svg>, junto con una copia resaltada del código y su tamaño.",
    },
    {
      question: "¿Es seguro abrir aquí un SVG de una fuente desconocida?",
      answer:
        "Sí. La vista previa se renderiza como imagen, y los navegadores no ejecutan scripts ni manejadores de eventos ni cargan recursos externos en las imágenes SVG. Además, el archivo no se sube a ningún sitio.",
    },
    {
      question: "¿Por qué no se muestra mi SVG?",
      answer:
        "Las causas habituales son un XML mal formado, como una etiqueta sin cerrar o un ampersand sin escapar, que falte la etiqueta <svg>, o que falte un viewBox, lo que impide que el dibujo se escale al cuadro de la vista previa.",
    },
    {
      question: "¿Por qué mi icono se muestra en negro?",
      answer:
        "Probablemente usa fill=\"currentColor\", que toma el color del texto que lo rodea. Un SVG mostrado como imagen no tiene color de texto alrededor, así que recurre al negro.",
    },
  ],
};
