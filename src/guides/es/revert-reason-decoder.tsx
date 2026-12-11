import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";
import { panicCodeHex, panicCodes } from "@/lib/web3/revert-reason";

// Meaning of each panic code as the tool shows it in Spanish
// (toolUI.revert-reason-decoder.panicDescriptions in src/i18n/messages/es.json).
const panicMeanings: Record<number, string> = {
  0x00: "Panic genérico insertado por el compilador",
  0x01: "assert llamado con una condición falsa",
  0x11: "Desbordamiento aritmético (overflow o underflow) fuera de un bloque unchecked",
  0x12: "División o módulo por cero",
  0x21: "Conversión de un valor demasiado grande o negativo a un tipo enum",
  0x22: "Acceso a un byte array de almacenamiento codificado incorrectamente",
  0x31: ".pop() sobre un array vacío",
  0x32: "Índice de array, bytesN o slice de array fuera de rango o negativo",
  0x41: "Demasiada memoria asignada o un array demasiado grande",
  0x51: "Llamada a una variable de tipo función interna inicializada a cero",
};

// Usual cause and fix for each panic code. The codes come from the tool's own
// list (panicCodes, copied from the Solidity docs), so the table and the decoder
// cannot drift apart; src/lib/__tests__/revert-reason-guide.test.ts checks that
// list against the docs.
const panicFixes: Record<number, string> = {
  0x00: "Poco habitual. El compilador insertó una comprobación que no tiene un código más específico; revisa la versión del compilador y su lista de bugs conocidos.",
  0x01: "Se ha roto un invariante que afirmaste con assert. Busca el assert y el estado o la entrada que lo rompe; valida la entrada del usuario con require o con un error personalizado.",
  0x11: "Una resta bajó de cero o una suma superó el máximo del tipo, como un saldo menos una cantidad mayor o un contador uint8 por encima de 255. Comprueba las cantidades y revierte con un error claro antes de la operación.",
  0x12: "Un divisor, como un total supply, un precio o un número de participaciones, es cero. Protege el denominador antes de dividir.",
  0x21: "Se convirtió al enum un entero fuera de su rango. Valida el valor antes de la conversión.",
  0x22: "Se escribió en storage fuera del código Solidity normal, por ejemplo con inline assembly o por un choque de layout de storage.",
  0x31: "Se llamó a pop() sobre un array vacío. Comprueba antes la longitud.",
  0x32: "Un índice está más allá del final de un array, a menudo por un límite de bucle desfasado en uno o un índice tomado de la entrada. Comprueba i < array.length.",
  0x41: "Se dimensionó un array a partir de la entrada, como new uint256[](n) con un n enorme. Limita el tamaño.",
  0x51: "Se llamó a un puntero a función interna antes de asignarlo. Asígnalo antes de llamarlo.",
};

const panicRows = panicCodes.map(({ code, description }) => [
  <C key="code">{panicCodeHex(code)}</C>,
  panicMeanings[code] ?? description,
  panicFixes[code] ?? "",
]);

