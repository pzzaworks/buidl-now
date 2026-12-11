import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "Convertidor de epoch: de timestamp Unix a fecha y viceversa",
  features: [
    "Hora actual del epoch Unix en vivo",
    "De timestamp Unix a fecha ISO 8601 (UTC)",
    "De fecha a timestamp Unix",
    "Detección automática de segundos, milisegundos, microsegundos y nanosegundos",
    "Conversión por lotes, un timestamp por línea",
    "De segundos a días, horas, minutos y segundos",
  ],
  body: (
    <>
      <Section title="Convierte un timestamp Unix">
        <P>
          El recuadro de arriba muestra la hora actual del epoch Unix en segundos, actualizándose
          cada segundo, con el mismo instante como fecha UTC debajo. Bajo él hay cuatro paneles:
        </P>
        <List>
          <Item>
            <strong>Timestamp y fecha.</strong> Escribe o pega un timestamp y la fecha ISO 8601
            aparece mientras escribes, con la unidad detectada (<C>s</C>, <C>ms</C>, <C>µs</C> o{" "}
            <C>ns</C>) junto al campo. También funciona al revés: escribe una fecha en el segundo
            campo y aparece el timestamp en segundos. Si pulsas{" "}
            <strong>Timestamp a fecha legible</strong> con el campo vacío, se carga el segundo
            actual.
          </Item>
          <Item>
            <strong>Entrada manual de fecha.</strong> Rellena el año, el mes y el día, y
            opcionalmente la hora, el minuto y el segundo, para obtener el timestamp en segundos.
            Estos campos se interpretan en la zona horaria local de tu navegador.
          </Item>
          <Item>
            <strong>Conversión por lotes.</strong> Pega muchos timestamps, uno por línea, y
            conviértelos todos a la vez.
          </Item>
          <Item>
            <strong>Segundos a días, horas, minutos.</strong> Divide una duración en sus partes:{" "}
            <C>90061</C> se convierte en <C>1 día, 1 hora, 1 minuto, 1 segundo</C>.
          </Item>
        </List>
        <P>
          Todo se calcula en tu navegador; la herramienta no envía ni guarda tus timestamps.
        </P>
      </Section>

      <Section title="¿Segundos o milisegundos?">
        <P>
          Un timestamp Unix cuenta el tiempo transcurrido desde 1970-01-01T00:00:00Z, pero cada
          sistema cuenta en unidades distintas: las herramientas de Unix y la mayoría de las API
          usan segundos, JavaScript usa milisegundos, y algunas bases de datos, sistemas de
          trazas y logs de alta resolución usan microsegundos o nanosegundos. El convertidor
          elige la unidad según el tamaño del número:
        </P>
        <Table
          caption="Unidades de timestamp y cómo se detectan"
          head={["Unidad", "Dígitos hoy", "Se lee en esta unidad cuando el valor está", "2024-01-01T00:00:00Z"]}
          rows={[
            ["Segundos (s)", "10", "por debajo de 10^11", <C key="e">1704067200</C>],
            ["Milisegundos (ms)", "13", "entre 10^11 y 10^14", <C key="e">1704067200000</C>],
            ["Microsegundos (µs)", "16", "entre 10^14 y 10^17", <C key="e">1704067200000000</C>],
            ["Nanosegundos (ns)", "19", "en 10^17 o por encima", <C key="e">1704067200000000000</C>],
          ]}
        />
        <P>
          Comparar magnitudes en lugar de contar dígitos hace que los valores cortos y negativos
          se lean bien. <C>946684800</C> solo tiene 9 dígitos, pero se lee como segundos y da{" "}
          <C>2000-01-01T00:00:00.000Z</C>, <C>0</C> es el propio epoch y <C>-86400</C> es un día
          antes, <C>1969-12-31T00:00:00.000Z</C>. También se acepta una fracción decimal, así que
          un valor de <C>time.time()</C> de Python como <C>1700000000.123</C> se convierte en{" "}
          <C>2023-11-14T22:13:20.123Z</C>.
        </P>
        <P>
          Hay dos límites que conviene conocer. El resultado tiene precisión de milisegundos, así
          que los dígitos extra de microsegundos y nanosegundos se descartan:{" "}
          <C>1704067200123456789</C> se muestra como <C>2024-01-01T00:00:00.123Z</C>. Y los
          rangos solo se solapan en los bordes: un timestamp en milisegundos anterior al
          1973-03-03 (por debajo de 10^11) se lee como segundos, y un valor en segundos posterior
          al año 5138 se leería como milisegundos.
        </P>
      </Section>

      <Section title="Obtén el epoch actual en tu lenguaje">
        <P>
          Cada línea indica si devuelve segundos o milisegundos; confundirlos es el error más
          común con los timestamps.
        </P>
        <Pre label="JavaScript / TypeScript">{`Math.floor(Date.now() / 1000);              // seconds
Date.now();                                 // milliseconds
new Date(1704067200 * 1000).toISOString();  // "2024-01-01T00:00:00.000Z"`}</Pre>
        <Pre label="Python">{`import time
from datetime import datetime, timezone

int(time.time())   # seconds
time.time_ns()     # nanoseconds
datetime.fromtimestamp(1704067200, tz=timezone.utc).isoformat()
# '2024-01-01T00:00:00+00:00'`}</Pre>
        <Pre label="Go">{`time.Now().Unix()       // seconds
time.Now().UnixMilli()  // milliseconds (Go 1.17+)
time.Unix(1704067200, 0).UTC().Format(time.RFC3339)  // "2024-01-01T00:00:00Z"`}</Pre>
        <Pre label="Rust">{`use std::time::{SystemTime, UNIX_EPOCH};

let since_epoch = SystemTime::now()
    .duration_since(UNIX_EPOCH)
    .expect("system clock is before 1970");
let seconds: u64 = since_epoch.as_secs();   // seconds
let millis: u128 = since_epoch.as_millis(); // milliseconds`}</Pre>
        <Pre label="Solidity">{`uint256 nowSeconds = block.timestamp; // seconds`}</Pre>
        <Pre label="SQL">{`-- PostgreSQL
SELECT floor(extract(epoch FROM now()))::bigint;  -- seconds
SELECT to_timestamp(1704067200);                  -- timestamptz

-- MySQL
SELECT UNIX_TIMESTAMP();                          -- seconds

-- SQLite 3.38+
SELECT unixepoch();                               -- seconds
SELECT datetime(1704067200, 'unixepoch');         -- '2024-01-01 00:00:00'`}</Pre>
        <Pre label="Shell">{`date +%s                  # seconds
date -u -d @1704067200    # GNU date (Linux): timestamp to date
date -u -r 1704067200     # BSD date (macOS): timestamp to date`}</Pre>
      </Section>

      <Section title="UTC, ISO 8601 y zonas horarias">
        <P>
          Un timestamp Unix no tiene zona horaria: designa un único instante, el mismo en todas
          partes. El convertidor muestra ese instante en formato ISO 8601 en UTC, por ejemplo{" "}
          <C>2024-01-01T00:00:00.000Z</C>. La <C>Z</C> del final significa UTC (desfase cero).
          Para leerlo en hora local, suma tu desfase: el mismo instante son las 09:00 del 1 de
          enero en Tokio (UTC+9) y las 19:00 del 31 de diciembre en Nueva York (UTC-5). El tiempo
          Unix además ignora los segundos intercalares, así que todos los días tienen exactamente
          86,400 segundos.
        </P>
        <SubSection title="Cómo se interpretan las fechas que escribes">
          <List>
            <Item>
              Con <C>Z</C> o un desfase, la fecha es exacta: <C>2024-01-01T03:00:00+03:00</C> da{" "}
              <C>1704067200</C>.
            </Item>
            <Item>
              Una fecha sola, como <C>2024-01-01</C>, es la medianoche UTC y también da{" "}
              <C>1704067200</C>.
            </Item>
            <Item>
              Una fecha y hora sin desfase, como <C>2024-01-01T00:00:00</C>, y los campos de
              Entrada manual de fecha usan la zona horaria local de tu navegador. Añade <C>Z</C>{" "}
              cuando te refieras a UTC.
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Convierte timestamps por lotes">
        <P>
          Copia una columna de timestamps de un log, un CSV o el resultado de una base de datos,
          pégala en Conversión por lotes y pulsa el botón. Cada línea se convierte por separado,
          con su propia detección de unidad, así que puedes mezclar segundos y milisegundos. Las
          líneas en blanco se omiten y todo lo que no sea un timestamp se marca como «No válido»:
        </P>
        <Pre label="Timestamps (uno por línea)">{`1609459200
1640995200000
1672531200
hello`}</Pre>
        <Pre label="Resultados">{`1609459200 → 2021-01-01T00:00:00.000Z
1640995200000 → 2022-01-01T00:00:00.000Z
1672531200 → 2023-01-01T00:00:00.000Z
hello → No válido`}</Pre>
        <P>
          El resultado tiene un botón para copiar, así que puedes pegar la columna convertida de
          vuelta en tus notas o en tu ticket.
        </P>
      </Section>

      <Section title="El problema del año 2038">
        <P>
          Muchos sistemas antiguos guardan el tiempo Unix como un entero de 32 bits con signo en
          segundos. Su valor máximo es 2<sup>31</sup> - 1 = <C>2147483647</C>, que corresponde a{" "}
          <C>2038-01-19T03:14:07.000Z</C>. Un segundo después, el contador da la vuelta a{" "}
          <C>-2147483648</C>, que esos sistemas leen como <C>1901-12-13T20:45:52.000Z</C>.
        </P>
        <P>
          La solución es un valor de tiempo de 64 bits, que los sistemas operativos y lenguajes
          modernos de 64 bits ya usan. El riesgo está en dispositivos antiguos de 32 bits, formatos
          de archivo, protocolos y columnas de bases de datos: el tipo <C>TIMESTAMP</C> de MySQL,
          por ejemplo, se detiene en 2038-01-19 03:14:07 UTC. Los campos de 32 bits sin signo
          duran más, hasta <C>4294967295</C> = <C>2106-02-07T06:28:15.000Z</C>. Las fechas de
          JavaScript no se ven afectadas: cuentan milisegundos en un float de 64 bits y llegan
          mucho más allá de ambas fechas.
        </P>
      </Section>

      <Section title="Timestamps en blockchain">
        <P>
          Ethereum y las demás cadenas EVM usan el mismo reloj. En Solidity,{" "}
          <C>block.timestamp</C> es la hora del bloque en segundos Unix como <C>uint256</C>, así
          que puedes pegarlo directamente en el convertidor. Desde The Merge, los slots de
          Ethereum están separados 12 segundos, así que el intervalo entre dos bloques de mainnet
          es siempre un múltiplo de 12 segundos. Recuerda que el timestamp pertenece al bloque, no
          al momento en que se envió una transacción.
        </P>
        <P>
          Para pasar de una altura de bloque a su hora, usa{" "}
          <ToolLink id="block-timestamp-converter" locale="es">
            número de bloque a timestamp
          </ToolLink>
          . Para saber más sobre el propio epoch, consulta{" "}
          <Ext href="https://en.wikipedia.org/wiki/Unix_time">el tiempo Unix en Wikipedia</Ext>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cuál es la hora actual del epoch Unix?",
      answer:
        "Es el número de segundos transcurridos desde 1970-01-01T00:00:00Z, y el recuadro de arriba de esta página lo muestra en vivo, actualizándose cada segundo. En código, Math.floor(Date.now() / 1000) en JavaScript o int(time.time()) en Python devuelven el mismo valor.",
    },
    {
      question: "¿Por qué mi timestamp tiene 13 dígitos?",
      answer:
        "Está en milisegundos, la unidad que usa Date.now() de JavaScript. Divídelo entre 1000 para obtener segundos, o pégalo tal cual: el convertidor detecta los milisegundos automáticamente, igual que los microsegundos de 16 dígitos y los nanosegundos de 19 dígitos.",
    },
    {
      question: "¿Cómo convierto el tiempo epoch a una fecha?",
      answer:
        "Pega el timestamp en el campo Timestamp Unix y la fecha ISO 8601 en UTC aparece mientras escribes. Por ejemplo, 1704067200 se convierte en 2024-01-01T00:00:00.000Z.",
    },
    {
      question: "¿Un timestamp Unix está en UTC?",
      answer:
        "Un timestamp Unix no tiene zona horaria propia: cuenta los segundos desde la medianoche UTC del 1 de enero de 1970, así que el mismo número significa el mismo instante en todas partes. Este convertidor lo muestra como una fecha UTC terminada en Z.",
    },
    {
      question: "¿Qué pasa en 2038?",
      answer:
        "El 2038-01-19T03:14:07Z, el tiempo Unix supera 2147483647, el mayor entero de 32 bits con signo. Los sistemas que todavía guardan el tiempo en 32 bits dan la vuelta a un valor negativo que se lee como diciembre de 1901; los sistemas de 64 bits no se ven afectados.",
    },
    {
      question: "¿Cómo obtengo el timestamp actual en JavaScript o Python?",
      answer:
        "En JavaScript, Date.now() devuelve milisegundos y Math.floor(Date.now() / 1000) devuelve segundos. En Python, int(time.time()) devuelve segundos y time.time_ns() devuelve nanosegundos.",
    },
  ],
};
