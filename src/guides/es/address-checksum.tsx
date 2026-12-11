import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every address, hash and message below is asserted in
// src/tools/__tests__/address-checksum-guide.test.tsx against the tool itself and
// viem. The test vectors come from EIP-55, https://eips.ethereum.org/EIPS/eip-55
const vectors = [
  ["Todo mayúsculas", "0x52908400098527886E0F7030069857D2E4169EE7"],
  ["Todo mayúsculas", "0x8617E340B3D01FA5F11F306F4090FD50E238070D"],
  ["Todo minúsculas", "0xde709f2102306220921060314715629080e2fb77"],
  ["Todo minúsculas", "0x27b1fdb04752bbc536007a920d24acb045561c26"],
  ["Mixta", "0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed"],
  ["Mixta", "0xfB6916095ca1df60bB79Ce92cE3Ea74c37c5d359"],
  ["Mixta", "0xdbF03B407c01E7cD3CBea99509d93f8DDDC8C6FB"],
  ["Mixta", "0xD1220A0cf47c7B9Be7A2E6BA89F429762e7b9aDb"],
].map(([kind, address]) => [kind, <C key="a">{address}</C>]);

export const guide: ToolGuide = {
  heading: "Conversor de checksum de direcciones EIP-55",
  features: [
    "Convierte cualquier dirección Ethereum válida a su forma con checksum EIP-55 en mayúsculas y minúsculas",
    "Te dice si la dirección que pegaste ya tenía el checksum correcto",
    "Marca una dirección con mayúsculas y minúsculas mezcladas cuyo checksum es incorrecto, señal de una errata",
    "Acepta entradas en minúsculas, mayúsculas o mixtas, y recorta los espacios de alrededor",
    "Rechaza las entradas que no son 0x seguido de 40 caracteres hex",
    "Botón para copiar el resultado con checksum",
    "Se ejecuta en el navegador con getAddress de viem, sin peticiones de red",
  ],
  body: (
    <>
      <Section title="Aplica el checksum a una dirección Ethereum">
        <P>
          Pega una dirección en <strong>Dirección Ethereum</strong> y pulsa{" "}
          <strong>Convertir a checksum</strong>. La herramienta responde con uno de estos cuatro
          mensajes:
        </P>
        <List>
          <Item>
            <strong>Ya está en el formato de checksum correcto (EIP-55)</strong>: lo que pegaste
            es exactamente la forma con checksum, carácter por carácter.
          </Item>
          <Item>
            <strong>Convertida al formato de checksum (EIP-55)</strong>: pegaste una dirección
            toda en minúsculas o toda en mayúsculas, que no lleva checksum. La forma con checksum
            aparece en <strong>Dirección con checksum (EIP-55)</strong> con un botón para copiar.
          </Item>
          <Item>
            <strong>Checksum no válido: las mayúsculas y minúsculas no coinciden con EIP-55</strong>:
            pegaste una dirección con mayúsculas y minúsculas mezcladas, pero su combinación no
            es la forma EIP-55. La herramienta muestra igualmente la forma EIP-55 de los
            caracteres que introdujiste, con una advertencia para que confirmes la dirección
            antes de usarla.
          </Item>
          <Item>
            <strong>Dirección Ethereum no válida</strong>: la entrada no es <C>0x</C> seguido de
            exactamente 40 caracteres hex.
          </Item>
        </List>
        <P>
          Los espacios y saltos de línea alrededor de la dirección se recortan. Aparte de eso, la
          entrada debe ser un <C>0x</C> en minúscula seguido de los 40 caracteres hex: si falta
          el prefijo, si es un <C>0X</C> en mayúscula, si la dirección está truncada o si es un
          nombre ENS como <C>vitalik.eth</C>, el resultado es{" "}
          <strong>Dirección Ethereum no válida</strong>. Al editar el campo se borra el
          resultado anterior, y <strong>Restablecer</strong> lo vacía todo.
        </P>
      </Section>

      <Section title="Cómo leer el resultado: sin checksum frente a checksum incorrecto">
        <P>
          Las tres entradas siguientes son los mismos 20 bytes, y todas muestran{" "}
          <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C> como forma EIP-55. Lo que las
          distingue es el mensaje:
        </P>
        <Table
          head={["Entrada", "Mensaje"]}
          rows={[
            [<C key="i">0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed</C>, "Convertida al formato de checksum (EIP-55)"],
            [<C key="i">0x5AAEB6053F3E94C9B9A09F33669435E7EF1BEAED</C>, "Convertida al formato de checksum (EIP-55)"],
            [<C key="i">0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAeD</C>, "Checksum no válido: las mayúsculas y minúsculas no coinciden con EIP-55"],
          ]}
        />
        <P>
          Las dos primeras no llevan ningún checksum, así que convertirlas es el caso normal.
          Según EIP-55 son válidas, solo que no están protegidas. La tercera tiene mayúsculas y
          minúsculas mezcladas con la última letra cambiada, que es justo lo que un checksum debe
          detectar: puede que la dirección tenga una errata o que se haya editado a mano. No
          envíes fondos a ella hasta confirmarla en la fuente original, y no copies como
          corrección la forma EIP-55 que aparece bajo la advertencia, porque solo vuelve a poner
          en mayúsculas o minúsculas los caracteres que introdujiste.
        </P>
      </Section>

      <Section title="Cómo funciona EIP-55">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-55">EIP-55</Ext> esconde un checksum en
          las mayúsculas y minúsculas de la dirección hex, de modo que la dirección mantiene la
          misma longitud y sigue siendo compatible con el software que ignora las mayúsculas:
        </P>
        <List ordered>
          <Item>Escribe los 40 caracteres hex en minúsculas, sin el <C>0x</C>.</Item>
          <Item>Calcula el hash Keccak-256 de ese texto (los caracteres ASCII, no los 20 bytes).</Item>
          <Item>
            En cada posición, si el carácter de la dirección es una letra de la <C>a</C> a la{" "}
            <C>f</C> y el nibble del hash en la misma posición es 8 o mayor, escribe la letra en
            mayúscula. Los dígitos nunca cambian.
          </Item>
        </List>
        <P>Para el vector de prueba de la EIP <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C>:</P>
        <Pre label="Primeros 10 caracteres">{`
lowercase   5 a a e b 6 0 5 3 f ...
hash nibble d 3 8 5 6 5 0 c e 8 ...   keccak256 = 0xd385650ce8fd...
result      5 a A e b 6 0 5 3 F ...
`}</Pre>
        <P>
          De media, una dirección tiene 15 letras, así que 15 bits de comprobación. La EIP cifra
          en un 0,0247 % la probabilidad de que una dirección mal escrita pase igualmente la
          comprobación. Como solo las letras llevan la comprobación, una dirección cuyo hash da
          por casualidad todas las letras en minúsculas o todas en mayúsculas sigue teniendo el
          checksum correcto; los propios vectores de la EIP incluyen casos así, y la herramienta
          los marca todos como que ya tienen checksum:
        </P>
        <Table head={["Tipo", "Vector de prueba EIP-55"]} rows={vectors} />
      </Section>

      <Section title="Errores habituales">
        <List>
          <Item>
            <strong>Dar por mala una dirección en minúsculas.</strong> Una dirección toda en
            minúsculas es válida; simplemente no tiene checksum que la proteja. Convertirla añade
            esa protección para quien la copie después.
          </Item>
          <Item>
            <strong>Creer que las mayúsculas forman parte de la dirección.</strong> El checksum no
            cambia nada on-chain. <C>0x5aaeb6...</C> y <C>0x5aAeb6...</C> son la misma cuenta.
          </Item>
          <Item>
            <strong>Pegar una dirección fija en Solidity.</strong> El compilador rechaza un
            literal de dirección que no está en forma de checksum, así que conviértela aquí
            primero.
          </Item>
          <Item>
            <strong>Usar la llamada equivocada de la librería para validar.</strong> En viem,{" "}
            <C>isAddress</C> es estricta por defecto y devuelve false con un checksum mixto roto,
            mientras que <C>getAddress</C> devuelve sin avisar la forma corregida. Esta
            herramienta compara tu entrada con <C>getAddress</C> y, en cambio, marca la
            diferencia. En ethers v6, <C>getAddress</C> lanza un error con una entrada mixta de
            checksum incorrecto.
          </Item>
          <Item>
            <strong>Checksums específicos de cada cadena.</strong> Algunas redes usan{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1191">EIP-1191</Ext>, que mezcla el
            chain id en el hash. Esta herramienta calcula solo EIP-55 estándar.
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { getAddress, isAddress } from "viem";

isAddress("0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAeD"); // false: bad checksum
getAddress("0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed");
// "0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed"
`}</Pre>
      </Section>

      <Section title="Privacidad y herramientas relacionadas">
        <P>
          La conversión se ejecuta en tu navegador con <C>getAddress</C> de viem. La herramienta
          no hace ninguna petición de red ni guarda lo que pegas, así que nunca comprueba si una
          dirección existe o tiene fondos.
        </P>
        <P>
          Para calcular tú mismo el hash Keccak-256, usa la herramienta{" "}
          <ToolLink id="keccak-hash" locale="es">hash Keccak-256</ToolLink>. Para obtener la
          dirección que corresponde a una clave, usa{" "}
          <ToolLink id="private-key-to-address" locale="es">clave privada a dirección</ToolLink>
          ; para convertir un nombre ENS en una dirección, usa el{" "}
          <ToolLink id="ens-resolver" locale="es">resolvedor ENS</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Qué es una dirección con checksum EIP-55?",
      answer:
        "Es una dirección Ethereum escrita con mayúsculas y minúsculas mezcladas, en la que el uso de mayúscula o minúscula en cada letra codifica un checksum. Una letra va en mayúscula cuando el nibble correspondiente del hash Keccak-256 de la dirección en minúsculas es 8 o mayor. Las wallets lo usan para detectar erratas antes de una transferencia.",
    },
    {
      question: "¿Cómo compruebo si una dirección Ethereum tiene un checksum válido?",
      answer:
        "Pégala en la herramienta y pulsa Convertir a checksum. «Ya está en el formato de checksum correcto» significa que las mayúsculas y minúsculas son las correctas. «Checksum no válido» significa que una dirección con mayúsculas y minúsculas mezcladas tiene la combinación equivocada, así que confírmala en su fuente. «Convertida al formato de checksum» significa que la entrada estaba toda en minúsculas o toda en mayúsculas y no tenía checksum que comprobar.",
    },
    {
      question: "¿Es válida una dirección Ethereum en minúsculas?",
      answer:
        "Sí. La forma en minúsculas y la forma con checksum apuntan a la misma cuenta. La de minúsculas simplemente no lleva checksum, así que una errata en ella no se puede detectar. La herramienta la convierte a la forma con checksum.",
    },
    {
      question: "¿Por qué mi dirección aparece como no válida?",
      answer:
        "La herramienta necesita un prefijo 0x en minúscula seguido de exactamente 40 caracteres hex. Los espacios alrededor de la dirección se recortan, pero se rechaza que falte el prefijo, que sea 0X en mayúscula, una dirección acortada o un nombre ENS.",
    },
  ],
};
