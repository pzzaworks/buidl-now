import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every parse result below is asserted in src/tools/__tests__/user-agent-parser-guide.test.tsx.

const exampleRows = [
  ["Chrome 120 en Windows", "Chrome 120.0.0.0", "Windows 10/11", "Escritorio", "Blink 120.0.0.0"],
  ["Edge 120 en Windows", "Microsoft Edge 120.0.2210.91", "Windows 10/11", "Escritorio", "Blink 120.0.0.0"],
  ["Opera 106 en Windows", "Opera 106.0.0.0", "Windows 10/11", "Escritorio", "Blink 120.0.0.0"],
  ["Safari 17 en un Mac", "Safari 17.2", "macOS 10.15.7", "Escritorio", "WebKit 605.1"],
  ["Firefox 121 en Ubuntu", "Firefox 121.0", "Ubuntu", "Escritorio", "Gecko 121.0"],
  ["Safari en un iPhone", "Safari 17.0", "iOS 17.0", "Móvil, Apple, iPhone", "WebKit 605.1"],
  ["Safari en un iPad", "Safari 17.2", "iOS 17.2", "Tableta, Apple, iPad", "WebKit 605.1"],
  ["Chrome en un iPhone", "Chrome 120.0.6099.119", "iOS 17.2", "Móvil, Apple, iPhone", "WebKit 605.1"],
  ["Chrome en un Samsung Galaxy S9", "Chrome 74.0.3729.157", "Android 9", "Móvil, Samsung, SM-G960F", "Blink 74.0.3729.157"],
  ["Chrome en una tableta Android", "Chrome 120.0.0.0", "Android 13", "Tableta", "Blink 120.0.0.0"],
  ["Internet Explorer 11", "Internet Explorer 11.0", "Windows 7", "Escritorio", "Trident 7.0"],
  [<C key="c">curl/8.4.0</C>, "Desconocido", "Desconocido", "Escritorio", "Desconocido"],
];

