import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every box-shadow and Tailwind value below is asserted in
// src/tools/__tests__/box-shadow-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generador de box-shadow CSS con sombras en capas",
  features: [
    "Hasta 5 sombras en capas",
    "Desplazamiento horizontal y vertical, desenfoque, extensión, color y opacidad para cada sombra",
    "Sombras interiores (inset)",
    "Seis preajustes: Sutil, Media, Grande, XL, Interior y Contorno",
    "Vista previa en directo sobre el color de fondo que elijas",
    "Copia como CSS o como valor arbitrario de Tailwind",
  ],
  body: (
    <>
      <Section title="Diseña una sombra de caja">
        <P>
          Empieza desde un preajuste o desde la sombra de dos capas por defecto y ajusta cada
          sombra en <strong>Sombras</strong>. Cada sombra tiene sliders para el desplazamiento{" "}
          <strong>Horizontal</strong> y <strong>Vertical</strong> (de -50 a 50px), el{" "}
          <strong>Desenfoque</strong> (de 0 a 100px) y la <strong>Extensión</strong> (de -50 a
          50px), un selector de <strong>Color</strong> con un campo de texto, un slider de{" "}
          <strong>Opacidad</strong> y una casilla <strong>Interior</strong>.{" "}
          <strong>Añadir sombra</strong> añade otra capa, hasta cinco, y{" "}
          <strong>Eliminar</strong> borra una mientras quede más de una.
        </P>
        <P>
          La <strong>Vista previa</strong> muestra un cuadrado blanco redondeado sobre el color
          definido en <strong>Fondo de vista previa</strong>, para que compruebes cómo se ve una
          sombra sobre el color de tu página. Debajo, <strong>Código CSS</strong> contiene la
          declaración y <strong>Valor arbitrario de Tailwind</strong> la misma sombra como clase
          de Tailwind:
        </P>
        <Pre label="Sombra por defecto">{`
box-shadow: 0px 4px 6px -1px rgba(0, 0, 0, 0.1), 0px 2px 4px -2px rgba(0, 0, 0, 0.1);
shadow-[0px_4px_6px_-1px_rgba(0,_0,_0,_0.1),_0px_2px_4px_-2px_rgba(0,_0,_0,_0.1)]
`}</Pre>
      </Section>

      <Section title="Los preajustes">
        <P>
          Al hacer clic en un preajuste se sustituyen todas las sombras actuales. Los preajustes
          de elevación apilan dos capas negras suaves, una más grande y desenfocada y otra más
          ceñida, lo que queda más natural que una sola sombra.
        </P>
        <Table
          caption="Preajustes de box-shadow y su CSS"
          head={["Preajuste", "Valor de box-shadow"]}
          rows={[
            ["Sutil", <C key="v">0px 1px 3px 0px rgba(0, 0, 0, 0.1), 0px 1px 2px -1px rgba(0, 0, 0, 0.1)</C>],
            ["Media", <C key="v">0px 4px 6px -1px rgba(0, 0, 0, 0.1), 0px 2px 4px -2px rgba(0, 0, 0, 0.1)</C>],
            ["Grande", <C key="v">0px 10px 15px -3px rgba(0, 0, 0, 0.1), 0px 4px 6px -4px rgba(0, 0, 0, 0.1)</C>],
            ["XL", <C key="v">0px 20px 25px -5px rgba(0, 0, 0, 0.1), 0px 8px 10px -6px rgba(0, 0, 0, 0.1)</C>],
            ["Interior", <C key="v">inset 0px 2px 4px 0px rgba(0, 0, 0, 0.06)</C>],
            ["Contorno", <C key="v">0px 0px 0px 3px rgba(59, 130, 246, 0.5)</C>],
          ]}
        />
        <P>
          Contorno no tiene desplazamiento ni desenfoque, solo extensión, así que dibuja un anillo
          sólido que sigue las esquinas redondeadas del elemento. Por eso es un indicador de foco
          habitual. A diferencia de <C>border</C>, una sombra no ocupa espacio en el layout, así
          que añadirla nunca desplaza los elementos vecinos.
        </P>
      </Section>

      <Section title="Cómo funcionan los valores de box-shadow">
        <P>
          La sintaxis se define en{" "}
          <Ext href="https://www.w3.org/TR/css-backgrounds-3/#box-shadow">
            CSS Backgrounds and Borders Module Level 3
          </Ext>
          . Cada sombra se escribe como{" "}
          <C>[inset] offset-x offset-y blur spread color</C>, y las distintas sombras se separan
          con comas.
        </P>
        <List>
          <Item>
            <strong>Los desplazamientos</strong> mueven la sombra a la derecha y hacia abajo; los
            valores negativos la mueven a la izquierda y hacia arriba.
          </Item>
          <Item>
            <strong>El desenfoque</strong> suaviza el borde. No puede ser negativo, por eso el
            slider se detiene en 0.
          </Item>
          <Item>
            <strong>La extensión</strong> agranda la sombra antes de desenfocarla; una extensión
            negativa la encoge, lo que evita que una sombra suave asome por los lados del
            elemento.
          </Item>
          <Item>
            <strong>Interior</strong> dibuja la sombra dentro del borde, como si el elemento
            estuviera hundido.
          </Item>
          <Item>
            <strong>El orden</strong> importa: la primera sombra de la lista se pinta encima. La
            Sombra 1 de la herramienta es la primera del CSS.
          </Item>
        </List>
        <P>
          El color y la opacidad se combinan en un único valor <C>rgba()</C>, así que una sombra
          negra al 10 % de opacidad se convierte en <C>rgba(0, 0, 0, 0.1)</C>. Una sombra nueva
          creada con Añadir sombra empieza en <C>0px 4px 8px 0px rgba(0, 0, 0, 0.15)</C>.
        </P>
      </Section>

      <Section title="Formatos de color">
        <P>
          El campo de color acepta las cuatro formas HEX de CSS, con o sin el <C>#</C> inicial:{" "}
          <C>#rgb</C>, <C>#rgba</C>, <C>#rrggbb</C> y <C>#rrggbbaa</C>. Los códigos cortos se
          expanden, así que <C>#f00</C> en el preajuste Contorno da{" "}
          <C>0px 0px 0px 3px rgba(255, 0, 0, 0.5)</C>, lo mismo que <C>#ff0000</C>. Un canal
          alfa en el código se multiplica por el slider de Opacidad: <C>#ff000080</C> (alfa de
          aproximadamente el 50 %) con un 50 % de opacidad da <C>rgba(255, 0, 0, 0.251)</C>.
        </P>
        <P>
          Cualquier otra cosa, como un nombre de color tipo <C>red</C> o un valor <C>rgb()</C>,
          muestra un error bajo el campo y deja vacíos los campos Código CSS y Tailwind hasta que
          se corrige el color, para que nunca copies una sombra con el color equivocado. Convierte
          otros formatos a HEX con el{" "}
          <ToolLink id="color-converter" locale="es">conversor de colores</ToolLink>. El campo
          Fondo de vista previa acepta las mismas formas.
        </P>
      </Section>

      <Section title="Cómo usar el valor de Tailwind">
        <P>
          Los nombres de clase de Tailwind no pueden contener espacios, así que la herramienta
          sustituye cada espacio por un guion bajo, y Tailwind vuelve a convertir los guiones
          bajos en espacios al generar el CSS. Es la sintaxis de{" "}
          <Ext href="https://tailwindcss.com/docs/adding-custom-styles#using-arbitrary-values">
            valores arbitrarios
          </Ext>
          , así que la clase funciona sin añadir una sombra a tu tema de Tailwind. Pega la clase
          tal cual: si vuelves a convertir los guiones bajos en espacios, se parte en varias
          clases rotas.
        </P>
      </Section>

      <Section title="Errores habituales">
        <List>
          <Item>
            <strong>Sombras que parecen sucias.</strong> Una opacidad alta con un desenfoque
            grande se convierte en una neblina gris. Dos capas con poca opacidad, como en los
            preajustes, suelen verse más limpias que una sola sombra fuerte.
          </Item>
          <Item>
            <strong>Sombras recortadas.</strong> Un padre con <C>overflow: hidden</C> corta la
            parte de la sombra que queda fuera de él. Dale padding al padre o pon la sombra en el
            padre.
          </Item>
          <Item>
            <strong>Sombras en el texto.</strong> <C>box-shadow</C> sigue la caja del elemento, no
            sus glifos. El texto necesita <C>text-shadow</C>.
          </Item>
        </List>
      </Section>

      <Section title="Herramientas relacionadas">
        <P>
          Las sombras siguen el <C>border-radius</C>, así que da forma primero a las esquinas con
          el <ToolLink id="border-radius-generator" locale="es">generador de border-radius</ToolLink>.
          Combina la tarjeta con un fondo del{" "}
          <ToolLink id="gradient-generator" locale="es">generador de degradados</ToolLink>, elige
          un color de marca para un anillo de color con el{" "}
          <ToolLink id="color-palette-generator" locale="es">generador de paletas de colores</ToolLink>{" "}
          y ordena la hoja de estilos final con el{" "}
          <ToolLink id="css-formatter" locale="es">formateador de CSS</ToolLink>.
        </P>
      </Section>

      <Section title="Privado por defecto">
        <P>
          La cadena de la sombra se genera y se previsualiza en tu navegador. La herramienta no
          hace ninguna petición de red ni guarda nada; al recargar la página vuelve la sombra por
          defecto.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo añado más de una sombra de caja?",
      answer:
        "Pulsa Añadir sombra para añadir otra capa, hasta cinco. La herramienta las escribe como un único valor de box-shadow separado por comas, y la primera sombra de la lista se pinta encima.",
    },
    {
      question: "¿Qué hace la extensión (spread) en box-shadow?",
      answer:
        "La extensión agranda la sombra por todos los lados antes de desenfocarla, y una extensión negativa la encoge. Sin desplazamiento ni desenfoque, la extensión sola dibuja un anillo sólido, como en el preajuste Contorno.",
    },
    {
      question: "¿Cómo uso la sombra en Tailwind CSS?",
      answer:
        "Copia el campo Valor arbitrario de Tailwind, por ejemplo shadow-[0px_0px_0px_3px_rgba(59,_130,_246,_0.5)] para el preajuste Contorno. Los guiones bajos representan espacios y Tailwind los vuelve a convertir al generar el CSS.",
    },
    {
      question: "¿Qué formatos de color puedo escribir para una sombra?",
      answer:
        "Cualquier forma HEX de CSS: #rgb, #rgba, #rrggbb o #rrggbbaa, con o sin el #. Un canal alfa en el código se multiplica por el slider de Opacidad. Los nombres de color y los valores rgb() muestran un error y los campos CSS se quedan vacíos hasta que introduces un código HEX.",
    },
  ],
};
