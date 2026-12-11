import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every selector and calldata value below is asserted in
// src/tools/__tests__/function-selector-guide.test.tsx, by typing the input into
// the real FunctionSelectorTool component.

export const guide: ToolGuide = {
  heading: "Calculadora de selectores de función de Solidity",
  features: [
    "Selector de función de 4 bytes a partir de una firma o una declaración completa de Solidity",
    "Muestra la firma canónica que se ha hasheado",
    "Se actualiza mientras escribes, con un botón Convertir para recalcular",
    "Errores claros para entradas que no se pueden analizar y nombres de structs",
    "Funciona con firmas de errores personalizados, que usan la misma fórmula",
    "Tipos de parámetro tupla (struct) y array",
    "Copia el selector con un clic",
  ],
  body: (
    <>
      <Section title="Calcula un selector de función">
        <P>
          Escribe una firma de función como <C>transfer(address,uint256)</C>, o pega una
          declaración completa como <C>function transfer(address to, uint256 amount) external returns (bool)</C>,
          en el campo <strong>Función</strong>. Mientras escribes, el campo{" "}
          <strong>Firma canónica</strong> muestra la cadena exacta que se hashea, en este caso{" "}
          <C>transfer(address,uint256)</C>, y el campo{" "}
          <strong>Selector de función (codificación de 4 bytes)</strong> muestra el selector,{" "}
          <C>0xa9059cbb</C>. Ambos tienen un botón de copiar. <strong>Convertir</strong> recalcula
          la entrada actual y <strong>Restablecer</strong> lo borra todo.
        </P>
        <P>
          Si la entrada no se puede analizar, aparece un error en lugar de un selector. Un nombre
          suelto como <C>transfer</C> da{" "}
          <em>
            No es una firma de función válida. Usa una forma como transfer(address,uint256) o
            function transfer(address to, uint256 amount).
          </em>{" "}
          La firma se analiza con{" "}
          <Ext href="https://viem.sh/docs/abi/parseAbiItem">parseAbiItem de viem</Ext> y se hashea
          con <Ext href="https://viem.sh/docs/utilities/keccak256">keccak256</Ext> en tu navegador;
          no se envía nada por la red.
        </P>
      </Section>

      <Section title="Cómo se calcula un selector">
        <P>
          La{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#function-selector">
            especificación de la ABI de Solidity
          </Ext>{" "}
          define el selector como los primeros 4 bytes del hash Keccak-256 de la firma canónica de
          la función: su nombre y la lista de tipos de parámetro entre paréntesis, separados por
          comas y sin espacios. El tipo de retorno no forma parte de ella.
        </P>
        <Pre label="Selector">{`
selector = bytes4(keccak256("transfer(address,uint256)"))
         = 0xa9059cbb
`}</Pre>
        <P>Selectores de funciones habituales de ERC-20 y ERC-721, tal como los calcula la herramienta:</P>
        <Table
          caption="Selectores de función habituales"
          head={["Firma", "Selector"]}
          rows={[
            [<C key="s">transfer(address,uint256)</C>, <C key="v">0xa9059cbb</C>],
            [<C key="s">approve(address,uint256)</C>, <C key="v">0x095ea7b3</C>],
            [<C key="s">transferFrom(address,address,uint256)</C>, <C key="v">0x23b872dd</C>],
            [<C key="s">balanceOf(address)</C>, <C key="v">0x70a08231</C>],
            [<C key="s">totalSupply()</C>, <C key="v">0x18160ddd</C>],
            [<C key="s">ownerOf(uint256)</C>, <C key="v">0x6352211e</C>],
          ]}
        />
        <P>
          La misma fórmula da los selectores de los errores personalizados:{" "}
          <C>InsufficientBalance(uint256,uint256)</C> es <C>0xcf479181</C>, y el{" "}
          <C>Error(string)</C> integrado que usa <C>require(cond, &quot;message&quot;)</C> es{" "}
          <C>0x08c379a0</C>. Los eventos son distintos: su topic es el hash completo de 32 bytes,
          que te da la{" "}
          <ToolLink id="event-topic" locale="es">calculadora de topics de eventos</ToolLink>.
        </P>
      </Section>

      <Section title="Las declaraciones se convierten en la firma canónica">
        <P>
          Hashear una declaración como texto tal cual da un selector con aspecto válido pero
          incorrecto: el texto <C>function ownerOf(uint256 tokenId)</C>, el propio placeholder del
          campo, da como hash <C>0xa761a7bb</C>, no el <C>0x6352211e</C> de ERC-721. Por eso la
          herramienta analiza lo que escribes y reconstruye la firma canónica antes de hashearla.
          Todas las entradas de abajo dan el selector correcto:
        </P>
        <Table
          caption="Entradas, la firma canónica y el selector que devuelve la herramienta"
          head={["Entrada", "Firma canónica", "Selector"]}
          rows={[
            [<C key="i">function ownerOf(uint256 tokenId)</C>, <C key="c">ownerOf(uint256)</C>, <C key="o">0x6352211e</C>],
            [<C key="i">ownerOf(uint256 tokenId)</C>, <C key="c">ownerOf(uint256)</C>, <C key="o">0x6352211e</C>],
            [<C key="i">transfer(address, uint256)</C>, <C key="c">transfer(address,uint256)</C>, <C key="o">0xa9059cbb</C>],
            [<C key="i">transfer(address,uint)</C>, <C key="c">transfer(address,uint256)</C>, <C key="o">0xa9059cbb</C>],
            [<C key="i">function balanceOf(address owner) external view returns (uint256)</C>, <C key="c">balanceOf(address)</C>, <C key="o">0x70a08231</C>],
            [<C key="i">error InsufficientBalance(uint256 available, uint256 required);</C>, <C key="c">InsufficientBalance(uint256,uint256)</C>, <C key="o">0xcf479181</C>],
          ]}
        />
        <SubSection title="Qué hace y qué no hace el analizador">
          <List>
            <Item>
              Elimina la palabra clave <C>function</C> o <C>error</C>, los nombres de los
              parámetros, <C>memory</C>/<C>calldata</C>, <C>payable</C>, la visibilidad, la
              mutabilidad, <C>returns (...)</C>, los espacios y el punto y coma final. Sin palabra
              clave, la entrada se lee como una función.
            </Item>
            <Item>
              Expande <C>uint</C> a <C>uint256</C> e <C>int</C> a <C>int256</C>.
            </Item>
            <Item>
              Las tuplas en línea funcionan: <C>
                function batch((address target, address token, uint256 amount, bytes data)[] calldata calls)
              </C>{" "}
              se convierte en <C>batch((address,address,uint256,bytes)[])</C>, con selector{" "}
              <C>0xc16ae7a4</C>.
            </Item>
            <Item>
              No puede ver tus definiciones de tipos. Un struct escrito por su nombre, como en{" "}
              <C>function deposit(Order order)</C>, da{" "}
              <em>
                Tipo desconocido &quot;Order&quot;. Escribe un struct como una tupla con los tipos
                de sus campos, por ejemplo (address,uint256), y un enum como uint8.
              </em>{" "}
              Del mismo modo, escribe los tipos de contrato e interfaz como <C>address</C> y los
              tipos de valor definidos por el usuario como su tipo subyacente.
            </Item>
            <Item>
              Los eventos se rechazan, porque su topic es el hash completo de 32 bytes; los
              constructores, <C>fallback</C> y <C>receive</C> se rechazan porque no tienen
              selector.
            </Item>
            <Item>
              El nombre distingue entre mayúsculas y minúsculas: <C>Transfer(address,uint256)</C>{" "}
              es <C>0x69ca02dd</C>, no <C>0xa9059cbb</C>.
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Selectores en el calldata">
        <P>
          El calldata de una llamada a un contrato es el selector seguido de los argumentos
          codificados en ABI. Para{" "}
          <C>transfer(0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045, 1000000000000000000)</C>, los
          argumentos codificados con el{" "}
          <ToolLink id="abi-encoder" locale="es">codificador ABI</ToolLink> (tipos{" "}
          <C>address,uint256</C>) se añaden detrás de <C>0xa9059cbb</C>:
        </P>
        <Pre label="Calldata de transfer">{`
0xa9059cbb                                                         selector
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   to
0000000000000000000000000000000000000000000000000de0b6b3a7640000   amount = 10^18
`}</Pre>
        <P>
          El camino inverso, de los primeros 4 bytes de un calldata desconocido a una firma,
          necesita una base de datos de firmas conocidas, porque un hash no se puede revertir. El{" "}
          <ToolLink id="method-id-finder" locale="es">buscador de method ID</ToolLink> abre esa
          búsqueda en 4byte.directory.
        </P>
        <SubSection title="Colisiones">
          <P>
            Cuatro bytes dejan unos 4300 millones de valores posibles, así que firmas distintas
            pueden compartir selector. <C>burn(uint256)</C> y{" "}
            <C>collate_propagate_storage(bytes16)</C> dan ambas <C>0x42966c68</C>. El compilador
            rechaza dos funciones con el mismo selector en un contrato, pero un proxy y su
            implementación se compilan por separado: si una función del proxy comparte selector
            con una función de la implementación, las llamadas destinadas a la implementación
            acaban en el proxy. Compara los selectores de ambos lados cuando escribas o audites un
            proxy.
          </P>
        </SubSection>
      </Section>

      <Section title="Calcula un selector en código">
        <P>
          <C>toFunctionSelector</C> de viem también analiza primero su entrada, así que, como esta
          herramienta, acepta una declaración de función completa y la normaliza:
        </P>
        <Pre label="TypeScript (viem)">{`
import { toFunctionSelector } from "viem";

toFunctionSelector("transfer(address,uint256)");          // 0xa9059cbb
toFunctionSelector("function ownerOf(uint256 tokenId)");  // 0x6352211e
`}</Pre>
        <P>
          En ethers v6, <C>id(signature).slice(0, 10)</C> hashea el texto tal cual, así que
          necesita la forma canónica; cópiala del campo <strong>Firma canónica</strong>. En
          Solidity, usa el miembro <C>.selector</C> de una función o hashea la cadena de la firma:
        </P>
        <Pre label="Solidity">{`
bytes4 a = IERC20.transfer.selector;                   // 0xa9059cbb
bytes4 b = bytes4(keccak256("transfer(address,uint256)"));
bytes memory data = abi.encodeWithSelector(a, to, amount);
`}</Pre>
        <P>
          Para hashear otras cadenas o bytes en bruto, usa la herramienta de{" "}
          <ToolLink id="keccak-hash" locale="es">hash Keccak-256</ToolLink>. Para identificar el
          selector al inicio de un revert, usa el{" "}
          <ToolLink id="revert-reason-decoder" locale="es">decodificador de motivos de revert</ToolLink>.
          Tienes más herramientas para contratos en las{" "}
          <PageLink href="/?category=web3" locale="es">herramientas para desarrolladores Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo se calcula un selector de función de Solidity?",
      answer:
        "Toma la firma canónica, es decir, el nombre de la función y sus tipos de parámetro sin espacios ni nombres, por ejemplo transfer(address,uint256). Hashéala con Keccak-256 y quédate con los primeros 4 bytes. Para transfer(address,uint256) eso da 0xa9059cbb.",
    },
    {
      question: "¿Por qué mi selector no coincide con el de la transacción?",
      answer:
        "Casi siempre es porque la firma que se hasheó no es canónica. Los nombres de parámetros, la palabra clave function, los espacios o uint en lugar de uint256 cambian el hash cuando el texto se hashea tal cual. Esta herramienta analiza la declaración y muestra la firma canónica que ha hasheado, así que compárala con lo que hashea tu código. Un struct debe escribirse como una tupla de los tipos de sus campos, porque la herramienta no puede ver su definición.",
    },
    {
      question: "¿El tipo de retorno forma parte del selector de función?",
      answer:
        "No. El selector solo cubre el nombre de la función y los tipos de sus parámetros. La visibilidad, la mutabilidad del estado y la cláusula returns no se incluyen, así que cambiar lo que devuelve una función no cambia su selector.",
    },
    {
      question: "¿Pueden dos funciones tener el mismo selector?",
      answer:
        "Sí, 4 bytes pueden colisionar: burn(uint256) y collate_propagate_storage(bytes16) tienen ambas el selector 0x42966c68. Solidity rechaza un choque dentro de un mismo contrato, pero un proxy y su implementación pueden chocar, y por eso los patrones de proxy lo comprueban.",
    },
    {
      question: "¿Los errores personalizados usan la misma fórmula de selector?",
      answer:
        "Sí. El selector de un error personalizado son los primeros 4 bytes del keccak256 de su firma canónica, así que InsufficientBalance(uint256,uint256) es 0xcf479181. Los datos de un revert empiezan con ese selector, igual que el calldata empieza con el de la función.",
    },
  ],
};
