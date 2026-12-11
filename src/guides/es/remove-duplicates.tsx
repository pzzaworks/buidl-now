import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input, output and count below is asserted in
// src/tools/__tests__/remove-duplicates-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Elimina líneas duplicadas de una lista",
  features: [
    "Elimina las líneas repetidas y conserva la primera aparición",
    "Se mantiene el orden original de las líneas",
    "Sin distinguir mayúsculas y minúsculas por defecto, con una opción para distinguirlas",
    "Recuento de líneas originales, líneas únicas y duplicados eliminados",
    "Copia el resultado con un clic",
    "Funciona en tu navegador",
  ],
  body: (
    <>
      <Section title="Elimina líneas duplicadas">
        <P>
          Pega tu lista en <strong>Texto de entrada (una línea por elemento)</strong> y pulsa{" "}
          <strong>Eliminar duplicados</strong>. Cada línea es un elemento. La herramienta recorre
          las líneas de arriba abajo, conserva una línea la primera vez que la ve y descarta
          todas las copias posteriores. No se ordena nada, así que el resultado mantiene el orden
          de tu lista original.
        </P>
        <P>
          Encima del resultado tienes tres recuentos: <strong>Líneas originales</strong>,{" "}
          <strong>Líneas únicas</strong> y <strong>Duplicados eliminados</strong>. La lista
          limpia aparece en <strong>Salida (duplicados eliminados)</strong> con un botón para
          copiarla. <strong>Restablecer</strong> borra los dos campos.
        </P>
        <Pre label="Entrada">{`
apple
banana
Apple
cherry
banana
apple
`}</Pre>
        <Pre label="Salida (por defecto, sin distinguir mayúsculas y minúsculas)">{`
apple
banana
cherry
`}</Pre>
        <P>
          Aquí los recuentos indican 6 líneas originales, 3 líneas únicas y 3 duplicados
          eliminados. Fíjate en que <C>Apple</C>, en la línea 3, se descarta porque{" "}
          <C>apple</C> apareció antes: cuando dos líneas solo se diferencian en mayúsculas y
          minúsculas, gana la grafía de la primera.
        </P>
      </Section>

      <Section title="Distinguir mayúsculas y minúsculas o no">
        <P>
          Por defecto la comparación ignora las mayúsculas y minúsculas, así que <C>Apple</C>,{" "}
          <C>apple</C> y <C>APPLE</C> cuentan como el mismo elemento. Marca{" "}
          <strong>Distinguir mayúsculas y minúsculas</strong> para tratarlas como líneas
          distintas. Cambiar la opción borra el resultado actual, así que vuelve a pulsar el botón
          después.
        </P>
        <Table
          caption="La misma entrada con y sin Distinguir mayúsculas y minúsculas"
          head={["Modo", "Salida", "Originales", "Únicas", "Eliminadas"]}
          rows={[
            ["Por defecto", <C key="o">apple, banana, cherry</C>, "6", "3", "3"],
            ["Distinguir mayúsculas y minúsculas", <C key="o">apple, banana, Apple, cherry</C>, "6", "4", "2"],
          ]}
        />
        <P>
          Para ignorar mayúsculas y minúsculas se aplica el{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/toLowerCase">
            toLowerCase()
          </Ext>{" "}
          de JavaScript a cada línea antes de comparar. Es una conversión simple a minúsculas, no
          un case folding Unicode completo, así que algunos pares que la gente lee como iguales
          siguen separados: <C>Straße</C> y <C>STRASSE</C> son dos líneas distintas, y también
          lo son las formas turcas <C>İstanbul</C> e <C>istanbul</C>.
        </P>
      </Section>

      <Section title="Qué cuenta como duplicado">
        <P>
          Aparte de la opción de mayúsculas y minúsculas, dos líneas deben coincidir carácter por
          carácter. La sorpresa más habitual son los espacios en blanco:
        </P>
        <List>
          <Item>
            <strong>Los espacios al final y al principio cuentan.</strong> <C>apple</C>,{" "}
            <C>{"apple "}</C> (con un espacio al final) y <C>{" apple"}</C> (con un espacio al
            principio) son tres líneas distintas, así que no se elimina nada. Limpia antes la
            lista con el{" "}
            <ToolLink id="whitespace-remover" locale="es">
              eliminador de espacios en blanco
            </ToolLink>{" "}
            y pulsa Recortar líneas; después elimina los duplicados.
          </Item>
          <Item>
            <strong>Las líneas en blanco también son líneas.</strong> La primera línea vacía se
            conserva y las siguientes se eliminan como cualquier otra repetición. La entrada{" "}
            <C>a</C>, vacía, <C>b</C>, vacía, <C>c</C> da <C>a</C>, vacía, <C>b</C>, <C>c</C>: 5
            líneas originales, 4 únicas, 1 eliminada.
          </Item>
          <Item>
            <strong>Solo se comparan líneas completas.</strong> Las comas, los tabuladores y
            otros separadores dentro de una línea forman parte de ella. Para quitar duplicados de
            una lista separada por comas, pon primero un elemento en cada línea.
          </Item>
        </List>
      </Section>

      <Section title="Lo mismo en código">
        <P>
          Cuando la lista está en un archivo o en un script, estas opciones conservan la primera
          aparición y el orden original, igual que esta herramienta:
        </P>
        <Pre label="JavaScript / TypeScript">{`
const unique = [...new Set(text.split("\\n"))].join("\\n");
`}</Pre>
        <Pre label="Shell (awk)">{`
awk '!seen[$0]++' list.txt            # case-sensitive
awk '!seen[tolower($0)]++' list.txt   # ignore case
`}</Pre>
        <P>
          <C>sort -u</C> también elimina duplicados, pero además ordena las líneas, y{" "}
          <C>uniq</C> por sí solo solo elimina las repeticiones que están una junto a otra.
        </P>
      </Section>

      <Section title="Privado por defecto">
        <P>
          Las líneas se comparan en tu navegador. La herramienta no hace ninguna petición de red
          con tu texto y no lo guarda, así que sirve para listas de emails, listas de direcciones
          de wallet o líneas de log que prefieras no subir.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            <ToolLink id="line-sorter" locale="es">
              Ordena las líneas
            </ToolLink>{" "}
            de la A a la Z o de la Z a la A cuando la lista ya no tenga duplicados.
          </Item>
          <Item>
            <ToolLink id="list-comparer" locale="es">
              Compara dos listas
            </ToolLink>{" "}
            para encontrar elementos que están en una lista pero no en la otra.
          </Item>
          <Item>
            <ToolLink id="word-frequency" locale="es">
              Cuenta la frecuencia de palabras
            </ToolLink>{" "}
            cuando quieras saber cuántas veces se repite cada elemento, no solo eliminar las
            repeticiones.
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="es">
              Compara dos textos
            </ToolLink>{" "}
            línea por línea para ver qué ha cambiado.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo elimino las líneas duplicadas de una lista?",
      answer:
        "Pega la lista con un elemento por línea y pulsa Eliminar duplicados. La herramienta conserva la primera aparición de cada línea, elimina las copias posteriores y mantiene el orden original.",
    },
    {
      question: "¿La comparación distingue mayúsculas y minúsculas?",
      answer:
        "No por defecto: Apple y apple cuentan como la misma línea, y se conserva la primera grafía. Marca Distinguir mayúsculas y minúsculas para tratar como elementos distintos las líneas que solo se diferencian en mayúsculas y minúsculas.",
    },
    {
      question: "¿Por qué no se eliminan algunos duplicados?",
      answer:
        "Las líneas deben coincidir carácter por carácter, así que un espacio al final o al principio hace que dos líneas sean distintas. Recorta antes las líneas con un eliminador de espacios en blanco y vuelve a eliminar los duplicados.",
    },
    {
      question: "¿Eliminar duplicados cambia el orden de mis líneas?",
      answer:
        "No. Las líneas se quedan en su orden original y solo se eliminan las repeticiones posteriores. Ordena el resultado por separado si lo necesitas ordenado.",
    },
  ],
};
