import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every pattern, explanation and match list below is asserted in
// src/tools/__tests__/regex-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generador de regex: expresiones regulares comunes con explicaciones",
  features: [
    "15 patrones listos, desde email y URL hasta IPv4, fechas y colores hex",
    "Búsqueda de patrones a partir de una descripción breve",
    "Explicación de izquierda a derecha de cada parte del patrón",
    "Patrones anclados con ^ y $ para validar valores completos",
    "Probador integrado que comprueba un valor por línea",
    "Copia el patrón con un clic",
    "Funciona en tu navegador",
  ],
  body: (
    <>
      <Section title="Obtén una regex para un patrón común">
        <P>
          Hay dos formas de obtener un patrón. Haz clic en uno de los botones bajo{" "}
          <strong>O selecciona un patrón común</strong>, o escribe una descripción breve como{" "}
          <C>email address</C> en <strong>Describe lo que quieres coincidir</strong> y pulsa{" "}
          <strong>Generar regex</strong>. El patrón aparece en{" "}
          <strong>Patrón regex generado</strong> con un botón para copiarlo, seguido de una{" "}
          <strong>Explicación del patrón</strong> y un probador.
        </P>
        <P>
          Cada patrón comprueba un valor completo, como un campo de formulario. Para probarlo,
          escribe valores de ejemplo en <strong>Cadena de prueba</strong>, uno por línea, y pulsa{" "}
          <strong>Probar patrón</strong>. La herramienta ejecuta el patrón con los flags global y
          multilínea, así que cada línea se comprueba por separado, y lista numeradas bajo{" "}
          <strong>Coincidencias</strong> todas las líneas que coincidieron. El patrón Email con
          estas cuatro líneas:
        </P>
        <Pre label="Cadena de prueba">{`
ada@example.com
ops@mail.example.org
bob@localhost
Contact ada@example.com
`}</Pre>
        <P>da:</P>
        <Pre label="Coincidencias (2)">{`
1. "ada@example.com"
2. "ops@mail.example.org"
`}</Pre>
        <P>
          <C>bob@localhost</C> no tiene ningún punto en el dominio, y la última línea tiene texto
          alrededor de la dirección, así que ninguna de las dos es un email válido por sí sola.
          El campo generado es de solo lectura. Para cambiar un patrón o probar otros flags,
          cópialo en el{" "}
          <ToolLink id="regex-tester" locale="es">
            probador de regex
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Cómo se interpretan las descripciones">
        <P>
          La descripción no la interpreta un modelo de lenguaje. La herramienta la pasa a
          minúsculas, la divide en palabras y busca palabras clave (en inglés) en un orden fijo;
          gana la primera coincidencia. Una palabra clave solo cuenta como palabra completa, con
          una terminación de plural opcional, así que <C>emails</C> y <C>phone numbers</C>{" "}
          funcionan, <C>zip code</C> da el patrón ZIP e <C>ip address</C> da IPv4. Una
          descripción sin ninguna palabra clave conocida, como <C>birthday</C> o{" "}
          <C>tooltip text</C>, muestra{" "}
          <strong>
            No se pudo generar un patrón a partir de la descripción. Prueba a seleccionar un
            patrón común abajo.
          </strong>
        </P>
        <Table
          caption="Palabras clave de la descripción, comprobadas en este orden"
          head={["Palabras clave", "Patrón"]}
          rows={[
            ["email, e-mail", "Email"],
            ["phone, telephone", "Teléfono (EE. UU.)"],
            ["url, link, website", "URL"],
            ["ipv6, o ip junto con v6", "Dirección IPv6"],
            ["ipv4, ip", "Dirección IPv4"],
            ["date junto con iso o yyyy", "Fecha (YYYY-MM-DD)"],
            ["date", "Fecha (MM/DD/YYYY)"],
            ["time", "Hora (24h)"],
            ["hex, color", "Color HEX"],
            ["credit, card", "Tarjeta de crédito"],
            ["zip, zipcode, postal", "Código postal (EE. UU.)"],
            ["username, user name", "Nombre de usuario"],
            ["password", "Contraseña (fuerte)"],
            ["number, digit", <C key="p">{String.raw`^\d+$`}</C>],
            ["word", <C key="p">{String.raw`^\w+$`}</C>],
            ["slug", "Slug"],
            ["html, tag", "Etiqueta HTML"],
          ]}
        />
      </Section>

      <Section title="Qué coincide con cada patrón">
        <P>
          Los patrones usan la sintaxis de expresiones regulares de JavaScript, definida en la{" "}
          <Ext href="https://tc39.es/ecma262/#sec-regexp-regular-expression-objects">
            especificación ECMAScript
          </Ext>{" "}
          y explicada en la{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions">
            guía de MDN
          </Ext>
          . Comprueban la forma de un valor, no si existe. Estos resultados salen del probador,
          con un valor por línea:
        </P>
        <Table
          caption="Patrones comunes, líneas de ejemplo y las líneas que coincidieron"
          head={["Patrón", "Líneas de prueba", "Coincidencias", "Nota"]}
          rows={[
            ["Teléfono (EE. UU.)", <C key="t">(555) 123-4567 / 555-123-4567 / 555.123.4567 / 12345678901</C>, <C key="m">(555) 123-4567, 555-123-4567</C>, "Espacios o guiones entre grupos; no se aceptan puntos ni un 1 inicial"],
            ["Dirección IPv4", <C key="t">192.168.1.10 / 10.0.0.256 / 255.255.255.255</C>, <C key="m">192.168.1.10, 255.255.255.255</C>, "Cada octeto está limitado a 0-255"],
            ["Dirección IPv6", <C key="t">2001:0db8:85a3:0000:0000:8a2e:0370:7334 / 2001:db8::1</C>, "Solo la primera", "Solo la forma completa de 8 grupos; la abreviatura :: no coincide"],
            ["Fecha (YYYY-MM-DD)", <C key="t">2024-02-31 / 2024-13-01 / 2024-12-25</C>, <C key="m">2024-02-31, 2024-12-25</C>, "Comprueba los rangos de mes y día, no el calendario"],
            ["Color HEX", <C key="t">#fff / #ff8800 / #abcd / #12</C>, <C key="m">#fff, #ff8800</C>, "3 o 6 dígitos; sin las formas con alfa de 4 u 8 dígitos"],
            ["Nombre de usuario", <C key="t">ab / alice_99 / a_very_long_username_here</C>, <C key="m">alice_99</C>, "De 3 a 16 caracteres, empezando por una letra"],
            ["Contraseña (fuerte)", <C key="t">password / Passw0rd!</C>, <C key="m">Passw0rd!</C>, "Necesita una minúscula, una mayúscula, un dígito y uno de @$!%*?&"],
            ["URL", <C key="t">https://example.com/docs?q=1#top / https://api.example.com:8443/v1 / http://localhost:3000</C>, <C key="m">https://example.com/docs?q=1#top, https://api.example.com:8443/v1</C>, "Necesita un punto en el host; se admiten puerto, ruta, query y fragmento"],
            ["Código postal (EE. UU.)", <C key="t">12345 / 12345-6789 / 1234 / 123456</C>, <C key="m">12345, 12345-6789</C>, "5 dígitos con un sufijo -1234 opcional"],
          ]}
        />
        <P>
          En la tabla, <C>/</C> separa las líneas del texto de prueba. El patrón Tarjeta de
          crédito acepta 16 dígitos cualesquiera en grupos de cuatro, con espacios o guiones, y
          no ejecuta el checksum de Luhn. Hora (24h) admite <C>HH:MM</C> con segundos opcionales,
          y Slug admite letras minúsculas y dígitos unidos por guiones simples.
        </P>
      </Section>

      <Section title="Anclados para validar">
        <P>
          Todos los patrones empiezan con <C>^</C> y terminan con <C>$</C>, así que solo aceptan
          un valor cuando el valor entero encaja. Es lo que necesita la validación de
          formularios: el patrón IPv4 acepta <C>10.0.0.1</C> pero no{" "}
          <C>host 10.0.0.1 is up</C>, que da <strong>No se encontraron coincidencias</strong>.
          Los anclajes también hacen que las anticipaciones (lookaheads) de Contraseña (fuerte)
          comprueben solo el valor que se está probando, así que <C>password</C> se rechaza
          aunque en la línea siguiente haya una contraseña más fuerte.
        </P>
        <P>
          Para buscar valores dentro de un texto más largo, como un archivo de log, quita el{" "}
          <C>^</C> del principio y el <C>$</C> del final y ejecuta el resultado en el{" "}
          <ToolLink id="regex-tester" locale="es">
            probador de regex
          </ToolLink>{" "}
          con el flag global.
        </P>
      </Section>

      <Section title="Cómo leer la explicación">
        <P>
          La explicación recorre el patrón de izquierda a derecha y da una línea por
          construcción. Los caracteres literales, incluidos los escapados como <C>\.</C>, se
          muestran con el texto con el que coinciden, y las líneas dentro de un grupo aparecen
          sangradas bajo él. Para el patrón de email muestra:
        </P>
        <Pre label="Explicación del patrón">{`
^ - Inicio de cadena/línea
[...] - Clase de caracteres: coincide con cualquiera de a-zA-Z0-9._%+-
+ - Uno o más del elemento anterior
@ - Coincide literalmente con "@"
[...] - Clase de caracteres: coincide con cualquiera de a-zA-Z0-9.-
+ - Uno o más del elemento anterior
\\. - Coincide literalmente con "."
[...] - Clase de caracteres: coincide con cualquiera de a-zA-Z
{n,} - 2 o más apariciones
$ - Fin de cadena/línea
`}</Pre>
        <P>
          Un cuantificador como <C>+</C> o <C>{"{n}"}</C> se aplica a la línea que tiene justo
          encima. Un grupo sin captura <C>(?:...)</C> se identifica como tal, como en el patrón
          ZIP, donde <C>(?:-\d{"{4}"})?</C> aparece como un grupo sin captura que contiene un
          guion literal y exactamente 4 dígitos, seguido de «? - Cero o uno del elemento anterior
          (opcional)».
        </P>
      </Section>

      <Section title="Privado por defecto">
        <P>
          La búsqueda de patrones y las pruebas se ejecutan en tu navegador con el motor{" "}
          <C>RegExp</C> integrado. Las cadenas de prueba no se envían a ningún sitio ni se
          guardan, así que puedes probar con líneas de log o direcciones reales en tu propio
          dispositivo.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <P>
          Prueba cualquier patrón con flags y grupos de captura en el{" "}
          <ToolLink id="regex-tester" locale="es">
            probador de regex
          </ToolLink>
          . Crea slugs de URL con el{" "}
          <ToolLink id="slug-generator" locale="es">
            generador de slugs
          </ToolLink>
          , crea contraseñas seguras con el{" "}
          <ToolLink id="password-generator" locale="es">
            generador de contraseñas
          </ToolLink>{" "}
          y trabaja con las direcciones que encuentra el patrón IPv4 en la{" "}
          <ToolLink id="ip-calculator" locale="es">
            calculadora de IP
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo genero una regex para una dirección de email?",
      answer:
        "Haz clic en el botón Email, o escribe email address y pulsa Generar regex. La herramienta muestra el patrón, una explicación y un probador donde puedes comprobarlo con tu propio texto antes de copiarlo.",
    },
    {
      question: "¿Por qué el probador no encuentra nada en una frase?",
      answer:
        "Los patrones están anclados con ^ y $, así que cada línea del texto de prueba debe ser exactamente un valor, como un campo de formulario. Para encontrar valores dentro de un texto más largo, quita el ^ y el $ y usa el probador de regex con el flag global.",
    },
    {
      question: "¿Puedo describir cualquier patrón en lenguaje natural?",
      answer:
        "No. La descripción se compara con una lista fija de palabras clave en inglés como email, phone, url, date, time, hex, zip y slug. Cada palabra clave debe aparecer como palabra completa, así que zip code encuentra el patrón ZIP y no IPv4. Las descripciones sin ninguna palabra clave conocida muestran un error y puedes elegir un patrón común en su lugar.",
    },
    {
      question: "¿Los patrones generados son validadores completos?",
      answer:
        "No. Comprueban la forma de un valor. El patrón de fecha acepta 2024-02-31, el patrón de tarjeta de crédito no ejecuta la comprobación de Luhn y el patrón IPv6 solo coincide con la forma completa de 8 grupos.",
    },
    {
      question: "¿Se envía mi texto de prueba a un servidor?",
      answer: "No. La comparación se ejecuta en tu navegador y el texto no se sube ni se guarda.",
    },
  ],
};
