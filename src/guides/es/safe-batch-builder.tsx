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

// The JSON, calldata and messages below are asserted in
// src/tools/__tests__/safe-batch-builder-guide.test.tsx (clock fixed at
// 1767225600000 ms). The file format, checksum and import behaviour of Safe's
// Transaction Builder are taken from its source, safe-global/safe-react-apps
// (apps/tx-builder).

const exampleJson = `
{
  "version": "1.0",
  "chainId": "1",
  "createdAt": 1767225600000,
  "meta": {
    "name": "Custom Transaction Batch",
    "description": "Generated with BUIDL NOW Safe Batch Builder",
    "txBuilderVersion": "1.18.3",
    "createdFromSafeAddress": "",
    "createdFromOwnerAddress": "",
    "checksum": "0x009e1a59f36dd7f74512f4881e2511761fd94daed40b4312c6fde319c3f4369b"
  },
  "transactions": [
    {
      "to": "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
      "value": "10000000000000000",
      "data": "0x",
      "contractMethod": null,
      "contractInputsValues": null
    },
    {
      "to": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      "value": "0",
      "data": "0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
      "contractMethod": null,
      "contractInputsValues": null
    }
  ]
}
`;

export const guide: ToolGuide = {
  heading: "Constructor de transacciones por lotes de Safe",
  features: [
    "Cualquier número de transacciones, cada una con una dirección de destino, un valor en wei y calldata en hex",
    "Selector de red para el chainId, o cualquier chain ID personalizado",
    "Archivo de batch en el formato del Safe Transaction Builder, con el mismo meta.checksum que escribe la app",
    "Descárgalo como archivo .json para soltarlo en el Transaction Builder, o copia el JSON",
    "Comprueba cada dirección, valor y calldata antes de generar",
  ],
  body: (
    <>
      <Section title="Crea un batch de transacciones de Safe">
        <P>
          Elige la <strong>Red</strong> de tu Safe (u{" "}
          <strong>Otra (introducir chain ID)</strong> para escribir un{" "}
          <strong>Chain ID</strong>). Cada tarjeta es una transacción: rellena{" "}
          <strong>Dirección de destino</strong>, <strong>Valor (en Wei)</strong> y{" "}
          <strong>Datos (Hex)</strong>, y pulsa <strong>+ Añadir transacción</strong> para la
          siguiente (<strong>Eliminar</strong> borra una tarjeta cuando hay más de una). Pulsa{" "}
          <strong>Generar batch</strong> para obtener la <strong>Salida JSON del batch</strong>.
        </P>
        <P>
          La salida es un archivo de batch para la app{" "}
          <Ext href="https://github.com/safe-global/safe-react-apps/tree/main/apps/tx-builder">Transaction Builder</Ext>{" "}
          de Safe. El Transaction Builder importa archivos, no texto pegado: pulsa{" "}
          <strong>Descargar archivo JSON</strong> para guardarlo como <C>safe-batch-1.json</C>{" "}
          (el número es el chain ID), abre el Transaction Builder en tu Safe y arrastra y suelta
          el archivo sobre él, o haz clic en su zona de carga para elegir el archivo. Después la
          Safe propone todas las transacciones como una sola transacción multisig que los
          owners firman una vez. Si cualquier llamada del batch se revierte, se revierte el batch
          entero.
        </P>
        <P>
          La herramienta funciona en tu navegador y no hace ninguna petición de red. No se
          conecta a tu Safe ni a ninguna wallet, y no comprueba que el calldata haga lo que
          pretendes.
        </P>
      </Section>

      <Section title="Ejemplo completo: envía ETH y USDC en un solo batch">
        <P>
          Red Ethereum (chain ID 1). La transacción 1 envía 0,01 ETH (
          <C>10000000000000000</C> wei) con los datos vacíos. La transacción 2 llama al USDC de
          mainnet con valor <C>0</C> y el calldata de{" "}
          <C>transfer(0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC, 1000000)</C>, que es 1 USDC
          porque USDC tiene 6 decimales. Los dos destinatarios son cuentas de prueba públicas de
          Hardhat/Anvil.
        </P>
        <Pre label="Salida JSON del batch">{exampleJson}</Pre>
        <P>
          El calldata es el selector <C>0xa9059cbb</C> seguido del destinatario y la cantidad,
          cada uno rellenado hasta 32 bytes. <C>createdAt</C> es el momento en que pulsaste{" "}
          <strong>Generar batch</strong>, en milisegundos, así que el checksum cambia cada vez
          que generas.
        </P>
      </Section>

      <Section title="El formato del archivo de batch">
        <Table
          head={["Campo", "Lo que escribe la herramienta", "Notas"]}
          rows={[
            [<C key="f">version</C>, <C key="w">&quot;1.0&quot;</C>, "Versión del formato del archivo de batch"],
            [<C key="f">chainId</C>, "La red seleccionada, como cadena de texto", "Chain ID en decimal"],
            [<C key="f">createdAt</C>, "La hora actual en ms", "Informativo"],
            [<C key="f">meta.txBuilderVersion</C>, <C key="w">&quot;1.18.3&quot;</C>, "La versión del Transaction Builder cuyo formato sigue"],
            [<C key="f">meta.createdFrom…Address</C>, <C key="w">&quot;&quot;</C>, "La herramienta no conoce tu Safe ni tu owner"],
            [<C key="f">meta.checksum</C>, "keccak256 del batch", "Ver más abajo"],
            [<C key="f">transactions[].to</C>, "Tu dirección, tal como la escribiste", "Con checksum o toda en minúsculas"],
            [<C key="f">transactions[].value</C>, "Tu valor, como cadena de texto", "Wei, como número entero"],
            [<C key="f">transactions[].data</C>, "Tu calldata", <><C>0x</C> para una transferencia simple</>],
            [<C key="f">contractMethod</C>, <C key="w">null</C>, "La herramienta no admite un ABI"],
          ]}
        />
        <P>
          No hay campo <C>operation</C>: el formato no lo tiene, y el Transaction Builder propone
          cada entrada como una llamada normal.
        </P>
        <SubSection title="El checksum">
          <P>
            Al importar, el Transaction Builder vuelve a calcular <C>meta.checksum</C> y, si falta
            o no coincide, avisa de que el batch contiene propiedades modificadas. La herramienta
            lo calcula exactamente igual que el <C>checksum.ts</C> de la app: el batch sin{" "}
            <C>meta.checksum</C> y con <C>meta.name</C> a <C>null</C> se serializa con las claves
            ordenadas, y el checksum es el hash keccak256 de esa cadena. La batería de tests
            compara la implementación con el fixture de checksum de los propios tests de la app.
            Como <C>meta.name</C> queda excluido, puedes renombrar el batch en el archivo sin que
            aparezca el aviso; cambiar cualquier otro valor lo provoca.
          </P>
        </SubSection>
        <SubSection title="Elige la red correcta">
          <P>
            El Transaction Builder compara <C>chainId</C> con la red de la Safe abierta y avisa de
            que el batch es de otra cadena cuando no coinciden. La lista incluye redes como{" "}
            <C>10</C> (OP Mainnet), <C>137</C> (Polygon), <C>8453</C> (Base), <C>42161</C>{" "}
            (Arbitrum One) y <C>11155111</C> (Sepolia); cualquier otro chain ID se puede escribir
            como número entero positivo.
          </P>
        </SubSection>
      </Section>

      <Section title="Validación y errores habituales">
        <Table
          head={["Mensaje", "Causa"]}
          rows={[
            ["Todas las transacciones deben tener una dirección 'to'", "Una tarjeta tiene vacía la Dirección de destino."],
            [<C key="m">Dirección no válida: 0x1234</C>, "No es 0x más 40 caracteres hex, o es una dirección con mayúsculas y minúsculas mezcladas y un checksum incorrecto."],
            [<C key="m">Valor no válido: 0.5</C>, "El valor no es un número entero de wei (tampoco 1e18, -1 o 1,000)."],
            [<C key="m">Los datos deben ser 0x seguido de un número par de dígitos hex: 0xzz</C>, "El calldata no es hex, le falta 0x o tiene una longitud impar."],
            [<C key="m">Chain ID no válido: 0. Introduce un número entero positivo, p. ej. 11155111</C>, "El chain ID personalizado está vacío, es cero o no es un número entero."],
          ]}
        />
        <List>
          <Item>
            <strong>Valor en ETH en lugar de wei.</strong> El valor va en wei. El{" "}
            <ToolLink id="eth-unit-converter" locale="es">
              convertidor de unidades ETH
            </ToolLink>{" "}
            convierte 0,01 ETH en <C>10000000000000000</C>.
          </Item>
          <Item>
            <strong>Cantidades de tokens sin decimales.</strong> Las cantidades de tokens van
            dentro del calldata, en la unidad más pequeña del token: 1 USDC es <C>1000000</C>, 1
            DAI es <C>1000000000000000000</C>. El{" "}
            <ToolLink id="token-decimals-converter" locale="es">
              convertidor de decimales de token
            </ToolLink>{" "}
            hace la conversión.
          </Item>
          <Item>
            <strong>Calldata que es hex válido pero incorrecto.</strong> La herramienta comprueba
            la forma, no el significado. Construye el calldata a partir del{" "}
            <ToolLink id="function-selector" locale="es">
              selector de función
            </ToolLink>{" "}
            más los argumentos{" "}
            <ToolLink id="abi-encoder" locale="es">
              codificados en ABI
            </ToolLink>
            , y compruébalo con el{" "}
            <ToolLink id="method-id-finder" locale="es">
              buscador de method ID
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Enviar ETH a un contrato de token.</strong> Una transferencia de tokens tiene
            valor <C>0</C>; el valor en ETH solo va en las transacciones que deben recibir ETH.
          </Item>
        </List>
      </Section>

      <Section title="Crea el mismo batch en código">
        <P>viem construye el calldata que la herramienta espera en el campo data:</P>
        <Pre label="TypeScript (viem)">{`
import { encodeFunctionData, erc20Abi, parseEther } from "viem";

const transactions = [
  { to: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", value: parseEther("0.01").toString(), data: "0x" },
  {
    to: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
    value: "0",
    data: encodeFunctionData({
      abi: erc20Abi,
      functionName: "transfer",
      args: ["0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", 1_000_000n],
    }),
  },
];
`}</Pre>
        <P>
          Dentro de una Safe App, el <C>sdk.txs.send({"{ txs }"})</C> del Safe Apps SDK propone un
          array así como un solo batch; es lo que llama el Transaction Builder después de
          importar. Para flujos de gobernanza con retraso, consulta el{" "}
          <ToolLink id="timelock-transaction-builder" locale="es">
            constructor de transacciones Timelock
          </ToolLink>
          . Tienes más herramientas en las{" "}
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
      question: "¿Cómo importo un batch en el Safe Transaction Builder?",
      answer:
        "Elige la red de tu Safe, genera el batch y pulsa Descargar archivo JSON. Abre la app Transaction Builder en tu Safe y arrastra y suelta el archivo sobre ella, o haz clic en la zona de carga para elegir el archivo. Revisa las transacciones listadas, crea el batch y haz que los owners lo firmen.",
    },
    {
      question: "¿Por qué el Transaction Builder avisa de propiedades modificadas o de otra cadena?",
      answer:
        "El aviso de propiedades modificadas significa que meta.checksum no coincide con el archivo, lo que ocurre cuando el archivo se editó después de generarlo (renombrar meta.name es la excepción). El aviso de cadena aparece cuando chainId no coincide con la red de la Safe; vuelve a generarlo con la red correcta.",
    },
    {
      question: "¿El valor va en ETH o en wei?",
      answer:
        "En wei, como número entero escrito como cadena decimal. 0,01 ETH son 10000000000000000. Las cantidades de tokens no se indican aquí: forman parte del calldata, en la unidad más pequeña del token.",
    },
    {
      question: "¿Puedo hacer un DelegateCall con el Transaction Builder?",
      answer:
        "No. Su formato de archivo de batch no tiene campo operation y cada entrada se propone como una llamada normal, así que esta herramienta no tiene opción de DelegateCall. Los delegatecalls ejecutan código con el propio storage de la Safe y pueden cambiar sus owners; úsalos solo con contratos auditados y un flujo pensado para ellos.",
    },
    {
      question: "¿Qué pasa si falla una transacción de un batch de Safe?",
      answer:
        "El batch se ejecuta a través del MultiSend de Safe, que revierte todas las transacciones si cualquiera de ellas falla. Nada del batch surte efecto, aunque quien lo ejecuta sigue pagando el gas.",
    },
  ],
};
