import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every generated value below is asserted in
// src/tools/__tests__/token-uri-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Generador de token URI para NFT",
  features: [
    "CIDv1 de IPFS calculado a partir del SHA-256 de tus metadatos, con URLs de gateway",
    "Marcador de posición ar:// con formato de Arweave y data URI en Base64 (data:application/json;base64)",
    "Los botones de Tipo de almacenamiento cambian entre las salidas de IPFS, Arweave y data URI",
    "Codificación UTF-8, para que las letras con tilde y los emojis se conserven",
    "Comprueba que el JSON se puede parsear y tiene name, description e image",
    "Botones de copiar en todas las salidas",
  ],
  body: (
    <>
      <Section title="Qué produce el generador">
        <P>
          Pega tus metadatos en <strong>JSON de metadatos NFT</strong> y pulsa{" "}
          <strong>Generar URIs</strong>. El JSON debe poder parsearse y contener <C>name</C>,{" "}
          <C>description</C> e <C>image</C>; si no, verás «Formato JSON no válido» o «Los
          metadatos deben incluir al menos: name, description e image». La herramienta formatea
          el JSON con una sangría de 2 espacios, lo muestra como{" "}
          <strong>Vista previa de los metadatos</strong> y calcula todas las salidas a partir de
          esos bytes exactos (UTF-8, sin salto de línea final). Los botones de{" "}
          <strong>Tipo de almacenamiento</strong> eligen qué salida se muestra:
        </P>
        <List>
          <Item>
            <strong>IPFS</strong>: el URI <C>ipfs://</C>, el CID y URLs de gateway en ipfs.io,
            dweb.link, Pinata y 4EVERLAND.
          </Item>
          <Item>
            <strong>Arweave</strong>: un URI <C>ar://</C> y su URL <C>https://arweave.net/</C>.
          </Item>
          <Item>
            <strong>Data URI</strong>: los propios metadatos como{" "}
            <strong>Data URI en Base64</strong>.
          </Item>
        </List>
        <P>
          Cambiar de tipo después de generar no requiere volver a ejecutar nada. Todo se calcula
          en tu navegador, y la herramienta lo indica: «Calculado localmente en tu navegador: no
          se sube ni se fija nada.» Para estos metadatos:
        </P>
        <Pre label="Entrada">{`
{"name":"Example #1","description":"A sample token.","image":"ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.png"}
`}</Pre>
        <Pre label="Salida">{`
ipfs:// URI       ipfs://bafkreiacz6j2f3zr7m4y2q2pfqxzov5jhpbvveeop2ipb7i3zengg5z4o4
Base64 Data URI   data:application/json;base64,ewogICJuYW1lIjogIkV4YW1wbGUgIzEiLAo...
`}</Pre>
      </Section>

      <Section title="Cómo se calculan los identificadores">
        <P>
          El CID es un CIDv1 con el códec <C>raw</C> y un multihash SHA-256, escrito en base32
          (empieza por <C>bafkrei</C>). Es lo que devuelve <C>ipfs add --cid-version=1</C> para
          un archivo de hasta 256 KiB, lo que cubre casi cualquier archivo de metadatos: la
          herramienta da <C>bafkreihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku</C> para
          un archivo vacío, el mismo valor que da IPFS. Aun así, un servicio de pinning puede
          devolver otro CID para el mismo archivo si usa CIDv0 (<C>Qm...</C>), envuelve el
          archivo en un nodo UnixFS o lo fragmenta de otra forma, así que pon en el contrato el
          CID que te devuelva tu servicio. Una URL de gateway solo funciona cuando el archivo
          está fijado en algún sitio.
        </P>
        <P>
          El valor de Arweave es solo un marcador de posición con el formato correcto: 43
          caracteres base64url del SHA-256 de los metadatos. Un ID de transacción real de Arweave
          es el hash de la transacción de subida firmada, así que solo existe después de subir el
          archivo; sustituye el marcador por él. Como ambos valores salen de un hash real,
          cualquier cambio en el JSON, aunque sea reordenar caracteres, da identificadores
          distintos.
        </P>
      </Section>

      <Section title="Formatos de token URI">
        <P>
          Un token URI es la cadena que devuelve <C>tokenURI(tokenId)</C> en{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-721">ERC-721</Ext> (o <C>uri(id)</C> en{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1155">ERC-1155</Ext>). Apunta al JSON de
          metadatos, y las wallets y los marketplaces lo descargan desde ahí.
        </P>
        <Table
          caption="Esquemas de token URI"
          head={["Esquema", "Forma", "De dónde sale el identificador"]}
          rows={[
            [
              "IPFS",
              <C key="f">ipfs://&lt;CID&gt;/&lt;path&gt;</C>,
              <>El hash del contenido: un CIDv0 empieza por <C>Qm</C> (46 caracteres base58), un CIDv1 por <C>bafy</C> para un archivo o directorio UnixFS y por <C>bafkrei</C> para un bloque raw</>,
            ],
            ["Gateway de IPFS", <C key="f">https://ipfs.io/ipfs/&lt;CID&gt;</C>, "Cualquier gateway HTTP que sirva el mismo CID"],
            ["Arweave", <C key="f">ar://&lt;transaction ID&gt;</C>, "El ID de 43 caracteres de la transacción de subida; se sirve en https://arweave.net/<ID>"],
            ["Data URI", <C key="f">data:application/json;base64,&lt;base64&gt;</C>, "Los propios metadatos, codificados en el URI"],
          ]}
        />
        <P>
          Un CID se calcula a partir de los bytes del archivo, así que cambiar un solo byte del
          JSON lo cambia; consulta el{" "}
          <Ext href="https://docs.ipfs.tech/concepts/content-addressing/">direccionamiento por contenido en la documentación de IPFS</Ext>.
          El contenido solo es accesible cuando lo añades con <C>ipfs add</C>, un nodo IPFS local
          o un servicio de pinning. Un ID de Arweave sale de la subida a{" "}
          <Ext href="https://docs.arweave.org/developers">Arweave</Ext>. Los data URIs siguen el{" "}
          <Ext href="https://datatracker.ietf.org/doc/html/rfc2397">RFC 2397</Ext>.
        </P>
      </Section>

      <Section title="Usar el data URI on-chain">
        <P>
          El data URI es el base64 del JSON tal como lo muestra la vista previa, con sangría de 2
          espacios. Un contrato puede devolverlo directamente, lo que mantiene los metadatos
          on-chain a cambio del gas de almacenamiento. La mayoría de las colecciones on-chain
          construyen la cadena dentro de <C>tokenURI</C> en lugar de almacenarla:
        </P>
        <Pre label="Solidity (OpenZeppelin)">{`
import {Base64} from "@openzeppelin/contracts/utils/Base64.sol";
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";

function tokenURI(uint256 tokenId) public view override returns (string memory) {
    _requireOwned(tokenId);
    bytes memory json = abi.encodePacked(
        '{"name":"Example #', Strings.toString(tokenId),
        '","description":"A sample token.","image":"ipfs://<CID>/', Strings.toString(tokenId), '.png"}'
    );
    return string.concat("data:application/json;base64,", Base64.encode(json));
}
`}</Pre>
        <P>
          El formateado con sangría añade bytes que pagas on-chain; minifica el JSON con el{" "}
          <ToolLink id="json-formatter" locale="es">formateador JSON</ToolLink> si lo vas a
          almacenar. Para archivos alojados en IPFS, el patrón habitual es un URI base como{" "}
          <C>ipfs://&lt;CID&gt;/</C> más el ID del token, que es lo que hace el <C>ERC721</C> de
          OpenZeppelin cuando sobrescribes <C>_baseURI()</C>.
        </P>
      </Section>

      <Section title="Casos límite">
        <List>
          <Item>
            <strong>Texto no ASCII.</strong> El data URI codifica el JSON como UTF-8 antes del
            base64, así que un nombre como <C>Café 🚀</C> se decodifica sin cambios. El CID y el
            marcador de Arweave se calculan a partir de esos mismos bytes UTF-8.
          </Item>
          <Item>
            <strong>Límites de peticiones de los gateways.</strong> Los gateways públicos como
            ipfs.io y dweb.link limitan el uso intensivo y responden con HTTP 429. Los proveedores
            de pinning ofrecen sus propios gateways dedicados.
          </Item>
          <Item>
            <strong>Gateways en contratos.</strong> Guarda URIs <C>ipfs://</C>, no URLs de
            gateway. Un gateway puede desaparecer, mientras que cualquier cliente puede resolver un
            URI <C>ipfs://</C> a través del gateway en el que confíe.
          </Item>
          <Item>
            <strong>Pinning.</strong> El contenido de IPFS solo sigue disponible mientras algún
            nodo lo conserve. Fija tus metadatos e imágenes con un servicio o con tu propio nodo.
          </Item>
        </List>
      </Section>

      <Section title="Privacidad">
        <P>
          Todo se ejecuta en tu navegador: la herramienta codifica el JSON localmente, no hace
          ninguna petición de red y no sube nada a IPFS ni a Arweave. Antes de subir los archivos
          reales, revisa el JSON con el{" "}
          <ToolLink id="nft-metadata-validator" locale="es">validador de metadatos de NFT</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿El CID de esta herramienta es un hash de IPFS real?",
      answer:
        "Es un CIDv1 real (códec raw, SHA-256) de los metadatos tal como los muestra la vista previa, calculado en tu navegador, y coincide con lo que devuelve ipfs add --cid-version=1 para un archivo de hasta 256 KiB. No se sube ni se fija nada, y un servicio de pinning que use CIDv0 u otra configuración devuelve un CID distinto para el mismo archivo, así que usa el CID que te dé tu servicio. El valor de Arweave es solo un marcador de posición con el formato correcto hasta que subas el archivo.",
    },
    {
      question: "¿Qué formato tiene el token URI de un NFT?",
      answer:
        "Normalmente ipfs://<CID>/<archivo>, una URL https://, ar://<ID de transacción> para Arweave, o data:application/json;base64,<JSON en base64> para metadatos almacenados on-chain. El tokenURI(tokenId) del contrato devuelve esa cadena y los clientes descargan el JSON desde ella.",
    },
    {
      question: "¿Cómo almaceno los metadatos de un NFT totalmente on-chain?",
      answer:
        "Devuelve un data URI desde tokenURI: codifica en base64 el JSON de metadatos y ponle delante el prefijo data:application/json;base64,. Los contratos suelen construir el JSON en tokenURI y codificarlo con una librería Base64 como la de OpenZeppelin, en lugar de almacenar una cadena fija.",
    },
    {
      question: "¿El data URI admite letras con tilde y emojis?",
      answer:
        "Sí. La herramienta codifica el JSON como bytes UTF-8 antes del base64, así que cualquier texto Unicode se decodifica sin cambios. El texto JSON es UTF-8 por definición (RFC 8259), que es lo que esperan los clientes que decodifican el URI.",
    },
  ],
};
