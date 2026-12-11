import type { ToolGuide } from "@/guides/types";
import { C, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { wordFrequencySample } from "@/guides/en/word-frequency";

// The sample text and every count and percentage below are asserted in
// src/tools/__tests__/word-frequency-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Contador de frecuencia de palabras",
  features: [
    "Cuenta cuántas veces aparece cada palabra mientras escribes",
    "Lista ordenada con recuentos, porcentajes y barras",
    "Filtro opcional de 119 stop words comunes del inglés",
    "Sin distinguir mayúsculas por defecto, con opción para distinguirlas",
    "Filtro de longitud mínima de palabra",
    "Funciona con letras con tilde y con cualquier escritura",
    "Muestra de 1 a 500 de las palabras más frecuentes",
  ],
  body: (
    <>
      <Section title="Cuenta la frecuencia de las palabras">
        <P>
          Pega texto en <strong>Entrada de texto</strong>. Los recuentos se actualizan mientras
          escribes. Dos cuadros muestran <strong>Total de palabras</strong> y{" "}
          <strong>Palabras únicas</strong>, y la lista <strong>Frecuencia de palabras</strong>{" "}
          ordena las palabras de más a menos frecuente, cada una con su recuento, su porcentaje
          sobre el total y una barra proporcional a la palabra más frecuente.
        </P>
        <P>Cuatro ajustes determinan el resultado:</P>
        <List>
          <Item>
            <strong>Mostrar las N palabras principales</strong>: cuántas filas se listan, 25 por
            defecto, hasta 500. Los totales de arriba siempre cubren todas las palabras.
          </Item>
          <Item>
            <strong>Longitud mínima de palabra</strong>: omite las palabras más cortas que este
            valor, 1 por defecto.
          </Item>
          <Item>
            <strong>Ignorar palabras comunes (the, and, is, etc.)</strong>, activada por defecto:
            deja fuera 119 stop words comunes del inglés.
          </Item>
          <Item>
            <strong>Distinguir mayúsculas y minúsculas</strong>, desactivada por defecto: si está
            desactivada, <C>Cat</C> y <C>cat</C> se cuentan juntas y se listan en minúsculas. Si
            está activada, se cuentan por separado y se listan tal como están escritas.
          </Item>
        </List>
      </Section>

      <Section title="Un ejemplo práctico">
        <Pre label="Texto">{wordFrequencySample}</Pre>
        <P>Con los ajustes por defecto, da 16 palabras en total y 12 palabras únicas:</P>
        <Table
          caption="Palabras más frecuentes con los ajustes por defecto"
          head={["Puesto", "Palabra", "Recuento", "Porcentaje"]}
          rows={[
            ["1", <C key="w">cat</C>, "2", "12.5%"],
            ["2", <C key="w">hat</C>, "2", "12.5%"],
            ["3", <C key="w">cats</C>, "2", "12.5%"],
            ["4", <C key="w">42</C>, "2", "12.5%"],
            ["5", <C key="w">sat</C>, "1", "6.3%"],
            ["6", <C key="w">mat</C>, "1", "6.3%"],
            ["7", <C key="w">cat&apos;s</C>, "1", "6.3%"],
          ]}
        />
        <P>Esto muestra algunas cosas sobre cómo se cuentan las palabras:</P>
        <List>
          <Item>
            <strong>Los porcentajes son sobre las palabras contadas.</strong> Primero se quitan
            las stop words, así que 2 de 16 es un 12,5 %. Desmarca la opción de stop words y{" "}
            <C>the</C> pasa al primer puesto con 5 de 26 palabras, un 19,2 %.
          </Item>
          <Item>
            <strong>Los empates mantienen el orden de primera aparición.</strong> <C>cat</C>,{" "}
            <C>hat</C>, <C>cats</C> y <C>42</C> aparecen dos veces cada una y se listan en el
            orden en que aparecen por primera vez.
          </Item>
          <Item>
            <strong>No hay stemming.</strong> <C>cat</C>, <C>cats</C> y <C>cat&apos;s</C> son
            tres palabras distintas, y lo mismo pasa con <C>hat</C> y <C>hats</C>.
          </Item>
          <Item>
            <strong>Los números cuentan como palabras</strong>, así que <C>42</C> aparece en la
            lista. Sube Longitud mínima de palabra a 4 y solo quedan <C>cats</C> (2),{" "}
            <C>cat&apos;s</C>, <C>cat-lovers</C>, <C>rule</C> y <C>hats</C>: 6 palabras, 5
            únicas.
          </Item>
        </List>
      </Section>

      <Section title="Cómo se separan las palabras">
        <P>
          Las palabras se detectan con la segmentación de palabras Unicode, las mismas reglas que
          usan los navegadores para seleccionar una palabra con doble clic. Las letras y los
          dígitos de cualquier escritura forman parte de una palabra, y el resto es un separador.
          Como resultado:
        </P>
        <List>
          <Item>
            Las contracciones y los posesivos se mantienen enteros: <C>cat&apos;s</C>,{" "}
            <C>don&apos;t</C>.
          </Item>
          <Item>
            Las palabras compuestas con guion se mantienen enteras: <C>Cat-lovers</C> es una sola
            palabra, listada como <C>cat-lovers</C>.
          </Item>
          <Item>
            Los signos de puntuación como comas, puntos, dos puntos y comillas dobles nunca se
            quedan pegados a una palabra.
          </Item>
          <Item>
            <strong>Las letras con tilde y otras escrituras forman parte de la palabra.</strong>{" "}
            <C>Café naïve résumé café</C> da <C>café</C> (2), <C>naïve</C> y <C>résumé</C>, y{" "}
            <C>Привет мир, привет</C> da <C>привет</C> (2) y <C>мир</C>. Un acento escrito como
            marca combinable separada cuenta como la misma palabra que la letra precompuesta.
          </Item>
        </List>
      </Section>

      <Section title="Stop words y mayúsculas">
        <P>
          Las stop words son palabras cortas y frecuentes como artículos, pronombres,
          preposiciones y verbos auxiliares (<C>the</C>, <C>and</C>, <C>is</C>, <C>of</C>,{" "}
          <C>you</C>, <C>would</C>). Filtrarlas hace que las palabras temáticas de un texto suban
          arriba, que suele ser lo que buscas para revisar palabras clave y analizar contenido.
          La lista solo está en inglés.
        </P>
        <P>
          Las stop words se comparan sin distinguir mayúsculas, incluso con{" "}
          <strong>Distinguir mayúsculas y minúsculas</strong> activada, así que un <C>The</C> con
          mayúscula al principio de una frase se filtra igual que <C>the</C>. En el ejemplo de
          arriba, el modo que distingue mayúsculas sigue contando 16 palabras, 12 únicas; la
          única diferencia es que <C>Cat-lovers</C> conserva su mayúscula. Activa la distinción
          de mayúsculas cuando necesites diferenciar nombres o siglas de palabras normales.
        </P>
      </Section>

      <Section title="Para qué usarlo">
        <List>
          <Item>Detectar palabras repetidas en exceso en un borrador, un README o unas notas de versión.</Item>
          <Item>Comprobar qué términos destaca realmente una landing page o un artículo.</Item>
          <Item>
            Encontrar los valores más frecuentes de una columna pegada, como códigos de estado,
            etiquetas o nombres de eventos.
          </Item>
        </List>
        <P>
          Todo se ejecuta en tu navegador mientras escribes; el texto no se envía a ningún sitio
          ni se guarda.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            <ToolLink id="text-analyzer" locale="es">Analizador de texto</ToolLink> para contar
            caracteres, palabras, oraciones y líneas.
          </Item>
          <Item>
            <ToolLink id="remove-duplicates" locale="es">Eliminar líneas duplicadas</ToolLink>{" "}
            para obtener los valores distintos de una lista.
          </Item>
          <Item>
            <ToolLink id="line-sorter" locale="es">Ordenar líneas</ToolLink> de la A a la Z o de
            la Z a la A.
          </Item>
          <Item>
            <ToolLink id="case-converter" locale="es">Convertir mayúsculas y minúsculas</ToolLink>{" "}
            antes de contar, si quieres recuentos que distingan mayúsculas sobre un texto con un
            uso coherente de ellas.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo cuento cuántas veces aparece cada palabra?",
      answer:
        "Pega el texto en la entrada. La herramienta lista cada palabra con su recuento y su porcentaje sobre el total, de la más frecuente a la menos, y se actualiza mientras escribes.",
    },
    {
      question: "¿Qué son las stop words?",
      answer:
        "Las stop words son palabras muy comunes como the, and, is y of. Con Ignorar palabras comunes activada, 119 stop words del inglés quedan fuera de los recuentos y porcentajes para que destaquen las palabras con significado.",
    },
    {
      question: "¿Se cuentan cat y cats como la misma palabra?",
      answer:
        "No. La herramienta no aplica stemming, así que las formas en singular y plural, los posesivos como cat's y otras variantes se cuentan por separado.",
    },
    {
      question: "¿El contador de palabras funciona con letras con tilde?",
      answer:
        "Sí. Las palabras se detectan con la segmentación de palabras Unicode, así que café, naïve y las palabras en cirílico, griego u otras escrituras se cuentan enteras. La lista de stop words solo está en inglés.",
    },
  ],
};
