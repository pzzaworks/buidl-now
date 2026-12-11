import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/json-toon-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Conversor de JSON para TOON para prompts de LLM",
  features: [
    "Converta JSON para TOON enquanto digita, seguindo a especificação TOON",
    "Arrays de objetos com as mesmas chaves escritos como um cabeçalho mais linhas de dados",
    "Converta qualquer documento TOON de volta para JSON, com verificação de tamanho e de linhas",
    "Mantém a ordem das chaves e mantém valores entre aspas, como \"007\", como strings",
    "Botão de troca para transformar a saída em entrada e converter no sentido inverso",
  ],
  body: (
    <>
      <Section title="Converta JSON para TOON">
        <P>
          Cole JSON no campo <strong>JSON</strong>, e o campo <strong>TOON</strong> abaixo é
          preenchido enquanto você digita. O inverso também funciona: digite TOON no campo de
          baixo e o JSON é reconstruído, formatado com 2 espaços. O botão redondo{" "}
          <strong>Trocar</strong> inverte o sentido: o TOON sobe para o topo como entrada, e o
          JSON abaixo dele é convertido de novo a partir desse TOON. Abaixo dos campos,{" "}
          <strong>Sobre o formato TOON</strong> resume a ideia por trás do formato.
        </P>
        <P>
          A maior economia vem de arrays de objetos que compartilham as mesmas chaves. Em vez de
          repetir cada chave em cada objeto, as chaves são declaradas uma vez, seguidas de uma
          linha de valores por objeto:
        </P>
        <Pre label="JSON">{`{"users":[{"id":1,"name":"Ada","role":"admin"},{"id":2,"name":"Bob","role":"user"}]}`}</Pre>
        <Pre label="TOON">{`users[2]{id,name,role}:
  1,Ada,admin
  2,Bob,user`}</Pre>
        <P>
          <C>[2]</C> é o número de linhas e <C>{`{id,name,role}`}</C> lista os campos. O JSON
          acima tem 84 caracteres mesmo minificado; a versão TOON tem 50. Tokens não são
          caracteres, mas, para um modelo de linguagem, as chaves, aspas e chaves de bloco
          repetidas do JSON custam tokens em cada linha, e é isso que o TOON elimina.
        </P>
      </Section>

      <Section title="O que é TOON">
        <P>
          TOON, Token-Oriented Object Notation, é uma codificação em texto do modelo de dados do
          JSON pensada para passar dados estruturados a grandes modelos de linguagem. Ela combina
          indentação no estilo YAML para objetos com linhas no estilo CSV para arrays uniformes. O
          formato está descrito na{" "}
          <Ext href="https://github.com/toon-format/spec/blob/main/SPEC.md">especificação TOON</Ext>
          , e esta ferramenta converte com a implementação de referência,{" "}
          <Ext href="https://github.com/toon-format/toon">toon-format/toon</Ext>, que segue a
          versão 4.4 da especificação.
        </P>
        <P>
          A economia depende do formato dos dados. Arrays longos de registros planos com as mesmas
          chaves são os que mais encolhem. Objetos muito aninhados ou arrays em que cada item tem
          chaves diferentes ganham pouco, e nesses casos o JSON minificado comum pode ser tão
          compacto quanto.
        </P>
      </Section>

      <Section title="Como o JSON vira TOON">
        <P>
          A forma de cada valor decorre do formato dele, como a especificação exige. As chaves
          mantêm a ordem que têm no JSON, e as colunas da tabela seguem a ordem das chaves do
          primeiro objeto:
        </P>
        <Pre label="Array de nível superior">{`[{"sku":"A1","qty":2,"price":9.99},{"sku":"B2","qty":1,"price":14.5}]

[2]{sku,qty,price}:
  A1,2,9.99
  B2,1,14.5`}</Pre>
        <Table
          caption="Formatos de JSON e o TOON que esta ferramenta escreve"
          head={["JSON", "TOON"]}
          rows={[
            [<C key="j">{`{"city":"London"}`}</C>, <C key="t">city: London</C>],
            [<C key="j">{`{"tags":["math","poetry"]}`}</C>, <C key="t">tags[2]: math,poetry</C>],
            [<C key="j">{`{"empty":[]}`}</C>, <C key="t">empty: []</C>],
            [<C key="j">{`{"obj":{}}`}</C>, <C key="t">obj:</C>],
            [<C key="j">{`[{"a":1},{"b":2}]`}</C>, <C key="t">{`[2]: depois - a: 1 e - b: 2`}</C>],
          ]}
        />
        <P>
          Objetos aninhados são indentados com 2 espaços, como no YAML. Um array cujos objetos têm
          chaves diferentes vira uma lista com um item <C>- </C> por elemento, com o primeiro
          campo na linha do hífen:
        </P>
        <Pre label="Objetos com chaves diferentes">{`[2]:
  - a: 1
  - b: 2`}</Pre>
        <P>
          Outras duas formas de tabela economizam espaço em registros estruturados. Quando uma
          coluna contém objetos que têm todos as mesmas chaves, essas chaves vão para o cabeçalho
          e a linha continua plana. Um objeto cujos valores são objetos uniformes vira uma tabela
          com chave, marcada pelos dois-pontos em <C>[2:]</C>, com a chave da entrada no início de
          cada linha:
        </P>
        <Pre label="Campos aninhados e linhas com chave">{`{"orders":[{"id":1,"customer":{"name":"Ada","country":"DK"},"total":99},{"id":2,"customer":{"name":"Bob","country":"UK"},"total":149}]}

orders[2]{id,customer{name,country},total}:
  1,Ada,DK,99
  2,Bob,UK,149

{"users":{"alice":{"age":30,"city":"Berlin"},"bob":{"age":25,"city":"Oslo"}}}

users[2:]{age,city}:
  alice: 30,Berlin
  bob: 25,Oslo`}</Pre>
        <List>
          <Item>
            Strings só ficam entre aspas quando, sem elas, seriam lidas como outra coisa: strings
            vazias, strings que parecem um número, <C>true</C>, <C>false</C> ou <C>null</C>,
            strings com vírgula, dois-pontos, aspas, colchete ou chave, e strings que começam com{" "}
            <C>-</C> ou <C>#</C>. Assim,{" "}
            <C>{`[{"id":"007","note":"a, b"},{"id":"008","note":""}]`}</C> gera as linhas{" "}
            <C>&quot;007&quot;,&quot;a, b&quot;</C> e <C>&quot;008&quot;,&quot;&quot;</C>, e{" "}
            <C>{`{"flag":"true"}`}</C> gera <C>flag: &quot;true&quot;</C>.
          </Item>
          <Item>
            Um objeto JSON vazio gera um documento TOON vazio, como a especificação exige.
          </Item>
        </List>
      </Section>

      <Section title="Convertendo TOON de volta para JSON">
        <P>
          O campo TOON lê qualquer documento TOON: linhas de chave e valor como{" "}
          <C>name: Ada</C>, objetos aninhados, arrays inline, listas e as duas formas de tabela.
          Números sem aspas, <C>true</C>, <C>false</C> e <C>null</C> viram os tipos JSON
          correspondentes; todo o resto continua string.
        </P>
        <Pre label="TOON para JSON">{`users[2]{id,name,role}:
  1,Ada,admin
  2,Bob,user

{
  "users": [
    {
      "id": 1,
      "name": "Ada",
      "role": "admin"
    },
    {
      "id": 2,
      "name": "Bob",
      "role": "user"
    }
  ]
}`}</Pre>
        <List>
          <Item>
            Valores entre aspas continuam strings, assim como números com zero à esquerda: as
            linhas <C>&quot;007&quot;,&quot;a, b&quot;</C> e <C>008,</C> geram{" "}
            <C>{`{"id": "007", "note": "a, b"}`}</C> e <C>{`{"id": "008", "note": ""}`}</C>.
          </Item>
          <Item>
            O leitor é estrito, como a especificação exige por padrão. As linhas dependem de
            indentação com 2 espaços, e os tamanhos declarados e a largura das linhas são
            verificados.
          </Item>
        </List>
        <Table
          caption="Entradas TOON que falham e a mensagem que geram"
          head={["Entrada", "Mensagem"]}
          rows={[
            [
              <C key="i">users[3]{"{id,name}"}: com 2 linhas</C>,
              <C key="m">
                Falha ao analisar o TOON: Line 3: Expected 3 tabular rows, but got 2
              </C>,
            ],
            [
              <C key="i">1,Ada,x sob users[2]{"{id,name}"}:</C>,
              <C key="m">
                Falha ao analisar o TOON: Line 2: Expected 2 tabular row values, but got 3
              </C>,
            ],
            [
              <C key="i">name: Ada e depois name: Bob</C>,
              <C key="m">
                Falha ao analisar o TOON: Line 2: Duplicate sibling key &quot;name&quot;
              </C>,
            ],
          ]}
        />
      </Section>

      <Section title="Privado por padrão">
        <P>
          A conversão roda no seu navegador e não faz nenhuma requisição de rede, então os dados
          que você está preparando para um prompt não são enviados para lugar nenhum até você
          mesmo colá-los em um modelo.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            O{" "}
            <ToolLink id="json-formatter" locale="pt-BR">
              formatador de JSON
            </ToolLink>{" "}
            valida e minifica JSON, a base para comparar com o TOON.
          </Item>
          <Item>
            O{" "}
            <ToolLink id="csv-json" locale="pt-BR">
              CSV para JSON
            </ToolLink>{" "}
            transforma exportações de planilhas nos arrays de objetos que o TOON comprime melhor.
          </Item>
          <Item>
            O{" "}
            <ToolLink id="json-yaml" locale="pt-BR">
              JSON para YAML
            </ToolLink>{" "}
            é a alternativa baseada em indentação para dados aninhados.
          </Item>
          <Item>
            O{" "}
            <ToolLink id="text-analyzer" locale="pt-BR">
              analisador de texto
            </ToolLink>{" "}
            conta caracteres e palavras no resultado.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "O que é TOON?",
      answer:
        "TOON, Token-Oriented Object Notation, é uma codificação compacta em texto de dados JSON para prompts de modelos de linguagem. Ela escreve arrays de objetos com as mesmas chaves como um cabeçalho que lista os campos, como users[2]{id,name,role}:, seguido de uma linha separada por vírgulas para cada objeto.",
    },
    {
      question: "Quanto o TOON é menor que o JSON?",
      answer:
        "Depende dos dados. Arrays grandes de objetos planos com chaves idênticas são os que mais encolhem, porque as chaves são escritas uma única vez. No exemplo desta página, 84 caracteres de JSON minificado viram 50 caracteres de TOON. Dados aninhados ou irregulares economizam bem menos.",
    },
    {
      question: "Posso converter TOON de volta para JSON?",
      answer:
        "Sim. Digite ou cole TOON no campo TOON e o JSON aparece acima dele. O leitor segue a especificação TOON no modo estrito, então uma contagem de linhas errada, uma linha com células demais ou uma chave repetida mostram um erro com o número da linha.",
    },
    {
      question: "A saída é compatível com outros parsers de TOON?",
      answer:
        "Sim. A ferramenta usa a implementação de referência da especificação TOON, versão 4.4, então a saída usa a forma padrão de cabeçalho, mantém a ordem das chaves e escreve arrays de valores simples inline, como tags[2]: math,poetry.",
    },
  ],
};
