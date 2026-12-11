import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every size, percentage and message below is asserted in
// src/tools/__tests__/contract-size-calculator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Calculadora de tamaño de smart contracts (límite de 24 KB de EIP-170)",
  features: [
    "Tamaño en bytes de un bytecode hex, con o sin el prefijo 0x",
    "Porcentaje del límite de 24,576 bytes de EIP-170 y bytes restantes",
    "Tres niveles de estado con consejos de optimización cerca del límite",
    "Se ejecuta en tu navegador",
  ],
  body: (
    <>
      <Section title="Mide el tamaño del bytecode de un contrato">
        <P>
          Pega el hex en <strong>Bytecode del contrato (Hex)</strong> y pulsa{" "}
          <strong>Calcular tamaño</strong>. La herramienta quita un <C>0x</C> inicial, comprueba
          que el resto es hexadecimal con un número par de dígitos y cuenta cada dos dígitos hex
          como un byte. Obtienes el tamaño en bytes y en KB, una barra de progreso respecto al
          límite de 24,576 bytes, el <strong>Tamaño actual</strong> y los bytes{" "}
          <strong>Restante</strong>.
        </P>
        <P>
          Como ejemplo pequeño y fácil de comprobar, el código de runtime de un proxy mínimo
          ERC-1167 ocupa 45 bytes:
        </P>
        <Pre label="Entrada y resultado">{`
0x363d3d373d3d3d363d73bebebebebebebebebebebebebebebebebebebebe5af43d82803e903d91602b57fd5bf3

El tamaño del contrato está dentro de los límites seguros
45 bytes (0.04 KB)   Progreso del límite de tamaño 0.2%   Restante 24531 bytes
`}</Pre>
        <P>
          Todo se calcula en tu navegador. Tu bytecode no se envía a ningún sitio y no se guarda
          nada. La herramienta solo mide bytecode compilado; no estima un tamaño a partir del
          código fuente de Solidity, porque el tamaño real depende de la versión del compilador,
          del optimizador y de cada contrato y librería heredados.
        </P>
      </Section>

      <Section title="El límite de EIP-170 y qué cuenta">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-170">EIP-170</Ext>, activa en Ethereum
          desde el fork Spurious Dragon, hace que la creación de un contrato falle cuando el
          código que devuelve ocupa más de <C>0x6000</C> bytes, es decir, 24,576. Ese código
          devuelto es el código de runtime, los bytes que acaban en la dirección del contrato. Un
          contrato de exactamente 24,576 bytes todavía se despliega; con un byte más, no.
        </P>
        <P>
          El código de creación (initcode) que ejecuta el constructor tiene su propio límite, más
          grande, desde Shanghai:{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-3860">EIP-3860</Ext> lo fija en el doble
          del límite de código, 49,152 bytes. Esta herramienta solo compara con 24,576, así que
          pega el código de runtime para obtener una respuesta con sentido:
        </P>
        <Table
          caption="Dónde encontrar el bytecode de runtime"
          head={["Origen", "Campo o comando"]}
          rows={[
            ["Artefacto de Hardhat", <C key="h">deployedBytecode</C>],
            ["Artefacto de Foundry (out/<File>.sol/<Contract>.json)", <C key="f">deployedBytecode.object</C>],
            ["solc", <C key="s">solc --bin-runtime</C>],
            ["Un contrato desplegado", <><C>eth_getCode</C>, o <C>cast code</C> con Foundry</>],
          ]}
        />
        <P>
          El campo <C>bytecode</C> de un artefacto es el código de creación. Es más largo que el
          código de runtime, porque también contiene el constructor y una copia del código de
          runtime, así que medirlo exagera el tamaño que comprueba EIP-170. Los metadatos de
          Solidity añadidos al final del código de runtime, descritos en la{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/metadata.html">documentación de Solidity</Ext>
          , forman parte del código desplegado y cuentan para el límite.
        </P>
      </Section>

      <Section title="Cómo se fijan los niveles de estado">
        <Table
          caption="Umbrales de estado que usa la calculadora"
          head={["Tamaño en bytes", "Estado mostrado"]}
          rows={[
            ["Menos de 20,480", "El tamaño del contrato está dentro de los límites seguros"],
            ["De 20,480 a 24,576", "El contrato se acerca al límite de tamaño - considera optimizar"],
            ["24,577 o más", "¡El contrato supera el límite de 24 KB y no se podrá desplegar!"],
          ]}
        />
        <P>
          El límite es inclusivo, así que el estado rojo significa que el contrato no se puede
          desplegar: 24,576 bytes muestra el estado amarillo con 100.0% y 0 bytes restantes, y
          24,577 bytes es el primer tamaño que se muestra en rojo. Fuera del rango seguro, la
          herramienta también muestra consejos de optimización y pequeños ejemplos de código,
          entre ellos un fragmento de Hardhat que lee <C>deployedBytecode</C> del artefacto y
          quita el <C>0x</C> antes de dividir la longitud entre dos.
        </P>
      </Section>

      <Section title="Errores habituales">
        <List>
          <Item>
            <strong>Espacios o saltos de línea dentro del hex.</strong> Solo se recortan los
            espacios en blanco del principio y del final; cualquier otro devuelve{" "}
            <C>El bytecode debe ser hexadecimal válido</C>.
          </Item>
          <Item>
            <strong>Librerías sin enlazar.</strong> Un bytecode que todavía tiene un marcador de
            enlace <C>__$...$__</C> no es hex y recibe el mismo error. Enlaza antes la librería o
            sustituye el marcador por una dirección de 20 bytes de la misma longitud.
          </Item>
          <Item>
            <strong>Copias truncadas.</strong> Un número impar de dígitos hex, como <C>0x123</C>,
            se rechaza con{" "}
            <C>El bytecode tiene un número impar de dígitos hexadecimales</C>, porque
            probablemente falta una parte del bytecode.
          </Item>
          <Item>
            <strong>Fiarse de una prueba en local.</strong> Las redes de desarrollo pueden quitar
            el límite, por ejemplo con la opción <C>allowUnlimitedContractSize</C> de Hardhat o
            con <C>--disable-code-size-limit</C> de Anvil. Un contrato que se despliega ahí puede
            fallar igualmente en una cadena pública.
          </Item>
        </List>
      </Section>

      <Section title="Cómo bajar del límite">
        <P>
          Activar el optimizador con un valor de <C>runs</C> bajo prioriza un código más pequeño
          frente a llamadas más baratas. Los errores personalizados en lugar de las cadenas de{" "}
          <C>require</C> eliminan esas cadenas del bytecode. Mover código a funciones de librerías
          externas o a contratos separados (por ejemplo detrás de un proxy o como facets) reparte
          el tamaño entre varios despliegues. Vuelve a medir después de cada cambio; con Foundry,{" "}
          <C>forge build --sizes</C> imprime el tamaño de runtime y de initcode de cada contrato
          de un proyecto.
        </P>
        <Pre label="Solidity">{`
// The revert string is stored in the bytecode
require(msg.sender == owner, "Only owner can call this function");

// A custom error only stores its 4-byte selector
error NotOwner();
if (msg.sender != owner) revert NotOwner();
`}</Pre>
        <P>
          Para ver qué bytes cambiaron entre dos compilaciones, puedes{" "}
          <ToolLink id="bytecode-differ" locale="es">comparar los dos bytecodes</ToolLink>. Si
          divides un contrato detrás de un proxy,{" "}
          <ToolLink id="delegatecall-analyzer" locale="es">comprueba el layout de almacenamiento</ToolLink>{" "}
          del proxy y de la implementación, y{" "}
          <ToolLink id="proxy-implementation-checker" locale="es">busca la implementación de un
          proxy desplegado</ToolLink> para medir el código que realmente se ejecuta.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cuál es el tamaño máximo de un smart contract en Ethereum?",
      answer:
        "24,576 bytes (0x6000) de código de runtime, fijado por EIP-170. Un contrato de exactamente 24,576 bytes se despliega; cualquiera más largo hace que la creación falle. Desde Shanghai, EIP-3860 también limita el código de creación (initcode) a 49,152 bytes.",
    },
    {
      question: "¿Debo pegar bytecode o deployedBytecode?",
      answer:
        "Pega el código de runtime: deployedBytecode en los artefactos de Hardhat, deployedBytecode.object en los artefactos de Foundry, o el resultado de eth_getCode para un contrato desplegado. El campo bytecode es el código de creación, que también contiene el constructor, así que exagera el tamaño que comprueba EIP-170.",
    },
    {
      question: "¿Cómo cuenta los bytes la calculadora?",
      answer:
        "Quita un 0x inicial, comprueba que el resto es hexadecimal con un número par de dígitos y divide entre dos el número de dígitos hex. El resultado se compara con 24,576 bytes para obtener el porcentaje y los bytes restantes.",
    },
    {
      question: "¿Puede estimar el tamaño a partir del código fuente de Solidity?",
      answer:
        "No. El tamaño del código compilado depende de la versión del compilador, de la configuración del optimizador, de los imports y de la herencia, así que cualquier estimación a partir de las líneas de código fuente sería engañosa. Compila el contrato y pega su bytecode de runtime, o ejecuta forge build --sizes con Foundry.",
    },
    {
      question: "¿Cómo reduzco el tamaño de mi contrato?",
      answer:
        "Activa el optimizador con un valor de runs bajo, sustituye las cadenas de revert por errores personalizados, elimina el código que no se usa y mueve la lógica a librerías externas o a contratos separados detrás de un proxy. Vuelve a medir después de cada cambio.",
    },
  ],
};
