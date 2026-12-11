import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/eth-unit-converter-guide.test.tsx,
// against the rendered tool and against viem's parseEther, parseGwei, formatEther and formatGwei.
const exampleRows = [
  ["1", "1000000000", "1000000000000000000", "Un ether"],
  ["0.01", "10000000", "10000000000000000", "Una transferencia pequeña"],
  ["0.00000002", "20", "20000000000", "Un precio de gas de 20 gwei"],
  ["0.000021", "21000", "21000000000000", "21,000 de gas a 1 gwei, la comisión de una transferencia simple"],
  ["0.000000000000000001", "0.000000001", "1", "La cantidad más pequeña que existe"],
].map(([eth, gwei, wei, note]) => [
  <C key="eth">{eth}</C>,
  <C key="gwei">{gwei}</C>,
  <C key="wei">{wei}</C>,
  note,
]);

export const guide: ToolGuide = {
  heading: "Convertidor de unidades ETH: wei, gwei y ether",
  features: [
    "Convierte entre wei, gwei y ETH en ambas direcciones mientras escribes",
    "Cálculo entero exacto con valores bigint, sin redondeos de coma flotante",
    "Entrada estricta: los valores no válidos y las fracciones menores de un wei muestran un error",
    "Sin límite superior, hasta el máximo de uint256 y más allá",
    "Botón de copiar en cada campo y un botón Restablecer",
  ],
  body: (
    <>
      <Section title="Convierte wei, gwei y ETH">
        <P>
          El convertidor tiene tres campos: <strong>Wei</strong>, <strong>Gwei (Shannon)</strong> y{" "}
          <strong>ETH (Ether)</strong>. Escribe una cantidad en cualquiera de ellos y los otros dos
          se actualizan con cada pulsación; no hay botón de convertir. Cada campo tiene un botón
          de copiar, y <strong>Restablecer</strong> vuelve a poner los tres a <C>0</C>. Vaciar un
          campo hace lo mismo.
        </P>
        <P>
          Los cálculos usan <C>parseUnits</C> de viem con 18 y 9 decimales (lo que hacen{" "}
          <C>parseEther</C> y <C>parseGwei</C>) y <C>formatEther</C> y <C>formatGwei</C>, que
          trabajan con enteros <C>bigint</C> de wei. La entrada se valida primero, así que viem
          nunca tiene que redondear. Los resultados son exactos a cualquier tamaño y nunca
          arrastran ruido de coma flotante. Todo se ejecuta en tu navegador, sin ninguna petición
          de red.
        </P>
      </Section>

      <Section title="Denominaciones de Ethereum">
        <P>
          El wei es la unidad más pequeña del ether y la única que conoce el protocolo: los
          balances, los valores y las comisiones se guardan como números enteros de wei. Gwei y
          ether son unidades de visualización, definidas en{" "}
          <Ext href="https://ethereum.org/en/developers/docs/intro-to-ether/#denominations">
            ethereum.org
          </Ext>{" "}
          como potencias de diez:
        </P>
        <Table
          head={["Unidad", "En wei", "En ETH", "Uso típico"]}
          rows={[
            ["wei", <C key="w">1</C>, <C key="e">10^-18</C>, "Valores en bruto en transacciones, contratos y respuestas RPC"],
            ["gwei (shannon)", <C key="w">10^9</C>, <C key="e">10^-9</C>, "Precios de gas y comisiones"],
            ["ether (ETH)", <C key="w">10^18</C>, <C key="e">1</C>, "Balances y cantidades que se muestran a las personas"],
          ]}
        />
        <P>
          También existen nombres antiguos como szabo (10^12 wei) y finney (10^15 wei), pero hoy
          apenas se usan y la herramienta solo ofrece las tres unidades de arriba.
        </P>
        <SubSection title="Conversiones habituales">
          <P>Escribe cualquier valor de una columna y la herramienta rellena las otras dos:</P>
          <Table head={["ETH", "Gwei", "Wei", "Qué es"]} rows={exampleRows} />
        </SubSection>
      </Section>

      <Section title="Qué aceptan los campos">
        <List>
          <Item>
            <strong>Números decimales simples y no negativos.</strong> Los campos ETH y Gwei
            aceptan dígitos y como máximo un punto, incluida la entrada parcial como <C>1.</C> o{" "}
            <C>.5</C> mientras escribes. El campo Wei solo acepta dígitos, porque no hay nada más
            pequeño que un wei.
          </Item>
          <Item>
            <strong>La entrada no válida muestra un error.</strong> La notación científica (
            <C>1e18</C>), los separadores de miles o una coma decimal (<C>1,5</C>), un signo menos (
            <C>-0.5</C>) o un espacio al principio dejan tu texto en el campo, lo marcan como no
            válido y muestran{" "}
            <C>Introduce un número decimal no negativo usando solo dígitos y como máximo un punto.</C>{" "}
            debajo. Los otros dos campos se vacían hasta que el valor vuelve a ser válido. En el
            campo Wei, un punto, un signo o un valor hex <C>0x</C> muestra{" "}
            <C>Wei debe ser un número entero no negativo formado solo por dígitos.</C> Para
            convertir un valor hex de una respuesta RPC, pásalo antes a decimal con el{" "}
            <ToolLink id="number-base" locale="es">
              convertidor de base numérica
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Demasiados decimales es un error, no se redondea.</strong> ETH tiene 18
            decimales y gwei tiene 9, y no existe nada más pequeño que un wei. Escribe{" "}
            <C>0.0000000000000000015</C> ETH (19 decimales) y la herramienta muestra{" "}
            <C>Demasiados decimales: ETH admite como máximo 18. Las cantidades más pequeñas no se pueden expresar en wei.</C>{" "}
            en lugar de un resultado; <C>0.0000000005</C> gwei muestra el mismo mensaje para Gwei
            con un máximo de 9. <C>parseEther</C> y <C>parseGwei</C> de viem los redondearían sin
            avisar a 2 wei y 1 wei. Los ceros finales no cuentan: <C>1.0000000000</C> gwei son{" "}
            <C>1000000000</C> wei.
          </Item>
          <Item>
            <strong>Sin límite superior.</strong> El mayor <C>uint256</C>, 2^256 - 1 wei, se
            convierte en{" "}
            <C>115792089237316195423570985008687907853269984665640564039457.584007913129639935</C> ETH
            sin perder ni un dígito.
          </Item>
        </List>
      </Section>

      <Section title="Por qué los cálculos con wei necesitan enteros, no floats">
        <P>
          Un <C>number</C> de JavaScript es un float de 64 bits. Solo representa enteros con
          exactitud hasta 2^53 - 1 (<C>9007199254740991</C>), que son unos 0,009 ETH en wei. A
          partir de ahí se pierden dígitos:{" "}
          <C>Number(&quot;1000000000000000001&quot;)</C> es <C>1000000000000000000</C>. Las
          fracciones decimales tampoco son exactas, así que multiplicar primero y convertir después
          da cantidades de wei incorrectas:
        </P>
        <Pre label="TypeScript">{`
BigInt(1.1 * 1e18)   // 1100000000000000128n  (128 wei too many)
parseEther("1.1")    // 1100000000000000000n  (exact)
`}</Pre>
        <P>
          Guarda las cantidades como cadenas para la entrada y la visualización, y como{" "}
          <C>bigint</C> (o <C>uint256</C> en Solidity) para todo lo demás. Es el enfoque que sigue
          el convertidor, así que puedes pegar su resultado con seguridad en una transacción o en
          un test.
        </P>
      </Section>

      <Section title="Convierte unidades en código">
        <P>
          Con <Ext href="https://viem.sh/docs/utilities/parseEther">viem</Ext>, las mismas
          conversiones que hace la herramienta:
        </P>
        <Pre label="TypeScript (viem)">{`
import { formatEther, formatGwei, parseEther, parseGwei } from "viem";

parseEther("0.01");            // 10000000000000000n
parseGwei("20");               // 20000000000n
formatEther(21000000000000n);  // "0.000021"
formatGwei(1n);                // "0.000000001"
`}</Pre>
        <P>
          Solidity tiene{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/units-and-global-variables.html#ether-units">
            sufijos de unidades de ether
          </Ext>{" "}
          para los literales numéricos: <C>1 ether == 1e18</C>, <C>1 gwei == 1e9</C> y{" "}
          <C>1 wei == 1</C>. Los sufijos <C>finney</C> y <C>szabo</C> se eliminaron en Solidity
          0.7.0. Con Foundry, <C>cast to-wei 0.01 ether</C> y <C>cast from-wei 21000000000000</C>{" "}
          hacen las mismas conversiones desde la línea de comandos.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            Los tokens ERC-20 tienen sus propios decimales, a menudo distintos de 18 (USDC usa 6).
            Para ellos, usa el{" "}
            <ToolLink id="token-decimals-converter" locale="es">
              convertidor de decimales de token
            </ToolLink>
            .
          </Item>
          <Item>
            Para pasar un precio de gas en gwei a una comisión en ETH y USD, usa el{" "}
            <ToolLink id="gas-estimator" locale="es">
              estimador de precio de gas
            </ToolLink>
            .
          </Item>
          <Item>
            Para leer un <C>value</C> o un <C>gasPrice</C> en hex de una transacción en bruto, usa
            el{" "}
            <ToolLink id="transaction-decoder" locale="es">
              decodificador de transacciones
            </ToolLink>{" "}
            o el{" "}
            <ToolLink id="number-base" locale="es">
              convertidor de base numérica
            </ToolLink>
            .
          </Item>
        </List>
        <P>
          Para ver más, consulta{" "}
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
      question: "¿Cuántos wei hay en un ETH?",
      answer:
        "Un ETH son 10^18 wei, es decir, 1,000,000,000,000,000,000 wei. El wei es la unidad más pequeña del ether, y todas las cantidades on-chain se guardan como números enteros de wei.",
    },
    {
      question: "¿Cuántos gwei hay en un ETH?",
      answer:
        "Un ETH son 10^9 gwei, o 1,000,000,000 gwei, y un gwei son 10^9 wei. El gwei es la unidad en la que normalmente se expresan los precios de gas.",
    },
    {
      question: "¿Qué pasa si escribo más decimales de los que admite la unidad?",
      answer:
        "El convertidor muestra un error en lugar de redondear, porque no existe nada más pequeño que un wei. ETH admite como máximo 18 decimales y gwei como máximo 9, así que 0.0000000000000000015 ETH o 0.0000000005 gwei se rechazan. parseEther y parseGwei de viem los redondearían a 2 wei y 1 wei.",
    },
    {
      question: "¿Puedo usar este convertidor para tokens ERC-20?",
      answer:
        "Solo para tokens con 18 decimales, como DAI o WETH. Los tokens como USDC (6 decimales) o WBTC (8 decimales) necesitan un convertidor que te deje fijar los decimales, como el convertidor de decimales de token.",
    },
  ],
};
