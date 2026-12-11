import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result shown below is asserted against compareLists in
// src/tools/__tests__/list-comparer.test.tsx.

export const guide: ToolGuide = {
  heading: "Comparador de listas: encuentra las diferencias entre dos listas",
  features: [
    "Elementos que solo están en la lista 1, solo en la lista 2 y en ambas listas",
    "Un elemento por línea, sin los espacios de los extremos y sin tener en cuenta las líneas vacías",
    "Los duplicados aparecen una sola vez en cada resultado",
    "Número de elementos de cada resultado",
    "Copia de cada resultado con un clic",
    "Se ejecuta en tu navegador",
  ],
  body: (
    <>
      <Section title="Compara dos listas">
        <P>
          Pega una lista en <strong>Lista 1</strong> y otra en <strong>Lista 2</strong>, un
          elemento por línea, y pulsa <strong>Comparar listas</strong>. Obtienes tres resultados,
          cada uno con su número de elementos y un botón de copiar:{" "}
          <strong>Solo en la Lista 1</strong>, <strong>Solo en la Lista 2</strong> y{" "}
          <strong>En ambas listas</strong>.
        </P>
        <P>Las reglas son sencillas y exactas:</P>
        <List>
          <Item>
            Cada línea es un elemento. Los espacios y tabuladores al principio y al final de una
            línea se recortan.
          </Item>
          <Item>Las líneas vacías se ignoran.</Item>
          <Item>
            La coincidencia es exacta y distingue mayúsculas y minúsculas: <C>Bob@example.com</C>{" "}
            y <C>bob@example.com</C> son elementos distintos.
          </Item>
          <Item>
            Los duplicados se eliminan de los resultados. Cada resultado incluye un elemento una
            sola vez, en el orden en que aparece por primera vez en su lista (En ambas listas sigue
            el orden de la lista 1).
          </Item>
        </List>
        <P>
          La comparación se ejecuta en tu navegador; la herramienta no envía ni guarda tus listas.
        </P>
      </Section>

      <Section title="Cómo comparar dos listas en 3 pasos">
        <List ordered>
          <Item>Pega la primera lista en Lista 1, un elemento por línea.</Item>
          <Item>Pega la segunda lista en Lista 2.</Item>
          <Item>
            Pulsa <strong>Comparar listas</strong> y copia el resultado que necesites con el icono
            de copiar junto a su título. <strong>Restablecer</strong> borra las dos listas.
          </Item>
        </List>
      </Section>

      <Section title="Solo en la lista 1, solo en la lista 2, en ambas">
        <P>
          Los tres resultados son operaciones básicas de conjuntos. Si A es la lista 1 y B la
          lista 2, <strong>Solo en la Lista 1</strong> es la diferencia A menos B,{" "}
          <strong>Solo en la Lista 2</strong> es B menos A, y <strong>En ambas listas</strong> es la
          intersección de A y B. Los dos resultados «solo» juntos forman la diferencia simétrica:
          todos los elementos que están exactamente en una de las listas.
        </P>
        <Pre label="Ejemplo">{`
List 1: apple, banana, orange   (one per line)
List 2: banana, grape, orange

Only in List 1 (1): apple
Only in List 2 (1): grape
In Both Lists (2):  banana, orange
`}</Pre>
        <P>
          En un diagrama de Venn, <C>apple</C> está solo en el círculo de la izquierda,{" "}
          <C>grape</C> solo en el de la derecha, y <C>banana</C> y <C>orange</C> en la zona en
          común.
        </P>
      </Section>

      <Section title="Usos habituales">
        <P>
          Tareas típicas: averiguar qué suscriptores de la newsletter faltan en una exportación del
          CRM, qué SKU están en el informe del almacén pero no en la tienda, o qué nombres de
          usuario entraron en un grupo o lo dejaron entre dos exportaciones. Aquí tienes una lista
          de correos con el desorden de siempre, un espacio de más, una repetición y distintas
          mayúsculas:
        </P>
        <Pre label="Listas de correos">{`
List 1:
alice@example.com
Bob@example.com
  alice@example.com
carol@example.com

List 2:
bob@example.com
carol@example.com
dave@example.com

Only in List 1 (2): alice@example.com, Bob@example.com
Only in List 2 (2): bob@example.com, dave@example.com
In Both Lists (1):  carol@example.com
`}</Pre>
        <P>
          El duplicado con sangría de <C>alice@example.com</C> se recorta y aparece una sola vez,
          pero <C>Bob@example.com</C> y <C>bob@example.com</C> no coinciden porque cambian las
          mayúsculas. Consulta los consejos de abajo para solucionarlo.
        </P>
        <SubSection title="Comparar columnas de Excel o Google Sheets">
          <P>
            Selecciona una columna de tu hoja de cálculo, cópiala y pégala en Lista 1; haz lo mismo
            con la otra columna para Lista 2. Cada celda llega en su propia línea, y los finales de
            línea de Windows no dan problemas porque cada línea se recorta. Copia las columnas de
            una en una: si copias varias, cada fila se pega como una línea con tabuladores entre
            las celdas, y toda la fila se convierte en un único elemento.
          </P>
        </SubSection>
        <SubSection title="Comparar listas de direcciones de wallets">
          <P>
            Comparar una allowlist con los holders de un token o con quienes reclamaron un airdrop
            funciona igual, con una salvedad. Las direcciones de Ethereum se escriben a menudo en el
            formato de{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-55">checksum EIP-55</Ext>, que mezcla
            mayúsculas y minúsculas, mientras que muchas exportaciones usan minúsculas.{" "}
            <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C> y su forma en minúsculas son la misma
            dirección pero un texto distinto, así que no coinciden. Convierte antes las dos listas
            a minúsculas con el{" "}
            <ToolLink id="case-converter" locale="es">
              conversor de mayúsculas y minúsculas
            </ToolLink>
            . Para comprobar u obtener la forma con checksum de una dirección concreta, usa la{" "}
            <ToolLink id="address-checksum" locale="es">
              herramienta de checksum de direcciones
            </ToolLink>
            .
          </P>
        </SubSection>
      </Section>

      <Section title="Consejos para obtener resultados limpios">
        <Table
          caption="Problemas habituales y soluciones"
          head={["Problema", "Solución"]}
          rows={[
            [
              "El mismo elemento con distintas mayúsculas",
              <>
                <ToolLink id="case-converter" locale="es">
                  Normaliza las mayúsculas
                </ToolLink>{" "}
                de las dos listas primero
              </>,
            ],
            [
              "Lista separada por comas en una sola línea",
              "Sustituye antes cada coma por un salto de línea en tu editor; una línea entera cuenta como un elemento",
            ],
            [
              "Necesitas los resultados en orden alfabético",
              <>
                Pega el resultado en el{" "}
                <ToolLink id="line-sorter" locale="es">
                  ordenador de líneas
                </ToolLink>
              </>,
            ],
            [
              "Duplicados dentro de una misma lista",
              <>
                Los resultados ya vienen sin duplicados; para limpiar una sola lista, usa{" "}
                <ToolLink id="remove-duplicates" locale="es">
                  eliminar duplicados
                </ToolLink>
              </>,
            ],
          ]}
        />
        <P>
          Solo se recortan los espacios de los extremos de una línea. Los espacios dentro de un
          elemento siguen contando, así que <C>New  York</C> con dos espacios no coincide con{" "}
          <C>New York</C>.
        </P>
      </Section>

      <Section title="Comparar listas frente a comparar textos">
        <P>
          La comparación de listas ignora el orden y la posición: solo pregunta si un elemento
          existe en la otra lista. Es lo que necesitas para conjuntos de cosas como correos, ID o
          direcciones. Cuando el orden importa, por ejemplo en dos versiones de un documento, un
          contrato o un archivo de configuración, usa la{" "}
          <ToolLink id="text-comparer" locale="es">
            herramienta para comparar textos en los que importa el orden
          </ToolLink>
          , que resalta en su sitio las palabras o caracteres añadidos y eliminados.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo comparo dos listas y encuentro las diferencias?",
      answer:
        "Pega cada lista en su cuadro, un elemento por línea, y pulsa Comparar listas. Solo en la Lista 1 y Solo en la Lista 2 muestran los elementos que faltan en la otra lista, cada uno con su número de elementos y un botón de copiar.",
    },
    {
      question: "¿Cómo encuentro los elementos que están en las dos listas?",
      answer:
        "Cuando pulsas Comparar listas, el resultado En ambas listas muestra todos los elementos que aparecen en las dos listas, una vez cada uno, en el orden de la lista 1. Es la intersección de las dos listas.",
    },
    {
      question: "¿La comparación distingue mayúsculas y minúsculas?",
      answer:
        "Sí. Los elementos deben coincidir exactamente, así que Apple y apple son distintos. Si las mayúsculas no deberían importar, convierte antes las dos listas a las mismas mayúsculas o minúsculas con el conversor de mayúsculas y minúsculas.",
    },
    {
      question: "¿Puedo comparar listas separadas por comas?",
      answer:
        "No directamente: cada línea es un elemento, así que una línea separada por comas se trata como un único elemento. Sustituye antes las comas por saltos de línea, por ejemplo con buscar y reemplazar en tu editor.",
    },
    {
      question: "¿Cómo comparo dos columnas de Excel online?",
      answer:
        "Copia una columna de Excel o Google Sheets y pégala en Lista 1; luego pega la otra columna en Lista 2 y pulsa Comparar listas. Cada celda se convierte en una línea; copia las columnas de una en una, porque una fila con varias columnas se trata como un único elemento.",
    },
    {
      question: "¿Se eliminan los duplicados?",
      answer:
        "Sí, en los resultados. Si un elemento aparece varias veces en una lista, se incluye una sola vez en el resultado al que pertenece. Tu entrada no se modifica.",
    },
  ],
};
