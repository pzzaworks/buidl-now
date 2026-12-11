import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every score and message below is asserted in
// src/tools/__tests__/bytecode-differ-guide.test.tsx.

const metadataExample =
  "a2646970667358221220<hash IPFS de 32 bytes>64736f6c6343<versión de solc de 3 bytes>0033";

export const guide: ToolGuide = {
  heading: "Diff de bytecode EVM: compara dos contratos",
  features: [
    "Compara byte a byte dos bytecodes pegados",
    "Obtiene el código desplegado de dos direcciones con eth_getCode a través de cualquier RPC EVM",
    "Puntuación de similitud y un diff lado a lado de los tramos que coinciden y los que difieren",
    "Muestra los metadatos de Solidity de cada bytecode por separado del código",
  ],
  body: (
    <>
      <Section title="Compara dos bytecodes">
        <P>
          En el modo <strong>Bytecode directo</strong>, pega un bytecode en{" "}
          <strong>Bytecode 1 (hex)</strong> y el otro en <strong>Bytecode 2 (hex)</strong>, y
          pulsa <strong>Comparar bytecode</strong>. En el modo <strong>Obtener desde RPC</strong>,
          introduce en su lugar una <strong>URL RPC</strong> y dos direcciones de contrato; la
          herramienta lee ambas con <C>eth_getCode</C> en el último bloque, rellena los dos campos
          de bytecode con el resultado y los compara.
        </P>
        <P>El resultado tiene tres partes:</P>
        <List>
          <Item>
            la <strong>Puntuación de similitud</strong>, con{" "}
            <strong>Los bytecodes son idénticos</strong> al 100 % o, si no, el número de tramos que
            difieren;
          </Item>
          <Item>
            el <strong>Hash de metadatos</strong> de cada lado, cuando la herramienta encuentra
            metadatos de Solidity al final;
          </Item>
          <Item>
            la <strong>Vista de diferencias</strong>, que muestra el código como tramos alternos
            de bytes que coinciden (verde) y bytes que difieren (rojo), seguidos de los dos bloques
            de metadatos (amarillo).
          </Item>
        </List>
        <P>
          El modo directo se ejecuta por completo en tu navegador y no envía nada. El modo de
          obtención envía dos peticiones <C>eth_getCode</C> desde tu navegador a la URL RPC que
          introduces, así que ese proveedor ve las dos direcciones. El campo no tiene valor por
          defecto; pega la URL RPC de la cadena en la que están los contratos.
        </P>
      </Section>

      <Section title="Cómo se calcula la puntuación">
        <P>
          Las dos entradas se pasan a minúsculas y pierden su <C>0x</C>. Si una entrada termina en
          un bloque de metadatos de Solidity, la herramienta lo recorta (más sobre esto abajo) y
          compara solo el código anterior. Después recorre ambos códigos byte a byte por posición:
          un byte cuenta como coincidencia solo cuando el otro bytecode tiene el mismo byte en el
          mismo offset. La puntuación es el número de bytes que coinciden dividido entre la
          longitud del código más largo.
        </P>
        <Table
          caption="Puntuaciones para bytecodes de ejemplo pequeños"
          head={["Cambio entre las dos entradas", "Resultado"]}
          rows={[
            ["Mismo código, hash de metadatos distinto", "100%, Los bytecodes son idénticos"],
            ["Un byte cambiado en 21 bytes de código", "95.24%, 1 diferencia detectada"],
            ["Un byte insertado cerca del final del mismo código", "72.73%, 1 diferencia detectada"],
            [<><C>0x</C> en ambos lados (sin código)</>, "0%, 0 diferencias detectadas"],
          ]}
        />
        <P>
          La comparación es por posición, no un alineamiento. Un solo byte insertado o eliminado
          desplaza todo lo que viene detrás, y el resto del código aparece como distinto aunque
          sea igual. Por tanto, una puntuación baja significa «no idéntico», no «reescrito casi
          por completo». El número de diferencias es el número de tramos rojos, no el número de
          bytes.
        </P>
      </Section>

      <Section title="Metadatos de Solidity y por qué el mismo código fuente puede diferir">
        <P>
          El compilador de Solidity añade al final del código de runtime un mapa codificado en
          CBOR, seguido de su longitud en dos bytes. Con la configuración por defecto contiene un
          hash IPFS del archivo de metadatos del contrato y la versión del compilador, y la
          longitud es <C>0x0033</C> (51 bytes). La{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/metadata.html">
            documentación de metadatos de Solidity
          </Ext>{" "}
          describe la estructura, y <Ext href="https://www.rfc-editor.org/rfc/rfc8949">RFC 8949</Ext>{" "}
          define CBOR:
        </P>
        <Pre label="Bloque de metadatos de Solidity por defecto">{metadataExample}</Pre>
        <P>
          El archivo de metadatos incluye hashes del código fuente y la configuración, así que un
          comentario, una ruta de archivo o una opción del compilador distintos cambian el hash
          aunque el código ejecutable siga igual. Por eso la herramienta da por idénticas dos
          compilaciones que solo difieren ahí y muestra los dos hashes por separado. Sourcify lo
          llama{" "}
          <Ext href="https://docs.sourcify.dev/docs/full-vs-partial-match/">coincidencia parcial</Ext>.
        </P>
        <P>Otros motivos por los que dos despliegues del mismo código fuente tienen código distinto:</P>
        <List>
          <Item>
            <strong>Immutables.</strong> Los valores asignados a variables <C>immutable</C> en el
            constructor se escriben en el código de runtime, así que dos despliegues con
            argumentos de constructor distintos difieren en esos offsets.
          </Item>
          <Item>
            <strong>Versión y configuración del compilador.</strong> Otra versión de solc, otra
            configuración del optimizador o <C>viaIR</C> producen código distinto.
          </Item>
          <Item>
            <strong>Librerías enlazadas.</strong> Las direcciones de las librerías forman parte del
            código.
          </Item>
        </List>
        <P>
          Los argumentos del constructor no forman parte del código de runtime que devuelve{" "}
          <C>eth_getCode</C>. Se añaden al final del código de creación en la transacción de
          despliegue.
        </P>
      </Section>

      <Section title="Cómo se localizan los metadatos">
        <P>
          La herramienta lee los dos últimos bytes de cada entrada como la longitud del blob CBOR
          que los precede, y recorta esa cantidad de bytes más los dos bytes de longitud. Solo lo
          hace cuando el blob cabe dentro de la entrada y empieza como los metadatos de Solidity:
          una cabecera de mapa CBOR de <C>a1</C> a <C>a5</C> seguida de una clave de texto como{" "}
          <C>ipfs</C>, <C>bzzr0</C> o <C>solc</C>. Como la posición del corte sale de la
          longitud, un <C>a264</C> que aparezca por casualidad dentro del código sigue siendo
          código, y un cambio posterior se puntúa: en ese caso la herramienta indica{" "}
          <strong>95.83%</strong> y <strong>1 diferencia detectada</strong> para el código
          de ejemplo de 24 bytes.
        </P>
        <List>
          <Item>
            Un bloque de metadatos de Solidity por defecto aparece como 102 caracteres hex que
            empiezan por <C>a2646970667358</C>.
          </Item>
          <Item>
            Con <C>bytecodeHash: &quot;none&quot;</C>, el bloque contiene solo la versión del
            compilador y termina en <C>000a</C>; también se reconoce y aparece como{" "}
            <C>a164736f6c6343</C> más la versión de 3 bytes.
          </Item>
          <Item>
            Cuando los dos últimos bytes no apuntan a un mapa así, no se recorta nada y toda la
            entrada se compara como código. Eso cubre Vyper, los contratos compilados sin
            metadatos y el código de creación con argumentos de constructor añadidos al final.
          </Item>
          <Item>
            La entrada no se valida como hex. Los espacios o saltos de línea que contenga se
            comparan como si fueran bytes.
          </Item>
        </List>
        <P>
          Para una respuesta estricta, compara las cadenas hex completas o sus hashes. Con
          Foundry, <C>cast code $ADDRESS --rpc-url $RPC_URL</C> imprime el código desplegado de
          una dirección, y la <ToolLink id="keccak-hash" locale="es">herramienta Keccak-256</ToolLink>{" "}
          en modo hex convierte cada uno en un hash de 32 bytes que puedes comparar a simple
          vista.
        </P>
      </Section>

      <Section title="Usos habituales">
        <List>
          <Item>
            Antes y después de actualizar un proxy, encuentra ambas implementaciones con el{" "}
            <ToolLink id="proxy-implementation-checker" locale="es">comprobador de implementación de proxies</ToolLink>
            , y luego obtenlas y compáralas aquí.
          </Item>
          <Item>
            Comprueba que se desplegó el mismo contrato en dos cadenas (obtén cada dirección con
            el RPC de su propia cadena y pega los resultados en el modo directo).
          </Item>
          <Item>
            Compara una compilación local con el código desplegado, usando el{" "}
            <C>deployedBytecode</C> del artefacto y no el código de creación.
          </Item>
        </List>
        <P>
          Para ver cuánto se acerca una compilación al límite de despliegue de 24 KB, usa la{" "}
          <ToolLink id="contract-size-calculator" locale="es">calculadora de tamaño de contratos</ToolLink>.
          Un valor de 4 bytes que difiere dentro del dispatcher suele ser un selector de función;
          búscalo con la{" "}
          <ToolLink id="function-selector" locale="es">herramienta de selectores de función</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Por qué el mismo código fuente de Solidity produce bytecode distinto?",
      answer:
        "El compilador añade al final un hash de metadatos que cambia con los comentarios, las rutas de archivo y la configuración. Los valores immutable fijados en el constructor, las direcciones de librerías enlazadas, la versión del compilador y la configuración del optimizador también cambian el código desplegado.",
    },
    {
      question: "¿El comparador de bytecode ignora los metadatos?",
      answer:
        "Sí, cuando los encuentra. La herramienta lee la longitud CBOR de los 2 últimos bytes, comprueba que los bytes anteriores empiezan con un mapa de metadatos de Solidity y entonces muestra ese bloque como metadatos y lo deja fuera de la puntuación de similitud. Sin un bloque reconocible, toda la entrada se compara como código.",
    },
    {
      question: "¿Por qué la puntuación de similitud es tan baja con un cambio pequeño?",
      answer:
        "Los bytes se comparan por posición. Un solo byte insertado o eliminado desplaza todo lo que viene detrás, así que el resto del código deja de estar alineado aunque no haya cambiado.",
    },
    {
      question: "¿Esta herramienta envía mi bytecode a algún sitio?",
      answer:
        "El modo Bytecode directo se ejecuta por completo en tu navegador. El modo Obtener desde RPC envía peticiones eth_getCode para las dos direcciones desde tu navegador a la URL RPC que introduces.",
    },
  ],
};
