import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The character sets, limits, messages and bit counts below are asserted in
// src/tools/__tests__/random-string-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generador de cadenas aleatorias: tokens, hex y claves de API",
  features: [
    "Conjuntos de caracteres Alfanumérico, Hex, Numérico y Personalizado",
    "Conjunto personalizado a partir de minúsculas, mayúsculas, números y símbolos",
    "Longitud de 1 a 512 caracteres, 32 por defecto",
    "Generación en bloque, de 1 a 100 cadenas a la vez",
    "Caracteres aleatorios uniformes con crypto.getRandomValues, sin sesgo de módulo",
  ],
  body: (
    <>
      <Section title="Genera cadenas aleatorias">
        <P>
          Elige un <strong>Tipo de carácter</strong>, ajusta <strong>Longitud (1-512)</strong> y{" "}
          <strong>Número de cadenas (1-100)</strong> y pulsa <strong>Generar cadena</strong>{" "}
          (o <strong>Generar cadenas</strong> cuando pides más de una). Una sola cadena aparece
          en un campo con un botón para copiarla; si son varias, aparecen una por línea y el
          botón de copiar las copia todas.
        </P>
        <P>
          La longitud empieza en 32. Los dos campos solo admiten números enteros: una longitud de
          0, un campo vacío o un valor por encima de 512 muestra{" "}
          <strong>La longitud debe ser un número entero de 1 a 512.</strong> bajo el campo, y la
          cantidad muestra{" "}
          <strong>El número de cadenas debe ser un número entero de 1 a 100.</strong> del mismo
          modo. Mientras un campo no es válido, pulsar el botón no genera nada y borra la salida
          anterior.
        </P>
      </Section>

      <Section title="Conjuntos de caracteres">
        <Table
          caption="Tipos de carácter, sus caracteres y la entropía por carácter"
          head={["Tipo de carácter", "Caracteres", "Tamaño del conjunto", "Bits por carácter"]}
          rows={[
            ["Alfanumérico (por defecto)", <C key="c">a-z A-Z 0-9</C>, "62", "5.95"],
            ["Hex", <C key="c">0-9 a-f</C>, "16", "4"],
            ["Numérico", <C key="c">0-9</C>, "10", "3.32"],
            ["Personalizado, las cuatro marcadas", <C key="c">{"a-z A-Z 0-9 !@#$%^&*()_+-=[]{}|;:,.<>?"}</C>, "88", "6.46"],
          ]}
        />
        <P>
          <strong>Personalizado</strong> muestra cuatro casillas bajo{" "}
          <strong>Incluir caracteres</strong>: Minúsculas, Mayúsculas y Números empiezan
          marcadas; Símbolos no. El conjunto de símbolos son los 26 caracteres{" "}
          <C>{"!@#$%^&*()_+-=[]{}|;:,.<>?"}</C>. La salida Hex va en minúsculas y no lleva el
          prefijo <C>0x</C>.
        </P>
        <P>
          Cada carácter se saca con{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>
          , y los valores que harían que unos caracteres salieran más que otros se descartan y se
          vuelven a sacar, así que cada carácter del conjunto tiene exactamente la misma
          probabilidad. Es el mismo generador que usa el{" "}
          <ToolLink id="password-generator" locale="es">
            generador de contraseñas
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="¿Qué longitud debe tener un token?">
        <P>
          La entropía es longitud × bits por carácter. 128 bits es un objetivo habitual para
          tokens que no deben poder adivinarse, y la{" "}
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html">
            OWASP Session Management Cheat Sheet
          </Ext>{" "}
          pide al menos 64 bits en un ID de sesión.
        </P>
        <Table
          caption="Longitudes habituales y su entropía"
          head={["Configuración", "Entropía", "Uso típico"]}
          rows={[
            ["Numérico, 6 caracteres", "unos 19.9 bits", "Códigos de un solo uso, solo con limitación de intentos"],
            ["Hex, 32 caracteres", "128 bits (16 bytes)", "IDs de petición, tokens CSRF"],
            ["Alfanumérico, 22 caracteres", "unos 131 bits", "La cadena alfanumérica más corta por encima de 128 bits"],
            ["Alfanumérico, 32 caracteres (por defecto)", "unos 190.5 bits", "Claves de API, tokens de sesión"],
            ["Hex, 64 caracteres", "256 bits (32 bytes)", "Secretos de firma, claves de cifrado en la configuración"],
          ]}
        />
        <P>
          Dos caracteres hex forman un byte, así que cuando una biblioteca pide un secreto de 32
          bytes en hex, genera 64 caracteres hex.
        </P>
      </Section>

      <Section title="Casos límite">
        <List>
          <Item>
            <strong>Ceros a la izquierda.</strong> Las cadenas Numérico y Hex pueden empezar por{" "}
            <C>0</C>. Guárdalas como texto; guardar <C>000123</C> en una columna de enteros o en
            una hoja de cálculo lo convierte en <C>123</C>.
          </Item>
          <Item>
            <strong>Símbolos en archivos de configuración.</strong> <C>$</C>, <C>#</C> y{" "}
            <C>&amp;</C> pueden interpretarse como variables, comentarios o separadores en shells,
            archivos <C>.env</C> y URLs. Alfanumérico o Hex lo evitan.
          </Item>
          <Item>
            <strong>Conjunto Personalizado vacío.</strong> Con todas las casillas desmarcadas no
            hay de dónde sacar caracteres, así que la herramienta muestra{" "}
            <strong>Selecciona al menos un conjunto de caracteres para generar una cadena.</strong>{" "}
            y no genera nada hasta que marques una casilla.
          </Item>
          <Item>
            <strong>No son únicas por construcción.</strong> Las cadenas aleatorias solo son
            únicas en la práctica, y las cortas se repiten antes de lo que crees. Para IDs, añade
            una restricción de unicidad o usa el{" "}
            <ToolLink id="uuid-generator" locale="es">
              generador de UUID
            </ToolLink>{" "}
            o el{" "}
            <ToolLink id="nanoid-generator" locale="es">
              generador de Nano ID
            </ToolLink>
            .
          </Item>
        </List>
      </Section>

      <Section title="Lo mismo en código">
        <P>
          Cuando un script o un pipeline de despliegue necesita un secreto, créalo donde se usa
          en lugar de copiarlo de una página web:
        </P>
        <Pre label="Shell (OpenSSL)">{`openssl rand -hex 32`}</Pre>
        <Pre label="Node.js">{`import { randomBytes } from "node:crypto";

const secret = randomBytes(32).toString("hex"); // 64 hex characters`}</Pre>
        <P>
          Los dos imprimen 64 caracteres hex, como el tipo Hex con una longitud de 64.
        </P>
      </Section>

      <Section title="Privado por defecto">
        <P>
          Las cadenas se generan en tu navegador y no se envían a ningún servidor ni se guardan.
          Al recargar la página se pierden, así que copia antes lo que necesites. Para obtener la
          huella de un valor existente en lugar de crear uno nuevo, usa el{" "}
          <ToolLink id="hash-generator" locale="es">
            generador de hash
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo genero una clave de API aleatoria?",
      answer:
        "Elige Alfanumérico, deja la longitud en 32 y pulsa Generar cadena. Eso da unos 190 bits de entropía. Elige Hex con una longitud de 64 si el sistema espera una clave de 32 bytes en hex.",
    },
    {
      question: "¿Las cadenas son criptográficamente seguras?",
      answer:
        "Sí. Cada carácter se saca con crypto.getRandomValues, la fuente aleatoria criptográficamente segura del navegador, con muestreo por rechazo para que todos los caracteres del conjunto tengan la misma probabilidad.",
    },
    {
      question: "¿Cómo incluyo símbolos?",
      answer:
        "Elige Personalizado y marca Símbolos. El conjunto de símbolos es !@#$%^&*()_+-=[]{}|;:,.<>? y se puede combinar con minúsculas, mayúsculas y números.",
    },
    {
      question: "¿Cuántas cadenas puedo generar a la vez?",
      answer:
        "Hasta 100, cada una de hasta 512 caracteres. Aparecen una por línea y un solo botón de copiar las copia todas.",
    },
  ],
};
