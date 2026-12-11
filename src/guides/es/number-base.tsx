import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/number-base-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Convertidor de bases numéricas: decimal, binario, octal y hex",
  features: [
    "Convierte entre decimal, binario, octal y hexadecimal",
    "Conversión en directo: edita cualquiera de los cuatro campos",
    "Resultados exactos para enteros de cualquier tamaño",
    "Números negativos en todas las bases",
    "Señala los dígitos no válidos en lugar de adivinar",
    "Salida hexadecimal en mayúsculas",
    "Copia cada valor con un clic",
    "Funciona en tu navegador",
  ],
  body: (
    <>
      <Section title="Convierte un número entre bases">
        <P>
          La herramienta tiene cuatro campos enlazados: <strong>Decimal (base 10)</strong>,{" "}
          <strong>Binario (base 2)</strong>, <strong>Octal (base 8)</strong> y{" "}
          <strong>Hexadecimal (base 16)</strong>. Escribe en cualquiera de ellos y los otros tres
          se actualizan mientras escribes; no hay botón de convertir. Cada campo tiene un botón de
          copiar, y <strong>Restablecer</strong> devuelve los cuatro a <C>0</C>. Vaciar un campo
          hace lo mismo.
        </P>
        <Table
          caption="Ejemplos de conversión"
          head={["Decimal", "Binario", "Octal", "Hexadecimal"]}
          rows={[
            [<C key="d">42</C>, <C key="b">101010</C>, <C key="o">52</C>, <C key="h">2A</C>],
            [<C key="d">255</C>, <C key="b">11111111</C>, <C key="o">377</C>, <C key="h">FF</C>],
            [<C key="d">493</C>, <C key="b">111101101</C>, <C key="o">755</C>, <C key="h">1ED</C>],
            [<C key="d">1000</C>, <C key="b">1111101000</C>, <C key="o">1750</C>, <C key="h">3E8</C>],
            [<C key="d">3735928559</C>, <C key="b">11011110101011011011111011101111</C>, <C key="o">33653337357</C>, <C key="h">DEADBEEF</C>],
          ]}
        />
        <P>
          La salida hexadecimal va en mayúsculas. El campo en el que escribes conserva tu texto tal
          cual, así que <C>ff</C> sigue en minúsculas mientras el decimal muestra <C>255</C>. Cada
          campo acepta además su prefijo habitual, en mayúsculas o minúsculas: <C>0b</C> para
          binario, <C>0o</C> para octal y <C>0x</C> para hex. El binario <C>0b1010</C> da{" "}
          <C>10</C>, el octal <C>0o755</C> da <C>493</C> y el hex <C>0x1F</C> da <C>31</C>.
        </P>
      </Section>

      <Section title="Cómo funcionan las bases posicionales">
        <P>
          En un sistema posicional, cada dígito se multiplica por la base elevada a la potencia de
          su posición, contando desde 0 por la derecha. El mismo valor se escribe de forma distinta
          en cada base:
        </P>
        <Pre label="1000 en cada base">{`
decimal  1000        = 1×10^3
binary   1111101000  = 2^9 + 2^8 + 2^7 + 2^6 + 2^5 + 2^3
octal    1750        = 1×8^3 + 7×8^2 + 5×8^1 + 0×8^0
hex      3E8         = 3×16^2 + 14×16^1 + 8×16^0
`}</Pre>
        <P>
          Un dígito hex equivale exactamente a cuatro bits y un dígito octal a tres; por eso el hex
          es la forma habitual de escribir bytes, direcciones y colores, y el octal sobrevive en
          los permisos de archivo de Unix como <C>755</C>. La herramienta lee los dígitos uno a uno
          en un{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt">
            BigInt
          </Ext>{" "}
          de JavaScript y escribe el resultado con <C>BigInt.prototype.toString(radix)</C>.
        </P>
      </Section>

      <Section title="Los números grandes se mantienen exactos">
        <P>
          Como los valores son enteros grandes y no números de coma flotante, no hay límite
          superior ni redondeo, incluso por encima de{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER">
            Number.MAX_SAFE_INTEGER
          </Ext>{" "}
          (2<sup>53</sup> - 1):
        </P>
        <List>
          <Item>
            El decimal <C>9007199254740993</C> se convierte en el hex <C>20000000000001</C>.
          </Item>
          <Item>
            El hex <C>ffffffffffffffff</C>, el mayor valor sin signo de 64 bits, da el decimal{" "}
            <C>18446744073709551615</C>.
          </Item>
          <Item>
            Sesenta y cuatro dígitos <C>F</C>, el mayor <C>uint256</C>, dan el decimal{" "}
            <C>115792089237316195423570985008687907853269984665640564039457584007913129639935</C>.
          </Item>
        </List>
        <P>
          Eso hace que la herramienta sea fiable para IDs de 64 bits, valores <C>uint256</C>,
          hashes y claves privadas escritas como números. Para cantidades de tokens con decimales,
          el{" "}
          <ToolLink id="eth-unit-converter" locale="es">
            convertidor de unidades de ETH
          </ToolLink>{" "}
          se encarga del escalado de unidades.
        </P>
      </Section>

      <Section title="Números negativos">
        <P>
          Todos los campos aceptan un signo menos inicial, y el resultado conserva el signo en las
          cuatro bases. El decimal <C>-255</C> muestra el binario <C>-11111111</C>, el octal{" "}
          <C>-377</C> y el hex <C>-FF</C>; el binario <C>-101</C> muestra <C>-5</C>. El signo menos
          va antes del prefijo, como en <C>-0x1F</C>. La herramienta muestra valores con signo, no
          un patrón de bits en complemento a dos.
        </P>
      </Section>

      <Section title="Entrada no válida">
        <P>
          Cada carácter debe ser un dígito de la base del campo. Cuando no lo es, la herramienta lo
          indica debajo del campo, vacía los otros tres campos y conserva tu texto para que puedas
          corregirlo:
        </P>
        <Table
          caption="Mensajes para entradas no válidas"
          head={["Campo", "Escribes", "Mensaje"]}
          rows={[
            ["Decimal", <C key="i">12abc</C>, <C key="m">«a» no es un dígito válido en base 10</C>],
            ["Decimal", <C key="i">3.9</C>, <C key="m">«.» no es un dígito válido en base 10</C>],
            ["Decimal", <C key="i">1e3</C>, <C key="m">«e» no es un dígito válido en base 10</C>],
            ["Binario", <C key="i">1012</C>, <C key="m">«2» no es un dígito válido en base 2</C>],
            ["Hexadecimal", <C key="i">1G</C>, <C key="m">«G» no es un dígito válido en base 16</C>],
          ]}
        />
        <P>
          No se admiten fracciones ni notación científica, así que <C>3.9</C> y <C>1e3</C> se
          rechazan en lugar de leerse como <C>3</C> o <C>1</C>. Mientras solo hayas escrito un
          signo menos o un prefijo como <C>0x</C>, la herramienta espera a los dígitos sin mostrar
          ningún error.
        </P>
      </Section>

      <Section title="Privado por defecto">
        <P>
          Todas las conversiones se hacen en tu navegador. La herramienta no envía nada por la red
          ni guarda nada.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            Convierte texto en sus bytes hex o binarios con{" "}
            <ToolLink id="hex-text" locale="es">
              hex a texto
            </ToolLink>{" "}
            y{" "}
            <ToolLink id="binary-text" locale="es">
              binario a texto
            </ToolLink>
            .
          </Item>
          <Item>
            Calcula modos de archivo octales como <C>755</C> con la{" "}
            <ToolLink id="chmod-calculator" locale="es">
              calculadora chmod
            </ToolLink>
            .
          </Item>
          <Item>
            Convierte un color hex a RGB y HSL con el{" "}
            <ToolLink id="color-converter" locale="es">
              convertidor de colores
            </ToolLink>
            .
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo convierto de decimal a hexadecimal?",
      answer:
        "Escribe el número en el campo Decimal (base 10). El campo Hexadecimal (base 16) se actualiza mientras escribes, en mayúsculas: 255 pasa a ser FF y 1000 pasa a ser 3E8.",
    },
    {
      question: "¿Puedo pegar un valor hex con el prefijo 0x?",
      answer:
        "Sí. En el campo hexadecimal, 0x1F se lee como 31. El campo binario acepta 0b y el campo octal 0o de la misma forma. El prefijo se queda en el campo en el que escribiste, mientras los demás campos muestran el valor convertido.",
    },
    {
      question: "¿Admite números muy grandes?",
      answer:
        "Sí. La conversión usa BigInt, así que no hay límite de tamaño ni redondeo: el hex ffffffffffffffff da exactamente 18446744073709551615, y los valores de 256 bits también se convierten de forma exacta.",
    },
    {
      question: "¿El convertidor admite números negativos o fracciones?",
      answer:
        "Los números negativos se admiten en todos los campos: un signo menos inicial da un resultado con signo en todas las bases, así que el decimal -255 pasa a ser el hex -FF y el binario -101 pasa a ser -5. No genera complemento a dos. Las fracciones no se admiten, y 3.9 se señala como dígito no válido.",
    },
  ],
};
