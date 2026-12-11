import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every digest below is asserted in src/tools/__tests__/hash-generator-guide.test.tsx
// against the tool itself; the shell outputs match the same values.

export const guide: ToolGuide = {
  heading: "Generador de hash: MD5, SHA-1, SHA-256 y SHA-512 online",
  features: [
    "MD5, SHA-1, SHA-256 y SHA-512 del mismo texto a la vez",
    "Los digests se actualizan mientras escribes",
    "El texto se codifica en UTF-8 antes de calcular el hash",
    "Salida hexadecimal en minúsculas con un botón de copiar por algoritmo",
    "Funciona en tu navegador",
  ],
  body: (
    <>
      <Section title="Calcula el hash de un texto con cuatro algoritmos a la vez">
        <P>
          Escribe o pega en <strong>Texto de entrada</strong> y los cuatro campos de{" "}
          <strong>Hashes</strong> se rellenan mientras escribes: MD5, SHA-1, SHA-256 y SHA-512,
          cada uno en hexadecimal en minúsculas y con su propio botón de copiar.{" "}
          <strong>Generar</strong> vuelve a calcular los digests del texto actual y{" "}
          <strong>Restablecer</strong> lo borra todo. Con la entrada vacía no se muestra ningún
          digest.
        </P>
        <P>
          El texto se codifica en UTF-8 antes de calcular el hash, que es lo que hacen con una
          cadena la mayoría de las herramientas de línea de comandos y de los lenguajes de
          programación. La herramienta solo calcula hashes de texto; no permite subir archivos,
          así que para el checksum de un archivo descargado usa los comandos que verás más abajo.
        </P>
        <Pre label="Entrada: Hello, World!">{`
MD5      65a8e27d8879283831b664bd8b7f0ad4
SHA-1    0a0a9f2a6772942557ab5355d76af442f8f65e01
SHA-256  dffd6021bb2bd5b0af676290809ec3a53191dd81c7f70a4b28688a362182986f
SHA-512  374d794a95cdcfd8b35993185fef9ba368f160d8daf432d08ba9f1ed1e5abe6cc69291e0fa2fe0006a52570ef18c19def4e617c33ce52ef0a6e5fbe318cb0387
`}</Pre>
      </Section>

      <Section title="Comparativa de los cuatro algoritmos">
        <Table
          caption="Algoritmos de hash que ofrece la herramienta"
          head={["Algoritmo", "Tamaño del digest", "Caracteres hex", "Definido en", "Resistencia a colisiones"]}
          rows={[
            [
              "MD5",
              "128 bits",
              "32",
              <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc1321">RFC 1321</Ext>,
              "Roto: se pueden crear colisiones con hardware corriente",
            ],
            [
              "SHA-1",
              "160 bits",
              "40",
              <Ext key="s" href="https://csrc.nist.gov/pubs/fips/180-4/upd1/final">FIPS 180-4</Ext>,
              "Roto: se han publicado colisiones prácticas",
            ],
            ["SHA-256", "256 bits", "64", "FIPS 180-4 (SHA-2)", "Sin ataques prácticos conocidos"],
            ["SHA-512", "512 bits", "128", "FIPS 180-4 (SHA-2)", "Sin ataques prácticos conocidos"],
          ]}
        />
        <P>
          MD5 y SHA-1 siguen sirviendo como checksums frente a la corrupción accidental, y muchas
          páginas de descarga y sistemas antiguos todavía los publican. No son seguros cuando
          alguien podría fabricar dos entradas distintas con el mismo hash, como en firmas o
          certificados. <Ext href="https://www.rfc-editor.org/rfc/rfc6151">RFC 6151</Ext> describe
          las debilidades de MD5, y el NIST está{" "}
          <Ext href="https://csrc.nist.gov/news/2022/nist-transitioning-away-from-sha-1-for-all-apps">
            retirando SHA-1
          </Ext>{" "}
          para todas las aplicaciones. Elige SHA-256 para cualquier cosa nueva, o SHA-512 cuando un
          formato o protocolo pida el digest más largo.
        </P>
      </Section>

      <Section title="Por qué tu hash no coincide">
        <P>
          Un hash cambia por completo en cuanto cambia un solo byte de la entrada, así que una
          discrepancia casi siempre significa que la entrada no es idéntica byte a byte. Basta con
          cambiar una letra: el SHA-256 de <C>Hello, world!</C> es <C>315f5bdb76d0…</C>, nada que
          ver con el <C>dffd6021bb2b…</C> de <C>Hello, World!</C> de arriba. Los sospechosos
          habituales:
        </P>
        <List>
          <Item>
            <strong>Un salto de línea final.</strong> <C>echo</C> añade un salto de línea, así que
            calcula el hash de <C>hello\n</C>, no de <C>hello</C>. Usa <C>printf</C> o{" "}
            <C>echo -n</C> en la línea de comandos, y comprueba que tu editor no haya añadido un
            salto de línea al final.
          </Item>
          <Item>
            <strong>Espacios y mayúsculas.</strong> Un espacio al principio o al final, un
            tabulador en lugar de espacios o un uso distinto de mayúsculas cuentan como entradas
            diferentes.
          </Item>
          <Item>
            <strong>Codificación de caracteres.</strong> Esta herramienta calcula el hash de UTF-8,
            así que <C>é</C> son los dos bytes <C>c3 a9</C>. Un programa que codifique el mismo
            texto en Latin-1 o UTF-16 calcula el hash de otros bytes y obtiene otro digest.
          </Item>
          <Item>
            <strong>Mayúsculas en el hex.</strong> Algunas herramientas imprimen el hex en
            mayúsculas. <C>2CF24D…</C> y <C>2cf24d…</C> son el mismo digest, así que compáralos sin
            distinguir mayúsculas de minúsculas.
          </Item>
        </List>
        <Pre label="Shell (macOS, Linux)">{`
$ printf 'hello' | shasum -a 256
2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824  -

$ echo 'hello' | shasum -a 256
5891b5b522d5df086d0ff0b110fbd9d21bb4fc7163af34d08286a2e846f6be03  -
`}</Pre>
        <P>
          La primera línea coincide con lo que muestra la herramienta para <C>hello</C>. La
          segunda es el hash de <C>hello</C> más un salto de línea.
        </P>
      </Section>

      <Section title="Verifica un archivo descargado">
        <P>
          Para comprobar una descarga contra un checksum publicado, calcula el hash del archivo en
          local y compáralos. En macOS y Linux ejecuta <C>shasum -a 256 file.zip</C> (o{" "}
          <C>sha256sum file.zip</C>), y en Windows PowerShell ejecuta{" "}
          <C>Get-FileHash file.zip -Algorithm SHA256</C>. Un checksum alojado en el mismo servidor
          que el archivo solo detecta descargas corruptas; un checksum firmado o un hash publicado
          en otro sitio también protege frente a un servidor manipulado.
        </P>
      </Section>

      <Section title="No uses esto para hashear contraseñas">
        <P>
          MD5, SHA-1 y las funciones SHA-2 están diseñadas para ser rápidas, que es justo lo que no
          quieres para contraseñas almacenadas: un atacante con una tabla filtrada puede probar
          miles de millones de intentos por segundo, y el hash sin salt de una contraseña común se
          puede buscar directamente. Guarda las contraseñas con una función de hash de contraseñas
          lenta y con salt, como Argon2id, scrypt o bcrypt, tal como recomienda la{" "}
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html">
            OWASP Password Storage Cheat Sheet
          </Ext>
          . Para crear la propia contraseña, usa el{" "}
          <ToolLink id="password-generator" locale="es">generador de contraseñas</ToolLink>.
        </P>
      </Section>

      <Section title="Hashes en Web3: Keccak-256 no es SHA-256">
        <P>
          Ethereum usa Keccak-256, la propuesta original de Keccak. Es distinto tanto de SHA-256
          como del SHA3-256 estandarizado, así que ninguno de los digests de esta página coincidirá
          con un hash de Ethereum. Para eso usa la{" "}
          <ToolLink id="keccak-hash" locale="es">herramienta de hash Keccak-256</ToolLink>, o la{" "}
          <ToolLink id="function-selector" locale="es">calculadora de selectores de función</ToolLink>{" "}
          y la <ToolLink id="event-topic" locale="es">herramienta de topics de eventos</ToolLink>{" "}
          para los primeros 4 bytes y el hash completo de una firma de Solidity.
        </P>
      </Section>

      <Section title="Privado por defecto">
        <P>
          Los hashes se calculan en tu navegador con la biblioteca crypto-js. Tu texto no se envía
          a ningún servidor ni se guarda. Si necesitas valores aleatorios en lugar de huellas de
          una entrada conocida, el{" "}
          <ToolLink id="random-string-generator" locale="es">generador de cadenas aleatorias</ToolLink>{" "}
          crea tokens hexadecimales o alfanuméricos.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo genero un hash SHA-256 online?",
      answer:
        "Escribe o pega tu texto en Texto de entrada. El digest SHA-256 aparece mientras escribes, junto con MD5, SHA-1 y SHA-512, y cada uno tiene un botón de copiar.",
    },
    {
      question: "¿Por qué mi hash es distinto del que imprime mi terminal?",
      answer:
        "Normalmente porque la entrada no es exactamente la misma. echo añade un salto de línea al final, así que usa printf o echo -n. Los espacios de más, un uso distinto de mayúsculas y otra codificación de texto también cambian el hash. Esta herramienta calcula el hash del texto como UTF-8.",
    },
    {
      question: "¿MD5 o SHA-1 siguen siendo seguros?",
      answer:
        "Los dos sirven para detectar corrupción accidental, pero ambos tienen ataques de colisión prácticos, así que no los uses para firmas, certificados ni nada que un atacante pueda manipular. Usa SHA-256 o SHA-512 en su lugar.",
    },
    {
      question: "¿Puedo calcular el hash de un archivo con esta herramienta?",
      answer:
        "No, solo calcula hashes de texto. Para un archivo, ejecuta shasum -a 256 o sha256sum en macOS y Linux, o Get-FileHash en Windows PowerShell.",
    },
    {
      question: "¿Se puede revertir un hash?",
      answer:
        "No directamente: las funciones hash son de un solo sentido. Pero las entradas cortas o comunes, como las contraseñas sencillas, se pueden encontrar adivinando y comparando, y por eso los hashes simples no son una forma segura de guardar contraseñas.",
    },
  ],
};
