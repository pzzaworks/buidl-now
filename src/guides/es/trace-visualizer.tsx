import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The statistics, node labels and messages below are asserted in
// src/tools/__tests__/trace-visualizer-guide.test.tsx, using the same sample trace.

export const guide: ToolGuide = {
  heading: "Visualizador de trazas de transacciones",
  features: [
    "Pega JSON de callTracer u obtén una traza a partir del hash de la transacción",
    "Árbol de llamadas plegable con frames CALL, DELEGATECALL, STATICCALL, CREATE y CREATE2",
    "Selector de función, gas usado y límite de gas, valor y error de cada frame",
    "Frames fallidos marcados como FALLÓ",
    "Valor en ETH, total de llamadas, profundidad máxima de llamadas y gas de ejecución de la transacción",
    "Copia direcciones y datos de entrada y salida",
  ],
  body: (
    <>
      <Section title="Visualiza una traza de llamadas">
        <P>
          En <strong>Método de entrada</strong>, elige <strong>JSON del trace</strong> para pegar
          una traza que ya tengas, o <strong>Hash de la transacción</strong> para obtenerla. En el
          modo JSON, pega el resultado de una traza de <C>callTracer</C> y pulsa{" "}
          <strong>Parsear y visualizar</strong>. En el modo hash, introduce el hash y una URL de
          RPC cuyo nodo responda a <C>debug_traceTransaction</C>, y pulsa{" "}
          <strong>Obtener y visualizar</strong>. La herramienta envía esta petición:
        </P>
        <Pre label="Petición JSON-RPC">{`
{"jsonrpc":"2.0","method":"debug_traceTransaction","params":["<tx hash>",{"tracer":"callTracer"}],"id":1}
`}</Pre>
        <P>
          El resultado es un árbol con una caja por cada frame de llamada, todas expandidas al
          principio. Haz clic en un frame que tenga hijos para plegarlo o expandirlo;{" "}
          <strong>Actualizar</strong>, encima del árbol, vuelve a expandir todos los frames, en
          ambos modos de entrada. Cada caja muestra el tipo de llamada, los cuatro primeros bytes
          de la entrada como selector de función, las direcciones <strong>De:</strong> y{" "}
          <strong>A:</strong> abreviadas con botones de copiar, <strong>Gas:</strong> como gas
          usado / límite de gas en decimal, el valor en ETH cuando no es cero (pasa el cursor por
          encima para ver los wei en hex sin procesar) y los datos de entrada y salida. Un frame
          con un campo <C>error</C> se vuelve rojo, recibe una etiqueta <strong>FALLÓ</strong> y
          muestra el texto del error.
        </P>
      </Section>

      <Section title="El formato de callTracer">
        <P>
          El{" "}
          <Ext href="https://geth.ethereum.org/docs/developers/evm-tracing/built-in-tracers">callTracer</Ext>{" "}
          integrado de Geth devuelve un objeto por cada frame de llamada, con los frames anidados
          en <C>calls</C>. Los números son cadenas hex. Otros clientes y proveedores que
          implementan <C>callTracer</C> devuelven la misma forma. Un ejemplo abreviado con tres
          frames anidados:
        </P>
        <Pre label="Salida de callTracer (abreviada)">{`
{
  "type": "CALL",
  "from": "0x1111111111111111111111111111111111111111",
  "to": "0x2222222222222222222222222222222222222222",
  "value": "0xde0b6b3a7640000",
  "gas": "0x30d40",
  "gasUsed": "0xc350",
  "input": "0xa9059cbb0000...3333",
  "calls": [
    { "type": "STATICCALL", "gasUsed": "0xa28", "input": "0x70a08231...", ... },
    { "type": "DELEGATECALL", "gasUsed": "0x2710", "input": "0x12345678",
      "calls": [{ "type": "CALL", "gasUsed": "0x1388", "error": "execution reverted", ... }] }
  ]
}
`}</Pre>
        <Table
          caption="Tipos de llamada en el árbol"
          head={["Tipo", "Significado"]}
          rows={[
            [<C key="t">CALL</C>, "Una llamada normal; ejecuta el código del destino en el almacenamiento del destino y puede enviar ETH"],
            [<C key="t">STATICCALL</C>, "Una llamada de solo lectura; cualquier cambio de estado dentro de ella revierte"],
            [<C key="t">DELEGATECALL</C>, "Ejecuta el código del destino en el almacenamiento del llamante, con el msg.sender y el msg.value del llamante"],
            [<C key="t">CREATE / CREATE2</C>, "Despliegue de un contrato; la dirección to es el nuevo contrato"],
          ]}
        />
        <P>
          En este ejemplo, la caja raíz muestra <C>0xa9059cbb</C>, <C>Gas: 50000 / 200000</C> y{" "}
          <C>Valor: 1 ETH</C>. La cantidad de wei en hex <C>0xde0b6b3a7640000</C> se convierte de
          forma exacta, sin redondeo, así que incluso las cantidades muy grandes o muy pequeñas
          conservan todos sus dígitos; para otras unidades usa el{" "}
          <ToolLink id="eth-unit-converter" locale="es">convertidor de unidades ETH</ToolLink>.
          Para ponerle nombre a un selector, búscalo en el{" "}
          <ToolLink id="method-id-finder" locale="es">buscador de method ID</ToolLink>; para leer
          los argumentos, decodifica la entrada a partir de los cuatro primeros bytes con el{" "}
          <ToolLink id="abi-encoder" locale="es">decodificador ABI</ToolLink>.
        </P>
      </Section>

      <Section title="Interpreta bien las estadísticas">
        <P>Encima del árbol hay tres números. Para la traza de ejemplo son:</P>
        <Table
          caption="Estadísticas de la traza de ejemplo"
          head={["Estadística", "Valor", "Cómo se calcula"]}
          rows={[
            ["Total de llamadas", "4", "Todos los frames, incluida la raíz"],
            ["Profundidad máxima", "2", "Nivel de anidamiento del frame más profundo; la raíz tiene profundidad 0"],
            ["Gas total", "50,000", "El gasUsed del frame raíz"],
          ]}
        />
        <P>
          Gas total es el <C>gasUsed</C> del frame raíz, el gas usado por toda la transacción. El{" "}
          <C>gasUsed</C> de un frame ya incluye el gas de las llamadas que hizo, así que la
          herramienta no vuelve a sumar los frames anidados: sumarlos aquí daría 50000 + 2600 +
          10000 + 5000 y contaría dos veces el gas anidado. En Geth, el valor raíz es el{" "}
          <C>gasUsed</C> del recibo. Para ver cuánto costó una llamada anidada concreta, lee la
          línea <strong>Gas:</strong> de su caja.
        </P>
      </Section>

      <Section title="Problemas comunes">
        <List>
          <Item>
            <strong>El método no existe.</strong> Muchos endpoints RPC públicos desactivan el
            namespace <C>debug</C>. El mensaje del nodo aparece después de{" "}
            <C>Error del RPC:</C>. Usa un proveedor que ofrezca tracing, o un nodo local o un fork
            de Anvil. Trazar transacciones antiguas requiere un archive node, o un nodo que pueda
            volver a ejecutarlas.
          </Item>
          <Item>
            <strong>La obtención falla con un error de red.</strong> La petición sale de tu
            navegador, así que el RPC debe permitir peticiones de origen cruzado. Los nodos locales
            suelen necesitar que actives CORS.
          </Item>
          <Item>
            <strong>Tracer equivocado.</strong> Pega solo la salida de <C>callTracer</C>. El struct
            logger por defecto (opcode a opcode) y <C>prestateTracer</C> tienen otras formas y dan
            un árbol vacío o roto.
          </Item>
          <Item>
            <strong>JSON no válido.</strong> El mensaje del parser del navegador se muestra después
            de <C>Error:</C>. Pega el objeto <C>result</C>, no la respuesta JSON-RPC completa.
          </Item>
          <Item>
            <strong>Sin motivo de revert decodificado.</strong> Un frame fallido muestra el texto
            de <C>error</C> del tracer, como <C>execution reverted</C>. Copia su{" "}
            <strong>Salida:</strong> en el{" "}
            <ToolLink id="revert-reason-decoder" locale="es">decodificador de motivos de revert</ToolLink>{" "}
            para leer el mensaje o el error personalizado.
          </Item>
        </List>
      </Section>

      <Section title="Privacidad">
        <P>
          En el modo JSON del trace todo se ejecuta en tu navegador y no se envía nada. En el modo
          Hash de la transacción, tu navegador envía <C>debug_traceTransaction</C> con el hash
          directamente a la URL de RPC que introduces, así que ese proveedor ve qué transacción
          has trazado. No interviene ningún servidor de Buidl Now!. Para un{" "}
          <C>DELEGATECALL</C> que encuentres en una traza, el{" "}
          <ToolLink id="delegatecall-analyzer" locale="es">analizador de delegatecall</ToolLink>{" "}
          te ayuda a revisar los layouts de almacenamiento.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo obtengo la traza de una transacción?",
      answer:
        "Llama a debug_traceTransaction con el hash de la transacción y {\"tracer\":\"callTracer\"} en un nodo que exponga el namespace debug, por ejemplo con cast rpc o curl. Pega el objeto result en la herramienta, o deja que la herramienta haga la petición en el modo Hash de la transacción.",
    },
    {
      question: "¿Por qué mi RPC dice que debug_traceTransaction no está disponible?",
      answer:
        "El tracing es costoso, así que muchos endpoints públicos desactivan el namespace debug. Usa un plan de proveedor que incluya tracing, ejecuta tu propio nodo con debug activado o traza sobre un fork local. Las transacciones antiguas también necesitan un archive node o un nodo que pueda volver a ejecutar bloques históricos.",
    },
    {
      question: "¿Gas total es el gas que usó mi transacción?",
      answer:
        "Sí. Gas total es el gasUsed del frame raíz, que ya incluye el gas de todas las llamadas anidadas, así que el gas anidado no se cuenta dos veces. En Geth es igual al gasUsed del recibo. La línea Gas de cada caja muestra lo que usaron esa llamada y sus hijas.",
    },
    {
      question: "¿Qué significa un frame rojo marcado como FALLÓ?",
      answer:
        "El callTracer marcó ese frame con un error, como execution reverted u out of gas. Una llamada interna fallida no siempre hace fallar la transacción: el llamante puede capturar el error y continuar. Comprueba si el frame raíz también está marcado como FALLÓ.",
    },
  ],
};
