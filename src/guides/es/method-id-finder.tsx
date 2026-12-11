import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// The accepted inputs, error messages, search URL, selectors and decoded values
// below are asserted in src/tools/__tests__/method-id-finder-guide.test.tsx against
// the real MethodIdFinderTool, FunctionSelectorTool and AbiEncoderTool components.

export const guide: ToolGuide = {
  heading: "Búsqueda de method ID: del selector de 4 bytes a la firma de la función",
  features: [
    "Busca un method ID de 4 bytes en 4byte.directory en una pestaña nueva",
    "Acepta el ID con o sin prefijo 0x o 0X, en mayúsculas o minúsculas",
    "Comprueba que el ID tenga exactamente 8 caracteres hex antes de buscar",
    "Búsquedas de ejemplo con un clic para transfer, approve y transferFrom de ERC-20",
  ],
  body: (
    <>
      <Section title="Busca un method ID de 4 bytes">
        <P>
          Pega el method ID en el campo <strong>Method ID (4 bytes)</strong> y pulsa{" "}
          <strong>Buscar en 4byte.directory</strong>. Se abre una pestaña nueva del navegador con
          la búsqueda de <Ext href="https://www.4byte.directory/">4byte.directory</Ext> para ese
          ID, que lista las firmas de función que la gente ha registrado para él. La herramienta
          no obtiene ni muestra los resultados por sí misma; están en la página que se abre.
        </P>
        <P>
          Puedes escribir el ID con o sin prefijo <C>0x</C> o <C>0X</C>, en mayúsculas o
          minúsculas, y los espacios de alrededor se recortan. La herramienta siempre busca la
          forma en minúsculas, así que <C>0xa9059cbb</C>, <C>a9059cbb</C> y <C>0XA9059CBB</C>{" "}
          abren todos <C>https://www.4byte.directory/signatures/?bytes4_signature=0xa9059cbb</C>.
          Los botones de <strong>Ejemplos comunes</strong> rellenan el campo con el ID de{" "}
          <C>transfer</C>, <C>approve</C> o <C>transferFrom</C> de ERC-20 y lanzan la misma
          búsqueda al momento. <strong>Restablecer</strong> vacía el campo y borra cualquier
          error.
        </P>
        <SubSection title="Errores de entrada">
          <Table
            caption="Entradas que la herramienta rechaza"
            head={["Entrada", "Mensaje"]}
            rows={[
              ["Campo vacío", "Introduce un method ID"],
              [
                <C key="i">0xa9059cb</C>,
                "Formato de method ID no válido. Debe ser de 4 bytes (8 caracteres hex)",
              ],
              [
                "Calldata completo (más de 8 caracteres hex)",
                "Formato de method ID no válido. Debe ser de 4 bytes (8 caracteres hex)",
              ],
              [<C key="i">0x0xa9059cbb</C>, "El mismo mensaje: solo se quita un prefijo"],
              [
                <C key="i">transfer(address,uint256)</C>,
                "El mismo mensaje: para este sentido, usa la herramienta de selector de función",
              ],
            ]}
          />
          <P>
            Si copiaste todo el input data de una transacción, quédate solo con los 10 primeros
            caracteres (<C>0x</C> más 8 dígitos hex).
          </P>
        </SubSection>
      </Section>

      <Section title="Qué se envía y a quién">
        <P>
          Mientras escribes no sale nada de la página. Cuando pulsas Buscar o un ejemplo, tu
          navegador abre 4byte.directory con el method ID en la dirección, así que ese sitio
          recibe el ID y ve tu visita como cualquier otra carga de página. No se incluye nada más
          de la página.
        </P>
      </Section>

      <Section title="De dónde sale un method ID">
        <P>
          El method ID, o selector de función, son los primeros 4 bytes del calldata de una
          llamada a un contrato. Es el comienzo del hash Keccak-256 de la firma canónica de la
          función, tal como lo define la{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#function-selector">
            especificación ABI de Solidity
          </Ext>
          . Un hash no se puede revertir, así que encontrar la firma de un ID significa buscarla
          en una colección de firmas que alguien ya ha hasheado. Estos son los IDs que más verás:
        </P>
        <Table
          caption="Method IDs comunes de ERC-20"
          head={["Method ID", "Firma"]}
          rows={[
            [<C key="i">0xa9059cbb</C>, <C key="s">transfer(address,uint256)</C>],
            [<C key="i">0x095ea7b3</C>, <C key="s">approve(address,uint256)</C>],
            [<C key="i">0x23b872dd</C>, <C key="s">transferFrom(address,address,uint256)</C>],
            [<C key="i">0x70a08231</C>, <C key="s">balanceOf(address)</C>],
          ]}
        />
        <P>
          Los exploradores de bloques muestran el input data de una transacción; si en cambio
          tienes la transacción firmada en bruto, el{" "}
          <ToolLink id="transaction-decoder" locale="es">
            decodificador de transacciones
          </ToolLink>{" "}
          extrae su campo data.
        </P>
      </Section>

      <Section title="Cómo leer los resultados: colisiones y entradas falsas">
        <P>
          4byte.directory es una base de datos pública alimentada por los usuarios, y 4 bytes
          solo permiten unos 4,3 mil millones de valores. Por eso un mismo ID puede tener varias
          firmas: <C>burn(uint256)</C> y <C>collate_propagate_storage(bytes16)</C> dan los dos el
          hash <C>0x42966c68</C>. Además, se pueden fabricar firmas a propósito para que coincidan
          con un ID conocido y hacer que una llamada parezca inofensiva. Trata cada resultado como
          un candidato y luego compruébalo:
        </P>
        <List ordered>
          <Item>
            Vuelve a calcular el ID a partir del candidato con la{" "}
            <ToolLink id="function-selector" locale="es">
              calculadora de selectores de función
            </ToolLink>
            .
          </Item>
          <Item>
            Decodifica los argumentos con los tipos de parámetros del candidato (siguiente
            sección). Un candidato equivocado normalmente no se puede decodificar o da valores sin
            sentido, como una dirección con bytes cero al principio.
          </Item>
          <Item>
            Si el contrato está verificado en un explorador de bloques, la autoridad es su código
            fuente o su ABI, no la base de datos.
          </Item>
        </List>
        <P>
          Que no haya resultados no significa que la llamada no sea válida, solo que nadie ha
          enviado esa firma. Comprueba también qué tipo de hash tienes: los datos de un revert
          empiezan por un selector de error de 4 bytes (prueba el{" "}
          <ToolLink id="revert-reason-decoder" locale="es">
            decodificador de motivos de revert
          </ToolLink>
          ), y un topic de log de 32 bytes es el hash de un evento (consulta la{" "}
          <ToolLink id="event-topic" locale="es">
            calculadora de topic de evento
          </ToolLink>
          ).
        </P>
      </Section>

      <Section title="Decodifica los argumentos cuando conozcas la firma">
        <P>
          El calldata es el method ID seguido de los argumentos codificados en ABI. Toma esta
          llamada a <C>transfer</C>:
        </P>
        <Pre label="Calldata">{`
0xa9059cbb
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045
0000000000000000000000000000000000000000000000000de0b6b3a7640000
`}</Pre>
        <P>
          Quita los 4 primeros bytes, pon <C>0x</C> delante del resto y decodifícalo en el{" "}
          <ToolLink id="abi-encoder" locale="es">
            decodificador ABI
          </ToolLink>{" "}
          con los tipos <C>address,uint256</C>:
        </P>
        <Pre label="Valores decodificados">{`
[
  "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
  "1000000000000000000"
]
`}</Pre>
        <P>
          Si dejas el method ID dentro, el decodificador lee cada palabra desplazada 4 bytes y
          devuelve datos sin sentido sin dar ningún error, en este caso la dirección{" "}
          <C>0x00000000d8DA6bF26964af9D7eED9e03e53415d3</C> y un número de 77 dígitos.
        </P>
        <P>
          En código, <C>decodeFunctionData</C> de viem identifica el ID y decodifica los
          argumentos en un solo paso cuando tienes el ABI:
        </P>
        <Pre label="TypeScript (viem)">{`
import { decodeFunctionData, parseAbi } from "viem";

const { functionName, args } = decodeFunctionData({
  abi: parseAbi(["function transfer(address to, uint256 amount)"]),
  data: calldata,
});
// "transfer", ["0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", 1000000000000000000n]
`}</Pre>
        <P>
          Encontrarás más herramientas para leer transacciones en las{" "}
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
      question: "¿Cómo encuentro la función que hay detrás de un method ID de 4 bytes?",
      answer:
        "Pega el ID, por ejemplo 0xa9059cbb, en la herramienta y pulsa Buscar en 4byte.directory. Se abre una pestaña nueva con las coincidencias de la base de datos para ese ID, en este caso transfer(address,uint256). Confirma la coincidencia con el código fuente verificado del contrato cuando exista.",
    },
    {
      question: "¿Por qué un method ID tiene varias firmas?",
      answer:
        "Un method ID son solo 4 bytes de un hash Keccak-256, así que firmas distintas pueden colisionar, y la base de datos acepta cualquier firma cuyo hash dé ese ID, incluidas las fabricadas para imitar funciones conocidas. burn(uint256) y collate_propagate_storage(bytes16) dan los dos 0x42966c68.",
    },
    {
      question: "¿Esta herramienta envía mis datos a algún sitio?",
      answer:
        "Solo cuando pulsas Buscar o un ejemplo: el navegador abre 4byte.directory con el method ID en la URL, así que ese sitio recibe el ID. La validación se hace en la página y no se envía nada mientras escribes.",
    },
    {
      question: "¿Qué pasa si 4byte.directory no tiene ninguna coincidencia?",
      answer:
        "Simplemente nadie ha enviado esa firma. Busca el código fuente verificado o el ABI del contrato en un explorador de bloques, comprueba si los 4 bytes son un selector de error de los datos de un revert en lugar de una función, o prueba una firma y compara su selector con la calculadora de selectores de función.",
    },
  ],
};
