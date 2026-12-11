import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every color value below is asserted in
// src/tools/__tests__/color-palette-generator-guide.test.tsx, with Math.random
// fixed so the base color is #3B82F6.

export const guide: ToolGuide = {
  heading: "Generador de paletas de colores: aleatorias, complementarias, análogas y monocromáticas",
  features: [
    "Paletas aleatorias de 2 a 10 colores",
    "Paletas complementarias, análogas y monocromáticas a partir de un color base aleatorio",
    "Cada color se muestra en HEX, RGB y HSL",
    "Copia un código HEX o todos, uno por línea",
    "Se ejecuta en tu navegador",
  ],
  body: (
    <>
      <Section title="Genera una paleta de colores">
        <P>
          Elige un <strong>Tipo de paleta</strong> y pulsa <strong>Generar paleta</strong>. Cada
          color aparece como una muestra con su código HEX (en mayúsculas), un valor{" "}
          <C>rgb()</C> y un valor <C>hsl()</C>. El botón redondo junto a un código HEX copia ese
          color, y <strong>Copiar todos los códigos hex</strong> copia todos los códigos HEX de la
          paleta, uno por línea, listos para un archivo de design tokens o una lista de custom
          properties de CSS. Los dos confirman la copia: el botón redondo muestra una marca de
          verificación y Copiar todos los códigos hex pasa a <strong>¡Copiado!</strong> durante dos
          segundos.
        </P>
        <P>
          Cada pulsación parte de un color aleatorio nuevo, así que no puedes fijar un color que
          te guste y volver a sortear el resto. Copia los códigos que quieras conservar antes de
          generar otra vez.
        </P>
        <Table
          caption="Tipos de paleta y cuántos colores genera cada uno"
          head={["Tipo de paleta", "Colores", "Cómo se construyen"]}
          rows={[
            ["Aleatoria", "2 a 10", "Cada color es un valor RGB aleatorio independiente"],
            ["Complementaria", "2", "Un color base aleatorio y el tono opuesto (a 180 grados)"],
            ["Análoga", "3", "Un color base aleatorio y los tonos a 30 grados a cada lado"],
            ["Monocromática", "5", "El color base y otros cuatro niveles de luminosidad de su tono"],
          ]}
        />
        <P>
          <strong>Número de colores (2-10)</strong> solo aparece en Aleatoria y acepta un número
          entero de 2 a 10. Cualquier otra cosa, como 0, 1, 25, 2,5 o un campo vacío, muestra{" "}
          <strong>Introduce un número entero entre 2 y 10.</strong> bajo el campo y desactiva
          Generar paleta hasta que se corrige, para que nunca obtengas una cantidad distinta de la
          que pediste.
        </P>
      </Section>

      <Section title="Cómo funciona cada tipo de paleta">
        <P>
          Los esquemas son rotaciones en la rueda de color HSL, donde el tono es un ángulo de 0 a
          360 grados, y la saturación y la luminosidad son porcentajes. HSL se define en{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/#the-hsl-notation">CSS Color Module Level 4</Ext>
          . Con el mismo color base, <C>#3B82F6</C> (<C>hsl(217, 91%, 60%)</C>), la herramienta
          genera:
        </P>
        <Pre label="Complementaria">{`
#3B82F6  rgb(59, 130, 246)  hsl(217, 91%, 60%)
#F6AF3C  rgb(246, 175, 60)  hsl(37, 91%, 60%)
`}</Pre>
        <Pre label="Análoga">{`
#3B82F6  rgb(59, 130, 246)  hsl(217, 91%, 60%)
#523CF6  rgb(82, 60, 246)   hsl(247, 91%, 60%)
#3CE0F6  rgb(60, 224, 246)  hsl(187, 91%, 60%)
`}</Pre>
        <Pre label="Monocromática">{`
#052861  hsl(217, 91%, 20%)
#0846AA  hsl(217, 91%, 35%)
#0B64F4  hsl(217, 91%, 50%)
#3B82F6  hsl(217, 91%, 60%)
#9EC1FA  hsl(217, 91%, 80%)
`}</Pre>
        <P>
          Complementaria conserva la saturación y la luminosidad y gira el tono 180 grados, de 217
          a 37, así que un azul claro recibe un naranja igual de claro. Análoga conserva la
          saturación y la luminosidad y desplaza el tono +30 y -30 grados.
        </P>
        <P>
          Monocromática conserva el tono y la saturación y parte de pasos fijos de luminosidad del
          20, 35, 50, 65 y 80 por ciento. El color base siempre ocupa el lugar del paso más
          cercano a su propia luminosidad, así que aparece en su propia paleta y los tonos siguen
          ordenados de oscuro a claro. Aquí la base al 60 % sustituye al paso del 65 %.
        </P>
        <P>
          Los colores generados parten de los valores HSL de la base después de redondearlos a
          números enteros. Por eso, al volver a convertirlos a RGB pueden quedar a un paso de una
          rotación matemáticamente exacta, lo que no importa a la vista pero explica pequeñas
          diferencias con otras herramientas. Para ver cualquier código HEX en otro formato, usa
          el <ToolLink id="color-converter" locale="es">convertidor de color</ToolLink>.
        </P>
      </Section>

      <Section title="Errores habituales">
        <List>
          <Item>
            <strong>Aleatoria significa aleatoria.</strong> El modo Aleatoria saca cada canal de{" "}
            <C>Math.random()</C> sin ninguna regla de armonía, así que es una fuente rápida de
            ideas, no un esquema terminado. Usa uno de los otros modos cuando los colores tengan
            que guardar relación entre sí.
          </Item>
          <Item>
            <strong>No se comprueba el contraste.</strong> Los colores vecinos de una paleta
            análoga pueden estar demasiado cerca para poner texto sobre un fondo. Comprueba las
            parejas de texto y fondo con el{" "}
            <Ext href="https://www.w3.org/TR/WCAG22/#contrast-minimum">contraste mínimo de WCAG</Ext>{" "}
            (4,5:1 para texto normal) antes de usarlas.
          </Item>
          <Item>
            <strong>Bases muy oscuras o grises.</strong> Cuando la base tiene poca saturación,
            todos los colores análogos y monocromáticos también quedan cerca del gris, porque la
            saturación se copia sin cambios.
          </Item>
          <Item>
            <strong>La cantidad solo se aplica a Aleatoria.</strong> Los otros modos siempre
            devuelven 2, 3 o 5 colores, diga lo que diga el campo antes de cambiar de modo.
          </Item>
        </List>
      </Section>

      <Section title="Cómo usar los colores">
        <P>
          Copiar todos los códigos hex da líneas simples como <C>#3B82F6</C>, que encajan
          directamente en una lista de custom properties de CSS o en un archivo de tema. A partir
          de ahí, crea un fondo con el{" "}
          <ToolLink id="gradient-generator" locale="es">generador de degradados CSS</ToolLink>, un
          anillo de foco de color con el{" "}
          <ToolLink id="box-shadow-generator" locale="es">generador de box-shadow</ToolLink>, o un
          icono de sitio con los colores de la paleta con el{" "}
          <ToolLink id="favicon-generator" locale="es">generador de favicons</ToolLink>. Para
          partir de colores que ya tienes en una captura de pantalla o un logo, tómalos con el{" "}
          <ToolLink id="image-color-picker" locale="es">selector de color de imágenes</ToolLink>.
        </P>
      </Section>

      <Section title="Privado por defecto">
        <P>
          Las paletas se generan con JavaScript en tu navegador. La herramienta no hace ninguna
          petición de red, no guarda nada y no tiene enlaces para compartir, así que nada sobre
          los colores que generas sale de tu dispositivo.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo genero una paleta de colores?",
      answer:
        "Elige Aleatoria, Complementaria, Análoga o Monocromática en Tipo de paleta y pulsa Generar paleta. Cada color se muestra en HEX, RGB y HSL, y Copiar todos los códigos hex copia toda la paleta con un código por línea.",
    },
    {
      question: "¿Cuántos colores puede tener una paleta?",
      answer:
        "Las paletas aleatorias tienen de 2 a 10 colores, que se fijan en Número de colores. Complementaria siempre da 2 colores, Análoga 3 y Monocromática 5.",
    },
    {
      question: "¿Qué diferencia hay entre colores análogos y monocromáticos?",
      answer:
        "Los colores análogos tienen tonos vecinos, aquí a 30 grados a cada lado de la base, con la misma saturación y luminosidad. Los colores monocromáticos comparten un tono y una saturación y solo se diferencian en la luminosidad: el color base más cuatro de los pasos del 20, 35, 50, 65 y 80 por ciento, con la base sustituyendo al paso más cercano a su propia luminosidad.",
    },
    {
      question: "¿Cómo se calcula el color complementario?",
      answer:
        "El tono se gira 180 grados en la rueda de color HSL mientras la saturación y la luminosidad se mantienen, así que #3B82F6, hsl(217, 91%, 60%), recibe #F6AF3C, hsl(37, 91%, 60%). Cada muestra enseña sus propios valores HEX, RGB y HSL.",
    },
    {
      question: "¿El generador de paletas comprueba el contraste de los colores?",
      answer:
        "No. No mide el contraste entre colores, así que comprueba las parejas de texto y fondo con el mínimo de WCAG de 4,5:1 para texto normal antes de usarlas.",
    },
  ],
};
