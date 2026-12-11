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

// Every hash below is asserted in src/lib/__tests__/eip712-guide.test.ts: the Mail
// values against the EIP-712 reference implementation (assets/eip-712/Example.js),
// the USDC domain separator against DOMAIN_SEPARATOR() read from mainnet.

export const guide: ToolGuide = {
  heading: "Calculadora de hash de datos tipados EIP-712",
  features: [
    "Separador de dominio EIP-712, hash del struct y digest final 0x1901",
    "Muestra la cadena del tipo de dominio, la cadena del tipo primario y su hash de tipo",
    "Deriva EIP712Domain de los campos del dominio cuando los tipos no lo incluyen",
    "Structs anidados, arrays, string, bytes, bytesN, enteros, address y bool",
    "Mensajes de error que nombran el campo que falta o tiene el tipo equivocado",
    "Ejemplo Mail de EIP-712 de la especificación con un clic",
  ],
  body: (
    <>
      <Section title="Calcula el hash de datos tipados EIP-712">
        <P>
          Pega las cuatro partes de un payload de <C>signTypedData</C>: el JSON de{" "}
          <strong>Domain</strong>, el de <strong>Types</strong>, el de{" "}
          <strong>Message</strong> y el <strong>Tipo primario</strong> (el struct que se firma,
          como <C>Permit</C> o <C>Mail</C>). Pulsa <strong>Calcular hash</strong> para obtener el
          separador de dominio (paso 1), el hash del struct del mensaje (paso 2) y el digest final
          que firma una wallet (paso 3), además de la cadena del tipo de dominio, la cadena del
          tipo primario y su hash de tipo. Compara cada valor con lo que calcula tu contrato para
          encontrar dónde falla una firma.
        </P>
        <P>
          Puedes dejar <C>EIP712Domain</C> fuera de los tipos; en ese caso la herramienta lo
          construye a partir de los campos del dominio que hayas rellenado. Los enteros pueden ser
          números JSON, cadenas decimales o cadenas hex 0x (usa cadenas por encima de 2^53). El
          hash se calcula en tu navegador con{" "}
          <Ext href="https://viem.sh/docs/utilities/hashTypedData">viem</Ext>, sin ninguna llamada
          de red; la herramienta no envía ni guarda tus datos. Solo calcula hashes: no firma ni
          recupera al firmante.
        </P>
      </Section>

      <Section title="Cómo se construye el digest EIP-712">
        <P>
          La{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-712">especificación EIP-712</Ext>{" "}
          define tres pasos anidados:
        </P>
        <Pre label="EIP-712">{`
digest          = keccak256("\\x19\\x01" ‖ domainSeparator ‖ hashStruct(message))
domainSeparator = hashStruct(eip712Domain)
hashStruct(s)   = keccak256(typeHash ‖ encodeData(s))
typeHash        = keccak256(encodeType(typeOf(s)))
`}</Pre>
        <SubSection title="Paso 1: el separador de dominio">
          <P>
            El dominio es a su vez un struct, <C>EIP712Domain</C>, cuyo hash se calcula con{" "}
            <C>hashStruct</C>. Vincula una firma a una app, versión, cadena y contrato concretos,
            de modo que una firma para una testnet o para otro contrato no se puede reutilizar.
          </P>
        </SubSection>
        <SubSection title="Paso 2: typeHash y encodeData">
          <P>
            El hash de tipo es el keccak256 de la cadena de tipo, por ejemplo{" "}
            <C>Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)</C>.
            Después, encodeData escribe cada campo como una palabra de 32 bytes en el orden en que
            los enumera el tipo, y el keccak256 del hash de tipo más las palabras es el hash del
            struct.
          </P>
        </SubSection>
        <SubSection title="Paso 3: el prefijo 0x1901 y el digest final">
          <P>
            EIP-712 es una versión del estándar de datos firmados{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-191">ERC-191</Ext>: <C>0x19</C> marca
            datos firmados que no pueden ser una transacción RLP válida, y el byte de versión{" "}
            <C>0x01</C> indica que los 32 bytes siguientes son un separador de dominio. El digest
            es el keccak256 de esos 66 bytes más el hash del struct de 32 bytes.
          </P>
        </SubSection>
      </Section>

      <Section title="Los campos de EIP712Domain (y cuáles puedes omitir)">
        <Table
          head={["Campo", "Tipo", "Significado"]}
          rows={[
            [<C key="c">name</C>, "string", "Nombre de la app o del protocolo"],
            [<C key="c">version</C>, "string", "Versión mayor actual del dominio de firma"],
            [<C key="c">chainId</C>, "uint256", "Chain id de EIP-155"],
            [<C key="c">verifyingContract</C>, "address", "El contrato que verifica la firma"],
            [<C key="c">salt</C>, "bytes32", "Un salt para desambiguar, como último recurso"],
          ]}
        />
        <P>
          Los cinco son opcionales: la especificación dice que los diseñadores de protocolos solo
          necesitan incluir los campos que tengan sentido para su dominio. El tipo de dominio debe
          enumerar exactamente los campos que hashea el contrato, porque{" "}
          <C>EIP712Domain(string name,string version,uint256 chainId)</C> y la versión de cuatro
          campos dan separadores distintos para los mismos valores. Cuando la herramienta deriva
          el tipo de dominio, usa los campos presentes en tu JSON de dominio en el orden de
          arriba; si tu contrato usa otro orden, pon un <C>EIP712Domain</C> explícito en el JSON
          de tipos. La herramienta muestra el tipo de dominio que ha usado para que puedas
          compararlo.
        </P>
        <P>
          Para ver qué usa el contrato, llama a su función view <C>DOMAIN_SEPARATOR()</C> y
          compárala con el paso 1 o, si implementa{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-5267">ERC-5267</Ext>, lee los campos de{" "}
          <C>eip712Domain()</C>. No todos los contratos lo tienen: USDC en mainnet revierte con{" "}
          <C>eip712Domain()</C> pero expone <C>DOMAIN_SEPARATOR()</C>.
        </P>
      </Section>

      <Section title="Reglas de codificación que rompen firmas">
        <SubSection title="Structs anidados y la cadena de tipo">
          <P>
            Un struct que hace referencia a otros structs añade sus definiciones a su cadena de
            tipo, ordenadas por nombre. Haz clic en <strong>Cargar ejemplo de EIP-712</strong>{" "}
            para cargar el ejemplo Mail de la especificación, donde <C>Mail</C> tiene dos campos{" "}
            <C>Person</C>. La herramienta muestra:
          </P>
          <Pre label="Ejemplo Mail (EIP-712)">{`
Cadena de tipo        Mail(Person from,Person to,string contents)Person(string name,address wallet)
Hash de tipo          0xa0cedeb2dc280ba39b857546d74f5549c3a1d7bdc2dd96bf881f76108e23dac2
Separador de dominio  0xf2cee375fa42b42143804025fc449deafd50cc031ca257e0b194a650a912090f
Hash del mensaje      0xc52c0ee5d84264471806290a3f2c4cecfc5490626bf912d01f240d7a274b371e
Hash final EIP-712    0xbe609aee343fb3c4b28e1df9e632fca64fcfaede20f02e86244efddf30957bd2
`}</Pre>
          <P>
            Coinciden con la implementación de referencia que acompaña al EIP. El valor de un
            struct anidado se codifica como su propio <C>hashStruct</C>, así que un solo campo
            erróneo en lo más profundo cambia todos los hashes que hay por encima.
          </P>
        </SubSection>
        <SubSection title="string, bytes y arrays">
          <P>
            Los valores <C>string</C> y <C>bytes</C> se codifican como el keccak256 de su
            contenido, no como datos codificados en ABI. Un array se codifica como el keccak256 de
            la concatenación del encodeData de sus elementos, lo que en un array de structs
            significa sus hashes de struct. Los arrays de tamaño fijo, como <C>uint256[3]</C>,
            deben tener exactamente ese número de elementos.
          </P>
        </SubSection>
        <SubSection title="Enteros, direcciones y booleanos">
          <P>
            Los enteros se extienden con signo a 256 bits, las direcciones se codifican como{" "}
            <C>uint160</C> y los booleanos como 0 o 1, cada uno en una palabra de 32 bytes. Un
            campo cuyo tipo en el JSON es <C>uint256</C> mientras que el struct de Solidity dice{" "}
            <C>uint64</C> cambia la cadena de tipo y, por tanto, el hash de tipo, aunque el valor
            sea el mismo.
          </P>
        </SubSection>
      </Section>

      <Section title="Ejemplo práctico: permit de ERC-2612">
        <P>
          El dominio de abajo es USDC en mainnet (<C>0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48</C>)
          tal como se lee del contrato: <C>name()</C> devuelve <C>USD Coin</C> y{" "}
          <C>version()</C> devuelve <C>2</C>. El owner, el spender, el valor, el nonce y el
          deadline son ilustrativos: 1 USDC (6 decimales), nonce 0 y un deadline del 2027-01-01
          00:00 UTC.
        </P>
        <Pre label="Entradas">{`
Domain   {"name": "USD Coin", "version": "2", "chainId": 1,
          "verifyingContract": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48"}
Types    {"Permit": [{"name": "owner", "type": "address"},
                     {"name": "spender", "type": "address"},
                     {"name": "value", "type": "uint256"},
                     {"name": "nonce", "type": "uint256"},
                     {"name": "deadline", "type": "uint256"}]}
Message  {"owner": "0x1111111111111111111111111111111111111111",
          "spender": "0x2222222222222222222222222222222222222222",
          "value": "1000000", "nonce": 0, "deadline": 1798761600}
Tipo primario  Permit
`}</Pre>
        <Pre label="Salida">{`
Separador de dominio  0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335
Hash de tipo          0x6e71edae12b1b97f4d1f60370fef10105fa2faae0126114a169c64845d6126c9
Hash del mensaje      0x20e1c7850a9e91d327ad5dc58748f4f67480e873f3e4f227d024a2c3ac8b884a
Hash final EIP-712    0xa63a97a7ede854c8fe9a0ab478abcb2f60c3ed8517b2991ee3712f3864d39b62
`}</Pre>
        <P>
          El separador de dominio es igual al que devuelve el contrato en{" "}
          <C>DOMAIN_SEPARATOR()</C>, y el hash de tipo es igual a su <C>PERMIT_TYPEHASH()</C>, así
          que el dominio es correcto. Con <C>version</C> a <C>1</C> o <C>chainId</C> apuntando a
          una testnet, el hash del struct sigue siendo el mismo pero el separador de dominio y el
          digest cambian, y el token rechaza la firma. Para un permit real, lee el nonce actual
          del owner con <C>nonces(owner)</C>. Para preparar los campos del Permit, consulta el{" "}
          <ToolLink id="erc20-permit-generator" locale="es">
            generador de permit ERC-20 (EIP-2612)
          </ToolLink>
          , y luego pega aquí el dominio y el mensaje para comprobar los hashes.
        </P>
      </Section>

      <Section title="Depurar una firma que no se verifica">
        <P>
          Revisa los hashes de fuera hacia dentro: si el separador de dominio difiere, el problema
          está en el dominio; si solo difiere el hash del struct, está en los tipos o en el
          mensaje.
        </P>
        <List>
          <Item>
            <strong>chainId equivocado.</strong> Una firma hecha en una testnet no se verifica en
            mainnet, y una wallet conectada a la red equivocada firma el dominio equivocado.
          </Item>
          <Item>
            <strong>verifyingContract equivocado.</strong> Detrás de un proxy, usa la dirección
            del proxy (la que llaman los usuarios), no la de la implementación.
          </Item>
          <Item>
            <strong>Versión o nombre que no coinciden.</strong> Usa las cadenas exactas que
            hashea el contrato; USDC en mainnet es <C>USD Coin</C> y <C>2</C>, no <C>USDC</C> y{" "}
            <C>1</C>.
          </Item>
          <Item>
            <strong>Campos de dominio que faltan o sobran.</strong> Un dominio con <C>salt</C>, o
            sin <C>verifyingContract</C>, tiene una cadena de tipo de dominio distinta.
          </Item>
          <Item>
            <strong>El orden o los tipos de los campos difieren del struct de Solidity.</strong>{" "}
            La cadena de tipo debe coincidir carácter por carácter con el hash de tipo del
            contrato.
          </Item>
          <Item>
            <strong>Nonce ya usado o deadline vencido.</strong> Los hashes pueden ser correctos y
            la llamada revertir igualmente.
          </Item>
        </List>
        <P>
          Cuando el digest coincide, el problema está en la propia firma. Puedes{" "}
          <ToolLink id="ecdsa-signature" locale="es">
            separar una firma en r, s, v
          </ToolLink>{" "}
          para revisar sus partes, o calcular un hash de tipo por separado con la herramienta{" "}
          <ToolLink id="keccak-hash" locale="es">
            Hash Keccak-256
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Calcúlalo en código">
        <P>viem recibe las mismas cuatro partes que la herramienta:</P>
        <Pre label="TypeScript (viem)">{`
import { hashTypedData } from "viem";

const digest = hashTypedData({ domain, types, primaryType: "Permit", message });
`}</Pre>
        <P>
          En ethers v6, <C>TypedDataEncoder.hash(domain, types, value)</C> devuelve el digest.
          Pasa los tipos sin <C>EIP712Domain</C>: ethers construye el tipo de dominio a partir del
          objeto de dominio y deduce el tipo primario por sí mismo.
        </P>
        <Pre label="TypeScript (ethers v6)">{`
import { TypedDataEncoder } from "ethers";

const digest = TypedDataEncoder.hash(domain, { Permit: types.Permit }, message);
`}</Pre>
        <P>
          On-chain, el contrato <C>EIP712</C> de OpenZeppelin construye el dominio a partir de{" "}
          <C>name</C>, <C>version</C>, el chain id actual y <C>address(this)</C>, y{" "}
          <C>_hashTypedDataV4(structHash)</C> devuelve el digest:
        </P>
        <Pre label="Solidity (OpenZeppelin)">{`
bytes32 digest = _hashTypedDataV4(keccak256(abi.encode(
    keccak256("Mail(address to,string contents)"),
    mailTo,
    keccak256(bytes(mailContents))
)));
address signer = ECDSA.recover(digest, signature);
`}</Pre>
        <P>
          Tienes más herramientas para firmas y contratos en las{" "}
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
      question: "¿Cómo calculo un digest EIP-712 para signTypedData?",
      answer:
        "Pega el dominio, los tipos, el mensaje y el tipo primario del payload de signTypedData en la calculadora de arriba y pulsa Calcular hash. El digest es el keccak256 de 0x1901, el separador de dominio y el hash del struct del mensaje; en código, hashTypedData de viem o TypedDataEncoder.hash de ethers devuelven el mismo valor.",
    },
    {
      question: "¿Qué es el separador de dominio de EIP-712?",
      answer:
        "Es el hashStruct del struct EIP712Domain: el nombre de la app, la versión, el chain id, el contrato verificador y un salt opcional. Vincula una firma a un contrato en una cadena, para que no se pueda reutilizar en otro sitio. Los contratos suelen exponerlo como DOMAIN_SEPARATOR().",
    },
    {
      question: "¿Por qué mi firma EIP-712 no se verifica on-chain?",
      answer:
        "Normalmente porque el dominio difiere del del contrato: un chainId equivocado, la dirección de la implementación en lugar de la del proxy, un nombre o una versión distintos, o un campo de dominio de más o de menos. Si el separador de dominio coincide, compara la cadena de tipo y el hash del struct, y después revisa el nonce y el deadline.",
    },
    {
      question: "¿Qué significa el prefijo 0x1901?",
      answer:
        "0x19 es el prefijo de ERC-191 que impide que los datos firmados sean una transacción de Ethereum válida, y 0x01 es el byte de versión para datos estructurados, que indica que los 32 bytes siguientes son el separador de dominio. Detrás va el hash del struct del mensaje.",
    },
    {
      question: "¿Qué campos de EIP712Domain son obligatorios?",
      answer:
        "Ninguno por separado: la especificación permite que cada protocolo incluya solo los campos que tengan sentido para él, entre name, version, chainId, verifyingContract y salt. Lo importante es que el firmante y el contrato usen exactamente el mismo conjunto, en el mismo orden.",
    },
    {
      question: "¿Cómo se calcula el hash de structs anidados y arrays en EIP-712?",
      answer:
        "Un campo de struct anidado se codifica como el hashStruct de ese struct, y su definición se añade a la cadena de tipo del padre, ordenada por nombre. Un array se codifica como el keccak256 de la concatenación de las codificaciones de sus elementos, y los valores string y bytes como el keccak256 de su contenido.",
    },
  ],
};
