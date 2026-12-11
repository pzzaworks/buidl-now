import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in
// src/tools/__tests__/block-timestamp-converter-guide.test.tsx. The reference pair
// (block 20,000,000 at 1717281407), the real timestamps of blocks 21,000,000
// (1729345547) and 18,000,000 (1693066895) and the built-in references are
// mainnet block headers.

export const guide: ToolGuide = {
  heading: "Conversor de número de bloque a timestamp",
  features: [
    "Estima el timestamp de un número de bloque",
    "Estima el número de bloque en un timestamp Unix o una fecha",
    "Tiempos de bloque de Ethereum, Polygon, BSC, Arbitrum y Optimism",
    "Bloque de referencia reciente integrado para cada cadena, o tu propio punto de referencia",
    "Acepta números con separadores de miles",
    "Bloques por día de la cadena seleccionada",
    "Se ejecuta en tu navegador",
  ],
  body: (
    <>
      <Section title="Estima la hora de un bloque o el bloque de una hora">
        <P>
          Elige una cadena en <strong>Seleccionar cadena</strong> y después un modo:{" "}
          <strong>Bloque → Timestamp</strong> o <strong>Timestamp → Bloque</strong>. Introduce el{" "}
          <strong>Número de bloque</strong> (o un <strong>Timestamp objetivo (Unix)</strong> o una{" "}
          <strong>Fecha objetivo</strong>) y pulsa <strong>Convertir</strong>. El resultado
          muestra el bloque o el timestamp Unix estimado, la fecha en la zona horaria de tu
          navegador con la forma ISO 8601 en UTC debajo, los bloques por día y el tiempo de bloque
          utilizado.
        </P>
        <P>
          La herramienta no consulta la cadena. Multiplica un tiempo de bloque fijo para cada
          cadena por la distancia a un punto de referencia, un bloque cuyo timestamp se conoce:
        </P>
        <Pre label="Fórmulas">{`
timestamp = referenceTimestamp + (block - referenceBlock) * blockTime
block     = referenceBlock + floor((timestamp - referenceTimestamp) / blockTime)
`}</Pre>
        <P>
          Si dejas vacíos <strong>Bloque de referencia</strong> y{" "}
          <strong>Timestamp de referencia</strong>, la herramienta usa un bloque reciente de la
          cadena seleccionada cuyo timestamp de cabecera viene integrado, y una nota bajo el
          resultado lo indica. Rellena los dos campos para usar tu propia referencia; rellenar
          solo uno da error.
        </P>
        <Table
          caption="Tiempos de bloque y referencias integradas"
          head={["Cadena", "Tiempo de bloque usado", "Bloques por día", "Referencia integrada"]}
          rows={[
            ["Ethereum", "12 s", "7,200", "bloque 26,600,000 en 1796908139"],
            ["Polygon", "1.5 s", "57,600", "bloque 98,800,000 en 1796905507"],
            ["BSC", "0.45 s", "192,000", "bloque 138,000,000 en 1796666834"],
            ["Arbitrum", "0.25 s", "345,600", "bloque 530,000,000 en 1796360537"],
            ["Optimism", "2 s", "43,200", "bloque 160,000,000 en 1795598777"],
          ]}
        />
        <P>
          Los campos numéricos aceptan separadores de miles, así que <C>20,000,000</C>,{" "}
          <C>20_000_000</C> y <C>20 000 000</C> significan todos el bloque 20,000,000. Cualquier
          otra cosa que no sea un número entero, como <C>20abc</C> o <C>1,0000</C>, se rechaza con
          un error. Al cambiar de cadena o de modo se borra el resultado, pero se conserva lo que
          escribiste, incluido el punto de referencia. Todo se calcula en tu navegador y nada de
          lo que introduces se envía a ningún sitio.
        </P>
      </Section>

      <Section title="Un ejemplo resuelto y cuánto se desvía">
        <P>
          El bloque 20,000,000 de Ethereum tiene el timestamp de cabecera <C>1717281407</C>. Con
          él como referencia, el bloque 21,000,000 da:
        </P>
        <Pre label="Bloque → Timestamp, Ethereum">{`
Bloque de referencia     20000000
Timestamp de referencia  1717281407
Número de bloque         21000000

Timestamp Unix           1729281407
ISO:                     2024-10-18T19:56:47.000Z
`}</Pre>
        <P>
          El timestamp real del bloque 21,000,000 es <C>1729345547</C>, 64,140 segundos (casi 18
          horas) más tarde. Ethereum tiene un slot cada 12 segundos, pero algunos slots se quedan
          sin bloque, así que un millón de bloques tarda más de 12 millones de segundos. En el
          sentido contrario, el timestamp real <C>1729345547</C> se convierte en el bloque{" "}
          <C>21,005,345</C> en lugar de 21,000,000.
        </P>
        <P>
          El error crece con la distancia a la referencia. Con los campos de referencia vacíos, el
          mismo timestamp cuenta hacia atrás desde el bloque integrado 26,600,000 y cae en el
          bloque <C>20,969,784</C>, y el bloque 18,000,000 da <C>1693708139</C>{" "}
          (2023-09-03T02:28:59Z), 641,244 segundos (unos 7,4 días) después de su timestamp real{" "}
          <C>1693066895</C>. Para bloques antiguos, introduce una referencia cercana a tu
          objetivo. Además, cada cadena se desvía por sus propios motivos:
        </P>
        <List>
          <Item>
            <strong>Arbitrum</strong> produce bloques a medida que llegan las transacciones, no
            con un reloj fijo, así que 0,25 segundos es solo una media aproximada. Su{" "}
            <Ext href="https://docs.arbitrum.io/build-decentralized-apps/arbitrum-vs-ethereum/block-numbers-and-time">
              documentación sobre números de bloque y tiempo
            </Ext>{" "}
            también explica por qué <C>block.number</C> dentro de un contrato devuelve allí un
            número de bloque de Ethereum.
          </Item>
          <Item>
            <strong>BNB Smart Chain</strong> y <strong>Polygon</strong> han acortado sus intervalos
            de bloque en hard forks anteriores (BSC empezó con 3 segundos y Polygon con unos 2),
            así que el tiempo de bloque actual no vale para bloques antiguos. Usa un punto de
            referencia cercano a tu objetivo.
          </Item>
          <Item>
            <strong>Ethereum</strong> antes de The Merge (bloque 15,537,394) tenía bloques de
            prueba de trabajo de unos 13 segundos de media. Mantén la referencia en el mismo lado
            de ese bloque que tu objetivo.
          </Item>
        </List>
      </Section>

      <Section title="Errores habituales">
        <List>
          <Item>
            <strong>Pulsar Usar ahora sin el bloque correspondiente.</strong>{" "}
            <strong>Usar ahora</strong> rellena solo el timestamp de referencia con la hora
            actual. El bloque de referencia debe ser el último número de bloque de la cadena en
            ese momento, sacado de un explorador o de un nodo; si solo está relleno uno de los dos
            campos, la herramienta te pide el otro.
          </Item>
          <Item>
            <strong>Milisegundos en lugar de segundos.</strong> Los timestamps de bloque son
            segundos Unix, de 10 dígitos para fechas actuales. Un valor de 13 dígitos de{" "}
            <C>Date.now()</C> de JavaScript está en milisegundos.
          </Item>
          <Item>
            <strong>Una referencia de otra cadena.</strong> El punto de referencia debe venir de la
            cadena seleccionada en <strong>Seleccionar cadena</strong>; un número de bloque de una
            cadena no significa nada en otra.
          </Item>
        </List>
        <P>
          Una <strong>Fecha objetivo</strong> se interpreta como la medianoche UTC:{" "}
          <C>2024-10-19</C> se convierte en <C>1729296000</C>, que corresponde al bloque{" "}
          <C>21,001,216</C> con la referencia del bloque 20,000,000 de arriba. Las estimaciones de
          bloque se redondean hacia abajo, y un momento anterior al primer bloque de la cadena se
          rechaza.
        </P>
      </Section>

      <Section title="Cómo obtener el valor exacto">
        <P>
          Cada cabecera de bloque guarda su propio timestamp, así que cuando necesites el valor
          real y no una estimación, pregúntale a un nodo. El método JSON-RPC{" "}
          <Ext href="https://ethereum.org/en/developers/docs/apis/json-rpc/#eth_getblockbynumber">
            eth_getBlockByNumber
          </Ext>{" "}
          lo devuelve en hex, y{" "}
          <Ext href="https://getfoundry.sh/cast/overview">cast de Foundry</Ext> tiene comandos
          para ambos sentidos:
        </P>
        <Pre label="Shell (Foundry)">{`
# Timestamp of a block
cast block 21000000 --field timestamp --rpc-url $RPC_URL

# Block closest to a timestamp
cast find-block 1729345547 --rpc-url $RPC_URL
`}</Pre>
        <P>
          La estimación sigue siendo útil para planificar: cuántos bloques cubre un timelock de 2
          días, o cuándo se cerrará aproximadamente una votación de gobernanza que termina en un
          bloque concreto. Para pasar el resultado Unix a otros formatos, usa el{" "}
          <ToolLink id="epoch-converter" locale="es">conversor de timestamps Unix</ToolLink>. Para
          retardos medidos en segundos, el{" "}
          <ToolLink id="timelock-transaction-builder" locale="es">constructor de transacciones de
          timelock</ToolLink> te ayuda a preparar la llamada programada.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo convierto un número de bloque de Ethereum en una fecha?",
      answer:
        "Para una respuesta exacta, lee la cabecera del bloque: eth_getBlockByNumber devuelve su timestamp en segundos Unix. Para una estimación, introduce el bloque en este conversor; suma 12 segundos por bloque en Ethereum, contando desde un bloque reciente integrado o desde un bloque y un timestamp de referencia que introduzcas tú.",
    },
    {
      question: "¿Cuántos bloques se producen al día?",
      answer:
        "Con los tiempos de bloque que usa esta herramienta: 7,200 en Ethereum (12 s), 57,600 en Polygon (1,5 s), 192,000 en BSC (0,45 s), 345,600 en Arbitrum (0,25 s) y 43,200 en Optimism (2 s). Las cifras reales son distintas, porque Ethereum se salta algunos slots y Arbitrum crea bloques bajo demanda.",
    },
    {
      question: "¿Por qué la estimación no coincide con el explorador de bloques?",
      answer:
        "La herramienta supone que cada bloque tarda exactamente el tiempo de bloque de la cadena. Las cadenas reales se saltan slots, producen bloques de forma irregular o cambiaron su tiempo de bloque en un hard fork, así que el error crece con la distancia al bloque de referencia. Del bloque 20,000,000 al 21,000,000 en Ethereum, la estimación se adelanta unas 18 horas.",
    },
    {
      question: "¿Necesito un bloque de referencia?",
      answer:
        "No. Sin él, la herramienta cuenta desde un bloque reciente de la cadena seleccionada con un timestamp de cabecera conocido. Para bloques o fechas alejados de ese bloque, introduce un bloque de referencia y su timestamp cerca de tu objetivo para obtener una estimación mejor.",
    },
    {
      question: "¿El conversor llama a un nodo RPC?",
      answer:
        "No. Hace las cuentas en tu navegador a partir de tiempos de bloque fijos y del punto de referencia integrado o escrito, y no envía nada por la red.",
    },
  ],
};
