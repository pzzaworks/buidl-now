import type { ToolGuide } from "@/guides/types";
import {
  C,
  Ext,
  Item,
  List,
  P,
  PageLink,
  Pre,
  Section,
  SubSection,
  Table,
  ToolLink,
} from "@/guides/blocks";

// Every slot below is asserted in src/lib/__tests__/storage-slot-guide.test.ts, with
// the formulas of https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html.
// The WETH9 values were also checked against mainnet storage.

export const guide: ToolGuide = {
  heading: "Calculadora de slots de almacenamiento de Solidity",
  features: [
    "Slot de almacenamiento del valor de un mapping: keccak256(h(k) . p)",
    "Claves de mapping: address, uintN, intN, bytes1 a bytes32, bool, string y bytes",
    "Mappings anidados con cualquier número de claves, mostrando el slot tras cada clave",
    "Elementos de arrays dinámicos, con empaquetado para elementos de 32 bytes o menos",
    "Elementos de array de varios slots (64 o 96 bytes)",
    "Slot base como número decimal o como un resultado 0x anterior",
  ],
  body: (
    <>
      <Section title="Calcula el slot de almacenamiento de un mapping">
        <P>
          En el modo <strong>Mapping</strong>, introduce el número de slot del propio mapping,
          elige el tipo de clave e introduce la clave, y pulsa <strong>Calcular</strong>. El
          resultado es el slot de 32 bytes que guarda el valor. Para mappings anidados, pulsa{" "}
          <strong>Añadir clave anidada</strong> una vez por cada nivel extra; la herramienta
          muestra el slot tras cada clave y el slot final al final. En el modo{" "}
          <strong>Array dinámico</strong>, introduce el slot del array, el índice del elemento y
          el tamaño del elemento en bytes para obtener el slot del elemento y su offset en bytes
          dentro de ese slot.
        </P>
        <P>
          El cálculo se ejecuta en tu navegador sin ninguna llamada de red, y la herramienta no
          envía ni guarda tu entrada. Tampoco lee la cadena: para ver el valor del slot, usa{" "}
          <C>eth_getStorageAt</C> como se muestra más abajo.
        </P>
      </Section>

      <Section title="Cómo organiza Solidity el almacenamiento">
        <P>
          El almacenamiento de un contrato es un mapa de números de slot de 32 bytes a palabras de
          32 bytes. Las variables de estado reciben slots en el orden en que se declaran,
          empezando en 0 (primero los contratos heredados). Las reglas de la{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            documentación del layout de almacenamiento de Solidity
          </Ext>
          :
        </P>
        <List>
          <Item>El primer elemento de un slot se guarda alineado a los bits bajos (en el extremo derecho).</Item>
          <Item>Los tipos de valor usan solo los bytes que necesitan.</Item>
          <Item>Si un valor no cabe en lo que queda de un slot, pasa al slot siguiente.</Item>
          <Item>Los structs y los datos de arrays siempre empiezan un slot nuevo, y también el elemento que va detrás de ellos.</Item>
          <Item>
            Los mappings y los arrays dinámicos ocupan un slot en su posición, pero su contenido
            vive en slots hasheados que se calculan a partir de él.
          </Item>
        </List>
        <SubSection title="Cómo encontrar el slot base de una variable">
          <P>
            No cuentes a mano si puedes evitarlo. Con Foundry,{" "}
            <C>forge inspect MyContract storageLayout</C> imprime cada variable con su slot, su
            offset en bytes y su tipo. Con solc, pide <C>storageLayout</C> en el{" "}
            <C>outputSelection</C> del JSON estándar. Los dos leen la misma salida del compilador,
            que también incluye las variables heredadas.
          </P>
        </SubSection>
        <SubSection title="Empaquetado de valores pequeños">
          <P>
            WETH9 declara <C>string name</C>, <C>string symbol</C>, <C>uint8 decimals</C> y luego{" "}
            <C>mapping balanceOf</C> y <C>mapping allowance</C>. Cada string ocupa un slot
            completo, así que <C>decimals</C> está solo en el slot 2 (la palabra termina en{" "}
            <C>0x12</C>, que es 18), y <C>balanceOf</C> es el slot 3. Dos variables{" "}
            <C>uint128</C> declaradas una junto a la otra compartirían un slot, la primera en los
            16 bytes bajos.
          </P>
        </SubSection>
      </Section>

      <Section title="Fórmula del slot de un mapping">
        <P>
          Para un mapping en el slot <C>p</C>, la documentación sitúa el valor de la clave{" "}
          <C>k</C> en:
        </P>
        <Pre label="Documentación de Solidity">{`keccak256(h(k) . p)`}</Pre>
        <P>
          Aquí <C>.</C> es la concatenación y <C>p</C> se escribe como 32 bytes. Para los tipos de
          valor, <C>h</C> rellena la clave hasta 32 bytes tal como se guarda en memoria: las
          direcciones y los enteros sin signo rellenados con ceros por la izquierda, los enteros
          negativos con extensión de signo, <C>bytesN</C> rellenado por la derecha y <C>bool</C>{" "}
          como 0 o 1. En Solidity eso es <C>keccak256(abi.encode(key, slot))</C>. No uses{" "}
          <C>abi.encodePacked</C> para claves de tipo valor: no rellena, así que calcula el hash
          de otros bytes.
        </P>
        <SubSection title="Claves address y uint">
          <P>
            Para <C>mapping(address =&gt; uint256) balances</C> en el slot 0 y la clave{" "}
            <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>, el slot es{" "}
            <C>0xfca351f4d96129454cfc8ef7930b638ac71fea35eb69ee3b8d959496beb04a33</C>. La misma
            clave en el <C>balanceOf</C> de WETH9 (slot 3) está en{" "}
            <C>0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca</C>. Una clave{" "}
            <C>uint</C> se puede escribir en decimal o en hex; <C>0x01</C> y <C>1</C> dan el mismo
            slot.
          </P>
        </SubSection>
        <SubSection title="Claves string y bytes (sin relleno)">
          <P>
            Para las claves <C>string</C> y <C>bytes</C>, <C>h(k)</C> son los datos en bruto sin
            relleno ni longitud, así que la entrada del hash son los bytes de la clave seguidos del
            slot de 32 bytes. Para <C>mapping(string =&gt; uint256)</C> en el slot 1, la clave{" "}
            <C>alice</C> está en{" "}
            <C>0x1281c7c53ff683b605f21e9cb43dbe317bea1fc3ff47f34d3ab5cfdc47c2424f</C>. Elige el
            tipo de clave <C>string</C> y escribe el texto tal cual; elige <C>bytes</C> para datos
            hex 0x.
          </P>
        </SubSection>
      </Section>

      <Section title="Mappings anidados">
        <P>
          Un mapping anidado aplica la fórmula una vez por clave, empezando por la más externa: el
          slot obtenido para la primera clave pasa a ser <C>p</C> para la segunda. El ejemplo de
          la documentación declara <C>uint x</C> en el slot 0 y{" "}
          <C>mapping(uint =&gt; mapping(uint =&gt; S)) data</C> en el slot 1, donde{" "}
          <C>struct S {"{ uint16 a; uint16 b; uint256 c; }"}</C>. Pon el slot a 1, la primera
          clave a <C>uint</C> 4, añade una clave anidada <C>uint</C> 9, y la herramienta muestra:
        </P>
        <Table
          head={["Paso", "Slot"]}
          rows={[
            [<>Tras la clave 1: <C>keccak256(4 . 1)</C></>, <C key="s">0xedc95719e9a3b28dd8e80877cb5880a9be7de1a13fc8b05e7999683b6b567643</C>],
            [<>Tras la clave 2: <C>data[4][9]</C></>, <C key="s">0x27a93c3e7d03e75f149a36691115f591e714097122c43aa51fa243e8f7faf082</C>],
            [<><C>data[4][9].c</C> (+1)</>, <C key="s">0x27a93c3e7d03e75f149a36691115f591e714097122c43aa51fa243e8f7faf083</C>],
          ]}
        />
        <P>
          La herramienta devuelve el primer slot del struct. A partir de ahí, los miembros del
          struct siguen las reglas de empaquetado: <C>a</C> y <C>b</C> comparten el primer slot,
          así que <C>c</C> está un slot más adelante. Suma tú el offset de slot del miembro. Un{" "}
          <C>mapping(address =&gt; mapping(address =&gt; uint256)) allowance</C> funciona igual
          con dos claves address: primero el owner y luego el spender.
        </P>
      </Section>

      <Section title="Arrays dinámicos, bytes y strings">
        <P>
          Un array dinámico en el slot <C>p</C> guarda su longitud en <C>p</C>. Sus datos empiezan
          en <C>keccak256(p)</C> y se organizan como un array estático: un elemento detrás de
          otro, compartiendo slots cuando los elementos ocupan 16 bytes o menos. Para{" "}
          <C>uint256[]</C> en el slot 2, los datos empiezan en{" "}
          <C>0x405787fa12a823e0f2b7631cc41b3ba8828b3321ca811111fa75cd3aa3bb5ace</C> y el elemento
          5 está en <C>...5ad3</C> (inicio + 5).
        </P>
        <Table
          head={["Tamaño del elemento", "Por slot", "Ejemplo: índice 40 en un array en el slot 2"]}
          rows={[
            ["32 bytes (uint256, bytes32)", "1", "inicio + 40, offset 0"],
            ["20 bytes (address)", "1", "inicio + 40, offset 0"],
            ["16 bytes (uint128)", "2", "inicio + 20, offset 0"],
            ["1 byte (uint8, bool)", "32", "inicio + 1, offset 8"],
            ["64 bytes (struct de 2 slots)", "1 elemento cada 2 slots", "inicio + 80, offset 0"],
          ]}
        />
        <P>
          El offset se cuenta en bytes desde el extremo derecho (de orden bajo) del slot, así que
          un <C>uint8</C> en el offset 8 es el noveno byte por la derecha. Elige el tamaño del
          elemento en la herramienta; para structs, usa 64 o 96 en los structs que llenan dos o
          tres slots completos.
        </P>
        <P>
          Las variables de estado <C>bytes</C> y <C>string</C> se explican aquí, pero la
          herramienta no las calcula. Hasta 31 bytes, los datos están alineados a la izquierda en
          el propio slot de la variable y el byte más bajo guarda <C>length * 2</C>. El slot 0 de
          WETH9 contiene{" "}
          <C>0x577261707065642045746865720000000000000000000000000000000000001a</C>: el texto{" "}
          <C>Wrapped Ether</C> y <C>0x1a</C> (13 * 2). A partir de 32 bytes, el slot guarda{" "}
          <C>length * 2 + 1</C> y los datos empiezan en <C>keccak256(p)</C>, así que el bit más
          bajo distingue los cortos de los largos.
        </P>
      </Section>

      <Section title="Lee el valor con eth_getStorageAt">
        <P>
          Una vez que tienes el slot, cualquier nodo devuelve la palabra de 32 bytes en bruto. Con
          viem (el fragmento que genera la herramienta):
        </P>
        <Pre label="TypeScript (viem)">{`
const value = await client.getStorageAt({
  address: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2", // WETH9
  slot: "0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca",
});
`}</Pre>
        <Pre label="JSON-RPC">{`
{"jsonrpc": "2.0", "id": 1, "method": "eth_getStorageAt",
 "params": ["0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2",
            "0x3a988d762a24303c37d08f1543db6143453b579691d5c20fed39629ff1334cca",
            "latest"]}
`}</Pre>
        <P>
          Foundry tiene los mismos pasos en la línea de comandos: <C>cast index</C> calcula el
          slot de un mapping y <C>cast storage</C> lo lee. En los tests,{" "}
          <C>vm.store(target, slot, value)</C> escribe un slot directamente, por ejemplo para dar
          a una cuenta un saldo de tokens; puedes{" "}
          <ToolLink id="foundry-cheatcode-generator" locale="es">generar cheatcodes vm.store</ToolLink>.
        </P>
        <Pre label="Shell (Foundry)">{`
cast index address 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045 3
cast storage 0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2 <slot> --rpc-url <url>
`}</Pre>
        <P>
          Para comprobar a mano un paso del hash, usa la herramienta{" "}
          <ToolLink id="keccak-hash" locale="es">hash Keccak-256</ToolLink> con los bytes de la
          clave seguidos del slot de 32 bytes.
        </P>
      </Section>

      <Section title="Contratos actualizables: slots fijos y con espacio de nombres">
        <P>
          Un proxy y su implementación comparten un mismo espacio de almacenamiento, así que los
          proxies guardan sus propios datos en slots hasheados lejos del slot 0.{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext> pone la dirección de
          la implementación en{" "}
          <C>0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc</C>, que es{" "}
          <C>keccak256(&quot;eip1967.proxy.implementation&quot;) - 1</C>. Puedes{" "}
          <ToolLink id="proxy-implementation-checker" locale="es">leer los slots de proxy EIP-1967</ToolLink>{" "}
          de un proxy desplegado y{" "}
          <ToolLink id="delegatecall-analyzer" locale="es">comprobar la compatibilidad del layout de almacenamiento</ToolLink>{" "}
          antes de una actualización.
        </P>
        <P>
          Los patrones más recientes alejan grupos enteros de variables del slot 0: el
          almacenamiento con espacio de nombres de ERC-7201 (<C>cast index-erc7201 &lt;id&gt;</C>{" "}
          calcula su slot base) y el especificador <C>layout at</C> de Solidity, como en{" "}
          <C>contract C is A, B layout at 42</C>, que desplaza los slots de las variables de
          estado de un contrato. Esta herramienta no calcula slots de ERC-7201; una vez que
          tienes un slot base, puedes introducirlo aquí en hex y calcular a partir de él los
          slots de mappings y arrays. Para más herramientas, consulta las{" "}
          <PageLink href="/?category=web3" locale="es">herramientas para desarrolladores Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo calculo el slot de almacenamiento de un mapping en Solidity?",
      answer:
        "Toma el slot del propio mapping, p, y la clave k, rellena la clave hasta 32 bytes (salvo que sea una clave string o bytes) y calcula el hash: keccak256(abi.encode(k, p)). Para mapping(address => uint256) en el slot 0 y la clave 0xd8dA...6045, eso da 0xfca351f4...4a33. La calculadora de arriba lo hace para todos los tipos de clave.",
    },
    {
      question: "¿Cómo se almacenan los mappings anidados?",
      answer:
        "Cada nivel aplica la fórmula del mapping al slot del nivel superior, empezando por la clave más externa: data[a][b] está en keccak256(b . keccak256(a . p)). Añade una clave anidada por nivel en la herramienta y te mostrará el slot tras cada clave.",
    },
    {
      question: "¿Dónde se almacenan los elementos de un array dinámico?",
      answer:
        "El slot p del array guarda su longitud, y los elementos empiezan en keccak256(p). El elemento i de un uint256[] está en keccak256(p) + i; los elementos más pequeños comparten slots, así que 32 valores uint8 caben en un slot. El modo Array dinámico devuelve el slot y el offset en bytes.",
    },
    {
      question: "¿Cómo averiguo qué slot usa una variable de estado?",
      answer:
        "Pregúntale al compilador: forge inspect MyContract storageLayout, o la salida storageLayout del JSON estándar de solc, muestra cada variable con su slot y su offset. Contar a mano funciona en contratos sencillos, pero es fácil equivocarse con la herencia y el empaquetado.",
    },
    {
      question: "¿Cómo leo el valor de un mapping con eth_getStorageAt?",
      answer:
        "Calcula el slot y llama a eth_getStorageAt con la dirección del contrato, el slot y una etiqueta de bloque, o usa getStorageAt de viem o cast storage. El resultado es la palabra de 32 bytes en bruto, así que los valores empaquetados hay que extraerlos por offset y tamaño.",
    },
    {
      question: "¿Por qué el slot de almacenamiento que he calculado es incorrecto?",
      answer:
        "Las causas habituales son un slot base equivocado (por herencia o empaquetado), usar abi.encodePacked en lugar de abi.encode para una clave de tipo valor, un tipo de clave incorrecto o leer la implementación de un proxy en lugar del propio proxy. Comprueba también que has sumado el offset del miembro del struct si el valor está dentro de un struct.",
    },
  ],
};
