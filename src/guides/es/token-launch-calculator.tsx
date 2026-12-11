import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/token-launch-calculator-guide.test.tsx
// against the rendered tool. All supplies, ETH amounts and prices are example inputs.
const exampleRows = [
  ["1,000,000,000", "30", "10", "300,000,000", "0.0000000333", "10.00", "33.33", "20.0000"],
  ["100,000,000", "40", "75", "40,000,000", "0.0000018750", "75.00", "187.50", "150.0000"],
  ["1,000,000", "35", "10", "350,000", "0.0000285714", "10.00", "28.57", "20.0000"],
].map((row) => row.map((cell, index) => (index < 3 ? cell : <C key={index}>{cell}</C>)));

export const guide: ToolGuide = {
  heading: "Calculadora de lanzamiento de token: precio inicial, market cap y FDV",
  features: [
    "Tokens para el pool de liquidez a partir del suministro total y la asignación",
    "Precio inicial por token a partir del ETH y los tokens del pool",
    "Market cap inicial y valor totalmente diluido en ETH",
    "Valor total de la posición de liquidez inicial",
    "Barra de distribución de tokens para la asignación al pool, con un aviso fuera de 0-100 %",
    "Precio objetivo opcional, con el ETH necesario para que el pool empiece en él",
  ],
  body: (
    <>
      <Section title="Planifica las cifras del lanzamiento de un token">
        <P>
          Rellena los campos y pulsa <strong>Calcular métricas del lanzamiento</strong>:
        </P>
        <List>
          <Item>
            <strong>Suministro total de tokens</strong>: todos los tokens que existirán jamás.
          </Item>
          <Item>
            <strong>Asignación al pool de liquidez (%)</strong>: la parte del suministro que va
            al pool. En cuanto la escribes, una barra de <strong>Distribución de tokens</strong>{" "}
            muestra el reparto, por ejemplo <C>Pool de liquidez: 30%</C> y{" "}
            <C>Restante: 70.0%</C>.
          </Item>
          <Item>
            <strong>Cantidad de ETH para la liquidez</strong>: el ETH que emparejas con esos
            tokens.
          </Item>
          <Item>
            <strong>Precio inicial deseado (ETH por token)</strong>: opcional, consulta la nota de
            abajo.
          </Item>
        </List>
        <P>
          Los resultados son <strong>Tokens para el pool de liquidez</strong>,{" "}
          <strong>Precio real por token (ETH)</strong>, <strong>Market cap inicial (ETH)</strong>,{" "}
          <strong>Valor totalmente diluido (ETH)</strong> y{" "}
          <strong>Valor del LP token (ETH)</strong>, seguidos de las fórmulas usadas y una breve
          lista de verificación del lanzamiento. Los resultados no se actualizan cuando editas un
          campo; vuelve a pulsar el botón. <strong>Restablecer la calculadora</strong> lo borra
          todo. Todos los valores están en ETH: la herramienta no consulta el precio de ETH y se
          ejecuta en tu navegador sin ninguna petición de red.
        </P>
        <SubSection title="El precio deseado es opcional">
          <P>
            Puedes dejar vacío <strong>Precio inicial deseado</strong>; los resultados no dependen
            de él. El precio que obtienes es siempre la cantidad de ETH dividida entre los tokens
            del pool. Cuando introduces un precio objetivo, los resultados también muestran{" "}
            <strong>ETH necesario para el precio deseado</strong>, calculado hacia atrás como{" "}
            <C>ETH = target price × tokens for pool</C>. Por ejemplo, 300,000,000 tokens en el pool
            a 0.00000005 ETH necesitan <C>15.0000</C> ETH, e introducir 15 ETH muestra un precio de{" "}
            <C>0.0000000500</C>. Un objetivo cero o negativo muestra{" "}
            <C>El precio inicial deseado debe ser un número positivo. Los demás resultados no dependen de él.</C>{" "}
            y el resto de resultados se mantiene.
          </P>
        </SubSection>
      </Section>

      <Section title="Cómo se calcula cada cifra">
        <Pre label="Fórmulas">{`
tokensForPool = totalSupply × allocation% / 100
price         = ethAmount / tokensForPool
marketCap     = tokensForPool × price        (always equals ethAmount)
FDV           = totalSupply × price          (equals ethAmount × 100 / allocation%)
lpValue       = ethAmount × 2
`}</Pre>
        <SubSection title="Ejemplos prácticos">
          <Table
            head={["Suministro", "% del pool", "ETH", "Tokens del pool", "Precio (ETH)", "Market cap", "FDV", "Valor LP"]}
            rows={exampleRows}
          />
        </SubSection>
      </Section>

      <Section title="Qué suponen los resultados">
        <List>
          <Item>
            <strong>Solo circulan los tokens del pool.</strong> El market cap cuenta únicamente
            los tokens del pool, así que siempre es igual al ETH que añades. Si en el lanzamiento
            se desbloquean tokens del equipo, de la venta o de un airdrop, el suministro
            circulante real y el market cap son mayores.
          </Item>
          <Item>
            <strong>El FDV escala con la asignación.</strong> El FDV es la cantidad de ETH por 100
            dividida entre el porcentaje del pool: con un 30 % en el pool es 3,33 veces el ETH, y
            con un 100 % es igual al market cap. Una parte pequeña en el pool da un FDV alto con
            poca liquidez.
          </Item>
          <Item>
            <strong>El valor LP es el doble del ETH.</strong> Al precio inicial, el lado de tokens
            del pool vale lo mismo que el lado de ETH. Cuando empieza el trading, el valor de la
            posición se mueve con el precio, y un pool con poco ETH se mueve mucho con cada
            operación. La{" "}
            <ToolLink id="uniswap-price-calculator" locale="es">calculadora de precios de Uniswap</ToolLink>{" "}
            muestra el impacto en el precio de una operación concreta sobre estas reservas.
          </Item>
          <Item>
            <strong>Un pool de producto constante y rango completo.</strong> El precio como ETH ÷
            tokens vale para un pool al estilo de Uniswap V2. En un pool V3 o V4, el creador fija
            directamente el precio inicial, y una posición concentrada no necesita que los dos
            lados estén en esta proporción.
          </Item>
        </List>
        <P>
          La herramienta solo hace aritmética. No dice si un suministro, una asignación o un
          precio tienen sentido para un proyecto.
        </P>
      </Section>

      <Section title="Precisión y límites de entrada">
        <List>
          <Item>
            <strong>El precio tiene 10 decimales.</strong> Los tokens muy baratos se redondean a
            cero: con un suministro de 1,000,000,000,000, un 50 % en el pool y 1 ETH, el precio
            muestra <C>0.0000000000</C>, mientras que el market cap (<C>1.00</C>) y el FDV{" "}
            (<C>2.00</C>) siguen siendo correctos. Divide tú mismo el ETH entre los tokens del pool
            para obtener más dígitos.
          </Item>
          <Item>
            <strong>Los tokens del pool usan el formato numérico de tu navegador</strong> con
            hasta 3 decimales: el 33,3333 % de 1,000 muestra <C>333.333</C>.
          </Item>
          <Item>
            <strong>La asignación debe ser mayor que 0 y como máximo 100.</strong> Si no, no
            aparece ningún resultado y la barra de distribución muestra{" "}
            <C>La asignación al pool de liquidez debe ser mayor que 0% y como máximo 100%. La barra se limita a 0-100%.</C>{" "}
            La propia barra se limita a ese rango, así que un 101 % se dibuja como{" "}
            <C>Pool de liquidez: 100%</C> y <C>Restante: 0.0%</C>, nunca con un resto negativo. El
            suministro y el ETH deben ser positivos; si no, no aparece ningún resultado.
          </Item>
        </List>
      </Section>

      <Section title="Del plan al pool">
        <P>
          En un exchange al estilo de{" "}
          <Ext href="https://docs.uniswap.org/contracts/v2/concepts/protocol-overview/how-uniswap-works">
            Uniswap V2
          </Ext>
          , quien añade la primera liquidez a un par nuevo fija su precio, como la proporción
          entre las dos cantidades depositadas. Si el par ya existe con reservas, el router añade
          la liquidez a la proporción existente. El primer depósito acuña{" "}
          <C>sqrt(amount0 × amount1) - 1000</C> LP tokens; las 1,000 unidades de{" "}
          <C>MINIMUM_LIQUIDITY</C> quedan bloqueadas para siempre.
        </P>
        <P>
          Los contratos reciben las cantidades de tokens como enteros en bruto, así que 300,000,000
          tokens con 18 decimales son <C>300000000</C> seguido de 18 ceros. El{" "}
          <ToolLink id="token-decimals-converter" locale="es">convertidor de decimales de token</ToolLink>{" "}
          hace esa conversión, y el{" "}
          <ToolLink id="gas-estimator" locale="es">estimador de precio de gas</ToolLink> te ayuda a
          presupuestar el ETH para las transacciones de despliegue y de liquidez.
        </P>
        <P>
          Para más, consulta{" "}
          <PageLink href="/?category=web3" locale="es">todas las herramientas para desarrolladores Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo se fija el precio inicial de un token en un pool de liquidez?",
      answer:
        "En un pool de producto constante como Uniswap V2, lo fija la primera liquidez: el precio es el ETH depositado dividido entre los tokens depositados. 10 ETH con 300,000,000 tokens dan unos 0.0000000333 ETH por token.",
    },
    {
      question: "¿Por qué el market cap inicial es siempre igual a la cantidad de ETH?",
      answer:
        "La calculadora supone que en el lanzamiento solo circulan los tokens del pool. El market cap es esos tokens por el precio, y el precio es el ETH dividido entre esos mismos tokens, así que el resultado es la cantidad de ETH. Si en el lanzamiento se desbloquean otros tokens, el market cap real es mayor.",
    },
    {
      question: "¿Qué diferencia hay aquí entre market cap y FDV?",
      answer:
        "El market cap cuenta solo los tokens del pool; el valor totalmente diluido cuenta todo el suministro al mismo precio. Con un 30 % del suministro en el pool, el FDV es 100 / 30, es decir, unas 3,33 veces el market cap.",
    },
    {
      question: "¿El precio inicial deseado cambia los resultados?",
      answer:
        "No. Es opcional, y el precio mostrado es siempre la cantidad de ETH dividida entre los tokens del pool. Si introduces uno, la calculadora también muestra el ETH necesario para empezar a ese precio, que es el precio objetivo por los tokens del pool: 300,000,000 tokens en el pool a 0.00000005 ETH necesitan 15 ETH.",
    },
  ],
};
