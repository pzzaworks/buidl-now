import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every description, normalized field list, run list and error below is asserted
// in src/tools/__tests__/crontab-guru-guide.test.tsx.

const exampleRows = [
  ["*/15 * * * *", "Cada 15 minutos", "*/15 * * * *"],
  ["0 9 * * MON-FRI", "en el minuto 0, a la hora 9, los días laborables 1-5", "0 9 * * 1-5"],
  ["0 */2 * * *", "en el minuto 0, cada 2 horas", "0 */2 * * *"],
  ["30 4 1,15 * *", "en el minuto 30, a la hora 4, el día 1,15 del mes", "30 4 1,15 * *"],
  ["0 12 * JAN,JUL *", "en el minuto 0, a la hora 12, en los meses 1,7", "0 12 * 1,7 *"],
  ["5 4 * * sun", "en el minuto 5, a la hora 4, el domingo", "5 4 * * 0"],
  ["@weekly", "en el minuto 0, a la hora 0, el domingo", "0 0 * * 0"],
  ["@yearly", "en el minuto 0, a la hora 0, el día 1 del mes, en enero", "0 0 1 1 *"],
  ["23 0-20/2 * * *", "Se ejecuta según la programación", "23 0-20/2 * * *"],
].map(([expression, description, fields]) => [<C key="e">{expression}</C>, description, <C key="f">{fields}</C>]);

