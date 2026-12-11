import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { knownRoleIds } from "@/lib/web3/access-control";

// Role ids come from the tool's own constants. The analysis results quoted below
// are asserted in src/tools/__tests__/access-control-visualizer-guide.test.tsx.
const roleRows = Object.entries(knownRoleIds).map(([name, id]) => [
  <C key="n">{name}</C>,
  name === "DEFAULT_ADMIN_ROLE" ? "0x00 (bytes32 cero)" : <C key="d">{`keccak256("${name}")`}</C>,
  <C key="i">{id}</C>,
]);

export const guide: ToolGuide = {
  heading: "Visualizador de control de acceso de smart contracts",
  features: [
    "Clasifica un ABI como AccessControl, Ownable o basado en roles a partir de los nombres de sus funciones",
    "Agrupa las funciones privilegiadas bajo OWNER, DEFAULT_ADMIN_ROLE y roles convencionales",
    "Advertencias por transferencia de propiedad en un solo paso, renounceOwnership y funciones sin protección",
    "Analiza un contrato desplegado sin ABI ni clave de API, siguiendo los proxies hasta la implementación",
    "Lee on-chain el propietario, el propietario pendiente, el admin por defecto, el estado de pausa, los admins de cada rol y sus miembros",
  ],
  body: (
    <>
      <Section title="Analiza quién controla un contrato">
        <P>
          La herramienta tiene dos modos de entrada. En <strong>ABI directo</strong>, pega el ABI
          del contrato en <strong>ABI del contrato (JSON)</strong>. En{" "}
          <strong>Dirección del contrato</strong>, introduce la dirección y deja o cambia la{" "}
          <strong>URL RPC</strong>. Después pulsa <strong>Analizar control de acceso</strong>.
        </P>
        <P>El resultado muestra:</P>
        <List>
          <Item>
            el <strong>Tipo de control de acceso</strong>: <C>AccessControl</C> cuando las
            funciones incluyen <C>hasRole</C> y <C>getRoleAdmin</C>, <C>Ownable</C> con{" "}
            <C>owner</C> y <C>transferOwnership</C>, <C>Roles</C> solo con <C>hasRole</C>, y en
            cualquier otro caso <C>Unknown</C>;
          </Item>
          <Item><strong>Advertencias de seguridad</strong>, cuando corresponda alguna;</Item>
          <Item>
            la <strong>Jerarquía de roles</strong>, con cada rol sangrado bajo su rol admin;
          </Item>
          <Item>
            <strong>Roles y funciones</strong>, las funciones agrupadas bajo cada rol;
          </Item>
          <Item>
            <strong>Funciones que modifican el estado</strong> cuyo nombre contiene <C>set</C>,{" "}
            <C>change</C>, <C>update</C>, <C>withdraw</C>, <C>transfer</C>, <C>grant</C> o{" "}
            <C>revoke</C>, como lista de comprobación para revisar a mano.
          </Item>
        </List>
        <P>
          El modo ABI se ejecuta por completo en tu navegador. El modo de dirección envía
          peticiones JSON-RPC de solo lectura desde tu navegador a la URL RPC del campo, que de
          inicio es un endpoint público de Ethereum mainnet (
          <C>https://ethereum-rpc.publicnode.com</C>), así que ese proveedor ve la dirección.
          Para otra cadena EVM, pega la URL RPC de esa cadena.
        </P>
      </Section>

      <Section title="Cómo leer un ABI: un ejemplo con Ownable">
        <P>
          El análisis del ABI se basa en los nombres de las funciones y en su mutabilidad, no en
          el código. Un ABI con <C>owner</C>, <C>transferOwnership</C>,{" "}
          <C>renounceOwnership</C>, <C>mint</C>, <C>setFee</C> y <C>withdraw</C> da:
        </P>
        <Pre label="Resultado">{`
Tipo de control de acceso          Ownable
Advertencias de seguridad          Se detectó una transferencia de propiedad en un solo paso - considera usar una transferencia en dos pasos
                                   renounceOwnership() presente - asegúrate de que sea intencional permitir abandonar el contrato
Roles y funciones                  OWNER: transferOwnership(), renounceOwnership()
                                   MINTER_ROLE: mint()
Funciones que modifican el estado  transferOwnership() setFee() withdraw()
`}</Pre>
        <P>
          Aquí <C>MINTER_ROLE</C> es una etiqueta, no un rol on-chain: las funciones cuyo nombre
          contiene <C>mint</C>, <C>pause</C>, <C>burn</C> o <C>upgrade</C> se agrupan bajo el
          nombre de rol convencional correspondiente. Solo en un contrato <C>AccessControl</C>{" "}
          esos roles reciben <C>DEFAULT_ADMIN_ROLE</C> como admin supuesto, lo que los coloca un
          nivel por debajo de él en la jerarquía. Las funciones que reciben un argumento cuyo
          nombre contiene <C>role</C> también se reúnen en un grupo <C>ROLE_BASED_ACCESS</C>.
        </P>
        <P>
          Como se basa en los nombres, el modo ABI no puede saber si <C>setFee</C> está realmente
          protegida por <C>onlyOwner</C>, y funciones corrientes como el <C>transfer</C> de un
          ERC-20 aparecen en la lista de funciones que modifican el estado. Lee el código fuente
          para confirmar cada una. El ABI tiene que ser un array JSON; un artefacto de compilación
          completo como <C>{`{"abi": [...]}`}</C> se rechaza, así que pega solo su valor{" "}
          <C>abi</C>.
        </P>
      </Section>

      <Section title="Analizar un contrato desplegado por su dirección">
        <P>
          El modo de dirección no necesita ABI ni clave de API de un explorador. Primero averigua
          si la dirección es un proxy (clon ERC-1167, slot de implementación o de beacon EIP-1967,
          slot EIP-1822, una función <C>implementation()</C>, o el antiguo slot{" "}
          <C>org.zeppelinos.proxy.implementation</C> de OpenZeppelin) y después lee el código de
          la implementación. El dispatcher de funciones de Solidity compara el selector de 4
          bytes de la llamada con constantes que se empujan a la pila, así que la herramienta
          busca en el bytecode los selectores de una lista fija de funciones conocidas: las
          funciones de Ownable y Ownable2Step, las funciones de AccessControl con los getters
          enumerables, <C>defaultAdmin</C>, los getters <C>DEFAULT_ADMIN_ROLE</C>,{" "}
          <C>MINTER_ROLE</C>, <C>PAUSER_ROLE</C>, <C>BURNER_ROLE</C> y <C>UPGRADER_ROLE</C>,{" "}
          <C>paused</C>, <C>pause</C>, <C>unpause</C>, <C>mint</C>, <C>burn</C>,{" "}
          <C>burnFrom</C>, <C>upgradeTo</C> y <C>upgradeToAndCall</C>.
        </P>
        <P>
          Luego llama a las funciones de lectura que ha encontrado, a través del proxy, y las
          muestra en <strong>Estado on-chain</strong>: el tipo de proxy y la implementación, el
          admin del proxy, las direcciones de <C>owner()</C>, <C>pendingOwner()</C> y{" "}
          <C>defaultAdmin()</C>, el valor de <C>paused()</C> y, para cada rol conocido, su admin
          según <C>getRoleAdmin</C> y, en contratos AccessControlEnumerable, su número de
          miembros con hasta 10 miembros. El admin leído de la cadena sustituye al supuesto en la
          jerarquía.
        </P>
        <P>
          Las funciones con otros nombres, o con tipos de parámetros distintos, no están en la
          lista y no se muestran, y los roles personalizados con otros nombres no se leen. Para
          tener la visión completa, pega también el ABI verificado en el modo ABI directo.
        </P>
      </Section>

      <Section title="Identificadores de rol">
        <P>
          En{" "}
          <Ext href="https://docs.openzeppelin.com/contracts/5.x/access-control">
            OpenZeppelin AccessControl
          </Ext>
          , un rol es un <C>bytes32</C>, normalmente el hash keccak256 de su nombre. Cada rol
          tiene un rol admin cuyos titulares pueden concederlo y revocarlo, y{" "}
          <C>DEFAULT_ADMIN_ROLE</C> es el admin por defecto de todos los roles, incluido él mismo.
          Estos son los ids que usa la herramienta:
        </P>
        <Table caption="Ids de rol que usa el visualizador" head={["Rol", "Derivación", "Id"]} rows={roleRows} />
        <P>
          Para calcular el id de cualquier otro nombre de rol, calcula su hash con la{" "}
          <ToolLink id="keccak-hash" locale="es">herramienta Keccak-256</ToolLink>.
        </P>
      </Section>

      <Section title="Qué significan las advertencias">
        <List>
          <Item>
            <strong>Transferencia de propiedad en un solo paso</strong>: el contrato tiene{" "}
            <C>transferOwnership</C> pero no <C>acceptOwnership</C>. Una errata en la dirección
            del nuevo propietario entrega el contrato a una dirección que nadie controla.
            Ownable2Step de OpenZeppelin obliga al nuevo propietario a aceptar primero.
          </Item>
          <Item>
            <strong>renounceOwnership() presente</strong>: el propietario puede renunciar a la
            propiedad para siempre, lo que también desactiva todas las funciones{" "}
            <C>onlyOwner</C>.
          </Item>
          <Item>
            <strong>Se detectaron funciones privilegiadas pero no se encontró control de acceso</strong>:
            existe una función con <C>mint</C>, <C>burn</C>, <C>pause</C>, <C>upgrade</C> o{" "}
            <C>withdraw</C> en su nombre, pero nada la protege: no hay <C>owner</C>,{" "}
            <C>hasRole</C>, <C>getRoleAdmin</C> ni <C>defaultAdmin</C>, ninguna función que
            reciba un argumento de rol, ningún helper <C>onlyX</C> y ninguna función de rol de
            OpenZeppelin 2.x como <C>isMinter</C>. Los grupos de roles convencionales (MINTER_ROLE
            para <C>mint</C>, etc.) son solo agrupaciones por nombre y no cuentan como control de
            acceso, así que un ABI con un <C>mint</C> aislado recibe la advertencia. Los{" "}
            <C>burn(uint256)</C> y <C>burnFrom(address,uint256)</C> estándar de ERC20Burnable no
            cuentan como privilegiados, ya que solo queman los tokens propios del llamante o los
            que tiene aprobados.
          </Item>
          <Item>
            <strong>Funciones que modifican el estado</strong>: más de cinco funciones con{" "}
            <C>set</C>, <C>change</C> o <C>update</C> en su nombre.
          </Item>
        </List>
        <P>
          Cuando sepas quién es el propietario o el admin, comprueba qué es. Una cuenta normal
          significa que una sola clave controla el contrato; una multisig o un timelock añaden
          firmantes o un retardo. Para proxies, el{" "}
          <ToolLink id="proxy-implementation-checker" locale="es">comprobador de implementación de proxies</ToolLink>{" "}
          muestra los slots de implementación y de admin, y el{" "}
          <ToolLink id="timelock-transaction-builder" locale="es">constructor de transacciones de timelock</ToolLink>{" "}
          ayuda a preparar las llamadas de admin que pasan por un timelock.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo averiguo quién es el propietario de un smart contract?",
      answer:
        "Llama a su función owner(), o usa el modo Dirección del contrato de esta herramienta: detecta owner(), pendingOwner() y defaultAdmin() en el bytecode, las llama a través de la URL RPC que indiques y muestra las direcciones, siguiendo antes un proxy hasta su implementación.",
    },
    {
      question: "¿Qué es DEFAULT_ADMIN_ROLE?",
      answer:
        "En OpenZeppelin AccessControl es el rol con id 0x00. Es el admin por defecto de todos los roles, incluido él mismo, así que sus titulares pueden conceder y revocar todos los roles que no tengan otro admin configurado.",
    },
    {
      question: "¿Necesito el ABI para analizar un contrato desplegado?",
      answer:
        "No. El modo de dirección busca en el bytecode desplegado los selectores de funciones de control de acceso conocidas y lee el estado on-chain. Las funciones con otros nombres no se encuentran, así que pegar el ABI verificado en el modo ABI directo da una lista más completa.",
    },
    {
      question: "¿Por qué la herramienta muestra roles que el contrato no tiene?",
      answer:
        "En el modo ABI, los roles se deducen de los nombres de las funciones: una función que contiene mint se agrupa bajo MINTER_ROLE incluso en un contrato Ownable que no tiene roles. Trata los nombres de rol como grupos de funciones privilegiadas y confirma las comprobaciones reales en el código fuente.",
    },
    {
      question: "¿El visualizador envía mis datos a algún sitio?",
      answer:
        "El modo ABI directo se ejecuta solo en tu navegador. El modo Dirección del contrato envía peticiones JSON-RPC de solo lectura desde tu navegador a la URL RPC del formulario, por defecto un endpoint público de Ethereum mainnet.",
    },
  ],
};
