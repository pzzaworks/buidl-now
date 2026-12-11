import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every verdict, slot and message below is asserted in
// src/tools/__tests__/delegatecall-analyzer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Analizador de colisiones de almacenamiento con delegatecall",
  features: [
    "Asigna slots y offsets a las variables de estado con las reglas de empaquetado de Solidity",
    "Calcula el tamaño de mappings, arrays, structs, enums, strings y tipos de contrato",
    "Omite las variables constant, immutable y transient, que no usan ningún slot",
    "Señala variables distintas del proxy y de la implementación que comparten almacenamiento",
    "Señala discrepancias de tipos entre variables en la misma posición",
    "Detecta un array __gap e indica cuántos slots reserva",
    "Veredicto Seguro, Advertencia o Peligroso con recomendaciones",
    "Se ejecuta en tu navegador",
  ],
  body: (
    <>
      <Section title="Comprueba si un proxy y su implementación tienen colisiones de slots">
        <P>
          Pega las variables de estado del proxy en{" "}
          <strong>Código fuente del contrato proxy (o ABI)</strong> y las de la implementación
          en <strong>Código fuente del contrato de implementación (o ABI)</strong>, y pulsa{" "}
          <strong>Analizar diseño de almacenamiento</strong>. El resultado muestra una{" "}
          <strong>Puntuación de seguridad</strong>, los conflictos encontrados, una{" "}
          <strong>Comparación del diseño de almacenamiento</strong> con el slot, el offset y el
          tamaño de cada variable que ha reconocido, y una lista de recomendaciones.
        </P>
        <P>
          El análisis es un parser de texto que se ejecuta en tu navegador. El código fuente no se
          compila, no se envía a ningún sitio y no se guarda.
        </P>
      </Section>

      <Section title="Por qué delegatecall comparte el almacenamiento">
        <P>
          <C>delegatecall</C> ejecuta el código de otro contrato sobre el almacenamiento del que
          llama, con el <C>msg.sender</C> y el <C>msg.value</C> del que llama. Un proxy lo usa
          para ejecutar el código de la implementación sobre su propio estado. El almacenamiento
          se direcciona por número de slot, no por nombre de variable: la primera variable de la
          implementación vive en el slot 0 del proxy, guarde lo que guarde ahí el propio proxy.
          Las{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            reglas de diseño del almacenamiento de Solidity
          </Ext>{" "}
          deciden qué slot recibe cada variable.
        </P>
        <P>
          Los primeros proxies declaraban la dirección de la implementación como una variable
          normal, así que quedaba en el slot 0 y la implementación la sobrescribía. Este es el caso
          que comprueba la herramienta:
        </P>
        <Pre label="Entrada">{`
contract Proxy {
    address private _implementation;
    address private _owner;
}

contract Implementation {
    uint256 private _value;
    address private _admin;
}
`}</Pre>
        <Pre label="Resultado">{`
Puntuación de seguridad: Peligroso
Conflictos de almacenamiento (3)
Slot 0  alta    Colisión de almacenamiento en el slot 0: _implementation (proxy) entra en conflicto con _value (implementación)
Slot 1  alta    Colisión de almacenamiento en el slot 1: _owner (proxy) entra en conflicto con _admin (implementación)
Slot 0  media   Discrepancia de tipos en el slot 0: _implementation (address) vs _value (uint256)
`}</Pre>
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext> lo resolvió
          trasladando los datos propios del proxy a slots pseudoaleatorios alejados del 0. Un
          proxy EIP-1967 estándar no declara variables de estado normales, así que el campo del
          proxy puede ser un <C>contract Proxy {"{}"}</C> vacío. Una implementación con{" "}
          <C>uint256 public total;</C> y un <C>uint256[50] private __gap;</C> obtiene entonces{" "}
          <strong>Seguro</strong> y «Hueco de almacenamiento detectado: 50 slots reservados
          para futuras variables».
        </P>
      </Section>

      <Section title="Cómo se llega al veredicto">
        <Table
          caption="Condiciones detrás de cada Puntuación de seguridad"
          head={["Puntuación de seguridad", "Cuándo"]}
          rows={[
            ["Peligroso", "Una variable del proxy y otra variable distinta de la implementación comparten bytes de almacenamiento (alta)"],
            ["Advertencia", "Solo hay discrepancias de tipos entre variables en la misma posición (media)"],
            ["Seguro", "Ningún conflicto"],
          ]}
        />
        <P>
          La misma variable declarada en ambos lados, con el mismo nombre y tipo en el mismo slot
          y offset, es almacenamiento compartido y no un conflicto, así que dos diseños idénticos
          dan <strong>Seguro</strong>. Que falte un <C>__gap</C> no cambia el veredicto; solo
          añade la recomendación de incluir uno.
        </P>
      </Section>

      <Section title="Cómo se asignan los slots">
        <P>
          La herramienta lee en orden las variables de estado de los contratos que pegas y sigue
          las{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            reglas de diseño del almacenamiento de Solidity
          </Ext>
          . Cuentan las declaraciones con o sin palabra clave de visibilidad; las variables
          locales dentro de funciones, los comentarios y el contenido de las cadenas, no.
        </P>
        <List>
          <Item>
            Los tipos de valor se empaquetan en el orden de declaración: <C>bool</C> y los enums
            ocupan 1 byte, <C>address</C> y los tipos de contrato o interfaz 20, <C>uintN</C>{" "}
            N/8, <C>bytesN</C> N, y los tipos de valor definidos por el usuario el tamaño de su
            tipo subyacente. Una variable que no cabe en lo que queda del slot actual empieza en el
            siguiente, así que <C>uint128 a; uint128 b;</C> comparten el slot 0 en los offsets 0
            y 16.
          </Item>
          <Item>
            Los mappings, los arrays dinámicos, <C>string</C> y <C>bytes</C> ocupan un slot
            completo.
          </Item>
          <Item>
            Los structs y los arrays de tamaño fijo empiezan un slot nuevo y ocupan slots
            completos, y la variable que va después también empieza un slot nuevo. Por eso un{" "}
            <C>uint256[49] private __gap</C> después de <C>bool public paused;</C> en el slot 2
            empieza en el slot 3 e indica «Hueco de almacenamiento detectado: 49 slots
            reservados para futuras variables».
          </Item>
          <Item>
            Las variables <C>constant</C>, <C>immutable</C> y <C>transient</C> no ocupan ningún
            slot de almacenamiento y se dejan fuera de la lista.
          </Item>
        </List>
        <P>
          En las declaraciones que reconoce, los slots coinciden con el diseño que informa solc.
          Pega las definiciones de structs, enums y <C>type ... is ...</C> junto con las
          variables para que se conozcan sus tamaños; un nombre de tipo que no esté definido en
          lo pegado se trata como un tipo de contrato o interfaz (20 bytes). Pega primero los
          contratos base, en orden de herencia, porque los imports no se siguen.
        </P>
        <P>
          Una declaración cuyo tamaño no se puede calcular, como un struct de una biblioteca (por
          ejemplo <C>Checkpoints.Trace224 private _history;</C>), una variable de tipo función o
          un array cuya longitud no es un número ni una constante de lo pegado, aparece bajo el
          diseño como «Sin ubicar: _history. Su tamaño es desconocido aquí, así que los
          slots posteriores pueden ser incorrectos.» Un ABI no contiene información de
          almacenamiento, así que si pegas uno obtienes «Sin variables de
          almacenamiento» en ese lado.
        </P>
        <P>
          Para un diseño definitivo, pregúntale al compilador:{" "}
          <C>forge inspect MyContract storageLayout</C> con Foundry, o la selección de salida{" "}
          <C>storageLayout</C> de solc, listan cada variable con su slot, offset y tipo.
        </P>
      </Section>

      <Section title="Actualizaciones entre versiones de la implementación">
        <P>
          También puedes pegar una versión de la implementación en el campo del proxy y la
          siguiente en el campo de la implementación. Las variables que se quedan en su sitio se
          comparten, así que los diseños idénticos dan <strong>Seguro</strong>. Una variable
          insertada antes de las existentes las desplaza: con <C>uint256 public fee;</C> añadida
          encima de <C>address public owner;</C> y <C>uint256 public total;</C>, la herramienta
          indica <strong>Peligroso</strong> con «Colisión de almacenamiento en el slot 0:
          owner (proxy) entra en conflicto con fee (implementación)». Una variable
          renombrada en el mismo sitio también se marca como colisión, así que revisa esos casos
          a mano.
        </P>
        <P>En una actualización, las reglas son:</P>
        <List>
          <Item>mantén todas las variables existentes en el mismo orden y con el mismo tipo;</Item>
          <Item>añade variables nuevas solo después de las existentes, o sácalas del gap;</Item>
          <Item>
            cuando añadas una variable, reduce <C>__gap</C> en los slots que use para que las
            variables posteriores conserven sus slots.
          </Item>
        </List>
        <P>
          La{" "}
          <Ext href="https://docs.openzeppelin.com/upgrades-plugins/writing-upgradeable">
            guía para escribir contratos actualizables
          </Ext>{" "}
          de OpenZeppelin explica estas reglas, y sus plugins de upgrades comparan los diseños
          compilados entre versiones. Los contratos más recientes suelen evitar del todo los
          diseños ordenados con el almacenamiento con espacios de nombres de{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-7201">ERC-7201</Ext>. Para calcular dónde
          vive una variable concreta o una entrada de un mapping, usa la{" "}
          <ToolLink id="contract-storage-slot" locale="es">
            calculadora de slots de almacenamiento
          </ToolLink>
          . Para ver a qué implementación apunta un proxy desplegado, usa el{" "}
          <ToolLink id="proxy-implementation-checker" locale="es">
            verificador de implementación de proxies
          </ToolLink>
          , y{" "}
          <ToolLink id="bytecode-differ" locale="es">
            compara el bytecode
          </ToolLink>{" "}
          de la implementación antigua y la nueva después de una actualización.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Qué es una colisión de almacenamiento en un contrato proxy?",
      answer:
        "Un proxy ejecuta el código de su implementación con delegatecall, así que ambos usan el almacenamiento del proxy. Si el proxy guarda una variable propia en un slot que la implementación también usa, las escrituras de uno sobrescriben las del otro. EIP-1967 lo evita guardando los datos del proxy en slots pseudoaleatorios.",
    },
    {
      question: "¿Qué comprueba el analizador de delegatecall?",
      answer:
        "Lee las variables de estado de los dos códigos fuente pegados, asigna slots y offsets con las reglas de diseño de Solidity e indica las variables distintas que comparten almacenamiento, las discrepancias de tipos en la misma posición y si la implementación tiene un array __gap.",
    },
    {
      question: "¿Puedo usarlo para comparar dos versiones de una implementación?",
      answer:
        "Sí, como primera comprobación. Pega la versión antigua en el campo del proxy y la nueva en el de la implementación: las variables que conservan nombre, tipo y posición se comparten y no se marcan, mientras que las variables insertadas o reordenadas aparecen como colisiones. Las variables renombradas también se marcan, y los contratos heredados hay que pegarlos, así que confírmalo con forge inspect o con los plugins de upgrades de OpenZeppelin.",
    },
    {
      question: "¿Por qué faltan algunas de mis variables en el resultado?",
      answer:
        "Las variables constant, immutable y transient no usan ningún slot de almacenamiento, así que se dejan fuera a propósito. Las declaraciones de tamaño desconocido, como un struct de una biblioteca, aparecen como sin ubicar. Los contratos heredados no se siguen, así que pega primero los contratos base.",
    },
    {
      question: "¿Qué es un storage gap?",
      answer:
        "Un array de tamaño fijo, como uint256[50] private __gap, al final de un contrato base. Reserva slots para que una versión posterior pueda añadir variables sin desplazar el almacenamiento de los contratos que heredan de él; el gap se reduce en tantos slots como añadas.",
    },
  ],
};
