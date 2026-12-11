import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The limits, messages, alphabet and collision figures below are asserted in
// src/tools/__tests__/nanoid-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generador de Nano ID: IDs únicos, cortos y seguros para URL",
  features: [
    "Nano IDs con el alfabeto de 64 caracteres seguro para URL",
    "Longitud de 1 a 128 caracteres, 21 por defecto",
    "Generación masiva, de 1 a 100 IDs a la vez",
    "Estimación de colisiones en directo para la longitud elegida",
    "Aleatoriedad criptográficamente segura con crypto.getRandomValues",
    "Un ID por línea, cópialos todos con un clic",
  ],
  body: (
    <>
      <Section title="Genera Nano IDs">
        <P>
          Ajusta <strong>Longitud (1-128)</strong>, ajusta <strong>Número de IDs (1-100)</strong>{" "}
          y pulsa <strong>Generar Nanoid</strong> (el botón pasa a decir{" "}
          <strong>Generar Nanoids</strong> cuando pides más de uno). Un único ID aparece en un
          campo; si son varios, aparecen uno por línea y el botón de copiar copia la lista entera.
        </P>
        <P>
          Los dos campos solo admiten números enteros. Una longitud de 0, un campo vacío, un
          decimal o un valor mayor que 128 muestra{" "}
          <strong>La longitud debe ser un número entero de 1 a 128.</strong> debajo del campo, y
          la cantidad muestra <strong>El número de IDs debe ser un número entero de 1 a 100.</strong>{" "}
          de la misma forma. Mientras un campo no sea válido, pulsar el botón no genera nada y
          borra cualquier resultado anterior.
        </P>
      </Section>

      <Section title="El alfabeto y la aleatoriedad">
        <P>
          Cada carácter sale del mismo alfabeto de 64 símbolos que la librería{" "}
          <Ext href="https://github.com/ai/nanoid">nanoid</Ext> usa por defecto: <C>A-Z</C>,{" "}
          <C>a-z</C>, <C>0-9</C>, <C>_</C> y <C>-</C>. Es el conjunto base64url de{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-5">RFC 4648</Ext>, y todo él
          pertenece al conjunto de caracteres no reservados de{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.3">RFC 3986</Ext>, así que
          un ID puede ir en la ruta o en la query string de una URL sin codificación por
          porcentajes.
        </P>
        <P>
          La herramienta tiene su propia implementación pequeña en lugar de cargar el paquete.
          Rellena un array de bytes con{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>{" "}
          y se queda con los 6 bits bajos de cada byte. Como 256 es un múltiplo exacto de 64,
          todos los caracteres tienen la misma probabilidad y no hay sesgo de módulo. Cada carácter
          lleva exactamente 6 bits, así que un ID de 21 caracteres tiene 126 bits aleatorios.
        </P>
      </Section>

      <Section title="¿Qué longitud debe tener un ID?">
        <P>
          La pregunta es cuántos IDs vas a crear antes de que dos coincidan. Debajo del campo{" "}
          <strong>Longitud</strong> la herramienta muestra la respuesta para la longitud que has
          introducido, calculada a partir del tamaño del alfabeto y de la longitud. Para los 21
          caracteres por defecto dice:
        </P>
        <Pre label="Estimación de colisiones con longitud 21">{`
Con unos 1,3 × 10¹⁸ IDs hay un 1 % de probabilidad de colisión. A 1 millón de IDs por segundo, eso lleva 41,4 mil años.
`}</Pre>
        <P>
          Usa la misma fórmula de la cota del cumpleaños que la{" "}
          <Ext href="https://zelark.github.io/nano-id-cc/">calculadora de colisiones de Nano ID</Ext>: el
          número de IDs para un 1 % de probabilidad de al menos una colisión es la raíz cuadrada
          de 2 × 2<sup>bits</sup> × ln(1 / 0.99). La estimación se actualiza a medida que cambias
          la longitud:
        </P>
        <Table
          caption="Longitud del Nano ID, bits aleatorios y estimación de colisiones de la herramienta"
          head={["Longitud", "Bits aleatorios", "IDs para un 1 % de probabilidad de una colisión", "Tiempo a 1 millón de IDs por segundo"]}
          rows={[
            ["8", "48", "2,38 millones", "2 segundos"],
            ["10", "60", "152 millones", "3 minutos"],
            ["12", "72", "9,74 mil millones", "3 horas"],
            ["16", "96", "39,9 billones", "1,26 años"],
            ["21 (por defecto)", "126", "1,3 × 10¹⁸", "41,4 mil años"],
            ["32", "192", "1,1 × 10²⁸", "356 billones años"],
          ]}
        />
        <P>
          Los IDs cortos coinciden pronto: 8 caracteres parecen aleatorios, pero llegan a un 1 %
          de probabilidad de colisión tras unos pocos millones de IDs, así que un ID corto usado
          como clave de base de datos necesita una restricción de unicidad y un reintento en caso
          de conflicto. La calculadora enlazada arriba admite también otros alfabetos y otros
          ritmos de generación.
        </P>
      </Section>

      <Section title="Cosas a tener en cuenta">
        <List>
          <Item>
            <strong>
              Los IDs pueden empezar por <C>-</C> o <C>_</C>.
            </strong>{" "}
            Un ID como <C>-abc…</C> pasado a una herramienta de línea de comandos puede
            interpretarse como una opción, así que ponlo entre comillas o después de <C>--</C>.
          </Item>
          <Item>
            <strong>Las mayúsculas importan.</strong> <C>aBc</C> y <C>abc</C> son IDs distintos.
            Una collation de columna o un sistema de archivos que no distingue mayúsculas de
            minúsculas los junta y reduce sin avisar el número de valores posibles.
          </Item>
          <Item>
            <strong>Selección de palabras.</strong> Muchos editores y terminales cortan la
            selección con doble clic en el <C>-</C>, así que puedes acabar copiando solo medio ID.
            Usa el botón de copiar.
          </Item>
          <Item>
            <strong>No se pueden ordenar.</strong> Los Nano IDs son aleatorios, así que no dicen
            nada del orden de creación y reparten las inserciones por todo un índice B-tree, igual
            que UUID v4.
          </Item>
        </List>
      </Section>

      <Section title="Nano ID frente a UUID">
        <P>
          Un UUID v4 tiene 36 caracteres con guiones y lleva 122 bits aleatorios. Un Nano ID por
          defecto tiene 21 caracteres y lleva 126, porque cada carácter guarda 6 bits en lugar de
          los 4 de un dígito hex. Elige un UUID cuando una columna de base de datos, una API o una
          librería espere ese formato, y un Nano ID cuando el valor aparezca en URL, nombres de
          archivo o cualquier cosa que lea una persona. El{" "}
          <ToolLink id="uuid-generator" locale="es">
            generador de UUID
          </ToolLink>{" "}
          crea UUID v4, y el{" "}
          <ToolLink id="random-string-generator" locale="es">
            generador de cadenas aleatorias
          </ToolLink>{" "}
          cubre otros alfabetos, como hex o solo dígitos.
        </P>
        <Pre label="JavaScript (paquete nanoid)">{`
import { nanoid, customAlphabet } from "nanoid";

nanoid();     // 21 characters, URL-safe alphabet
nanoid(10);   // 10 characters

const hexId = customAlphabet("0123456789abcdef", 16);
hexId();      // 16 hex characters
`}</Pre>
      </Section>

      <Section title="Privado por defecto">
        <P>
          Los IDs se generan en tu navegador. La herramienta no los envía a ningún sitio ni los
          guarda, y desaparecen al recargar la página, así que copia antes lo que necesites.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Qué es un Nano ID?",
      answer:
        "Un ID aleatorio corto formado por caracteres seguros para URL: A-Z, a-z, 0-9, guion bajo y guion. La longitud por defecto es de 21 caracteres, que contienen 126 bits aleatorios.",
    },
    {
      question: "¿Un Nano ID es más corto que un UUID?",
      answer:
        "Sí. Un Nano ID por defecto tiene 21 caracteres frente a los 36 de un UUID con guiones, y tiene algo más de aleatoriedad: 126 bits frente a los 122 de un UUID v4.",
    },
    {
      question: "¿Qué probabilidad hay de una colisión de Nano ID?",
      answer:
        "Con los 21 caracteres por defecto necesitas unos 1,3 × 10¹⁸ IDs para un 1 % de probabilidad de una sola colisión, lo que lleva 41,4 mil años a 1 millón de IDs por segundo. Los IDs más cortos coinciden mucho antes: con 8 caracteres, ese mismo 1 % llega tras unos 2,38 millones de IDs. La herramienta muestra esta estimación debajo del campo Longitud para la longitud que introduzcas.",
    },
    {
      question: "¿Puedo usar un Nano ID en una URL?",
      answer:
        "Sí. Todos los caracteres pertenecen al conjunto de caracteres no reservados de RFC 3986, así que el ID no necesita codificación por porcentajes en una ruta ni en una query string.",
    },
    {
      question: "¿Puedo generar muchos Nano IDs a la vez?",
      answer:
        "Sí. Pon en Número de IDs cualquier valor de 1 a 100 y pulsa Generar Nanoids. Los IDs aparecen uno por línea y un solo botón de copiar los copia todos.",
    },
  ],
};
