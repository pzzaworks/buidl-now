import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every parsed result and error message below is asserted in
// src/tools/__tests__/yaml-validator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Validador de YAML: verifique YAML e veja o resultado como JSON",
  features: [
    "Verifica YAML 1.2 e mostra o resultado parseado como JSON",
    "Mapeamentos, listas, listas de mapeamentos e coleções flow",
    "Strings em bloco literais e dobradas (| e >)",
    "Âncoras, aliases e chaves de merge <<",
    "Vários documentos separados por --- exibidos como um array JSON",
    "Chaves duplicadas e erros de sintaxe informados com linha e coluna",
    "Copie o JSON com um clique",
  ],
  body: (
    <>
      <Section title="Valide YAML">
        <P>
          Cole o YAML em <strong>Entrada YAML</strong> e clique em <strong>Validar YAML</strong>.
          Um aviso verde de <strong>YAML válido</strong> significa que o texto foi parseado, e o
          resultado aparece abaixo como <strong>Parseado como JSON</strong>, indentado com 2
          espaços e pronto para copiar. Um aviso vermelho de <strong>YAML inválido</strong> vem
          com uma mensagem que indica a linha e a coluna, além das linhas ao redor do problema.{" "}
          <strong>Redefinir</strong> limpa tudo.
        </P>
        <Pre label="Entrada YAML">{`
server:
  host: localhost
  port: 8080
  debug: true
db: ~
`}</Pre>
        <Pre label="Parseado como JSON">{`
{
  "server": {
    "host": "localhost",
    "port": 8080,
    "debug": true
  },
  "db": null
}
`}</Pre>
        <P>
          Ver o JSON é o jeito mais rápido de confirmar que o YAML significa o que você pensa:
          aqui <C>8080</C> virou um número, <C>true</C> um booleano e <C>~</C> um null, e a
          indentação transformou <C>host</C>, <C>port</C> e <C>debug</C> em filhos de{" "}
          <C>server</C>.
        </P>
      </Section>

      <Section title="O que o validador entende">
        <P>
          A ferramenta faz o parse com o js-yaml, uma implementação completa da{" "}
          <Ext href="https://yaml.org/spec/1.2.2/">especificação YAML 1.2</Ext>, usando o schema
          core mais as chaves de merge <C>&lt;&lt;</C>. Isso cobre o que manifestos do
          Kubernetes, workflows do GitHub Actions e arquivos do Docker Compose usam:
        </P>
        <List>
          <Item>
            <strong>Listas</strong>: <C>hobbies:</C> seguido de <C>{"  - reading"}</C> e{" "}
            <C>{"  - coding"}</C> gera <C>{`"hobbies": ["reading", "coding"]`}</C>. Listas de
            mapeamentos, listas no nível superior e listas escritas na mesma indentação da sua
            chave também funcionam.
          </Item>
          <Item>
            <strong>Coleções flow</strong>: <C>tags: [a, b]</C> gera um array e{" "}
            <C>{"limits: {cpu: 1, memory: 512Mi}"}</C> gera um objeto.
          </Item>
          <Item>
            <strong>Comentários</strong>: tudo a partir de um <C>#</C> depois de um espaço até o
            fim da linha é ignorado, então <C>port: 8080 # comment</C> gera o número{" "}
            <C>8080</C>.
          </Item>
          <Item>
            <strong>Strings em bloco</strong>: <C>|</C> mantém as quebras de linha e <C>&gt;</C>{" "}
            junta as linhas em uma só, então <C>&gt;</C> sobre as linhas <C>line one</C> e{" "}
            <C>line two</C> gera <C>&quot;line one line two\n&quot;</C>.
          </Item>
          <Item>
            <strong>Âncoras e chaves de merge</strong>: <C>&lt;&lt;: *base</C> copia as chaves do
            mapeamento ancorado com <C>&amp;base</C>, e as chaves escritas ao lado dele têm
            prioridade.
          </Item>
          <Item>
            <strong>Vários documentos</strong>: uma linha <C>---</C> inicia um novo documento. Um
            documento único é exibido como o seu valor JSON; <C>a: 1</C>, <C>---</C>, <C>b: 2</C>{" "}
            é exibido como <C>{`[{"a": 1}, {"b": 2}]`}</C> com a nota{" "}
            <C>2 documentos, exibidos como um array JSON</C>.
          </Item>
        </List>
        <P>
          Qualquer valor YAML é um documento válido, então uma frase simples como{" "}
          <C>just text</C> é válida e é parseada como a string <C>&quot;just text&quot;</C>.
        </P>
      </Section>

      <Section title="Mensagens de erro">
        <P>
          Os erros vêm do parser e são exibidos com linha e coluna contadas a partir de 1,
          seguidos das linhas ao redor do problema com um circunflexo sob o ponto exato. Para{" "}
          <C>a: 1</C> seguido de <C>a: 2</C>:
        </P>
        <Pre label="YAML inválido">{`Linha 2, coluna 1: duplicated mapping key

 1 | a: 1
 2 | a: 2
-----^`}</Pre>
        <Table
          caption="Mensagens de erro comuns e a sua causa"
          head={["Entrada", "Mensagem"]}
          rows={[
            [
              <>
                <C>a: 1</C> e depois <C>a: 2</C>
              </>,
              <C key="m">Linha 2, coluna 1: duplicated mapping key</C>,
            ],
            [<C key="y">a: b: c</C>, <C key="m">Linha 1, coluna 5: bad indentation of a mapping entry</C>],
            [
              <>
                <C>a:</C>, <C>{"  b: 1"}</C> e depois <C>{" c: 2"}</C>
              </>,
              <C key="m">Linha 3, coluna 2: bad indentation of a mapping entry</C>,
            ],
            [
              <C key="y">key: [1, 2</C>,
              <C key="m">Linha 2, coluna 1: unexpected end of the stream within a flow collection</C>,
            ],
            [
              <C key="y">name: &quot;unterminated</C>,
              <C key="m">
                Linha 2, coluna 1: unexpected end of the stream within a double quoted scalar
              </C>,
            ],
            [<C key="y">a: *missing</C>, <C key="m">Linha 1, coluna 12: unidentified alias &quot;missing&quot;</C>],
          ]}
        />
        <P>
          Chaves duplicadas são rejeitadas porque a especificação YAML as proíbe; muitos parsers
          mantêm o último valor em silêncio, o que esconde erros em arquivos de configuração
          longos. Uma mensagem que aponta para depois do fim da entrada, como a linha 2 de um
          arquivo de uma linha só, significa que o parser chegou ao fim enquanto algo ainda estava
          aberto, normalmente um colchete ou uma aspa.
        </P>
      </Section>

      <Section title="Surpresas de tipo para ficar de olho">
        <P>
          O YAML adivinha os tipos pela aparência do valor, e a saída em JSON deixa esses palpites
          visíveis. Valores sem aspas que parecem números viram números, o que pega muita gente
          desprevenida com valores que na verdade são texto:
        </P>
        <Table
          caption="Valores que mudam de tipo"
          head={["YAML", "Interpretado como", "Correção"]}
          rows={[
            [<C key="y">version: 1.10</C>, <C key="p">1.1</C>, <C key="f">{`version: "1.10"`}</C>],
            [<C key="y">zip: 01234</C>, <C key="p">1234</C>, <C key="f">{`zip: "01234"`}</C>],
            [<C key="y">hex: 0x1F</C>, <C key="p">31</C>, <C key="f">{`hex: "0x1F"`}</C>],
          ]}
        />
        <P>
          Palavras como <C>yes</C>, <C>no</C>, <C>on</C> e <C>off</C> continuam strings aqui, como
          no YAML 1.2, e datas como <C>2024-01-01</C> também continuam strings. Parsers mais
          antigos de YAML 1.1, ainda comuns em algumas ferramentas, as leem como booleanos e
          datas, então coloque-as entre aspas se um arquivo for compartilhado entre ferramentas.
          As aspas só são removidas em volta de um valor inteiro:{" "}
          <C>title: &quot;It&apos;s fine&quot;</C> gera <C>&quot;It&apos;s fine&quot;</C>.
        </P>
      </Section>

      <Section title="Privado por padrão">
        <P>
          O parse roda no seu navegador. O YAML não é enviado nem armazenado, então
          configurações com hostnames, portas ou credenciais ficam na sua máquina. Mesmo assim,
          remova segredos reais antes de colar uma configuração em qualquer lugar.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            <ToolLink id="json-yaml" locale="pt-BR">
              Conversor de JSON para YAML
            </ToolLink>{" "}
            para converter nas duas direções enquanto você digita.
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="pt-BR">
              Formatador de JSON
            </ToolLink>{" "}
            para validar e formatar a saída JSON.
          </Item>
          <Item>
            <ToolLink id="toml-json" locale="pt-BR">
              Conversor de TOML para JSON
            </ToolLink>{" "}
            para arquivos de configuração TOML.
          </Item>
          <Item>
            <ToolLink id="xml-formatter" locale="pt-BR">
              Formatador de XML
            </ToolLink>{" "}
            para configurações em XML.
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="pt-BR">
              Comparador de textos
            </ToolLink>{" "}
            para comparar duas versões de uma configuração.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como valido YAML online?",
      answer:
        "Cole o YAML e clique em Validar YAML. Se o parse funcionar, a ferramenta mostra YAML válido e o resultado como JSON; caso contrário, mostra YAML inválido com a linha e a coluna do problema e as linhas ao redor.",
    },
    {
      question: "O validador suporta listas YAML?",
      answer:
        "Sim. Listas em bloco com hífens, listas de mapeamentos, listas no nível superior e listas flow como [a, b] são todas parseadas e exibidas como arrays JSON.",
    },
    {
      question: "Ele detecta chaves duplicadas?",
      answer:
        "Sim. Uma chave repetida no mesmo mapeamento é informada como duplicated mapping key com a sua linha e coluna, porque a especificação YAML não permite isso.",
    },
    {
      question: "Por que o meu número de versão mudou de 1.10 para 1.1?",
      answer:
        "Um 1.10 sem aspas parece um número, então é parseado como o número 1.1. Coloque entre aspas os valores que na verdade são texto, como versões, códigos postais (ZIP) e strings hex.",
    },
    {
      question: "Posso validar um arquivo com vários documentos YAML?",
      answer:
        "Sim. Todos os documentos separados por --- são parseados, e o resultado é exibido como um array JSON com uma entrada por documento.",
    },
  ],
};
