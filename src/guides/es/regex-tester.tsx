import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every match list, copied text and error message below is asserted in
// src/tools/__tests__/regex-tester-guide.test.tsx (messages as produced by V8).

export const guide: ToolGuide = {
  heading: "Probador de regex: prueba expresiones regulares de JavaScript online",
  features: [
    "Prueba un patrón contra un texto con el propio motor de regex JavaScript del navegador",
    "Flags g, i, m, s, u y los demás que admite JavaScript",
    "Cada coincidencia con su posición y sus grupos de captura",
    "Mensaje de error del motor para patrones o flags no válidos",
    "Copia todas las coincidencias como texto",
    "Funciona en tu navegador",
  ],
  body: (
    <>
      <Section title="Prueba una expresión regular">
        <P>
          Escribe un patrón en <strong>Patrón de expresión regular</strong> sin las barras de
          alrededor, ajusta los <strong>Flags</strong> (empieza con <C>g</C>) y pega tu texto en{" "}
          <strong>Cadena de prueba</strong>. Los resultados se actualizan en cuanto cambia
          cualquiera de los tres campos, ya sea al escribir, pegar o borrar.
        </P>
        <P>
          En <strong>Coincidencias</strong> obtienes el número y una entrada por coincidencia: el
          texto coincidente, su <strong>Posición</strong> (un índice de carácter en la cadena de
          prueba que empieza en cero) y, cuando el patrón tiene grupos de captura, los{" "}
          <strong>Grupos</strong> como <C>$1</C>, <C>$2</C>, etc. Cuando no coincide nada, ves{" "}
          <strong>No se encontraron coincidencias</strong>.
        </P>
        <Pre label="Patrón, flags y cadena de prueba">{`
(\\w+)@(\\w+)\\.com      flags: g
alice@example.com, bob@test.com
`}</Pre>
        <Pre label="Coincidencias (2)">{`
Coincidencia 1: "alice@example.com"
Posición: 0
Grupos: $1="alice", $2="example"
Coincidencia 2: "bob@test.com"
Posición: 19
Grupos: $1="bob", $2="test"
`}</Pre>
        <P>
          El botón de copiar junto al número pone la lista completa en tu portapapeles, una
          coincidencia por línea:
        </P>
        <Pre label="Texto copiado">{`
Coincidencia 1: "alice@example.com" (Posición: 0) [Grupos: $1="alice", $2="example"]
Coincidencia 2: "bob@test.com" (Posición: 19) [Grupos: $1="bob", $2="test"]
`}</Pre>
      </Section>

      <Section title="Flags">
        <P>
          El patrón se compila con el <C>RegExp</C> de JavaScript, así que la sintaxis y los
          flags son los de las{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions">
            expresiones regulares de JavaScript
          </Ext>
          , definidas en la{" "}
          <Ext href="https://tc39.es/ecma262/#sec-regexp-regular-expression-objects">
            especificación ECMAScript
          </Ext>
          . Un patrón que funciona aquí funciona igual en Node.js y en código de navegador.
        </P>
        <Table
          caption="Flags de regex y su efecto, con resultados de esta herramienta"
          head={["Flag", "Efecto", "Ejemplo"]}
          rows={[
            [
              <C key="f">g</C>,
              "Encuentra todas las coincidencias. Sin él, solo se lista la primera.",
              "El patrón de email de arriba da 2 coincidencias con g y 1 sin él.",
            ],
            [
              <C key="f">i</C>,
              "Ignora mayúsculas y minúsculas.",
              <span key="e">
                <C>error</C> con <C>gi</C> coincide con Error, error y ERROR.
              </span>,
            ],
            [
              <C key="f">m</C>,
              <span key="d">
                <C>^</C> y <C>$</C> coinciden en cada salto de línea, no solo al principio y al
                final.
              </span>,
              <span key="e">
                <C>^\w+</C> en dos líneas: 1 coincidencia con <C>g</C>, 2 con <C>gm</C>.
              </span>,
            ],
            [
              <C key="f">s</C>,
              <span key="d">
                <C>.</C> también coincide con los saltos de línea.
              </span>,
              <span key="e">
                <C>a.c</C> encuentra <C>a</C>, salto de línea, <C>c</C> solo con <C>s</C>.
              </span>,
            ],
            [<C key="f">u</C>, "Modo Unicode: puntos de código, escapes \\u{...} y escapes de propiedad como \\p{L}.", "-"],
          ]}
        />
        <P>
          El motor también acepta <C>y</C> (sticky), <C>d</C> (índices de coincidencia) y{" "}
          <C>v</C> (el modo de conjuntos Unicode más reciente) en los navegadores que los
          admiten. Las letras que no conoce producen un error.
        </P>
      </Section>

      <Section title="Errores y sorpresas">
        <Table
          caption="Patrones y flags no válidos y el mensaje que se muestra"
          head={["Entrada", "Mensaje (Chromium, Node.js)"]}
          rows={[
            [<C key="i">(abc</C>, <C key="m">Invalid regular expression: /(abc/g: Unterminated group</C>],
            [<C key="i">flags gx</C>, <C key="m">{"Invalid flags supplied to RegExp constructor 'gx'"}</C>],
          ]}
        />
        <P>
          El mensaje viene del navegador, así que Firefox y Safari lo redactan de otra forma.
          Algunas cosas más que conviene saber:
        </P>
        <List>
          <Item>
            <strong>Los grupos con nombre se numeran.</strong>{" "}
            <C>{"(?<year>\\d{4})-(?<month>\\d{2})"}</C> sobre <C>v2024-05 and 2025-11</C> lista{" "}
            <C>$1=&quot;2024&quot;, $2=&quot;05&quot;</C>; los nombres no se muestran.
          </Item>
          <Item>
            <strong>Los grupos que no participaron</strong> se marcan con{" "}
            <C>(sin coincidencia)</C>: <C>(a)(b)?</C> sobre <C>a ab</C> da{" "}
            <C>$1=&quot;a&quot;, $2 (sin coincidencia)</C> en la primera coincidencia y{" "}
            <C>$1=&quot;a&quot;, $2=&quot;b&quot;</C> en la segunda. Un grupo que coincidió con
            una cadena vacía se muestra como <C>&quot;&quot;</C>, así que los dos casos se
            distinguen.
          </Item>
          <Item>
            <strong>Escapa una sola vez.</strong> Escribe el patrón como lo harías entre barras:{" "}
            <C>\d+</C>, no el <C>\\d+</C> duplicado que necesitas dentro de una cadena en el
            código fuente.
          </Item>
          <Item>
            <strong>Las coincidencias vacías se listan.</strong> Los patrones que pueden no
            coincidir con nada, como <C>a*</C> o <C>^</C>, también coinciden con la cadena vacía
            entre caracteres. La herramienta avanza un carácter después de cada coincidencia
            vacía, como hace <C>String.prototype.matchAll</C>, así que <C>a*</C> sobre{" "}
            <C>baac</C> da 4 coincidencias: <C>&quot;&quot;</C> en 0, <C>&quot;aa&quot;</C> en 1,{" "}
            <C>&quot;&quot;</C> en 3 y <C>&quot;&quot;</C> en 4. Con <C>u</C> o <C>v</C> avanza un
            punto de código completo, así que un emoji nunca se parte.
          </Item>
          <Item>
            <strong>Los resultados largos tienen un límite.</strong> El número cuenta todas las
            coincidencias, pero solo se listan y se copian las primeras 1,000, con una nota que lo
            indica.
          </Item>
        </List>
      </Section>

      <Section title="Patrones para datos Web3">
        <P>
          Una forma rápida de sacar valores hex de logs, trazas o páginas de exploradores es una
          clase de caracteres de longitud fija. <C>0x[0-9a-fA-F]{"{40}"}</C> encuentra
          direcciones EVM:
        </P>
        <Pre label="Cadena de prueba">{`
to 0x52908400098527886E0F7030069857D2E4169EE7 ok
`}</Pre>
        <Pre label="Coincidencias (1)">{`
Coincidencia 1: "0x52908400098527886E0F7030069857D2E4169EE7"
Posición: 3
`}</Pre>
        <P>
          Usa <C>{"0x[0-9a-fA-F]{64}"}</C> para hashes de transacción y storage slots, y{" "}
          <C>{"0x[0-9a-fA-F]{8}"}</C> para selectores de función. Una regex solo comprueba la
          forma: para verificar el checksum de una dirección, usa la herramienta de{" "}
          <ToolLink id="address-checksum" locale="es">
            checksum de dirección
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Herramientas relacionadas y privacidad">
        <P>
          ¿Necesitas un patrón de partida para emails, URLs o fechas? El{" "}
          <ToolLink id="regex-generator" locale="es">
            generador de regex
          </ToolLink>{" "}
          crea los más comunes con una explicación. Para limpiar las líneas que encontraste,
          ordénalas y quita los duplicados con el{" "}
          <ToolLink id="line-sorter" locale="es">
            ordenador de líneas
          </ToolLink>
          .
        </P>
        <P>
          El motor de JavaScript de tu navegador evalúa los patrones y las cadenas de prueba. La
          herramienta no hace ninguna petición de red con ellos y no guarda nada, así que puedes
          probar con líneas de log reales.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Qué variante de regex usa este probador?",
      answer:
        "JavaScript. El patrón se compila con el RegExp del navegador, así que la sintaxis, los flags y los mensajes de error son los mismos que en JavaScript de navegador y en Node.js. Lookbehind, grupos con nombre y escapes de propiedad Unicode funcionan en los navegadores actuales.",
    },
    {
      question: "¿Por qué mi regex solo encuentra la primera coincidencia?",
      answer:
        "Falta el flag g. Sin g, solo se lista la primera coincidencia. El campo Flags empieza con g, así que comprueba que no lo hayas quitado.",
    },
    {
      question: "¿Cómo hago coincidir varias líneas?",
      answer:
        "Añade m para que ^ y $ coincidan al principio y al final de cada línea, y añade s para que el punto también coincida con los saltos de línea.",
    },
    {
      question: "¿Qué significa Posición en los resultados?",
      answer:
        "Es el índice, empezando en cero, del primer carácter de la coincidencia en la cadena de prueba. La posición 0 es el primer carácter.",
    },
    {
      question: "¿Se envían mis cadenas de prueba a un servidor?",
      answer:
        "No. La comparación se ejecuta en tu navegador con su propio motor de regex, y la herramienta no envía ni guarda lo que escribes.",
    },
  ],
};
