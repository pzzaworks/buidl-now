import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";
import { adminSlot, beaconSlot, implementationSlot, proxiableSlot } from "@/lib/web3/proxy-detection";

// Slot values come from the tool's own constants; the guide test
// (src/lib/__tests__/proxy-detection-guide.test.ts) checks them against EIP-1967 and EIP-1822.
const slotRows = [
  ["Implementación", "bytes32(uint256(keccak256('eip1967.proxy.implementation')) - 1)", implementationSlot],
  ["Admin", "bytes32(uint256(keccak256('eip1967.proxy.admin')) - 1)", adminSlot],
  ["Beacon", "bytes32(uint256(keccak256('eip1967.proxy.beacon')) - 1)", beaconSlot],
  ["Lógica EIP-1822 (PROXIABLE)", "keccak256('PROXIABLE')", proxiableSlot],
].map(([name, derivation, slot]) => [name, <C key="d">{derivation}</C>, <C key="s">{slot}</C>]);

export const guide: ToolGuide = {
  heading: "Verificador de la dirección de implementación de un proxy",
  features: [
    "Lee los slots de implementación, admin y beacon de EIP-1967 en cualquier RPC EVM",
    "Sigue un beacon proxy hasta su implementación",
    "Detecta los proxies mínimos ERC-1167 a partir de su bytecode",
    "Recurre al slot heredado PROXIABLE de EIP-1822 y a una función implementation()",
    "Muestra cada storage slot leído con su valor en bruto",
    "Enlaces del explorador para Ethereum, Sepolia, OP Mainnet, Base, Arbitrum One, Polygon y BNB Smart Chain",
  ],
  body: (
    <>
      <Section title="Comprueba la implementación de un proxy">
        <P>
          Pega la dirección del proxy, deja o cambia la URL del RPC y pulsa{" "}
          <strong>Comprobar proxy</strong>. El campo RPC empieza con{" "}
          <C>https://eth.llamarpc.com</C>, un endpoint público de Ethereum mainnet que no necesita
          clave. Para cualquier otra cadena EVM, pega la URL RPC de esa cadena. Las lecturas van
          desde tu navegador directamente a esa URL, así que el proveedor del RPC ve la dirección
          que compruebas.
        </P>
        <P>El resultado muestra:</P>
        <List>
          <Item>el tipo de proxy que detectó la herramienta y el chain ID que informó el RPC;</Item>
          <Item>
            la dirección de implementación, además del admin y del beacon cuando esos slots
            tienen valor;
          </Item>
          <Item>cada storage slot que leyó, con el valor en bruto de 32 bytes;</Item>
          <Item>
            enlaces del explorador para Ethereum, Sepolia, OP Mainnet, Base, Arbitrum One, Polygon
            y BNB Smart Chain, elegidos según el chain ID (las demás cadenas no tienen enlaces);
          </Item>
          <Item>un fragmento de viem que lee el slot de implementación de este proxy.</Item>
        </List>
        <P>
          Para otras herramientas de contratos, como la{" "}
          <ToolLink id="contract-storage-slot" locale="es">
            calculadora de storage slots
          </ToolLink>
          , consulta la categoría de{" "}
          <PageLink href="/?category=web3" locale="es">
            herramientas Web3
          </PageLink>
          .
        </P>
      </Section>

      <Section title="Los storage slots de EIP-1967">
        <P>
          Un proxy guarda su estado y reenvía cada llamada con <C>delegatecall</C> a un contrato
          de implementación. La dirección de la implementación tiene que vivir en el storage del
          propio proxy, en un slot que las variables de la implementación nunca vayan a usar.{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext> fija esos slots,
          así que cualquier herramienta puede encontrarlos:
        </P>
        <Table
          caption="Storage slots de proxy de EIP-1967 y EIP-1822"
          head={["Slot", "Derivación", "Valor"]}
          rows={slotRows}
        />
        <P>
          El <C>- 1</C> está ahí para que el hash no tenga una preimagen conocida: con un{" "}
          <C>keccak256(&quot;eip1967.proxy.implementation&quot;)</C> sin más, que termina en{" "}
          <C>...bbd</C> en lugar de <C>...bbc</C>, una clave de mapping fabricada a propósito
          podría en teoría caer en el slot. Cada slot guarda una dirección rellenada con ceros a la
          izquierda hasta 32 bytes, así que la dirección son los últimos 20 bytes. El slot de
          beacon solo debe usarse cuando el slot de implementación está vacío.
        </P>
        <P>
          EIP-1967 también define los eventos que registran los cambios:{" "}
          <C>Upgraded(address indexed
          implementation)</C>, <C>BeaconUpgraded(address indexed beacon)</C> y{" "}
          <C>AdminChanged(address previousAdmin, address newAdmin)</C>. El verificador solo lee el
          estado actual; para el historial de actualizaciones, consulta los logs{" "}
          <C>Upgraded</C> del proxy (topic{" "}
          <C>0xbc7cd75a20ee27fd9adebab32041f755214dbc6bffa90cc0225b39da2e5c2d3b</C>) con{" "}
          <C>eth_getLogs</C> o un explorador de bloques.
        </P>
      </Section>

      <Section title="Patrones de proxy y cómo se detecta cada uno">
        <P>El verificador ejecuta estos pasos en orden y se detiene en la primera coincidencia:</P>
        <List ordered>
          <Item>
            <C>eth_getCode</C>: si no hay código, la dirección no es un contrato en esta cadena.
            Si el código es exactamente el proxy mínimo ERC-1167, la implementación se obtiene del
            bytecode.
          </Item>
          <Item>Los slots de implementación y admin de EIP-1967.</Item>
          <Item>
            El slot de beacon de EIP-1967 y, después, una llamada a <C>implementation()</C> en el
            beacon.
          </Item>
          <Item>El slot <C>PROXIABLE</C> de EIP-1822.</Item>
          <Item>
            Una llamada a <C>implementation()</C> en el propio contrato, para proxies
            personalizados que la exponen.
          </Item>
        </List>
        <P>
          Si ninguno de estos pasos encuentra una dirección, la herramienta indica que el contrato
          no parece un proxy.
        </P>
        <SubSection title="Proxy transparente">
          <P>
            El <C>TransparentUpgradeableProxy</C> de OpenZeppelin guarda la implementación en el
            slot de EIP-1967 y un admin en el slot de admin. Solo el admin puede actualizar, y las
            llamadas del admin no se reenvían a la implementación. En OpenZeppelin Contracts 5.x
            el proxy despliega su propio contrato <C>ProxyAdmin</C>, así que el slot de admin
            guarda ese contrato y su <C>owner()</C> es quien puede actualizar.
          </P>
        </SubSection>
        <SubSection title="UUPS (slot ERC-1967, slot heredado ERC-1822)">
          <P>
            En los proxies UUPS la función de actualización vive en la implementación, no en el
            proxy. El <C>UUPSUpgradeable</C> de OpenZeppelin guarda la dirección en el slot de
            implementación de EIP-1967 y usa el <C>proxiableUUID()</C> de ERC-1822 solo como
            comprobación de compatibilidad durante las actualizaciones, así que la herramienta lo
            encuentra en el paso 2. Los proxies más antiguos basados en el borrador original de{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1822">EIP-1822</Ext> (estado: Stagnant)
            guardan la dirección en <C>keccak256(&quot;PROXIABLE&quot;)</C>, que es lo que lee el
            paso 4.
          </P>
          <P>
            Para los proxies EIP-1967 la herramienta añade una pista a partir del slot de admin:
            con valor suele indicar un proxy transparente; vacío es típico de UUPS. Es una
            heurística, no una prueba; lee el código de la implementación para confirmar cómo se
            autorizan las actualizaciones.
          </P>
        </SubSection>
        <SubSection title="Beacon proxy">
          <P>
            Un <C>BeaconProxy</C> guarda la dirección de un contrato beacon y le pide la
            implementación en cada llamada. Una sola actualización del beacon mueve todos los
            proxies que apuntan a él. La herramienta muestra la dirección del beacon y la
            implementación que devuelve su función <C>implementation()</C>.
          </P>
        </SubSection>
        <SubSection title="Proxies mínimos (clones ERC-1167): no actualizables, la implementación está en el bytecode">
          <P>
            Un clon <Ext href="https://eips.ethereum.org/EIPS/eip-1167">ERC-1167</Ext> son 45
            bytes de código con la dirección de la implementación escrita dentro:
          </P>
          <Pre label="Código runtime de ERC-1167">{`
363d3d373d3d3d363d73 bebebebebebebebebebebebebebebebebebebebe 5af43d82803e903d91602b57fd5bf3
`}</Pre>
          <P>
            Los 20 bytes del medio (<C>bebebebe...</C> en el estándar) son la implementación. Nada
            puede cambiarlos, así que un clon no es actualizable y la herramienta no lee ningún
            storage para él. Solo se reconoce exactamente esa forma de 45 bytes; la variante más
            corta para direcciones vanity descrita en ERC-1167 pasa a las demás comprobaciones.
          </P>
        </SubSection>
        <SubSection title="Lo que el verificador no detecta">
          <List>
            <Item>Los Diamonds (EIP-2535), que dirigen cada función a una faceta distinta.</Item>
            <Item>
              Los proxies de Safe, que guardan la dirección de su singleton en el storage slot 0.
              Léela tú mismo con <C>cast storage $PROXY 0</C>.
            </Item>
            <Item>
              Los proxies antiguos de OpenZeppelin anteriores a EIP-1967, que usan sus propios
              slots.
            </Item>
            <Item>El historial de actualizaciones y la verificación del código fuente de la implementación.</Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Lee el slot tú mismo">
        <P>
          Cualquier nodo responde a <C>eth_getStorageAt</C> con la dirección del proxy, el slot y
          una etiqueta de bloque. Primero asigna a <C>PROXY</C> la dirección del proxy:
        </P>
        <Pre label="Shell (JSON-RPC)">{`
curl -s https://eth.llamarpc.com \\
  -H 'Content-Type: application/json' \\
  -d '{"jsonrpc":"2.0","id":1,"method":"eth_getStorageAt",
       "params":["'"$PROXY"'","0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc","latest"]}'
`}</Pre>
        <P>
          La respuesta es una palabra de 32 bytes. Un resultado de{" "}
          <C>0x0000000000000000000000001234567890abcdef1234567890abcdef12345678</C> significa que
          la implementación es <C>0x1234567890AbcdEF1234567890aBcdef12345678</C>: quita los 12
          bytes a cero y aplica el checksum al resto. Una palabra toda a ceros significa que el
          slot está vacío. En viem:
        </P>
        <Pre label="TypeScript (viem)">{`
import { createPublicClient, getAddress, http } from 'viem';

const client = createPublicClient({ transport: http('https://eth.llamarpc.com') });

const word = await client.getStorageAt({
  address: proxy,
  slot: '0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc',
});
const implementation = word && BigInt(word) !== 0n ? getAddress('0x' + word.slice(-40)) : undefined;
`}</Pre>
        <P>
          <Ext href="https://getfoundry.sh/cast/overview">Foundry</Ext> tiene atajos:{" "}
          <C>cast implementation</C> lee el slot de implementación de EIP-1967 (<C>--beacon</C>{" "}
          lee en su lugar el slot de beacon), <C>cast admin</C> lee el slot de admin y{" "}
          <C>cast storage</C> lee cualquier slot:
        </P>
        <Pre label="Shell (Foundry)">{`
cast implementation $PROXY --rpc-url $RPC_URL
cast admin $PROXY --rpc-url $RPC_URL
cast storage $PROXY 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc --rpc-url $RPC_URL
`}</Pre>
        <P>
          En un proyecto Hardhat con el{" "}
          <Ext href="https://docs.openzeppelin.com/upgrades-plugins/api-hardhat-upgrades">
            plugin OpenZeppelin Upgrades
          </Ext>
          , <C>upgrades.erc1967.getImplementationAddress(proxy)</C>,{" "}
          <C>getAdminAddress</C> y <C>getBeaconAddress</C> hacen lo mismo, y{" "}
          <C>upgrades.beacon.getImplementationAddress(beacon)</C> sigue un beacon.
        </P>
      </Section>

      <Section title="Por qué importa: el riesgo de actualización">
        <P>
          Quien controla la actualización puede sustituir el código que hay detrás de la
          dirección, incluida la lógica que mueve tus tokens. Antes de integrarte con un proxy o
          de darle una aprobación, averigua quién es:
        </P>
        <List>
          <Item>
            <strong>Transparente</strong>: el slot de admin. Si es un contrato{" "}
            <C>ProxyAdmin</C>, sigue su <C>owner()</C>.
          </Item>
          <Item>
            <strong>UUPS</strong>: la comprobación de la función de actualización de la
            implementación, a menudo <C>owner()</C> o un rol. Puedes{" "}
            <ToolLink id="access-control-visualizer" locale="es">
              ver quién puede actualizar
            </ToolLink>{" "}
            a partir de los roles y las funciones de owner.
          </Item>
          <Item>
            <strong>Beacon</strong>: quien pueda cambiar el beacon, normalmente su{" "}
            <C>owner()</C>.
          </Item>
        </List>
        <P>
          Después mira qué es esa dirección. Una cuenta de propiedad externa (sin código)
          significa que una sola clave puede actualizar en cualquier momento. Una multisig
          necesita varios firmantes, y un timelock añade un retraso para que los usuarios puedan
          reaccionar antes de que el cambio surta efecto. Si eres tú quien actualiza, puedes{" "}
          <ToolLink id="timelock-transaction-builder" locale="es">
            crear una actualización con timelock
          </ToolLink>{" "}
          o agrupar la llamada para una multisig con el{" "}
          <ToolLink id="safe-batch-builder" locale="es">
            constructor de lotes de Safe
          </ToolLink>
          .
        </P>
        <P>
          Antes de apuntar un proxy a código nuevo,{" "}
          <ToolLink id="delegatecall-analyzer" locale="es">
            comprueba el layout de storage antes de la actualización
          </ToolLink>
          : la nueva implementación debe mantener las variables existentes en sus slots. Después
          de una actualización, vuelve a leer la implementación con este verificador y{" "}
          <ToolLink id="bytecode-differ" locale="es">
            compara el bytecode de la implementación
          </ToolLink>{" "}
          entre la dirección antigua y la nueva.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo encuentro la dirección de implementación de un contrato proxy?",
      answer:
        "Lee el slot de implementación de EIP-1967 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc con eth_getStorageAt y toma los últimos 20 bytes. El verificador de arriba hace esto y además gestiona beacon proxies, clones ERC-1167, el slot heredado de EIP-1822 y contratos con una función implementation().",
    },
    {
      question: "¿Qué es el slot de implementación de EIP-1967?",
      answer:
        "Es el storage slot bytes32(uint256(keccak256('eip1967.proxy.implementation')) - 1), que es 0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc. Los proxies estándar guardan ahí la dirección de su contrato de lógica, rellenada con ceros a la izquierda hasta 32 bytes.",
    },
    {
      question: "¿Cuál es la diferencia entre los proxies transparentes, UUPS y beacon?",
      answer:
        "Un proxy transparente tiene la función de actualización en el propio proxy y solo un admin puede llamarla. Un proxy UUPS pone la función de actualización en la implementación. Un beacon proxy pide la implementación a un contrato beacon aparte, así que una sola actualización del beacon mueve muchos proxies a la vez.",
    },
    {
      question: "¿Cómo averiguo quién puede actualizar un proxy?",
      answer:
        "En un proxy transparente, lee el slot de admin; si contiene un contrato ProxyAdmin, comprueba su owner(). En UUPS, revisa el control de acceso de la función de actualización de la implementación, a menudo owner() o un rol. En un beacon proxy, comprueba quién es el owner del beacon. Después averigua si esa dirección es una sola clave, una multisig o un timelock.",
    },
    {
      question: "¿Por qué el verificador dice que mi contrato no es un proxy?",
      answer:
        "Ninguna de sus comprobaciones encontró una dirección: los slots de implementación y beacon de EIP-1967 y el slot de EIP-1822 están vacíos, el código no es un clon ERC-1167 y el contrato no tiene una función implementation(). Puede ser un contrato normal o un patrón que la herramienta no lee, como un Diamond, un proxy de Safe o un proxy personalizado antiguo. Comprueba también que la URL del RPC pertenezca a la cadena en la que está el contrato.",
    },
    {
      question: "¿Funciona en cadenas distintas de Ethereum?",
      answer:
        "Sí, en cualquier cadena EVM: sustituye la URL RPC de Ethereum mainnet que viene por defecto por una URL RPC de esa cadena. Los slots son los mismos en todas partes. Aparecen enlaces del explorador para Ethereum, Sepolia, OP Mainnet, Base, Arbitrum One, Polygon y BNB Smart Chain; en otras cadenas obtienes las direcciones sin enlaces.",
    },
  ],
};
