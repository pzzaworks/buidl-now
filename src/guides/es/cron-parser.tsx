import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every run time below comes from cron-parser 5.4 and is asserted in
// src/tools/__tests__/cron-parser.test.tsx (start 2026-01-15T10:07:00Z, tz UTC).
const exampleRows = [
  ["*/5 * * * *", "Cada 5 minutos", "10:10, 10:15, 10:20 del 15 ene"],
  ["30 3 * * *", "Cada día a las 03:30", "16, 17 y 18 ene a las 03:30"],
  ["0 9 * * 1-5", "Días laborables a las 09:00", "vie 16 ene, lun 19 ene, mar 20 ene a las 09:00"],
  ["0 0 1 * *", "Medianoche del día 1 de cada mes", "1 feb, 1 mar, 1 abr a las 00:00"],
  ["0 */6 * * *", "Cada 6 horas, en punto", "15 ene 12:00, 15 ene 18:00, 16 ene 00:00"],
  ["*/15 9-17 * * 1-5", "Cada 15 minutos, de 09:00 a 17:45, días laborables", "10:15, 10:30, 10:45 del 15 ene"],
  ["0 0 1,15 * *", "Medianoche de los días 1 y 15", "1 feb, 15 feb, 1 mar"],
  ["0 12 * * SUN", "Domingos a mediodía", "18 ene, 25 ene, 1 feb a las 12:00"],
  ["0 0 L * *", "Medianoche del último día del mes", "31 ene, 28 feb, 31 mar"],
  ["0 0 * * 5L", "Medianoche del último viernes del mes", "30 ene, 27 feb, 27 mar"],
  ["0 0 * * 1#1", "Medianoche del primer lunes del mes", "2 feb, 2 mar, 6 abr"],
  ["@weekly", "Domingos a medianoche", "18 ene, 25 ene, 1 feb"],
].map(([expression, meaning, runs]) => [<C key="expr">{expression}</C>, meaning, runs]);

