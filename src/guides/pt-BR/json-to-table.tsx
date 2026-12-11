import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// As saídas abaixo seguem src/tools/__tests__/json-to-table-guide.test.tsx (mensagens do
// parser como o V8 as produz); as mensagens próprias da ferramenta aparecem em pt-BR.

export const guide: ToolGuide = {
  heading: "JSON para CSV: transforme um array JSON em tabela",
  features: [
    "Converta um array JSON de objetos em CSV separado por vírgulas",
    "Linha de cabeçalho montada com todas as chaves encontradas em qualquer objeto",
    "Chaves ausentes e valores null gravados como células vazias",
    "Valores com vírgulas, aspas duplas ou quebras de linha são colocados entre aspas e escapados",
    "Arrays e objetos aninhados gravados como texto JSON, valores simples em uma coluna value",
    "Mostra a mensagem de erro do parser JSON para entradas inválidas",
    "Copie o CSV com um clique",
  ],
  body: (
    <>
      <Section title="Converta um array JSON em CSV">
        <P>
          Cole um array JSON de objetos em <strong>Array JSON</strong> e clique em{" "}
          <strong>Converter para CSV</strong>. Cada objeto vira uma linha e cada chave vira uma
          coluna. O resultado aparece em <strong>Saída CSV</strong>, com um botão de copiar,
          pronto para colar em uma planilha, em uma importação de banco de dados ou em um ticket.{" "}
          <strong>Redefinir</strong> limpa os dois campos.
        </P>
        <P>
          A linha de cabeçalho é a união das chaves de todos os objetos, na ordem em que aparecem
          pela primeira vez. Um objeto que não tem uma chave recebe uma célula vazia nessa coluna,
          então registros com formatos diferentes continuam alinhados:
        </P>
        <Pre label="Array JSON">{`[{"name":"Ada","born":1815,"languages":"English, French"},{"name":"Alan","born":1912,"field":"computing"}]`}</Pre>
        <Pre label="Saída CSV">{`name,born,languages,field
Ada,1815,"English, French",
Alan,1912,,computing`}</Pre>
        <P>
          Ada não tem <C>field</C> e Alan não tem <C>languages</C>, então as duas linhas ficam com
          uma célula vazia. O valor <C>English, French</C> contém uma vírgula, por isso é colocado
          entre aspas duplas para continuar em uma única coluna.
        </P>
      </Section>

      <Section title="Como os valores são gravados">
        <P>
          A saída segue as convenções comuns de CSV descritas no{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4180">RFC 4180</Ext>: os campos são
          separados por vírgulas, um campo que contém vírgula, aspas duplas, quebra de linha ou
          espaços em qualquer uma das pontas fica entre aspas duplas, e as aspas duplas dentro
          desse campo são duplicadas. Os nomes do cabeçalho seguem a mesma regra. As linhas são
          separadas por um único line feed.
        </P>
        <Table
          caption="Como os valores JSON aparecem na saída CSV"
          head={["Valor JSON", "Célula CSV"]}
          rows={[
            [<C key="j">1815</C>, <C key="c">1815</C>],
            [<C key="j">&quot;Ada&quot;</C>, <C key="c">Ada</C>],
            [<C key="j">null</C>, "Célula vazia"],
            ["Chave ausente no objeto", "Célula vazia"],
            [<C key="j">{`"say \\"hi\\""`}</C>, <C key="c">{`"say ""hi"""`}</C>],
            [<C key="j">{`"line1\\nline2"`}</C>, <span key="c">Entre aspas, com a quebra de linha mantida dentro das aspas</span>],
            [<C key="j">{`["a","b"]`}</C>, <C key="c">{`"[""a"",""b""]"`}</C>],
            [<C key="j">{`{"x":1}`}</C>, <C key="c">{`"{""x"":1}"`}</C>],
          ]}
        />
        <P>
          Números e booleanos são gravados como texto, então a planilha decide como lê-los quando
          você importa o arquivo. Strings são gravadas sem aspas em volta, a menos que precisem
          delas.
        </P>
      </Section>

      <Section title="Erros e casos especiais">
        <List>
          <Item>
            <strong>Não é um array.</strong> Um único objeto como <C>{`{"name":"Ada"}`}</C>{" "}
            mostra <C>A entrada deve ser um array JSON</C>. Coloque-o entre colchetes para ter uma
            tabela de uma linha.
          </Item>
          <Item>
            <strong>Array vazio.</strong> <C>[]</C> mostra <C>O array está vazio</C>, porque não
            há nenhuma linha a partir da qual montar um cabeçalho.
          </Item>
          <Item>
            <strong>JSON inválido.</strong> A ferramenta mostra a mensagem do próprio parser do
            navegador. Para <C>{`[{"name": "Ada",}]`}</C>, navegadores baseados em Chromium
            informam{" "}
            <C>Expected double-quoted property name in JSON at position 16 (line 1 column 17)</C>.
            Passe a entrada pelo{" "}
            <ToolLink id="json-formatter" locale="pt-BR">
              Formatador de JSON
            </ToolLink>{" "}
            antes se a causa não for óbvia.
          </Item>
          <Item>
            <strong>Objetos e arrays aninhados.</strong> A ferramenta não divide dados aninhados em
            colunas extras. Cada valor aninhado é gravado como texto JSON compacto na sua célula,
            então nada se perde e um programa consegue interpretá-lo de volta. Para ter um campo
            aninhado como coluna própria, extraia-o antes com o{" "}
            <ToolLink id="json-path" locale="pt-BR">
              JSON Path
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Quebras de linha dentro de valores.</strong> Uma string com quebra de linha
            fica entre aspas, então a quebra continua dentro de uma única célula quando uma
            planilha ou um parser de CSV lê o arquivo.
          </Item>
          <Item>
            <strong>Vírgulas nas chaves.</strong> Os nomes do cabeçalho ficam entre aspas como os
            valores, então <C>{`[{"city, country":"London, UK"}]`}</C> gera o cabeçalho{" "}
            <C>&quot;city, country&quot;</C> e a linha <C>&quot;London, UK&quot;</C>.
          </Item>
          <Item>
            <strong>Arrays de valores simples.</strong> Um array como <C>[1,2,3]</C> gera uma
            única coluna <C>value</C>, com uma linha por item. Em um array misto como{" "}
            <C>{`[{"name":"Ada"},"Alan"]`}</C>, os objetos preenchem as próprias colunas e os
            valores simples vão para a coluna <C>value</C>: <C>name,value</C>, depois{" "}
            <C>Ada,</C> e <C>,Alan</C>.
          </Item>
        </List>
        <Pre label="Valores aninhados, aspas e uma quebra de linha">{`[{"id":1,"tags":["a","b"],"meta":{"x":1},"quote":"say \\"hi\\"","note":"line1\\nline2","n":null}]

id,tags,meta,quote,note,n
1,"[""a"",""b""]","{""x"":1}","say ""hi""","line1
line2",`}</Pre>
        <Pre label="Array de valores simples">{`[1,2,3]

value
1
2
3`}</Pre>
      </Section>

      <Section title="Abrindo o CSV em uma planilha">
        <P>
          A saída é sempre separada por vírgulas. O Excel em idiomas que usam a vírgula como
          separador decimal, como boa parte da Europa, espera ponto e vírgula quando você abre
          um arquivo <C>.csv</C> diretamente. Nesse caso, use a caixa de importação (Dados, De
          Texto/CSV) e escolha a vírgula como delimitador, ou converta com o{" "}
          <ToolLink id="csv-json" locale="pt-BR">
            CSV para JSON
          </ToolLink>
          , que consegue gerar saída separada por ponto e vírgula ou por tab a partir do mesmo
          JSON.
        </P>
        <P>
          O Google Sheets e o LibreOffice detectam a vírgula automaticamente quando você cola ou
          importa o texto.
        </P>
      </Section>

      <Section title="Roda no seu navegador">
        <P>
          A interpretação e a conversão acontecem no seu navegador, com o <C>JSON.parse</C>{" "}
          nativo. A ferramenta não faz nenhuma requisição de rede com os seus dados e não os
          armazena, então serve para exportações que contêm registros de clientes ou campos
          internos, em um dispositivo de sua confiança.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            <ToolLink id="csv-json" locale="pt-BR">
              CSV para JSON
            </ToolLink>{" "}
            converte nos dois sentidos e permite escolher vírgula, ponto e vírgula ou tab.
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="pt-BR">
              Formatador de JSON
            </ToolLink>{" "}
            valida e formata a entrada antes de você convertê-la.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="pt-BR">
              JSON para YAML
            </ToolLink>{" "}
            e{" "}
            <ToolLink id="json-toon" locale="pt-BR">
              JSON para TOON
            </ToolLink>{" "}
            convertem os mesmos dados para outros formatos de texto.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como converto JSON em CSV?",
      answer:
        "Cole um array JSON de objetos no campo Array JSON e clique em Converter para CSV. Cada objeto vira uma linha e cada chave encontrada em qualquer objeto vira uma coluna. Copie o resultado de Saída CSV.",
    },
    {
      question: "Por que a ferramenta diz A entrada deve ser um array JSON?",
      answer:
        "A entrada foi interpretada como JSON, mas não é um array; geralmente é um único objeto. Coloque-a entre colchetes, por exemplo [{\"name\":\"Ada\"}], ou extraia antes o array de uma resposta maior.",
    },
    {
      question: "O que acontece com objetos e arrays aninhados?",
      answer:
        "Eles são gravados como texto JSON compacto em uma célula, por exemplo {\"x\":1}, entre aspas e com as aspas internas duplicadas. Nada se perde, mas eles não são divididos em colunas separadas; extraia os campos aninhados antes se precisar deles como colunas próprias.",
    },
    {
      question: "E se os meus objetos tiverem chaves diferentes?",
      answer:
        "O cabeçalho contém todas as chaves que aparecem em qualquer objeto, na ordem da primeira aparição. Linhas que não têm uma chave recebem uma célula vazia nessa coluna, e valores null também são gravados como células vazias.",
    },
  ],
};
