import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/gas-estimator-guide.test.tsx against
// the rendered tool, with the ETH amounts cross-checked against viem's parseGwei and formatEther.
// ETH prices here are example inputs, not market data.
const exampleRows = [
  ["Transferencia de ETH (21,000)", "20", "$2,500", "420,000", "0.00042", "$1.05"],
  ["Transferencia ERC20 (65,000)", "50", "$2,500", "3,250,000", "0.00325", "$8.13"],
  ["Swap en DEX (150,000)", "100", "$2,500", "15,000,000", "0.015", "$37.50"],
  ["Interacción con contrato (200,000)", "30", "$2,000", "6,000,000", "0.006", "$12.00"],
].map(([type, gwei, price, totalGwei, totalEth, totalUsd]) => [
  type,
  gwei,
  price,
  <C key="g">{totalGwei}</C>,
  <C key="e">{totalEth}</C>,
  <C key="u">{totalUsd}</C>,
]);

export const guide: ToolGuide = {
  heading: "Calculadora de comisiones de gas de Ethereum",
  features: [
    "Comisión de la transacción en gwei, ETH y USD a partir del límite de gas, el precio del gas y el precio de ETH",
    "Límites de gas predefinidos para transferencias de ETH, transferencias ERC-20, swaps en DEX, transferencias de NFT y llamadas a contratos",
    "Precios de gas predefinidos de 10, 20, 50 y 100 gwei",
    "Límite de gas personalizado opcional",
    "Cálculo exacto con bigint, para que las comisiones diminutas de L2 nunca aparezcan como cero",
    "Los resultados se actualizan mientras escribes",
  ],
  body: (
    <>
      <Section title="Estima la comisión de una transacción">
        <P>Elige un tipo de transacción, introduce un precio del gas y un precio de ETH, y lee el resultado:</P>
        <List ordered>
          <Item>
            <strong>Tipo de transacción</strong> fija un límite de gas típico:{" "}
            <strong>Transferencia de ETH</strong> 21,000, <strong>Transferencia ERC20</strong>{" "}
            65,000, <strong>Transferencia de NFT</strong> 100,000, <strong>Swap en DEX</strong>{" "}
            150,000 e <strong>Interacción con contrato</strong> 200,000.
          </Item>
          <Item>
            <strong>Precio del gas (Gwei)</strong> es el precio por unidad de gas. Los botones que
            hay debajo rellenan <strong>Bajo</strong> (10), <strong>Medio</strong> (20),{" "}
            <strong>Alto</strong> (50) o <strong>Muy alto</strong> (100).
          </Item>
          <Item>
            <strong>Precio de ETH (USD)</strong> convierte la comisión a dólares.
          </Item>
          <Item>
            <strong>Límite de gas personalizado (opcional)</strong> sustituye el límite
            predefinido cuando conoces la cifra real, por ejemplo de <C>eth_estimateGas</C> o de una
            transacción anterior. Su placeholder muestra el valor predefinido que sustituye, como{" "}
            <C>Predeterminado: 21,000</C>.
          </Item>
        </List>
        <P>
          <strong>Límite de gas</strong>, <strong>Total Gwei</strong>, <strong>Total ETH</strong>{" "}
          y <strong>Total USD</strong> se actualizan mientras escribes.{" "}
          <strong>Restablecer</strong> vuelve a una transferencia de ETH a 20 gwei y $2,500 sin
          límite personalizado.
        </P>
        <P>
          La herramienta no consulta nada. El precio del gas y el precio de ETH son números que
          escribes tú, y los valores iniciales de 20 gwei y $2,500 son solo valores por defecto,
          no datos actuales de la red ni del mercado. El cálculo se hace en tu navegador sin
          ninguna petición de red.
        </P>
      </Section>

      <Section title="Cómo se calcula la comisión">
        <Pre label="Fórmula">{`
fee (gwei) = gas limit × gas price (gwei)
fee (ETH)  = fee (gwei) ÷ 10^9
fee (USD)  = fee (ETH) × ETH price
`}</Pre>
        <SubSection title="Ejemplos resueltos">
          <P>Con estas entradas de ejemplo, la herramienta muestra:</P>
          <Table
            head={["Tipo de transacción", "Gwei", "Precio de ETH", "Total Gwei", "Total ETH", "Total USD"]}
            rows={exampleRows}
          />
          <P>
            Una transferencia simple de ETH a 20 gwei cuesta 420,000 gwei, o 0.00042 ETH, valga lo
            que valga ETH. Solo la columna en dólares depende del precio de ETH que introduzcas.
          </P>
        </SubSection>
      </Section>

      <Section title="El precio del gas con EIP-1559">
        <P>
          Desde <Ext href="https://eips.ethereum.org/EIPS/eip-1559">EIP-1559</Ext>, una
          transacción no fija un único precio del gas. Fija un <C>maxFeePerGas</C> y un{" "}
          <C>maxPriorityFeePerGas</C>, y el precio por unidad de gas que paga realmente es la base
          fee del bloque más la priority fee (la propina), nunca más que <C>maxFeePerGas</C>. La
          base fee se quema y la propina va al proponente del bloque.
        </P>
        <P>
          Esta herramienta tiene un único campo <strong>Precio del gas (Gwei)</strong>. Para
          estimar lo que costará una transacción, introduce la base fee más la propina que piensas
          pagar. Para ver lo máximo que puede costar, introduce tu <C>maxFeePerGas</C>. La{" "}
          <Ext href="https://ethereum.org/en/developers/docs/gas/">página sobre gas de ethereum.org</Ext>{" "}
          explica el mercado de comisiones con más detalle.
        </P>
        <SubSection title="Límite de gas frente a gas usado">
          <P>
            Pagas por el gas que la transacción usa realmente, no por su límite; la parte no usada
            no se cobra. El límite solo pone un tope a lo que se puede gastar, y una transacción
            que se queda sin gas se revierte y aun así paga el gas que ha usado. La herramienta
            multiplica por el límite, así que con un límite personalizado generoso muestra una cota
            superior en lugar de la comisión probable.
          </P>
          <P>
            Solo los 21,000 de gas de una transferencia simple de ETH a una dirección sin código son
            fijos. Los demás valores predefinidos son valores típicos aproximados: una transferencia
            ERC-20, un swap o una transferencia de NFT reales usan más o menos según el contrato, la
            ruta y el estado del almacenamiento. Escribir un slot de almacenamiento que estaba a
            cero, como en una primera transferencia a un nuevo holder, cuesta más que actualizar uno
            que ya tiene un valor.
          </P>
        </SubSection>
      </Section>

      <Section title="Precisión y límites">
        <List>
          <Item>
            <strong>Todos los totales salen de la comisión exacta en wei.</strong> La herramienta
            multiplica el límite de gas por el precio del gas como wei en <C>bigint</C>, igual que{" "}
            <C>parseGwei</C> de viem, y solo redondea al formatear un número para mostrarlo. Por eso
            los totales en ETH y USD siempre describen la misma cantidad: a 0.5 gwei una
            transferencia muestra <C>0.0000105</C> ETH, y a $2,500 eso son $0.02625, que se muestran
            como <C>$0.03</C>.
          </Item>
          <Item>
            <strong>Total ETH es exacto.</strong> Muestra todos los dígitos hasta el wei, así que
            los precios de gas muy bajos, habituales en L2, nunca desaparecen al redondear: una
            transferencia a 0.1 gwei son 2,100 gwei y muestra <C>0.0000021</C> ETH, y a 0.001 gwei
            muestra <C>0.000000021</C> ETH.
          </Item>
          <Item>
            <strong>Total USD se redondea al céntimo, o a 3 cifras significativas por debajo de un
            céntimo.</strong> La transferencia a 0.1 gwei con ETH a $2,000 muestra <C>$0.0042</C> en
            lugar de $0.00, y la transferencia a 0.001 gwei con ETH a $2,500 muestra{" "}
            <C>$0.0000525</C>. Las cantidades de un céntimo o más se redondean a dos decimales, con
            las mitades hacia arriba.
          </Item>
          <Item>
            <strong>Total Gwei conserva todos los decimales</strong>, con separadores de miles en el
            formato numérico de tu navegador: 0.123456 gwei × 21,000 muestra <C>2,592.576</C> en
            inglés. Los precios de gas con más de 9 decimales se redondean al wei más cercano, como
            hace <C>parseGwei</C>.
          </Item>
          <Item>
            <strong>Los límites de gas personalizados son números enteros.</strong> Los decimales se
            descartan (<C>21000.9</C> se usa como 21,000), y un valor vacío, cero o negativo vuelve
            al valor predefinido.
          </Item>
          <Item>
            <strong>Los precios vacíos cuentan como cero.</strong> Si borras el precio del gas o el
            precio de ETH, el total es 0 en lugar de un error. Los precios negativos o mal formados
            también cuentan como cero.
          </Item>
          <Item>
            <strong>No se incluyen las comisiones de datos de L1.</strong> Los rollups como
            Optimism, Arbitrum o Base también cobran por publicar los datos de la transacción en
            Ethereum, además del gas de ejecución en L2. La herramienta solo calcula gas por precio
            del gas.
          </Item>
        </List>
      </Section>

      <Section title="Obtén valores reales en código">
        <P>
          Para una estimación exacta, pide a un nodo el gas que necesita una llamada y las
          sugerencias de comisión actuales. Con{" "}
          <Ext href="https://viem.sh/docs/actions/public/estimateFeesPerGas">viem</Ext>:
        </P>
        <Pre label="TypeScript (viem)">{`
import { formatEther } from "viem";

const gas = await client.estimateGas({ account, to, value, data });
const { maxFeePerGas, maxPriorityFeePerGas } = await client.estimateFeesPerGas();

// Upper bound for the fee, in ETH
formatEther(gas * maxFeePerGas);
`}</Pre>
        <P>
          Con Foundry, <C>cast gas-price</C> y <C>cast base-fee</C> leen los precios actuales, y{" "}
          <C>cast estimate</C> devuelve el gas que usaría una llamada. Pega esos números en la
          herramienta para convertirlos a ETH y USD.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            Convierte un precio del gas o una comisión entre wei, gwei y ETH con el{" "}
            <ToolLink id="eth-unit-converter" locale="es">conversor de unidades de ETH</ToolLink>.
          </Item>
          <Item>
            Lee los campos de límite de gas y comisión de una transacción firmada con el{" "}
            <ToolLink id="transaction-decoder" locale="es">decodificador de transacciones</ToolLink>.
          </Item>
        </List>
        <P>
          Para más, consulta{" "}
          <PageLink href="/?category=web3" locale="es">todas las herramientas para desarrolladores Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo se calcula la comisión de una transacción de Ethereum?",
      answer:
        "Multiplica el gas que usa la transacción por el precio por unidad de gas. A 20 gwei, una transferencia simple de ETH de 21,000 de gas cuesta 420,000 gwei, que son 0.00042 ETH. Con EIP-1559, el precio por unidad de gas es la base fee más la priority fee.",
    },
    {
      question: "¿Cuánto gas usa una transferencia de ETH?",
      answer:
        "Una transferencia simple de ETH a una dirección sin código usa exactamente 21,000 de gas. Las transferencias a contratos, las transferencias ERC-20 y los swaps usan más, y la cantidad depende del contrato.",
    },
    {
      question: "¿Este estimador de gas usa precios del gas o de ETH en tiempo real?",
      answer:
        "No. El precio del gas y el precio de ETH los escribes tú; los valores por defecto de 20 gwei y 2,500 USD son solo valores iniciales. La herramienta no hace ninguna petición de red.",
    },
    {
      question: "¿Pago por todo el límite de gas?",
      answer:
        "No. Pagas por el gas realmente usado, y el resto del límite no se cobra. Si una transacción se queda sin gas, se revierte y aun así paga el gas que ha consumido.",
    },
  ],
};
