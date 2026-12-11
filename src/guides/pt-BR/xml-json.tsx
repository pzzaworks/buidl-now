import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output below is asserted in src/tools/__tests__/xml-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Conversor de XML para JSON, e de JSON de volta para XML",
  features: [
    "Converta XML para JSON enquanto digita, usando o parser XML do navegador",
    "Atributos mapeados para um objeto @attributes, e texto ao lado de atributos ou elementos filhos para #text",
    "Elementos filhos repetidos agrupados em arrays",
    "Converta JSON de volta para XML indentado e com escape",
    "Mostra o relatório do parser para XML malformado",
    "Botão para inverter a direção da conversão",
  ],
  body: (
    <>
      <Section title="Converta XML para JSON">
        <P>
          Cole o XML no campo <strong>XML</strong> e o campo <strong>JSON</strong> abaixo é
          preenchido enquanto você digita, formatado com 2 espaços. Também funciona no sentido
          inverso: edite o JSON e o XML é reconstruído. O botão redondo <strong>Inverter</strong>{" "}
          entre os campos inverte a direção: o campo que estava embaixo sobe como origem e é
          convertido de novo, então o campo de baixo sempre corresponde ao de cima.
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

      <Section title="Como o XML é mapeado para JSON">
        <P>
          XML e JSON não têm o mesmo modelo de dados: o XML tem atributos, texto misto e
          elementos ordenados com nomes repetidos, enquanto o JSON tem objetos, arrays e valores
          tipados. Não existe um mapeamento padrão único entre eles. Esta ferramenta usa as
          seguintes regras:
        </P>
        <Table
          caption="Regras de mapeamento de XML para JSON"
          head={["XML", "JSON"]}
          rows={[
            ["Elemento raiz", "Um objeto com uma única chave, o nome da raiz"],
            ["Elemento só com texto", <span key="t">Uma string: <C>{`"title": "Dune"`}</C></span>],
            ["Elemento vazio", <span key="e">Uma string vazia: <C>{`<b/>`}</C> gera <C>{`"b": ""`}</C></span>],
            ["Atributos", <span key="a">Um objeto <C>@attributes</C> de strings</span>],
            ["Texto em um elemento que tem atributos ou elementos filhos", <span key="x">Uma chave <C>#text</C></span>],
            ["Elemento filho que aparece uma vez", "Uma chave com o seu valor"],
            ["Elemento filho que se repete", "Uma chave com um array de valores"],
          ]}
        />
        <Pre label="Texto ao lado de atributos">{`<price currency="EUR">9.99</price>

{
  "price": {
    "@attributes": {
      "currency": "EUR"
    },
    "#text": "9.99"
  }
}`}</Pre>
        <P>
          Todo valor é uma string, inclusive números como <C>&quot;9.99&quot;</C> e{" "}
          <C>&quot;42&quot;</C>, porque o XML não tem tipo numérico. Converta-os no seu próprio
          código se precisar de números.
        </P>
      </Section>

      <Section title="Casos-limite a observar">
        <List>
          <Item>
            <strong>Um item ou vários.</strong> Um filho que aparece uma vez é um valor; o mesmo
            filho aparecendo duas vezes é um array. O código que lê o JSON deve aceitar as duas
            formas, ou um feed com um único <C>&lt;tag&gt;</C> vai quebrá-lo.
          </Item>
          <Item>
            <strong>Conteúdo misto.</strong> O texto entre elementos filhos vai para{" "}
            <C>#text</C>, com cada trecho aparado e unido por um espaço:{" "}
            <C>{`<p>Hello <b>world</b>!</p>`}</C> vira{" "}
            <C>{`{"p": {"#text": "Hello !", "b": "world"}}`}</C>. A posição do texto em relação
            aos elementos filhos não é preservada, então esse mapeamento serve melhor para XML de
            dados do que para documentos como XHTML.
          </Item>
          <Item>
            <strong>Comentários e CDATA.</strong> Os comentários são ignorados. O conteúdo CDATA é
            mantido como texto simples: <C>{`<a><![CDATA[x < y]]></a>`}</C> gera{" "}
            <C>{`"a": "x < y"`}</C>.
          </Item>
          <Item>
            <strong>Espaços em branco.</strong> O texto é aparado nas duas pontas.
          </Item>
          <Item>
            <strong>Namespaces.</strong> Nomes com prefixo, como <C>soap:Body</C>, são mantidos
            como foram escritos, e as declarações <C>xmlns</C> aparecem como atributos comuns.
          </Item>
          <Item>
            <strong>XML malformado.</strong> A mensagem começa com <C>XML inválido:</C> seguida do
            relatório do próprio navegador, que aponta o problema, como uma tag não fechada. O
            texto varia entre Chrome, Firefox e Safari.
          </Item>
        </List>
        <P>
          O parser é o{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/DOMParser">DOMParser</Ext>{" "}
          do navegador no modo XML, que exige um documento bem formado conforme definido no{" "}
          <Ext href="https://www.w3.org/TR/xml/">XML 1.0</Ext>. Para encontrar a linha exata de
          um erro de sintaxe, passe o documento pelo{" "}
          <ToolLink id="xml-formatter" locale="pt-BR">
            formatador de XML
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Converta JSON para XML">
        <P>
          Digitar no campo JSON reconstrói o XML com indentação de 2 espaços, usando as mesmas
          regras no sentido inverso: <C>@attributes</C> vira atributos, <C>#text</C> vira o
          texto, um array vira elementos repetidos e <C>null</C> vira uma tag de autofechamento.
          No texto, <C>&amp;</C>, <C>&lt;</C> e <C>&gt;</C> são escritos como <C>&amp;amp;</C>,{" "}
          <C>&amp;lt;</C> e <C>&amp;gt;</C>, e os valores de atributos também escapam{" "}
          <C>&quot;</C> como <C>&amp;quot;</C>, então o resultado é sempre bem formado.
        </P>
        <Pre label="JSON para XML">{`{"book":{"@attributes":{"id":"42"},"title":"Dune","tag":["scifi","classic"],"price":{"@attributes":{"currency":"EUR"},"#text":"9.99"},"draft":null}}

<book id="42">
  <title>Dune</title>
  <tag>scifi</tag>
  <tag>classic</tag>
  <price currency="EUR">9.99</price>
  <draft />
</book>`}</Pre>
        <Pre label="Texto e atributos com escape">{`{"note":{"@attributes":{"title":"\\"Q&A\\""},"text":"x < y & z"}}

<note title="&quot;Q&amp;A&quot;">
  <text>x &lt; y &amp; z</text>
</note>`}</Pre>
        <List>
          <Item>
            O XML tem um único elemento raiz. Um objeto JSON com uma única chave de nível superior
            usa essa chave como raiz. Com várias chaves de nível superior, ou uma chave com um
            array, os elementos são envolvidos em <C>&lt;root&gt;</C>: <C>{`{"a":1,"b":2}`}</C>{" "}
            gera <C>{`<root>`}</C> contendo <C>{`<a>1</a>`}</C> e <C>{`<b>2</b>`}</C>. Um array de
            nível superior é envolvido da mesma forma, com um <C>&lt;item&gt;</C> por entrada.
          </Item>
          <Item>
            Um <C>#text</C> ao lado de elementos filhos é escrito em uma linha própria antes
            deles: <C>{`{"p":{"#text":"Hello !","b":"world"}}`}</C> gera <C>{`<p>`}</C> com a
            linha <C>Hello !</C> seguida de <C>{`<b>world</b>`}</C>.
          </Item>
          <Item>
            As chaves precisam ser nomes XML válidos; uma chave com espaço gera uma tag inválida.
          </Item>
        </List>
      </Section>

      <Section title="Roda no seu navegador">
        <P>
          As duas direções rodam no seu navegador; o XML é interpretado pelo parser embutido do
          navegador, e nada é enviado a um servidor nem armazenado.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            O{" "}
            <ToolLink id="xml-formatter" locale="pt-BR">
              formatador de XML
            </ToolLink>{" "}
            indenta o XML e verifica se ele está bem formado.
          </Item>
          <Item>
            O{" "}
            <ToolLink id="json-formatter" locale="pt-BR">
              formatador de JSON
            </ToolLink>{" "}
            valida o lado do JSON, e o{" "}
            <ToolLink id="json-path" locale="pt-BR">
              JSON path
            </ToolLink>{" "}
            extrai valores específicos do resultado.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="pt-BR">
              JSON para YAML
            </ToolLink>{" "}
            e{" "}
            <ToolLink id="csv-json" locale="pt-BR">
              CSV para JSON
            </ToolLink>{" "}
            cobrem outros formatos de dados.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como converto XML para JSON?",
      answer:
        "Cole o XML no campo XML e o JSON aparece abaixo enquanto você digita. Os atributos vão para um objeto @attributes, os elementos repetidos viram arrays e os elementos só com texto viram strings.",
    },
    {
      question: "Como os atributos XML são representados em JSON?",
      answer:
        "Em uma chave @attributes no objeto do elemento, como strings. Se o elemento também tiver texto, o texto vai para uma chave #text ao lado dela.",
    },
    {
      question: "Por que os números são strings na saída JSON?",
      answer:
        "O XML não tem tipos de dados para o conteúdo dos elementos nem para os atributos, então todo valor é texto. O conversor os mantém como strings em vez de tentar adivinhar quais são números.",
    },
    {
      question: "Por que um campo às vezes é um array e às vezes não?",
      answer:
        "Um elemento filho que aparece uma vez vira um valor único, e um que aparece mais de uma vez vira um array. O código que lê o JSON deve lidar com as duas formas.",
    },
    {
      question: "Posso converter JSON de volta para XML?",
      answer:
        "Sim. Digite ou cole JSON no campo JSON, ou clique em Inverter para colocar o JSON em cima. Uma única chave de nível superior vira o elemento raiz, várias chaves são envolvidas em um elemento <root>, e &, < e > nos valores recebem escape para que o XML fique bem formado.",
    },
  ],
};
