import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every path, result and message below is asserted in
// src/tools/__tests__/json-path-guide.test.tsx (the parser message as produced by V8).

export const guide: ToolGuide = {
  heading: "Localizador de JSON path: extraia valores com JSONPath",
  features: [
    "Notação de ponto e de colchetes para propriedades",
    "Índices de array, inclusive índices negativos a partir do fim",
    "Wildcards para todos os elementos ou propriedades",
    "Descida recursiva com ..",
    "Fatias de array com [start:end:step] e uniões como [0,2]",
    "Expressões de filtro e funções da RFC 9535, como [?@.price < 10]",
    "Erros claros para paths inválidos em vez de um resultado vazio",
    "Contagem de correspondências e resultados em JSON formatado",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Extraia valores de JSON">
        <P>
          Cole um documento em <strong>Dados JSON</strong>, digite uma expressão em{" "}
          <strong>Expressão de path</strong> e clique em <strong>Extrair valores</strong>. A
          ferramenta informa quantos valores corresponderam, por exemplo{" "}
          <strong>3 correspondências encontradas</strong>, e os mostra em{" "}
          <strong>Valores extraídos</strong> com um botão de copiar. Uma única correspondência é
          exibida como o próprio valor; várias são exibidas como um array JSON.{" "}
          <strong>Redefinir</strong> limpa tudo.
        </P>
        <P>Todos os exemplos desta página usam este documento:</P>
        <Pre label="Dados JSON">{`
{
  "store": {
    "books": [
      { "title": "Dune", "author": "Frank Herbert", "price": 9.99 },
      { "title": "Neuromancer", "author": "William Gibson", "price": 7.5 },
      { "title": "Snow Crash", "author": "Neal Stephenson", "price": 12 }
    ],
    "bicycle": { "color": "red", "price": 19.95 }
  }
}
`}</Pre>
        <Pre label="$.store.books[*].title">{`
[
  "Dune",
  "Neuromancer",
  "Snow Crash"
]
`}</Pre>
      </Section>

      <Section title="Sintaxe de path suportada">
        <P>
          O JSONPath começou como uma proposta informal de Stefan Goessner e foi padronizado na{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9535">RFC 9535</Ext>. A ferramenta avalia
          os paths com o <Ext href="https://github.com/jg-rp/json-p3">json-p3</Ext>, uma
          implementação do padrão completo, incluindo uniões, fatias com passo, filtros e as
          funções de filtro padrão:
        </P>
        <Table
          caption="Sintaxe JSONPath, com os resultados para o documento de exemplo"
          head={["Sintaxe", "Significado", "Exemplo", "Resultado"]}
          rows={[
            [<C key="s">$</C>, "A raiz; opcional no início", <C key="e">$</C>, "O documento inteiro"],
            [<C key="s">.name</C>, "Uma propriedade", <C key="e">store.bicycle.color</C>, <C key="r">&quot;red&quot;</C>],
            [<C key="s">[&apos;name&apos;]</C>, "Uma propriedade em notação de colchetes", <C key="e">$[&apos;store&apos;][&apos;bicycle&apos;].color</C>, <C key="r">&quot;red&quot;</C>],
            [<C key="s">[n]</C>, "Um elemento do array, contado a partir de 0", <C key="e">$.store.books[0].title</C>, <C key="r">&quot;Dune&quot;</C>],
            [<C key="s">[-n]</C>, "Um elemento contado a partir do fim", <C key="e">$.store.books[-1].title</C>, <C key="r">&quot;Snow Crash&quot;</C>],
            [<C key="s">[*]</C>, "Todos os elementos ou valores de propriedade", <C key="e">$.store.books[*].title</C>, "3 correspondências"],
            [<C key="s">[start:end]</C>, "Uma fatia; end fica de fora", <C key="e">$.store.books[0:2].title</C>, <C key="r">Dune, Neuromancer</C>],
            [<C key="s">[start:]</C>, "Uma fatia até o fim", <C key="e">$.store.books[-2:].title</C>, <C key="r">Neuromancer, Snow Crash</C>],
            [<C key="s">[start:end:step]</C>, "Uma fatia que pega um elemento a cada step", <C key="e">$.store.books[0:3:2].title</C>, <C key="r">Dune, Snow Crash</C>],
            [<C key="s">[::-1]</C>, "Um passo negativo percorre de trás para frente", <C key="e">$.store.books[::-1].title</C>, <C key="r">Snow Crash, Neuromancer, Dune</C>],
            [<C key="s">[a,b]</C>, "Uma união de vários seletores", <C key="e">$.store.books[0,2].title</C>, <C key="r">Dune, Snow Crash</C>],
            [<C key="s">[&apos;a&apos;,&apos;b&apos;]</C>, "Uma união de propriedades", <C key="e">$.store.bicycle[&apos;color&apos;,&apos;price&apos;]</C>, <C key="r">&quot;red&quot;, 19.95</C>],
            [<C key="s">..name</C>, "A propriedade em qualquer profundidade", <C key="e">$..price</C>, <C key="r">9.99, 7.5, 12, 19.95</C>],
            [<C key="s">[?filter]</C>, "Elementos para os quais o filtro é verdadeiro", <C key="e">$.store.books[?@.price &lt; 10].title</C>, <C key="r">Dune, Neuromancer</C>],
          ]}
        />
        <P>
          Use a notação de colchetes para chaves que contêm pontos, espaços ou outros caracteres
          que encerrariam o nome, como <C>$[&apos;content-type&apos;]</C>. A descida recursiva
          lista <C>$..price</C> como os três preços dos livros seguidos do preço da bicicleta.
        </P>
      </Section>

      <Section title="Expressões de filtro">
        <P>
          Um filtro mantém os elementos do array, ou os valores dos membros de um objeto, para os
          quais a condição é verdadeira. Dentro do filtro, <C>@</C> é o elemento que está sendo
          testado. As condições comparam com <C>==</C>, <C>!=</C>, <C>&lt;</C>, <C>&lt;=</C>,{" "}
          <C>&gt;</C> e <C>&gt;=</C>, combinam com <C>&amp;&amp;</C>, <C>||</C> e <C>!</C>, e
          podem ficar entre parênteses, então a forma mais antiga <C>[?(@.price &lt; 10)]</C>{" "}
          também funciona.
        </P>
        <Table
          caption="Exemplos de filtro no documento de exemplo"
          head={["Path", "Resultado"]}
          rows={[
            [<C key="p">$.store.books[?@.price &lt; 10].title</C>, <C key="r">Dune, Neuromancer</C>],
            [<C key="p">$.store.books[?@.price &lt; 10 &amp;&amp; @.author == &apos;Frank Herbert&apos;].title</C>, <C key="r">&quot;Dune&quot;</C>],
            [<C key="p">$.store.books[?length(@.title) &gt; 5].title</C>, <C key="r">Neuromancer, Snow Crash</C>],
            [<C key="p">$.store.books[?match(@.author, &apos;N.*&apos;)].title</C>, <C key="r">&quot;Snow Crash&quot;</C>],
            [<C key="p">$..[?@.price &gt; 15]</C>, <C key="r">{`{ "color": "red", "price": 19.95 }`}</C>],
          ]}
        />
        <P>
          As funções padrão são <C>length()</C>, <C>count()</C>, <C>match()</C> (a string inteira
          precisa corresponder à expressão regular), <C>search()</C> (qualquer trecho pode
          corresponder) e <C>value()</C>. Expressões JavaScript não são avaliadas, então um path
          não consegue executar código na página.
        </P>
      </Section>

      <Section title="Erros e resultados vazios">
        <P>
          Um path que não segue a RFC 9535 é rejeitado com{" "}
          <strong>Expressão de caminho inválida:</strong> e o motivo, em vez de retornar nada
          silenciosamente. Usar notação de ponto para índices de array é um exemplo; escreva{" "}
          <C>$.store.books[0]</C> em vez de <C>$.store.books.0</C>, que mostra:
        </P>
        <Pre label="Erro">{`Expressão de caminho inválida: expected a shorthand selector, found INTEGER LITERAL ("0")`}</Pre>
        <P>
          Funções desconhecidas, como <C>first()</C>, geram &quot;unknown function
          &apos;first&apos;&quot;, e uma função usada onde é preciso uma resposta verdadeira ou
          falsa, como <C>[?count(@.price)]</C>, gera &quot;result of count() must be
          compared&quot;.
        </P>
        <P>
          O JSON é interpretado com o <C>JSON.parse</C> do navegador, então uma entrada inválida
          mostra a mensagem do próprio parser. Aspas simples, por exemplo, geram isto em
          navegadores baseados no Chromium:
        </P>
        <Pre label="Erro">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</Pre>
        <P>
          Se o JSON não for interpretado, corrija-o antes com o{" "}
          <ToolLink id="json-formatter" locale="pt-BR">
            formatador de JSON
          </ToolLink>
          . Um campo JSON vazio mostra <strong>Informe os dados JSON</strong> e um path vazio
          mostra <strong>Informe uma expressão de caminho</strong>. Um path válido que não aponta
          para nada, como <C>$.missing</C>, não é um erro: ele mostra{" "}
          <strong>0 correspondência encontrada</strong>. Os nomes de propriedades diferenciam
          maiúsculas de minúsculas, então <C>$.Store</C> não encontra nada no exemplo.
        </P>
      </Section>

      <Section title="Privado por padrão">
        <P>
          A interpretação e a avaliação dos paths rodam no seu navegador. A ferramenta não faz
          nenhuma requisição de rede com o seu JSON e não o armazena, então respostas de API com
          tokens, registros de usuários ou identificadores internos ficam no seu dispositivo.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <P>
          Para ver um array de objetos como linhas e colunas, use{" "}
          <ToolLink id="json-to-table" locale="pt-BR">
            JSON para tabela
          </ToolLink>
          . Converta os dados extraídos com{" "}
          <ToolLink id="json-yaml" locale="pt-BR">
            JSON para YAML
          </ToolLink>{" "}
          ou{" "}
          <ToolLink id="csv-json" locale="pt-BR">
            CSV para JSON
          </ToolLink>
          , ou compare duas respostas com o{" "}
          <ToolLink id="text-comparer" locale="pt-BR">
            comparador de textos
          </ToolLink>
          . Para metadados de contratos, o{" "}
          <ToolLink id="nft-metadata-validator" locale="pt-BR">
            validador de metadados de NFT
          </ToolLink>{" "}
          verifica os campos que os marketplaces leem.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como uso JSONPath para obter um valor de um JSON?",
      answer:
        "Cole o JSON, informe um path como $.store.books[0].title e clique em Extrair valores. A ferramenta mostra o número de correspondências e os valores encontrados como JSON formatado.",
    },
    {
      question: "O que $.. significa em JSONPath?",
      answer:
        "Dois pontos são a descida recursiva: $..price encontra todas as propriedades price em qualquer profundidade do documento. No documento de exemplo, ele lista os três preços dos livros e depois o da bicicleta.",
    },
    {
      question: "Esta ferramenta suporta expressões de filtro JSONPath?",
      answer:
        "Sim. Os filtros seguem a RFC 9535: $.store.books[?@.price < 10].title retorna Dune e Neuromancer, e a forma mais antiga [?(@.price < 10)] com parênteses também funciona. As funções padrão length, count, match, search e value estão disponíveis. Filtros inválidos mostram um erro em vez de um resultado vazio.",
    },
    {
      question: "Preciso começar o path com $?",
      answer:
        "Não. O $ inicial é opcional, então store.bicycle.color e $.store.bicycle.color dão o mesmo resultado.",
    },
    {
      question: "Meu JSON é enviado para um servidor?",
      answer:
        "Não. O JSON é interpretado e consultado no seu navegador e não é enviado nem armazenado.",
    },
  ],
};
