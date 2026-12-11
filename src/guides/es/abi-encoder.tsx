import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every encoding, decoded value and error message below is asserted in
// src/tools/__tests__/abi-encoder-guide.test.tsx, by running the inputs through the
// real AbiEncoderTool component.

export const guide: ToolGuide = {
  heading: "Codificador y decodificador ABI",
  features: [
    "Codifica valores a hex ABI, los mismos bytes que abi.encode de Solidity",
    "Decodifica hex ABI de vuelta a valores, mostrados como JSON",
    "Tipos estáticos y dinámicos: address, bool, intN, uintN, bytesN, bytes, string",
    "Arrays, arrays de tamaño fijo y tuplas, anidados en cualquier combinación",
    "Valores como un único array JSON, con enteros de cualquier tamaño leídos de forma exacta",
    "Nombres de parámetros opcionales en la lista de tipos",
    "La entrada a decodificar se recorta y se añade el prefijo 0x si falta",
    "Mensajes de error para direcciones no válidas, números fuera de rango y longitudes incorrectas",
  ],
  body: (
    <>
      <Section title="Codifica y decodifica parámetros ABI">
        <P>La página tiene dos paneles independientes:</P>
        <List>
          <Item>
            <strong>Codificar parámetros ABI</strong>: escribe los tipos de Solidity en{" "}
            <strong>Tipos (separados por comas)</strong> y los valores en{" "}
            <strong>Valores (formato de array JSON)</strong>, y pulsa <strong>Codificar</strong>. El
            resultado aparece en <strong>Datos codificados</strong> con un botón para copiar.
          </Item>
          <Item>
            <strong>Decodificar parámetros ABI</strong>: escribe los tipos y pega el hex en{" "}
            <strong>Datos codificados (hex)</strong>, y pulsa <strong>Decodificar</strong>. Los
            valores aparecen en <strong>Valores decodificados</strong> como JSON.
          </Item>
        </List>
        <P>
          Cada panel tiene su propio botón <strong>Restablecer</strong>. La codificación y la
          decodificación se ejecutan en tu navegador con{" "}
          <Ext href="https://viem.sh/docs/abi/encodeAbiParameters">encodeAbiParameters</Ext> y{" "}
          <Ext href="https://viem.sh/docs/abi/decodeAbiParameters">decodeAbiParameters</Ext> de
          viem; no se hace ninguna petición de red. La salida es la codificación estándar solo de
          los parámetros, lo que devuelve <C>abi.encode</C> de Solidity. No lleva delante ningún
          selector de función y no es la codificación empaquetada de <C>abi.encodePacked</C>.
        </P>
      </Section>

      <Section title="Cómo escribir tipos y valores">
        <P>
          Los tipos se escriben como en Solidity y se separan con comas. Se permiten espacios y
          nombres de parámetros (<C>address to, uint256 amount</C> se codifica igual que{" "}
          <C>address,uint256</C>). Las tuplas van entre paréntesis, como <C>(address,uint256)</C>,
          y los arrays usan corchetes: <C>uint256[]</C>, <C>bytes32[3]</C>,{" "}
          <C>(address,uint256)[]</C>.
        </P>
        <P>
          Los valores son un único array JSON con un elemento por tipo, en el mismo orden que los
          tipos:{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, 1000000000000000000]</C>{" "}
          para <C>address,uint256</C>. Sin los corchetes exteriores, la herramienta muestra{" "}
          <C>Los valores deben ser un array JSON con un elemento por tipo, por ejemplo [&quot;0x...&quot;, 1].</C>{" "}
          Las cadenas necesitan comillas dobles; las comillas simples no son JSON válido. Un valor
          de array o de tupla es a su vez un array JSON dentro del exterior, así que un único{" "}
          <C>uint256[]</C> se escribe <C>[[1, 2, 3]]</C>.
        </P>
        <Table
          caption="Cómo escribir cada valor"
          head={["Tipo", "Valor", "Notas"]}
          rows={[
            [<C key="t">address</C>, <C key="v">&quot;0xd8dA...6045&quot;</C>, "Con checksum o todo en minúsculas. Una dirección con mayúsculas y minúsculas mezcladas y un checksum incorrecto se rechaza."],
            [<C key="t">uint256, int256, uint8...</C>, <C key="v">42, 1e18, &quot;1000000000000000000&quot;, &quot;0x10&quot;</C>, "Un número JSON, exacto a cualquier tamaño, o una cadena decimal o hex 0x. Las fracciones como 1.5 se rechazan."],
            [<C key="t">bool</C>, <C key="v">true</C>, "true o false, sin comillas"],
            [<C key="t">string</C>, <C key="v">&quot;Hello&quot;</C>, "Se codifica como UTF-8"],
            [<C key="t">bytes</C>, <C key="v">&quot;0x1234&quot;</C>, "Cadena hex de cualquier longitud"],
            [<C key="t">bytes32 (bytesN)</C>, <C key="v">&quot;0x00...01&quot;</C>, "Cadena hex de exactamente N bytes"],
            [<C key="t">T[] and T[k]</C>, <C key="v">[1, 2, 3]</C>, "Un array JSON; los arrays de tamaño fijo necesitan exactamente k elementos"],
            [<C key="t">(T1,T2)</C>, <C key="v">[&quot;0x...&quot;, 5]</C>, "Un array JSON con los componentes, en orden"],
          ]}
        />
        <SubSection title="Los enteros grandes se leen de forma exacta">
          <P>
            Un <C>JSON.parse</C> normal convierte cada número en un double de JavaScript, que solo
            es exacto hasta 2^53, así que <C>123456789012345678901</C> se convertiría sin avisar
            en <C>123456789012345683968</C>. La herramienta lee los literales numéricos por su
            cuenta y conserva todos los dígitos: <C>[123456789012345678901]</C> para un{" "}
            <C>uint256</C> codifica exactamente ese valor, igual que el entrecomillado{" "}
            <C>[&quot;123456789012345678901&quot;]</C>. Los números enteros en forma exponencial
            también funcionan (<C>1e18</C> es 10^18). Un número con parte fraccionaria se rechaza
            en lugar de redondearse: <C>[1.5]</C> muestra{" "}
            <C>1.5 no es un número entero que quepa en un tipo entero de ABI.</C> Para cantidades
            en wei y de tokens, el{" "}
            <ToolLink id="eth-unit-converter" locale="es">conversor de unidades de ETH</ToolLink>{" "}
            te da el entero que debes pegar.
          </P>
        </SubSection>
      </Section>

      <Section title="Cómo se organiza la codificación">
        <P>
          La{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#formal-specification-of-the-encoding">
            especificación ABI de Solidity
          </Ext>{" "}
          codifica cada valor en palabras de 32 bytes. Los tipos estáticos (<C>address</C>,{" "}
          <C>uintN</C>, <C>bool</C>, <C>bytesN</C>, y las tuplas o arrays fijos formados por
          ellos) van en su sitio: los números y las direcciones rellenados por la izquierda, y{" "}
          <C>bytesN</C> por la derecha. Tipos <C>address,uint256</C> con valores{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, &quot;1000000000000000000&quot;]</C>:
        </P>
        <Pre label="Datos codificados, divididos en palabras">{`
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   address
0000000000000000000000000000000000000000000000000de0b6b3a7640000   uint256 10^18
`}</Pre>
        <P>
          Los tipos dinámicos (<C>string</C>, <C>bytes</C>, <C>T[]</C>) ponen en la cabecera un
          offset que apunta a la cola, donde se guardan la longitud y el contenido. Tipos{" "}
          <C>string,uint256</C> con valores <C>[&quot;Hello&quot;, 42]</C>:
        </P>
        <Pre label="Datos codificados, divididos en palabras">{`
0000000000000000000000000000000000000000000000000000000000000040   offset of the string: 64 bytes
000000000000000000000000000000000000000000000000000000000000002a   uint256 42
0000000000000000000000000000000000000000000000000000000000000005   string length: 5 bytes
48656c6c6f000000000000000000000000000000000000000000000000000000   "Hello", padded on the right
`}</Pre>
        <P>
          Los enteros con signo usan complemento a dos, así que <C>int256</C> <C>-1</C> son 32
          bytes de <C>ff</C>. Un valor negativo para un tipo <C>uint</C> es un error.
        </P>
      </Section>

      <Section title="Construye el calldata de una llamada a función">
        <P>
          El calldata es el selector de función de 4 bytes seguido de los argumentos codificados,
          que es lo que devuelven <C>abi.encodeWithSelector</C> y <C>abi.encodeWithSignature</C>.
          Obtén el selector con la{" "}
          <ToolLink id="function-selector" locale="es">calculadora de selectores de función</ToolLink>{" "}
          (<C>0xa9059cbb</C> para <C>transfer(address,uint256)</C>) y añade detrás los Datos
          codificados del ejemplo anterior sin su <C>0x</C>:
        </P>
        <Pre label="calldata de transfer">{`
0xa9059cbb000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa960450000000000000000000000000000000000000000000000000de0b6b3a7640000
`}</Pre>
      </Section>

      <Section title="Decodificación: qué pegar">
        <P>
          Los valores uint e int vuelven como cadenas decimales, las direcciones con su checksum
          EIP-55, y las tuplas y los arrays como arrays JSON anidados. Al decodificar el primer
          ejemplo se obtiene{" "}
          <C>[&quot;0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045&quot;, &quot;1000000000000000000&quot;]</C>.
        </P>
        <List>
          <Item>
            <strong>Quita el selector.</strong> Si pegas calldata con sus primeros 4 bytes, cada
            palabra se decodifica desplazada 4 bytes sin ningún error: la dirección de arriba
            vuelve como <C>0x00000000d8DA6bF26964af9D7eED9e03e53415d3</C>. Elimina antes los 8
            dígitos hex que siguen a <C>0x</C>. Lo mismo vale para los datos de revert: tras quitar{" "}
            <C>0x08c379a0</C>, el contenido de <C>Error(string)</C> se decodifica con el tipo{" "}
            <C>string</C> y da el mensaje.
          </Item>
          <Item>
            <strong>Pega el hex tal como lo tengas.</strong> Se eliminan los espacios y saltos de
            línea de alrededor y se añade el <C>0x</C> si falta, así que <C>000000...0000</C> se
            decodifica igual que <C>0x000000...0000</C>.
          </Item>
          <Item>
            <strong>Aporta datos suficientes.</strong> Si hay menos bytes de los que necesitan los
            tipos, falla con, para <C>uint256</C> y <C>0x1234</C>,{" "}
            <C>Data size of 2 bytes is too small for given parameters.</C>
          </Item>
          <Item>
            <strong>Decodificar no demuestra los tipos.</strong> Cualquier bloque de 64 bytes se
            decodifica como <C>address,uint256</C>. Comprueba que los valores tengan sentido o
            confirma la firma con el{" "}
            <ToolLink id="method-id-finder" locale="es">buscador de method ID</ToolLink>.
          </Item>
        </List>
      </Section>

      <Section title="Errores de codificación">
        <Table
          caption="Errores de codificación habituales y sus causas"
          head={["Tipos", "Valores", "Mensaje (primera línea)"]}
          rows={[
            [<C key="t">address,uint256</C>, <C key="v">[&quot;0xd8dA...6045&quot;]</C>, <C key="m">ABI encoding params/values length mismatch.</C>],
            [<C key="t">address,uint256</C>, <C key="v">[&quot;0x123&quot;, 1]</C>, <C key="m">Address &quot;0x123&quot; is invalid.</C>],
            [<C key="t">uint8</C>, <C key="v">[256]</C>, <C key="m">Number &quot;256&quot; is not in safe 8-bit unsigned integer range (0 to 255)</C>],
            [<C key="t">bytes32</C>, <C key="v">[&quot;0x1234&quot;]</C>, <C key="m">Size of bytes &quot;0x1234&quot; (bytes2) does not match expected size (bytes32).</C>],
          ]}
        />
        <P>
          La primera fila es un número de valores distinto del número de tipos, normalmente porque
          falta un valor. Un JSON no válido, como comillas simples o un <C>0x10</C> sin comillas,
          indica el carácter donde se detuvo el análisis: <C>[0x10]</C> da{" "}
          <C>Los valores no son JSON válido (problema en el carácter 3). Las cadenas y las
          direcciones necesitan comillas dobles.</C> Un error de checksum en una dirección de
          confianza suele significar que se volvió a teclear a mano; la{" "}
          <ToolLink id="address-checksum" locale="es">herramienta de checksum de direcciones</ToolLink>{" "}
          te da la forma correcta.
        </P>
      </Section>

      <Section title="Lo mismo en código">
        <Pre label="TypeScript (viem)">{`
import { decodeAbiParameters, encodeAbiParameters, parseAbiParameters } from "viem";

const params = parseAbiParameters("address to, uint256 amount");
const data = encodeAbiParameters(params, ["0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", 10n ** 18n]);
const [to, amount] = decodeAbiParameters(params, data); // amount is a bigint
`}</Pre>
        <P>
          En ethers v6, <C>AbiCoder.defaultAbiCoder().encode(types, values)</C> y{" "}
          <C>.decode(types, data)</C> hacen lo mismo con un array de cadenas de tipo. En Solidity,{" "}
          <C>abi.encode(to, amount)</C> y <C>abi.decode(data, (address, uint256))</C>. Para
          calcular el hash de los bytes codificados, como en <C>keccak256(abi.encode(...))</C>,
          pégalos en la <ToolLink id="keccak-hash" locale="es">herramienta Keccak-256</ToolLink> en
          modo Hex. Tienes más herramientas en las{" "}
          <PageLink href="/?category=web3" locale="es">herramientas para desarrolladores Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo introduzco los valores en el codificador ABI?",
      answer:
        "Escribe un único array JSON con un valor por tipo, en el orden de los tipos: para address,uint256 introduce [\"0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045\", 1000000000000000000]. Las cadenas y las direcciones necesitan comillas dobles, y los valores de arrays y tuplas son arrays JSON anidados. Los enteros pueden ir sin comillas a cualquier tamaño.",
    },
    {
      question: "¿Esto es abi.encode o abi.encodePacked?",
      answer:
        "abi.encode. Cada valor ocupa al menos una palabra de 32 bytes y los tipos dinámicos llevan offsets y longitudes. abi.encodePacked concatena los valores sin relleno y esta herramienta no lo admite.",
    },
    {
      question: "¿Por qué al decodificar calldata salen valores raros?",
      answer:
        "El calldata todavía empieza por el selector de función de 4 bytes. El decodificador lee entonces cada palabra desplazada 4 bytes, lo que da valores como una dirección con bytes cero al principio, sin informar de ningún error. Quita los primeros 8 dígitos hex que siguen a 0x y vuelve a decodificar.",
    },
    {
      question: "¿Los enteros grandes se codifican de forma exacta?",
      answer:
        "Sí. La herramienta lee los literales numéricos por su cuenta en lugar de usar JSON.parse, así que un 123456789012345678901 sin comillas se mantiene exacto en vez de convertirse en el double 123456789012345683968. Las cadenas decimales o hex 0x entre comillas también funcionan. Los números con parte fraccionaria se rechazan en lugar de redondearse.",
    },
    {
      question: "¿Cómo construyo el calldata de una llamada a un contrato?",
      answer:
        "Codifica aquí los argumentos y pon delante del hex codificado el selector de 4 bytes de la función. Para transfer(address,uint256) el selector es 0xa9059cbb, que puedes calcular con la calculadora de selectores de función.",
    },
  ],
};
