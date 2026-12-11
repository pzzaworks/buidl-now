import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every border-radius and Tailwind value below is asserted in
// src/tools/__tests__/border-radius-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generador de border-radius CSS para esquinas redondeadas",
  features: [
    "Un slider para cada esquina, o las cuatro enlazadas",
    "Unidades px, % y rem, convertidas al cambiar de una a otra",
    "12 preajustes, desde esquinas rectas hasta formas de blob y de hoja",
    "Shorthand de border-radius lo más corto posible, de uno a cuatro valores",
    "Propiedades por esquina individuales y una clase de Tailwind",
    "Vista previa en directo con color y tamaño ajustables",
  ],
  body: (
    <>
      <Section title="Redondea las esquinas de un elemento">
        <P>
          Elige una <strong>Unidad</strong> (px, % o rem) y arrastra los sliders{" "}
          <strong>Superior izquierda</strong>, <strong>Superior derecha</strong>,{" "}
          <strong>Inferior izquierda</strong> e <strong>Inferior derecha</strong>. Mientras{" "}
          <strong>Enlazar todas las esquinas</strong> esté marcado, mover cualquier slider pone
          las cuatro esquinas a ese valor; desmárcalo para dar forma a cada esquina por separado.
          Los sliders llegan hasta 100 en px y %, en números enteros, y hasta 10 en rem en pasos
          de 0,125rem, así que valores como <C>0.375rem</C> y <C>0.5rem</C> están en el slider.
        </P>
        <P>
          La <strong>Vista previa</strong> muestra un cuadrado en el{" "}
          <strong>Color de vista previa</strong>, de 50 a 250px de ancho según el{" "}
          <strong>Tamaño de vista previa</strong>. El resultado se da de tres formas. Con el valor
          inicial de 12px en cada esquina:
        </P>
        <Pre label="Código CSS / Propiedades por esquina individuales / Clase de Tailwind">{`
border-radius: 12px;

border-top-left-radius: 12px;
border-top-right-radius: 12px;
border-bottom-left-radius: 12px;
border-bottom-right-radius: 12px;

rounded-[12px]
`}</Pre>
      </Section>

      <Section title="Cómo se escribe el shorthand">
        <P>
          <C>border-radius</C> acepta de uno a cuatro valores, definidos en{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#border-radius">
            CSS Backgrounds and Borders Module Level 3
          </Ext>
          . Los valores que faltan se copian de la esquina opuesta, y la herramienta siempre
          escribe la forma más corta que da la misma figura:
        </P>
        <Table
          caption="Formas del shorthand border-radius"
          head={["Valores", "Esquinas", "Ejemplo de la herramienta"]}
          rows={[
            ["1", "Las cuatro", <C key="e">12px</C>],
            ["2", "Superior izquierda e inferior derecha, luego superior derecha e inferior izquierda", <C key="e">30px 70px</C>],
            ["3", "Superior izquierda, luego superior derecha e inferior izquierda, luego inferior derecha", <C key="e">20px 12px 4px</C>],
            ["4", "Superior izquierda, superior derecha, inferior derecha, inferior izquierda (en el sentido de las agujas del reloj)", <C key="e">20px 12px 4px 0px</C>],
          ]}
        />
        <P>
          Fíjate en el orden. La forma de cuatro valores va en el sentido de las agujas del reloj
          desde la esquina superior izquierda, pero los sliders de la pantalla están dispuestos en
          cuadrícula, con Inferior izquierda antes que Inferior derecha. Cuando los compares con
          el CSS, guíate por los nombres de las esquinas, no por la posición del slider.
        </P>
        <P>
          Cuando las esquinas son distintas, el campo de Tailwind muestra una clase por esquina,
          por ejemplo <C>rounded-tl-[20px] rounded-tr-[12px] rounded-br-[4px] rounded-bl-[0px]</C>.
        </P>
      </Section>

      <Section title="Preajustes">
        <Table
          caption="Preajustes y el CSS que generan"
          head={["Preajuste", "border-radius"]}
          rows={[
            ["none, sm, md, lg, xl, 2xl", <C key="v">0px, 4px, 8px, 12px, 16px, 24px</C>],
            ["full", <C key="v">9999px</C>],
            ["pill", <C key="v">9999px</C>],
            ["blob-1", <C key="v">30% 70%</C>],
            ["blob-2", <C key="v">60% 40%</C>],
            ["ticket", <C key="v">8px 8px 0px 0px</C>],
            ["leaf", <C key="v">0% 50%</C>],
          ]}
        />
        <P>
          Cada preajuste fija su propia unidad además de sus valores, sea cual sea la unidad
          seleccionada antes, así que ticket siempre da <C>8px 8px 0px 0px</C>. Las formas blob y
          leaf usan % para mantener sus proporciones con cualquier tamaño de elemento; las demás
          usan px. Full y pill dan el mismo CSS: full coincide con el nombre de{" "}
          <C>rounded-full</C> de Tailwind, y pill nombra la forma que crea en un elemento ancho.
        </P>
        <P>
          Los preajustes con las cuatro esquinas iguales dejan{" "}
          <strong>Enlazar todas las esquinas</strong> como lo tuvieras. Blob-1, blob-2, ticket y
          leaf tienen esquinas distintas, así que lo desmarcan: el siguiente movimiento de slider
          cambia solo esa esquina en lugar de aplanar la forma a un único valor. Después de
          ticket, mover Superior izquierda a 16 da <C>16px 8px 0px 0px</C>.
        </P>
      </Section>

      <Section title="Píldora, círculo y porcentajes">
        <P>
          Un radio en porcentaje se mide respecto al tamaño del propio elemento: en horizontal
          respecto a su ancho y en vertical respecto a su alto. En el cuadrado de la vista previa,{" "}
          <C>50%</C> forma un círculo, pero en un botón ancho forma una elipse, no una píldora.
          Para una auténtica forma de píldora, con lados rectos y extremos redondos, el preajuste
          pill usa una longitud muy grande, <C>9999px</C>. Cuando las curvas de esquinas contiguas
          se solaparían, los navegadores reducen todos los radios hasta que caben, tal como
          describen las reglas de{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#corner-overlap">solapamiento de esquinas</Ext>{" "}
          de la especificación, así que cada extremo se convierte en un semicírculo.
        </P>
      </Section>

      <Section title="Cambiar de unidad">
        <P>
          Al cambiar la unidad, el radio se convierte para que la esquina mantenga su tamaño. px y
          rem se convierten con el tamaño de fuente raíz por defecto de 16px: el <C>12px</C>{" "}
          inicial se convierte en <C>0.75rem</C> y vuelta. Un porcentaje depende del tamaño del
          elemento, que la herramienta no puede conocer, así que el % se convierte respecto al
          cuadrado de la vista previa: <C>12px</C> es el <C>8%</C> de la vista previa por defecto
          de 150px, y el <C>6%</C> cuando el <strong>Tamaño de vista previa</strong> es 200px.
          Ajusta el Tamaño de vista previa al tamaño de tu elemento antes de cambiar a % o desde %
          si quieres una equivalencia exacta.
        </P>
        <P>
          Los porcentajes están limitados al máximo del slider, 100 %, así que el <C>9999px</C>{" "}
          del preajuste pill se convierte en <C>100%</C>, que dibuja un círculo o una elipse en
          lugar de una píldora. Deja las píldoras en px o rem.
        </P>
      </Section>

      <Section title="Errores habituales">
        <List>
          <Item>
            <strong>rem y un tamaño raíz personalizado.</strong> La conversión entre px y rem
            supone un tamaño de fuente raíz de 16px. Si tu sitio define otro <C>font-size</C> en{" "}
            <C>html</C>, un radio en rem será mayor o menor que el valor en px del que salió.
          </Item>
          <Item>
            <strong>Esquinas elípticas.</strong> La sintaxis con barra, como <C>50% / 30%</C>,
            define radios horizontales y verticales distintos. Es CSS válido, pero esta herramienta
            no la genera.
          </Item>
          <Item>
            <strong>Contenido que asoma.</strong> Las esquinas redondeadas no recortan a los hijos,
            como las imágenes. Añade <C>overflow: hidden</C> al elemento redondeado, o redondea
            también el hijo.
          </Item>
        </List>
      </Section>

      <Section title="Herramientas relacionadas">
        <P>
          Un <C>box-shadow</C> sigue las esquinas redondeadas, así que puedes añadir profundidad
          a continuación con el{" "}
          <ToolLink id="box-shadow-generator" locale="es">generador de box-shadow</ToolLink>.
          Rellena la forma con el{" "}
          <ToolLink id="gradient-generator" locale="es">generador de degradados</ToolLink>, o crea
          un icono de sitio redondeado con el{" "}
          <ToolLink id="favicon-generator" locale="es">generador de favicons</ToolLink>, que tiene
          su propio slider de radio de esquina.
        </P>
      </Section>

      <Section title="Privado por defecto">
        <P>
          El CSS se genera y se previsualiza en tu navegador. La herramienta no hace ninguna
          petición de red ni guarda nada; al recargar la página vuelve a 12px.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo redondeo solo algunas esquinas?",
      answer:
        "Desmarca Enlazar todas las esquinas y mueve el slider de cada esquina que quieras redondear. El campo Código CSS muestra entonces el shorthand de border-radius más corto, por ejemplo 8px 8px 0px 0px para redondear solo las esquinas superiores.",
    },
    {
      question: "¿En qué orden van los cuatro valores de border-radius?",
      answer:
        "En el sentido de las agujas del reloj desde la esquina superior izquierda: superior izquierda, superior derecha, inferior derecha, inferior izquierda. Con dos valores, el primero es para la superior izquierda y la inferior derecha, y el segundo para la superior derecha y la inferior izquierda.",
    },
    {
      question: "¿Cómo hago un botón con forma de píldora con border-radius?",
      answer:
        "Usa una longitud muy grande como 9999px, que es lo que da el preajuste pill. Los navegadores reducen los radios que se solaparían, así que los extremos se convierten en semicírculos. 50% da una elipse en un elemento ancho, no una píldora.",
    },
    {
      question: "¿Puedo copiar el border radius como clase de Tailwind?",
      answer:
        "Sí. El campo Clase de Tailwind muestra una clase con valor arbitrario como rounded-[12px] cuando todas las esquinas coinciden, o una clase rounded-tl, rounded-tr, rounded-br y rounded-bl por esquina cuando son distintas.",
    },
  ],
};
