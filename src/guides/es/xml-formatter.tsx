import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every formatted output below is asserted against formatXml, and every broken
// example is checked against a real XML parser, in
// src/tools/__tests__/xml-formatter.test.tsx.

export const guide: ToolGuide = {
  heading: "Formateador XML: formatea y comprueba XML online",
  features: [
    "Indenta XML con 2 espacios por nivel",
    "Comprobación de buena formación con el parser XML del navegador",
    "Mensaje de error del parser en lugar de salida si el XML está mal formado",
    "Texto, secciones CDATA, comentarios y contenido mixto conservados exactamente como están escritos",
    "Copia el resultado con un clic",
    "Se ejecuta en tu navegador",
  ],
  body: (
    <>
      <Section title="Formatea XML online">
        <P>
          Pega XML en <strong>Entrada XML</strong> y pulsa <strong>Formatear XML</strong>. Si el
          documento está bien formado, el cuadro <strong>XML formateado</strong> lo muestra
          indentado con 2 espacios por nivel, listo para copiar. Si no lo está, en lugar de la
          salida verás el mensaje de error del parser XML de tu navegador, así que un documento
          roto nunca se «arregla» en silencio.
        </P>
        <P>
          El formateador solo cambia los espacios en blanco entre etiquetas. Cada elemento que
          solo contiene elementos hijos se reparte en líneas indentadas. Un elemento que contiene
          texto, una sección CDATA o nada en absoluto se copia exactamente como está escrito, en
          una sola línea, lo que también mantiene intacto el contenido mixto como{" "}
          <C>{"<p>Hello <b>world</b>, again.</p>"}</C>. Los comentarios, las instrucciones de
          procesamiento, la declaración XML y el DOCTYPE se copian tal cual, los atributos
          conservan su orden y sus comillas, y las entidades como <C>&amp;amp;</C> no se
          decodifican.
        </P>
      </Section>

      <Section title="Cómo formatear XML">
        <List ordered>
          <Item>Pega tu XML, minificado o mal indentado, en Entrada XML.</Item>
          <Item>Pulsa <strong>Formatear XML</strong>.</Item>
          <Item>
            Copia el resultado de XML formateado, o lee el error y corrige el punto que señala.{" "}
            <strong>Restablecer</strong> vacía los dos cuadros.
          </Item>
        </List>
        <P>Una petición SOAP en una sola línea, antes y después:</P>
        <Pre label="Entrada">{`
<?xml version="1.0" encoding="UTF-8"?><soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"><soap:Body><m:GetPrice xmlns:m="https://example.com/prices"><m:Item>Apples</m:Item></m:GetPrice></soap:Body></soap:Envelope>
`}</Pre>
        <Pre label="XML formateado">{`
<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/">
  <soap:Body>
    <m:GetPrice xmlns:m="https://example.com/prices">
      <m:Item>Apples</m:Item>
    </m:GetPrice>
  </soap:Body>
</soap:Envelope>
`}</Pre>
      </Section>

      <Section title="XML bien formado frente a XML válido">
        <P>
          Estas dos expresiones significan cosas distintas en la{" "}
          <Ext href="https://www.w3.org/TR/xml/">especificación XML</Ext>, y esta herramienta solo
          comprueba la primera.
        </P>
        <SubSection title="Qué significa «bien formado»">
          <P>
            Un documento bien formado sigue las reglas de sintaxis de XML: exactamente un elemento
            raíz, cada etiqueta de apertura cerrada por su etiqueta de cierre correspondiente en
            el orden correcto (o escrita como etiqueta vacía, como <C>{"<item/>"}</C>), valores de
            atributo entre comillas, ningún atributo repetido en la misma etiqueta, y{" "}
            <C>&amp;</C> y <C>&lt;</C> escapados en el texto. La herramienta lo comprueba con el{" "}
            <C>DOMParser</C> integrado del navegador antes de formatear.
          </P>
        </SubSection>
        <SubSection title="Qué añade la validación con esquema (XSD/DTD)">
          <P>
            Un documento válido está bien formado y además se ajusta a un esquema, un XSD o un
            DTD, que define qué elementos y atributos pueden aparecer, en qué orden y con qué
            tipos de datos. Esta herramienta no valida contra un XSD ni un DTD: un{" "}
            <C>{"<price>cheap</price>"}</C> bien formado pasa aunque tu esquema exija un decimal.
            Para ese paso usa un validador que entienda esquemas, como{" "}
            <C>xmllint --schema</C> o tu IDE.
          </P>
        </SubSection>
      </Section>

      <Section title="Errores comunes de XML y cómo corregirlos">
        <P>
          El texto del error viene del parser XML de tu navegador, así que la redacción cambia
          entre navegadores. Una etiqueta que no coincide, por ejemplo, aparece como «mismatched
          tag» en algunos navegadores y como «opening and ending tag mismatch» en otros, mientras
          que «not well-formed» es un mensaje genérico para un carácter que el parser no puede
          aceptar en ese punto, a menudo un <C>&amp;</C> o un <C>&lt;</C> sin escapar. La mayoría
          de los mensajes incluyen una línea y una columna; mira ahí y justo antes.
        </P>
        <Table
          caption="Errores comunes de XML, su causa y la solución"
          head={["Error", "Ejemplo", "Solución"]}
          rows={[
            [
              "Etiqueta que no coincide o sin cerrar",
              <C key="e">{"<a><b></a>"}</C>,
              "Cierra los elementos interiores antes que los exteriores, en orden inverso al de apertura",
            ],
            [
              "Ampersand sin escapar",
              <C key="e">{"<a>x & y</a>"}</C>,
              <>
                Escribe <C>&amp;amp;</C>
              </>,
            ],
            [
              "Signo menor que sin escapar",
              <C key="e">{"<a>1 < 2</a>"}</C>,
              <>
                Escribe <C>&amp;lt;</C> o envuelve el texto en una sección CDATA
              </>,
            ],
            [
              "Entidad HTML",
              <C key="e">{"<a>&nbsp;</a>"}</C>,
              <>
                XML solo predefine 5 entidades; usa una referencia numérica como{" "}
                <C>&amp;#160;</C>
              </>,
            ],
            [
              "Falta una raíz única",
              <C key="e">{"<a/><b/>"}</C>,
              "Envuélvelo todo en un único elemento raíz",
            ],
            [
              "Atributo sin comillas",
              <C key="e">{"<a x=1/>"}</C>,
              <>
                Pon todos los valores entre comillas: <C>{'x="1"'}</C>
              </>,
            ],
            [
              "Atributo duplicado",
              <C key="e">{'<a x="1" x="2"/>'}</C>,
              "Deja solo uno de ellos",
            ],
            [
              "Texto antes de la declaración XML",
              <C key="e">{' <?xml version="1.0"?>'}</C>,
              "La declaración debe ser lo primero de todo; borra cualquier espacio o línea anterior",
            ],
          ]}
        />
      </Section>

      <Section title="Ejemplos">
        <P>
          Cada entrada de abajo es una sola línea; la salida es exactamente lo que devuelve
          Formatear XML.
        </P>
        <Pre label="Documento XML simple">{`
<root><item>Value</item></root>

<root>
  <item>Value</item>
</root>
`}</Pre>
        <Pre label="XML con atributos">{`
<person id="1" name="John"><age>30</age></person>

<person id="1" name="John">
  <age>30</age>
</person>
`}</Pre>
        <Pre label="Estructura anidada">{`
<library><book><title>Example</title><author>John Doe</author></book></library>

<library>
  <book>
    <title>Example</title>
    <author>John Doe</author>
  </book>
</library>
`}</Pre>
        <P>Un item de RSS. El HTML dentro de la sección CDATA no se toca:</P>
        <Pre label="Item de RSS">{`
<item><title>Release 2.0</title><link>https://example.com/blog/release-2</link><description><![CDATA[<p>New <b>diff</b> modes</p>]]></description><pubDate>Thu, 10 Dec 2026 09:00:00 GMT</pubDate><guid isPermaLink="false">release-2</guid></item>

<item>
  <title>Release 2.0</title>
  <link>https://example.com/blog/release-2</link>
  <description><![CDATA[<p>New <b>diff</b> modes</p>]]></description>
  <pubDate>Thu, 10 Dec 2026 09:00:00 GMT</pubDate>
  <guid isPermaLink="false">release-2</guid>
</item>
`}</Pre>
        <P>Un archivo de build al estilo de Maven. El comentario va en su propia línea indentada:</P>
        <Pre label="Maven pom.xml">{`
<project xmlns="http://maven.apache.org/POM/4.0.0"><modelVersion>4.0.0</modelVersion><groupId>com.example</groupId><artifactId>demo</artifactId><version>1.0.0</version><dependencies><!-- test only --><dependency><groupId>junit</groupId><artifactId>junit</artifactId><version>4.13.2</version><scope>test</scope></dependency></dependencies></project>

<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.example</groupId>
  <artifactId>demo</artifactId>
  <version>1.0.0</version>
  <dependencies>
    <!-- test only -->
    <dependency>
      <groupId>junit</groupId>
      <artifactId>junit</artifactId>
      <version>4.13.2</version>
      <scope>test</scope>
    </dependency>
  </dependencies>
</project>
`}</Pre>
      </Section>

      <Section title="Convierte XML a JSON o YAML">
        <P>
          Cuando el XML esté bien formado, puedes{" "}
          <ToolLink id="xml-json" locale="es">convertir XML a JSON</ToolLink> y después convertir
          ese JSON en YAML con <ToolLink id="json-yaml" locale="es">JSON a YAML</ToolLink>. Si
          trabajas directamente con JSON, el{" "}
          <ToolLink id="json-formatter" locale="es">formateador JSON</ToolLink> lo formatea y lo
          valida de la misma manera. Para ver qué ha cambiado entre dos versiones de un archivo,
          formatea ambas y{" "}
          <ToolLink id="diff-viewer" locale="es">compara los dos archivos XML línea a línea</ToolLink>:
          con la misma indentación en los dos lados, solo aparecen los cambios reales.
        </P>
      </Section>

      <Section title="Privacidad">
        <P>
          El parseo y el formateo se ejecutan en tu navegador con el <C>DOMParser</C> integrado y
          JavaScript normal. La herramienta no hace ninguna petición de red con tu XML ni lo
          guarda, así que puedes usarla con configuraciones, payloads SOAP o archivos de build que
          contengan nombres de host internos, siempre que confíes en el dispositivo que usas.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo formateo XML online?",
      answer:
        "Pega tu XML en Entrada XML y pulsa Formatear XML. Si está bien formado, el cuadro XML formateado lo muestra con una indentación de 2 espacios y un botón de copiar; si no, verás el mensaje de error del parser.",
    },
    {
      question: "¿Este formateador XML valida contra un XSD?",
      answer:
        "No. Comprueba que el XML esté bien formado con el parser XML del navegador, pero no lo valida contra un esquema XSD o DTD. Para eso, usa un validador que entienda esquemas, como xmllint, o tu IDE.",
    },
    {
      question: "¿Qué diferencia hay entre un XML bien formado y uno válido?",
      answer:
        "Un XML bien formado sigue las reglas de sintaxis: una sola raíz, etiquetas que coinciden y están bien anidadas, atributos entre comillas y caracteres especiales escapados. Un XML válido está bien formado y además se ajusta a un esquema (XSD o DTD) que define los elementos, atributos y tipos permitidos.",
    },
    {
      question: "¿Por qué me salen errores «mismatched tag» o «not well-formed»?",
      answer:
        "«mismatched tag» significa que una etiqueta de cierre no coincide con el último elemento abierto, normalmente porque las etiquetas se cierran en el orden equivocado o falta alguna. «not well-formed» suele apuntar a un carácter que el parser no puede aceptar en ese punto, casi siempre un & o un < sin escapar en el texto; escribe &amp; y &lt; en su lugar.",
    },
    {
      question: "¿Se sube mi XML a algún sitio?",
      answer:
        "No. El XML lo parsea y lo formatea tu navegador. La herramienta no lo envía a ningún servidor ni lo guarda.",
    },
    {
      question: "¿Cómo convierto XML a JSON?",
      answer:
        "Primero formatea y comprueba aquí el XML, y luego pégalo en el convertidor de XML a JSON. Desde JSON puedes seguir a YAML con la herramienta JSON a YAML.",
    },
  ],
};
