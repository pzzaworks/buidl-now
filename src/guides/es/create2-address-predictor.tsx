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

// Every address and hash below is asserted in src/lib/__tests__/create2-guide.test.ts
// (EIP-1014 test vectors, https://eips.ethereum.org/EIPS/eip-1014#examples).
const vectorRows = [
  [
    "0",
    "0x0000000000000000000000000000000000000000",
    "0x00...00 (32 bytes a cero)",
    "0x00",
    "0x4D1A2e2bB4F88F0250f26Ffff098B0b30B26BF38",
  ],
  [
    "1",
    "0xdeadbeef00000000000000000000000000000000",
    "0x00...00 (32 bytes a cero)",
    "0x00",
    "0xB928f69Bb1D91Cd65274e3c79d8986362984fDA3",
  ],
  [
    "2",
    "0xdeadbeef00000000000000000000000000000000",
    "0x000000000000000000000000feed000000000000000000000000000000000000",
    "0x00",
    "0xD04116cDd17beBE565EB2422F2497E06cC1C9833",
  ],
].map((row) => row.map((cell, index) => (index === 0 ? cell : <C key={index}>{cell}</C>)));

export const guide: ToolGuide = {
  heading: "Calculadora de direcciones CREATE2",
  features: [
    "Dirección de contrato CREATE2 a partir del deployer, el salt y el init code (EIP-1014)",
    "Init code o un hash del init code ya calculado",
    "Salt como hex de 32 bytes o como número decimal rellenado hasta 32 bytes",
    "Pasos del cálculo numerados: hash del init code, entrada empaquetada de 85 bytes, keccak256 y los últimos 20 bytes",
    "Resultado con checksum EIP-55",
    "Búsqueda de prefijo vanity entre los salts 0 y 99,999",
  ],
  body: (
    <>
      <Section title="Calcula una dirección CREATE2">
        <P>
          Introduce tres valores y pulsa <strong>Calcular dirección</strong>. El{" "}
          <strong>deployer</strong> es el contrato que ejecuta <C>CREATE2</C>, normalmente una
          factory, no la wallet que envía la transacción. El <strong>salt</strong> son 32 bytes en
          hex (<C>0x</C> más 64 dígitos) o un número decimal, que la herramienta rellena por la
          izquierda hasta 32 bytes, igual que <C>bytes32(uint256(n))</C>. La tercera entrada es el{" "}
          <strong>init code</strong> (bytecode de creación) o, si marcas{" "}
          <strong>Tengo el hash del init code</strong>, su hash keccak256.
        </P>
        <P>
          El resultado es la dirección predicha en formato{" "}
          <ToolLink id="address-checksum" locale="es">
            checksum de direcciones EIP-55
          </ToolLink>
          , seguida de una lista numerada con cada valor intermedio: el hash del init code, el
          deployer, el salt rellenado, la entrada empaquetada de 85 bytes, su hash keccak256 y los
          últimos 20 bytes. Puedes comprobar cada paso a mano con una{" "}
          <ToolLink id="keccak-hash" locale="es">
            calculadora de hash Keccak-256
          </ToolLink>
          . El cálculo se hace en tu navegador sin ninguna llamada de red; la herramienta no envía
          ni guarda tus datos.
        </P>
      </Section>

      <Section title="Cómo se calcula la dirección CREATE2">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-1014">EIP-1014</Ext> define la dirección
          así:
        </P>
        <Pre label="EIP-1014">{`keccak256(0xff ++ address ++ salt ++ keccak256(init_code))[12:]`}</Pre>
        <SubSection title="La fórmula, byte a byte">
          <Table
            head={["Parte", "Bytes", "Qué es"]}
            rows={[
              [<C key="c">0xff</C>, "1", "Un prefijo constante"],
              ["address", "20", "El deployer (el contrato que ejecuta CREATE2)"],
              ["salt", "32", "Cualquier valor de 32 bytes que elija el deployer"],
              [<C key="c">keccak256(init_code)</C>, "32", "Hash del bytecode de creación"],
              ["Total hasheado", "85", "keccak256 da 32 bytes; la dirección son los últimos 20"],
            ]}
          />
          <P>
            El ejemplo 4 del EIP, con deployer <C>0x00000000000000000000000000000000deadbeef</C>,
            salt <C>3405691582</C> (escrito en decimal, se convierte en <C>0x...cafebabe</C>) e
            init code <C>0xdeadbeef</C>, muestra todos los pasos que imprime la herramienta:
          </P>
          <Pre label="Pasos del cálculo">{`
Init code hash  0xd4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1
Salt            0x00000000000000000000000000000000000000000000000000000000cafebabe
Packed (85 B)   0xff 00000000000000000000000000000000deadbeef
                   00000000000000000000000000000000000000000000000000000000cafebabe
                   d4fd4e189132273036449fc9e11198c739161b4c0116a9a2dccdfa1c492006f1
keccak256       0xe9d4e29feca240e42ed1d3d360f3f640a8508fc6a86d45df051962668e1e8ac7
Last 20 bytes   0x60f3f640a8508fC6a86d45DF051962668E1e8AC7
`}</Pre>
        </SubSection>
        <SubSection title="Init code frente a hash del init code">
          <P>
            El init code es el bytecode de creación: la lógica del constructor más el código de
            runtime que este devuelve, con los argumentos del constructor codificados en ABI
            añadidos al final. No es el bytecode de runtime que ves en un explorador de bloques
            después del despliegue. Si un script o una librería ya te da{" "}
            <C>keccak256(initCode)</C>, pega ese hash en su lugar; el resultado es idéntico y te
            ahorras pegar una cadena de bytecode larguísima.
          </P>
        </SubSection>
        <SubSection title="Por qué 0xff">
          <P>
            CREATE hashea la codificación RLP de <C>[sender, nonce]</C>. EIP-1014 explica que{" "}
            <C>0xff</C> solo puede iniciar una codificación RLP de datos de muchos petabytes, así
            que una entrada de CREATE2 nunca puede colisionar con una de CREATE, y los dos esquemas
            no pueden producir la misma dirección.
          </P>
        </SubSection>
      </Section>

      <Section title="Ejemplo práctico: comprueba los vectores de prueba de EIP-1014">
        <P>
          Pega cualquier fila en la herramienta y compara. Son los ejemplos 0, 1 y 2 del EIP, y la
          herramienta devuelve exactamente estas direcciones:
        </P>
        <Table head={["#", "Deployer", "Salt", "Init code", "Dirección"]} rows={vectorRows} />
        <P>
          Cada entrada cambia el resultado por sí sola. Las filas 0 y 1 solo se diferencian en el
          deployer, y las filas 1 y 2 solo en el salt. El ejemplo 3 del EIP mantiene el deployer y
          el salt de la fila 0 pero usa el init code <C>0xdeadbeef</C>, y la dirección pasa a ser{" "}
          <C>0x70f2b2914A2a4b783FaEFb75f459A580616Fcb5e</C>.
        </P>
      </Section>

      <Section title="CREATE frente a CREATE2">
        <Table
          head={["", "CREATE", "CREATE2"]}
          rows={[
            [
              "Dirección a partir de",
              <>
                <C>keccak256(rlp([sender, nonce]))</C>, últimos 20 bytes
              </>,
              <>
                <C>0xff</C>, deployer, salt y <C>keccak256(init_code)</C>
              </>,
            ],
            ["Depende del orden de despliegue", "Sí, a través del nonce", "No"],
            ["Se conoce antes del despliegue", "Solo si conoces el nonce futuro", "Sí, solo a partir de las entradas"],
            ["Mismas entradas, misma dirección", "No, el nonce solo sube", "Sí; el despliegue falla mientras ya haya código ahí"],
          ]}
        />
        <P>Esta página solo calcula direcciones CREATE2; no calcula direcciones CREATE basadas en el nonce.</P>
      </Section>

      <Section title="Errores comunes que dan una dirección equivocada">
        <List>
          <Item>
            <strong>Usar tu wallet como deployer.</strong> Cuando despliega una factory, lo que
            entra en el hash es la dirección de la factory, no la dirección que firmó la
            transacción.
          </Item>
          <Item>
            <strong>Bytecode de runtime en lugar del código de creación.</strong> Usa la salida{" "}
            <C>bytecode</C> del compilador, no <C>deployedBytecode</C> ni el código leído de la
            cadena.
          </Item>
          <Item>
            <strong>Faltan los argumentos del constructor.</strong> Forman parte del init code,
            así que{" "}
            <ToolLink id="abi-encoder" locale="es">
              codifica en ABI los argumentos del constructor
            </ToolLink>{" "}
            y añádelos al bytecode. Argumentos distintos dan una dirección distinta.
          </Item>
          <Item>
            <strong>Un salt que no tiene 32 bytes.</strong> <C>0x1234</C> se rechaza; escribe el
            número en decimal o rellénalo tú mismo hasta 64 dígitos hex. Ten en cuenta que{" "}
            <C>0x00...01</C> (rellenado por la izquierda) y <C>0x01...00</C> son salts distintos.
          </Item>
          <Item>
            <strong>Suponer que la dirección es la misma en todas las cadenas.</strong> Solo es la
            misma donde existe la misma factory en la misma dirección y el init code es idéntico
            byte a byte (mismos ajustes del compilador, mismos argumentos del constructor).
          </Item>
          <Item>
            <strong>Cadenas con su propia VM.</strong> En ZKsync Era, los contratos compilados
            para EraVM obtienen su dirección con otra fórmula (también hashea un prefijo{" "}
            <C>zksyncCreate2</C> y la entrada del constructor), según la{" "}
            <Ext href="https://docs.zksync.io/zksync-protocol/differences/evm-instructions">
              documentación de ZKsync
            </Ext>
            . Esta herramienta solo implementa la fórmula de Ethereum.
          </Item>
        </List>
        <P>
          Un init code muy grande también puede no llegar a desplegarse; puedes{" "}
          <ToolLink id="contract-size-calculator" locale="es">
            comprobar el tamaño del contrato frente al límite de 24 KB
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Factories de despliegue determinista">
        <P>
          Como el deployer forma parte del hash, para obtener la misma dirección en muchas cadenas
          hace falta la misma factory en la misma dirección en cada una de ellas. Hay dos
          factories habituales:
        </P>
        <List>
          <Item>
            El{" "}
            <Ext href="https://github.com/Arachnid/deterministic-deployment-proxy">
              deterministic deployment proxy
            </Ext>{" "}
            en <C>0x4e59b44847b379578588920cA78FbF26c0B4956C</C>. Su calldata es el salt de 32
            bytes seguido del init code. Es el <C>create2_deployer</C> por defecto de Foundry: un{" "}
            <C>forge script</C> que hace broadcast enruta <C>new Contract{"{salt: ...}"}()</C> a
            través de él, y <C>cast create2</C> lo usa cuando no pasas <C>--deployer</C>.
          </Item>
          <Item>
            La singleton factory de <Ext href="https://eips.ethereum.org/EIPS/eip-2470">EIP-2470</Ext>{" "}
            en <C>0xce0042B868300000d44A59004Da54A005ffdcf9f</C>, con{" "}
            <C>deploy(bytes _initCode, bytes32 _salt)</C>. El estado del EIP es Stagnant.
          </Item>
        </List>
        <P>
          Antes de depender de cualquiera de ellas, comprueba que tiene código en esa dirección en
          tu cadena de destino. Esta herramienta no consulta la cadena ni despliega nada.
        </P>
      </Section>

      <Section title="Encuentra una dirección vanity buscando salts">
        <P>
          Cambia a <strong>Modo vanity</strong>, introduce el deployer, el init code (o su hash) y
          un prefijo hex, y pulsa <strong>Buscar salt vanity</strong>. La herramienta prueba los
          salts 0, 1, 2 y así sucesivamente hasta 99,999 en tu navegador, y se detiene en la
          primera dirección que empieza por el prefijo (sin distinguir mayúsculas y minúsculas).
          El salt que coincide se muestra y se copia en el campo del salt, así que puedes volver
          al otro modo y ver el cálculo completo. Con el deterministic deployment proxy como
          deployer, init code <C>0x00</C> y prefijo <C>cafe</C>, encuentra el salt 22486 (
          <C>0x...57d6</C>) y <C>0xcAFee44C28E4a940bB43f9C707f0CA7AED013215</C>.
        </P>
        <P>
          Cada carácter hex adicional hace que una coincidencia sea 16 veces más rara: un prefijo
          de 4 caracteres requiere 65,536 intentos de media y uno de 5 caracteres, 1,048,576. Con
          100,000 salts, un prefijo de 3 caracteres es prácticamente seguro, uno de 4 caracteres
          aparece alrededor del 78 % de las veces y uno de 5 caracteres alrededor del 9 %. Solo se
          buscan prefijos. Para patrones más largos o sufijos, usa un minero de salts dedicado
          multihilo o por GPU, como <C>cast create2</C> más abajo.
        </P>
      </Section>

      <Section title="Calcúlala en código">
        <P>En Solidity, una factory puede predecir sus propios despliegues (el mismo código que muestra la herramienta):</P>
        <Pre label="Solidity">{`
function getAddress(bytes32 salt, bytes memory bytecode) external view returns (address) {
    bytes32 hash = keccak256(
        abi.encodePacked(bytes1(0xff), address(this), salt, keccak256(bytecode))
    );
    return address(uint160(uint256(hash)));
}
`}</Pre>
        <P>
          Con <Ext href="https://viem.sh/docs/utilities/getContractAddress">viem</Ext>, pasa{" "}
          <C>bytecode</C> o <C>bytecodeHash</C>:
        </P>
        <Pre label="TypeScript (viem)">{`
import { getContractAddress } from "viem";

const address = getContractAddress({
  opcode: "CREATE2",
  from: "0x00000000000000000000000000000000deadbeef",
  salt: "0x00000000000000000000000000000000000000000000000000000000cafebabe",
  bytecode: "0xdeadbeef", // creation code with constructor arguments appended
});
// 0x60f3f640a8508fC6a86d45DF051962668E1e8AC7
`}</Pre>
        <P>
          Con Foundry, <C>cast compute-address</C> acepta <C>--salt</C> más{" "}
          <C>--init-code</C> o <C>--init-code-hash</C>, y <C>cast create2</C> mina salts con{" "}
          <C>--starts-with</C>, <C>--ends-with</C> o <C>--matching</C>:
        </P>
        <Pre label="Shell (Foundry)">{`
cast compute-address 0x00000000000000000000000000000000deadbeef \\
  --salt 0x00000000000000000000000000000000000000000000000000000000cafebabe \\
  --init-code 0xdeadbeef

cast create2 --starts-with cafe --init-code-hash <hash>
`}</Pre>
        <P>
          Si quieres más calculadoras como esta, consulta{" "}
          <PageLink href="/?category=web3" locale="es">
            todas las herramientas para desarrolladores Web3
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo calculo la dirección de un contrato CREATE2?",
      answer:
        "Hashea con keccak256 0xff, la dirección de 20 bytes del deployer, el salt de 32 bytes y el keccak256 del init code juntos (85 bytes), y quédate con los últimos 20 bytes. La calculadora de arriba lo hace a partir del deployer, el salt y el init code (o su hash) y muestra cada valor intermedio.",
    },
    {
      question: "¿Cuál es la diferencia entre CREATE y CREATE2?",
      answer:
        "CREATE obtiene la dirección a partir del remitente y su nonce, así que depende de cuántos contratos se desplegaron antes. CREATE2 usa el deployer, un salt y el hash del init code, así que la dirección se conoce antes del despliegue y es la misma cada vez que se usan las mismas entradas.",
    },
    {
      question: "¿Los argumentos del constructor cambian la dirección CREATE2?",
      answer:
        "Sí. Los argumentos del constructor codificados en ABI se añaden al bytecode de creación, y se hashea todo ese init code. Si cambias un argumento, cambia el hash del init code y, con él, la dirección.",
    },
    {
      question: "¿Una dirección CREATE2 es la misma en todas las cadenas?",
      answer:
        "Solo si la misma factory está desplegada en la misma dirección en cada cadena y el init code es idéntico byte a byte. Las cadenas con su propia VM, como ZKsync Era para los contratos EraVM, usan otra derivación, así que allí la dirección es distinta.",
    },
    {
      question: "¿Qué es el salt en CREATE2 y qué longitud debe tener?",
      answer:
        "El salt es un valor de 32 bytes que elige el deployer, para que una misma factory pueda poner el mismo código en muchas direcciones distintas. Debe tener exactamente 32 bytes; esta herramienta también acepta un número decimal y lo rellena por la izquierda, así que 1 se convierte en 0x00...01.",
    },
    {
      question: "¿Puedo obtener una dirección de contrato vanity con CREATE2?",
      answer:
        "Sí, probando salts hasta que la dirección tenga el patrón que quieres. El modo vanity de la herramienta prueba los salts del 0 al 99,999 para un prefijo hex, lo que basta para 3 caracteres y a menudo para 4. Cada carácter adicional requiere 16 veces más intentos, así que los prefijos más largos necesitan un minero de salts dedicado.",
    },
  ],
};
