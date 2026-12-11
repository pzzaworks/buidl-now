import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every formatted output below is asserted against formatXml, and every broken
// example is checked against a real XML parser, in
// src/tools/__tests__/xml-formatter.test.tsx.

export const guide: ToolGuide = {
  heading: "Formatador de XML: formate e verifique XML online",
  features: [
    "Indenta o XML com 2 espaços por nível",
    "Verificação de boa formação com o parser XML do navegador",
    "Mensagem de erro do parser em vez de saída para XML malformado",
    "Texto, seções CDATA, comentários e conteúdo misto mantidos exatamente como foram escritos",
    "Copie o resultado com um clique",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Formate XML online">
        <P>
          Cole o XML em <strong>Entrada XML</strong> e clique em <strong>Formatar XML</strong>. Se
          o documento for bem formado, a caixa <strong>XML formatado</strong> o mostra indentado
          com 2 espaços por nível, pronto para copiar. Se não for, você recebe a mensagem de erro
          do parser XML do seu navegador em vez da saída, então um documento quebrado nunca é
          &quot;corrigido&quot; em silêncio.
        </P>
        <P>
          O formatador só muda os espaços em branco entre as tags. Cada elemento que contém apenas
          elementos filhos é quebrado em linhas indentadas. Um elemento que contém texto, uma
          seção CDATA ou nada é copiado exatamente como foi escrito, em uma linha, o que também
          mantém intacto conteúdo misto como <C>{"<p>Hello <b>world</b>, again.</p>"}</C>.
          Comentários, instruções de processamento, a declaração XML e o DOCTYPE são copiados
          literalmente, os atributos mantêm a ordem e as aspas, e entidades como{" "}
          <C>&amp;amp;</C> não são decodificadas.
        </P>
      </Section>

      <Section title="Como formatar XML">
        <List ordered>
          <Item>Cole o seu XML, minificado ou mal indentado, em Entrada XML.</Item>
          <Item>Clique em <strong>Formatar XML</strong>.</Item>
          <Item>
            Copie o resultado de XML formatado, ou leia o erro e corrija o ponto que ele indica.{" "}
            <strong>Redefinir</strong> limpa as duas caixas.
          </Item>
        </List>
        <P>Uma requisição SOAP em uma linha, antes e depois:</P>
        <Pre label="Entrada">{`
<?xml version="1.0" encoding="UTF-8"?><soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"><soap:Body><m:GetPrice xmlns:m="https://example.com/prices"><m:Item>Apples</m:Item></m:GetPrice></soap:Body></soap:Envelope>
`}</Pre>
        <Pre label="XML formatado">{`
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

      <Section title="XML bem formado vs XML válido">
        <P>
          Essas duas expressões significam coisas diferentes na{" "}
          <Ext href="https://www.w3.org/TR/xml/">especificação XML</Ext>, e esta ferramenta só
          verifica a primeira.
        </P>
        <SubSection title="O que significa 'bem formado'">
          <P>
            Um documento bem formado segue as regras de sintaxe do XML: exatamente um elemento
            raiz, toda tag de abertura fechada por uma tag de fechamento correspondente na ordem
            certa (ou escrita como tag vazia, como <C>{"<item/>"}</C>), valores de atributo entre
            aspas, nenhum atributo repetido na mesma tag, e <C>&amp;</C> e <C>&lt;</C> escapados
            no texto. A ferramenta verifica isso com o <C>DOMParser</C> integrado do navegador
            antes de formatar.
          </P>
        </SubSection>
        <SubSection title="O que a validação por schema (XSD/DTD) acrescenta">
          <P>
            Um documento válido é bem formado e também corresponde a um schema, um XSD ou um DTD,
            que define quais elementos e atributos podem aparecer, em que ordem e com quais tipos
            de dados. Esta ferramenta não valida contra um XSD ou DTD: um{" "}
            <C>{"<price>cheap</price>"}</C> bem formado passa mesmo que o seu schema exija um
            decimal. Use um validador que entenda schemas, como <C>xmllint --schema</C> ou a sua
            IDE, para essa etapa.
          </P>
        </SubSection>
      </Section>

      <Section title="Erros comuns de XML e como corrigi-los">
        <P>
          O texto do erro vem do parser XML do seu navegador, então a redação muda de um navegador
          para outro. Uma tag sem correspondência, por exemplo, é informada como &quot;mismatched
          tag&quot; em alguns navegadores e como &quot;opening and ending tag mismatch&quot; em
          outros, enquanto &quot;not well-formed&quot; é uma mensagem genérica para um caractere
          que o parser não consegue aceitar naquele ponto, muitas vezes um <C>&amp;</C> ou um{" "}
          <C>&lt;</C> sem escape. A maioria das mensagens inclui linha e coluna; olhe ali e logo
          antes.
        </P>
        <Table
          caption="Erros comuns de XML, sua causa e a correção"
          head={["Erro", "Exemplo", "Correção"]}
          rows={[
            [
              "Tag sem correspondência ou não fechada",
              <C key="e">{"<a><b></a>"}</C>,
              "Feche os elementos internos antes dos externos, na ordem inversa da abertura",
            ],
            [
              "E comercial sem escape",
              <C key="e">{"<a>x & y</a>"}</C>,
              <>
                Escreva <C>&amp;amp;</C>
              </>,
            ],
            [
              "Sinal de menor que sem escape",
              <C key="e">{"<a>1 < 2</a>"}</C>,
              <>
                Escreva <C>&amp;lt;</C> ou coloque o texto em uma seção CDATA
              </>,
            ],
            [
              "Entidade HTML",
              <C key="e">{"<a>&nbsp;</a>"}</C>,
              <>
                O XML só predefine 5 entidades; use uma referência numérica como{" "}
                <C>&amp;#160;</C>
              </>,
            ],
            [
              "Falta uma raiz única",
              <C key="e">{"<a/><b/>"}</C>,
              "Envolva tudo em um único elemento raiz",
            ],
            [
              "Atributo sem aspas",
              <C key="e">{"<a x=1/>"}</C>,
              <>
                Coloque todo valor entre aspas: <C>{'x="1"'}</C>
              </>,
            ],
            [
              "Atributo duplicado",
              <C key="e">{'<a x="1" x="2"/>'}</C>,
              "Mantenha só um deles",
            ],
            [
              "Texto antes da declaração XML",
              <C key="e">{' <?xml version="1.0"?>'}</C>,
              "A declaração precisa ser a primeiríssima coisa; apague qualquer espaço ou linha antes dela",
            ],
          ]}
        />
      </Section>

      <Section title="Exemplos">
        <P>Cada entrada abaixo está em uma linha; a saída é exatamente o que Formatar XML retorna.</P>
        <Pre label="Documento XML simples">{`
<root><item>Value</item></root>

<root>
  <item>Value</item>
</root>
`}</Pre>
        <Pre label="XML com atributos">{`
<person id="1" name="John"><age>30</age></person>

<person id="1" name="John">
  <age>30</age>
</person>
`}</Pre>
        <Pre label="Estrutura aninhada">{`
<library><book><title>Example</title><author>John Doe</author></book></library>

<library>
  <book>
    <title>Example</title>
    <author>John Doe</author>
  </book>
</library>
`}</Pre>
        <P>Um item de RSS. O HTML dentro da seção CDATA não é alterado:</P>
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
        <P>Um arquivo de build no estilo Maven. O comentário ganha a sua própria linha indentada:</P>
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

      <Section title="Converta XML para JSON ou YAML">
        <P>
          Quando o XML estiver bem formado, você pode{" "}
          <ToolLink id="xml-json" locale="pt-BR">converter XML para JSON</ToolLink> e depois
          transformar esse JSON em YAML com{" "}
          <ToolLink id="json-yaml" locale="pt-BR">JSON para YAML</ToolLink>. Se você trabalha
          direto com JSON, o{" "}
          <ToolLink id="json-formatter" locale="pt-BR">formatador de JSON</ToolLink> o formata e
          valida do mesmo jeito. Para ver o que mudou entre duas versões de um arquivo, formate as
          duas e{" "}
          <ToolLink id="diff-viewer" locale="pt-BR">compare dois arquivos XML linha por linha</ToolLink>:
          com a mesma indentação dos dois lados, só as mudanças reais aparecem.
        </P>
      </Section>

      <Section title="Privacidade">
        <P>
          O parsing e a formatação rodam no seu navegador com o <C>DOMParser</C> integrado e
          JavaScript puro. A ferramenta não faz nenhuma requisição de rede com o seu XML e não o
          armazena, então ela serve para configs, payloads SOAP ou arquivos de build que contêm
          hostnames internos, desde que você confie no dispositivo que está usando.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como formato XML online?",
      answer:
        "Cole o seu XML em Entrada XML e clique em Formatar XML. Se ele estiver bem formado, a caixa XML formatado o mostra com indentação de 2 espaços e um botão de copiar; se não estiver, você vê a mensagem de erro do parser.",
    },
    {
      question: "Este formatador de XML valida contra um XSD?",
      answer:
        "Não. Ele verifica se o XML está bem formado usando o parser XML do navegador, mas não valida contra um schema XSD ou DTD. Para isso, use um validador que entenda schemas, como o xmllint ou a sua IDE.",
    },
    {
      question: "Qual é a diferença entre XML bem formado e XML válido?",
      answer:
        "XML bem formado segue as regras de sintaxe: uma raiz, tags correspondentes e corretamente aninhadas, atributos entre aspas e caracteres especiais escapados. XML válido é bem formado e também corresponde a um schema (XSD ou DTD) que define os elementos, atributos e tipos permitidos.",
    },
    {
      question: "Por que recebo erros 'mismatched tag' ou 'not well-formed'?",
      answer:
        "Mismatched tag significa que uma tag de fechamento não corresponde ao elemento aberto mais recentemente, geralmente porque as tags foram fechadas na ordem errada ou porque falta uma. Not well-formed costuma apontar para um caractere que o parser não aceita ali, na maioria das vezes um & ou um < sem escape no texto; escreva &amp; e &lt; no lugar.",
    },
    {
      question: "Meu XML é enviado para algum lugar?",
      answer:
        "Não. O XML é analisado e formatado pelo seu navegador. A ferramenta não o envia para um servidor nem o armazena.",
    },
    {
      question: "Como converto XML para JSON?",
      answer:
        "Primeiro formate e verifique o XML aqui, depois cole-o no conversor de XML para JSON. A partir do JSON, você pode seguir para YAML com a ferramenta JSON para YAML.",
    },
  ],
};
