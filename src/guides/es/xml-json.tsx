import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output below is asserted in src/tools/__tests__/xml-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Convertidor de XML a JSON, y de JSON a XML",
  features: [
    "Convierte XML a JSON mientras escribes, con el parser XML del navegador",
    "Los atributos van a un objeto @attributes, y el texto junto a atributos o elementos hijos a #text",
    "Los elementos hijos repetidos se agrupan en arrays",
    "Convierte JSON de vuelta a XML indentado y escapado",
    "Muestra el informe del parser cuando el XML está mal formado",
    "Botón Intercambiar para invertir la dirección",
  ],
  body: (
    <>
      <Section title="Convierte XML a JSON">
        <P>
          Pega XML en el campo <strong>XML</strong> y el campo <strong>JSON</strong> de abajo se
          rellena mientras escribes, formateado con 2 espacios. También funciona al revés: edita
          el JSON y el XML se reconstruye. El botón redondo <strong>Intercambiar</strong> entre
          los campos invierte la dirección: el campo que estaba abajo pasa arriba como origen y se
          vuelve a convertir, así que el campo de abajo siempre corresponde al de arriba.
        </P>
        <Pre label="XML">{`<book id="42" lang="en"><title>Dune</title><author>Frank Herbert</author><tag>scifi</tag><tag>classic</tag></book>`}</Pre>
        <Pre label="JSON">{`{
  "book": {
    "@attributes": {
      "id": "42",
      "lang": "en"
    },
    "title": "Dune",
    "author": "Frank Herbert",
    "tag": [
      "scifi",
      "classic"
    ]
  }
}`}</Pre>
      </Section>

      <Section title="Cómo se corresponde XML con JSON">
        <P>
          XML y JSON no tienen el mismo modelo de datos: XML tiene atributos, texto mixto y
          elementos ordenados con nombres repetidos, mientras que JSON tiene objetos, arrays y
          valores con tipo. No existe una única correspondencia estándar entre ellos. Esta
          herramienta usa las siguientes reglas:
        </P>
        <Table
          caption="Reglas de correspondencia de XML a JSON"
          head={["XML", "JSON"]}
          rows={[
            ["Elemento raíz", "Un objeto con una sola clave, el nombre de la raíz"],
            ["Elemento que solo tiene texto", <span key="t">Una cadena: <C>{`"title": "Dune"`}</C></span>],
            ["Elemento vacío", <span key="e">Una cadena vacía: <C>{`<b/>`}</C> da <C>{`"b": ""`}</C></span>],
            ["Atributos", <span key="a">Un objeto <C>@attributes</C> de cadenas</span>],
            ["Texto en un elemento que tiene atributos o elementos hijos", <span key="x">Una clave <C>#text</C></span>],
            ["Elemento hijo que aparece una vez", "Una clave con su valor"],
            ["Elemento hijo que se repite", "Una clave con un array de valores"],
          ]}
        />
        <Pre label="Texto junto a atributos">{`<price currency="EUR">9.99</price>

{
  "price": {
    "@attributes": {
      "currency": "EUR"
    },
    "#text": "9.99"
  }
}`}</Pre>
        <P>
          Todos los valores son cadenas, incluidos los números como <C>&quot;9.99&quot;</C> y{" "}
          <C>&quot;42&quot;</C>, porque XML no tiene tipo numérico. Conviértelos en tu propio
          código si necesitas números.
        </P>
      </Section>

      <Section title="Casos límite a tener en cuenta">
        <List>
          <Item>
            <strong>Uno o varios.</strong> Un hijo que aparece una vez es un valor, y el mismo
            hijo apareciendo dos veces es un array. El código que lea el JSON debe aceptar ambas
            formas, o un feed con un solo <C>&lt;tag&gt;</C> lo romperá.
          </Item>
          <Item>
            <strong>Contenido mixto.</strong> El texto entre elementos hijos va en <C>#text</C>,
            con cada fragmento recortado y unido con un espacio:{" "}
            <C>{`<p>Hello <b>world</b>!</p>`}</C> se convierte en{" "}
            <C>{`{"p": {"#text": "Hello !", "b": "world"}}`}</C>. La posición del texto respecto a
            los elementos hijos no se conserva, así que esta correspondencia va mejor con XML de
            datos que con documentos como XHTML.
          </Item>
          <Item>
            <strong>Comentarios y CDATA.</strong> Los comentarios se ignoran. El contenido CDATA
            se conserva como texto normal: <C>{`<a><![CDATA[x < y]]></a>`}</C> da{" "}
            <C>{`"a": "x < y"`}</C>.
          </Item>
          <Item>
            <strong>Espacios en blanco.</strong> El texto se recorta por ambos extremos.
          </Item>
          <Item>
            <strong>Namespaces.</strong> Los nombres con prefijo como <C>soap:Body</C> se
            conservan tal cual, y las declaraciones <C>xmlns</C> aparecen como atributos normales.
          </Item>
          <Item>
            <strong>XML mal formado.</strong> El mensaje empieza por <C>XML no válido:</C> seguido
            del propio informe del navegador, que indica el problema, como una etiqueta sin
            cerrar. La redacción cambia entre Chrome, Firefox y Safari.
          </Item>
        </List>
        <P>
          El parser es el{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/DOMParser">DOMParser</Ext>{" "}
          del navegador en modo XML, que exige que el documento esté bien formado según{" "}
          <Ext href="https://www.w3.org/TR/xml/">XML 1.0</Ext>. Para encontrar la línea exacta de
          un error de sintaxis, pasa el documento por el{" "}
          <ToolLink id="xml-formatter" locale="es">formateador XML</ToolLink>.
        </P>
      </Section>

      <Section title="Convierte JSON a XML">
        <P>
          Escribir en el campo JSON reconstruye el XML con una indentación de 2 espacios,
          aplicando las mismas reglas a la inversa: <C>@attributes</C> pasa a ser atributos,{" "}
          <C>#text</C> pasa a ser el texto, un array se convierte en elementos repetidos y{" "}
          <C>null</C> en una etiqueta autocerrada. En el texto, <C>&amp;</C>, <C>&lt;</C> y{" "}
          <C>&gt;</C> se escriben como <C>&amp;amp;</C>, <C>&amp;lt;</C> y <C>&amp;gt;</C>, y en
          los valores de atributo también se escapa <C>&quot;</C> como <C>&amp;quot;</C>, así que
          el resultado siempre está bien formado.
        </P>
        <Pre label="De JSON a XML">{`{"book":{"@attributes":{"id":"42"},"title":"Dune","tag":["scifi","classic"],"price":{"@attributes":{"currency":"EUR"},"#text":"9.99"},"draft":null}}

<book id="42">
  <title>Dune</title>
  <tag>scifi</tag>
  <tag>classic</tag>
  <price currency="EUR">9.99</price>
  <draft />
</book>`}</Pre>
        <Pre label="Texto y atributos escapados">{`{"note":{"@attributes":{"title":"\\"Q&A\\""},"text":"x < y & z"}}

<note title="&quot;Q&amp;A&quot;">
  <text>x &lt; y &amp; z</text>
</note>`}</Pre>
        <List>
          <Item>
            XML tiene un único elemento raíz. Un objeto JSON con una sola clave de nivel superior
            usa esa clave como raíz. Con varias claves de nivel superior, o con una clave que
            contiene un array, los elementos se envuelven en <C>&lt;root&gt;</C>:{" "}
            <C>{`{"a":1,"b":2}`}</C> da <C>{`<root>`}</C> con <C>{`<a>1</a>`}</C> y{" "}
            <C>{`<b>2</b>`}</C> dentro. Un array de nivel superior se envuelve igual, con un{" "}
            <C>&lt;item&gt;</C> por cada entrada.
          </Item>
          <Item>
            Un <C>#text</C> junto a elementos hijos se escribe en su propia línea antes que ellos:{" "}
            <C>{`{"p":{"#text":"Hello !","b":"world"}}`}</C> da <C>{`<p>`}</C> con la línea{" "}
            <C>Hello !</C> seguida de <C>{`<b>world</b>`}</C>.
          </Item>
          <Item>
            Las claves deben ser nombres XML válidos; una clave con un espacio produce una
            etiqueta no válida.
          </Item>
        </List>
      </Section>

      <Section title="Se ejecuta en tu navegador">
        <P>
          Las dos direcciones se ejecutan en tu navegador; el XML lo parsea el parser integrado
          del navegador y no se envía nada a ningún servidor ni se guarda.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            El <ToolLink id="xml-formatter" locale="es">formateador XML</ToolLink> indenta el XML
            y comprueba que esté bien formado.
          </Item>
          <Item>
            El <ToolLink id="json-formatter" locale="es">formateador JSON</ToolLink> valida el lado
            JSON, y <ToolLink id="json-path" locale="es">JSON path</ToolLink> extrae valores
            concretos del resultado.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="es">JSON a YAML</ToolLink> y{" "}
            <ToolLink id="csv-json" locale="es">CSV a JSON</ToolLink> cubren otros formatos de
            datos.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo convierto XML a JSON?",
      answer:
        "Pega el XML en el campo XML y el JSON aparece debajo mientras escribes. Los atributos van a un objeto @attributes, los elementos repetidos se convierten en arrays y los elementos que solo tienen texto se convierten en cadenas.",
    },
    {
      question: "¿Cómo se representan los atributos XML en JSON?",
      answer:
        "Bajo una clave @attributes en el objeto del elemento, como cadenas. Si el elemento también tiene texto, el texto va bajo una clave #text a su lado.",
    },
    {
      question: "¿Por qué los números son cadenas en la salida JSON?",
      answer:
        "XML no tiene tipos de datos para el contenido de los elementos ni para los atributos, así que todos los valores son texto. El convertidor los mantiene como cadenas en lugar de adivinar cuáles son números.",
    },
    {
      question: "¿Por qué un campo a veces es un array y a veces no?",
      answer:
        "Un elemento hijo que aparece una vez se convierte en un único valor, y uno que aparece más de una vez se convierte en un array. El código que lea el JSON debe manejar ambas formas.",
    },
    {
      question: "¿Puedo convertir JSON de vuelta a XML?",
      answer:
        "Sí. Escribe o pega JSON en el campo JSON, o pulsa Intercambiar para poner el JSON arriba. Una sola clave de nivel superior se convierte en el elemento raíz, varias claves se envuelven en un elemento <root>, y los &, < y > de los valores se escapan para que el XML esté bien formado.",
    },
  ],
};
