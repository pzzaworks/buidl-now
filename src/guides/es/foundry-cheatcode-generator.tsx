import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every generated line and message below is asserted in
// src/tools/__tests__/foundry-cheatcode-generator-guide.test.tsx. Signatures are
// checked against forge-std's Vm.sol and StdCheats.sol.

const entryRows = [
  ["Pranking", "vm.prank, vm.startPrank, vm.stopPrank, vm.prank with origin", "Fijan msg.sender (y tx.origin) para la siguiente llamada o hasta stopPrank"],
  ["Balance", "vm.deal, hoax", "Fijan un balance de ETH; hoax además hace prank"],
  ["Tiempo", "vm.warp, skip, rewind", "Fijan o mueven block.timestamp"],
  ["Bloque", "vm.roll, vm.fee, vm.chainId, vm.coinbase", "Fijan block.number, block.basefee, block.chainid, block.coinbase"],
  ["Mock", "vm.mockCall, vm.mockCall with value, vm.clearMockedCalls, vm.expectCall", "Simulan los datos devueltos por una llamada o comprueban que una llamada se produce"],
].map(([category, entries, purpose]) => [category, <C key="e">{entries}</C>, purpose]);

export const guide: ToolGuide = {
  heading: "Generador de cheatcodes de Foundry",
  features: [
    "Explora 17 cheatcodes de Foundry y helpers de forge-std en cinco categorías",
    "Busca por nombre o por descripción",
    "Sintaxis, tipos de parámetros y un snippet de ejemplo para cada entrada",
    "Genera una llamada de una línea con tus propios argumentos, con campos obligatorios y comprobación de literales",
    "Copia la línea generada o el ejemplo con un clic",
  ],
  body: (
    <>
      <Section title="Genera una llamada a un cheatcode">
        <P>
          Elige una categoría (<strong>Todos</strong>, <strong>Pranking</strong>,{" "}
          <strong>Balance</strong>, <strong>Tiempo</strong>, <strong>Bloque</strong> o{" "}
          <strong>Mock</strong>) o escribe en <strong>Buscar cheatcodes...</strong>, que busca
          tanto en el nombre como en la descripción, así que al buscar <C>timestamp</C> aparecen{" "}
          <C>vm.warp</C>, <C>skip</C> y <C>rewind</C>. Haz clic en una entrada para ver su{" "}
          <strong>Sintaxis</strong>, un campo por parámetro y un bloque de{" "}
          <strong>Ejemplo de uso</strong>. Rellena los parámetros y pulsa{" "}
          <strong>Generar código</strong>.
        </P>
        <P>
          El generador escribe la función a la que hay que llamar, tus valores en orden y un{" "}
          <C>);</C> de cierre. Los valores se pegan tal como los escribes, así que funcionan las
          variables de Solidity, los literales con unidades y las llamadas a <C>abi.encode</C>.
          Todos los campos son obligatorios; si uno está vacío, se avisa en lugar de rellenarlo:
        </P>
        <Pre label="Código generado">{`
msgSender = alice                        ->  vm.prank(alice);
account = alice, newBalance = 100 ether  ->  vm.deal(alice, 100 ether);
(both fields empty)                      ->  Completa todos los parámetros: account, newBalance
(no parameters)                          ->  vm.stopPrank();
`}</Pre>
        <P>Hay dos tipos de literales que se reescriben para que la línea compile:</P>
        <List>
          <Item>
            Una dirección hex en un campo <C>address</C> recibe su checksum EIP-55, porque
            Solidity rechaza los literales de dirección que no lo llevan: 40 dígitos hex de{" "}
            <C>ab</C> pasan a ser <C>0xABaBaBaBABabABabAbAbABAbABabababaBaBABaB</C>. Una dirección
            con mayúsculas y minúsculas cuyo checksum no coincide se rechaza como probable errata,
            y un valor <C>0x</C> que no tiene 40 dígitos hex también se rechaza.
          </Item>
          <Item>
            Un hex <C>0x</C> en un campo <C>bytes</C> se convierte en un literal de cadena hex, ya
            que un <C>0x70a08231</C> sin más es un número en Solidity: <C>0x70A08231</C> se escribe
            como <C>hex&quot;70a08231&quot;</C>. Un número impar de dígitos hex es un error.
          </Item>
        </List>
        <P>
          Nada más se comprueba, así que una variable mal escrita solo falla cuando ejecutas{" "}
          <C>forge build</C>. Ten a mano el bloque de Ejemplo de uso como referencia.
        </P>
      </Section>

      <Section title="Qué cubren las 17 entradas">
        <P>
          Los cheatcodes son funciones de la instancia <C>vm</C> que expone el contrato{" "}
          <C>Test</C> de forge-std. Foundry intercepta las llamadas a la dirección de cheatcodes y
          modifica la EVM de pruebas en lugar de ejecutar código. La lista completa está en la{" "}
          <Ext href="https://www.getfoundry.sh/reference/cheatcodes/overview">
            referencia de cheatcodes de Foundry
          </Ext>{" "}
          y en{" "}
          <Ext href="https://github.com/foundry-rs/forge-std/blob/master/src/Vm.sol">Vm.sol</Ext> de
          forge-std.
        </P>
        <Table caption="Categorías de cheatcodes en el generador" head={["Categoría", "Entradas", "Qué hacen"]} rows={entryRows} />
        <P>
          <C>vm.prank</C> dura exactamente una llamada externa; <C>vm.startPrank</C> dura hasta{" "}
          <C>vm.stopPrank</C>. <C>vm.expectCall</C> debe ir antes del código que hace la llamada, y{" "}
          <C>vm.mockCall</C> sigue activo hasta <C>vm.clearMockedCalls</C> o el final del test.
        </P>
      </Section>

      <Section title="Cheatcodes, sobrecargas y helpers de forge-std">
        <P>
          Dos entradas son sobrecargas del cheatcode que tienen encima y generan una llamada a él:{" "}
          <strong>vm.prank with origin</strong> escribe <C>vm.prank(alice, bob);</C> usando{" "}
          <C>prank(address msgSender, address txOrigin)</C>, y{" "}
          <strong>vm.mockCall with value</strong> escribe{" "}
          <C>vm.mockCall(address(vault), 1 ether, abi.encodeCall(vault.deposit, ()), abi.encode(true));</C>{" "}
          usando <C>mockCall(address callee, uint256 msgValue, bytes data, bytes returnData)</C>.
        </P>
        <P>
          <C>skip</C>, <C>rewind</C> y <C>hoax</C> no son cheatcodes, sino helpers de{" "}
          <Ext href="https://github.com/foundry-rs/forge-std/blob/master/src/StdCheats.sol">StdCheats</Ext>{" "}
          de forge-std, heredados por <C>Test</C>, así que el generador los llama sin el prefijo{" "}
          <C>vm.</C>: <C>skip(1 days);</C>, <C>rewind(3600);</C> y <C>hoax(alice, 10 ether);</C>.
          No añadas <C>vm.</C> a mano: <C>vm.hoax</C> no existe, y <C>vm.skip</C> es otro
          cheatcode distinto, <C>vm.skip(bool)</C>, que marca el test actual como omitido.
        </P>
      </Section>

      <Section title="Errores habituales en los tests">
        <List>
          <Item>
            <strong>Prank consumido antes de tiempo.</strong> <C>vm.prank</C> se aplica a la
            siguiente llamada externa, incluido un getter al que llames para construir un
            argumento. Calcula primero los argumentos o usa <C>vm.startPrank</C>.
          </Item>
          <Item>
            <strong>Unidades incorrectas.</strong> <C>vm.deal</C> y <C>vm.fee</C> reciben wei.
            Escribir <C>100 ether</C> o <C>20 gwei</C> en el campo es más claro que contar ceros.
          </Item>
          <Item>
            <strong>Warp en lugar de skip.</strong> <C>vm.warp(86400)</C> fija el timestamp en
            86400, cerca de 1970. Para avanzar desde el momento actual, usa <C>skip(1 days)</C> o{" "}
            <C>vm.warp(block.timestamp + 1 days)</C>. Para encontrar un timestamp real, usa el{" "}
            <ToolLink id="block-timestamp-converter" locale="es">
              convertidor de timestamp de bloque
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Datos del mock que no coinciden.</strong> <C>vm.mockCall</C> compara el
            calldata, así que constrúyelo con <C>abi.encodeWithSelector</C> o comprueba el selector
            con la{" "}
            <ToolLink id="function-selector" locale="es">
              calculadora de selectores de función
            </ToolLink>
            . Los argumentos en bruto se pueden generar con el{" "}
            <ToolLink id="abi-encoder" locale="es">
              codificador ABI
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>deal sobre un token.</strong> <C>vm.deal(address, uint256)</C> solo fija ETH.
            Para balances ERC-20, forge-std tiene un helper aparte, <C>deal(token, to, amount)</C>.
          </Item>
        </List>
      </Section>

      <Section title="Privacidad">
        <P>
          El generador es una lista estática y un constructor de cadenas que se ejecutan en tu
          navegador. Tus entradas no se envían a ninguna parte y nada llama a un nodo ni a una
          instancia de Foundry.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cuál es la diferencia entre vm.prank y vm.startPrank?",
      answer:
        "vm.prank fija msg.sender solo para la siguiente llamada externa. vm.startPrank lo fija para todas las llamadas hasta vm.stopPrank. Ambos tienen una sobrecarga con una segunda dirección que además fija tx.origin.",
    },
    {
      question: "¿Por qué vm.skip no compila en mi test?",
      answer:
        "skip(uint256) es un helper de forge-std heredado de Test y se llama sin el prefijo vm. vm.skip es otro cheatcode distinto que recibe un bool y marca el test como omitido. Lo mismo pasa con rewind y hoax, que no tienen versiones con vm. El generador escribe los tres sin vm.",
    },
    {
      question: "¿Cómo fijo a la vez msg.sender y tx.origin en Foundry?",
      answer:
        "Llama a vm.prank(sender, origin) para una sola llamada o a vm.startPrank(sender, origin) para varias. La entrada «vm.prank with origin» del generador genera la versión de una sola llamada.",
    },
    {
      question: "¿Cómo simulo una llamada que envía ETH?",
      answer:
        "Usa la sobrecarga de cuatro argumentos vm.mockCall(address callee, uint256 msgValue, bytes data, bytes returnData). Solo coincide con las llamadas que llevan exactamente ese valor. La entrada «vm.mockCall with value» del generador la genera.",
    },
    {
      question: "¿El generador comprueba mis argumentos?",
      answer:
        "En parte. Todos los campos son obligatorios, las direcciones hex reciben su checksum (y se rechaza un checksum incorrecto con mayúsculas y minúsculas mezcladas), y un hex 0x para un parámetro bytes se convierte en un literal hex\"...\". Los demás valores se pegan tal como los escribes, así que el compilador es lo primero que comprueba los nombres de variables y las expresiones.",
    },
  ],
};
