import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/ip-calculator-guide.test.tsx.

const prefixRows = [
  ["192.168.1.100/24", "255.255.255.0", "192.168.1.0", "192.168.1.255", "192.168.1.1 - 192.168.1.254", "256 / 254"],
  ["172.20.3.4/20", "255.255.240.0", "172.20.0.0", "172.20.15.255", "172.20.0.1 - 172.20.15.254", "4,096 / 4,094"],
  ["10.0.0.1/30", "255.255.255.252", "10.0.0.0", "10.0.0.3", "10.0.0.1 - 10.0.0.2", "4 / 2"],
  ["10.0.0.0/31", "255.255.255.254", "10.0.0.0", "10.0.0.1", "10.0.0.0 - 10.0.0.1", "2 / 2"],
  ["10.0.0.5/32", "255.255.255.255", "10.0.0.5", "10.0.0.5", "10.0.0.5 - 10.0.0.5", "1 / 1"],
].map(([input, mask, network, broadcast, hosts, counts]) => [
  <C key="i">{input}</C>,
  <C key="m">{mask}</C>,
  <C key="n">{network}</C>,
  <C key="b">{broadcast}</C>,
  hosts,
  counts,
]);

export const guide: ToolGuide = {
  heading: "Calculadora de direcciones IP y subredes",
  features: [
    "Máscara de subred, máscara wildcard, dirección de red y de broadcast a partir de una dirección IPv4 y un prefijo",
    "Primer y último host utilizable, total de direcciones y número de hosts utilizables",
    "Tratamiento de /31 y /32 según RFC 3021",
    "Clase de la dirección en el esquema por clases (de A a E)",
    "Tipo de dirección según el registro de direcciones de uso especial de IANA: privada, CGNAT, documentación, loopback, enlace local, multicast, reservada, broadcast o pública",
    "Vista binaria de la dirección y de la máscara de subred",
  ],
  body: (
    <>
      <Section title="Calcula una subred a partir de una dirección IP">
        <P>
          Escribe una dirección IPv4 en <strong>Dirección IP</strong> y pulsa{" "}
          <strong>Calcular</strong>. La longitud del prefijo puede ir directamente en la dirección
          (<C>192.168.1.100/24</C>) o en <strong>Prefijo CIDR (opcional)</strong>. Si rellenas los
          dos, gana el prefijo escrito tras la barra, y si no rellenas ninguno, la herramienta usa{" "}
          <C>/24</C>. Así, <C>8.8.8.8</C> a secas se calcula como <C>8.8.8.8/24</C>.
        </P>
        <P>El resultado se divide en cuatro bloques:</P>
        <List>
          <Item>
            <strong>Información de red</strong>: la dirección con su prefijo, la máscara de subred,
            la máscara wildcard, las direcciones de red y de broadcast y la clase de IP del esquema
            por clases.
          </Item>
          <Item>
            <strong>Rango de hosts</strong>: el primer y el último host, el número total de
            direcciones del bloque y cuántas de ellas pueden usar los hosts.
          </Item>
          <Item>
            <strong>Tipo de dirección</strong>: si la dirección que escribiste es pública o cae en
            un bloque de uso especial, como el espacio privado, CGNAT, de documentación o de
            loopback.
          </Item>
          <Item>
            <strong>Representación binaria</strong>: la dirección y la máscara escritas como 32
            bits en cuatro octetos separados por puntos, para que veas dónde termina la parte de
            red.
          </Item>
        </List>
        <P>
          Para <C>192.168.1.100/24</C>, la vista binaria pone las dos una al lado de la otra. Los
          24 unos de la máscara cubren los tres primeros octetos, que son la parte de red; el
          último octeto es la parte de host:
        </P>
        <Pre label="Representación binaria">{`
Dirección IP       11000000.10101000.00000001.01100100
Máscara de subred  11111111.11111111.11111111.00000000
`}</Pre>
      </Section>

      <Section title="Cómo se calculan los números">
        <P>
          Una longitud de prefijo <C>/n</C> significa que los primeros <C>n</C> de los 32 bits
          identifican la red. Todo lo demás se deduce de ahí, como describe{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4632">RFC 4632</Ext> (CIDR):
        </P>
        <List>
          <Item>
            <strong>Máscara de subred</strong>: <C>n</C> bits a uno seguidos de ceros.{" "}
            <C>/20</C> es <C>255.255.240.0</C>.
          </Item>
          <Item>
            <strong>Máscara wildcard</strong>: la máscara con todos los bits invertidos,{" "}
            <C>0.0.15.255</C> para <C>/20</C>. Las ACL de Cisco y las sentencias network de OSPF
            usan esta forma en lugar de una máscara.
          </Item>
          <Item>
            <strong>Dirección de red</strong>: la dirección AND la máscara, de modo que todos los
            bits de host quedan a cero.
          </Item>
          <Item>
            <strong>Dirección de broadcast</strong>: la dirección de red con todos los bits de host
            a uno.
          </Item>
          <Item>
            <strong>Total de direcciones</strong>: <C>2^(32 - n)</C>.{" "}
            <strong>Hosts utilizables</strong> es ese número menos 2, porque las direcciones de red
            y de broadcast no se asignan a hosts.
          </Item>
        </List>
        <Table
          caption="Ejemplos de cálculo de subredes"
          head={["Entrada", "Máscara", "Red", "Broadcast", "Rango de hosts", "Total / utilizables"]}
          rows={prefixRows}
        />
        <P>
          La dirección que escribes no tiene por qué ser la dirección de red.{" "}
          <C>172.20.3.4/20</C> es un host dentro de <C>172.20.0.0/20</C>, y la herramienta muestra
          ese bloque.
        </P>
      </Section>

      <Section title="/31 y /32 son especiales">
        <P>
          Restar dos direcciones no tiene sentido en los bloques más pequeños, así que la
          herramienta los trata como lo hacen los routers. Un <C>/31</C> tiene dos direcciones y
          las dos son utilizables:{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3021">RFC 3021</Ext> lo permite en enlaces
          punto a punto, donde no hace falta dirección de broadcast. Un <C>/32</C> es una ruta a un
          único host, que se usa en interfaces de loopback y en reglas de firewall. En ambos casos
          el primer host es la dirección de red y el último host es la dirección de broadcast.
        </P>
        <P>
          Un <C>/30</C> es el bloque punto a punto clásico: cuatro direcciones, dos de ellas
          utilizables. Usar <C>/31</C> en su lugar ahorra la mitad del espacio en cada enlace.
        </P>
      </Section>

      <Section title="Clase y tipo de dirección">
        <P>
          La <strong>Clase de IP</strong> sale del primer octeto según el antiguo esquema por
          clases: A por debajo de 128, B de 128 a 191, C de 192 a 223, D (multicast) de 224 a 239 y
          E (reservada) de 240 en adelante. CIDR sustituyó a las clases en el enrutamiento, así que
          la clase solo te dice la máscara por defecto que supondría un sistema antiguo. Una red{" "}
          <C>10.1.2.3/16</C> se sigue mostrando como Clase A.
        </P>
        <P>
          <strong>Tipo de dirección</strong> examina la dirección que introdujiste (no el resto del
          bloque) y la compara con el{" "}
          <Ext href="https://www.iana.org/assignments/iana-ipv4-special-registry/iana-ipv4-special-registry.xhtml">
            registro de direcciones IPv4 de uso especial de IANA
          </Ext>{" "}
          y con el rango multicast:
        </P>
        <Table
          caption="Tipos de dirección que reconoce la calculadora"
          head={["Se muestra como", "Rango", "Definido en"]}
          rows={[
            ["Esta red", <C key="r">0.0.0.0/8</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc791">RFC 791</Ext>],
            [<>Privada (<C>10.0.0.0/8</C>)</>, <C key="r">10.0.0.0 - 10.255.255.255</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc1918">RFC 1918</Ext>],
            ["Espacio de direcciones compartido (CGNAT)", <C key="r">100.64.0.0/10</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc6598">RFC 6598</Ext>],
            ["Loopback", <C key="r">127.0.0.0/8</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc1122">RFC 1122</Ext>],
            ["Enlace local", <C key="r">169.254.0.0/16</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc3927">RFC 3927</Ext>],
            [<>Privada (<C>172.16.0.0/12</C>)</>, <C key="r">172.16.0.0 - 172.31.255.255</C>, "RFC 1918"],
            ["Asignaciones de protocolo del IETF", <C key="r">192.0.0.0/24</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc6890">RFC 6890</Ext>],
            [<>Documentación (<C>192.0.2.0/24</C>)</>, "TEST-NET-1", <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc5737">RFC 5737</Ext>],
            [<>Privada (<C>192.168.0.0/16</C>)</>, <C key="r">192.168.0.0 - 192.168.255.255</C>, "RFC 1918"],
            ["Pruebas de rendimiento", <C key="r">198.18.0.0/15</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc2544">RFC 2544</Ext>],
            [<>Documentación (<C>198.51.100.0/24</C>)</>, "TEST-NET-2", "RFC 5737"],
            [<>Documentación (<C>203.0.113.0/24</C>)</>, "TEST-NET-3", "RFC 5737"],
            ["Multicast", <C key="r">224.0.0.0 - 239.255.255.255</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc5771">RFC 5771</Ext>],
            ["Reservada", <C key="r">240.0.0.0 - 255.255.255.254</C>, "RFC 1112"],
            ["Difusión limitada", <C key="r">255.255.255.255</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc919">RFC 919</Ext>],
            ["Pública", "todo lo demás", ""],
          ]}
        />
        <P>
          Todo lo que no sea Pública no es espacio unicast normal de internet. Por ejemplo,{" "}
          <C>100.64.1.1</C> se muestra como <C>Espacio de direcciones compartido (CGNAT)</C>, el
          rango que usan los operadores detrás de su NAT, <C>192.0.2.10</C> se muestra como{" "}
          <C>Documentación (192.0.2.0/24)</C> y <C>0.0.0.0</C> se muestra como <C>Esta red</C>.
          Algunos bloques pequeños que el registro marca como alcanzables globalmente, como los
          bloques AS112, se muestran como Pública.
        </P>
      </Section>

      <Section title="Reglas de entrada y errores">
        <List>
          <Item>
            Solo IPv4. Una dirección IPv6 como <C>2001:db8::1</C> da{" "}
            <C>Formato de dirección IP no válido. Usa el formato: x.x.x.x</C>; con un prefijo como{" "}
            <C>/64</C> obtienes antes <C>El CIDR debe estar entre 0 y 32</C>.
          </Item>
          <Item>
            La dirección necesita exactamente cuatro octetos de 0 a 255, escritos solo con dígitos
            decimales. <C>192.168.1/24</C>, <C>192.168.1.300</C> y <C>192.168.1.1abc</C> se
            rechazan con el mismo error de formato. El prefijo también debe ser numérico:{" "}
            <C>10.1.2.3/24abc</C> da <C>El CIDR debe estar entre 0 y 32</C>.
          </Item>
          <Item>
            Los ceros a la izquierda se leen como decimales: <C>010.000.000.001/8</C> es{" "}
            <C>10.0.0.1</C>. Algunas funciones del sistema, como <C>inet_aton</C>, leen un cero
            inicial como octal, así que evita rellenar con ceros en los archivos de configuración.
          </Item>
          <Item>
            Un campo vacío da <C>Introduce una dirección IP</C>. <strong>Restablecer</strong> vacía
            ambos campos y el resultado.
          </Item>
        </List>
        <P>
          El cálculo es aritmética de bits pura en tu navegador. La dirección no se envía a ningún
          sitio, así que puedes pegar rangos internos con tranquilidad.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <P>
          Para listar los bloques CIDR entre una dirección inicial y una final, o para dividir un
          bloque en subredes más pequeñas, usa la{" "}
          <ToolLink id="cidr-calculator" locale="es">calculadora CIDR</ToolLink>. Para convertir un
          octeto o una máscara entre binario, decimal y hex, usa el{" "}
          <ToolLink id="number-base" locale="es">conversor de bases numéricas</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo encuentro la dirección de red de una IP?",
      answer:
        "Aplica la máscara de subred a la dirección con un AND bit a bit, que pone a cero todos los bits de host. Para 172.20.3.4/20 la máscara es 255.255.240.0 y la dirección de red es 172.20.0.0. Introduce la dirección y el prefijo en la calculadora para obtenerla directamente.",
    },
    {
      question: "¿Cuántos hosts utilizables hay en un /24?",
      answer:
        "Un /24 tiene 256 direcciones. La dirección de red y la de broadcast están reservadas, lo que deja 254 hosts utilizables, por ejemplo de 192.168.1.1 a 192.168.1.254 en 192.168.1.0/24.",
    },
    {
      question: "¿Por qué un /31 muestra 2 hosts utilizables?",
      answer:
        "RFC 3021 permite redes /31 en enlaces punto a punto, donde no hace falta dirección de red ni de broadcast, así que se pueden asignar las dos direcciones. La calculadora sigue esa regla para /31 y trata un /32 como un único host utilizable.",
    },
    {
      question: "¿Qué es una máscara wildcard?",
      answer:
        "Es la máscara de subred con todos los bits invertidos: los bits a 0 marcan la parte que debe coincidir y los bits a 1 la parte que puede variar. Para un /24 la máscara es 255.255.255.0 y la máscara wildcard es 0.0.0.255. La usan las listas de acceso de Cisco y la configuración de OSPF.",
    },
    {
      question: "¿La calculadora admite IPv6?",
      answer:
        "No. Funciona con direcciones IPv4 y prefijos de /0 a /32. Una dirección IPv6 se rechaza con un error de formato no válido.",
    },
  ],
};
