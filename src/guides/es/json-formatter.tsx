import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The formatted output, sizes and every error message below are asserted in
// src/tools/__tests__/json-formatter.test.tsx (messages as produced by V8).

export const guide: ToolGuide = {
  heading: "Formateador y validador de JSON online",
  features: [
    "Formatea JSON de forma legible con sangría de 2 espacios",
    "Minifica JSON en una sola línea",
    "Valida JSON y muestra el mensaje de error del parser",
    "Los números, los escapes de cadena y el orden de las claves se conservan tal como se escribieron",
    "Copia el resultado con un clic",
    "Funciona en tu navegador",
  ],
  body: (
    <>
      <Section title="Formatea, minifica o valida JSON">
        <P>
          Pega JSON en <strong>Entrada JSON</strong> y pulsa{" "}
          <strong>Formatear (legible)</strong> para sangrarlo con 2 espacios por nivel, o{" "}
          <strong>Minificar</strong> para ponerlo en una línea sin espacios de más. Los dos botones
          validan primero. Una entrada válida muestra <strong>JSON válido</strong> y el resultado,
          con un botón de copiar. Una entrada no válida muestra <strong>JSON no válido:</strong>{" "}
          seguido del mensaje del propio parser de tu navegador, para que sepas qué ha fallado y
          dónde.
        </P>
        <P>
          La validación usa el <C>JSON.parse</C> integrado del navegador, que sigue el estándar
          JSON (<Ext href="https://www.rfc-editor.org/rfc/rfc8259">RFC 8259</Ext>). Después, la
          salida se genera a partir de tu texto original, no de los valores analizados, así que los
          números, los escapes de cadena como <C>é</C> y el orden de las claves salen exactamente
          como los escribiste. Eso importa con los enteros grandes: un viaje de ida y vuelta de
          parse y stringify convertiría <C>9007199254740993</C> en <C>9007199254740992</C>.
        </P>
        <Pre label="Formatear (legible)">{`
{"name":"Ada Lovelace","born":1815,"languages":["English","French"],"active":false}

{
  "name": "Ada Lovelace",
  "born": 1815,
  "languages": [
    "English",
    "French"
  ],
  "active": false
}
`}</Pre>
      </Section>

      <Section title="Errores de JSON habituales y cómo corregirlos">
        <P>
          La mayor parte del JSON no válido sale de escribir con la sintaxis de objetos de
          JavaScript, o de texto que ha pasado por un procesador de textos. Los mensajes de abajo
          son los que imprimen para cada ejemplo los navegadores basados en Chromium y Node.js
          (ambos usan el motor V8). Firefox y Safari los redactan de otra forma, y el texto puede
          cambiar entre versiones del navegador, pero la causa es la misma.
        </P>
        <Table
          caption="Errores de JSON habituales, el mensaje de V8 y la corrección"
          head={["Problema", "Entrada no válida", "Mensaje (Chromium, Node.js)", "Corrección"]}
          rows={[
            [
              "Coma final",
              <C key="i">{`{"name": "Ada", "born": 1815,}`}</C>,
              <C key="m">Expected double-quoted property name in JSON at position 29 (line 1 column 30)</C>,
              "Borra la coma después del último elemento",
            ],
            [
              "Comillas simples",
              <C key="i">{`{'name': 'Ada'}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "Usa comillas dobles para claves y cadenas",
            ],
            [
              "Clave sin comillas",
              <C key="i">{`{name: "Ada"}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "Pon comillas a todas las claves: \"name\"",
            ],
            [
              "Comentario",
              <C key="i">{`{"name": "Ada" /* first programmer */}`}</C>,
              <C key="m">{`Expected ',' or '}' after property value in JSON at position 15 (line 1 column 16)`}</C>,
              "Quita los comentarios // y /* */; JSON no tiene comentarios",
            ],
            [
              "NaN o undefined",
              <C key="i">{`{"born": NaN}`}</C>,
              <C key="m">{`Unexpected token 'N', "{"born": NaN}" is not valid JSON`}</C>,
              "Usa null, un número o una cadena",
            ],
            [
              "Comillas tipográficas",
              <C key="i">{`{“name”: “Ada”}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "Sustituye las comillas curvas por comillas dobles rectas",
            ],
            [
              "Falta una coma",
              <C key="i">{`{"name": "Ada" "born": 1815}`}</C>,
              <C key="m">{`Expected ',' or '}' after property value in JSON at position 15 (line 1 column 16)`}</C>,
              "Añade una coma entre los miembros",
            ],
            [
              "Entrada cortada",
              <C key="i">{`{"languages": ["English", "French"`}</C>,
              <C key="m">{`Expected ',' or ']' after array element in JSON at position 34 (line 1 column 35)`}</C>,
              "Copia la respuesta completa, incluidos los corchetes de cierre",
            ],
            [
              "Llave de cierre de más",
              <C key="i">{`{"name": "Ada"}}`}</C>,
              <C key="m">Unexpected non-whitespace character after JSON at position 15 (line 1 column 16)</C>,
              "Elimina lo que sigue al valor de nivel superior",
            ],
          ]}
        />
        <P>
          <strong>Cómo leer la posición.</strong> La posición es un índice de caracteres que
          empieza en cero, y la línea y la columna se cuentan desde 1, así que la posición 29 es el
          carácter número 30. Salta ahí en tu editor y mira justo antes: una coma final, por
          ejemplo, se indica en la llave de cierre que la sigue. Las versiones antiguas de Chrome y
          Node.js usaban una forma más corta, como{" "}
          <C>{"Unexpected token } in JSON at position 29"}</C>.
        </P>
        <P>
          <strong>Caracteres invisibles.</strong> Un archivo guardado con marca de orden de bytes
          (BOM) empieza con el carácter invisible U+FEFF, que <C>JSON.parse</C> rechaza con{" "}
          <C>Unexpected token</C> y unas comillas que parecen no mostrar nada. Borra el primer
          carácter o vuelve a guardar el archivo como UTF-8 sin BOM.
        </P>
      </Section>

      <Section title="Formato legible frente a minificado">
        <P>
          El formato legible es para personas: revisar una respuesta de API, leer una
          configuración o hacer commit de un archivo cuyas diferencias revisarán otros. Minificar
          es para máquinas: elimina todos los espacios y saltos de línea fuera de las cadenas, lo
          que reduce el tamaño de payloads, fixtures y variables de entorno y mantiene un valor en
          una sola línea. El ejemplo de arriba ocupa 83 caracteres minificado y 113 en formato
          legible, alrededor de un 36 % más para los mismos datos. La diferencia crece con el
          anidamiento, porque cada nivel añade dos espacios a cada línea que contiene.
        </P>
        <P>
          Las dos operaciones solo cambian los espacios en blanco entre tokens. Los valores, el
          orden de las claves y las claves duplicadas se quedan como están; no se ordenan las
          claves.
        </P>
      </Section>

      <Section title="Trabajar con respuestas de API">
        <List ordered>
          <Item>
            En las herramientas para desarrolladores de tu navegador, abre la pestaña Red,
            selecciona la petición y copia su respuesta.
          </Item>
          <Item>Pégala aquí y pulsa Formatear (legible) para leerla, o para ver por qué no se puede analizar.</Item>
          <Item>
            <ToolLink id="json-path" locale="es">Consulta el JSON con una ruta</ToolLink> para
            extraer el campo que necesitas, o mira un array de objetos como una cuadrícula con{" "}
            <ToolLink id="json-to-table" locale="es">JSON a tabla</ToolLink>.
          </Item>
          <Item>
            Conviértela con <ToolLink id="json-yaml" locale="es">JSON a YAML</ToolLink> o{" "}
            <ToolLink id="csv-json" locale="es">CSV a JSON</ToolLink> cuando otro sistema necesite
            otro formato.
          </Item>
          <Item>
            Para ver qué ha cambiado entre dos respuestas, formatea las dos y después{" "}
            <ToolLink id="text-comparer" locale="es">compara los dos documentos JSON</ToolLink>.
            Formatear primero les da la misma disposición, así que solo aparecen los cambios reales.
          </Item>
        </List>
        <P>
          ¿Trabajas con XML? El{" "}
          <ToolLink id="xml-formatter" locale="es">formateador de XML</ToolLink> sangra XML y
          comprueba que esté bien formado.
        </P>
      </Section>

      <Section title="Privado por defecto">
        <P>
          El formateo y la validación se hacen en tu navegador con el parser de JSON integrado. La
          herramienta no hace ninguna petición de red con tu entrada, no la guarda y no tiene
          enlaces para guardar ni compartir, así que nada de lo que pegas queda accesible en una
          URL pública. Por eso sirve para respuestas que contienen tokens, nombres de host
          internos o datos de clientes, siempre que confíes en el dispositivo que estás usando.
        </P>
      </Section>

      <Section title="JSON para desarrolladores Web3">
        <P>
          Las ABI de los contratos, los artefactos del compilador y los metadatos de NFT son todos
          JSON. Formatea una ABI para encontrar la firma de una función o un evento, y después
          codifica o decodifica llamadas con el{" "}
          <ToolLink id="abi-encoder" locale="es">codificador ABI</ToolLink>. Para los metadatos de
          tokens, esta página comprueba la sintaxis, y el{" "}
          <ToolLink id="nft-metadata-validator" locale="es">validador de metadatos de NFT</ToolLink>{" "}
          comprueba los campos que esperan los marketplaces, como name, image y attributes.
        </P>
        <P>
          Como la salida conserva cada número tal como se escribió, valores como el máximo de un{" "}
          <C>uint256</C> o un saldo en wei sobreviven al formateo dígito a dígito, incluso cuando
          se guardan como números JSON y no como cadenas. Tu propio código sigue necesitando
          cuidado: un <C>JSON.parse</C> normal en JavaScript convierte esos números en valores de
          coma flotante y pierde precisión por encima de 2^53.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo formateo JSON online?",
      answer:
        "Pega tu JSON en la entrada y pulsa Formatear (legible). La herramienta lo valida y lo imprime con sangría de 2 espacios, listo para copiar. Pulsa Minificar si lo quieres en una sola línea.",
    },
    {
      question: "¿Por qué mi JSON no es válido?",
      answer:
        "Las causas más habituales son una coma final, comillas simples, claves sin comillas, comentarios, valores como NaN o undefined, comillas tipográficas de un procesador de textos y una entrada cortada. El mensaje de error muestra la posición del problema; mira ese carácter y el que tiene justo delante.",
    },
    {
      question: "¿JSON permite comas finales o comentarios?",
      answer:
        "No. El JSON estándar (RFC 8259) no permite ninguna de las dos cosas, y JSON.parse rechaza ambas. Formatos como JSON5 o JSONC las aceptan, pero necesitan su propio parser.",
    },
    {
      question: "¿Cuál es la diferencia entre formatear y minificar JSON?",
      answer:
        "Formatear añade saltos de línea y sangría para que las personas puedan leer la estructura. Minificar elimina todos los espacios en blanco fuera de las cadenas para que los datos ocupen lo menos posible. Las dos operaciones conservan los mismos valores.",
    },
    {
      question: "¿Es seguro pegar JSON en un formateador online?",
      answer:
        "Con esta herramienta, el JSON lo analiza y formatea JavaScript en tu navegador, no se envía a ningún servidor ni se guarda, y no hay enlaces para compartir. Aun así, evita pegar secretos activos en un ordenador compartido o que no sea de confianza.",
    },
    {
      question: "¿Cómo valido JSON?",
      answer:
        "Pégalo y pulsa Formatear (legible) o Minificar. Una entrada válida muestra JSON válido; una entrada no válida muestra el mensaje de error del parser con la posición del problema. Esto comprueba la sintaxis JSON, no un JSON Schema.",
    },
  ],
};
