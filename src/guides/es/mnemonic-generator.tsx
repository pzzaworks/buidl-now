import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Mnemonics, seeds, valid-last-word counts and addresses on this page are asserted
// in src/lib/__tests__/bip39.test.ts against the BIP39 reference test vectors.
const allZeroPhrase =
  "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";

export const guide: ToolGuide = {
  heading: "Generador y validador de mnemónicas BIP39",
  features: [
    "Genera mnemónicas BIP39 de 12, 15, 18, 21 o 24 palabras",
    "Entropía de crypto.getRandomValues",
    "Lista de palabras BIP39 en inglés completa, de 2048 palabras",
    "Valida el número de palabras, las palabras desconocidas y el checksum SHA-256",
  ],
  body: (
    <>
      <Section title="Genera o valida una mnemónica BIP39">
        <P>
          La herramienta tiene dos modos. <strong>Generar</strong> obtiene entropía aleatoria nueva
          con <C>crypto.getRandomValues</C> del navegador y la codifica como una frase de 12, 15,
          18, 21 o 24 palabras de la lista oficial en inglés de 2048 palabras.{" "}
          <strong>Validar</strong> comprueba una frase que pegas y te dice exactamente qué tiene
          de malo:
        </P>
        <List>
          <Item>
            <strong>Número de palabras</strong>: BIP39 solo define 12, 15, 18, 21 y 24 palabras,
            así que una frase de 13 palabras se rechaza antes que nada.
          </Item>
          <Item>
            <strong>Palabras desconocidas</strong>: cada palabra debe estar en la lista en inglés.
            Una errata como <C>yelow</C> se indica por su nombre.
          </Item>
          <Item>
            <strong>Checksum</strong>: cuando todas las palabras existen, la herramienta vuelve a
            calcular el checksum SHA-256. Si intercambias las dos últimas palabras de{" "}
            <C>legal winner thank year wave sausage worth useful legal winner thank yellow</C>,
            todas las palabras siguen siendo reales, pero la frase no pasa esta comprobación.
          </Item>
        </List>
        <P>
          Se ignoran las mayúsculas y los espacios o saltos de línea de más. La frase se procesa
          en tu navegador; la herramienta no la envía ni la guarda. Aun así, considera expuesto
          todo lo que escribes en una página web: usa esta página para wallets de prueba, datos de
          desarrollo y aprendizaje, y nunca para una frase semilla que guarde fondos reales.
        </P>
      </Section>

      <Section title="Cómo funciona BIP39">
        <P>
          <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki">BIP-39</Ext>{" "}
          convierte bytes aleatorios en palabras que una persona puede apuntar:
        </P>
        <List ordered>
          <Item>Genera ENT bits de entropía, un múltiplo de 32 entre 128 y 256.</Item>
          <Item>
            Calcula el hash SHA-256 de la entropía y toma los primeros ENT / 32 bits como
            checksum (4 bits para una entropía de 128 bits, 8 bits para una de 256).
          </Item>
          <Item>Añade el checksum al final de la entropía y corta el resultado en grupos de 11 bits.</Item>
          <Item>
            Cada grupo es un número de 0 a 2047, un índice en la lista de palabras: 0 es{" "}
            <C>abandon</C> y 2047 es <C>zoo</C>.
          </Item>
        </List>
        <Table
          head={["Palabras", "Entropía (ENT)", "Checksum (CS)", "Bits totales"]}
          rows={[
            ["12", "128 bits", "4 bits", "132"],
            ["15", "160 bits", "5 bits", "165"],
            ["18", "192 bits", "6 bits", "198"],
            ["21", "224 bits", "7 bits", "231"],
            ["24", "256 bits", "8 bits", "264"],
          ]}
        />
        <P>
          El checksum está en la última palabra. En una frase de 12 palabras, esa palabra lleva 7
          bits de entropía y 4 bits de checksum, así que, una vez fijadas las 11 primeras palabras,
          solo 2<sup>7</sup> = 128 de las 2048 palabras dan una frase válida. En una frase de 24
          palabras, la última palabra tiene 3 bits de entropía y 8 de checksum, lo que deja 8
          opciones válidas. Por eso una frase de 12 palabras elegidas a mano casi nunca es válida,
          y por eso el vector de prueba con todo ceros termina en <C>about</C> y no en un
          duodécimo <C>abandon</C>:
        </P>
        <Pre label="Vector de prueba BIP39">{`
entropy:  00000000000000000000000000000000
mnemonic: ${allZeroPhrase}
`}</Pre>
        <P>
          Después, una wallet estira la frase hasta obtener una semilla con PBKDF2-HMAC-SHA512: la
          contraseña es la mnemónica, la sal es la cadena <C>mnemonic</C> seguida de una
          passphrase opcional, y la función hace 2048 iteraciones para producir una semilla de 512
          bits (64 bytes). Esta página se detiene en la mnemónica; no calcula semillas ni acepta
          una passphrase. Los resultados del generador coinciden con los 24 vectores en inglés de
          la implementación de referencia (
          <Ext href="https://github.com/trezor/python-mnemonic/blob/master/vectors.json">
            vectors.json
          </Ext>
          ), que los tests de la herramienta comprueban uno por uno.
        </P>
      </Section>

      <Section title="De la mnemónica a las direcciones">
        <P>
          Una mnemónica se convierte en direcciones a través de la semilla y una ruta de
          derivación. En Ethereum la ruta habitual es <C>m/44&apos;/60&apos;/0&apos;/0/0</C>:
          propósito 44 (BIP44), tipo de moneda 60 (Ether), cuenta 0, la cadena externa 0 e índice
          de dirección 0. El apóstrofo marca un paso endurecido (hardened). Aumenta el último
          número para obtener la siguiente dirección de la misma wallet.
        </P>
        <Table
          head={["Ruta", "Dirección para la frase de prueba con todo ceros"]}
          rows={[
            [<C key="p">m/44&apos;/60&apos;/0&apos;/0/0</C>, <C key="a">0x9858EfFD232B4033E47d90003D41EC34EcaEda94</C>],
            [<C key="p">m/44&apos;/60&apos;/0&apos;/0/1</C>, <C key="a">0x6Fac4D18c912343BF86fa7049364Dd4E424Ab9C0</C>],
          ]}
        />
        <P>
          Para{" "}
          <ToolLink id="multi-chain-address-deriver" locale="es">
            derivar direcciones a partir de una mnemónica
          </ToolLink>
          , usa el derivador de direcciones multi-cadena: acepta una frase de 12 o 24 palabras y
          una ruta, y muestra la dirección EVM, que es la misma en Ethereum, BSC, Polygon,
          Arbitrum, Optimism, Avalanche y Base. No verifica el checksum, así que valida antes la
          frase aquí; una palabra mal escrita pero existente te sigue dando una dirección, solo
          que de otra wallet. Si ya tienes una clave privada en bruto, la herramienta{" "}
          <ToolLink id="private-key-to-address" locale="es">
            clave privada a dirección
          </ToolLink>{" "}
          se salta el paso de la mnemónica.
        </P>
        <Pre label="JavaScript (viem)">{`
import { english, generateMnemonic, mnemonicToAccount } from "viem/accounts";

const phrase = generateMnemonic(english);           // 12 words, 128-bit entropy
const account = mnemonicToAccount(phrase, {
  path: "m/44'/60'/0'/0/0",
});
console.log(account.address);
`}</Pre>
      </Section>

      <Section title="Reglas de seguridad para frases semilla">
        <List>
          <Item>
            La frase semilla es la wallet. Cualquiera que la vea puede mover todos los activos de
            todas las direcciones que deriva, en todas las cadenas.
          </Item>
          <Item>
            Escribe solo frases de prueba en sitios web, incluido este. Genera la frase de una
            wallet real en una hardware wallet o en un equipo sin conexión, y apúntala en papel o
            en metal, no en una app de notas ni en un documento en la nube.
          </Item>
          <Item>
            Nunca compartas una frase con personal de soporte, sitios de airdrops ni ventanas
            emergentes del navegador. Ningún servicio legítimo te la pide.
          </Item>
          <Item>
            No te inventes una frase eligiendo tú las palabras. Las elecciones humanas tienen poca
            entropía, y la última palabra casi nunca pasaría el checksum.
          </Item>
          <Item>
            Una frase que se ha pegado en una página web, un chat o una captura de pantalla debe
            darse por quemada: mueve los fondos a una wallet nueva.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo compruebo si una frase semilla es válida?",
      answer:
        "Cambia la herramienta a Validar, pega la frase y pulsa Validar mnemónica. Comprueba que haya 12, 15, 18, 21 o 24 palabras, que cada palabra esté en la lista BIP39 en inglés y que el checksum SHA-256 coincida. Hazlo solo con frases de prueba, nunca con una frase que guarde fondos reales.",
    },
    {
      question: "¿Qué es un checksum BIP39?",
      answer:
        "Son los primeros ENT/32 bits del hash SHA-256 de la entropía, que se añaden antes de dividir los bits en palabras: 4 bits para una frase de 12 palabras y 8 bits para una de 24. La wallet lo vuelve a calcular al importar la frase, así que la mayoría de las erratas y de las palabras intercambiadas se detectan antes de que restaures la wallet equivocada.",
    },
    {
      question: "¿Por qué solo algunas últimas palabras son válidas en una frase de 12 palabras?",
      answer:
        "La última palabra contiene 7 bits de entropía y los 4 bits de checksum, y el checksum depende de toda la entropía anterior. Con las 11 primeras palabras fijadas, solo 128 de las 2048 palabras dan un checksum que coincide. En una frase de 24 palabras la última palabra lleva 8 bits de checksum, así que solo encajan 8 palabras.",
    },
    {
      question: "¿Qué diferencia hay entre 12 y 24 palabras?",
      answer:
        "Una frase de 12 palabras codifica 128 bits de entropía más un checksum de 4 bits, y una de 24 palabras codifica 256 bits más un checksum de 8 bits. Las dos están hoy muy lejos del alcance de la fuerza bruta; 24 palabras dan más margen a cambio de tener que respaldar más palabras. BIP39 también define 15, 18 y 21 palabras, y esta herramienta genera los cinco tamaños.",
    },
    {
      question: "¿Cómo convierto una mnemónica en una dirección de Ethereum?",
      answer:
        "La frase se convierte en una semilla de 512 bits con PBKDF2-HMAC-SHA512 y después se deriva una clave BIP32 siguiendo una ruta, normalmente m/44'/60'/0'/0/0 para la primera dirección de Ethereum. Esta página no hace ese paso; el derivador de direcciones multi-cadena de este sitio sí lo hace, con mnemonicToAccount de viem.",
    },
    {
      question: "¿Es seguro introducir mi frase semilla online?",
      answer:
        "No. Esta herramienta procesa la frase en tu navegador y no la envía ni la guarda, pero cualquier página web, extensión del navegador o malware de tu equipo podría leer lo que escribes. Usa herramientas online solo con frases de prueba y guarda las frases semilla reales en una hardware wallet o sin conexión.",
    },
  ],
};
