import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/uniswap-price-calculator-guide.test.tsx:
// the swap results against the rendered tool and the Uniswap V2 getAmountOut integer formula,
// the sqrtPriceX96 and tick values against the Uniswap V3 price formulas.
const feeRows = [
  ["0.01%", "998.901199", "0.100000", "0.0999"],
  ["0.05%", "998.501997", "0.500000", "0.0999"],
  ["0.3%", "996.006981", "3.000000", "0.0996"],
  ["1.0%", "989.020869", "10.000000", "0.0989"],
].map(([tier, out, fee, impact]) => [
  tier,
  <C key="o">{out}</C>,
  <C key="f">{fee}</C>,
  <C key="i">{impact}</C>,
]);

export const guide: ToolGuide = {
  heading: "Calculadora de precio de swap e impacto en el precio de Uniswap V2",
  features: [
    "Salida del swap a partir de las reservas del pool con la fórmula de producto constante de Uniswap V2 (x * y = k)",
    "Precio spot (medio) de token1 en token0",
    "Comisión e impacto en el precio mostrados como valores separados",
    "Pérdida impermanente por el movimiento de precio que provoca la operación",
    "Niveles de comisión de 0,01 %, 0,05 %, 0,3 % y 1 %, todos aplicados a la fórmula de V2",
  ],
  body: (
    <>
      <Section title="Calcula un swap a partir de las reservas del pool">
        <P>
          Introduce la <strong>Reserva Token0</strong> y la <strong>Reserva Token1</strong> del
          pool y la <strong>Cantidad de entrada (Token0)</strong> que quieres vender, elige una{" "}
          <strong>Comisión del pool</strong> (0.01%, 0.05%, 0.3% o 1.0%, con 0.3% seleccionada al
          principio) y pulsa <strong>Calcular precio y salida</strong>. La herramienta muestra:
        </P>
        <List>
          <Item>
            <strong>Precio (Token1 por Token0)</strong>: el precio medio (spot) antes de la
            operación, reserve1 ÷ reserve0.
          </Item>
          <Item>
            <strong>Cantidad de salida (Token1)</strong>: lo que devuelve el swap después de la
            comisión.
          </Item>
          <Item>
            <strong>Comisión (Token0)</strong>: la parte de la entrada que el pool se queda para
            los proveedores de liquidez, amountIn × fee.
          </Item>
          <Item>
            <strong>Impacto en el precio (%)</strong>: cuánto queda el precio de ejecución por
            debajo del precio medio, sin contar la comisión.
          </Item>
          <Item>
            <strong>Pérdida impermanente (%)</strong>: la pérdida que vería un proveedor de
            liquidez si el precio se quedara donde lo deja esta operación.
          </Item>
        </List>
        <P>
          El swap siempre va de token0 a token1; para modelar la dirección contraria, intercambia
          las dos reservas. Las reservas y las cantidades son números simples en las unidades que
          elijas, normalmente tokens enteros, y no se lee nada de ninguna cadena. Los resultados
          no se actualizan al editar las entradas, así que vuelve a pulsar el botón. Si una
          reserva o la cantidad está vacía, es cero o es negativa, los resultados desaparecen sin
          ningún mensaje. <strong>Restablecer la calculadora</strong> lo borra todo. Los cálculos
          se ejecutan en tu navegador sin ninguna petición de red.
        </P>
      </Section>

      <Section title="La fórmula de producto constante">
        <P>
          Un pool de <Ext href="https://uniswap.org/whitepaper.pdf">Uniswap V2</Ext> mantiene
          constante el producto de sus dos reservas, <C>x * y = k</C>, durante un swap, después de
          descontar la comisión de la entrada. La herramienta aplica la misma regla, y solo esta
          regla:
        </P>
        <Pre label="Fórmulas">{`
fee              = amountIn × fee%
amountInAfterFee = amountIn - fee
amountOut        = amountInAfterFee × reserve1 / (reserve0 + amountInAfterFee)
executionPrice   = amountOut / amountInAfterFee
priceImpact      = (midPrice - executionPrice) / midPrice × 100
                 = amountInAfterFee / (reserve0 + amountInAfterFee) × 100
`}</Pre>
        <P>
          Los contratos de V2 calculan la salida con enteros, con la comisión del 0,3 % escrita
          como 997/1000:{" "}
          <C>amountIn * 997 * reserveOut / (reserveIn * 1000 + amountIn * 997)</C>. Para el pool
          de abajo, ambas dan 197,4316 tokens de salida.
        </P>
        <SubSection title="Ejemplo práctico">
          <P>
            Con reservas de 10,000 token0 y 20,000 token1, un swap de 100 token0 al 0,3 % da un
            precio de <C>2.000000</C>, una salida de <C>197.431607</C> token1, una comisión de{" "}
            <C>0.300000</C> token0, un impacto en el precio de <C>0.9872</C>% y una pérdida
            impermanente de <C>0.0049</C>%. Sin comisión ni slippage, 100 token0 comprarían 200
            token1. De los 2,57 que faltan, 0,60 son la comisión (0,3 token0 al precio medio de 2)
            y 1,97 son el desplazamiento por la curva, que es lo que mide el impacto en el precio:
            los 99,7 token0 que llegan al pool compran a 1,980257 en lugar de a 2.
          </P>
          <P>
            El nivel de comisión importa sobre todo en pools profundos, donde el impacto en el
            precio es mínimo. Intercambiando 1,000 en un pool de 1,000,000 y 1,000,000:
          </P>
          <Table head={["Comisión del pool", "Cantidad de salida", "Comisión (Token0)", "Impacto en el precio (%)"]} rows={feeRows} />
        </SubSection>
      </Section>

      <Section title="Cómo leer los resultados">
        <SubSection title="La comisión y el impacto en el precio van por separado">
          <P>
            La comisión se cobra sobre la entrada y se muestra en{" "}
            <strong>Comisión (Token0)</strong>. El impacto en el precio la deja fuera: compara el
            precio de ejecución de la entrada que llegó al pool, amountOut ÷ amountInAfterFee, con
            el precio medio. En el pool profundo de arriba, el impacto en el precio se mantiene
            cerca del 0,1 % en todos los niveles mientras la comisión crece de 0,1 a 10 token0,
            así que la menor salida en los niveles altos viene de la comisión, no de un mayor
            movimiento del precio. Para ver el coste total frente al precio medio, suma el
            porcentaje de comisión al impacto en el precio; en los niveles altos llega al pool una
            cantidad algo menor, así que el impacto en sí baja un poco.
          </P>
        </SubSection>
        <SubSection title="Pérdida impermanente del movimiento de precio de la operación">
          <P>
            Después del swap, el pool tiene reserve0 + amountIn (la comisión se queda en el pool)
            y reserve1 - amountOut. La herramienta toma la proporción r entre ese nuevo precio y
            el anterior y aplica la fórmula estándar <C>2 × √r / (1 + r) - 1</C>, mostrada como
            porcentaje positivo. Es la pérdida frente a simplemente mantener los dos tokens, antes
            de cualquier comisión ganada, si el precio se quedara ahí. Una operación pequeña
            apenas la mueve (<C>0.0000</C>% en el pool profundo de arriba), mientras que
            intercambiar 1,000 en un pool de 1,000 y 1,000 devuelve <C>499.248873</C> tras una
            comisión de <C>3.000000</C>, tiene un impacto en el precio de <C>49.9249</C>% y mueve
            el precio lo suficiente como para una pérdida impermanente de <C>19.9640</C>%.
          </P>
        </SubSection>
      </Section>

      <Section title="Solo matemáticas de V2, con niveles de comisión de V3">
        <P>
          La calculadora implementa las matemáticas de producto constante de Uniswap V2 y nada
          más. Un pool V2 siempre cobra un 0,3 %; 0,01 %, 0,05 % y 1 % son niveles de comisión de{" "}
          <Ext href="https://docs.uniswap.org/contracts/v3/overview">Uniswap V3</Ext>, que se
          ofrecen para que puedas comparar comisiones, pero se aplican a la misma fórmula de V2.
          Los pools V3 y V4 concentran la liquidez en rangos de precio, y los pools V4 pueden
          ejecutar hooks que cambian el swap. Mientras un swap de V3 se mantiene dentro del rango
          actual, el pool se comporta como un pool V2 con reservas «virtuales» mayores, pero la
          herramienta no puede ver dónde está esa liquidez, así que para un pool V3 o V4 toma el
          resultado como una estimación aproximada. Para una cotización exacta, llama al contrato
          Quoter del pool o simula el swap.
        </P>
      </Section>

      <Section title="Leer un precio de V3 a partir de sqrtPriceX96 y los ticks">
        <P>
          La calculadora no lee el estado de un pool V3, pero a menudo necesitas convertirlo en un
          precio antes de poder usarlo. Un pool V3 guarda <C>sqrtPriceX96</C>, la raíz cuadrada
          del precio como número de punto fijo Q64.96, y el <C>tick</C> actual. Ambos describen
          token1 por token0 en unidades en bruto, así que todavía hay que aplicar los decimales de
          los tokens:
        </P>
        <Pre label="Fórmulas">{`
rawPrice   = (sqrtPriceX96 / 2^96)^2     = 1.0001^tick
humanPrice = rawPrice × 10^(decimals0 - decimals1)     (token1 per token0)
`}</Pre>
        <P>
          Ejemplo: en un pool USDC/WETH, token0 es USDC (6 decimales) porque su dirección es menor
          al ordenarlas, y token1 es WETH (18 decimales). A un precio de ejemplo de 2,000 USDC por
          WETH:
        </P>
        <Pre label="USDC/WETH a un precio de ejemplo">{`
sqrtPriceX96 = 1771595571142957102961017161607260
rawPrice     = (sqrtPriceX96 / 2^96)^2 = 500000000
humanPrice   = 500000000 × 10^(6 - 18) = 0.0005 WETH per USDC
inverted     = 1 / 0.0005              = 2000 USDC per WETH

tick 200311  → 1.0001^200311 × 10^-12  → about 2000.04 USDC per WETH
tick 200312  →                            about 1999.84 USDC per WETH
`}</Pre>
        <P>
          Cada tick es un paso del 0,01 % en el precio, y como USDC es token0, un tick más alto
          significa un precio en dólares de WETH más bajo. Para usar la calculadora con un pool
          así, convierte primero las cantidades a tokens enteros, por ejemplo con el{" "}
          <ToolLink id="token-decimals-converter" locale="es">convertidor de decimales de token</ToolLink>.
        </P>
      </Section>

      <Section title="Errores comunes">
        <List>
          <Item>
            <strong>Orden de los tokens.</strong> On-chain, token0 es el token con la dirección
            menor, no el que aparece primero en una interfaz. Pon cada reserva en su campo, o el
            precio saldrá invertido.
          </Item>
          <Item>
            <strong>Unidades mezcladas.</strong> <C>getReserves()</C> devuelve enteros en bruto.
            Puedes introducir valores en bruto, pero entonces la cantidad de entrada también debe
            estar en unidades en bruto de token0, y el precio y la cantidad de salida saldrán en
            unidades en bruto. El impacto en el precio y la pérdida impermanente son proporciones
            y salen igual en ambos casos.
          </Item>
          <Item>
            <strong>Usar el resultado como salida mínima.</strong> La herramienta usa números de
            coma flotante de JavaScript. Eso sirve para una estimación, pero para un swap real
            calcula <C>amountOutMin</C> con enteros a partir del estado on-chain actualizado y con
            un margen de slippage.
          </Item>
        </List>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            Planifica el precio inicial, el market cap y el FDV de un pool con la{" "}
            <ToolLink id="token-launch-calculator" locale="es">calculadora de lanzamiento de token</ToolLink>.
          </Item>
          <Item>
            Estima lo que cuesta la propia transacción del swap con el{" "}
            <ToolLink id="gas-estimator" locale="es">estimador de precio de gas</ToolLink>.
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
      question: "¿Cómo se calcula la salida de un swap en Uniswap V2?",
      answer:
        "Descuenta la comisión de la entrada y luego amountOut = amountInWithFee × reserveOut / (reserveIn + amountInWithFee). Con reservas de 10,000 y 20,000, un swap de 100 tokens al 0,3 % devuelve unos 197,43 tokens.",
    },
    {
      question: "¿El impacto en el precio incluye la comisión del pool?",
      answer:
        "No. La comisión se muestra en su propia línea como una cantidad de token0, y el impacto en el precio compara el precio de ejecución de la entrada después de la comisión, amountOut dividido entre amountInAfterFee, con el precio medio. Con reservas de 10,000 y 20,000, un swap de 100 tokens al 0,3 % tiene una comisión de 0,3 token0 y un impacto en el precio del 0,9872 %.",
    },
    {
      question: "¿La calculadora admite pools de Uniswap V3?",
      answer:
        "No. Ofrece los niveles de comisión de V3 de 0,01 %, 0,05 % y 1 % junto a la comisión de V2 del 0,3 %, pero siempre usa la fórmula de producto constante de V2 sobre las reservas que introduces. No modela la liquidez concentrada, los ticks, sqrtPriceX96 ni los hooks de V4, así que los resultados para pools V3 y V4 son estimaciones aproximadas.",
    },
    {
      question: "¿Cómo convierto sqrtPriceX96 en un precio?",
      answer:
        "Divide sqrtPriceX96 entre 2^96 y elévalo al cuadrado para obtener token1 por token0 en unidades en bruto, y luego multiplica por 10^(decimals0 - decimals1). En un pool USDC/WETH, un precio en bruto de 500000000 se convierte en 0,0005 WETH por USDC, es decir, 2,000 USDC por WETH.",
    },
  ],
};
