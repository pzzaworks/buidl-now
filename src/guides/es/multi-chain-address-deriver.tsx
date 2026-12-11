import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every phrase, path, address and message below is asserted in
// src/tools/__tests__/multi-chain-address-deriver-guide.test.tsx against the tool
// and viem. The phrase is the public Hardhat/Anvil test mnemonic.
const testPhrase = "test test test test test test test test test test test junk";

const pathRows = [
  ["m/44'/60'/0'/0/0", "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266", "Por defecto; primera dirección (cuenta #0 de Hardhat)"],
  ["m/44'/60'/0'/0/1", "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", "Segunda dirección (cuenta #1)"],
  ["m/44'/60'/0'/0/2", "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", "Tercera dirección (cuenta #2)"],
  ["m/44'/60'/1'/0/0", "0x8C8d35429F74ec245F8Ef2f4Fd1e551cFF97d650", "Segunda cuenta, primera dirección"],
  ["m/44'/60'/0'/0", "0x1e59ce931B4CFea3fe4B875411e280e173cB7A9C", "Esquema antiguo de cuatro niveles"],
].map(([path, address, note]) => [<C key="p">{path}</C>, <C key="a">{address}</C>, note]);

export const guide: ToolGuide = {
  heading: "Derivador de direcciones EVM multi-cadena",
  features: [
    "Deriva una dirección EVM a partir de un mnemónico de 12, 15, 18, 21 o 24 palabras o de una clave privada",
    "Comprueba la frase con la lista de palabras BIP-39 en inglés y el checksum antes de derivar",
    "Ignora mayúsculas y minúsculas, espacios de más y saltos de línea en la frase",
    "Ruta de derivación BIP-32 personalizada, por defecto m/44'/60'/0'/0/0",
    "Rutas habituales de Ethereum con un clic",
    "Muestra la dirección para Ethereum, BSC, Polygon, Arbitrum, Optimism, Avalanche y Base con enlaces al explorador",
    "Campo de clave privada enmascarado",
    "Funciona en el navegador sin ninguna petición de red",
  ],
  body: (
    <>
      <Section title="Deriva una dirección EVM a partir de una frase semilla o una clave">
        <P>
          Elige el <strong>Tipo de entrada</strong>: <strong>Frase mnemónica</strong> (la opción
          por defecto) o <strong>Clave privada</strong>. Para una frase, escribe las palabras y, si
          hace falta, cambia la <strong>Ruta de derivación</strong>; para una clave, pega 64
          caracteres hex, con o sin <C>0x</C>, en el campo enmascarado. Pulsa{" "}
          <strong>Derivar direcciones</strong>.
        </P>
        <P>
          En <strong>Direcciones en distintas chains</strong> la herramienta muestra Ethereum
          (chain ID 1), BSC (56), Polygon (137), Arbitrum (42161), Optimism (10), Avalanche C-Chain
          (43114) y Base (8453). Cada tarjeta tiene un botón de copiar y un enlace{" "}
          <strong>Ver en el explorador</strong>. Debajo, <strong>Rutas de derivación comunes</strong>{" "}
          ofrece cuatro rutas con un botón <strong>Usar</strong>; este solo rellena el campo de la
          ruta, así que pulsa de nuevo <strong>Derivar direcciones</strong> para ver la nueva
          dirección. <strong>Restablecer y borrar datos</strong> borra las entradas y los
          resultados.
        </P>
        <P>
          Las siete tarjetas muestran siempre la misma dirección. La herramienta deriva una sola
          dirección de estilo Ethereum y enumera las cadenas que la usan; no genera direcciones de
          Bitcoin, Solana, Cosmos ni de otras redes no EVM. La cuenta es la misma en cada cadena,
          pero los saldos, los nonces y el estado de los contratos son independientes.
        </P>
      </Section>

      <Section title="Ejemplo con la frase de prueba pública">
        <P>
          La frase de abajo es la que Hardhat y Anvil usan por defecto. Está publicada en todas
          partes y cualquier cosa que se envíe a sus direcciones en una red pública desaparece en
          segundos, así que úsala solo para aprender y hacer pruebas.
        </P>
        <Pre label="Mnemónico de prueba público">{testPhrase}</Pre>
        <Table head={["Ruta", "Dirección", "Nota"]} rows={pathRows} />
        <P>
          La frase supera las comprobaciones de la lista de palabras y del checksum. Si cambias a{" "}
          <strong>Clave privada</strong> y pegas la clave privada de la cuenta #0, la primera
          clave que Hardhat y Anvil imprimen al arrancar, obtienes la misma{" "}
          <C>0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266</C> que con la ruta por defecto, porque esa
          ruta es justamente la que se usó para derivar la clave a partir de la frase.
        </P>
      </Section>

      <Section title="Cómo una frase se convierte en una dirección">
        <List ordered>
          <Item>
            <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki">BIP-39</Ext>{" "}
            estira la frase hasta una semilla de 64 bytes con PBKDF2-HMAC-SHA512, 2048 rondas y
            como sal <C>mnemonic</C> más una passphrase opcional.
          </Item>
          <Item>
            <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0032.mediawiki">BIP-32</Ext>{" "}
            convierte la semilla en una clave maestra y recorre la ruta nivel a nivel. Un apóstrofo
            marca un nivel endurecido (hardened).
          </Item>
          <Item>
            La clave al final de la ruta da la dirección: clave pública secp256k1, Keccak-256 y
            los últimos 20 bytes.
          </Item>
        </List>
        <P>
          <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0044.mediawiki">BIP-44</Ext>{" "}
          fija el significado de cada nivel: <C>m / purpose&apos; / coin_type&apos; / account&apos; / change / address_index</C>.
          El propósito es 44, y el tipo de moneda 60 corresponde a Ether en el registro{" "}
          <Ext href="https://github.com/satoshilabs/slips/blob/master/slip-0044.md">SLIP-44</Ext>.
          Las redes EVM como BSC y Polygon reutilizan el tipo de moneda 60, y por eso una misma
          frase da la misma dirección en todas ellas.
        </P>
        <SubSection title="¿Qué ruta usa mi wallet?">
          <P>
            La mayoría de las wallets, incluidas MetaMask y las cuentas de prueba de Hardhat y
            Anvil, cuentan las direcciones en el último nivel: <C>m/44&apos;/60&apos;/0&apos;/0/i</C>.
            Ledger Live, en cambio, cuenta las cuentas en el tercer nivel:{" "}
            <C>m/44&apos;/60&apos;/i&apos;/0/0</C>. Las configuraciones antiguas de Ledger y
            MyEtherWallet usaban cuatro niveles, <C>m/44&apos;/60&apos;/0&apos;/i</C>. Si una
            wallet restaurada muestra una cuenta vacía, prueba estos esquemas antes de dar por hecho
            que la frase está mal.
          </P>
          <P>
            El campo acepta cualquier ruta BIP-32, incluidos otros tipos de moneda. Con{" "}
            <C>m/44&apos;/0&apos;/0&apos;/0/0</C> (el tipo de moneda de Bitcoin) la herramienta
            sigue mostrando una dirección de Ethereum,{" "}
            <C>0xE2Bd0016af6738548F37234744532CA93d0aDEa1</C> para la frase de prueba, no una
            dirección de Bitcoin.
          </P>
        </SubSection>
      </Section>

      <Section title="Reglas de entrada y mensajes de error">
        <List>
          <Item>
            <strong>12, 15, 18, 21 o 24 palabras.</strong> Cualquier otra cantidad da, por
            ejemplo, <C>La mnemónica debe tener 12, 15, 18, 21 o 24 palabras (tiene 3)</C>.
          </Item>
          <Item>
            <strong>Las mayúsculas y los espacios no importan.</strong> La frase se normaliza a
            Unicode NFKD y se pasa a minúsculas, y cualquier secuencia de espacios, tabuladores o
            saltos de línea cuenta como un solo separador. <C>Test test test ... junk</C> con la T
            mayúscula, la frase entera en mayúsculas, una palabra por línea o un espacio al final
            derivan todos la cuenta #0, <C>0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266</C>. Los
            teclados del móvil que ponen en mayúscula la primera palabra no causan ningún problema.
          </Item>
          <Item>
            <strong>Todas las palabras deben estar en la lista de palabras BIP-39 en inglés.</strong>{" "}
            Las palabras desconocidas aparecen en el error, así que <C>junky</C> en lugar de{" "}
            <C>junk</C> da <C>No están en la lista de palabras BIP-39 en inglés: junky</C>.
          </Item>
          <Item>
            <strong>El checksum debe coincidir.</strong> La última palabra lleva unos pocos bits de
            un checksum SHA-256 calculado sobre las demás, lo que detecta la mayoría de las palabras
            intercambiadas o equivocadas. Doce veces <C>test</C> usa solo palabras válidas, pero no
            lo supera:{" "}
            <C>Checksum BIP-39 no válido: todas las palabras están en la lista, pero la frase no cuadra. Busca una palabra mal escrita, intercambiada o que falte.</C>{" "}
            Una errata que aun así supere el checksum (alrededor de 1 de cada 16 con 12 palabras)
            deriva otra wallet distinta, así que compara el resultado con la dirección que esperas.
          </Item>
          <Item>
            <strong>Sin passphrase.</strong> Una wallet protegida con una passphrase BIP-39 (la
            «palabra 25») deriva direcciones distintas, que esta herramienta no puede
            reproducir.
          </Item>
          <Item>
            <strong>Errores de ruta.</strong> Una ruta que no empieza por <C>m</C> da{" "}
            <C>Path must start with &quot;m&quot; or &quot;M&quot;</C>. En el modo de clave privada
            la ruta se ignora.
          </Item>
          <Item>
            <strong>Errores de clave privada.</strong> Un campo vacío da{" "}
            <C>La clave privada es obligatoria</C>, una longitud incorrecta da{" "}
            <C>Longitud de clave privada no válida (debe tener 64 caracteres hex)</C>, y los
            caracteres que no son hex dan el error de la librería,{" "}
            <C>invalid private key, expected hex or 32 bytes, got string</C>.
          </Item>
        </List>
      </Section>

      <Section title="Seguridad y privacidad">
        <P>
          La herramienta lo deriva todo en tu navegador con <C>mnemonicToAccount</C> y{" "}
          <C>privateKeyToAccount</C> de viem. No hace ninguna petición de red ni guarda nada. Un
          enlace <strong>Ver en el explorador</strong> abre el explorador en una pestaña nueva solo
          cuando haces clic en él, y le envía la dirección, nunca la frase ni la clave.
        </P>
        <P>
          Una frase semilla controla todas las direcciones de todas las rutas y de todas las
          cadenas. Nunca escribas una que tenga fondos reales en un sitio web que no hayas
          auditado, incluido este: las extensiones y el malware pueden leer la página. Usa aquí
          frases de prueba y deriva las direcciones reales en una hardware wallet o sin conexión
          con una librería. Una frase que se ha pegado en una página web debe considerarse
          expuesta.
        </P>
        <P>
          Herramientas relacionadas:{" "}
          <ToolLink id="private-key-to-address" locale="es">
            clave privada a dirección
          </ToolLink>{" "}
          para una sola clave, y el conversor de{" "}
          <ToolLink id="address-checksum" locale="es">
            checksum de dirección
          </ToolLink>{" "}
          para comprobar una dirección que hayas copiado.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Mi dirección es la misma en todas las cadenas EVM?",
      answer:
        "Sí. Ethereum, BSC, Polygon, Arbitrum, Optimism, Avalanche C-Chain y Base derivan la dirección a partir de la misma clave y de la misma manera, así que una clave o una frase da una única dirección en todas ellas. Aun así, los saldos, los nonces y el estado de los contratos son independientes en cada cadena.",
    },
    {
      question: "¿Qué ruta de derivación usa MetaMask?",
      answer:
        "MetaMask usa m/44'/60'/0'/0/i, donde i es 0 para la primera dirección, 1 para la segunda y así sucesivamente. También es la ruta por defecto de la herramienta. Ledger Live usa en cambio m/44'/60'/i'/0/0.",
    },
    {
      question: "¿Por qué mi frase semilla da una dirección distinta a la de mi wallet?",
      answer:
        "Normalmente porque la wallet usa otra ruta de derivación o tiene una passphrase BIP-39. La herramienta rechaza las palabras desconocidas y las frases que no superan el checksum BIP-39, pero una errata que casualmente supere el checksum deriva igualmente una wallet distinta y de aspecto válido. Las mayúsculas y los espacios no influyen.",
    },
    {
      question: "¿Puede esta herramienta derivar direcciones de Bitcoin o Solana?",
      answer:
        "No. Deriva una sola dirección EVM y la muestra para siete cadenas EVM. Cambiar el tipo de moneda en la ruta sigue produciendo una dirección de estilo Ethereum.",
    },
    {
      question: "¿Es seguro introducir aquí mi mnemónico?",
      answer:
        "La herramienta funciona en tu navegador y no hace ninguna petición de red, pero una frase que tenga fondos reales nunca debería escribirse en un sitio web. Usa aquí frases de prueba y deriva las direcciones reales en una hardware wallet o sin conexión.",
    },
  ],
};
