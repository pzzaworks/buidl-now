import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every diff, row and counter below is asserted against the tool in
// src/tools/__tests__/diff-viewer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Visor de diferencias: compara dos textos línea por línea",
  features: [
    "Diff línea por línea con números de línea de ambas versiones",
    "Diff palabra por palabra con resaltado en línea",
    "Contadores de añadidos, eliminados y sin cambios",
    "Intercambia el texto original y el modificado con un clic",
    "Se ejecuta en tu navegador",
  ],
  body: (
    <>
      <Section title="Compara dos versiones de un texto">
        <P>
          Pega la versión antigua en <strong>Texto original</strong> y la nueva en{" "}
          <strong>Texto modificado</strong>. En <strong>Modo de diferencias</strong>, deja{" "}
          <strong>Línea por línea</strong> (la opción por defecto) o elige{" "}
          <strong>Palabra por palabra</strong>, y pulsa <strong>Comparar</strong>.{" "}
          <strong>Intercambiar</strong> cambia de sitio las dos entradas y{" "}
          <strong>Restablecer</strong> lo borra todo. Cuando ya hay un resultado en pantalla,{" "}
          <strong>Intercambiar</strong> y los botones de modo lo recalculan al momento, así que
          siempre coincide con las entradas y el modo seleccionado.
        </P>
        <P>
          El resultado tiene dos partes. <strong>Estadísticas</strong> cuenta los añadidos, los
          eliminados y los elementos sin cambios (líneas en el modo de líneas, palabras en el modo
          de palabras). <strong>Diferencias</strong> muestra la vista combinada: el contenido
          añadido en verde, el eliminado en rojo y el resto tal cual.
        </P>
        <P>
          En el modo de líneas cada fila tiene cuatro columnas: el número de línea en el original,
          el número de línea en el texto modificado, un marcador <C>+</C> o <C>-</C> y la propia
          línea. Aquí tienes un pequeño archivo de configuración en el que cambió un valor y se
          añadió una línea al final:
        </P>
        <Table
          caption="Diff por líneas de dos archivos de configuración"
          head={["Original", "Modificado", "", "Línea"]}
          rows={[
            ["1", "1", "", <C key="l">host=localhost</C>],
            ["2", "", "-", <C key="l">port=8080</C>],
            ["", "2", "+", <C key="l">port=9090</C>],
            ["3", "3", "", <C key="l">debug=true</C>],
            ["", "4", "+", <C key="l">log=info</C>],
          ]}
        />
        <P>
          Las estadísticas de este par indican <strong>Añadidos: 2</strong>,{" "}
          <strong>Eliminados: 1</strong>, <strong>Sin cambios: 2</strong>.
        </P>
      </Section>

      <Section title="Cómo se calcula el diff">
        <P>
          La herramienta busca la{" "}
          <Ext href="https://en.wikipedia.org/wiki/Longest_common_subsequence">
            subsecuencia común más larga
          </Ext>{" "}
          (LCS) de las dos entradas: el mayor conjunto de líneas (o tokens) que aparecen en ambas,
          en el mismo orden. Todo lo del original que no forma parte de ella es un eliminado, y
          todo lo del texto modificado que no forma parte de ella es un añadido. Es la misma idea
          que hay detrás del clásico{" "}
          <Ext href="https://www.gnu.org/software/diffutils/manual/diffutils.html">diff</Ext> de
          Unix.
        </P>
        <P>Algunas consecuencias que conviene conocer al leer el resultado:</P>
        <List>
          <Item>
            No existe el tipo «línea modificada». Una línea que cambió aparece como una
            línea eliminada seguida de una línea añadida, como <C>port=8080</C> y{" "}
            <C>port=9090</C> arriba.
          </Item>
          <Item>
            Las líneas se comparan como cadenas exactas. Las mayúsculas, la indentación y los
            espacios finales cuentan, así que <C>x</C> y <C>x</C> seguido de dos espacios dan un
            eliminado y un añadido.
          </Item>
          <Item>
            La tabla LCS tiene una celda por cada par de líneas, así que el trabajo crece con el
            producto de los dos números de líneas. Los archivos de unos pocos miles de líneas van
            bien; los archivos muy grandes ralentizan la página.
          </Item>
        </List>
      </Section>

      <Section title="Línea por línea frente a Palabra por palabra">
        <P>
          <strong>Línea por línea</strong> va bien para código, archivos de configuración, CSV y
          cualquier otra cosa en la que la línea sea la unidad de cambio. Obtienes números de línea
          de ambos lados, lo que facilita encontrar un cambio en tu editor.
        </P>
        <P>
          <strong>Palabra por palabra</strong> divide ambos textos por los tramos de espacios en
          blanco y compara los tokens resultantes, así que va bien para prosa, mensajes de commit y
          líneas largas sueltas. El resultado es un único bloque de texto: las palabras eliminadas
          en rojo y tachadas, las añadidas en verde. Al comparar <C>the quick brown fox</C> con{" "}
          <C>the quick red fox</C>, <C>brown</C> se marca como eliminada y <C>red</C> como
          añadida.
        </P>
        <P>
          Las estadísticas solo cuentan palabras. Ese ejemplo indica <strong>Añadidos: 1</strong>,{" "}
          <strong>Eliminados: 1</strong> y <strong>Sin cambios: 3</strong>: <C>the</C>,{" "}
          <C>quick</C> y <C>fox</C>. El espacio en blanco entre palabras se sigue comparando y se
          conserva en el resultado, así que un cambio solo de espaciado se resalta pero no suma
          nada a los contadores: <C>a</C> y <C>b</C> separadas por un espacio frente a las mismas
          palabras separadas por dos espacios dan 0 añadidos, 0 eliminados y 2 sin cambios. El
          modo de palabras no muestra números de línea. Para diferencias a nivel de carácter, como
          una letra equivocada en un hash o un ID, usa el{" "}
          <ToolLink id="text-comparer" locale="es">
            Comparador de textos
          </ToolLink>{" "}
          en su modo de caracteres.
        </P>
      </Section>

      <Section title="Casos límite y sorpresas">
        <List>
          <Item>
            <strong>Salto de línea final.</strong> La entrada se divide por los saltos de línea,
            así que un texto que termina con un salto de línea tiene una última línea extra vacía.
            Comparar <C>a</C>, <C>b</C> más un salto de línea final con las mismas dos líneas sin
            él da un eliminado: una línea 3 vacía.
          </Item>
          <Item>
            <strong>Un lado vacío.</strong> Un cuadro vacío no tiene líneas. Con el original vacío
            y <C>hello</C> como texto modificado obtienes un único añadido y nada más.
          </Item>
          <Item>
            <strong>Finales de línea.</strong> Los navegadores normalizan los saltos de línea de un
            cuadro de texto a LF, así que un archivo con finales CRLF de Windows y el mismo archivo
            con finales LF de Unix se comparan como idénticos. Para comprobar los finales de línea,
            usa <C>git diff</C> o <C>file</C> en la línea de comandos.
          </Item>
          <Item>
            <strong>Editar después de comparar.</strong> Escribir en cualquiera de los dos cuadros
            no actualiza el resultado; pulsa <strong>Comparar</strong> otra vez.{" "}
            <strong>Intercambiar</strong> y los botones de modo sí lo actualizan: intercambiar{" "}
            <C>a</C> frente a <C>a</C>, <C>b</C> convierte un añadido en un eliminado.
          </Item>
          <Item>
            <strong>Ruido por el formato.</strong> Un JSON reformateado o unas líneas reordenadas
            aparecen como cambios grandes. Formatea antes ambos lados de la misma forma con el{" "}
            <ToolLink id="json-formatter" locale="es">
              formateador JSON
            </ToolLink>
            , quita los espacios sobrantes con el{" "}
            <ToolLink id="whitespace-remover" locale="es">
              Eliminador de espacios en blanco
            </ToolLink>{" "}
            u ordena ambas listas con el{" "}
            <ToolLink id="line-sorter" locale="es">
              Ordenador de líneas
            </ToolLink>{" "}
            cuando el orden no importe.
          </Item>
        </List>
      </Section>

      <Section title="El mismo diff en la línea de comandos">
        <P>
          La vista de líneas contiene la misma información que un{" "}
          <Ext href="https://www.gnu.org/software/diffutils/manual/html_node/Unified-Format.html">
            diff unificado
          </Ext>
          . Para el ejemplo de configuración anterior, <C>diff -u a.conf b.conf</C> imprime este
          bloque después de sus dos líneas de cabecera de archivo:
        </P>
        <Pre label="diff -u">{`
@@ -1,3 +1,4 @@
 host=localhost
-port=8080
+port=9090
 debug=true
+log=info
`}</Pre>
        <P>
          Git puede comparar dos archivos cualesquiera, estén bajo control de versiones o no, con{" "}
          <C>--no-index</C>, y{" "}
          <Ext href="https://git-scm.com/docs/git-diff">--word-diff</Ext> da la vista por palabras
          en una terminal:
        </P>
        <Pre label="git diff --no-index --word-diff a.conf b.conf">{`
host=localhost
[-port=8080-]{+port=9090+}
debug=true
{+log=info+}
`}</Pre>
      </Section>

      <Section title="Privacidad y herramientas relacionadas">
        <P>
          La comparación se hace por completo en tu navegador. Los textos que pegas no se suben ni
          se guardan, así que puedes comparar archivos de configuración privados o borradores sin
          publicar.
        </P>
        <P>
          Para comparar dos listas como conjuntos (elementos solo en A, solo en B o en ambas), usa
          el{" "}
          <ToolLink id="list-comparer" locale="es">
            Comparador de listas
          </ToolLink>
          . Para smart contracts desplegados, el{" "}
          <ToolLink id="bytecode-differ" locale="es">
            Comparador de bytecode
          </ToolLink>{" "}
          compara el código compilado.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo comparo dos textos y veo qué ha cambiado?",
      answer:
        "Pega la versión antigua en Texto original y la nueva en Texto modificado, elige Línea por línea o Palabra por palabra y pulsa Comparar. Las líneas o palabras eliminadas se muestran en rojo, las añadidas en verde, y el cuadro Estadísticas cuenta los añadidos, los eliminados y los elementos sin cambios.",
    },
    {
      question: "¿Por qué una línea cambiada aparece como un eliminado y un añadido?",
      answer:
        "El diff se construye a partir de la subsecuencia común más larga de los dos textos, y dos líneas o coinciden exactamente o no coinciden. Una línea que cambió no está en ambos textos, así que aparece como eliminada del original y añadida en el texto modificado.",
    },
    {
      question: "¿Debo usar el modo de líneas o el de palabras?",
      answer:
        "Usa Línea por línea para código, archivos de configuración y datos, donde quieres números de línea de ambas versiones. Usa Palabra por palabra para prosa o líneas largas sueltas, donde el cambio de una sola palabra marcaría de otro modo toda la línea como distinta.",
    },
    {
      question: "¿Por qué el diff muestra una línea vacía como eliminada?",
      answer:
        "El texto se divide por los saltos de línea, así que un texto que termina con un salto de línea tiene una última línea vacía que la otra versión puede no tener. Quita el salto de línea final de uno de los lados o ignora esa fila.",
    },
    {
      question: "¿Se envía mi texto a un servidor?",
      answer:
        "No. El diff se calcula en tu navegador y los textos no se suben ni se guardan.",
    },
  ],
};
