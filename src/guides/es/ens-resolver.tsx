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

// The input handling and messages below are asserted in
// src/tools/__tests__/ens-resolver-guide.test.tsx. The vitalik.eth address is the
// name's live ENS record, read through the tool's /api/ens route.

export const guide: ToolGuide = {
  heading: "Resolutor de nombres ENS",
  features: [
    "Resuelve un nombre .eth o un subnombre a su dirección de Ethereum en mainnet",
    "Normalización de nombres ENSIP-15 antes de la comprobación de .eth y de la búsqueda",
    "Error claro, con el motivo, para los nombres que no superan la normalización",
    "Búsqueda a través del Universal Resolver, que también gestiona subnombres comodín",
    "Fallback entre tres endpoints RPC públicos de Ethereum",
    "URL RPC personalizada opcional, consultada directamente desde el navegador con CCIP-Read activado",
    "Resultado con checksum EIP-55 y botón para copiar",
  ],
  body: (
    <>
      <Section title="Resuelve un nombre ENS a una dirección">
        <P>
          Escribe un nombre como <C>vitalik.eth</C> en <strong>Nombre ENS</strong> y pulsa{" "}
          <strong>Resolver dirección</strong>. La herramienta lee el registro de dirección de
          Ethereum del nombre en mainnet y lo muestra en{" "}
          <strong>Dirección Ethereum resuelta</strong>, con checksum EIP-55 y listo para copiar.
          Para <C>vitalik.eth</C> es <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>.
        </P>
        <P>
          La respuesta son datos en vivo: es la dirección que el propietario del nombre tenga
          configurada en el resolver en este momento, y el propietario puede cambiarla cuando
          quiera. Vuelve a resolver el nombre justo antes de enviar fondos y compara la dirección
          completa, no solo los primeros y últimos caracteres.
        </P>
        <P>
          La herramienta solo hace resolución directa: de nombre a dirección de Ethereum. No
          busca el nombre principal de una dirección (resolución inversa), avatares, registros de
          texto ni direcciones de otras cadenas.
        </P>
      </Section>

      <Section title="Cómo funciona la resolución de ENS">
        <P>
          El <Ext href="https://docs.ens.domains/">Ethereum Name Service</Ext> guarda los nombres
          en un contrato de registro en la mainnet de Ethereum. Cada nombre apunta a un contrato
          resolver, y el resolver contiene los registros: la dirección de Ethereum, direcciones en
          otras cadenas, registros de texto, etc. On-chain, un nombre se identifica por su
          namehash, un keccak256 recursivo de sus etiquetas, así que la ortografía exacta de cada
          etiqueta importa.
        </P>
        <P>
          La herramienta usa <C>getEnsAddress</C> de viem, que envía una sola llamada al{" "}
          <Ext href="https://docs.ens.domains/resolvers/universal">ENS Universal Resolver</Ext>.
          Ese contrato encuentra el resolver adecuado para el nombre, incluido el resolver comodín
          de un padre (<Ext href="https://docs.ens.domains/ensip/10">ENSIP-10</Ext>) para los
          subnombres que no tienen entrada propia, y devuelve el registro de dirección.
        </P>
        <SubSection title="Normalización de nombres (ENSIP-15)">
          <P>
            Antes de la búsqueda, el nombre se normaliza según{" "}
            <Ext href="https://docs.ens.domains/ensip/15">ENSIP-15</Ext>, las mismas reglas que
            aplican la app de ENS y las wallets. La normalización pasa las letras a minúsculas y
            lleva los caracteres equivalentes a una sola forma, así que <C>Vitalik.eth</C> y{" "}
            <C> vitalik.eth </C> se resuelven ambos como <C>vitalik.eth</C>, y <C>nick.ETH</C>{" "}
            como <C>nick.eth</C>: el sufijo <C>.eth</C> se comprueba después de la normalización.
            Los nombres que no se pueden normalizar nunca se pueden registrar, así que la
            herramienta los rechaza sin ninguna petición de red y muestra el motivo, por ejemplo{" "}
            <C>Nombre ENS no válido, no supera la normalización ENSIP-15: Invalid label &quot;a_b&quot;: underscore allowed only at start</C>
            :
          </P>
          <Table
            head={["Entrada", "Normalizado", "Por qué"]}
            rows={[
              [<C key="i">Vitalik.eth</C>, <C key="n">vitalik.eth</C>, "Las letras pasan a minúsculas"],
              [<C key="i">nick.ETH</C>, <C key="n">nick.eth</C>, "El sufijo también pasa a minúsculas"],
              [<C key="i">_ab.eth</C>, <C key="n">_ab.eth</C>, "Se permite un guion bajo al principio de una etiqueta"],
              [<C key="i">a_b.eth</C>, "No válido", <>En cualquier otro sitio no: <C key="r">underscore allowed only at start</C></>],
              [<C key="i">vitalik..eth</C>, "No válido", <>Etiqueta vacía: <C key="r">empty label</C></>],
              [<C key="i">abc def.eth</C>, "No válido", <>No se permiten espacios: <C key="r">disallowed character: &quot; &quot; {"{20}"}</C></>],
            ]}
          />
        </SubSection>
        <SubSection title="Nombres offchain (CCIP-Read)">
          <P>
            Algunos nombres guardan sus registros fuera de mainnet: el resolver responde con un
            error <C>OffchainLookup</C> de{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-3668">EIP-3668 (CCIP-Read)</Ext> que
            indica al cliente a qué URL de gateway preguntar. Los nombres bajo <C>base.eth</C>,
            por ejemplo, funcionan así. La búsqueda por defecto se ejecuta en un servidor y no
            sigue esas URL de gateway, así que un nombre de este tipo falla con{" "}
            <strong>Error al resolver el nombre ENS</strong>. Añade una URL RPC personalizada (ver
            abajo) para resolverlo: esa búsqueda se ejecuta en tu navegador con CCIP-Read activado.
          </P>
        </SubSection>
      </Section>

      <Section title="Usa tu propio endpoint RPC">
        <P>
          Abre <strong>Ajustes avanzados</strong> y pega un endpoint de la mainnet de Ethereum en{" "}
          <strong>URL RPC personalizada (opcional)</strong>, por ejemplo uno de tu proveedor de
          nodos con tu clave de API. Con una URL personalizada la herramienta no usa su ruta de
          servidor en absoluto: tu navegador envía la petición directamente a tu endpoint, sigue
          las búsquedas en gateways CCIP-Read y se rinde tras un tiempo de espera de 10 segundos y
          un reintento. El endpoint debe ser un RPC de la mainnet de Ethereum, porque los nombres
          ENS viven en mainnet; un endpoint de testnet o de L2 no los resolverá. Tu navegador
          tiene que poder llamarlo, así que un endpoint que bloquea las peticiones cross-origin
          muestra <strong>Error al resolver el nombre ENS</strong>.
        </P>
      </Section>

      <Section title="Mensajes de error y qué significan">
        <Table
          head={["Mensaje", "Causa"]}
          rows={[
            ["Introduce un nombre ENS", "El campo está vacío."],
            [
              "El nombre ENS debe terminar en .eth",
              <>
                El nombre normalizado no termina en <C>.eth</C>, por ejemplo <C>vitalik.com</C> o
                solo <C>vitalik</C>. Los nombres DNS como <C>.com</C> o <C>.xyz</C> no son
                compatibles. Las mayúsculas y minúsculas no importan: <C>nick.ETH</C> se acepta.
              </>,
            ],
            [
              "Nombre ENS no válido, no supera la normalización ENSIP-15: ...",
              "El nombre contiene un carácter o una etiqueta que ENSIP-15 no permite; el motivo va después de los dos puntos. No se envía ninguna petición.",
            ],
            [
              "El nombre ENS es demasiado largo (máximo 253 caracteres)",
              "El nombre es más largo de lo que puede ser un nombre DNS. No se envía ninguna petición.",
            ],
            [
              "Nombre ENS no encontrado o no registrado",
              "El nombre no tiene registro de dirección de Ethereum o no está registrado.",
            ],
            [
              "Error al resolver el nombre ENS",
              "Todos los endpoints RPC fallaron o agotaron el tiempo de espera, no se pudo contactar con el RPC personalizado, o el nombre necesita una búsqueda offchain (CCIP-Read) y no hay ningún RPC personalizado configurado.",
            ],
          ]}
        />
      </Section>

      <Section title="Errores comunes">
        <List>
          <Item>
            <strong>Fiarse de un nombre parecido.</strong> La normalización unifica los caracteres
            equivalentes, pero no puede decirte que el nombre que te han enviado es el que
            querías. Revisa la ortografía y comprueba la dirección resuelta con una fuente de
            confianza.
          </Item>
          <Item>
            <strong>Dar por hecho que la dirección es permanente.</strong> El propietario de un
            nombre, o de su padre, puede apuntarlo a otro sitio, y un nombre caducado lo puede
            registrar otra persona.
          </Item>
          <Item>
            <strong>Confundir el registro de dirección con el propietario.</strong> La dirección a
            la que resuelve un nombre es un registro que configura el propietario; no tiene por
            qué ser la wallet del propio propietario.
          </Item>
          <Item>
            <strong>Esperar resolución inversa.</strong> Que un nombre resuelva a una dirección no
            significa que esa dirección haya configurado ese nombre como su nombre principal.
          </Item>
        </List>
      </Section>

      <Section title="Privacidad: esta herramienta hace peticiones de red">
        <P>
          Resolver un nombre necesita datos de Ethereum, así que esta herramienta, a diferencia de
          la mayoría de las herramientas de Buidl Now!, no se ejecuta solo en tu navegador:
        </P>
        <List>
          <Item>
            <strong>Sin un RPC personalizado</strong>, tu navegador envía el nombre a una ruta de
            servidor de Buidl Now!, que consulta endpoints RPC públicos de Ethereum (PublicNode,
            1RPC y dRPC, en ese orden) hasta que uno responde. Esos proveedores ven el nombre como
            parte de un <C>eth_call</C>. La ruta nunca acepta una URL RPC desde la petición y no
            sigue gateways CCIP-Read.
          </Item>
          <Item>
            <strong>Con un RPC personalizado</strong>, nada pasa por el servidor de Buidl Now!: tu
            navegador llama directamente a tu endpoint y, para los nombres offchain, a la URL de
            gateway a la que apunta el resolver del nombre. Tu clave de API se queda en tu
            navegador.
          </Item>
        </List>
      </Section>

      <Section title="Resuelve nombres ENS en código">
        <P>La búsqueda de la herramienta es la llamada estándar de viem:</P>
        <Pre label="TypeScript (viem)">{`
import { createPublicClient, http } from "viem";
import { mainnet } from "viem/chains";
import { normalize } from "viem/ens";

const client = createPublicClient({ chain: mainnet, transport: http() });
const address = await client.getEnsAddress({ name: normalize("vitalik.eth") });
// 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045, or null when there is no record
`}</Pre>
        <P>
          En ethers v6, <C>provider.resolveName(&quot;vitalik.eth&quot;)</C> devuelve la misma
          dirección. Normaliza siempre la entrada del usuario antes de calcular el hash de un
          nombre o resolverlo, o el namehash no coincidirá con el registrado.
        </P>
        <P>
          Para comprobar una dirección pegada, usa la herramienta de{" "}
          <ToolLink id="address-checksum" locale="es">
            checksum de direcciones
          </ToolLink>
          . Para verificar que un mensaje firmado viene de la dirección resuelta, usa el{" "}
          <ToolLink id="signature-verifier" locale="es">
            verificador de firmas
          </ToolLink>
          . Tienes más herramientas en las{" "}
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
      question: "¿Cómo encuentro la dirección de Ethereum de un nombre ENS?",
      answer:
        "Escribe el nombre .eth en el resolutor y pulsa Resolver dirección. La herramienta normaliza el nombre con ENSIP-15, pide al ENS Universal Resolver de la mainnet de Ethereum su registro de dirección de Ethereum y muestra la dirección con checksum. Para vitalik.eth es 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045.",
    },
    {
      question: "¿Por qué mi nombre ENS aparece como no encontrado?",
      answer:
        "El nombre no tiene registro de dirección de Ethereum o no está registrado. Un nombre registrado cuyo propietario nunca configuró un registro de dirección también devuelve no encontrado. Un nombre con caracteres que no superan la normalización ENSIP-15, como un espacio o un guion bajo que no está al principio de una etiqueta, recibe en su lugar un error aparte, «Nombre ENS no válido», con el motivo.",
    },
    {
      question: "¿Por qué base.eth y otros nombres offchain no se resuelven?",
      answer:
        "Sus registros viven fuera de mainnet y se obtienen a través de un gateway CCIP-Read de EIP-3668. La búsqueda por defecto de la herramienta en el servidor no sigue las URL de gateway, así que añade una URL RPC de la mainnet de Ethereum en Ajustes avanzados: esa búsqueda se ejecuta en tu navegador con CCIP-Read activado.",
    },
    {
      question: "¿El resolutor de ENS envía mi consulta a un servidor?",
      answer:
        "Sin un RPC personalizado, sí: el nombre va a una ruta de servidor de Buidl Now! que consulta proveedores RPC públicos de Ethereum. Con una URL RPC personalizada, tu navegador consulta ese endpoint directamente y nada pasa por el servidor de Buidl Now!.",
    },
    {
      question: "¿Puede cambiar la dirección de un nombre ENS?",
      answer:
        "Sí. La dirección es un registro que el propietario del nombre puede actualizar en cualquier momento, y un nombre caducado lo puede registrar otra persona. Vuelve a resolver el nombre justo antes de enviar fondos.",
    },
  ],
};
