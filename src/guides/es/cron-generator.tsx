import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every expression and description below is asserted in
// src/tools/__tests__/cron-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generador de expresiones cron",
  features: [
    "Crea una expresión cron de 5 campos con menús desplegables",
    "Seis preajustes de un clic para programaciones habituales",
    "Pasos para minutos y horas, y conjuntos de días laborables y fines de semana",
    "Descripción de la expresión en lenguaje claro",
    "Copia la expresión con un clic",
    "Funciona en tu navegador",
  ],
  body: (
    <>
      <Section title="Crea una expresión cron con menús desplegables">
        <P>
          Elige un valor en cada uno de los cinco desplegables, <strong>Minuto</strong>,{" "}
          <strong>Hora</strong>, <strong>Día del mes</strong>, <strong>Mes</strong> y{" "}
          <strong>Día de la semana</strong>, y el campo <strong>Expresión cron</strong> se
          actualiza sobre la marcha, con un botón de copiar al lado. Debajo, el cuadro{" "}
          <strong>Descripción legible para humanos</strong> vuelve a leer la expresión en lenguaje
          claro, para que compruebes que has creado lo que querías. Todos los campos empiezan en{" "}
          <strong>Cada (*)</strong>, lo que da <C>* * * * *</C>, «Cada minuto», y{" "}
          <strong>Restablecer valores predeterminados</strong> te devuelve ahí.
        </P>
        <P>
          La fila <strong>Preajustes rápidos</strong> rellena los cinco campos a la vez: Cada
          minuto, Cada hora, Todos los días a medianoche, Todos los días al mediodía, Cada lunes a
          las 9 AM y Cada día laborable a las 9 AM. Un preajuste es un punto de partida; después
          puedes cambiar cualquier desplegable. Por ejemplo, Cada día laborable a las 9 AM pone{" "}
          <C>0 9 * * 1-5</C>, descrito como «En el minuto 0, a las 9:00, de lunes a viernes».
        </P>
      </Section>

      <Section title="Qué ofrece cada desplegable">
        <Table
          caption="Valores disponibles en cada campo"
          head={["Campo", "Opciones", "Rango"]}
          rows={[
            ["Minuto", <>Cada, <C>*/5</C>, <C>*/10</C>, <C>*/15</C>, <C>*/30</C> o un minuto concreto</>, "0-59"],
            ["Hora", <>Cada, <C>*/2</C>, <C>*/4</C>, <C>*/6</C>, <C>*/12</C> o una hora concreta</>, "0-23"],
            ["Día del mes", "Cada o un día concreto", "1-31"],
            ["Mes", "Cada o un mes por su nombre (se guarda como su número)", "1-12"],
            ["Día de la semana", <>Cada, Días laborables (<C>1-5</C>), Fines de semana (<C>0,6</C>) o un día concreto</>, "0-6, el domingo es 0"],
          ]}
        />
        <P>
          La lista de horas muestra los valores como <C>09:00</C> para que se lean fácilmente,
          pero en la expresión solo entra la hora; los minutos salen del campo Minuto. Así, Minuto
          30 con Hora <C>*/2</C> da <C>30 */2 * * *</C>, «En el minuto 30, cada 2 horas», y Minuto
          0, Hora 0, Día del mes 1 y Mes Enero dan <C>0 0 1 1 *</C>, «En el minuto 0, a las 0:00,
          el día 1 del mes, en enero».
        </P>
        <P>
          Los desplegables cubren valores sueltos, algunos pasos y los dos conjuntos de días de la
          semana. Cron en sí también acepta listas como <C>0,30</C>, rangos como <C>9-17</C>,
          pasos en cualquier campo y nombres de meses o días. Para usarlos, copia la expresión
          generada, edítala a mano y pégala en el{" "}
          <ToolLink id="cron-parser" locale="es">
            analizador de expresiones cron
          </ToolLink>{" "}
          para ver las próximas ejecuciones. La guía del analizador también tiene la chuleta
          completa de la sintaxis.
        </P>
      </Section>

      <Section title="Cómo leer bien la descripción">
        <P>
          La descripción se construye campo a campo y se une con comas. Es una comprobación
          rápida, no un simulador de programaciones, pero sigue las reglas que usa cron cuando
          ejecuta la tarea:
        </P>
        <List>
          <Item>
            <strong>Un minuto con paso o con <C>*</C> y una hora fija se ejecuta varias veces.</strong>{" "}
            <C>*/15 9 * * *</C> se describe como «Cada 15 minutos, de 9:00 a 9:45»: cuatro
            ejecuciones, a las 09:00, 09:15, 09:30 y 09:45. <C>* 9 * * *</C> se lee «Cada minuto,
            de 9:00 a 9:59», 60 ejecuciones. Para una sola ejecución, pon un número en el campo
            Minuto: Minuto 0 con Hora 9 da <C>0 9 * * *</C>, «En el minuto 0, a las 9:00».
          </Item>
          <Item>
            <strong>Un minuto con paso y una hora con paso.</strong> <C>*/15 */2 * * *</C> se lee
            «Cada 15 minutos, cada 2 horas». Se aplican los dos pasos: la tarea se ejecuta cada 15
            minutos durante una hora de cada dos, de 00:00 a 00:45, luego de 02:00 a 02:45, y así
            sucesivamente.
          </Item>
          <Item>
            <strong>Día del mes y día de la semana juntos significan cualquiera de los dos.</strong>{" "}
            <C>0 0 15 * 1</C> se describe como «En el minuto 0, a las 0:00, el día 15 del mes o el
            lunes». El cron estándar lo ejecuta el día 15 <em>y</em> todos los lunes: cuando los
            dos campos de día están restringidos, cuenta cualquier día que coincida con uno de
            ellos. El{" "}
            <Ext href="https://man7.org/linux/man-pages/man5/crontab.5.html">manual de crontab(5)</Ext>{" "}
            lo explica con detalle. El mes sigue limitando a ambos, así que <C>0 9 1 1 1-5</C> se
            lee «En el minuto 0, a las 9:00, el día 1 del mes o de lunes a viernes, en enero». Deja
            uno de los dos campos de día en Cada para restringir solo por el otro.
          </Item>
          <Item>
            <strong>Las horas se muestran en el formato de tu idioma.</strong> En español se usa el
            reloj de 24 horas: la hora 0 es 0:00 (medianoche) y la hora 12 es 12:00 (mediodía). La
            expresión en sí siempre usa el reloj de 24 horas.
          </Item>
        </List>
        <P>
          Si tienes dudas, pega la expresión en el{" "}
          <ToolLink id="cron-parser" locale="es">
            analizador
          </ToolLink>{" "}
          o en{" "}
          <ToolLink id="crontab-guru" locale="es">
            Crontab Guru
          </ToolLink>
          , que muestran las próximas ejecuciones reales.
        </P>
      </Section>

      <Section title="Dónde usar la expresión">
        <P>
          El resultado es el formato clásico de cinco campos del cron de Unix, descrito en la{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9799919799/utilities/crontab.html">
            especificación POSIX de crontab
          </Ext>
          . Los mismos cinco campos funcionan en la mayoría de los programadores de tareas, con
          pequeñas diferencias:
        </P>
        <Pre label="crontab -e">{`
# minute hour day-of-month month day-of-week  command
0 9 * * 1-5  /usr/local/bin/backup.sh
`}</Pre>
        <Pre label="GitHub Actions">{`
on:
  schedule:
    - cron: "0 9 * * 1-5"
`}</Pre>
        <Pre label="Kubernetes CronJob">{`
spec:
  schedule: "0 9 * * 1-5"
  timeZone: "Etc/UTC"
`}</Pre>
        <List>
          <Item>
            Una línea de crontab se ejecuta en la zona horaria del servidor. Las{" "}
            <Ext href="https://docs.github.com/en/actions/writing-workflows/choosing-when-your-workflow-runs/events-that-trigger-workflows#schedule">
              programaciones de GitHub Actions
            </Ext>{" "}
            siempre se ejecutan en UTC, pueden empezar tarde cuando los runners están ocupados y no
            se ejecutan con más frecuencia que cada 5 minutos.
          </Item>
          <Item>
            Un{" "}
            <Ext href="https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/">
              CronJob de Kubernetes
            </Ext>{" "}
            usa la zona horaria del controlador salvo que definas <C>timeZone</C>.
          </Item>
          <Item>
            Quartz y Spring esperan seis campos o más, empezando por los segundos, así que una
            expresión de cinco campos de esta herramienta necesita un <C>0</C> delante allí.
            Quartz también exige <C>?</C> en uno de los dos campos de día.
          </Item>
        </List>
        <P>
          Como la hora que eliges se interpreta en la zona horaria que use el programador, decide
          eso primero. Las 9 AM en un servidor en UTC no son las 9 AM en tu oficina. Para
          convertir una ejecución prevista en un timestamp Unix y compararla con los logs, usa el{" "}
          <ToolLink id="epoch-converter" locale="es">
            conversor de epoch
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Funciona en tu navegador">
        <P>
          La expresión y su descripción las construye JavaScript en la propia página a medida que
          cambias los desplegables. No se envía nada a ningún servidor ni se guarda, y la
          herramienta no programa ni ejecuta nada: solo escribe el texto que pegas en tu propio
          programador de tareas.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo creo una expresión cron para todos los días laborables a las 9 AM?",
      answer:
        "Pulsa el preajuste Cada día laborable a las 9 AM, o pon Minuto en 0, Hora en 9 y Día de la semana en Días laborables (1-5). El resultado es 0 9 * * 1-5. Se ejecuta a las 09:00 en la zona horaria del programador en el que lo pegues.",
    },
    {
      question: "¿Qué significa */15 en una expresión cron?",
      answer:
        "Es un paso: uno de cada 15 valores del campo, empezando por el más bajo. En el campo de minutos, */15 se ejecuta en los minutos 0, 15, 30 y 45 de cada hora que permitan los demás campos.",
    },
    {
      question: "¿Por qué mi tarea se ejecuta más días de lo que esperaba?",
      answer:
        "Si defines tanto Día del mes como Día de la semana, el cron estándar ejecuta la tarea cuando coincide cualquiera de los dos, y la descripción lo indica: 0 0 15 * 1 se lee «el día 15 del mes o el lunes» y se ejecuta el día 15 y todos los lunes. Deja uno de los dos campos en Cada (*) para restringir solo por el otro.",
    },
    {
      question: "¿Puedo crear expresiones con rangos o listas?",
      answer:
        "Los desplegables ofrecen valores sueltos, algunos pasos y los conjuntos de días laborables y fines de semana. Para listas como 0,30 o rangos como 9-17, copia la expresión, edítala a mano y comprueba las ejecuciones con el analizador de expresiones cron.",
    },
    {
      question: "¿El generador de cron usa mi zona horaria?",
      answer:
        "No. Una expresión cron no tiene zona horaria propia. Las horas que eliges se interpretan en la zona horaria del sistema que ejecuta la tarea, que es UTC en GitHub Actions y en muchos servidores.",
    },
  ],
};