export const guide: ToolGuide = {
  heading: "Crontab Guru: explica una programación de crontab",
  features: [
    "Descripción en lenguaje claro de una programación de crontab de 5 campos",
    "Desglose de campos con nombres y macros normalizados a números",
    "Próximas 5 ejecuciones en ISO 8601 UTC",
    "Macros estándar: @yearly, @annually, @monthly, @weekly, @daily y @hourly",
    "Doce expresiones comunes para cargar con un clic",
  ],
  body: (
    <>
      <Section title="Explica una línea de crontab">
        <P>
          Escribe los cinco campos de programación de una línea de crontab en{" "}
          <strong>Expresión cron</strong> y pulsa <strong>Analizar expresión</strong> o Intro.
          Deja fuera la parte del comando: <C>30 4 1,15 * *</C>, no{" "}
          <C>30 4 1,15 * * /usr/local/bin/backup.sh</C>. El resultado tiene tres partes:
        </P>
        <List>
          <Item>una descripción de una línea de la programación;</Item>
          <Item>
            el <strong>Desglose de campos</strong>, que muestra cada uno de los cinco campos bajo
            su nombre (minuto, hora, día del mes, mes, día de la semana) tras la normalización,
            tal como se aplican;
          </Item>
          <Item>
            las <strong>Próximas 5 horas de ejecución (UTC)</strong> como timestamps ISO 8601.
          </Item>
        </List>
        <P>
          La lista <strong>Expresiones cron comunes</strong> carga con un clic una de doce
          programaciones típicas, cada una etiquetada con su descripción. El análisis usa la
          librería de código abierto{" "}
          <Ext href="https://www.npmjs.com/package/cron-parser">cron-parser</Ext> en tu navegador;
          no se envía nada a ningún servidor.
        </P>
      </Section>

      <Section title="Los cinco campos de crontab">
        <Pre label="Línea de crontab">{`
┌───────── minute (0-59)
│ ┌─────── hour (0-23)
│ │ ┌───── day of month (1-31)
│ │ │ ┌─── month (1-12 or JAN-DEC)
│ │ │ │ ┌─ day of week (0-7 or SUN-SAT, 0 and 7 are Sunday)
│ │ │ │ │
30 4 1,15 * *  /usr/local/bin/backup.sh
`}</Pre>
        <P>
          Cada campo acepta <C>*</C> para cualquier valor, un número, una lista (<C>1,15</C>), un
          rango (<C>1-5</C>) o un paso (<C>*/15</C>, <C>0-20/2</C>). Los nombres de meses y días
          de la semana no distinguen mayúsculas y minúsculas. El formato se describe en la página
          del manual{" "}
          <Ext href="https://man7.org/linux/man-pages/man5/crontab.5.html">crontab(5)</Ext> y,
          para la base POSIX, en la especificación{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9799919799/utilities/crontab.html">
            POSIX crontab
          </Ext>
          , que no incluye nombres, pasos ni macros.
        </P>
      </Section>

      <Section title="Programaciones de ejemplo">
        <P>
          La descripción y los campos normalizados que muestra la herramienta para cada
          expresión. Los nombres se convierten en números, <C>7</C> pasa a ser <C>0</C> para el
          domingo y las macros se expanden:
        </P>
        <Table
          caption="Ejemplos de crontab con la descripción y el desglose de campos de la herramienta"
          head={["Expresión", "Descripción", "Desglose de campos"]}
          rows={exampleRows}
        />
        <P>
          Las descripciones se construyen a partir de frases cortas y cubren números sueltos,
          listas, rangos y pasos <C>*/n</C>. Para formas fuera de eso, como un rango con paso (
          <C>0-20/2</C>), <C>L</C>, <C>#</C> o una programación que define los dos campos de día,
          la herramienta dice <C>Se ejecuta según la programación</C> en lugar de adivinar, y la
          lista de ejecuciones es donde hay que comprobarlo.
        </P>
      </Section>

      <Section title="Próximas ejecuciones y zonas horarias">
        <P>
          Las ejecuciones se calculan en la zona horaria local de tu navegador y se muestran en
          UTC. Empezando a las 10:07 UTC, <C>*/15 * * * *</C> lista:
        </P>
        <Pre label="Próximas 5 horas de ejecución (UTC)">{`
1.  2026-01-15T10:15:00.000Z
2.  2026-01-15T10:30:00.000Z
3.  2026-01-15T10:45:00.000Z
4.  2026-01-15T11:00:00.000Z
5.  2026-01-15T11:15:00.000Z
`}</Pre>
        <P>
          Con horas fijas, la zona importa. El demonio cron de un servidor usa la zona horaria del
          servidor (a menudo UTC), así que <C>0 9 * * *</C> se ejecuta allí a las 09:00. En un
          navegador configurado en Berlín en invierno, la herramienta lista la misma expresión a
          las <C>08:00:00.000Z</C>, porque evalúa las 09:00 hora de Berlín. Compara las horas UTC
          con el reloj del servidor, no con el tuyo.
        </P>
      </Section>

      <Section title="Errores comunes">
        <List>
          <Item>
            <strong>Día del mes y día de la semana juntos</strong>: cron se ejecuta cuando
            coincide cualquiera de los dos campos. <C>0 0 1-7 * 1</C> se dispara todos los lunes y
            cada uno de los días del 1 al 7, no solo el primer lunes, y la herramienta lo indica
            debajo de la descripción. Por eso, un campo que cubre todos los días, como{" "}
            <C>1-31</C>, hace que la programación sea diaria: <C>0 0 1-31 * 1</C> se muestra como{" "}
            <C>0 0 * * *</C>, <C>A medianoche todos los días</C>.
          </Item>
          <Item>
            <strong>Un campo de día que empieza por <C>*</C></strong> invierte la regla. Vixie
            cron y cronie solo se ejecutan entonces los días que coinciden con los dos campos, así
            que <C>0 0 */2 * 1</C> se dispara los lunes que caen en un día impar del mes (en enero
            de 2026, el 5 y el 19), no todos los lunes y todos los días impares. La lista de
            ejecuciones sigue esta regla, cosa que cron-parser por sí solo no hace.
          </Item>
          <Item>
            <strong>Seis campos</strong>: crontab no tiene campo de segundos, así que{" "}
            <C>0 30 9 * * *</C> se rechaza con{" "}
            <C>
              Una programación de crontab tiene exactamente 5 campos (minuto hora día-del-mes mes
              día-de-la-semana) o es una macro como @daily.
            </C>{" "}
            El mismo mensaje aparece con <C>@reboot</C>, que no tiene programación que mostrar, y
            con macros que cron no define, como <C>@midnight</C>.
          </Item>
          <Item>
            <strong>Valores fuera de rango</strong>: <C>60 * * * *</C> da{" "}
            <C>Constraint error, got value 60 expected range 0-59</C>, y <C>0 0 * * 8</C> da{" "}
            <C>Constraint error, got value 8 expected range 0-7</C>.
          </Item>
          <Item>
            <strong>Caracteres no admitidos</strong>: <C>a b c d e</C> da{" "}
            <C>Invalid characters, got value: a</C>.
          </Item>
          <Item>
            <strong>Extensiones</strong>: la herramienta también acepta las extensiones de
            cron-parser <C>L</C>, <C>#</C> y <C>?</C>. Vixie cron y cronie estándar no las
            aceptan, así que prueba esas programaciones en el sistema que las va a ejecutar.
          </Item>
          <Item>
            <strong>Signos de porcentaje</strong>: en la parte del comando de una línea de crontab
            real, un <C>%</C> sin escapar inicia la entrada estándar, así que <C>date +%F</C> debe
            escribirse como <C>date +\%F</C>.
          </Item>
        </List>
      </Section>

      <Section title="Herramientas relacionadas">
        <P>
          Para hasta 20 ejecuciones, expresiones de 6 campos con segundos y la referencia
          completa de la sintaxis, usa el{" "}
          <ToolLink id="cron-parser" locale="es">
            analizador de expresiones cron
          </ToolLink>
          . Para crear una expresión con menús desplegables en lugar de escribirla, usa el{" "}
          <ToolLink id="cron-generator" locale="es">
            generador de cron
          </ToolLink>
          . Para comparar una hora de ejecución con un timestamp Unix de tus logs, usa el{" "}
          <ToolLink id="epoch-converter" locale="es">
            conversor de epoch
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Qué significa */15 * * * * en crontab?",
      answer:
        "Se ejecuta cada 15 minutos: en los minutos 0, 15, 30 y 45 de cada hora, todos los días. El */15 del campo de minutos es un paso sobre todo el rango 0-59.",
    },
    {
      question: "¿Cómo ejecuto una tarea cron solo los días laborables?",
      answer:
        "Pon 1-5 (o MON-FRI) en el campo del día de la semana. 0 9 * * 1-5 se ejecuta a las 09:00 de lunes a viernes, y la herramienta lo describe como «en el minuto 0, a la hora 9, los días laborables 1-5».",
    },
    {
      question: "¿El domingo es 0 o 7 en cron?",
      answer:
        "Las dos cosas. Los días de la semana 0 y 7 son domingo, y la herramienta normaliza el 7 a 0 en el desglose de campos. El lunes es 1 y el sábado es 6.",
    },
    {
      question: "¿Por qué la herramienta rechaza mi expresión de 6 campos?",
      answer:
        "Una línea de crontab tiene exactamente cinco campos de programación, empezando por el minuto. Un sexto campo para los segundos es una función de algunas librerías y programadores de tareas, no de cron. Usa el Analizador de expresiones CRON de este sitio para expresiones de 6 campos.",
    },
    {
      question: "¿Qué zona horaria usa cron?",
      answer:
        "La zona horaria de la máquina o el servicio que ejecuta el demonio cron, que en muchos servidores es UTC. Esta herramienta evalúa la programación en la zona horaria de tu navegador y lista las ejecuciones en UTC, así que comprueba la zona del servidor antes de confiar en una hora fija.",
    },
  ],
};
