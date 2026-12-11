import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "Generador de UUID: UUIDs v4 aleatorios online",
  features: [
    "Genera UUIDs aleatorios de versión 4",
    "Generación masiva, de 1 a 100 UUIDs cada vez",
    "Aleatoriedad criptográficamente segura mediante crypto.randomUUID()",
    "Un UUID por línea, cópialos todos con un clic",
  ],
  body: (
    <>
      <Section title="Genera UUIDs">
        <P>
          Indica cuántos UUIDs necesitas, de 1 a 100, y pulsa <strong>Generar</strong>. Un solo
          UUID aparece en un único campo; si son más, aparecen uno por línea, listos para pegar en
          código, fixtures, archivos de seed o filas de una base de datos. El botón de copiar
          copia la lista completa. Un número mayor que 100 se limita a 100, y 0 o un campo vacío
          dan un UUID.
        </P>
        <P>
          Cada valor es un UUID aleatorio de versión 4 obtenido con{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID">
            crypto.randomUUID()
          </Ext>{" "}
          del navegador, que usa un generador de números aleatorios criptográficamente seguro.
          Los UUIDs se crean en tu navegador y la herramienta no los envía ni los guarda.
        </P>
      </Section>

      <Section title="Cómo es un UUID v4">
        <P>
          Un UUID son 128 bits escritos como 32 dígitos hexadecimales en cinco grupos, 8-4-4-4-12,
          lo que da 36 caracteres con los guiones. En un UUID de versión 4 solo hay dos posiciones
          fijas:
        </P>
        <Pre label="Estructura">{`550e8400-e29b-41d4-a716-446655440000
xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
              ^    ^
              |    y = 8, 9, a or b (variant)
              4 = version`}</Pre>
        <Table
          caption="Partes de un UUID v4"
          head={["Parte", "En el ejemplo", "Significado"]}
          rows={[
            ["Primer dígito del grupo 3", <C key="v">4</C>, "Versión 4: aleatoria"],
            [
              "Primer dígito del grupo 4",
              <C key="y">a</C>,
              "Bits de variante 10, así que este dígito siempre es 8, 9, a o b",
            ],
            ["Los otros 30 dígitos y los 2 bits bajos de y", "Hex aleatorio", "122 bits aleatorios"],
          ]}
        />
        <P>
          128 bits menos 4 bits de versión menos 2 bits de variante dejan 122 bits aleatorios.
          Ambos campos están definidos en{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9562">RFC 9562</Ext>, que sustituyó a RFC
          4122 en 2024.
        </P>
      </Section>

      <Section title="¿Pueden coincidir alguna vez dos UUIDs?">
        <P>
          En teoría sí, en la práctica no. Con 2<sup>122</sup> valores posibles (unos 5,32 ×
          10<sup>36</sup>), la cota del cumpleaños dice que necesitas aproximadamente la raíz
          cuadrada de esa cantidad de UUIDs para que una repetición empiece a ser probable:
        </P>
        <Pre label="Cota del cumpleaños">{`n ≈ sqrt(2 × 2^122 × ln 2) ≈ 2.71 × 10^18`}</Pre>
        <P>
          Eso son unos 2,71 trillones de UUIDs v4 para un 50 % de probabilidad de una sola
          colisión, o unos 86 años generando mil millones de UUIDs por segundo. Incluso con 103
          billones de UUIDs, la probabilidad de cualquier colisión se queda en torno a una entre
          mil millones.
        </P>
        <P>
          Estas cifras suponen una buena fuente de aleatoriedad. Un generador débil como{" "}
          <C>Math.random()</C> puede repetirse mucho antes, y por eso esta herramienta usa{" "}
          <C>crypto.randomUUID()</C>.
        </P>
      </Section>

      <Section title="UUID v4, v7 y v1 como claves de base de datos">
        <Table
          caption="Comparación de versiones de UUID"
          head={["Versión", "Se construye con", "Se ordena por tiempo", "Ojo con"]}
          rows={[
            ["v4", "122 bits aleatorios", "No", "Las inserciones aleatorias se reparten por todo el índice B-tree"],
            [
              "v7",
              "Tiempo Unix de 48 bits en milisegundos, seguido de bits aleatorios",
              "Sí",
              "Revela cuándo se creó el ID",
            ],
            [
              "v1",
              "Timestamp de 60 bits, secuencia de reloj e ID de nodo",
              "No como texto",
              "El ID de nodo suele ser la dirección MAC",
            ],
          ]}
        />
        <P>
          v4 es la opción segura por defecto para IDs que no deben revelar nada. Sin embargo, como
          clave primaria en un índice B-tree (PostgreSQL, MySQL InnoDB), cada nuevo valor
          aleatorio cae en una página aleatoria, lo que provoca divisiones de página y fallos de
          caché en tablas grandes. La versión 7 empieza con un timestamp, así que los nuevos IDs
          quedan juntos al final del índice sin dejar de ser únicos entre máquinas. RFC 9562
          recomienda v7 frente a v1 y v6 para sistemas nuevos. PostgreSQL 18 incluye una función{" "}
          <C>uuidv7()</C> y Python 3.14 añade <C>uuid.uuid7()</C>. Esta herramienta solo genera
          v4.
        </P>
      </Section>

      <Section title="UUID, GUID y Nano ID">
        <P>
          GUID (globally unique identifier) es el nombre que da Microsoft al mismo valor de 128
          bits, y RFC 9562 señala que los UUIDs también se conocen como GUIDs. Las herramientas de
          Microsoft suelen mostrar los GUIDs en mayúsculas o entre llaves, y la estructura{" "}
          <C>GUID</C> de Windows guarda los tres primeros grupos en orden de bytes little-endian,
          pero la forma de texto identifica el mismo valor.
        </P>
        <P>
          Cuando 36 caracteres son demasiados para una URL o un código corto, usa{" "}
          <ToolLink id="nanoid-generator" locale="es">IDs más cortos y seguros para URLs</ToolLink>:
          un Nano ID por defecto tiene 21 caracteres de un alfabeto de 64 símbolos, lo que
          equivale a 126 bits aleatorios. Para obtener la huella de un contenido en lugar de
          ponerle nombre, usa un{" "}
          <ToolLink id="hash-generator" locale="es">generador de hashes</ToolLink>.
        </P>
      </Section>

      <Section title="Genera un UUID en código">
        <Pre label="JavaScript / TypeScript (navegadores, Node.js 19+)">{`const id = crypto.randomUUID();`}</Pre>
        <Pre label="Python">{`import uuid

id = str(uuid.uuid4())`}</Pre>
        <Pre label="PostgreSQL 13+">{`SELECT gen_random_uuid();`}</Pre>
        <Pre label="Go (github.com/google/uuid)">{`import "github.com/google/uuid"

id := uuid.NewString()`}</Pre>
        <P>
          En los navegadores, <C>crypto.randomUUID()</C> necesita un contexto seguro (HTTPS o
          localhost). Las versiones anteriores de Node.js lo exportan desde{" "}
          <C>node:crypto</C>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo genero un UUID online?",
      answer:
        "Deja la cantidad en 1, pulsa Generar UUID y copia el valor. El UUID es un valor aleatorio de versión 4 creado en tu navegador.",
    },
    {
      question: "¿Los UUID v4 son únicos?",
      answer:
        "No está garantizado, pero una colisión es extremadamente improbable. Un UUID v4 tiene 122 bits aleatorios, así que harían falta unos 2,71 trillones para tener un 50 % de probabilidad de un duplicado, siempre que la fuente de aleatoriedad sea criptográficamente segura.",
    },
    {
      question: "¿Qué diferencia hay entre UUID v4 y v7?",
      answer:
        "v4 es totalmente aleatorio salvo los bits de versión y variante. v7 empieza con un timestamp Unix de 48 bits en milisegundos, así que los IDs v7 se ordenan por fecha de creación y se indexan mejor como claves de base de datos, pero revelan cuándo se crearon.",
    },
    {
      question: "¿Un UUID es lo mismo que un GUID?",
      answer:
        "Sí. GUID es el nombre que da Microsoft al mismo identificador de 128 bits. Las herramientas de Microsoft pueden mostrarlo en mayúsculas o entre llaves, pero el valor es el mismo.",
    },
    {
      question: "¿Puedo generar UUIDs en masa?",
      answer:
        "Sí. Pon la cantidad en cualquier número de 1 a 100 y pulsa Generar UUIDs. Aparecen uno por línea y el botón de copiar copia la lista completa.",
    },
    {
      question: "¿Es seguro usar un UUID v4 como token secreto?",
      answer:
        "No como única protección. Los valores de crypto.randomUUID() son difíciles de adivinar, pero RFC 9562 advierte contra suponer que los UUIDs son difíciles de adivinar y contra usarlos como capacidades de seguridad. Para tokens de sesión o claves de API, usa un generador de tokens aleatorios específico y trata el token como un secreto.",
    },
  ],
};
