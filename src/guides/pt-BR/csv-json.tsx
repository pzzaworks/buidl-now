import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every output and error message below is asserted in
// src/tools/__tests__/csv-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Conversor de CSV para JSON, e de JSON de volta para CSV",
  features: [
    "Converta CSV em um array JSON de objetos enquanto digita",
    "Converta um array JSON de objetos de volta para CSV",
    "Delimitador vírgula, ponto e vírgula ou tab",
    "Primeira linha como cabeçalhos, ou nomes gerados column1, column2",
    "Campos entre aspas com delimitadores, aspas duplicadas e quebras de linha",
    "Botão de troca para inverter a direção",
  ],
  body: (
    <>
      <Section title="Converta CSV em JSON">
        <P>
          Cole o CSV no campo <strong>CSV</strong> e um array JSON aparece no campo{" "}
          <strong>JSON</strong> enquanto você digita, um objeto por linha, formatado com 2
          espaços. Editar o campo JSON faz a conversão no sentido inverso. Dois grupos de opções
          ficam acima dos campos:
        </P>
        <List>
          <Item>
            <strong>Delimitador</strong>: <strong>Vírgula (,)</strong>,{" "}
            <strong>Ponto e vírgula (;)</strong> ou <strong>Tabulação</strong>. Vale para as duas
            direções.
          </Item>
          <Item>
            <strong>Primeira linha</strong>: <strong>Contém cabeçalhos</strong> usa a primeira
            linha como nomes de propriedades; <strong>Sem cabeçalhos</strong> a trata como dados e
            nomeia as colunas <C>column1</C>, <C>column2</C> e assim por diante.
          </Item>
        </List>
        <P>
          Mudar uma opção refaz a conversão a partir do campo que você editou por último. O botão
          redondo <strong>Trocar</strong> inverte a direção: o campo que estava embaixo sobe e
          vira a origem, e é convertido de novo, então o campo de baixo sempre corresponde ao de
          cima. Trocar <C>{`name,note`}</C> e <C>{`Ada," hi, there "`}</C> coloca o array JSON em
          cima e escreve as mesmas duas linhas de CSV de volta embaixo dele.
        </P>
        <Pre label="CSV">{`name,city,note
Ada,London,"says ""hi"""
"Turing, Alan",Wilmslow,`}</Pre>
        <Pre label="JSON">{`[
  {
    "name": "Ada",
    "city": "London",
    "note": "says \\"hi\\""
  },
  {
    "name": "Turing, Alan",
    "city": "Wilmslow",
    "note": ""
  }
]`}</Pre>
      </Section>

      <Section title="Regras de aspas no CSV">
        <P>
          O CSV não tem um padrão rígido, mas a maioria das ferramentas segue a{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4180">RFC 4180</Ext>: um campo que contém
          o delimitador ou aspas duplas fica entre aspas duplas, e uma aspa dentro dele é escrita
          duas vezes. O conversor lê e escreve os campos desse jeito, como mostra o exemplo
          acima: <C>&quot;Turing, Alan&quot;</C> continua sendo um único valor e{" "}
          <C>&quot;says &quot;&quot;hi&quot;&quot;&quot;</C> vira <C>says &quot;hi&quot;</C>.
        </P>
        <P>
          A opção de ponto e vírgula serve para arquivos de planilhas em idiomas que usam a
          vírgula como separador decimal. Com <strong>Ponto e vírgula (;)</strong> selecionado,
          as vírgulas decimais ficam dentro dos seus valores:
        </P>
        <Pre label="Ponto e vírgula (;)">{`name;price
Tea;1,50
Cake;3,20

[
  {
    "name": "Tea",
    "price": "1,50"
  },
  {
    "name": "Cake",
    "price": "3,20"
  }
]`}</Pre>
      </Section>

      <Section title="Casos especiais">
        <Table
          caption="Como o conversor lida com CSV incomum"
          head={["Entrada", "Resultado"]}
          rows={[
            ["Todos os valores", <span key="s">Uma string, inclusive números: <C>&quot;1815&quot;</C></span>],
            ["Espaços em volta de um valor sem aspas", "Removidos"],
            ["Espaços dentro de um valor entre aspas", <span key="q">Mantidos: <C>&quot; Ada &quot;</C> continua <C>&quot; Ada &quot;</C></span>],
            ["Linha com menos células que o cabeçalho", <span key="f">As células que faltam viram <C>&quot;&quot;</C></span>],
            ["Linha com mais células que o cabeçalho", <span key="m">Mantidas em <C>column3</C>, <C>column4</C> e assim por diante, conforme a posição</span>],
            ["Quebra de linha dentro de um campo entre aspas", "Mantida dentro do valor"],
            ["Linhas em branco e finais de linha do Windows (CRLF)", "Linhas em branco são ignoradas, CRLF funciona como LF"],
            ["Uma aspa que nunca é fechada", <C key="u">Aspas não fechadas: o campo entre aspas que começa na linha 2 nunca termina</C>],
            ["Entrada vazia ou só com espaços", <C key="e">A entrada CSV está vazia</C>],
          ]}
        />
        <P>
          As quebras de linha importam em exportações com colunas de texto livre, como
          comentários ou endereços. Um campo entre aspas pode ocupar várias linhas e ainda assim
          gera um único valor:
        </P>
        <Pre label="Quebra de linha entre aspas">{`name,bio
Ada,"line one
line two"
Alan,computing

[
  {
    "name": "Ada",
    "bio": "line one\\nline two"
  },
  {
    "name": "Alan",
    "bio": "computing"
  }
]`}</Pre>
        <P>
          As células além do cabeçalho não são descartadas. A linha <C>1,2,3</C> sob o cabeçalho{" "}
          <C>a,b</C> gera <C>{`{"a": "1", "b": "2", "column3": "3"}`}</C>, então uma linha com
          um delimitador fora de aspas chama a atenção em vez de perder dados silenciosamente. Se
          uma aspa abre um campo e nunca fecha, o conversor para e indica a linha em que a aspa
          começou, em vez de ler o resto do arquivo como um único valor.
        </P>
      </Section>

      <Section title="Converta JSON em CSV">
        <P>
          Cole um array JSON de objetos no campo JSON. A linha de cabeçalho lista todas as chaves
          encontradas em qualquer objeto, na ordem em que aparecem pela primeira vez, e os
          objetos sem uma chave recebem uma célula vazia. Valores que contêm o delimitador, aspas
          duplas, uma quebra de linha ou espaços em qualquer ponta ficam entre aspas, então ler o
          CSV de volta gera as mesmas strings.
        </P>
        <Pre label="JSON para CSV">{`[{"name":"Ada","born":1815,"tags":["math","poetry"]},{"name":"Alan","field":"computing","meta":{"x":1}}]

name,born,tags,field,meta
Ada,1815,"[""math"",""poetry""]",,
Alan,,,computing,"{""x"":1}"`}</Pre>
        <P>
          Arrays e objetos aninhados são escritos como texto JSON compacto em uma célula, então
          nenhum dado se perde; ler esse CSV de volta devolve o texto JSON como string. Itens de
          array que não são objetos, como <C>[1,&quot;two&quot;,null]</C>, vão para uma coluna{" "}
          <C>value</C>, um por linha, e um valor vazio em um arquivo de coluna única é escrito
          como <C>&quot;&quot;</C> para que a linha não seja confundida com uma linha em branco.
          Com <strong>Tabulação</strong> selecionado, <C>{`[{"name":"Ada","born":1815}]`}</C> gera um
          cabeçalho separado por tab <C>name</C>, <C>born</C> e a linha <C>Ada</C>,{" "}
          <C>1815</C>, que pode ser colada direto nas células de uma planilha.
        </P>
        <P>
          Um valor JSON que não é um array mostra <C>O JSON deve ser um array de objetos</C>, um
          array vazio mostra <C>O array JSON está vazio</C>, e um JSON inválido mostra a
          mensagem do parser do navegador.
        </P>
      </Section>

      <Section title="Privado por padrão">
        <P>
          A leitura e a conversão rodam no seu navegador. A ferramenta não envia nem armazena os
          dados, então serve para exportações com registros de clientes ou números internos, em
          um dispositivo em que você confia.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            <ToolLink id="json-to-table" locale="pt-BR">JSON para Tabela/CSV</ToolLink> é um
            conversor de mão única, com um botão de converter e saída separada por vírgula.
          </Item>
          <Item>
            O <ToolLink id="json-formatter" locale="pt-BR">formatador de JSON</ToolLink> valida o
            JSON antes da conversão, e o{" "}
            <ToolLink id="json-path" locale="pt-BR">localizador de JSON Path</ToolLink> extrai o
            array de uma resposta maior.
          </Item>
          <Item>
            <ToolLink id="json-yaml" locale="pt-BR">JSON para YAML</ToolLink> e{" "}
            <ToolLink id="json-toon" locale="pt-BR">JSON para TOON</ToolLink> escrevem os mesmos
            registros em outros formatos.
          </Item>
          <Item>
            <ToolLink id="remove-duplicates" locale="pt-BR">Remover duplicatas</ToolLink> e o{" "}
            <ToolLink id="line-sorter" locale="pt-BR">ordenador de linhas</ToolLink> limpam uma
            coluna de valores.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como converto CSV em JSON?",
      answer:
        "Cole o CSV no campo CSV. Com Contém cabeçalhos selecionado, a primeira linha dá os nomes das propriedades e cada linha seguinte vira um objeto em um array JSON. Escolha Ponto e vírgula (;) ou Tab se o seu arquivo usa outro delimitador.",
    },
    {
      question: "Por que os números aparecem como strings na saída JSON?",
      answer:
        "O CSV não tem tipos de dados, então o conversor mantém todos os valores como string, por exemplo \"1815\". Converta para número os campos de que precisar no seu próprio código.",
    },
    {
      question: "E se o meu CSV não tiver linha de cabeçalho?",
      answer:
        "Selecione Sem cabeçalhos. A primeira linha passa a ser tratada como dados e as propriedades recebem os nomes column1, column2 e assim por diante, até a linha mais larga.",
    },
    {
      question: "O conversor lida com vírgulas e aspas dentro dos valores?",
      answer:
        "Sim. Um valor entre aspas duplas pode conter o delimitador, e duas aspas duplas dentro dele representam uma. Um valor entre aspas também pode ocupar várias linhas e continua sendo um único valor.",
    },
    {
      question: "Também posso converter JSON em CSV aqui?",
      answer:
        "Sim. Cole um array JSON de objetos no campo JSON. O cabeçalho lista todas as chaves de qualquer objeto, valores ausentes ficam vazios, arrays e objetos aninhados são escritos como texto JSON, e o delimitador selecionado é usado. Trocar coloca o campo JSON em cima.",
    },
  ],
};
