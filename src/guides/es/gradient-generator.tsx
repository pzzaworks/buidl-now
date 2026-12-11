import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The CSS output below is asserted in
// src/tools/__tests__/gradient-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generador de degradados CSS: degradados lineales y radiales",
  features: [
    "Degradados lineales con un ángulo de 0 a 360 grados",
    "Degradados radiales circulares y centrados",
    "De 2 a 5 paradas de color con selector de color, campo de texto y control deslizante de posición",
    "Degradado aleatorio de dos colores con un ángulo aleatorio",
    "Vista previa en directo",
    "Copia como declaración background, como valor suelto o como declaración background-image",
  ],
  body: (
    <>
      <Section title="Crea un degradado CSS">
        <P>
          Elige <strong>Lineal</strong> o <strong>Radial</strong> en{" "}
          <strong>Tipo de degradado</strong>. Para un degradado lineal, arrastra el control{" "}
          <strong>Ángulo</strong> para fijar la dirección. En <strong>Paradas de color</strong>,
          cada parada tiene un selector de color, un campo de texto para el color y un control
          deslizante para su posición del 0 % al 100 %. La{" "}
          <strong>Vista previa del degradado</strong> se actualiza con cada cambio.
        </P>
        <P>
          <strong>Añadir parada de color</strong> añade un color aleatorio al 50 %, hasta cinco
          paradas, y <strong>Eliminar</strong> aparece en cada parada mientras haya más de dos.{" "}
          <strong>Generar degradado aleatorio</strong> sustituye todas las paradas por dos colores
          aleatorios al 0 % y al 100 % y elige un ángulo aleatorio; no cambia el tipo de degradado.
        </P>
        <P>La herramienta empieza con este degradado, mostrado en tres formas listas para copiar:</P>
        <Pre label="Código CSS / Valor de propiedad CSS / Imagen de fondo">{`
background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
linear-gradient(90deg, #667eea 0%, #764ba2 100%)
background-image: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
`}</Pre>
      </Section>

      <Section title="Qué salida copiar">
        <Table
          caption="Los tres campos de salida"
          head={["Campo", "Úsalo cuando"]}
          rows={[
            [
              "Código CSS",
              <>
                Quieres el cuerpo completo de una regla. <C>background</C> es una propiedad
                abreviada, así que también restablece <C>background-color</C>,{" "}
                <C>background-size</C> y las demás propiedades de fondo definidas antes en el
                elemento.
              </>,
            ],
            [
              "Valor de propiedad CSS",
              "Necesitas el valor suelto: una propiedad personalizada, un objeto de estilos en JavaScript, o un mask o border-image.",
            ],
            [
              "Imagen de fondo",
              <>
                Quieres conservar un <C>background-color</C> de respaldo u otros ajustes de fondo en
                el mismo elemento.
              </>,
            ],
          ]}
        />
      </Section>

      <Section title="Ángulos, paradas y forma radial">
        <P>
          Los degradados se definen en{" "}
          <Ext href="https://www.w3.org/TR/css-images-3/#gradients">CSS Images Module Level 3</Ext>
          . En <C>linear-gradient</C>, <C>0deg</C> apunta hacia arriba y los ángulos giran en el
          sentido de las agujas del reloj, así que <C>90deg</C> va de izquierda a derecha,{" "}
          <C>180deg</C> de arriba abajo y <C>270deg</C> de derecha a izquierda. <C>360deg</C> es
          la misma dirección que <C>0deg</C>.
        </P>
        <P>
          Las paradas se escriben ordenadas por posición, sea cual sea su orden en la lista. Añadir
          una parada y luego mover la primera al 80 % da:
        </P>
        <Pre label="Paradas ordenadas por posición">{`
linear-gradient(90deg, #7fffff 50%, #667eea 80%, #764ba2 100%)
`}</Pre>
        <P>
          Entre dos paradas, el navegador mezcla los colores. Cuando dos paradas comparten
          posición, el cambio se produce ahí sin mezcla, y así es como se hacen las rayas y los
          bordes nítidos.
        </P>
        <P>
          El tipo Radial siempre escribe <C>radial-gradient(circle, ...)</C>: un círculo centrado
          en el elemento que crece hasta la esquina más lejana, el tamaño por defecto de CSS. Con
          las paradas por defecto eso da <C>radial-gradient(circle, #667eea 0%, #764ba2 100%)</C>.
          Para una elipse, un origen descentrado o un tamaño distinto, edita el valor copiado, por
          ejemplo <C>radial-gradient(ellipse at top left, ...)</C>.
        </P>
      </Section>

      <Section title="Escribir colores">
        <P>
          El campo de texto de cada parada acepta las cuatro formas HEX de CSS: <C>#rgb</C>,{" "}
          <C>#rgba</C>, <C>#rrggbb</C> y <C>#rrggbbaa</C>. El código se escribe en el CSS tal como
          lo tecleas, así que <C>#f00</C> da{" "}
          <C>linear-gradient(90deg, #f00 0%, #764ba2 100%)</C>, y si falta la <C>#</C> se añade
          por ti. Las formas con alfa crean paradas transparentes: <C>#667eea00</C> es el primer
          color por defecto totalmente transparente, útil para fundir una imagen con la página.
        </P>
        <P>
          Cualquier otra cosa, como un código de cinco dígitos como <C>#66eea</C>, un nombre de
          color como <C>tomato</C> o un valor <C>rgb()</C>, muestra un error bajo esa parada y deja
          vacíos los tres campos de salida hasta que se corrija. Un solo color no válido haría que
          el navegador descartara toda la declaración, así que la herramienta nunca ofrece ese CSS
          para copiar. Convierte otros formatos a HEX con el{" "}
          <ToolLink id="color-converter" locale="es">conversor de colores</ToolLink>. El selector
          de color muestra la parte RGB del código e ignora su alfa.
        </P>
      </Section>

      <Section title="Errores habituales">
        <List>
          <Item>
            <strong>Degradado en <C>background-color</C>.</strong> Un degradado es una imagen, así
            que solo funciona en <C>background</C> o <C>background-image</C> (y otras propiedades
            de imagen), nunca en <C>background-color</C>.
          </Item>
          <Item>
            <strong>Texto sobre un degradado.</strong> El contraste cambia a lo largo del
            degradado. Comprueba que el texto se lee bien contra los dos colores de los extremos, no
            solo contra el del centro.
          </Item>
          <Item>
            <strong>Esperar más control.</strong> No hay opciones repetitivas ni cónicas, ni ángulo
            para los degradados radiales. Son CSS válido, pero tienes que editar el valor copiado a
            mano.
          </Item>
        </List>
      </Section>

      <Section title="Herramientas relacionadas">
        <P>
          ¿Necesitas colores que combinen? Empieza por el{" "}
          <ToolLink id="color-palette-generator" locale="es">generador de paletas de colores</ToolLink>
          , o convierte un color entre HEX, RGB y HSL con el{" "}
          <ToolLink id="color-converter" locale="es">conversor de colores</ToolLink>. Para terminar
          una tarjeta o un botón, añade profundidad con el{" "}
          <ToolLink id="box-shadow-generator" locale="es">generador de box-shadow</ToolLink> y
          redondea sus esquinas con el{" "}
          <ToolLink id="border-radius-generator" locale="es">generador de border-radius</ToolLink>.
        </P>
      </Section>

      <Section title="Privado por defecto">
        <P>
          El degradado se monta como una cadena y lo previsualiza tu navegador. La herramienta no
          hace ninguna petición de red ni guarda nada; al recargar la página vuelve el degradado
          por defecto.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo creo un degradado CSS?",
      answer:
        "Elige Lineal o Radial, fija el ángulo si es un degradado lineal y después elige los colores y las posiciones de las paradas de color. Copia el resultado de Código CSS, Valor de propiedad CSS o Imagen de fondo.",
    },
    {
      question: "¿Cuántas paradas de color puede tener un degradado aquí?",
      answer:
        "Entre 2 y 5. Añadir parada de color añade un color aleatorio al 50 %, y cada parada se puede eliminar mientras haya más de dos.",
    },
    {
      question: "¿Hacia dónde apunta el ángulo de un degradado CSS?",
      answer:
        "0deg apunta hacia arriba y los ángulos giran en el sentido de las agujas del reloj, así que 90deg va de izquierda a derecha y 180deg de arriba abajo.",
    },
    {
      question: "¿Uso background o background-image para un degradado?",
      answer:
        "Los dos funcionan. background es una propiedad abreviada que también restablece las demás propiedades de fondo, como background-color. Usa background-image cuando quieras conservar un color de respaldo u otros ajustes de fondo en el elemento.",
    },
    {
      question: "¿Qué formatos de color puedo escribir en una parada de color?",
      answer:
        "Códigos HEX en cualquiera de las cuatro formas de CSS: #rgb, #rgba, #rrggbb o #rrggbbaa. Otros valores, como nombres de colores o un código HEX de cinco dígitos, muestran un error y los campos de salida se quedan vacíos hasta que se corrige el color, así que nunca copias un degradado que el navegador descartaría.",
    },
  ],
};