export const guide: ToolGuide = {
  heading: "Analizador de cadenas User-Agent",
  features: [
    "Nombre y versión del navegador: Chrome, Edge, Firefox, Safari, Opera e Internet Explorer",
    "Sistema operativo y versión: Windows, macOS, Android, iOS, distribuciones Linux y Chrome OS",
    "Tipo de dispositivo (escritorio, móvil, tableta, smart TV), con fabricante y modelo cuando la cadena los incluye",
    "Motor de renderizado y versión: Blink, WebKit, Gecko, Trident y Presto",
    "Análisis con un clic del User-Agent de tu propio navegador",
    "Cadenas de ejemplo para probar",
  ],
  body: (
    <>
      <Section title="Analiza una cadena User-Agent">
        <P>
          Pega una cadena en <strong>Cadena User-Agent</strong> y pulsa{" "}
          <strong>Analizar User-Agent</strong>, o pulsa <strong>Analizar mi User-Agent</strong>{" "}
          para rellenar y analizar la cadena que envía tu propio navegador, que se muestra en la
          parte superior de la herramienta. Los tres botones de{" "}
          <strong>User-Agents de ejemplo</strong> (Chrome en Windows, Safari en iPhone, Chrome en
          macOS) cargan y analizan una cadena de muestra. El resultado tiene cuatro cuadros:
        </P>
        <List>
          <Item>
            <strong>Navegador</strong>: nombre y versión.
          </Item>
          <Item>
            <strong>Sistema operativo</strong>: nombre y versión.
          </Item>
          <Item>
            <strong>Dispositivo</strong>: tipo, fabricante y modelo.
          </Item>
          <Item>
            <strong>Motor de renderizado</strong>: nombre y versión.
          </Item>
        </List>
        <P>
          Los campos que el analizador no encuentra muestran <strong>Desconocido</strong> en los
          nombres y <strong>N/D</strong> en las versiones, fabricantes y modelos. El análisis
          ocurre en tu navegador mediante una serie de comprobaciones sobre la cadena; el texto
          que pegas no se envía a ningún sitio.
        </P>
      </Section>

      <Section title="Qué contiene una cadena User-Agent">
        <P>
          Los navegadores envían la cadena en la cabecera de petición <C>User-Agent</C>, definida
          en <Ext href="https://www.rfc-editor.org/rfc/rfc9110#field.user-agent">RFC 9110</Ext>{" "}
          como una lista de tokens de producto con comentarios opcionales entre paréntesis. En la
          práctica, casi todos los navegadores empiezan por <C>Mozilla/5.0</C> por compatibilidad
          histórica y luego enumeran la plataforma y los motores con los que quieren que se les
          trate:
        </P>
        <Pre label="Chrome 120 en Windows">{`
Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36
`}</Pre>
        <P>
          Aquí Chrome menciona WebKit, KHTML, Gecko y Safari, pero solo{" "}
          <C>Chrome/120.0.0.0</C> nombra el navegador real. Por eso los analizadores comprueban
          los tokens en un orden fijo: las cadenas de Edge y Opera también contienen un token de
          Chrome, y las de Chrome un token de Safari, así que Edge y Opera se comprueban antes que
          Chrome, y Chrome antes que Safari.
        </P>
        <Table
          caption="Resultados del análisis de cadenas User-Agent habituales"
          head={["Cadena", "Navegador", "SO", "Dispositivo", "Motor"]}
          rows={exampleRows}
        />
      </Section>

      <Section title="Cómo decide el analizador">
        <List>
          <Item>
            <strong>Navegador</strong>: se comprueba en este orden: <C>Firefox/</C> o{" "}
            <C>FxiOS/</C>, <C>Edg/</C> (también <C>EdgA/</C> y <C>EdgiOS/</C>), <C>OPR/</C> u{" "}
            <C>Opera/</C>, <C>CriOS/</C> o <C>Chrome/</C>, <C>Safari/</C> (donde la versión sale
            de <C>Version/</C>), y después <C>MSIE</C> o <C>Trident/</C>. Gana la primera
            coincidencia, así que Opera aparece como Opera con su versión de <C>OPR/</C>, no como
            Chrome.
          </Item>
          <Item>
            <strong>Windows</strong>: la versión NT se asocia a una versión comercial.{" "}
            <C>Windows NT 10.0</C> se muestra como <C>10/11</C> porque Windows 11 sigue enviando
            10.0; 6.3 es 8.1, 6.2 es 8 y 6.1 es 7.
          </Item>
          <Item>
            <strong>Dispositivos móviles de Apple</strong>: una cadena con <C>iPhone</C>,{" "}
            <C>iPad</C> o <C>iPod</C> es iOS, con la versión tomada de <C>OS 17_2</C> como 17.2.
            Estas cadenas también contienen <C>like Mac OS X</C>, así que se comprueban antes que
            macOS.
          </Item>
          <Item>
            <strong>Otros sistemas</strong>: <C>Mac OS X 10_15_7</C> se convierte en macOS
            10.15.7, la versión de Android se lee después de <C>Android</C>, y las cadenas Linux
            que mencionan Ubuntu, Fedora o Debian muestran esa distribución. <C>CrOS</C> es Chrome
            OS.
          </Item>
          <Item>
            <strong>Dispositivo</strong>: <C>iPad</C> es Tableta, <C>iPhone</C> e <C>iPod</C> son
            Móvil, todos con Apple como fabricante. <C>TV</C> es Smart TV. Una cadena{" "}
            <C>Android</C> es Móvil cuando contiene <C>Mobile</C> y Tableta cuando no, que es como
            los navegadores Android distinguen ambos casos. Las demás cadenas con <C>Mobile</C> son
            Móvil, con <C>Tablet</C> son Tableta, y todo lo demás es Escritorio. En Android, el
            modelo es el texto anterior a <C>Build/</C>, y los modelos que empiezan por{" "}
            <C>SM-</C> o contienen Pixel, Xiaomi o Redmi reciben Samsung, Google o Xiaomi como
            fabricante.
          </Item>
          <Item>
            <strong>Motor</strong>: todos los navegadores en iPhone, iPad e iPod son WebKit,
            porque Apple lo exige. En el resto, <C>Gecko/</C> es Gecko con la versión de{" "}
            <C>rv:</C>, un token <C>Chrome/</C> significa Blink (Chrome, Edge, Opera y otros
            navegadores Chromium) con la versión de Chromium, y cualquier otra cadena{" "}
            <C>AppleWebKit/</C>, como Safari en un Mac, es WebKit. Trident y Presto cubren las
            versiones antiguas de Internet Explorer y Opera.
          </Item>
        </List>
      </Section>

      <Section title="Límites del análisis de User-Agent">
        <P>
          Una cadena User-Agent la declara el propio cliente, es fácil de cambiar y está llena de
          tokens de compatibilidad, así que cualquier analizador que trabaje solo con la cadena
          falla en algunos casos. Conocerlos te ayuda a interpretar los resultados de este:
        </P>
        <List>
          <Item>
            Safari en iPadOS envía por defecto una cadena de Mac de escritorio, que ningún
            analizador puede distinguir de un Mac, así que aparece como macOS y Escritorio. Solo
            las cadenas que dicen <C>iPad</C> se identifican como iPad.
          </Item>
          <Item>
            Las tabletas Android se reconocen porque les falta el token <C>Mobile</C>, así que una
            app o un navegador Android que omita ese token en un teléfono aparece como Tableta.
          </Item>
          <Item>
            Los navegadores Chromium distintos de Edge y Opera aparecen como Chrome: Samsung
            Internet aparece como Chrome con la versión de Chromium, y Brave y Vivaldi envían a
            propósito una cadena de Chrome sin más.
          </Item>
          <Item>
            Los bots y los clientes de línea de comandos como <C>curl/8.4.0</C> o Googlebot no se
            reconocen: todos los campos son Desconocido y el tipo de dispositivo pasa a ser
            Escritorio por defecto.
          </Item>
        </List>
        <P>
          Los navegadores Chromium además{" "}
          <Ext href="https://www.chromium.org/updates/ua-reduction/">reducen la cadena</Ext>: la
          versión menor es siempre <C>0.0.0</C>, macOS está congelado en <C>10_15_7</C>, Windows
          en <C>NT 10.0</C> y Android en la versión 10 con el modelo <C>K</C>. Por eso una cadena
          Android reducida como <C>Linux; Android 10; K</C> se analiza como Android 10 sin
          fabricante ni modelo, sea cual sea el teléfono. Para obtener datos precisos de
          plataforma y modelo, Chromium ofrece{" "}
          <Ext href="https://wicg.github.io/ua-client-hints/">User-Agent Client Hints</Ext>{" "}
          (cabeceras <C>Sec-CH-UA-*</C> y <C>navigator.userAgentData</C>); Firefox y Safari no
          los admiten.
        </P>
        <P>
          Para saber si se admite una funcionalidad, prueba la propia funcionalidad en lugar del
          nombre del navegador, como{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Browser_detection_using_the_user_agent">
            recomienda MDN
          </Ext>
          . Reserva el análisis del User-Agent para analítica, logs y depuración.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <P>
          Para consultar el código de estado que devolvió un servidor con una respuesta, usa la{" "}
          <ToolLink id="http-status" locale="es">referencia de códigos de estado HTTP</ToolLink>.
          Para decodificar cadenas con codificación porcentual de los logs de acceso, usa el{" "}
          <ToolLink id="url-encoder" locale="es">codificador y decodificador de URL</ToolLink>, y
          para probar una expresión regular sobre una lista de cadenas User-Agent, usa el{" "}
          <ToolLink id="regex-tester" locale="es">probador de expresiones regulares</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Qué es una cadena User-Agent?",
      answer:
        "Es el valor de la cabecera HTTP User-Agent, que los navegadores y otros clientes envían con cada petición para identificar el software, su versión y la plataforma en la que se ejecuta. Los servidores la usan para analítica, logs y, a veces, para servir contenido distinto.",
    },
    {
      question: "¿Cómo encuentro el User-Agent de mi navegador?",
      answer:
        "Abre el analizador: la cadena de tu navegador se muestra en la parte superior de la herramienta, y Analizar mi User-Agent la desglosa en navegador, sistema operativo, dispositivo y motor. En código, navigator.userAgent devuelve la misma cadena.",
    },
    {
      question: "¿Por qué mi PC con Windows 11 aparece como Windows 10/11?",
      answer:
        "Los navegadores de Windows 11 siguen enviando Windows NT 10.0 en la cadena User-Agent, igual que Windows 10, así que la cadena no permite distinguirlos. Los navegadores Chromium exponen la versión real mediante el client hint Sec-CH-UA-Platform-Version.",
    },
    {
      question: "¿Por qué Chrome aparece como Blink si su cadena dice AppleWebKit?",
      answer:
        "El motor de Chrome es Blink, un fork de WebKit, pero su cadena User-Agent sigue conteniendo AppleWebKit/537.36 por compatibilidad. El analizador trata un token Chrome/ como Blink, así que Chrome, Edge y Opera aparecen como Blink con la versión de Chromium. En un iPhone o un iPad todos los navegadores, Chrome incluido, deben usar WebKit, así que aparecen como WebKit.",
    },
    {
      question: "¿Se envía a un servidor el User-Agent que pego?",
      answer:
        "No. La cadena se analiza en tu navegador y nunca sale de la página.",
    },
  ],
};
