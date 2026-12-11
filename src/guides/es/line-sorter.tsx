import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every sorted output below is asserted in src/tools/__tests__/line-sorter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Ordenador de líneas: ordena líneas alfabéticamente y elimina duplicados",
  features: [
    "Ordena líneas en orden ascendente (de la A a la Z) o descendente (de la Z a la A)",
    "Comparación que distingue o no entre mayúsculas y minúsculas",
    "Elimina líneas duplicadas y conserva la primera aparición",
    "Elimina las líneas vacías y las que solo contienen espacios",
    "Copia el resultado ordenado con un clic",
    "Se ejecuta en tu navegador",
  ],
  body: (
    <>
      <Section title="Ordena una lista de líneas">
        <P>
          Pega tu lista en <strong>Texto de entrada (un elemento por línea)</strong>, elige un{" "}
          <strong>Orden</strong>, ajusta las tres opciones y pulsa{" "}
          <strong>Ordenar líneas</strong>. El resultado aparece en{" "}
          <strong>Salida ordenada</strong> con un botón de copiar. No pasa nada hasta que pulsas el
          botón, así que puedes cambiar las opciones y volver a ordenar tantas veces como quieras.{" "}
          <strong>Restablecer</strong> borra tanto la entrada como la salida.
        </P>
        <List>
          <Item>
            <strong>Ascendente (A → Z)</strong> o <strong>Descendente (Z → A)</strong> fija la
            dirección. Ascendente está seleccionado al abrir la página.
          </Item>
          <Item>
            <strong>Distinguir mayúsculas y minúsculas</strong> (desactivado por defecto) decide si{" "}
            <C>Apple</C> y <C>apple</C> cuentan como el mismo texto, tanto al ordenar como al
            eliminar duplicados.
          </Item>
          <Item>
            <strong>Eliminar duplicados</strong> (desactivado por defecto) conserva solo la primera
            aparición de cada línea.
          </Item>
          <Item>
            <strong>Eliminar líneas vacías</strong> (activado por defecto) quita las líneas en
            blanco y las que solo contienen espacios o tabuladores.
          </Item>
        </List>
        <P>
          Los pasos siempre se ejecutan en el mismo orden: primero se eliminan las líneas vacías,
          luego los duplicados, y solo entonces se ordenan las líneas restantes.
        </P>
      </Section>

      <Section title="Cómo cambian el resultado las opciones">
        <P>Los cuatro resultados de abajo parten de las mismas seis líneas, una de ellas vacía:</P>
        <Pre label="Entrada">{`banana
Apple
cherry

apple
Banana`}</Pre>
        <Table
          caption="Salida ordenada para cada combinación de opciones"
          head={["Opciones", "Salida ordenada"]}
          rows={[
            ["Valores por defecto (ascendente, sin distinguir mayúsculas)", <C key="o">Apple, apple, banana, Banana, cherry</C>],
            ["Eliminar duplicados", <C key="o">Apple, banana, cherry</C>],
            ["Eliminar duplicados + Distinguir mayúsculas y minúsculas", <C key="o">apple, Apple, banana, Banana, cherry</C>],
            ["Eliminar duplicados + Descendente (Z → A)", <C key="o">cherry, banana, Apple</C>],
          ]}
        />
        <P>
          La salida tiene un elemento por línea; la tabla los une con comas solo para ahorrar
          espacio. Conviene conocer algunos detalles:
        </P>
        <List>
          <Item>
            Con Distinguir mayúsculas y minúsculas desactivado, las líneas que solo se diferencian
            en mayúsculas son iguales, así que se quedan en el orden que tenían en la entrada:{" "}
            <C>Apple</C> iba antes que <C>apple</C>, y <C>banana</C> antes que <C>Banana</C>.
          </Item>
          <Item>
            La eliminación de duplicados conserva la forma que vio primero. <C>banana</C> aparece
            antes que <C>Banana</C> en la entrada, así que sobrevive la de minúsculas.
          </Item>
          <Item>
            Con Distinguir mayúsculas y minúsculas activado, la línea en minúsculas va antes que la
            que empieza con mayúscula cuando por lo demás son iguales. Es el orden del diccionario,
            no el orden ASCII de un comando <C>sort</C> normal, en el que todas las mayúsculas van
            antes que todas las minúsculas.
          </Item>
        </List>
      </Section>

      <Section title="Orden y collation">
        <P>
          Las líneas se comparan con{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/localeCompare">
            String.prototype.localeCompare
          </Ext>{" "}
          de JavaScript, que sigue las reglas de collation del idioma de tu navegador. Estas reglas
          vienen del{" "}
          <Ext href="https://www.unicode.org/reports/tr10/">Unicode Collation Algorithm</Ext>, así
          que las letras acentuadas se ordenan junto a su letra base (<C>é</C> cerca de <C>e</C>)
          en lugar de después de la <C>z</C>. Algunos idiomas tienen reglas propias, como el sueco,
          que coloca la <C>å</C> después de la <C>z</C>, así que el orden exacto de un texto que no
          está en inglés puede depender del idioma configurado en el navegador.
        </P>
      </Section>

      <Section title="Sorpresas habituales">
        <List>
          <Item>
            <strong>Los números se ordenan como texto.</strong> La comparación es carácter a
            carácter, así que <C>10</C>, <C>9</C>, <C>100</C>, <C>2</C> queda como <C>10</C>,{" "}
            <C>100</C>, <C>2</C>, <C>9</C>. Rellena los números con ceros a la izquierda (
            <C>002</C>, <C>009</C>, <C>010</C>) si necesitas un orden numérico.
          </Item>
          <Item>
            <strong>Los espacios iniciales cuentan.</strong> Las líneas no se recortan y un espacio
            va antes que las letras, así que <C>{"  zebra"}</C> queda por encima de <C>apple</C>.
            Quita primero la sangría si no tiene significado.
          </Item>
          <Item>
            <strong>Los espacios finales estropean la eliminación de duplicados.</strong>{" "}
            <C>apple</C> y <C>{"apple "}</C> (con un espacio al final) son líneas distintas, así
            que se conservan las dos.
          </Item>
          <Item>
            <strong>Las líneas vacías van arriba.</strong> Si desactivas Eliminar líneas vacías,
            una línea vacía se ordena antes que todo lo demás en orden ascendente: <C>b</C>, vacía,{" "}
            <C>a</C> da una primera línea vacía seguida de <C>a</C> y <C>b</C>.
          </Item>
          <Item>
            <strong>Una entrada vacía no da nada.</strong> Ordenar un cuadro vacío no muestra
            ninguna salida, y lo mismo pasa con una entrada que queda vacía tras eliminar las líneas
            en blanco.
          </Item>
        </List>
      </Section>

      <Section title="Herramientas de texto relacionadas">
        <List>
          <Item>
            Para saber qué líneas aparecen en una lista pero no en otra, usa el{" "}
            <ToolLink id="list-comparer" locale="es">
              comparador de listas
            </ToolLink>
            .
          </Item>
          <Item>
            Para ver qué cambió entre dos versiones de un archivo, usa el{" "}
            <ToolLink id="text-comparer" locale="es">
              comparador de textos
            </ToolLink>{" "}
            o el{" "}
            <ToolLink id="diff-viewer" locale="es">
              visor de diferencias
            </ToolLink>
            . Ordenar antes los dos lados oculta los cambios que solo son de orden.
          </Item>
          <Item>
            Para contar cuántas veces aparece cada palabra en un texto, usa{" "}
            <ToolLink id="word-frequency" locale="es">
              frecuencia de palabras
            </ToolLink>
            .
          </Item>
          <Item>
            Para normalizar las mayúsculas antes de ordenar, pasa las líneas por el{" "}
            <ToolLink id="case-converter" locale="es">
              conversor de mayúsculas y minúsculas
            </ToolLink>
            .
          </Item>
        </List>
      </Section>

      <Section title="Privado por defecto">
        <P>
          La ordenación, la eliminación de duplicados y la de líneas vacías ocurren en tu
          navegador. La herramienta no envía tu lista a ningún sitio ni la guarda, así que sirve
          para listas de direcciones de correo, nombres de host o direcciones de wallets, siempre
          que confíes en el dispositivo que estás usando.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo ordeno líneas alfabéticamente?",
      answer:
        "Pega tu texto con un elemento por línea, deja seleccionado Ascendente (A → Z) y pulsa Ordenar líneas. Elige Descendente (Z → A) para el orden inverso. El resultado aparece en Salida ordenada con un botón de copiar.",
    },
    {
      question: "¿Cómo elimino las líneas duplicadas?",
      answer:
        "Marca Eliminar duplicados antes de pulsar Ordenar líneas. Se conserva la primera aparición de cada línea. Con Distinguir mayúsculas y minúsculas desactivado, las líneas que solo se diferencian en mayúsculas y minúsculas cuentan como duplicadas.",
    },
    {
      question: "¿Por qué 10 va antes que 2?",
      answer:
        "El ordenador compara las líneas como texto, carácter a carácter, y el carácter 1 va antes que el 2. Para ordenar números por su valor con esta herramienta, rellénalos con ceros a la izquierda para que todos tengan la misma longitud.",
    },
    {
      question: "¿Por qué se conservaron dos líneas que parecen iguales?",
      answer:
        "Las líneas se comparan exactamente como están escritas, así que un espacio final, un tabulador o un tipo de espacio distinto las hace diferentes. Con Distinguir mayúsculas y minúsculas activado, una diferencia de mayúsculas también hace que se conserven las dos líneas.",
    },
  ],
};
