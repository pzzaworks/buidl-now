import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The fixed parts of the output below (the classic opening, sentence and paragraph
// lengths, count handling) are asserted in src/tools/__tests__/lorem-ipsum-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generador de Lorem Ipsum: texto de relleno en párrafos, oraciones o palabras",
  features: [
    "Genera texto de relleno en párrafos, oraciones o palabras",
    "Elige cuántos generar, de 1 a 100",
    "Inicio clásico opcional: Lorem ipsum dolor sit amet",
    "Copia el texto generado con un clic",
    "Funciona en tu navegador",
  ],
  body: (
    <>
      <Section title="Genera texto de relleno">
        <P>
          Indica una <strong>Cantidad</strong>, elige un <strong>Tipo</strong> (
          <strong>Párrafos</strong>, <strong>Oraciones</strong> o <strong>Palabras</strong>) y
          pulsa <strong>Generar Lorem Ipsum</strong>. El resultado aparece en{" "}
          <strong>Texto generado</strong> con un botón para copiar. La página se abre con 3
          párrafos seleccionados y la opción{" "}
          <strong>Empezar con &quot;Lorem ipsum dolor sit amet&quot;</strong> marcada, así que con
          un solo clic obtienes tres párrafos que empiezan de la forma conocida.
        </P>
        <P>
          Cada pulsación genera un texto nuevo. Las palabras se eligen al azar del vocabulario del
          pasaje clásico (62 palabras latinas como <C>dolor</C>, <C>tempor</C> y{" "}
          <C>exercitation</C>), de modo que el resultado parece Lorem Ipsum pero no repite el
          pasaje original palabra por palabra.
        </P>
      </Section>

      <Section title="Párrafos, oraciones y palabras">
        <Table
          caption="Qué produce cada tipo"
          head={["Tipo", "Qué indica la cantidad", "Forma del resultado"]}
          rows={[
            [
              "Párrafos",
              "Número de párrafos",
              "De 3 a 6 oraciones cada uno, párrafos separados por una línea en blanco",
            ],
            [
              "Oraciones",
              "Número de oraciones",
              "De 5 a 14 palabras cada una, primera palabra en mayúscula, terminadas en punto y unidas por un espacio",
            ],
            [
              "Palabras",
              "Número de palabras",
              "Palabras separadas por espacios, la primera en mayúscula y un punto al final",
            ],
          ]}
        />
        <P>
          Las oraciones aleatorias no llevan comas, y la misma palabra puede aparecer dos veces
          seguidas. Eso no importa para revisar un diseño, pero significa que, vista de cerca, el
          texto no parecerá prosa real.
        </P>
      </Section>

      <Section title="El inicio clásico">
        <P>
          Con <strong>Empezar con &quot;Lorem ipsum dolor sit amet&quot;</strong> marcada, el
          resultado empieza con la conocida primera oración. Cuánto de ella obtienes depende del
          tipo:
        </P>
        <List>
          <Item>
            <strong>Oraciones</strong>: la primera oración es siempre{" "}
            <C>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</C> y el resto son
            aleatorias. Con una cantidad de 1 obtienes exactamente esa oración.
          </Item>
          <Item>
            <strong>Párrafos</strong>: el primer párrafo empieza con la misma oración, seguida de
            tres oraciones aleatorias. Los párrafos siguientes son totalmente aleatorios.
          </Item>
          <Item>
            <strong>Palabras</strong>: las cinco primeras palabras salen del inicio y se recortan
            según la cantidad, así que 3 palabras dan <C>Lorem ipsum dolor.</C> y 5 palabras dan{" "}
            <C>Lorem ipsum dolor sit amet.</C> A partir de 6 palabras, tras la coma de la oración
            original siguen palabras aleatorias:
          </Item>
        </List>
        <Pre label="Palabras, cantidad 7 (las dos últimas palabras son aleatorias)">{`Lorem ipsum dolor sit amet, lorem lorem.`}</Pre>
        <P>
          Desmarca la opción para obtener texto aleatorio desde la primera palabra, algo útil
          cuando varios textos de relleno de una misma página no deben empezar todos igual.
        </P>
      </Section>

      <Section title="Límites de la cantidad">
        <P>
          La cantidad debe ser un número entero de 1 a 100. Un campo vacío, <C>0</C>, un número
          negativo, un decimal como <C>2.5</C> o un número mayor que 100 escrito a mano muestra{" "}
          <strong>Introduce un número entero entre 1 y 100.</strong> bajo el campo, y no se
          genera texto. Para más de 100 párrafos, genera dos veces y combina los resultados.
        </P>
      </Section>

      <Section title="De dónde viene Lorem Ipsum">
        <P>
          Lorem Ipsum es latín desordenado tomado de <em>De finibus bonorum et malorum</em> de
          Cicerón (45 a. C.). Se difundió como texto de relleno con las hojas de transferencia
          Letraset en los años sesenta y después con el software de autoedición, y sigue siendo
          el texto de relleno por defecto en muchas herramientas de diseño. Como no se puede leer,
          la gente juzga la tipografía y la maquetación en lugar del contenido. Consulta{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lorem_ipsum">Lorem ipsum en Wikipedia</Ext>{" "}
          para conocer la historia y el pasaje original.
        </P>
        <P>
          El texto de relleno tiene sus límites. El texto real suele ser más largo o más corto,
          usa palabras más largas en algunos idiomas y contiene encabezados, listas y enlaces.
          Antes del lanzamiento, sustituye todo el texto de relleno: dejar Lorem Ipsum en una
          página publicada es un error habitual, y los lectores de pantalla lo leen en voz alta
          como un sinsentido.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            Comprueba la longitud, el número de palabras y el tiempo de lectura de tu texto de
            relleno o de tu texto real con el{" "}
            <ToolLink id="text-analyzer" locale="es">
              analizador de texto
            </ToolLink>
            .
          </Item>
          <Item>
            Recorta un texto a un número fijo de caracteres con el{" "}
            <ToolLink id="string-truncator" locale="es">
              truncador de cadenas
            </ToolLink>
            .
          </Item>
          <Item>
            Si necesitas identificadores aleatorios o cadenas de prueba en lugar de prosa, usa el{" "}
            <ToolLink id="random-string-generator" locale="es">
              generador de cadenas aleatorias
            </ToolLink>
            .
          </Item>
          <Item>
            Pega el texto en un borrador de Markdown y revisa el resultado con la{" "}
            <ToolLink id="markdown-preview" locale="es">
              vista previa de Markdown
            </ToolLink>
            .
          </Item>
        </List>
      </Section>

      <Section title="Privado por defecto">
        <P>
          El texto se genera en tu navegador con <C>Math.random()</C> de JavaScript. No se envía
          nada a ningún servidor ni se guarda. <C>Math.random()</C> sirve para texto de relleno,
          pero no para nada secreto, como contraseñas o claves.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo genero texto Lorem Ipsum?",
      answer:
        "Introduce una cantidad, elige Párrafos, Oraciones o Palabras y pulsa Generar Lorem Ipsum. El texto aparece en Texto generado con un botón para copiar. Pulsa el botón otra vez para obtener una nueva versión aleatoria.",
    },
    {
      question: "¿Qué longitud tiene un párrafo generado?",
      answer:
        "Cada párrafo aleatorio tiene de 3 a 6 oraciones, y cada oración tiene de 5 a 14 palabras. El primer párrafo con el inicio clásico tiene 4 oraciones: Lorem ipsum dolor sit amet, consectetur adipiscing elit. seguida de tres aleatorias.",
    },
    {
      question: "¿Puedo obtener un texto que no empiece por Lorem ipsum?",
      answer:
        "Sí. Desmarca Empezar con \"Lorem ipsum dolor sit amet\" antes de generar, y el resultado será aleatorio desde la primera palabra.",
    },
    {
      question: "¿Qué significa Lorem Ipsum?",
      answer:
        "Es latín desordenado de De finibus bonorum et malorum de Cicerón, escrito en el 45 a. C. La mayoría de las palabras son latinas, algunas recortadas, y el texto generado no tiene significado, que es justo la idea: quien lee se fija en el diseño en lugar de en el contenido.",
    },
  ],
};
