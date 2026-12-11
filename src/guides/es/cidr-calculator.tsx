import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/cidr-calculator-guide.test.tsx.

const prefixRows = [
  ["/8", "255.0.0.0", "16,777,216", "16,777,214"],
  ["/16", "255.255.0.0", "65,536", "65,534"],
  ["/20", "255.255.240.0", "4,096", "4,094"],
  ["/22", "255.255.252.0", "1,024", "1,022"],
  ["/24", "255.255.255.0", "256", "254"],
  ["/26", "255.255.255.192", "64", "62"],
  ["/28", "255.255.255.240", "16", "14"],
  ["/29", "255.255.255.248", "8", "6"],
  ["/30", "255.255.255.252", "4", "2"],
  ["/31", "255.255.255.254", "2", "2 (punto a punto)"],
  ["/32", "255.255.255.255", "1", "1"],
].map(([prefix, mask, total, usable]) => [<C key="p">{prefix}</C>, <C key="m">{mask}</C>, total, usable]);

export const guide: ToolGuide = {
  heading: "Calculadora CIDR: rangos, bloques y división de subredes",
  features: [
    "Convierte un bloque CIDR en su primera y última dirección, su máscara de subred y su tamaño",
    "Convierte una dirección IPv4 de inicio y otra de fin en la lista más corta de bloques CIDR",
    "Divide un bloque CIDR en subredes iguales con un prefijo más largo, paginadas de 256 en 256",
    "Número de hosts utilizables de cada subred, con /31 y /32 tratados correctamente",
    "Referencia rápida de los tamaños de prefijo más comunes",
  ],
  body: (
    <>
      <Section title="Tres conversiones CIDR en un solo sitio">
        <P>La calculadora tiene tres paneles independientes. Cada uno tiene su propio botón:</P>
        <List>
          <Item>
            <strong>CIDR a rango de IP</strong>: introduce un bloque como <C>10.0.0.0/8</C> y
            pulsa <strong>Convertir a rango</strong> para obtener la <strong>IP de inicio</strong>,
            la <strong>IP de fin</strong>, la <strong>Máscara de subred</strong> y el{" "}
            <strong>Total de direcciones</strong>.
          </Item>
          <Item>
            <strong>Rango de IP a CIDR</strong>: introduce una dirección de inicio y otra de fin y
            pulsa <strong>Convertir a CIDR</strong> para obtener la lista de bloques que cubre
            exactamente ese rango.
          </Item>
          <Item>
            <strong>Dividir CIDR en subredes más pequeñas</strong>: introduce un bloque y un{" "}
            <strong>Nuevo prefijo</strong> y pulsa <strong>Dividir subred</strong> para ver todas
            las subredes de ese tamaño dentro del bloque.
          </Item>
        </List>
        <P>
          Los errores de cualquier panel aparecen en un único aviso en la parte superior de la
          herramienta, y <strong>Restablecer todo</strong> vacía los tres paneles a la vez. Todo
          se calcula en tu navegador con aritmética de enteros de 32 bits; ninguna dirección sale
          de la página.
        </P>
      </Section>

      <Section title="La notación CIDR en pocas palabras">
        <P>
          Un bloque CIDR es una dirección IPv4 seguida de una longitud de prefijo:{" "}
          <C>192.168.1.0/24</C> significa que los primeros 24 bits son fijos y los 8 últimos
          pueden tomar cualquier valor, lo que da 2^8 = 256 direcciones. El formato se define en{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4632">RFC 4632</Ext>. Cada paso hacia abajo
          en la longitud del prefijo duplica el bloque, y un bloque siempre empieza en un múltiplo
          de su propio tamaño.
        </P>
        <Table
          caption="Tamaños de prefijo IPv4 habituales"
          head={["Prefijo", "Máscara de subred", "Direcciones", "Hosts utilizables"]}
          rows={prefixRows}
        />
        <P>
          La herramienta muestra una versión más corta de esta tabla en{" "}
          <strong>Referencia rápida</strong>. Los hosts utilizables son el total menos las
          direcciones de red y de broadcast, salvo en <C>/31</C>, donde{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3021">RFC 3021</Ext> permite usar las dos
          direcciones en enlaces punto a punto, y en <C>/32</C>, un único host.
        </P>
      </Section>

      <Section title="De CIDR a rango de IP">
        <P>
          La parte de la dirección no tiene por qué ser el inicio del bloque. La herramienta
          primero pone a cero los bits de host, así que una dirección de host muestra el bloque al
          que pertenece:
        </P>
        <Pre label="Convertir a rango">{`
192.168.1.77/26

IP de inicio           192.168.1.64
IP de fin              192.168.1.127
Máscara de subred      255.255.255.192
Total de direcciones   64
`}</Pre>
        <P>
          Sin una barra y un prefijo, la entrada se rechaza con{" "}
          <C>Notación CIDR no válida. Usa el formato: x.x.x.x/prefijo</C>. La dirección necesita
          cuatro octetos de 0 a 255 escritos con dígitos decimales normales, así que{" "}
          <C>192.168.1.1abc/24</C> también se rechaza, y el prefijo debe estar entre 0 y 32.
        </P>
      </Section>

      <Section title="De rango de IP a bloques CIDR">
        <P>
          Las reglas de firewall, los grupos de seguridad en la nube y las listas de permitidos a
          menudo solo aceptan bloques CIDR. Cuando un rango no coincide con un límite de potencia
          de dos, hacen falta varios bloques para cubrirlo. La herramienta avanza desde la
          dirección de inicio y en cada paso elige el bloque alineado más grande que todavía cabe
          antes de la dirección de fin:
        </P>
        <Pre label="Convertir a CIDR: de 10.0.0.5 a 10.0.0.20">{`
Bloques CIDR (5)
10.0.0.5/32 (1 dirección)
10.0.0.6/31 (2 direcciones)
10.0.0.8/29 (8 direcciones)
10.0.0.16/30 (4 direcciones)
10.0.0.20/32 (1 dirección)
`}</Pre>
        <P>
          Los cinco bloques suman las 16 direcciones de <C>.5</C> a <C>.20</C>, sin huecos ni
          solapamientos. Un rango alineado se reduce a un solo bloque: de <C>192.168.0.0</C> a{" "}
          <C>192.168.3.255</C> da <C>192.168.0.0/22 (1,024 direcciones)</C>. Los rangos pueden
          cruzar cualquier límite, incluido el centro del espacio de direcciones: de{" "}
          <C>127.255.255.254</C> a <C>128.0.0.1</C> da <C>127.255.255.254/31</C> y{" "}
          <C>128.0.0.0/31</C>, y todo el espacio de <C>0.0.0.0</C> a <C>255.255.255.255</C> es{" "}
          <C>0.0.0.0/0</C>. Una dirección de inicio mayor que la de fin da{" "}
          <C>Rango de IP no válido</C>, y dejar vacío cualquiera de los dos campos da{" "}
          <C>Introduce las direcciones IP de inicio y fin</C>.
        </P>
      </Section>

      <Section title="Divide un bloque en subredes">
        <P>
          Dividir es la forma de repartir un plan de direcciones: una VPC en subredes por zona, el
          bloque de una sede en VLANs. Pasar del prefijo <C>/p</C> al <C>/n</C> produce 2^(n - p)
          subredes de 2^(32 - n) direcciones cada una. Cada línea muestra la subred, su primera y
          su última dirección y su número de hosts utilizables:
        </P>
        <Pre label="Dividir subred: 10.0.0.0/16 en /18">{`
Subredes resultantes (4)
10.0.0.0/18    10.0.0.0 - 10.0.63.255 (16.382 utilizables)
10.0.64.0/18   10.0.64.0 - 10.0.127.255 (16.382 utilizables)
10.0.128.0/18  10.0.128.0 - 10.0.191.255 (16.382 utilizables)
10.0.192.0/18  10.0.192.0 - 10.0.255.255 (16.382 utilizables)
`}</Pre>
        <List>
          <Item>
            El nuevo prefijo debe ser más largo que el actual. Dividir un <C>/24</C> en{" "}
            <C>/24</C> devuelve{" "}
            <C>CIDR o prefijo no válido. El nuevo prefijo debe ser mayor que el prefijo actual.</C>
          </Item>
          <Item>
            Un <strong>Nuevo prefijo</strong> vacío da{" "}
            <C>Introduce una longitud de prefijo válida</C>.
          </Item>
          <Item>
            Una dirección de host se reduce primero a su red: <C>10.0.0.77/24</C> dividido en{" "}
            <C>/25</C> da <C>10.0.0.0/25</C> y <C>10.0.0.128/25</C>, con 126 utilizables cada una.
          </Item>
          <Item>
            Al dividir en <C>/31</C> se cuentan 2 direcciones utilizables por subred, según RFC
            3021.
          </Item>
          <Item>
            Las divisiones grandes se muestran con 256 subredes por página. Dividir{" "}
            <C>10.0.0.0/8</C> en <C>/30</C> da <C>Subredes resultantes (4,194,304)</C> y empieza
            con <C>Mostrando 1 a 256 de 4,194,304</C>; usa <strong>Anterior</strong>,{" "}
            <strong>Siguiente</strong> o el campo <strong>Página</strong> (de 1 a 16,384 en este
            caso) para recorrer la lista. La página 16,384 termina en <C>10.255.255.252/30</C>.
          </Item>
        </List>
        <P>
          Los proveedores cloud reservan algunas direcciones en cada subred además de las de red
          y broadcast. AWS, por ejemplo,{" "}
          <Ext href="https://docs.aws.amazon.com/vpc/latest/userguide/subnet-sizing.html">
            reserva cinco por subred
          </Ext>
          , así que allí un <C>/24</C> tiene 251 direcciones utilizables, no 254.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <P>
          Para una sola dirección con su máscara wildcard, su clase, su tipo de dirección y su
          vista en binario, usa la{" "}
          <ToolLink id="ip-calculator" locale="es">calculadora de direcciones IP</ToolLink>. Para
          comprobar una máscara o un octeto en binario o hex, usa el{" "}
          <ToolLink id="number-base" locale="es">conversor de bases numéricas</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cuántas direcciones IP hay en un bloque CIDR?",
      answer:
        "2 elevado a (32 menos la longitud del prefijo). Un /24 tiene 256 direcciones, un /16 tiene 65,536 y un /8 tiene 16,777,216. Los hosts utilizables son dos menos, salvo en /31 y /32.",
    },
    {
      question: "¿Cómo convierto un rango de IP a CIDR?",
      answer:
        "Introduce la dirección de inicio y la de fin en Rango de IP a CIDR y pulsa Convertir a CIDR. La herramienta devuelve la lista más corta de bloques alineados que cubre exactamente el rango. Para 10.0.0.5 a 10.0.0.20 son 10.0.0.5/32, 10.0.0.6/31, 10.0.0.8/29, 10.0.0.16/30 y 10.0.0.20/32.",
    },
    {
      question: "¿Cómo divido un /24 en subredes más pequeñas?",
      answer:
        "Elige un prefijo más largo: un /25 da 2 subredes de 128 direcciones, un /26 da 4 de 64 y un /27 da 8 de 32. En la herramienta, introduce 192.168.1.0/24 con Nuevo prefijo 26 para obtener 192.168.1.0/26, .64/26, .128/26 y .192/26, cada una con 62 hosts utilizables.",
    },
    {
      question: "¿Cuál es la primera y la última IP de 10.0.0.0/8?",
      answer:
        "La primera dirección es 10.0.0.0 y la última 10.255.255.255, con máscara de subred 255.0.0.0 y 16,777,216 direcciones en total.",
    },
  ],
};
