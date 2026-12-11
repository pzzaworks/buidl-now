import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every hash below is asserted in src/tools/__tests__/keccak-hash-guide.test.tsx by
// typing the input into the real KeccakHashTool component (and, for the storage
// slot example, the AbiEncoderTool). The SHA3-256 values come from Node's crypto.

export const guide: ToolGuide = {
  heading: "Calculadora de hash Keccak-256",
  features: [
    "Hash Keccak-256 como el que usan Ethereum y keccak256 de Solidity",
    "El modo Texto hashea los bytes UTF-8 de la entrada, aunque parezca hex",
    "El modo Hex hashea bytes en bruto, con o sin el prefijo 0x, y rechaza el hex no válido",
    "El hash se actualiza mientras escribes; cambiar de modo vuelve a hashear la misma entrada",
    "Copia el hash de 32 bytes con un clic",
  ],
  body: (
    <>
      <Section title="Hashea texto o hex con Keccak-256">
        <P>
          Elige <strong>Texto</strong> o <strong>Hex</strong> arriba y luego escribe o pega en el
          cuadro <strong>Entrada</strong>. El hash de 32 bytes aparece en el campo{" "}
          <strong>Hash Keccak-256</strong> mientras escribes, como una cadena hex con prefijo{" "}
          <C>0x</C> y un botón de copiar. <strong>Hash</strong> lo recalcula,{" "}
          <strong>Restablecer</strong> borra la entrada y la salida, y cambiar entre Texto y Hex
          vuelve a hashear lo que ya está en el cuadro con el nuevo modo.
        </P>
        <P>
          El hash se calcula en tu navegador con{" "}
          <Ext href="https://viem.sh/docs/utilities/keccak256">keccak256 de viem</Ext>, la misma
          función que usan las bibliotecas de Ethereum. No se envía nada por la red, así que es
          seguro hashear datos que no pegarías en un sitio web con backend.
        </P>
      </Section>

      <Section title="Modo Texto y modo Hex">
        <P>
          Un hash se calcula sobre bytes, así que el modo decide qué bytes representa tu entrada.
          El modo Texto usa la codificación UTF-8 de los caracteres; el modo Hex lee la entrada como
          dígitos hexadecimales, dos por byte. Los mismos ocho caracteres dan dos hashes distintos:
        </P>
        <Table
          caption="Entradas de ejemplo y su hash Keccak-256"
          head={["Modo", "Entrada", "Keccak-256"]}
          rows={[
            ["Texto", <C key="i">Hello, World!</C>, <C key="h">0xacaf3289d7b601cbd114fb36c4d29c85bbfd5e133f14cb355c3fd8d99367964f</C>],
            ["Texto", <C key="i">transfer(address,uint256)</C>, <C key="h">0xa9059cbb2ab09eb219583f4a59a5d0623ade346d962bcd4e46b11da047c9049b</C>],
            ["Texto", <C key="i">deadbeef</C>, <C key="h">0x9f24c52e0fcd1ac696d00405c3bd5adc558c48936919ac5ab3718fcb7d70f93f</C>],
            ["Hex", <C key="i">0xdeadbeef</C>, <C key="h">0xd4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1</C>],
          ]}
        />
        <P>
          De la segunda fila salen los selectores de función: los primeros 4 bytes,{" "}
          <C>0xa9059cbb</C>, son el selector de <C>transfer(address,uint256)</C>.
        </P>
        <SubSection title="Detalles del parser de hex">
          <List>
            <Item>
              El prefijo <C>0x</C> es opcional: <C>deadbeef</C> y <C>0xdeadbeef</C> dan el mismo
              hash, y se aceptan dígitos en mayúsculas.
            </Item>
            <Item>
              Los espacios y saltos de línea antes y después del hex se ignoran, pero no los que
              hay dentro.
            </Item>
            <Item>
              El hex no válido se rechaza con un error y sin hash. Algo como <C>zz</C> o{" "}
              <C>0xde ad</C> (con un espacio) muestra{" "}
              <em>
                Hex no válido. Usa solo los dígitos 0-9 y a-f, con el prefijo 0x opcional y sin
                espacios. Para hashearlo como cadena, cambia a Texto.
              </em>
            </Item>
            <Item>
              Un número impar de dígitos también se rechaza, porque no es un número entero de
              bytes: <C>0xabc</C> muestra{" "}
              <em>
                Hex no válido: la entrada tiene un número impar de dígitos, así que no forma bytes
                completos. Añade un 0 inicial si era lo que querías.
              </em>{" "}
              Introduce <C>0x0abc</C> para hashear los bytes <C>0a bc</C>.
            </Item>
          </List>
        </SubSection>
        <SubSection title="Texto que parece hex">
          <P>
            El modo Texto siempre hashea los caracteres que escribiste. El texto <C>0xdeadbeef</C>{" "}
            tiene 10 caracteres, así que da{" "}
            <C>0x4f440a001006a49f24a7de53c04eca3f79aef851ac58e460c9630d044277c8b0</C>, no el hash
            de los 4 bytes <C>0xd4fd4e18...</C> que da el modo Hex. Ojo con esto en el código:{" "}
            <C>toBytes</C> de viem lee como hex una cadena que empieza por <C>0x</C>, así que usa{" "}
            <C>stringToBytes</C> para texto.
          </P>
        </SubSection>
        <SubSection title="Hashear una entrada vacía">
          <P>
            Un cuadro vacío no muestra ningún hash. Para obtener el hash de cero bytes, introduce{" "}
            <C>0x</C>, que se interpreta como datos vacíos:
          </P>
          <Pre label="keccak256 de una entrada vacía">{`
0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470
`}</Pre>
          <P>
            Te encontrarás este valor on-chain: es el code hash de una cuenta que existe pero no
            tiene código, tal como lo devuelve <C>EXTCODEHASH</C>.
          </P>
        </SubSection>
      </Section>

      <Section title="Keccak-256 no es SHA3-256">
        <P>
          Ethereum adoptó Keccak antes de que el NIST terminara el estándar SHA-3.{" "}
          <Ext href="https://csrc.nist.gov/pubs/fips/202/final">FIPS 202</Ext>, el SHA-3 final,
          mantuvo la{" "}
          <Ext href="https://keccak.team/keccak.html">permutación Keccak</Ext> pero cambió el
          relleno, así que SHA3-256 y Keccak-256 devuelven hashes distintos para la misma entrada.
          Los dos tienen 256 bits, lo que hace que la confusión sea fácil de pasar por alto:
        </P>
        <Table
          caption="Keccak-256 y SHA3-256 comparados"
          head={["Entrada", "Keccak-256 (Ethereum)", "SHA3-256 (FIPS 202)"]}
          rows={[
            [<C key="i">abc</C>, <C key="k">0x4e03657aea45a94fc7d47ba826c8d667c0d1e6e33a64a036ec44f58fa12d6c45</C>, <C key="s">3a985da74fe225b2045c172d6bd390bd855f086e3e9d525b46bfe24511431532</C>],
            ["vacía", <C key="k">0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470</C>, <C key="s">a7ffc6f8bf1ed76651c14756a061d662f580ff4de43b49fa82d80a4b80f8434a</C>],
          ]}
        />
        <P>
          <Ext href="https://docs.soliditylang.org/en/latest/units-and-global-variables.html#mathematical-and-cryptographic-functions">
            keccak256
          </Ext>{" "}
          de Solidity y el opcode <C>KECCAK256</C> de la EVM (antes llamado <C>SHA3</C>) son
          Keccak-256. Una función de biblioteca llamada <C>sha3_256</C>, o{" "}
          <C>crypto.createHash(&quot;sha3-256&quot;)</C> de Node, es la versión FIPS y no
          coincidirá con Ethereum.
        </P>
      </Section>

      <Section title="Dónde usa Ethereum Keccak-256">
        <List>
          <Item>
            <strong>Selectores de funciones y errores</strong>: los primeros 4 bytes del hash de la
            firma. La{" "}
            <ToolLink id="function-selector" locale="es">
              calculadora de selectores de función
            </ToolLink>{" "}
            hace el recorte por ti.
          </Item>
          <Item>
            <strong>Topics de eventos</strong>: el topic0 de un log es el hash completo de la firma
            del evento; consulta la{" "}
            <ToolLink id="event-topic" locale="es">
              calculadora de topics de eventos
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Direcciones</strong>: la dirección de una cuenta son los últimos 20 bytes del
            hash de su clave pública (
            <ToolLink id="private-key-to-address" locale="es">
              clave privada a dirección
            </ToolLink>
            ), y el checksum EIP-55 pone en mayúsculas letras según el hash de la dirección en
            minúsculas (
            <ToolLink id="address-checksum" locale="es">
              checksum de direcciones
            </ToolLink>
            ).
          </Item>
          <Item>
            <strong>Slots de almacenamiento</strong>: el valor de un mapping vive en el hash de la
            clave y el slot del mapping (
            <ToolLink id="contract-storage-slot" locale="es">
              calculadora de slots de almacenamiento
            </ToolLink>
            ).
          </Item>
          <Item>
            <strong>Firmas y despliegues</strong>: los datos tipados EIP-712 (
            <ToolLink id="eip712-hasher" locale="es">
              hasher EIP-712
            </ToolLink>
            ) y las direcciones CREATE2 (
            <ToolLink id="create2-address-predictor" locale="es">
              predictor CREATE2
            </ToolLink>
            ) se construyen a partir de hashes Keccak-256 anidados.
          </Item>
        </List>
      </Section>

      <Section title="Reproduce keccak256(abi.encode(...))">
        <P>
          Solidity hashea bytes, así que para coincidir con <C>keccak256(abi.encode(a, b))</C>{" "}
          tienes que hashear los mismos bytes que el contrato. Codifica primero los valores y luego
          hashea el resultado en modo Hex. Por ejemplo, el slot de almacenamiento de{" "}
          <C>balances[0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045]</C> para un{" "}
          <C>mapping(address =&gt; uint256)</C> en el slot 0:
        </P>
        <List ordered>
          <Item>
            En el{" "}
            <ToolLink id="abi-encoder" locale="es">
              codificador ABI
            </ToolLink>
            , codifica los tipos <C>address,uint256</C> con los valores{" "}
            <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, 0]</C>.
          </Item>
          <Item>Pega aquí los datos codificados en modo Hex.</Item>
        </List>
        <Pre label="Clave y slot codificados, y después el hash">{`
0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045
  0000000000000000000000000000000000000000000000000000000000000000

keccak256 = 0xfca351f4d96129454cfc8ef7930b638ac71fea35eb69ee3b8d959496beb04a33
`}</Pre>
        <P>
          <C>abi.encodePacked</C> concatena los valores sin relleno, así que sus bytes y su hash
          difieren de los de <C>abi.encode</C>. Construye los bytes empaquetados a mano (para un{" "}
          <C>string</C>, el modo Texto da los mismos bytes) y vigila las colisiones:{" "}
          <C>abi.encodePacked(&quot;ab&quot;, &quot;c&quot;)</C> y{" "}
          <C>abi.encodePacked(&quot;a&quot;, &quot;bc&quot;)</C> son los mismos bytes y el mismo
          hash.
        </P>
      </Section>

      <Section title="Errores comunes">
        <List>
          <Item>
            <strong>Hashear hex como texto.</strong> <C>deadbeef</C> y <C>0xdeadbeef</C> en modo
            Texto son 8 y 10 caracteres, no 4 bytes. Usa el modo Hex para datos que ya son bytes.
          </Item>
          <Item>
            <strong>Caracteres invisibles.</strong> Las mayúsculas, los espacios y un salto de línea
            final cambian el hash: <C>hello</C> da <C>0x1c8aff95...</C>, <C>Hello</C> da{" "}
            <C>0x06b3dfae...</C>.
          </Item>
        </List>
      </Section>

      <Section title="Calcúlalo en código">
        <Pre label="TypeScript (viem)">{`
import { keccak256, stringToBytes, hexToBytes } from "viem";

keccak256(stringToBytes("Hello, World!")); // 0xacaf3289...7964f, always UTF-8
keccak256(hexToBytes("0xdeadbeef"));       // 0xd4fd4e18...006f1, raw bytes
`}</Pre>
        <P>
          En ethers v6, <C>id(text)</C> es <C>keccak256(toUtf8Bytes(text))</C>, y{" "}
          <C>keccak256(bytesLike)</C> hashea bytes. En Solidity:
        </P>
        <Pre label="Solidity">{`
bytes32 h1 = keccak256(bytes("Hello, World!"));
bytes32 h2 = keccak256(abi.encode(account, uint256(0)));
`}</Pre>
        <P>
          Para checksums MD5, SHA-1 y SHA-256, usa el{" "}
          <ToolLink id="hash-generator" locale="es">
            generador de hashes
          </ToolLink>
          . Tienes más herramientas para trabajar con contratos en las{" "}
          <PageLink href="/?category=web3" locale="es">
            herramientas para desarrolladores Web3
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Keccak-256 es lo mismo que SHA-3?",
      answer:
        "No. Ethereum usa el Keccak-256 original, mientras que SHA3-256 de FIPS 202 usa un relleno distinto, así que los dos dan hashes diferentes para la misma entrada. Por ejemplo, el hash de una entrada vacía es 0xc5d24601...5d85a470 con Keccak-256 y a7ffc6f8...80f8434a con SHA3-256.",
    },
    {
      question: "¿Debo hashear mi entrada como texto o como hex?",
      answer:
        "Usa Texto para cadenas como firmas de funciones o mensajes, que se hashean como UTF-8. Usa Hex para datos que ya son bytes, como valores codificados con ABI o una dirección, porque entonces los dígitos hex representan bytes y no caracteres.",
    },
    {
      question: "¿Cuál es el hash Keccak-256 de una cadena vacía?",
      answer:
        "0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470. En esta herramienta, un cuadro vacío no muestra nada, así que introduce 0x para hashear cero bytes. Ese mismo valor es el code hash de una cuenta existente sin código.",
    },
    {
      question: "¿Cómo reproduzco aquí keccak256(abi.encode(...)) de Solidity?",
      answer:
        "Codifica los valores con el codificador ABI usando los mismos tipos que el contrato y luego pega el hex codificado en esta herramienta en modo Hex. Para abi.encodePacked, construye en su lugar los bytes sin relleno, porque la codificación empaquetada y la estándar dan hashes distintos.",
    },
  ],
};