export const guide: ToolGuide = {
  heading: "Analizador de expresiones cron",
  features: [
    "Descripción en lenguaje claro de una expresión cron",
    "De 1 a 20 próximas ejecuciones en ISO 8601 UTC",
    "Expresiones de 5 campos y de 6 campos (segundos)",
    "Rangos, listas, pasos, L, #, H y macros del estilo @daily",
    "Preajustes de un clic para programaciones habituales",
  ],
  body: (
    <>
      <Section title="Analiza una expresión cron">
        <P>
          Escribe o pega una expresión como <C>*/5 * * * *</C>, elige cuántas ejecuciones
          próximas quieres ver (de 1 a 20) y pulsa <strong>Analizar expresión</strong>. Obtienes
          una descripción de una línea de la programación y las próximas ejecuciones como
          timestamps ISO 8601 en UTC, listas para copiar. Si la expresión no es válida, se muestra
          en su lugar el error del parser, por ejemplo{" "}
          <C>Constraint error, got value 60 expected range 0-59</C>.
        </P>
        <P>
          La programación se calcula con la librería de código abierto{" "}
          <Ext href="https://www.npmjs.com/package/cron-parser">cron-parser</Ext> (versión 5.4)
          en tu navegador, en la zona horaria local de tu navegador, y luego se muestra en UTC. La
          herramienta no envía la expresión a ningún servidor ni la guarda. La descripción cubre
          minutos, horas, días, meses y días de la semana; para las formas que no sabe describir
          (un valor de segundos distinto de 0, <C>L</C>, <C>#</C> o los dos campos de día
          definidos) dice «Se ejecuta según la programación», y la lista de ejecuciones es la
          referencia fiable. Para{" "}
          <ToolLink id="cron-generator" locale="es">
            crear una expresión cron de forma visual
          </ToolLink>
          , usa el generador y pega aquí el resultado.
        </P>
      </Section>

      <Section title="Chuleta de sintaxis cron">
        <P>
          Una expresión estándar tiene cinco campos separados por espacios. Si das seis, el
          primero son los segundos.
        </P>
        <Table
          head={["Campo", "Valores permitidos", "Notas"]}
          rows={[
            ["Segundo (opcional, solo con 6 campos)", "0-59", "Primer campo cuando hay seis"],
            ["Minuto", "0-59", ""],
            ["Hora", "0-23", "Reloj de 24 horas"],
            ["Día del mes", "1-31", <>También <C>L</C></>],
            ["Mes", "1-12", <><C>JAN</C>-<C>DEC</C> también funcionan</>],
            ["Día de la semana", "0-7", <>0 y 7 son domingo; <C>SUN</C>-<C>SAT</C> también funcionan</>],
          ]}
        />
        <Table
          head={["Sintaxis", "Significado", "Ejemplo"]}
          rows={[
            [<C key="c">*</C>, "Cualquier valor", <><C>* * * * *</C> cada minuto</>],
            [<C key="c">?</C>, "Cualquier valor (alias de *)", <><C>0 0 ? * MON</C></>],
            [<C key="c">,</C>, "Lista", <><C>0 0 1,15 * *</C> los días 1 y 15</>],
            [<C key="c">-</C>, "Rango", <><C>0 9 * * 1-5</C> de lunes a viernes</>],
            [<C key="c">/</C>, "Paso", <><C>*/5</C> uno de cada 5 valores; <C>5/15</C> significa 5, 20, 35, 50</>],
            [<C key="c">L</C>, "Último", <><C>L</C> en el día del mes es el último día; <C>5L</C> en el día de la semana es el último viernes</>],
            [<C key="c">#</C>, "N-ésimo día de la semana del mes", <><C>1#1</C> primer lunes, <C>2#3</C> tercer martes</>],
            [<C key="c">H</C>, "Un valor que se elige por ti", <><C>H 3 * * *</C> se ejecuta una vez en la hora 3; aquí el minuto es aleatorio en cada análisis</>],
          ]}
        />
        <P>
          Macros: <C>@yearly</C> (igual que <C>@annually</C>), <C>@monthly</C>, <C>@weekly</C>,{" "}
          <C>@daily</C>, <C>@hourly</C>, además de <C>@minutely</C>, <C>@secondly</C>,{" "}
          <C>@weekdays</C> y <C>@weekends</C>. Tienen que ir en minúsculas. <C>@reboot</C>,{" "}
          <C>@midnight</C> y la <C>W</C> de Quartz (día laborable más cercano) no son compatibles
          y devuelven un error.
        </P>
      </Section>

      <Section title="Ejemplos comunes de cron">
        <P>
          Las tres próximas ejecuciones de cada expresión, contadas desde el 2026-01-15 10:07 UTC
          (un jueves) con la zona horaria en UTC. Pulsa un preajuste en la herramienta o pega
          cualquier fila para comprobarla con tu propio reloj.
        </P>
        <Table head={["Expresión", "Significado", "Próximas 3 ejecuciones (UTC)"]} rows={exampleRows} />
        <P>
          Una trampa: cuando están definidos tanto el día del mes como el día de la semana, cron
          se ejecuta cuando coincide <em>cualquiera</em> de los dos. <C>0 0 1-7 * 1</C> no es «el
          primer lunes»; se dispara todos los lunes y cada uno de los días del 1 al 7 (19 ene, 26
          ene, 1 feb, 2 feb). Usa <C>0 0 * * 1#1</C> para el primer lunes.
        </P>
      </Section>

      <Section title="5 campos frente a 6 campos (segundos) frente a Quartz">
        <List>
          <Item>
            <strong>Cron de Unix (5 campos)</strong>: minuto, hora, día del mes, mes, día de la
            semana. Es lo que usan los archivos crontab, y la unidad más pequeña es un minuto.
          </Item>
          <Item>
            <strong>6 campos con los segundos primero</strong>: lo usan cron-parser y varios otros
            programadores de tareas de JavaScript. <C>0 30 9 * * *</C> es las 09:30:00 cada día, y{" "}
            <C>*/10 * * * * *</C> se ejecuta cada 10 segundos (10:07:10, 10:07:20, 10:07:30).
          </Item>
          <Item>
            <strong>
              <Ext href="https://www.quartz-scheduler.org/documentation/quartz-2.3.0/tutorials/crontrigger.html">
                Quartz
              </Ext>
            </strong>{" "}
            (Java): 6 o 7 campos, con los segundos primero y un año opcional al final. Uno de los
            dos campos de día debe ser <C>?</C>, y el día de la semana va de 1 a 7, con el 1 como
            domingo.
          </Item>
        </List>
        <P>
          Este parser usa la numeración de Unix, así que una expresión de Quartz pegada puede
          significar otra cosa: en Quartz <C>0 0 12 ? * 2</C> es el lunes a mediodía, pero aquí el
          día 2 es martes. Una expresión de 7 campos con año se rechaza con «too many fields».
          Antes de copiar una programación entre sistemas, comprueba qué dialecto usa el destino.
        </P>
      </Section>

      <Section title="Zonas horarias y horario de verano">
        <P>
          Un demonio cron evalúa la expresión en su propia zona horaria, que en muchos servidores
          y programadores alojados es UTC. <C>0 9 * * *</C> en una máquina en UTC se ejecuta a las
          09:00 UTC, que son las 04:00 en Nueva York en invierno. Esta herramienta evalúa la
          expresión en la zona horaria de tu navegador y muestra UTC, así que en un portátil
          configurado en Berlín en enero, <C>0 9 * * *</C> lista <C>08:00:00.000Z</C>. Si tu
          servidor funciona en UTC, solo puedes leer la parte de la hora del resultado como la
          hora a la que se ejecutará la tarea allí cuando tu propio reloj también esté en UTC.
        </P>
        <P>
          El horario de verano desplaza las programaciones locales respecto a UTC. Con la zona
          horaria en <C>America/New_York</C>, <C>0 9 * * *</C> se ejecuta a las 14:00Z hasta el 7
          de marzo de 2026 y a las 13:00Z a partir del 8 de marzo. Esa noche las 02:30 no existen,
          y cron-parser ejecuta <C>30 2 * * *</C> a las 03:30 hora local en su lugar; el 1 de
          noviembre de 2026, cuando las 01:30 ocurren dos veces, ejecuta <C>30 1 * * *</C> una
          sola vez. Otras implementaciones de cron tratan estas horas de forma distinta, así que
          mantén las tareas fuera de la franja de 01:00 a 03:00 o programa en UTC. Para comparar
          ejecuciones con los logs, puedes{" "}
          <ToolLink id="epoch-converter" locale="es">
            convertir las horas de ejecución en timestamps Unix
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Analiza cron en código">
        <P>
          La misma librería funciona en Node.js. Pasa <C>tz</C> para fijar la zona horaria y{" "}
          <C>currentDate</C> para empezar a contar desde un momento concreto:
        </P>
        <Pre label="JavaScript (npm install cron-parser)">{`
import { CronExpressionParser } from "cron-parser";

const interval = CronExpressionParser.parse("*/15 9-17 * * 1-5", {
  currentDate: "2026-01-15T10:07:00Z",
  tz: "UTC",
});

for (const date of interval.take(3)) {
  console.log(date.toDate().toISOString());
}
// 2026-01-15T10:15:00.000Z
// 2026-01-15T10:30:00.000Z
// 2026-01-15T10:45:00.000Z
`}</Pre>
        <P>
          En Python, <Ext href="https://pypi.org/project/croniter/">croniter</Ext> hace el mismo
          trabajo:
        </P>
        <Pre label="Python (pip install croniter)">{`
from datetime import datetime, timezone
from croniter import croniter

base = datetime(2026, 1, 15, 10, 7, tzinfo=timezone.utc)
schedule = croniter("*/15 9-17 * * 1-5", base)

for _ in range(3):
    print(schedule.get_next(datetime).isoformat())
`}</Pre>
        <P>
          Un <C>try</C>/<C>catch</C> alrededor de <C>CronExpressionParser.parse</C> sirve también
          como validador: lanza una excepción con valores fuera de rango, caracteres desconocidos
          y más de seis campos. Tienes más contexto sobre el formato en{" "}
          <Ext href="https://en.wikipedia.org/wiki/Cron">Wikipedia</Ext>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo se lee una expresión cron?",
      answer:
        "Lee los cinco campos de izquierda a derecha: minuto, hora, día del mes, mes y día de la semana. Un asterisco significa cualquier valor, así que 30 3 * * * es el minuto 30 de la hora 3 de todos los días, es decir, las 03:30 cada día. Si hay seis campos, el primero son los segundos.",
    },
    {
      question: "¿Qué significa */5 en cron?",
      answer:
        "Es un paso: uno de cada cinco valores del campo, empezando por el más bajo. En el campo de minutos, */5 significa los minutos 0, 5, 10 y así hasta 55, así que la tarea se ejecuta cada 5 minutos. Un valor inicial cambia el desfase: 5/15 significa los minutos 5, 20, 35 y 50.",
    },
    {
      question: "¿Cómo veo las próximas ejecuciones de una tarea cron?",
      answer:
        "Pega la expresión en el analizador de arriba, elige cuántas ejecuciones quieres (hasta 20) y pulsa Analizar expresión. La herramienta lista las próximas ejecuciones como timestamps ISO 8601 en UTC, calculadas en la zona horaria de tu navegador. En código, take() de cron-parser o get_next() de croniter devuelven la misma lista.",
    },
    {
      question: "¿Cuál es la diferencia entre cron de 5 campos y de 6 campos?",
      answer:
        "Una expresión de 5 campos empieza por los minutos, así que el intervalo más corto es un minuto. Una expresión de 6 campos añade un campo de segundos al principio, que admiten librerías como cron-parser: 0 30 9 * * * es las 09:30:00 cada día. Quartz también pone los segundos primero y permite un séptimo campo para el año.",
    },
    {
      question: "¿Cron usa UTC o la hora local?",
      answer:
        "Cron usa la zona horaria de la máquina o el servicio que lo ejecuta, y muchos servidores y programadores alojados usan UTC. Esta herramienta evalúa la expresión en la zona horaria de tu navegador y muestra los resultados en UTC. Si una tarea se dispara a una hora inesperada, compara la zona horaria del servidor con la que tenías en mente.",
    },
    {
      question: "¿Qué significan L y # en cron?",
      answer:
        "L significa último: L en el campo del día del mes es el último día del mes, y 5L en el campo del día de la semana es el último viernes. # elige el n-ésimo día de la semana del mes, así que 1#1 es el primer lunes y 2#3 el tercer martes. Ambas son extensiones que el crontab clásico de Unix no acepta, pero cron-parser sí.",
    },
  ],
};
