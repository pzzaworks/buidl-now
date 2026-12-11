import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every diff shown below is asserted against computeWordDiff / computeCharDiff
// in src/tools/__tests__/text-comparer.test.tsx.

export const guide: ToolGuide = {
  heading: "Comparar textos: encuentra las diferencias entre dos textos",
  features: [
    "Diff por palabras para prosa, correos y contratos",
    "Diff por caracteres para IDs, hashes y erratas de una letra",
    "Texto añadido resaltado en verde, texto eliminado en rojo y tachado",
    "Contadores de adiciones, eliminaciones y partes sin cambios",
    "Se ejecuta en tu navegador, sin necesidad de cuenta",
  ],
  body: (
    <>
      <Section title="Compara dos textos online">
        <P>
          Pega el texto original en el primer cuadro (<strong>Texto original</strong>) y la
          versión modificada en el segundo (<strong>Texto modificado</strong>), elige{" "}
          <strong>Nivel de palabra</strong> o <strong>Nivel de carácter</strong> y pulsa{" "}
          <strong>Comparar textos</strong>. El resultado muestra las dos versiones fusionadas en
          una: el texto añadido en verde, el eliminado en rojo y tachado, y el resto sin cambios.
          Encima, tres contadores indican el número de adiciones, eliminaciones y partes sin
          cambios.
        </P>
        <P>
          Es gratis, no necesita cuenta y la comparación se ejecuta en tu navegador: la
          herramienta no envía ni guarda los textos que pegas.
        </P>
      </Section>

      <Section title="Cómo comparar dos textos">
        <List ordered>
          <Item>Pega el texto original en <strong>Texto original</strong>.</Item>
          <Item>Pega el texto modificado en <strong>Texto modificado</strong>.</Item>
          <Item>
            Elige <strong>Nivel de palabra</strong> (el predeterminado) o{" "}
            <strong>Nivel de carácter</strong>.
          </Item>
          <Item>
            Pulsa <strong>Comparar textos</strong>. Si cambias de modo después, vuelve a pulsarlo
            para recalcular.
          </Item>
          <Item>
            Lee el cuadro <strong>Diferencias</strong> (verde para lo añadido, rojo tachado para
            lo eliminado) y los contadores <strong>Adiciones:</strong>,{" "}
            <strong>Eliminaciones:</strong> y <strong>Sin cambios:</strong>.
          </Item>
        </List>
      </Section>

      <Section title="Diff por palabras, por caracteres o por líneas: cuál usar">
        <P>
          El modo decide qué cuenta como una unidad de cambio. Elige el que encaje con la
          estructura de tu texto:
        </P>
        <Table
          caption="Modos de diff y para qué sirve mejor cada uno"
          head={["Modo", "Ideal para", "Ejemplo"]}
          rows={[
            ["Palabra (esta herramienta)", "Prosa, correos, contratos, notas de versión", <C key="w">brown fox</C>],
            ["Carácter (esta herramienta)", "IDs, hashes, erratas de una letra, ortografía", <C key="c">0042 vs 0043</C>],
            [
              <ToolLink key="l" id="diff-viewer" locale="es">Línea (Visor de diferencias)</ToolLink>,
              "Código fuente, archivos de configuración, CSV, JSON formateado",
              <C key="l2">one changed line</C>,
            ],
          ]}
        />
        <SubSection title="Modo palabra">
          <P>
            El modo palabra divide el texto en palabras y tramos de espacios en blanco y compara
            esos tokens. Una palabra cambiada se muestra como la palabra antigua eliminada y la
            nueva añadida, que es como la gente lee las correcciones en una frase. La puntuación
            queda pegada a su palabra, así que <C>grey.</C> y <C>gray.</C> son dos palabras
            distintas.
          </P>
        </SubSection>
        <SubSection title="Modo carácter">
          <P>
            El modo carácter compara un carácter cada vez. Úsalo cuando el cambio está dentro de
            una palabra: una errata, un dígito en un número de factura, una letra en un hash o en
            una dirección. Con frases enteras puede resultar ruidoso, porque también empareja
            letras sueltas que dos palabras distintas tienen en común por casualidad.
          </P>
        </SubSection>
        <SubSection title="Modo línea (Visor de diferencias)">
          <P>
            Esta herramienta no tiene modo línea. Para código y archivos de configuración usa el{" "}
            <ToolLink id="diff-viewer" locale="es">diff línea a línea con números de línea</ToolLink>:
            marca cada línea como añadida (+) o eliminada (-) y numera las líneas de ambas
            versiones, que es lo que necesitas cuando un archivo tiene cientos de líneas y solo han
            cambiado unas pocas.
          </P>
        </SubSection>
      </Section>

      <Section title="Cómo leer el resultado">
        <P>
          El texto verde solo existe en la versión modificada (una adición). El texto rojo y
          tachado solo existe en la original (una eliminación). Todo lo demás no ha cambiado y
          aparece una sola vez. Cuando se sustituye una palabra, primero se muestra la eliminada y
          después la añadida.
        </P>
        <P>
          Aquí tienes un ejemplo práctico en modo palabra. Abajo, <C>[-x-]</C> representa texto
          rojo tachado y <C>{"{+x+}"}</C> texto verde:
        </P>
        <Pre label="Modo palabra">{`
Original: The quick brown fox jumps over the lazy dog.
Modified: The quick red fox jumped over the lazy dog.

Result:   The quick [-brown-]{+red+} fox [-jumps-]{+jumped+} over the lazy dog.
Counters: Additions: 2  Deletions: 2  Unchanged: 15
`}</Pre>
        <P>
          Los contadores cuentan partes, no líneas ni caracteres de texto. En modo palabra una
          parte es una palabra o un tramo de espacios en blanco, así que las 15 partes sin cambios
          son 7 palabras más los 8 espacios entre ellas. En modo carácter cada carácter es una
          parte. El mismo par corto muestra la diferencia entre los modos:
        </P>
        <Pre label="Palabra frente a carácter">{`
Original: The colour is grey.
Modified: The color is gray.

Word:      The [-colour-]{+color+} is [-grey.-]{+gray.+}
Character: The colo[-u-]r is gr[-e-]{+a+}y.
`}</Pre>
        <P>
          El modo palabra informa de dos palabras sustituidas (2 adiciones, 2 eliminaciones). El
          modo carácter señala las letras exactas: una <C>u</C> eliminada y una <C>e</C>{" "}
          sustituida por <C>a</C> (1 adición, 2 eliminaciones). Para un ID como{" "}
          <C>INV-2024-0042</C> frente a <C>INV-2024-0043</C>, el modo carácter muestra{" "}
          <C>INV-2024-004[-2-]{"{+3+}"}</C>.
        </P>
      </Section>

      <Section title="Compara archivos, listas, código y páginas web">
        <SubSection title="Dos archivos de texto">
          <P>
            La herramienta no abre archivos. Abre cada archivo en un editor, copia su contenido y
            pégalo en los dos cuadros. Funciona con cualquier formato de texto plano: .txt, .md,
            .csv, logs, subtítulos. Los documentos de Word o PDF necesitan que primero copies su
            texto.
          </P>
        </SubSection>
        <SubSection title="Dos listas (el orden no importa)">
          <P>
            Un diff de texto tiene en cuenta el orden: los mismos elementos en otro orden aparecen
            como cambios. Para saber qué correos, SKU o direcciones faltan en una lista, usa mejor{" "}
            <ToolLink id="list-comparer" locale="es">comparar dos listas</ToolLink>. Devuelve los
            elementos que están solo en la lista 1, solo en la lista 2 y en ambas.
          </P>
        </SubSection>
        <SubSection title="Código y archivos de configuración">
          <P>
            El código se organiza en líneas, así que un diff por líneas es más fácil de revisar.
            Usa el <ToolLink id="diff-viewer" locale="es">Visor de diferencias</ToolLink>. Para
            contratos inteligentes compilados, el{" "}
            <ToolLink id="bytecode-differ" locale="es">Comparador de bytecode</ToolLink> compara
            bytecode de la EVM y separa los metadatos del compilador al final, que a menudo
            difieren aunque la lógica sea la misma.
          </P>
        </SubSection>
        <SubSection title="Dos páginas web">
          <P>
            La herramienta no descarga URLs. Copia el texto visible de cada página (o su código
            fuente, si te interesa el marcado) y pega las dos versiones. Copiar el código fuente
            de dos despliegues es una forma rápida de detectar una etiqueta meta o un script que
            ha cambiado.
          </P>
        </SubSection>
        <SubSection title="JSON y XML">
          <P>
            Dos documentos JSON o XML con los mismos datos pueden diferir solo en espacios y
            saltos de línea. Pásalos antes por el{" "}
            <ToolLink id="json-formatter" locale="es">formateador JSON</ToolLink> o el{" "}
            <ToolLink id="xml-formatter" locale="es">formateador XML</ToolLink> para que compartan
            el mismo formato, y luego compara la salida formateada, idealmente línea a línea en el
            Visor de diferencias.
          </P>
        </SubSection>
      </Section>

      <Section title="Privado por diseño: se procesa en tu navegador">
        <P>
          La comparación es JavaScript normal que se ejecuta en la página. La herramienta no hace
          ninguna petición de red con tu texto, no lo guarda y no crea enlaces para compartir, así
          que los borradores, contratos o datos de clientes que pegues no se envían ni se
          almacenan. No hay inicio de sesión ni nada que instalar. Al cerrar o recargar la
          pestaña se vacían los dos cuadros.
        </P>
      </Section>

      <Section title="Cómo funciona la comparación">
        <P>
          La herramienta calcula la{" "}
          <Ext href="https://en.wikipedia.org/wiki/Longest_common_subsequence_problem">
            subsecuencia común más larga
          </Ext>{" "}
          (LCS) de las dos listas de tokens: palabras y tramos de espacios en modo palabra,
          caracteres en modo carácter. Los tokens de esa subsecuencia común no han cambiado. Los
          tokens del original que no están en ella son eliminaciones, y los tokens del texto
          modificado que no están en ella son adiciones. Es la misma idea en la que se basa la
          clásica utilidad <Ext href="https://en.wikipedia.org/wiki/Diff">diff</Ext>, aplicada a
          palabras o caracteres en lugar de líneas. La coincidencia es exacta, así que las
          mayúsculas y los espacios cuentan.
        </P>
      </Section>

      <Section title="Límites que conviene conocer">
        <List>
          <Item>
            <strong>Tamaño.</strong> La LCS rellena una tabla con una celda por cada par de
            tokens, así que el trabajo crece con el producto de las dos longitudes. Dos textos de
            5,000 caracteres en modo carácter suponen unos 25 millones de celdas. Unas cuantas
            páginas de texto no dan problema; las entradas muy grandes se vuelven lentas y pueden
            congelar la pestaña. El modo palabra admite textos más largos que el modo carácter.
          </Item>
          <Item>
            <strong>Sin opciones para ignorar.</strong> No hay interruptor para ignorar mayúsculas
            ni espacios en blanco: <C>Hello</C> y <C>hello</C> son distintos, y también lo son uno
            y dos espacios. Normaliza antes los dos textos con el{" "}
            <ToolLink id="case-converter" locale="es">convertidor de mayúsculas y minúsculas</ToolLink>{" "}
            o el{" "}
            <ToolLink id="whitespace-remover" locale="es">eliminador de espacios en blanco</ToolLink>.
          </Item>
          <Item>
            <strong>Sin fusión ni guardado.</strong> La herramienta muestra diferencias; no
            fusiona versiones, no guarda historial ni crea enlaces a una comparación.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo comparo dos textos online?",
      answer:
        "Pega el original en Texto original y la versión modificada en Texto modificado, elige Nivel de palabra o Nivel de carácter y pulsa Comparar textos. El texto añadido se muestra en verde, el eliminado en rojo y tachado, y los contadores indican el número de adiciones, eliminaciones y partes sin cambios.",
    },
    {
      question: "¿Se sube o se guarda mi texto cuando lo comparo?",
      answer:
        "No. La comparación se ejecuta como JavaScript en tu navegador. La herramienta no envía tu texto a ningún servidor, no lo guarda y no crea enlaces para compartir.",
    },
    {
      question: "¿Qué diferencia hay entre comparar por palabras y por caracteres?",
      answer:
        "El modo palabra compara palabras completas, así que una palabra cambiada aparece como una palabra eliminada y otra añadida. El modo carácter compara caracteres sueltos y señala la letra o el dígito que ha cambiado, lo que va bien para IDs, hashes y erratas, pero resulta más ruidoso con prosa.",
    },
    {
      question: "¿Puedo comparar dos archivos online?",
      answer:
        "Sí, pegando su contenido: abre cada archivo, copia el texto y pégalo en los dos cuadros. La herramienta no sube ni abre archivos por sí misma. Para código o archivos de configuración, el Visor de diferencias muestra un diff línea a línea con números de línea.",
    },
    {
      question: "¿Cómo comparo dos listas y encuentro los elementos que faltan?",
      answer:
        "Usa el Comparador de listas, que ignora el orden y devuelve los elementos que están solo en la lista 1, solo en la lista 2 y en ambas. Un diff de texto depende del orden, así que considera cambios los elementos reordenados.",
    },
    {
      question: "¿Puedo comparar dos páginas web?",
      answer:
        "No por URL: la herramienta no descarga páginas. Copia el texto visible o el código fuente de cada página y pega las dos versiones para ver qué ha cambiado.",
    },
    {
      question: "¿Hay un límite de tamaño?",
      answer:
        "No hay un límite fijo, pero la comparación construye en tu navegador una tabla cuyo tamaño es el producto de las longitudes de las dos entradas. Unas cuantas páginas de texto se comparan rápido; las entradas muy largas, sobre todo en modo carácter, se vuelven lentas y pueden congelar la pestaña.",
    },
    {
      question: "¿Ignora las mayúsculas o los espacios de más?",
      answer:
        "No. La coincidencia es exacta, así que un cambio de mayúsculas o en el número de espacios cuenta como diferencia. Si esos cambios no te importan, normaliza antes los dos textos con el convertidor de mayúsculas y minúsculas o con el eliminador de espacios en blanco.",
    },
  ],
};
