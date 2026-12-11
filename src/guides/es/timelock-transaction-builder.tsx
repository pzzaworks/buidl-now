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

// Every output below is asserted in
// src/tools/__tests__/timelock-transaction-builder-guide.test.tsx, with the clock
// fixed at Unix time 1767225600. The Timelock rules are those of Compound's
// Timelock.sol and OpenZeppelin's TimelockController.sol.

export const guide: ToolGuide = {
  heading: "Constructor de transacciones Timelock",
  features: [
    "Compound Timelock (queueTransaction) y OpenZeppelin TimelockController (schedule)",
    "Codifica en ABI la llamada al destino a partir de una firma de función y parámetros separados por comas",
    "Calldata de encolado/schedule y de ejecución listo para enviar al contrato timelock",
    "ETA con un margen de seguridad configurable, como timestamp Unix y en hora local",
    "Valor en ETH convertido a wei; cada entrada se valida con un mensaje de error claro",
  ],
  body: (
    <>
      <Section title="Genera el calldata para encolar y ejecutar en un timelock">
        <P>
          Elige el <strong>Tipo de timelock</strong> y luego rellena{" "}
          <strong>Dirección del contrato de destino</strong> (el contrato al que llamará el
          timelock), <strong>Firma de la función</strong> (por ejemplo{" "}
          <C>transfer(address,uint256)</C>), <strong>Parámetros (separados por comas)</strong>,{" "}
          <strong>Valor (ETH)</strong> y el retardo en <strong>Retraso (días)</strong> y{" "}
          <strong>Retraso (horas)</strong>, y pulsa <strong>Generar datos del timelock</strong>.
          La herramienta muestra:
        </P>
        <List>
          <Item>
            <strong>Calldata de la función</strong>: el selector más los parámetros codificados
            en ABI, es decir, la llamada que el timelock hará al destino.
          </Item>
          <Item>
            Los argumentos de las funciones de encolado (o schedule) y de ejecución como JSON, y
            esas mismas llamadas codificadas en ABI como{" "}
            <strong>Calldata de queueTransaction</strong> y{" "}
            <strong>Calldata de executeTransaction</strong> (o{" "}
            <strong>Calldata de schedule</strong> y <strong>Calldata de execute</strong>). Envíalos
            a la dirección del timelock, por ejemplo desde una Safe o una propuesta de un
            governor.
          </Item>
          <Item>
            El momento más temprano de ejecución como timestamp Unix y en la configuración
            regional y la zona horaria de tu navegador.
          </Item>
        </List>
        <P>
          Todo se calcula en tu navegador con viem y la herramienta no hace ninguna petición de
          red. No conecta ninguna wallet ni envía nada a la cadena. Si una entrada no es válida,
          aparece un mensaje encima de los resultados en lugar de la salida.
        </P>
      </Section>

      <Section title="Sintaxis de los parámetros">
        <P>
          La firma puede incluir nombres de parámetros y la palabra clave <C>function</C> al
          principio; <C>function transfer(address to, uint256 amount)</C> se normaliza a{" "}
          <C>transfer(address,uint256)</C> antes de calcular el selector. Los parámetros se
          separan con comas, en el orden de la firma:
        </P>
        <Table
          head={["Tipo", "Cómo escribirlo", "Ejemplo"]}
          rows={[
            [<C key="t">address</C>, "0x más 40 caracteres hex; si mezcla mayúsculas y minúsculas, debe ser un checksum válido", <C key="e">0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC</C>],
            [<C key="t">uint / int</C>, "Decimal o hex 0x, sin exponente ni separadores; se conserva exacto como bigint", <C key="e">1000000</C>],
            [<C key="t">bool</C>, <><C>true</C> o <C>false</C></>, <C key="e">true</C>],
            [<C key="t">bytes / bytesN</C>, "Hex 0x de longitud par; bytesN debe tener exactamente N bytes", <C key="e">0xa9059cbb</C>],
            [<C key="t">string</C>, "Texto plano, o entre comillas dobles si contiene una coma", <C key="e">&quot;a, b&quot;</C>],
            [<C key="t">T[]</C>, "Entre corchetes", <C key="e">[1, 2, 3]</C>],
            [<C key="t">tuple</C>, "Entre paréntesis", <C key="e">(255, true)</C>],
          ]}
        />
        <P>
          <strong>Valor (ETH)</strong> es un número decimal simple como <C>0.5</C>, que se
          convierte a wei (<C>500000000000000000</C>); se rechazan <C>1,5</C>, <C>1e3</C>, los
          números negativos y más de 18 decimales. Los campos de retardo admiten días y horas
          enteros.
        </P>
      </Section>

      <Section title="Cómo funciona un Timelock al estilo de Compound">
        <P>
          El <Ext href="https://github.com/compound-finance/compound-protocol/blob/master/contracts/Timelock.sol">Timelock de Compound</Ext>{" "}
          (que también usan muchos forks de Governor Alpha y Governor Bravo) solo permite a su{" "}
          <C>admin</C>, normalmente un contrato governor, encolar una llamada y ejecutarla más
          tarde:
        </P>
        <Pre label="Solidity (Compound Timelock)">{`
function queueTransaction(address target, uint value, string signature, bytes data, uint eta)
function executeTransaction(address target, uint value, string signature, bytes data, uint eta)
function cancelTransaction(address target, uint value, string signature, bytes data, uint eta)

txHash = keccak256(abi.encode(target, value, signature, data, eta))
`}</Pre>
        <Table
          head={["Regla", "Valor en el Timelock de Compound"]}
          rows={[
            ["Encolar: eta debe ser como mínimo", <C key="v">block.timestamp + delay</C>],
            ["Ejecutar: no antes de", <C key="v">eta</C>],
            ["Ejecutar: no después de", <><C>eta + GRACE_PERIOD</C> (14 días), o la llamada caduca</>],
            ["Retardo permitido", "De MINIMUM_DELAY 2 días a MAXIMUM_DELAY 30 días"],
          ]}
        />
        <P>
          La ejecución debe usar exactamente los cinco argumentos que se encolaron, porque el
          timelock los busca por su <C>txHash</C>. Por eso el JSON de encolado y el de ejecución
          son idénticos. La llamada de ejecución también debe llevar <C>value</C> wei, ya que el
          timelock los reenvía.
        </P>
        <SubSection title="Firma y data">
          <P>
            Con una firma no vacía, el timelock construye la llamada como{" "}
            <C>abi.encodePacked(bytes4(keccak256(bytes(signature))), data)</C>. Así que{" "}
            <C>data</C> solo debe contener los argumentos codificados en ABI; un selector en{" "}
            <C>data</C> aparecería dos veces. La herramienta rellena <C>data</C> con el{" "}
            <strong>Argumento data (parámetros codificados)</strong> y <C>signature</C> con la
            firma canónica.
          </P>
        </SubSection>
        <SubSection title="El margen de seguridad de la ETA">
          <P>
            La ETA es la hora actual más el retardo más el{" "}
            <strong>Margen de seguridad de la ETA (minutos)</strong>, 10 minutos por defecto. Sin
            margen, la transacción de encolado se mina unos segundos después de calcular la ETA y
            revierte con <C>Estimated execution block must satisfy delay.</C> Aumenta el margen
            cuando la transacción de encolado necesite antes firmas de una multisig o una votación
            de gobernanza; ponlo a <C>0</C> para obtener exactamente ahora más el retardo.
          </P>
        </SubSection>
      </Section>

      <Section title="Ejemplo práctico: encolar una transferencia de tokens">
        <P>
          Tipo de timelock <strong>Compound Timelock</strong>, destino USDC en mainnet (
          <C>0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48</C>), firma{" "}
          <C>transfer(address,uint256)</C>, parámetros{" "}
          <C>0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC, 1000000</C> (1 USDC a una dirección
          pública de prueba), valor <C>0</C>, un retardo de 2 días y el margen por defecto de 10
          minutos. Generado en el tiempo Unix <C>1767225600</C>, la ETA es <C>1767399000</C>{" "}
          (172,800 segundos más 600) y la herramienta devuelve:
        </P>
        <Pre label="Calldata de la función">{`
0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240
`}</Pre>
        <Pre label="Datos de encolar la transacción">{`
{
  "target": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  "value": "0",
  "signature": "transfer(address,uint256)",
  "data": "0x0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
  "eta": "1767399000"
}
`}</Pre>
        <P>
          El <C>data</C> es el calldata de la función sin su selector <C>0xa9059cbb</C>. La
          herramienta también codifica la llamada al timelock, que empieza con el selector de{" "}
          <C>queueTransaction</C>, <C>0x3a66f901</C>:
        </P>
        <Pre label="Calldata de queueTransaction">{`
0x3a66f901000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000a000000000000000000000000000000000000000000000000000000000000000e00000000000000000000000000000000000000000000000000000000069585e5800000000000000000000000000000000000000000000000000000000000000197472616e7366657228616464726573732c75696e74323536290000000000000000000000000000000000000000000000000000000000000000000000000000400000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240
`}</Pre>
      </Section>

      <Section title="OpenZeppelin TimelockController">
        <P>
          El{" "}
          <Ext href="https://docs.openzeppelin.com/contracts/5.x/api/governance#TimelockController">TimelockController de OpenZeppelin</Ext>{" "}
          funciona de otra manera: <C>schedule(target, value, data, predecessor, salt, delay)</C>{" "}
          recibe el calldata completo (con el selector incluido) y un <C>delay</C> relativo en
          segundos, y el contrato calcula el momento en que estará lista a partir del bloque de la
          transacción de schedule, así que no hace falta margen de seguridad.{" "}
          <C>execute(target, value, payload, predecessor, salt)</C> repite los mismos valores.{" "}
          <strong>Predecessor (bytes32)</strong> y <strong>Salt (bytes32)</strong> valen cero por
          defecto. No hay período de gracia: una operación lista sigue siendo ejecutable hasta
          que se ejecute o se cancele.
        </P>
        <P>
          La misma transferencia con el tipo <strong>OpenZeppelin TimelockController</strong> da
          un <strong>Timestamp de disponibilidad (Unix)</strong> de <C>1767398400</C> y:
        </P>
        <Pre label="Datos de la transacción schedule">{`
{
  "target": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  "value": "0",
  "data": "0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
  "predecessor": "0x0000000000000000000000000000000000000000000000000000000000000000",
  "salt": "0x0000000000000000000000000000000000000000000000000000000000000000",
  "delay": "172800"
}
`}</Pre>
        <P>
          El <strong>Calldata de schedule</strong> empieza por <C>0x01d5062a</C> y el{" "}
          <strong>Calldata de execute</strong> por <C>0x134008d3</C>.
        </P>
      </Section>

      <Section title="Mensajes de validación">
        <Table
          head={["Mensaje", "Causa"]}
          rows={[
            ["Dirección de destino no válida", "El destino no es una dirección válida (o tiene un checksum incorrecto)."],
            [<C key="m">La firma recibe 2 parámetros, pero se dio 1</C>, "El número de parámetros no coincide con la firma."],
            [<C key="m">El parámetro 2 (uint256) no es válido: 1e6</C>, "Un valor no encaja en su tipo; escribe los enteros completos."],
            [<C key="m">Valor (ETH) debe ser un número decimal no negativo con 18 decimales como máximo, p. ej. 0.5</C>, <>Por ejemplo <C>1,5</C> o <C>1e3</C>.</>],
            ["Los días y horas del retraso deben ser números enteros no negativos", <>Por ejemplo <C>1.5</C> días; pon las 12 horas restantes en el campo de horas.</>],
            ["El retraso debe ser mayor que 0", "Los dos campos de retardo están vacíos o a cero."],
          ]}
        />
      </Section>

      <Section title="Errores comunes">
        <List>
          <Item>
            <strong>El tipo de timelock equivocado.</strong> En Compound, <C>data</C> no lleva
            selector y su <C>eta</C> es absoluta; en TimelockController, <C>data</C> es el
            calldata completo y su <C>delay</C> es relativo. Mezclarlos hace que la llamada falle
            o haga otra cosa.
          </Item>
          <Item>
            <strong>Un retardo menor que el mínimo del contrato.</strong> Lee antes{" "}
            <C>delay()</C> (Compound) o <C>getMinDelay()</C> (TimelockController); un retardo más
            corto revierte.
          </Item>
          <Item>
            <strong>Un margen demasiado pequeño.</strong> Si la transacción de encolado espera una
            hora a las firmas de una multisig, un margen de 10 minutos no basta. La ETA queda fija
            en el momento en que pulsas <strong>Generar datos del timelock</strong>.
          </Item>
          <Item>
            <strong>Leer la hora local como UTC.</strong> La hora legible usa la zona horaria de
            tu navegador; el timestamp Unix es el valor que va a la cadena. El{" "}
            <ToolLink id="epoch-converter" locale="es">convertidor de timestamp Epoch</ToolLink>{" "}
            lo muestra en UTC.
          </Item>
          <Item>
            <strong>Ejecutar demasiado tarde (Compound).</strong> Pasado <C>eta</C> más el
            período de gracia de 14 días, la llamada ya no se puede ejecutar y hay que encolarla
            de nuevo.
          </Item>
        </List>
        <P>
          Para comprobar el calldata, decodifícalo con el{" "}
          <ToolLink id="abi-encoder" locale="es">codificador ABI</ToolLink> o busca un selector
          con la{" "}
          <ToolLink id="function-selector" locale="es">calculadora de selectores de función</ToolLink>.
          Si una multisig Safe es el admin o el proposer del timelock, el{" "}
          <ToolLink id="safe-batch-builder" locale="es">constructor de lotes de Safe</ToolLink>{" "}
          convierte el calldata de encolado en un archivo de Transaction Builder. Tienes más
          herramientas en las{" "}
          <PageLink href="/?category=web3" locale="es">herramientas para desarrolladores Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo se calcula la ETA de un timelock?",
      answer:
        "En un Timelock al estilo de Compound, la ETA es un timestamp Unix: la hora actual más el retardo del timelock más un margen de seguridad (10 minutos por defecto en esta herramienta). El contrato rechaza una llamada de encolado cuya eta sea anterior a block.timestamp más delay, y la llamada se puede ejecutar desde eta hasta eta más el período de gracia de 14 días. El TimelockController de OpenZeppelin recibe en cambio un retardo relativo, así que no tiene argumento ETA.",
    },
    {
      question: "¿Qué va en el campo data de queueTransaction?",
      answer:
        "Con una firma definida, solo los argumentos codificados en ABI: el Timelock antepone él mismo bytes4(keccak256(signature)), así que un selector en data aparecería dos veces. La herramienta lo muestra como Argumento data (parámetros codificados) y lo usa en el calldata de encolado y de ejecución.",
    },
    {
      question: "¿Por qué queueTransaction revierte con «Estimated execution block must satisfy delay»?",
      answer:
        "La eta es menor que el timestamp del bloque actual más el retardo del timelock, normalmente porque la transacción de encolado se minó más tarde de lo previsto. Vuelve a generar los datos con un margen de seguridad de la ETA mayor.",
    },
    {
      question: "¿Esta herramienta funciona con el TimelockController de OpenZeppelin?",
      answer:
        "Sí. Elige OpenZeppelin TimelockController: data pasa a ser el calldata completo, el retardo se pasa en segundos, predecessor y salt valen cero por defecto, y la herramienta codifica las llamadas de schedule y execute.",
    },
  ],
};
