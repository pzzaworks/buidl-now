import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/token-decimals-converter-guide.test.tsx,
// against the rendered tool and, where they agree, against viem's parseUnits and formatUnits.
const tokenRows = [
  ["USDC, USDT", "6", "100", "100000000"],
  ["WBTC", "8", "0.1", "10000000"],
  ["DAI, WETH", "18", "1.5", "1500000000000000000"],
].map(([token, decimals, human, raw]) => [
  token,
  decimals,
  <C key="human">{human}</C>,
  <C key="raw">{raw}</C>,
]);

export const guide: ToolGuide = {
  heading: "Convertidor de decimales de token: de cantidades legibles a unidades en bruto",
  features: [
    "Convierte cantidades de tokens legibles por humanos en unidades enteras en bruto",
    "Convierte unidades en bruto de vuelta a una cantidad legible",
    "Cualquier valor de decimales entre 0 y 77",
    "Conversión exacta con bigint mediante parseUnits y formatUnits de viem, sin coma flotante",
    "Errores claros para entradas no válidas y para más decimales de los que tiene el token",
    "Botones de copiar en ambos resultados",
  ],
  body: (
    <>
      <Section title="Convierte cantidades de tokens a unidades en bruto y viceversa">
        <P>
          Pon en <strong>Decimales</strong> el valor de <C>decimals()</C> del token (18 por
          defecto) y usa una de las dos direcciones:
        </P>
        <List ordered>
          <Item>
            <strong>Legible por humanos → En bruto</strong>: escribe la cantidad en{" "}
            <strong>Cantidad (legible por humanos)</strong> y pulsa{" "}
            <strong>Convertir a bruto</strong>. El resultado aparece en{" "}
            <strong>Cantidad en bruto (tipo Wei)</strong>.
          </Item>
          <Item>
            <strong>En bruto → Legible por humanos</strong>: pulsa{" "}
            <strong>Convertir a legible por humanos</strong>. Lee el campo{" "}
            <strong>Cantidad en bruto (tipo Wei)</strong>, que también puedes editar o en el que
            puedes pegar directamente, por ejemplo el resultado de un <C>balanceOf</C>, y escribe
            el resultado en <strong>Cantidad legible por humanos</strong>.
          </Item>
        </List>
        <P>
          Los resultados no se actualizan solos cuando cambias los decimales; vuelve a pulsar el
          botón. <strong>Restablecer</strong> vacía las cantidades y vuelve a poner los decimales
          en 18. La conversión usa <C>parseUnits</C> y <C>formatUnits</C> de viem sobre valores{" "}
          <C>bigint</C>, así que es exacta para números de cualquier longitud. Una entrada no
          válida muestra un mensaje de error debajo del botón en lugar de un resultado. Se ejecuta
          en tu navegador sin ninguna petición de red.
        </P>
      </Section>

      <Section title="Qué son los decimales de un token">
        <P>
          Los contratos ERC-20 guardan cada saldo y cada cantidad transferida como un entero sin
          signo. La función opcional <C>decimals()</C> de{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-20">ERC-20</Ext> indica a las wallets y a
          las apps dónde poner la coma decimal al mostrar ese entero. El estándar la marca como
          opcional y pensada para la usabilidad; <C>balanceOf</C>, <C>transfer</C> y{" "}
          <C>approve</C> siempre reciben y devuelven el entero en bruto.
        </P>
        <Pre label="Fórmula">{`
raw   = human × 10^decimals
human = raw ÷ 10^decimals
`}</Pre>
        <SubSection title="Decimales de tokens habituales">
          <P>
            Estos son los decimales de los principales contratos de Ethereum mainnet, con una
            conversión que da la herramienta para cada uno:
          </P>
          <Table head={["Token", "Decimales", "Cantidad legible", "Cantidad en bruto"]} rows={tokenRows} />
          <P>
            En sentido contrario, el valor en bruto <C>1234567</C> con 6 decimales es{" "}
            <C>1.234567</C>, y el valor en bruto <C>1</C> con 18 decimales es{" "}
            <C>0.000000000000000001</C>. Las versiones puenteadas o redesplegadas de un token en
            otras cadenas pueden usar decimales distintos del original, así que lee{" "}
            <C>decimals()</C> del contrato exacto con el que estás trabajando.
          </P>
        </SubSection>
      </Section>

      <Section title="Cómo trata el convertidor los casos límite">
        <List>
          <Item>
            <strong>Solo números decimales simples y no negativos.</strong> Usa dígitos y como
            máximo un punto; formas parciales como <C>1.</C> y <C>.5</C> son válidas. Cualquier
            otra cosa, como <C>1,5</C>, <C>1e3</C>, <C>1.2.3</C> o <C>-0.5</C>, muestra el error{" "}
            <C>Introduce un número decimal no negativo usando solo dígitos y como máximo un punto, por ejemplo 1.5.</C>{" "}
            y deja el resultado vacío. El campo en bruto solo admite dígitos, así que{" "}
            <C>1.5</C>, <C>-1</C> o <C>0x10</C> ahí muestran{" "}
            <C>Introduce la cantidad en bruto como un número entero no negativo usando solo dígitos.</C>
          </Item>
          <Item>
            <strong>Los decimales de más son un error, nunca se recortan en silencio.</strong>{" "}
            <C>1.2345678</C> con 6 decimales muestra{" "}
            <C>Demasiados decimales: este token tiene 6 decimales. Elimina los dígitos sobrantes; el conversor no redondea.</C>{" "}
            en lugar de un resultado, y lo mismo ocurre con <C>1.9</C> con 0 decimales.{" "}
            <C>parseUnits</C> de viem redondearía esa misma entrada a <C>1234568</C>; el
            convertidor te obliga a elegir tú los dígitos. Los ceros finales no cuentan:{" "}
            <C>1.50000000</C> con 6 decimales es <C>1500000</C>.
          </Item>
          <Item>
            <strong>Los ceros se recortan.</strong> Al convertir a forma legible se quitan los
            ceros finales de la parte fraccionaria y los ceros iniciales del valor en bruto: el
            valor en bruto <C>1000000</C> con 6 decimales es <C>1</C>, y el valor en bruto{" "}
            <C>000123</C> con 2 decimales es <C>1.23</C>.
          </Item>
          <Item>
            <strong>Los decimales son números enteros de 0 a 77.</strong> Cualquier otra cosa,
            incluida una fracción como <C>6.5</C>, muestra <C>Decimales no válidos (0-77)</C>. El
            límite de 77 se deriva de <C>uint256</C>: su máximo, 2^256 - 1, tiene 78 dígitos
            (unos 1,16 × 10^77), así que con 77 decimales un token podría contener como mucho unos
            1,16 tokens enteros.
          </Item>
        </List>
      </Section>

      <Section title="Errores comunes con los decimales">
        <List>
          <Item>
            <strong>Suponer que son 18.</strong> Pasar <C>parseEther(&quot;100&quot;)</C> a una
            transferencia de USDC pide 100 × 10^12 USDC. Usa siempre los decimales del propio
            token.
          </Item>
          <Item>
            <strong>Comparar cantidades en bruto de tokens distintos.</strong> El valor en bruto{" "}
            <C>1000000</C> es 1 USDC, pero solo 0,000000000001 WETH. Lleva ambos a unidades
            legibles, o escálalos a los mismos decimales, antes de compararlos o dividirlos.
          </Item>
          <Item>
            <strong>Coma flotante.</strong> <C>amount * 10 ** decimals</C> sobre un{" "}
            <C>number</C> de JavaScript pierde precisión con tokens de 18 decimales. Mantén las
            cantidades como strings y <C>bigint</C>, como hacen esta herramienta y viem.
          </Item>
          <Item>
            <strong>Dividir demasiado pronto en Solidity.</strong> La división entera trunca, así
            que multiplica antes de dividir cuando escales una cantidad entre decimales.
          </Item>
        </List>
      </Section>

      <Section title="Convierte en código">
        <P>
          Con <Ext href="https://viem.sh/docs/utilities/parseUnits">viem</Ext>, lee los decimales
          del contrato y pásalos a <C>parseUnits</C> y <C>formatUnits</C>:
        </P>
        <Pre label="TypeScript (viem)">{`
import { erc20Abi, formatUnits, parseUnits } from "viem";

const decimals = await client.readContract({
  address: token,
  abi: erc20Abi,
  functionName: "decimals",
});

parseUnits("100", 6);          // 100000000n
formatUnits(1234567n, 6);      // "1.234567"
parseUnits("1.2345678", 6);    // 1234568n (viem rounds; this tool shows an error)
`}</Pre>
        <P>En Solidity, escala con los decimales del token, multiplicando primero:</P>
        <Pre label="Solidity">{`
uint256 raw = 100 * 10 ** IERC20Metadata(token).decimals();
`}</Pre>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            Para el propio ETH, con wei y gwei uno al lado del otro, usa el{" "}
            <ToolLink id="eth-unit-converter" locale="es">convertidor de unidades ETH</ToolLink>.
          </Item>
          <Item>
            Para meter una cantidad en bruto en calldata, por ejemplo para{" "}
            <C>transfer(address,uint256)</C>, usa el{" "}
            <ToolLink id="abi-encoder" locale="es">codificador ABI</ToolLink>; para leerla de una
            transacción, usa el{" "}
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
      question: "¿Qué son los decimales de un token ERC-20?",
      answer:
        "Los decimales indican a las wallets dónde poner la coma decimal. Un token guarda las cantidades como enteros, y con 6 decimales el valor en bruto 1000000 se muestra como 1 token. La función decimals() solo afecta a la presentación; las cuentas del contrato siempre usan el entero en bruto.",
    },
    {
      question: "¿Cuántos decimales tienen USDC, WBTC y DAI?",
      answer:
        "En Ethereum mainnet, USDC y USDT tienen 6 decimales, WBTC tiene 8, y DAI y WETH tienen 18. Las versiones en otras cadenas pueden ser distintas, así que lee decimals() del contrato que uses.",
    },
    {
      question: "¿Cómo convierto una cantidad de tokens a su valor en bruto?",
      answer:
        "Multiplica la cantidad por 10 elevado a los decimales del token. 100 USDC con 6 decimales son 100000000, y 1.5 DAI con 18 decimales son 1500000000000000000. El convertidor de arriba lo hace de forma exacta, sin errores de coma flotante.",
    },
    {
      question: "¿Qué pasa si introduzco más decimales de los que tiene el token?",
      answer:
        "Este convertidor muestra un error en lugar de un resultado, así que 1.2345678 con 6 decimales se rechaza en vez de recortarse a 1234567 o redondearse. parseUnits de viem redondea en silencio esa misma entrada a 1234568, así que revisa los dígitos antes de convertir.",
    },
  ],
};
