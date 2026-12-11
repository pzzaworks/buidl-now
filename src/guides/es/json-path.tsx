import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every path, result and message below is asserted in
// src/tools/__tests__/json-path-guide.test.tsx (the parser message as produced by V8).

export const guide: ToolGuide = {
  heading: "Buscador de JSON Path: extrae valores con JSONPath",
  features: [
    "Notación de punto y de corchetes para las propiedades",
    "Índices de array, incluidos índices negativos contados desde el final",
    "Comodines para todos los elementos o propiedades",
    "Descenso recursivo con ..",
    "Slices de arrays con [start:end:step] y uniones como [0,2]",
    "Expresiones de filtro y funciones de RFC 9535, como [?@.price < 10]",
    "Errores claros para rutas no válidas en lugar de un resultado vacío",
    "Número de coincidencias y resultados como JSON formateado",
    "Funciona en tu navegador",
  ],
  body: (
    <>
      <Section title="Extrae valores de JSON">
        <P>
          Pega un documento en <strong>Datos JSON</strong>, escribe una expresión en{" "}
          <strong>Expresión de ruta</strong> y pulsa <strong>Extraer valores</strong>. La
          herramienta indica cuántos valores coinciden, por ejemplo{" "}
          <strong>Se encontraron 3 coincidencias</strong>, y los muestra en{" "}
          <strong>Valores extraídos</strong> con un botón de copiar. Una sola coincidencia se
          imprime como el propio valor; varias se imprimen como un array JSON.{" "}
          <strong>Restablecer</strong> lo borra todo.
        </P>
        <P>Todos los ejemplos de esta página usan este documento:</P>
        <Pre label="Datos JSON">{`
{
  "store": {
    "books": [
      { "title": "Dune", "author": "Frank Herbert", "price": 9.99 },
      { "title": "Neuromancer", "author": "William Gibson", "price": 7.5 },
      { "title": "Snow Crash", "author": "Neal Stephenson", "price": 12 }
    ],
    "bicycle": { "color": "red", "price": 19.95 }
  }
}
`}</Pre>
        <Pre label="$.store.books[*].title">{`
[
  "Dune",
  "Neuromancer",
  "Snow Crash"
]
`}</Pre>
      </Section>

      <Section title="Sintaxis de rutas admitida">
        <P>
          JSONPath nació como una propuesta informal de Stefan Goessner y se estandarizó en{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9535">RFC 9535</Ext>. La herramienta evalúa
          las rutas con <Ext href="https://github.com/jg-rp/json-p3">json-p3</Ext>, una
          implementación del estándar completo, incluidas las uniones, los slices con paso, los
          filtros y las funciones de filtro estándar:
        </P>
        <Table
          caption="Sintaxis de JSONPath, con resultados para el documento de ejemplo"
          head={["Sintaxis", "Significado", "Ejemplo", "Resultado"]}
          rows={[
            [<C key="s">$</C>, "La raíz; opcional al principio", <C key="e">$</C>, "Todo el documento"],
            [<C key="s">.name</C>, "Una propiedad", <C key="e">store.bicycle.color</C>, <C key="r">&quot;red&quot;</C>],
            [<C key="s">[&apos;name&apos;]</C>, "Una propiedad en notación de corchetes", <C key="e">$[&apos;store&apos;][&apos;bicycle&apos;].color</C>, <C key="r">&quot;red&quot;</C>],
            [<C key="s">[n]</C>, "Un elemento de array, contado desde 0", <C key="e">$.store.books[0].title</C>, <C key="r">&quot;Dune&quot;</C>],
            [<C key="s">[-n]</C>, "Un elemento contado desde el final", <C key="e">$.store.books[-1].title</C>, <C key="r">&quot;Snow Crash&quot;</C>],
            [<C key="s">[*]</C>, "Todos los elementos o valores de propiedades", <C key="e">$.store.books[*].title</C>, "3 coincidencias"],
            [<C key="s">[start:end]</C>, "Un slice; end queda excluido", <C key="e">$.store.books[0:2].title</C>, <C key="r">Dune, Neuromancer</C>],
            [<C key="s">[start:]</C>, "Un slice hasta el final", <C key="e">$.store.books[-2:].title</C>, <C key="r">Neuromancer, Snow Crash</C>],
            [<C key="s">[start:end:step]</C>, "Un slice que toma un elemento de cada step", <C key="e">$.store.books[0:3:2].title</C>, <C key="r">Dune, Snow Crash</C>],
            [<C key="s">[::-1]</C>, "Un paso negativo recorre hacia atrás", <C key="e">$.store.books[::-1].title</C>, <C key="r">Snow Crash, Neuromancer, Dune</C>],
            [<C key="s">[a,b]</C>, "Una unión de varios selectores", <C key="e">$.store.books[0,2].title</C>, <C key="r">Dune, Snow Crash</C>],
            [<C key="s">[&apos;a&apos;,&apos;b&apos;]</C>, "Una unión de propiedades", <C key="e">$.store.bicycle[&apos;color&apos;,&apos;price&apos;]</C>, <C key="r">&quot;red&quot;, 19.95</C>],
            [<C key="s">..name</C>, "La propiedad a cualquier profundidad", <C key="e">$..price</C>, <C key="r">9.99, 7.5, 12, 19.95</C>],
            [<C key="s">[?filter]</C>, "Los elementos para los que el filtro es verdadero", <C key="e">$.store.books[?@.price &lt; 10].title</C>, <C key="r">Dune, Neuromancer</C>],
          ]}
        />
        <P>
          Usa la notación de corchetes para claves que contienen puntos, espacios u otros
          caracteres que, de otro modo, terminarían el nombre, como{" "}
          <C>$[&apos;content-type&apos;]</C>. El descenso recursivo lista <C>$..price</C> como los
          tres precios de los libros seguidos del de la bicicleta.
        </P>
      </Section>

      <Section title="Expresiones de filtro">
        <P>
          Un filtro conserva los elementos del array, o los valores de los miembros del objeto,
          para los que su condición es verdadera. Dentro del filtro, <C>@</C> es el elemento que
          se está evaluando. Las condiciones comparan con <C>==</C>, <C>!=</C>, <C>&lt;</C>,{" "}
          <C>&lt;=</C>, <C>&gt;</C> y <C>&gt;=</C>, se combinan con <C>&amp;&amp;</C>, <C>||</C>{" "}
          y <C>!</C>, y pueden ir entre paréntesis, así que la forma antigua{" "}
          <C>[?(@.price &lt; 10)]</C> también funciona.
        </P>
        <Table
          caption="Ejemplos de filtros sobre el documento de ejemplo"
          head={["Ruta", "Resultado"]}
          rows={[
            [<C key="p">$.store.books[?@.price &lt; 10].title</C>, <C key="r">Dune, Neuromancer</C>],
            [<C key="p">$.store.books[?@.price &lt; 10 &amp;&amp; @.author == &apos;Frank Herbert&apos;].title</C>, <C key="r">&quot;Dune&quot;</C>],
            [<C key="p">$.store.books[?length(@.title) &gt; 5].title</C>, <C key="r">Neuromancer, Snow Crash</C>],
            [<C key="p">$.store.books[?match(@.author, &apos;N.*&apos;)].title</C>, <C key="r">&quot;Snow Crash&quot;</C>],
            [<C key="p">$..[?@.price &gt; 15]</C>, <C key="r">{`{ "color": "red", "price": 19.95 }`}</C>],
          ]}
        />
        <P>
          Las funciones estándar son <C>length()</C>, <C>count()</C>, <C>match()</C> (toda la
          cadena debe coincidir con la expresión regular), <C>search()</C> (basta con que coincida
          una parte) y <C>value()</C>. Las expresiones de JavaScript no se evalúan, así que una
          ruta no puede ejecutar código en la página.
        </P>
      </Section>

      <Section title="Errores y resultados vacíos">
        <P>
          Una ruta que no sigue RFC 9535 se rechaza con{" "}
          <strong>Expresión de ruta no válida:</strong> y el motivo, en lugar de no devolver nada
          sin avisar. Usar notación de punto para los índices de array es un ejemplo; escribe{" "}
          <C>$.store.books[0]</C> en lugar de <C>$.store.books.0</C>, que muestra:
        </P>
        <Pre label="Error">{`Expresión de ruta no válida: expected a shorthand selector, found INTEGER LITERAL ("0")`}</Pre>
        <P>
          Las funciones desconocidas, como <C>first()</C>, dan «unknown function
          &apos;first&apos;», y una función usada donde se necesita una respuesta verdadera o
          falsa, como <C>[?count(@.price)]</C>, da «result of count() must be compared».
        </P>
        <P>
          El JSON se analiza con el <C>JSON.parse</C> del navegador, así que una entrada no válida
          muestra el mensaje del propio parser. Las comillas simples, por ejemplo, dan esto en los
          navegadores basados en Chromium:
        </P>
        <Pre label="Error">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</Pre>
        <P>
          Si el JSON no se puede analizar, corrígelo antes con el{" "}
          <ToolLink id="json-formatter" locale="es">formateador de JSON</ToolLink>. Un campo JSON
          vacío muestra <strong>Introduce datos JSON</strong> y una ruta vacía muestra{" "}
          <strong>Introduce una expresión de ruta</strong>. Una ruta válida que no apunta a nada,
          como <C>$.missing</C>, no es un error: muestra{" "}
          <strong>Se encontraron 0 coincidencias</strong>. Los nombres de las propiedades
          distinguen entre mayúsculas y minúsculas, así que <C>$.Store</C> no encuentra nada en el
          ejemplo.
        </P>
      </Section>

      <Section title="Privado por defecto">
        <P>
          El análisis y la evaluación de rutas se hacen en tu navegador. La herramienta no hace
          ninguna petición de red con tu JSON y no lo guarda, así que las respuestas de API con
          tokens, registros de usuarios o identificadores internos se quedan en tu dispositivo.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <P>
          Para ver un array de objetos como filas y columnas, usa{" "}
          <ToolLink id="json-to-table" locale="es">JSON a tabla</ToolLink>. Convierte los datos
          extraídos con <ToolLink id="json-yaml" locale="es">JSON a YAML</ToolLink> o{" "}
          <ToolLink id="csv-json" locale="es">CSV a JSON</ToolLink>, o compara dos respuestas con
          el <ToolLink id="text-comparer" locale="es">comparador de textos</ToolLink>. Para los
          metadatos de contratos, el{" "}
          <ToolLink id="nft-metadata-validator" locale="es">validador de metadatos de NFT</ToolLink>{" "}
          comprueba los campos que leen los marketplaces.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo uso JSONPath para obtener un valor de un JSON?",
      answer:
        "Pega el JSON, introduce una ruta como $.store.books[0].title y pulsa Extraer valores. La herramienta muestra el número de coincidencias y los valores encontrados como JSON formateado.",
    },
    {
      question: "¿Qué significa $.. en JSONPath?",
      answer:
        "Los dos puntos seguidos son el descenso recursivo: $..price encuentra todas las propiedades price a cualquier profundidad del documento. En el documento de ejemplo lista los tres precios de los libros y después el de la bicicleta.",
    },
    {
      question: "¿Esta herramienta admite expresiones de filtro de JSONPath?",
      answer:
        "Sí. Los filtros siguen RFC 9535: $.store.books[?@.price < 10].title devuelve Dune y Neuromancer, y la forma antigua [?(@.price < 10)] con paréntesis también funciona. Están disponibles las funciones estándar length, count, match, search y value. Los filtros no válidos muestran un error en lugar de un resultado vacío.",
    },
    {
      question: "¿Tengo que empezar la ruta con $?",
      answer:
        "No. El $ inicial es opcional, así que store.bicycle.color y $.store.bicycle.color dan el mismo resultado.",
    },
    {
      question: "¿Se envía mi JSON a un servidor?",
      answer: "No. El JSON se analiza y se consulta en tu navegador, y no se sube ni se guarda.",
    },
  ],
};
