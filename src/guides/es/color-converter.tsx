import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion and message below is asserted in
// src/tools/__tests__/color-converter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Convertidor de color: HEX, RGB, HSL y HSV",
  features: [
    "Convierte HEX, RGB, HSL o un nombre de color CSS a los cuatro formatos",
    "HEX de 3, 4, 6 y 8 dígitos, rgba() y hsla() con transparencia",
    "Sintaxis CSS separada por comas o por espacios, con valores decimales",
    "Salida HSV para herramientas de diseño",
    "Muestra de vista previa del color en directo",
    "Copia cada formato con un clic",
    "Se ejecuta en tu navegador",
  ],
  body: (
    <>
      <Section title="Convierte un color entre formatos">
        <P>
          Escribe o pega un color en <strong>Entrada de color</strong> y pulsa{" "}
          <strong>Convertir</strong>. La herramienta muestra una muestra de{" "}
          <strong>Vista previa del color</strong> y el mismo color en <strong>HEX</strong>,{" "}
          <strong>RGB</strong>, <strong>HSL</strong> y <strong>HSV</strong>, cada uno con su propio
          botón para copiar. <strong>Restablecer</strong> vacía el campo y los resultados.
        </P>
        <P>La entrada puede ser cualquiera de estas formas de color CSS:</P>
        <List>
          <Item>
            <strong>HEX</strong> con 3, 4, 6 u 8 dígitos, con o sin el <C>#</C>, en mayúsculas o
            minúsculas. Las formas cortas repiten cada dígito, así que <C>#F53</C> es{" "}
            <C>#FF5533</C>, y el cuarto dígito o los dos últimos son el canal alfa.
          </Item>
          <Item>
            <strong>RGB</strong> como <C>rgb()</C> o <C>rgba()</C>, con canales de 0 a 255 o en
            porcentaje. Funcionan tanto la sintaxis con comas <C>rgb(255, 87, 51)</C> como la
            sintaxis moderna con espacios <C>rgb(255 87 51 / 50%)</C>, se ignoran las mayúsculas y
            se admiten decimales como <C>rgb(127.5, 0, 0)</C>.
          </Item>
          <Item>
            <strong>HSL</strong> como <C>hsl()</C> o <C>hsla()</C>, con un tono en grados (o con
            una unidad <C>deg</C>, <C>rad</C>, <C>grad</C> o <C>turn</C>) y saturación y
            luminosidad de 0 a 100. Los signos de porcentaje son opcionales y se admiten
            decimales.
          </Item>
          <Item>
            <strong>Nombres de color</strong>: los 148 colores con nombre de CSS, como{" "}
            <C>red</C>, <C>tomato</C> o <C>RebeccaPurple</C>, más <C>transparent</C>.
          </Item>
        </List>
        <Pre label="Entrada #FF5733">{`
HEX  #FF5733
RGB  rgb(255, 87, 51)
HSL  hsl(11, 100%, 60%)
HSV  hsv(11, 80%, 100%)
`}</Pre>
        <P>
          Las funciones <C>rgb()</C> y <C>hsl()</C> se encuentran en cualquier parte del texto,
          así que puedes pegar una declaración CSS completa: <C>color: rgb(1, 2, 3);</C> se
          convierte en <C>#010203</C>. La salida HEX siempre va en mayúsculas con un <C>#</C>{" "}
          delante, y <C>red</C> da <C>#FF0000</C>.
        </P>
      </Section>

      <Section title="HEX, RGB, HSL y HSV explicados">
        <P>
          Los cuatro formatos describen los mismos colores sRGB, el espacio de color que usa la
          web por defecto. Se diferencian en cómo dividen un color en números:
        </P>
        <Table
          caption="Formatos de color y qué significan sus números"
          head={["Formato", "Ejemplo", "Números", "Uso típico"]}
          rows={[
            ["HEX", <C key="e">#627EEA</C>, "Rojo, verde y azul con dos dígitos hex cada uno (de 00 a FF)", "CSS, entrega de diseños, guías de marca"],
            ["RGB", <C key="e">rgb(98, 126, 234)</C>, "Rojo, verde y azul de 0 a 255", "CSS, canvas, librerías de imágenes"],
            ["HSL", <C key="e">hsl(228, 76%, 65%)</C>, "Ángulo de tono, saturación, luminosidad", "Temas CSS, variantes más claras u oscuras"],
            ["HSV", <C key="e">hsv(228, 58%, 92%)</C>, "Ángulo de tono, saturación, valor (brillo)", "Selectores de color en apps de diseño y de pintura"],
          ]}
        />
        <P>
          HEX y RGB son los mismos números en bases distintas: <C>62</C> en hex es 98, <C>7E</C>{" "}
          es 126 y <C>EA</C> es 234. HSL y HSV comparten el tono, un ángulo en la rueda de color
          donde 0 es rojo, 120 es verde y 240 es azul, pero miden los otros dos ejes de forma
          distinta. En HSL, una luminosidad del 50 % es el color puro y el 100 % es blanco. En
          HSV, un valor del 100 % es la versión más brillante del tono, y el blanco necesita una
          saturación del 0 %. Por eso <C>#627EEA</C> tiene un 76 % de saturación en HSL pero un
          58 % en HSV.
        </P>
        <P>
          CSS admite directamente HEX, <C>rgb()</C> y <C>hsl()</C>; HSV no es una función de CSS,
          así que úsalo solo en herramientas que lo pidan. Los formatos se definen en{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/">CSS Color Module Level 4</Ext>.
        </P>
      </Section>

      <Section title="Redondeo e ida y vuelta">
        <P>
          RGB, HSL y HSV se muestran como números enteros, que es como se suelen escribir en CSS,
          así que <C>rgb(127.5, 0, 0)</C> da <C>rgb(128, 0, 0)</C> y <C>#800000</C>. El redondeo
          es pequeño, pero no es sin pérdida. <C>#FF5733</C> se convierte en{" "}
          <C>hsl(11, 100%, 60%)</C>, y al volver a convertir <C>hsl(11, 100%, 60%)</C> se obtiene{" "}
          <C>#FF5833</C>, un paso de diferencia en el canal verde. Cuando necesites un color de
          marca exacto, toma el valor HEX o RGB como referencia y trata HSL como un valor
          derivado.
        </P>
        <P>
          Cuando introduces HSL, el campo HSL conserva tus números, decimales incluidos, y HEX,
          RGB y HSV se calculan a partir de ellos: <C>hsl(9.5, 100%, 60%)</C> da{" "}
          <C>#FF5333</C>. El tono es un ángulo, así que da la vuelta a la rueda de color:{" "}
          <C>hsl(360, 100%, 50%)</C> se muestra como <C>hsl(0, 100%, 50%)</C> y da{" "}
          <C>#FF0000</C>, y <C>hsl(0.5turn 100% 50%)</C> es <C>hsl(180, 100%, 50%)</C>. Los grises
          no tienen tono, así que <C>#808080</C> indica tono 0 y saturación 0 %.
        </P>
      </Section>

      <Section title="Transparencia">
        <P>
          Cuando un color tiene un canal alfa menor que 1, todas las salidas CSS lo conservan: HEX
          recibe dos dígitos más, RGB pasa a <C>rgba()</C> y HSL pasa a <C>hsla()</C>. HSV no
          tiene alfa, así que muestra el color opaco. La vista previa se dibuja con la
          transparencia.
        </P>
        <Pre label="Entrada rgb(255 87 51 / 50%)">{`
HEX  #FF573380
RGB  rgba(255, 87, 51, 0.5)
HSL  hsla(11, 100%, 60%, 0.5)
HSV  hsv(11, 80%, 100%)
`}</Pre>
        <P>
          <C>#FF573380</C> y <C>rgba(255, 87, 51, 0.5)</C> dan el mismo resultado. El alfa se
          escribe como un número de 0 a 1 o como un porcentaje, y <C>transparent</C> se convierte
          en <C>rgba(0, 0, 0, 0)</C>.
        </P>
      </Section>

      <Section title="Entradas que el convertidor rechaza">
        <P>
          Una entrada que no puede leer muestra{" "}
          <strong>
            Color no válido. Usa HEX (#RGB, #RRGGBB, opcionalmente con alfa), rgb(), rgba(),
            hsl(), hsla() o un nombre de color CSS.
          </strong>{" "}
          Un campo vacío muestra <strong>Introduce un valor de color</strong>. Los valores fuera
          de su rango se notifican en lugar de ajustarse al límite, para que una errata no cambie
          el color sin que te des cuenta:
        </P>
        <Table
          caption="Entradas de color rechazadas"
          head={["Entrada", "Por qué falla"]}
          rows={[
            [<C key="i">rgb(300, 0, 0)</C>, "Canal mayor que 255"],
            [<C key="i">rgba(255, 0, 0, 1.5)</C>, "Alfa mayor que 1"],
            [<C key="i">hsl(11, 120%, 60%)</C>, "Saturación mayor que 100 %"],
            [<C key="i">#12345</C>, "Cinco dígitos hex"],
            [<C key="i">rgb(1, 2)</C>, "Falta un canal"],
          ]}
        />
        <P>
          HSV se puede leer en los resultados, pero no se puede escribir como entrada, porque no
          es una función de color de CSS.
        </P>
      </Section>

      <Section title="Privado por defecto">
        <P>
          La conversión es aritmética simple en JavaScript dentro de tu navegador. La herramienta
          no hace ninguna petición de red con tu entrada ni la guarda.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            Toma un color directamente de una captura de pantalla o de un logo con el{" "}
            <ToolLink id="image-color-picker" locale="es">selector de color de imágenes</ToolLink>.
          </Item>
          <Item>
            Crea un conjunto de colores que combinen con el{" "}
            <ToolLink id="color-palette-generator" locale="es">generador de paletas de colores</ToolLink>,
            o mezcla dos de ellos en el{" "}
            <ToolLink id="gradient-generator" locale="es">generador de degradados CSS</ToolLink>.
          </Item>
          <Item>
            Convierte un solo canal como <C>EA</C> entre hex y decimal con el{" "}
            <ToolLink id="number-base" locale="es">conversor de bases numéricas</ToolLink>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo convierto HEX a RGB?",
      answer:
        "Pega el código HEX, con o sin el #, y pulsa Convertir. Cada par de dígitos hex es un canal de 0 a 255, así que #FF5733 se convierte en rgb(255, 87, 51). La forma corta #F53 se lee como #FF5533.",
    },
    {
      question: "¿Qué diferencia hay entre HSL y HSV?",
      answer:
        "Los dos usan el mismo ángulo de tono. HSL mide la luminosidad, donde el 50 % es el color puro y el 100 % es blanco. HSV mide el valor, donde el 100 % es la forma más brillante del tono. Por eso el mismo color tiene números de saturación distintos: #627EEA es hsl(228, 76%, 65%) y hsv(228, 58%, 92%).",
    },
    {
      question: "¿Por qué al volver a convertir HSL a HEX sale un color ligeramente distinto?",
      answer:
        "HSL se redondea a números enteros, así que se pierde un poco de precisión. #FF5733 se convierte en hsl(11, 100%, 60%), y ese valor HSL vuelve a convertirse en #FF5833. Usa HEX o RGB como valor exacto.",
    },
    {
      question: "¿El convertidor de color admite alfa, HEX de 3 dígitos y nombres de color?",
      answer:
        "Sí. Lee HEX de 3, 4, 6 y 8 dígitos, rgb(), rgba(), hsl() y hsla() con sintaxis de comas o de espacios y con decimales, y los 148 nombres de color de CSS. Un color con alfa se muestra como HEX de 8 dígitos, rgba() y hsla(), así que #FF573380 se convierte en rgba(255, 87, 51, 0.5).",
    },
  ],
};