export const guide: ToolGuide = {
  heading: "Decodificador de motivos de revert",
  features: [
    "Decodifica mensajes de revert Error(string), incluido el texto no ASCII",
    "Identifica los códigos Panic(uint256) de Solidity, como el overflow 0x11",
    "Decodifica errores personalizados y sus argumentos a partir de firmas pegadas o de un ABI en JSON",
    "Informa de los datos de revert vacíos",
    "Repite un hash de transacción fallida con eth_call a través de tu propia URL RPC",
    "Muestra el selector y los datos de revert en bruto",
  ],
  body: (
    <>
      <Section title="Decodifica datos de revert o una transacción fallida">
        <P>El decodificador tiene dos modos:</P>
        <List ordered>
          <Item>
            <strong>Datos del revert (Hex)</strong>: pega el hex que obtuviste de un{" "}
            <C>eth_call</C> fallido, de un error de la wallet o de una ejecución de tests y pulsa{" "}
            <strong>Decodificar datos del revert</strong>. Los espacios y los saltos de línea se
            ignoran. La decodificación se hace en tu navegador sin ninguna petición de red.
          </Item>
          <Item>
            <strong>Hash de la transacción</strong>: pega el hash de una transacción fallida y una
            URL RPC de su cadena y pulsa <strong>Obtener y decodificar</strong>. Tu navegador
            llama a <C>eth_getTransactionReceipt</C>, después a <C>eth_getTransactionByHash</C>, y
            repite la transacción con <C>eth_call</C> para obtener sus datos de revert. Estas
            peticiones van desde tu navegador directamente a la URL RPC que introdujiste, así que
            ese proveedor ve el hash.
          </Item>
        </List>
        <P>
          El resultado indica el error y su selector: el mensaje de un <C>Error(string)</C>, el
          código y el significado de un <C>Panic(uint256)</C>, o un error personalizado. El campo
          opcional <strong>Firmas de errores o ABI (opcional)</strong> admite firmas de errores
          personalizados, una por línea (
          <C>error InsufficientBalance(uint256 available, uint256 required)</C>), o un ABI en
          JSON o un artefacto de compilación de Foundry/Hardhat, y decodifica los errores
          personalizados con sus argumentos. Los datos de revert vacíos se indican como un revert
          sin motivo. Tienes más herramientas de contratos en la categoría de{" "}
          <PageLink href="/?category=web3" locale="es">
            herramientas Web3
          </PageLink>
          .
        </P>
      </Section>

      <Section title="Cómo se estructuran los datos de revert">
        <P>
          Los datos de revert tienen la misma disposición que el calldata: los primeros 4 bytes
          son un selector, los 4 primeros bytes del hash keccak256 de la firma del error, y el
          resto son sus argumentos codificados en ABI. Este es{" "}
          <C>revert(&quot;Not enough Ether provided.&quot;)</C>, el ejemplo de la{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/control-structures.html#panic-via-assert-and-error-via-require">
            documentación de Solidity
          </Ext>
          , dividido en sus partes:
        </P>
        <Pre label="Datos de revert de Error(string)">{`
0x08c379a0                                                         selector of Error(string)
0000000000000000000000000000000000000000000000000000000000000020   offset of the string: 32 bytes
000000000000000000000000000000000000000000000000000000000000001a   length: 26 bytes
4e6f7420656e6f7567682045746865722070726f76696465642e000000000000   the UTF-8 bytes, padded to 32
`}</Pre>
        <P>
          Pégalo en la herramienta y el mensaje vuelve como <C>Not enough Ether provided.</C>. El
          decodificador lee el campo de longitud, así que los mensajes no ASCII llegan intactos.
        </P>
        <SubSection title={'0x08c379a0: Error(string) de require y revert("...")'}>
          <P>
            <C>0x08c379a0</C> es <C>bytes4(keccak256(&quot;Error(string)&quot;))</C>. Solidity lo
            devuelve con <C>require(condition, &quot;message&quot;)</C> y{" "}
            <C>revert(&quot;message&quot;)</C>. Si ves este selector, el motivo es una cadena de
            texto escrita por el autor del contrato.
          </P>
        </SubSection>
        <SubSection title="0x4e487b71: Panic(uint256) de assert y la aritmética comprobada">
          <P>
            <C>0x4e487b71</C> es <C>bytes4(keccak256(&quot;Panic(uint256)&quot;))</C>. El
            compilador lo inserta en las llamadas a <C>assert</C> que fallan y en comprobaciones
            en tiempo de ejecución como el overflow, la división por cero y los índices fuera de
            rango. El único argumento es un código. Un overflow tiene este aspecto y se decodifica
            como el código <C>0x11</C>:
          </P>
          <Pre label="Datos de revert de Panic(uint256)">{`
0x4e487b710000000000000000000000000000000000000000000000000000000000000011
`}</Pre>
        </SubSection>
        <SubSection title="Cualquier otro selector: un error personalizado">
          <P>
            Desde Solidity 0.8.4, los contratos pueden declarar errores como{" "}
            <C>error InsufficientBalance(uint256 available, uint256 required)</C> y{" "}
            <C>revert InsufficientBalance(100, 250)</C>. Los datos empiezan con el selector propio
            de ese error. Los datos vacíos (<C>0x</C>) significan un <C>revert()</C> sin más, un{" "}
            <C>require(condition)</C> sin mensaje o un fallo que no devuelve ningún dato.
          </P>
        </SubSection>
      </Section>

      <Section title="Códigos de panic de Solidity">
        <P>
          La lista completa de la documentación de Solidity, la misma que usa el decodificador,
          con la causa habitual y la solución:
        </P>
        <Table
          caption="Códigos Panic(uint256) de Solidity"
          head={["Código", "Significado", "Causa habitual y solución"]}
          rows={panicRows}
        />
        <P>
          Desde Solidity 0.8.0 la aritmética se comprueba por defecto, así que <C>0x11</C> es el
          panic que más te vas a encontrar. Antes de 0.8.0, un <C>assert</C> fallido usaba en su
          lugar el opcode inválido, que quema todo el gas restante y no devuelve datos.
        </P>
      </Section>

      <Section title="Decodificar errores personalizados">
        <P>
          El selector de un error personalizado son los 4 primeros bytes del hash keccak256 de su
          firma canónica: el nombre y los tipos de los parámetros, sin nombres ni espacios. Para{" "}
          <C>InsufficientBalance(uint256,uint256)</C> es <C>0xcf479181</C>, y el revert de{" "}
          <C>InsufficientBalance(100, 250)</C> es:
        </P>
        <Pre label="Datos de revert de un error personalizado">{`
0xcf479181
0000000000000000000000000000000000000000000000000000000000000064   available = 100
00000000000000000000000000000000000000000000000000000000000000fa   required = 250
`}</Pre>
        <P>
          Sin una firma, la herramienta solo puede indicar «Error personalizado» y el selector{" "}
          <C>0xcf479181</C>; no consulta ninguna base de datos de firmas. Pega{" "}
          <C>error InsufficientBalance(uint256 available, uint256 required)</C> en el campo
          opcional, o el ABI del contrato, y los mismos datos se decodifican como{" "}
          <C>InsufficientBalance</C> con <C>available: 100</C> y <C>required: 250</C>.
        </P>
        <P>Si no tienes el ABI:</P>
        <List>
          <Item>
            Busca el código fuente verificado del contrato en un explorador de bloques y copia las
            declaraciones de los errores.
          </Item>
          <Item>
            Adivina una firma y{" "}
            <ToolLink id="function-selector" locale="es">
              calcula el selector del error personalizado
            </ToolLink>{" "}
            para confirmar que coincide. La fórmula del selector es la misma que para las
            funciones.
          </Item>
          <Item>
            <ToolLink id="method-id-finder" locale="es">
              Busca un selector de 4 bytes
            </ToolLink>{" "}
            en una base de datos pública de firmas. No está garantizado que haya coincidencia, y 4
            bytes pueden colisionar, así que confirma el resultado.
          </Item>
          <Item>
            Cuando conozcas los tipos de los parámetros, también puedes{" "}
            <ToolLink id="abi-encoder" locale="es">
              decodificar en ABI los argumentos del error
            </ToolLink>
            : quita los 4 primeros bytes y decodifica el resto.
          </Item>
        </List>
      </Section>

      <Section title="Obtener el motivo del revert a partir de un hash de transacción">
        <P>
          Una transacción minada no conserva sus datos de revert: el recibo solo registra{" "}
          <C>status: 0x0</C>. Para recuperar el motivo, la herramienta vuelve a ejecutar la
          transacción con <C>eth_call</C>, usando su <C>from</C>, su <C>to</C>, su input, su valor
          y su gas, sobre el estado del bloque anterior a aquel en el que se minó, y decodifica el
          error que devuelve el nodo. El resultado muestra el estado de qué bloque se usó. Una
          transacción que tuvo éxito se indica como tal.
        </P>
        <P>Una repetición es una simulación, así que puede diferir de lo que pasó:</P>
        <List>
          <Item>
            Se ejecuta antes de todas las transacciones del mismo bloque. Si una transacción
            anterior de ese bloque causó el fallo (un precio se movió, se usó un nonce, se gastó
            un saldo), la repetición puede tener éxito. En ese caso la herramienta indica que la
            repetición no se revirtió.
          </Item>
          <Item>
            Algunos proveedores no devuelven datos de error desde <C>eth_call</C>, solo
            «execution reverted». La herramienta muestra el mensaje del proveedor.
          </Item>
          <Item>
            Los bloques antiguos necesitan un nodo de archivo. Muchos endpoints RPC solo
            conservan el estado reciente y rechazan las llamadas en números de bloque más
            antiguos.
          </Item>
          <Item>
            Una transacción que se quedó sin gas falla sin datos de revert, así que no hay nada
            que decodificar.
          </Item>
        </List>
        <P>
          Cuando la repetición no reproduce el fallo, una traza de la ejecución real es más
          fiable:{" "}
          <ToolLink id="trace-visualizer" locale="es">
            traza la transacción fallida
          </ToolLink>{" "}
          con <C>debug_traceTransaction</C> para ver qué llamada interna se revirtió. Si tienes la
          transacción firmada en bruto, también puedes{" "}
          <ToolLink id="transaction-decoder" locale="es">
            decodificar la transacción en bruto
          </ToolLink>{" "}
          para revisar sus campos.
        </P>
      </Section>

      <Section title="Obtener los datos de revert en código">
        <P>
          En <Ext href="https://viem.sh/docs/contract/simulateContract">viem</Ext>, simula la
          llamada y recorre la cadena de errores hasta el{" "}
          <C>ContractFunctionRevertedError</C>. Pon tus errores personalizados en el ABI y viem
          los decodifica; <C>Error(string)</C> y <C>Panic(uint256)</C> se entienden sin
          necesidad de listarlos.
        </P>
        <Pre label="TypeScript (viem)">{`
import { BaseError, ContractFunctionRevertedError, decodeErrorResult, parseAbi } from 'viem';

const abi = parseAbi([
  'function withdraw(uint256 amount)',
  'error InsufficientBalance(uint256 available, uint256 required)',
]);

try {
  await client.simulateContract({ address, abi, functionName: 'withdraw', args: [250n], account });
} catch (err) {
  if (err instanceof BaseError) {
    const revert = err.walk((e) => e instanceof ContractFunctionRevertedError);
    if (revert instanceof ContractFunctionRevertedError) {
      console.log(revert.data?.errorName, revert.data?.args, revert.raw);
    }
  }
}

// Raw revert data you already have:
decodeErrorResult({
  abi,
  data: '0x4e487b710000000000000000000000000000000000000000000000000000000000000011',
});
// { errorName: 'Panic', args: [17n], ... }
`}</Pre>
        <P>
          En <Ext href="https://docs.ethers.org/v6/api/utils/errors/">ethers v6</Ext>, una llamada
          fallida lanza un <C>CallExceptionError</C>: compruébalo con{" "}
          <C>isCallException(err)</C> y después lee <C>err.data</C> (los datos de revert en
          bruto), <C>err.reason</C> y <C>err.revert</C> (nombre, firma y argumentos cuando ethers
          pudo decodificarlo). Para tus propios errores,{" "}
          <C>contract.interface.parseError(err.data)</C> devuelve un <C>ErrorDescription</C>, o{" "}
          <C>null</C> cuando ningún error del ABI coincide.
        </P>
        <P>
          Con <Ext href="https://getfoundry.sh/cast/overview">Foundry</Ext>,{" "}
          <C>cast decode-error</C> decodifica los datos de error; pasa la firma con{" "}
          <C>--sig</C>; si no, prueba con una caché local y una base de datos pública de firmas.{" "}
          <C>cast run</C> repite localmente una transacción minada e imprime su traza:
        </P>
        <Pre label="Shell (Foundry)">{`
cast decode-error --sig "InsufficientBalance(uint256,uint256)" \\
  0xcf479181000000000000000000000000000000000000000000000000000000000000006400000000000000000000000000000000000000000000000000000000000000fa

cast run $TX_HASH --rpc-url $RPC_URL
`}</Pre>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo decodifico un motivo de revert a partir de los datos del error?",
      answer:
        "Mira los 4 primeros bytes. 0x08c379a0 es Error(string) y el resto es un mensaje codificado en ABI; 0x4e487b71 es Panic(uint256) con un código; cualquier otra cosa es un error personalizado que necesita su firma o su ABI. Pega el hex en el decodificador de arriba para obtener el mensaje, el significado del panic o el error personalizado decodificado.",
    },
    {
      question: "¿Qué significa 0x08c379a0?",
      answer:
        "Es el selector de Error(string), los 4 primeros bytes de keccak256(\"Error(string)\"). Solidity lo devuelve con require(condition, \"message\") y revert(\"message\"), seguido del mensaje codificado en ABI: un offset, una longitud y los bytes UTF-8.",
    },
    {
      question: "¿Qué es el código de panic 0x11 en Solidity?",
      answer:
        "Panic(0x11) significa que una operación aritmética produjo overflow o underflow fuera de un bloque unchecked, por ejemplo al restar de un saldo una cantidad mayor. Desde Solidity 0.8.0 la aritmética se comprueba por defecto, así que la transacción se revierte en lugar de dar la vuelta. Comprueba los valores implicados y revierte con un error claro antes de la operación.",
    },
    {
      question: "¿Cómo obtengo el motivo del revert de una transacción fallida?",
      answer:
        "Los recibos no guardan los datos de revert, así que hay que repetir la transacción. Pega el hash y una URL RPC en el modo de transacción del decodificador: repite la llamada con eth_call sobre el estado del bloque anterior y decodifica el resultado. Si el fallo dependía de transacciones anteriores del mismo bloque, usa una traza (debug_traceTransaction o cast run).",
    },
    {
      question: "¿Cómo decodifico un error personalizado de Solidity?",
      answer:
        "Necesitas la firma del error. Pégala, por ejemplo error InsufficientBalance(uint256 available, uint256 required), o el ABI del contrato en el campo opcional, y el decodificador muestra el nombre del error y sus argumentos. Sin ella solo obtienes el selector de 4 bytes, que puedes buscar en una base de datos de firmas o comparar con el código fuente verificado.",
    },
    {
      question: "¿Por qué 'execution reverted' no muestra ningún motivo?",
      answer:
        "Puede que el contrato se revirtiera sin datos: revert(), require(condition) sin mensaje, un fallo por falta de gas o un opcode inválido en compiladores antiguos. Algunos proveedores RPC también eliminan los datos de error de las respuestas de eth_call. Prueba otro proveedor o traza la transacción para ver qué llamada falló.",
    },
  ],
};
