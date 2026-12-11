import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every score, error and warning below is asserted in
// src/tools/__tests__/nft-metadata-validator-guide.test.tsx.

const scoreRows = [
  ["name", "20", "Obligatorio. Debe ser una cadena; más de 50 caracteres da una advertencia"],
  ["description", "20", "Obligatorio. Debe ser una cadena; más de 1000 caracteres da una advertencia"],
  ["image", "20", "Obligatorio. Debe empezar por ipfs://, https://, http://, ar:// o data: (http:// da una advertencia pero conserva los puntos). Si falta image, cuenta en su lugar una cadena SVG sin procesar en image_data"],
  ["attributes", "15", "Debe ser un array; solo puntúa si cada elemento tiene trait_type y value y todo display_type presente es válido"],
  ["external_url", "10", "Debe empezar por http"],
  ["animation_url", "10", "Una extensión de archivo distinta de mp4, webm, mp3, wav, ogg, gltf, glb o html da una advertencia; los URI sin extensión, como ipfs://<CID>, pasan"],
  ["background_color", "5", "Debe tener seis dígitos hex sin #"],
].map(([field, points, check]) => [<C key="f">{field}</C>, points, check]);

export const guide: ToolGuide = {
  heading: "Validador de metadatos de NFT",
  features: [
    "Valida JSON pegado u obtiene los metadatos desde un URI ipfs://, https:// o http://",
    "Comprueba name, description, image o image_data, attributes, external_url, animation_url y background_color",
    "Puntuación de cumplimiento de 0 a 100 %",
    "Listas separadas de errores y advertencias",
    "Comprueba el display_type de los atributos con los valores de OpenSea",
    "Vista previa del nombre, la descripción, el URI de la imagen y los rasgos",
  ],
  body: (
    <>
      <Section title="Valida metadatos de NFT">
        <P>
          Elige <strong>Entrada JSON</strong> y pega los metadatos, o <strong>Entrada URI</strong> e
          introduce la URL que devuelve el <C>tokenURI</C> de tu contrato. Pulsa{" "}
          <strong>Validar metadatos</strong>. El resultado muestra una{" "}
          <strong>Puntuación de cumplimiento</strong>, una lista de <strong>Errores</strong> y{" "}
          <strong>Advertencias</strong> con sus recuentos, y una{" "}
          <strong>Vista previa de OpenSea</strong> con el nombre, la descripción, los primeros 50
          caracteres del URI de la imagen (o del SVG de <C>image_data</C>) y cada rasgo. Cuando no
          hay errores también aparece «¡Los metadatos son válidos y cumplen los estándares
          OpenSea/ERC-721/ERC-1155!». Las advertencias no hacen que los metadatos dejen de ser
          válidos.
        </P>
        <P>Estos metadatos obtienen un 100 % sin errores ni advertencias:</P>
        <Pre label="JSON">{`
{
  "name": "Example #1",
  "description": "A sample token.",
  "image": "ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.png",
  "external_url": "https://example.com/token/1",
  "animation_url": "ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.mp4",
  "background_color": "0F172A",
  "attributes": [
    { "trait_type": "Background", "value": "Blue" },
    { "trait_type": "Level", "value": 5, "display_type": "number" }
  ]
}
`}</Pre>
      </Section>

      <Section title="Los estándares de metadatos">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-721">ERC-721</Ext> define una extensión de
          metadatos opcional: <C>tokenURI(tokenId)</C> devuelve un URI a un archivo JSON con{" "}
          <C>name</C>, <C>description</C> e <C>image</C>. Su esquema enumera los tres campos pero no
          marca ninguno como obligatorio; el validador trata los tres como obligatorios porque las
          wallets y los marketplaces los esperan.{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1155">ERC-1155</Ext> usa los mismos tres
          campos, añade <C>decimals</C>, <C>properties</C> y <C>localization</C>, y permite que el
          URI contenga <C>{"{id}"}</C>, que los clientes sustituyen por el ID del token en forma de
          64 dígitos hex en minúsculas.
        </P>
        <P>
          El resto viene de los{" "}
          <Ext href="https://docs.opensea.io/docs/metadata-standards">estándares de metadatos de OpenSea</Ext>
          , que siguen la mayoría de los marketplaces: <C>attributes</C> con <C>trait_type</C>,{" "}
          <C>value</C> y un <C>display_type</C> opcional (<C>number</C>, <C>boost_number</C>,{" "}
          <C>boost_percentage</C> o <C>date</C>), <C>external_url</C>, <C>animation_url</C>,{" "}
          <C>background_color</C>, <C>youtube_url</C> e <C>image_data</C>, marcado SVG sin procesar
          para imágenes generadas on-chain, que los marketplaces solo usan cuando falta{" "}
          <C>image</C>.
        </P>
      </Section>

      <Section title="Cómo se calcula la puntuación">
        <P>
          Cada campo suma sus puntos solo si está presente y supera su comprobación, hasta un
          máximo de 100. Un campo que falla añade un error o una advertencia en lugar de puntos:
        </P>
        <Table caption="Campos, puntos y comprobaciones" head={["Campo", "Puntos", "Comprobación"]} rows={scoreRows} />
        <P>
          Un <C>image</C> con un protocolo incorrecto, un <C>background_color</C> con # delante o
          un atributo sin <C>trait_type</C> no suman nada por ese campo. Las advertencias
          orientativas, como un nombre de más de 50 caracteres o una imagen <C>http://</C>,
          conservan los puntos. Solo con nombre, descripción e imagen se obtiene un 60 % con una
          advertencia: «No hay campo &apos;attributes&apos; (recomendado para NFTs basados en
          rasgos)». Unos metadatos totalmente on-chain con nombre, descripción, <C>image_data</C>{" "}
          y un array <C>attributes</C> vacío obtienen un 75 % sin ninguna observación. Cualquier
          otra clave de primer nivel aparte de <C>properties</C> y <C>youtube_url</C> añade una
          advertencia «Campo desconocido» que indica el nombre de la clave.
        </P>
      </Section>

      <Section title="Errores habituales">
        <P>Estos metadatos tienen seis problemas típicos y obtienen un 20 %, solo por el nombre:</P>
        <Pre label="JSON">{`
{
  "name": "Example #1",
  "image": "QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG",
  "background_color": "#0F172A",
  "attributes": [
    { "value": "Gold" },
    { "trait_type": "Level", "value": 5, "display_type": "integer" }
  ],
  "edition": 1
}
`}</Pre>
        <Table
          caption="Qué indica el validador y cómo corregirlo"
          head={["Mensaje", "Corrección"]}
          rows={[
            [<C key="m">Falta el campo obligatorio: &apos;description&apos;</C>, "Añade una cadena description"],
            [<C key="m">&apos;image&apos; debería usar un URI ipfs://, https://, ar:// o data:</C>, <>Un CID suelto no es un URI; escribe <C>ipfs://Qm...</C></>],
            [<C key="m">Al atributo 0 le falta &apos;trait_type&apos;</C>, "Pon nombre al rasgo (los atributos se cuentan desde 0)"],
            [<C key="m">El atributo 1 tiene un &apos;display_type&apos; no válido: integer</C>, <>Usa <C>number</C> para los rasgos numéricos</>],
            [<C key="m">&apos;background_color&apos; debería ser un color HEX de 6 caracteres (sin #)</C>, <>Escribe <C>0F172A</C></>],
            [<C key="m">Campo desconocido: &apos;edition&apos; (puede no mostrarse en todas las plataformas)</C>, "Mueve los datos personalizados a attributes, o ignóralo si es intencionado"],
          ]}
        />
        <P>Ten en cuenta las comprobaciones que la herramienta no hace:</P>
        <List>
          <Item>
            Los campos de ERC-1155 como <C>decimals</C> y <C>localization</C> se marcan como
            desconocidos.
          </Item>
          <Item>
            La herramienta no abre las URL de la imagen ni de la animación, así que un enlace roto
            pasa la validación.
          </Item>
        </List>
      </Section>

      <Section title="Obtención desde un URI y privacidad">
        <P>
          En el modo URI, un URI <C>ipfs://</C> se reescribe como <C>https://ipfs.io/ipfs/</C> más
          el resto de la ruta; cualquier otro valor se obtiene tal cual se escribe. <C>ar://</C> no
          se reescribe, así que usa en su lugar la URL <C>https://arweave.net/</C>. Un error del
          servidor se muestra, por ejemplo, como <C>HTTP 404: Not Found</C>. La petición sale de tu
          navegador, así que el servidor tiene que permitir peticiones de origen cruzado, y ese
          servidor (o ipfs.io) ve tu dirección IP y la URL. Para un URI{" "}
          <C>data:application/json;base64,...</C>, decodifícalo con el{" "}
          <ToolLink id="base64-text" locale="es">
            decodificador Base64
          </ToolLink>{" "}
          y pega el JSON.
        </P>
        <P>
          En el modo JSON nada sale de tu navegador. Para ordenar antes el JSON, usa el{" "}
          <ToolLink id="json-formatter" locale="es">
            formateador de JSON
          </ToolLink>
          ; para generar URI y un data URI con los metadatos terminados, consulta el{" "}
          <ToolLink id="token-uri-generator" locale="es">
            generador de token URI
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Qué campos necesitan los metadatos de un NFT?",
      answer:
        "ERC-721 y ERC-1155 describen name, description e image. Los marketplaces también leen attributes (un array de trait_type y value), external_url, animation_url y background_color del estándar de metadatos de OpenSea. El validador exige name, description e image (o image_data, SVG sin procesar, cuando no hay image) y puntúa el resto.",
    },
    {
      question: "¿Por qué mi puntuación es inferior al 100 % aunque no haya errores?",
      answer:
        "La puntuación suma puntos por cada campo presente que supera su comprobación: 20 por cada uno de name, description e image, 15 por attributes, 10 por cada uno de external_url y animation_url, y 5 por background_color. Los campos opcionales que faltan bajan la puntuación sin provocar errores, y un campo que no supera su comprobación no suma puntos.",
    },
    {
      question: "¿La imagen debe usar ipfs:// o https://?",
      answer:
        "Se aceptan los dos. ipfs:// vincula la imagen a su hash de contenido y funciona con cualquier gateway de IPFS, y por eso la mayoría de las colecciones lo usan. Una URL https:// depende de que ese servidor siga en línea. Un CID suelto sin ipfs:// se rechaza.",
    },
    {
      question: "¿Por qué background_color con # da una advertencia?",
      answer:
        "El estándar de OpenSea define background_color como seis caracteres hexadecimales sin # delante, por ejemplo 0F172A.",
    },
    {
      question: "¿Puede validar los metadatos directamente desde mi contrato?",
      answer:
        "No directamente: no llama al contrato. Lee tokenURI(tokenId) con un explorador de bloques o con cast call y luego pega el URI en el modo Entrada URI. Para los URI data: que devuelven los metadatos on-chain, decodifica la parte base64 y pega el JSON.",
    },
  ],
};
