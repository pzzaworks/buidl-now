import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every truncated string and length below is asserted in
// src/tools/__tests__/string-truncator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Truncador de cadenas: acorta un texto con puntos suspensivos",
  features: [
    "Trunca el texto a una longitud máxima, puntos suspensivos incluidos",
    "Puntos suspensivos al final, en el medio o al principio",
    "Límites de palabra opcionales, para no cortar palabras por la mitad",
    "Caracteres de elipsis personalizados, como …",
    "Longitud de entrada y de salida en tiempo real, con cada emoji contado como un carácter",
    "Copia el resultado con un clic",
  ],
  body: (
    <>
      <Section title="Trunca una cadena">
        <P>
          Pega el texto en <strong>Entrada de texto</strong> y ajusta{" "}
          <strong>Longitud máxima</strong> (50 por defecto). El resultado aparece en{" "}
          <strong>Texto truncado</strong> mientras escribes, y una línea encima de las opciones
          muestra la longitud de entrada y la de salida en caracteres. El texto que ya cabe se
          devuelve sin cambios.
        </P>
        <P>Los demás ajustes:</P>
        <List>
          <Item>
            <strong>Carácter(es) de elipsis</strong>: lo que marca el corte, <C>...</C> por
            defecto. Puedes usar el carácter único <C>…</C> (U+2026) para ahorrarte dos
            caracteres, o cualquier otra marca. Si el campo está vacío, se usa <C>...</C>.
          </Item>
          <Item>
            <strong>Posición de la elipsis</strong>: <strong>Final</strong> conserva el
            principio, <strong>Inicio</strong> conserva el final y <strong>Medio</strong> conserva
            los dos extremos.
          </Item>
          <Item>
            <strong>Respetar los límites de palabra (evitar cortar palabras)</strong>, activada
            por defecto, mueve el corte a un espacio para que no se parta ninguna palabra.
          </Item>
        </List>
        <P>
          Los puntos suspensivos cuentan para el límite, así que una Longitud máxima de 20 da
          siempre como mucho 20 caracteres, marca incluida. <strong>Restablecer</strong> borra el
          texto y restaura todos los valores por defecto.
        </P>
      </Section>

      <Section title="Final, medio e inicio comparados">
        <P>
          Todas las filas de abajo acortan <C>The quick brown fox jumps over the lazy dog</C> (43
          caracteres) a una Longitud máxima de 20 con el <C>...</C> por defecto:
        </P>
        <Table
          caption="Resultados del truncado según la posición y el ajuste de límites de palabra"
          head={["Posición", "Límites de palabra", "Resultado", "Longitud"]}
          rows={[
            ["Final", "Activado", <C key="r">The quick brown...</C>, "18"],
            ["Final", "Desactivado", <C key="r">The quick brown f...</C>, "20"],
            ["Medio", "Activado o desactivado", <C key="r">The quick...lazy dog</C>, "20"],
            ["Inicio", "Activado", <C key="r">...the lazy dog</C>, "15"],
            ["Inicio", "Desactivado", <C key="r">...over the lazy dog</C>, "20"],
          ]}
        />
        <P>
          Con los límites de palabra activados, el resultado puede ser más corto que el límite:
          la herramienta sacrifica unos cuantos caracteres antes que dejar un <C>f...</C>{" "}
          colgando. Solo mueve el corte cuando hay un espacio razonablemente cerca. Al final, el
          último espacio debe estar más allá del primer 30 % del límite; si no, la palabra se
          corta donde cae el límite, así que una sola palabra o URL muy larga se trunca igualmente.
        </P>
        <P>
          Con <C>…</C> como elipsis, el resultado con Final queda en <C>The quick brown…</C>, 16
          caracteres.
        </P>
      </Section>

      <Section title="Cuándo usar cada posición">
        <List>
          <Item>
            <strong>Final</strong> para títulos, vistas previas, meta descripciones y celdas de
            tablas, donde el principio lleva el significado.
          </Item>
          <Item>
            <strong>Medio</strong> para identificadores en los que importan los dos extremos,
            como rutas de archivo, hashes de transacción y direcciones de wallet.
          </Item>
          <Item>
            <strong>Inicio</strong> para valores en los que lo que más importa es el final, como
            la cola de una ruta larga o de una línea de log.
          </Item>
        </List>
        <P>
          Una dirección de Ethereum de 42 caracteres acortada en el medio a 13 caracteres
          conserva el prefijo <C>0x</C> con tres caracteres más, y los cinco últimos:
        </P>
        <Pre label="Dirección y, después, Medio con Longitud máxima 13">{`
0x71C7656EC7ab88b098defB751B7401B5f6d8976F
0x71C...8976F
`}</Pre>
        <P>
          Cuando muestres una dirección acortada, deja disponible el valor completo para
          copiarlo, y compara algo más que los caracteres visibles antes de enviar fondos. Las
          direcciones que imitan a otras se generan para coincidir en los primeros y los últimos
          caracteres.
        </P>
      </Section>

      <Section title="Casos límite">
        <List>
          <Item>
            <strong>Los emojis y las letras con tilde cuentan como un carácter.</strong> Las
            longitudes se cuentan en caracteres tal como los ves (clústeres de grafemas,
            obtenidos con{" "}
            <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
              Intl.Segmenter
            </Ext>
            ), no en unidades de código UTF-16, así que <C>Hi 😀😀😀 there</C> aparece como 12
            caracteres, y un corte nunca cae dentro de un emoji. Con Longitud máxima 7, Final y
            los límites de palabra desactivados, se convierte en <C>Hi 😀...</C>. Un emoji de
            familia como <C>👨‍👩‍👧</C>, formado por varios puntos de código, también cuenta como uno
            y se conserva o se descarta entero: <C>👨‍👩‍👧 family photo</C> con Longitud máxima 6 da{" "}
            <C>👨‍👩‍👧 f...</C>.
          </Item>
          <Item>
            <strong>El resultado nunca supera la Longitud máxima.</strong> Cuando el límite no es
            mayor que la elipsis, no queda sitio para el texto, así que la propia elipsis se
            recorta al límite, como hace <C>text-overflow</C> de CSS: Longitud máxima 2 da{" "}
            <C>..</C> y 3 da <C>...</C>. En el modo Medio, un carácter impar va al principio, así
            que Longitud máxima 4 da <C>T...</C> y 5 da <C>T...g</C>.
          </Item>
          <Item>
            <strong>0 o una Longitud máxima vacía significan 50.</strong> El campo vuelve a su
            valor por defecto en lugar de producir una cadena vacía.
          </Item>
          <Item>
            <strong>Los límites en bytes son otra cosa.</strong> Las columnas de base de datos,
            los segmentos de SMS y algunas APIs limitan bytes, no caracteres. En UTF-8, las letras
            con tilde ocupan 2 bytes y los emojis 4, así que una cadena de 50 caracteres puede
            superar con creces los 50 bytes.
          </Item>
        </List>
      </Section>

      <Section title="Truncar en código y en CSS">
        <P>
          Si solo es para mostrarlo, CSS puede añadir los puntos suspensivos sin cambiar el
          texto:
        </P>
        <Pre label="CSS (una sola línea)">{`
.title {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
`}</Pre>
        <P>
          Consulta{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/CSS/text-overflow">
            text-overflow en MDN
          </Ext>
          . Trunca la propia cadena cuando el límite forma parte de los datos, por ejemplo en el
          título de una página, una notificación o un campo con longitud máxima.
        </P>
      </Section>

      <Section title="Privado por defecto">
        <P>
          El truncado se hace en tu navegador mientras escribes. La herramienta no envía ni
          guarda tu texto.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            <ToolLink id="text-analyzer" locale="es">
              Cuenta caracteres, palabras y líneas
            </ToolLink>{" "}
            antes de elegir un límite.
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="es">
              Genera un slug de URL
            </ToolLink>{" "}
            a partir de un título.
          </Item>
          <Item>
            <ToolLink id="whitespace-remover" locale="es">
              Elimina los espacios en blanco sobrantes
            </ToolLink>{" "}
            primero, para que los espacios no consuman el límite.
          </Item>
          <Item>
            <ToolLink id="address-checksum" locale="es">
              Comprueba el checksum de una dirección de Ethereum
            </ToolLink>{" "}
            antes de acortarla para mostrarla.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Los puntos suspensivos cuentan para la longitud máxima?",
      answer:
        "Sí. Con Longitud máxima 20 y la elipsis de tres puntos por defecto, se conservan como mucho 17 caracteres de texto, así que el resultado nunca supera los 20 caracteres. Si el límite no es mayor que la elipsis, la propia elipsis se acorta para que quepa.",
    },
    {
      question: "¿Cómo trunco sin cortar palabras por la mitad?",
      answer:
        "Deja activada Respetar los límites de palabra. El corte retrocede hasta el espacio más cercano, así que el resultado puede ser unos caracteres más corto que el límite. The quick brown fox jumps over the lazy dog a 20 caracteres se convierte en The quick brown... en lugar de The quick brown f...",
    },
    {
      question: "¿Cómo acorto por el medio una dirección de wallet o un hash?",
      answer:
        "Elige Medio como posición de la elipsis y ajusta la longitud que quieras. Una dirección de Ethereum con Longitud máxima 13 se queda en los cinco primeros y los cinco últimos caracteres con ... entre ellos, por ejemplo 0x71C...8976F.",
    },
    {
      question: "¿Cómo se cuentan los emojis y las letras con tilde?",
      answer:
        "Como un carácter cada uno. La herramienta cuenta clústeres de grafemas, los caracteres que ves, así que un emoji, una bandera o una letra con un acento combinable cuenta una vez y nunca se corta por la mitad. En cambio, el length de String en JavaScript cuenta unidades de código UTF-16 y da un número mayor para los emojis.",
    },
  ],
};
