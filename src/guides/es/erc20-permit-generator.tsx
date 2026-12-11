import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every hash and error message below comes from src/lib/web3/permit.ts and is asserted in
// src/tools/__tests__/erc20-permit-generator-guide.test.tsx. The USDC domain separator
// equals DOMAIN_SEPARATOR() of USDC on Ethereum mainnet.

export const guide: ToolGuide = {
  heading: "Generador de datos tipados para permit ERC-20 (EIP-2612)",
  features: [
    "Genera los datos tipados Permit de EIP-2612 en JSON de eth_signTypedData_v4",
    "Calcula el separador de dominio, el hash del struct Permit y el digest EIP-712",
    "Valida direcciones (con checksum EIP-55), valores uint256 y chain ID en cada campo",
    "Ejemplo de USDC en Ethereum con un solo clic",
    "Fija el deadline en 24 horas a partir de ahora",
    "Snippet de viem que firma en una wallet y llama a permit()",
    "Nunca pide una clave privada",
  ],
  body: (
    <>
      <Section title="Genera un permit para firmar">
        <P>
          Rellena el dominio del token (<strong>Nombre del token</strong>, <strong>Versión</strong>,{" "}
          <strong>Chain ID</strong>,{" "}
          <strong>Dirección del contrato del token (verifyingContract)</strong>) y la aprobación (
          <strong>Dirección del propietario</strong>, <strong>Dirección del spender</strong>,{" "}
          <strong>Valor (unidades raw)</strong>, <strong>Nonce</strong>,{" "}
          <strong>Deadline (segundos Unix)</strong>) y pulsa{" "}
          <strong>Generar datos tipados y digest</strong>.{" "}
          <strong>Cargar ejemplo de USDC</strong> rellena USDC en Ethereum con una aprobación a
          Permit2 de Uniswap y lo genera al instante.
        </P>
        <P>La herramienta devuelve:</P>
        <List>
          <Item>
            <strong>Digest EIP-712 (lo que firma el propietario)</strong>, el valor de 32 bytes que
            firma una wallet;
          </Item>
          <Item>
            <strong>Separador de dominio</strong>, para compararlo con{" "}
            <C>DOMAIN_SEPARATOR()</C> del token;
          </Item>
          <Item>
            <strong>Hash del struct Permit</strong>, el hash de la propia aprobación;
          </Item>
          <Item>
            <strong>Datos tipados (JSON de eth_signTypedData_v4)</strong>, listos para una petición
            a la wallet;
          </Item>
          <Item>
            un snippet de viem que pide a una wallet conectada que firme y después llama a{" "}
            <C>permit()</C>.
          </Item>
        </List>
        <P>
          La herramienta no firma nada y no tiene ningún campo para la clave privada. El
          propietario firma los datos tipados en su propia wallet, y el snippet divide la firma en{" "}
          <C>v</C>, <C>r</C> y <C>s</C> para la llamada al contrato.
        </P>
      </Section>

      <Section title="Cómo funcionan los permits de EIP-2612">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-2612">EIP-2612</Ext> añade{" "}
          <C>permit(owner, spender, value, deadline, v, r, s)</C> a ERC-20. En lugar de enviar una
          transacción <C>approve</C>, el propietario firma un mensaje{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-712">EIP-712</Ext>, y cualquiera puede
          enviarlo. El token reconstruye el digest, recupera al firmante, comprueba que es el
          propietario, comprueba el deadline, consume el nonce y fija el allowance. El digest es:
        </P>
        <Pre label="Digest EIP-2612">{`
digest = keccak256(0x1901 || DOMAIN_SEPARATOR || hashStruct(Permit))

Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)
EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)
`}</Pre>
        <P>
          Con <strong>Cargar ejemplo de USDC</strong> (nombre <C>USD Coin</C>, versión <C>2</C>,
          cadena 1, propietario <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>, spender{" "}
          <C>0x000000000022D473030F116dDEE9F6B43aC78BA3</C>, valor <C>1000000000</C> (1,000 USDC),
          nonce 0, deadline <C>1893456000</C>) la herramienta muestra:
        </P>
        <Table
          caption="Hashes del ejemplo de USDC"
          head={["Resultado", "Valor"]}
          rows={[
            ["Hash del tipo Permit", <C key="v">0x6e71edae12b1b97f4d1f60370fef10105fa2faae0126114a169c64845d6126c9</C>],
            ["Separador de dominio", <C key="v">0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335</C>],
            ["Hash del struct Permit", <C key="v">0x46764ace6c21974e5d7e3130aeeb83ec9985cc0754c64accc42a5a4707e9f73d</C>],
            ["Digest EIP-712", <C key="v">0xd0a23d61376c7d0d7dce4b2ae9a7199ca61d79cd8493daaaea5c7e366e66f830</C>],
          ]}
        />
        <P>
          El separador de dominio es el valor que devuelve el propio <C>DOMAIN_SEPARATOR()</C> de
          USDC en Ethereum mainnet. Para ver cada paso de EIP-712 con cualquier struct, usa el{" "}
          <ToolLink id="eip712-hasher" locale="es">
            hasher EIP-712
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Acierta exactamente con el dominio">
        <P>
          El nombre y la versión se hashean byte a byte, y la herramienta no les quita espacios. Un
          solo carácter erróneo da otro separador de dominio, la firma se recupera a otra dirección
          y <C>permit()</C> revierte. Con el ejemplo de USDC:
        </P>
        <Table
          caption="Separadores de dominio con valores de dominio de USDC incorrectos"
          head={["Cambio", "Separador de dominio"]}
          rows={[
            ["Correcto (USD Coin, 2, cadena 1)", <C key="v">0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335</C>],
            ["Versión 1 en lugar de 2", <C key="v">0x53af746ecdec49e555bd241cdef7a4e3f4012770364b774a3f9b60cc4ae63717</C>],
            ["Nombre USDC en lugar de USD Coin", <C key="v">0xe6984e982685c9d14478427463a34399d82bb28b963be70b7da59d2d666963f5</C>],
            ["Chain ID 8453 en lugar de 1", <C key="v">0x482341c5e8fa836a1bebe0ca8233192058cfaf2d09db7b338f9a268b29180a11</C>],
          ]}
        />
        <P>
          Lee los valores del contrato, no de una lista de tokens: <C>name()</C>,{" "}
          <C>version()</C> si el token lo tiene, o <C>eip712Domain()</C> de{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-5267">EIP-5267</Ext>, que implementan los
          tokens recientes de OpenZeppelin. La mayoría de los tokens <C>ERC20Permit</C> de
          OpenZeppelin usan la versión <C>1</C>; USDC usa <C>2</C>. Si el Separador de dominio de la
          herramienta coincide con <C>DOMAIN_SEPARATOR()</C> del token, el dominio es correcto.
        </P>
      </Section>

      <Section title="Reglas de los campos y mensajes de error">
        <List>
          <Item>
            <strong>Valor</strong> va en la unidad más pequeña del token: 1 USDC (6 decimales) es{" "}
            <C>1000000</C>. Convierte las cantidades legibles con el{" "}
            <ToolLink id="token-decimals-converter" locale="es">
              convertidor de decimales de token
            </ToolLink>
            . El máximo,{" "}
            <C>115792089237316195423570985008687907853269984665640564039457584007913129639935</C>{" "}
            (2^256 - 1), es una aprobación ilimitada.
          </Item>
          <Item>
            <strong>Nonce</strong> debe ser igual a <C>nonces(owner)</C> en el token en este
            momento. Cada permit que se ejecuta con éxito lo incrementa, así que una firma con un
            nonce antiguo deja de funcionar.
          </Item>
          <Item>
            <strong>Deadline</strong> es un tiempo Unix en segundos;{" "}
            <strong>Fijar en 24 horas a partir de ahora</strong> rellena uno. Se acepta un valor en
            milisegundos, pero significa una fecha muy lejana en el futuro. Compruébalo con el{" "}
            <ToolLink id="epoch-converter" locale="es">
              convertidor de epoch
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Las direcciones</strong> pueden ir en minúsculas, y la herramienta les aplica el
            checksum, o mezclando mayúsculas y minúsculas con un checksum EIP-55 válido. Un checksum
            roto se rechaza.
          </Item>
        </List>
        <P>Cada error nombra el campo, por ejemplo:</P>
        <Pre label="Mensajes de error">{`
Dirección del spender: introduce una dirección válida (0x seguido de 40 dígitos hex, con un checksum correcto si mezcla mayúsculas y minúsculas).
Valor (unidades raw): introduce un número entero de 0 a 2^256 - 1.
Chain ID: introduce un número entero positivo, como 1 para Ethereum.
`}</Pre>
      </Section>

      <Section title="Tokens que no siguen EIP-2612">
        <P>
          No todos los ERC-20 tienen <C>permit</C>, y algunos usan un mensaje distinto. DAI en
          Ethereum mainnet firma <C>Permit(holder, spender, nonce, expiry, allowed)</C>, y el
          dominio de UNI no tiene campo de versión. Esta herramienta no genera ninguno de los dos.
          Para tokens sin permit, Permit2 de Uniswap necesita un approve normal al contrato Permit2
          y después usa sus propios mensajes firmados. Revisa el código fuente del token antes de
          confiar en un permit.
        </P>
      </Section>

      <Section title="Privacidad y seguridad">
        <P>
          Todo se calcula en tu navegador; la herramienta no hace ninguna petición de red ni lee
          nada de la cadena. Eso también significa que no puede comprobar el nonce ni el dominio
          por ti, así que compáralos tú con el contrato.
        </P>
        <P>
          Una firma de permit tiene tanto poder como una transacción approve, y firmarla no le
          cuesta nada al propietario, lo que la convierte en un objetivo habitual de phishing.
          Antes de firmar, revisa el spender, el valor y el deadline en la ventana de la wallet.
          Para inspeccionar una firma después,{" "}
          <ToolLink id="ecdsa-signature" locale="es">
            divídela en r, s y v
          </ToolLink>{" "}
          o{" "}
          <ToolLink id="signature-verifier" locale="es">
            verifica quién la firmó
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Qué contiene una firma de permit EIP-2612?",
      answer:
        "El propietario firma el digest EIP-712 de Permit(owner, spender, value, nonce, deadline) en el dominio del token: su nombre, versión, chain ID y dirección. La función permit del token reconstruye este digest, recupera al firmante y fija el allowance si el firmante es el propietario, el nonce coincide y el deadline no ha pasado.",
    },
    {
      question: "¿Por qué permit() revierte con una firma no válida?",
      answer:
        "Normalmente el dominio o el nonce son incorrectos. Compara el Separador de dominio de la herramienta con DOMAIN_SEPARATOR() del token; si son distintos, el nombre, la versión, el chain ID o la dirección del token no son correctos. Después comprueba que el nonce es igual a nonces(owner) y que el deadline sigue estando en el futuro.",
    },
    {
      question: "¿Qué versión usa USDC para permit?",
      answer:
        "USDC en Ethereum usa el nombre USD Coin y la versión 2. Con el chain ID 1 y la dirección de USDC, esto da el separador de dominio 0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335, el mismo valor que devuelve DOMAIN_SEPARATOR() de USDC.",
    },
    {
      question: "¿Esta herramienta necesita mi clave privada?",
      answer:
        "No. Solo genera los datos tipados y el digest. El propietario firma en su propia wallet con eth_signTypedData_v4, y el snippet de viem incluido muestra cómo pedir esa firma y enviar permit().",
    },
    {
      question: "¿Puedo usarla para permits de DAI?",
      answer:
        "No para DAI en Ethereum mainnet. DAI usa un permit más antiguo con holder, spender, nonce, expiry y un booleano allowed, así que los datos tipados y el digest son distintos de los de EIP-2612.",
    },
  ],
};
