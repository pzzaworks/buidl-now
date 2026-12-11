import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// As saídas abaixo seguem src/tools/__tests__/json-yaml-guide.test.tsx (mensagens do parser
// JSON como o V8 as produz); o prefixo de linha e coluna aparece em pt-BR.

export const guide: ToolGuide = {
  heading: "Conversor de JSON para YAML, e de YAML de volta para JSON",
  features: [
    "Converta JSON em YAML no estilo de bloco enquanto digita",
    "Converta YAML de volta em JSON com indentação de 2 espaços",
    "Edição nos dois sentidos: digite em qualquer um dos campos",
    "Coloca entre aspas strings que seriam lidas como números, booleanos, null ou datas",
    "Leitura completa de YAML 1.2: listas de mapeamentos, estilo flow, comentários, strings em bloco, âncoras e merge keys",
    "Mensagens de erro com linha e coluna",
    "Botão de troca para inverter o sentido e converter",
  ],
  body: (
    <>
      <Section title="Converta entre JSON e YAML">
        <P>
          A página tem dois campos, <strong>JSON</strong> em cima e <strong>YAML</strong> embaixo.
          Digite ou cole em qualquer um deles e o outro é atualizado enquanto você digita. O JSON
          vira YAML com 2 espaços de indentação por nível; o YAML vira JSON formatado com 2
          espaços.
        </P>
        <Pre label="JSON">{`{"name":"Ada","born":1815,"active":false,"languages":["English","French"],"address":{"city":"London","zip":null}}`}</Pre>
        <Pre label="YAML">{`name: Ada
born: 1815
active: false
languages:
  - English
  - French
address:
  city: London
  zip: null`}</Pre>
        <P>
          Objetos viram blocos <C>key: value</C> indentados e arrays viram listas com itens{" "}
          <C>- </C>. Um objeto dentro de um array começa na linha do traço:
        </P>
        <Pre label="Array de objetos">{`{"users":[{"name":"Ada","born":1815},{"name":"Alan","born":1912}]}

users:
  - name: Ada
    born: 1815
  - name: Alan
    born: 1912`}</Pre>
        <P>
          O botão redondo entre os campos, <strong>Trocar</strong>, inverte o sentido: o campo
          YAML sobe para o topo, e o JSON abaixo dele é convertido de novo a partir desse YAML.
          Clique de novo para colocar o JSON de volta em cima. Os dois campos continuam editáveis
          nos dois casos.
        </P>
      </Section>

      <Section title="JSON e YAML em resumo">
        <P>
          O <Ext href="https://www.rfc-editor.org/rfc/rfc8259">JSON</Ext> usa chaves, colchetes e
          strings entre aspas. O <Ext href="https://yaml.org/spec/1.2.2/">YAML 1.2</Ext> descreve
          os mesmos dados com indentação e foi projetado como um superconjunto do JSON, então a
          maioria dos parsers de YAML também lê JSON. O YAML no estilo de bloco é o que as pessoas
          costumam escrever à mão em arquivos de configuração. A tabela mostra como as principais
          partes se correspondem:
        </P>
        <Table
          caption="JSON e o YAML que esta ferramenta gera"
          head={["JSON", "YAML gerado pela ferramenta"]}
          rows={[
            [<C key="j">{`{"city":"London"}`}</C>, <C key="y">city: London</C>],
            [<C key="j">true, false, null</C>, <C key="y">true, false, null</C>],
            [<C key="j">1815</C>, <C key="y">1815</C>],
            [<C key="j">{`"1.0"`}</C>, <C key="y">&apos;1.0&apos;</C>],
            [<C key="j">{`[]`}</C>, <C key="y">{`[]`}</C>],
          ]}
        />
      </Section>

      <Section title="Strings mantêm o seu tipo">
        <P>
          Strings simples são gravadas sem aspas. Uma string que um parser de YAML leria como
          outra coisa, ou que contém sintaxe de YAML, é gravada entre aspas simples para continuar
          sendo uma string quando o YAML for lido de volta:
        </P>
        <Pre label="Strings que precisam de aspas">{`{"version":"1.0","note":"a: b","answer":"yes","date":"2024-01-01","empty":"","list":[],"obj":{}}

version: '1.0'
note: 'a: b'
answer: 'yes'
date: '2024-01-01'
empty: ''
list: []
obj: {}`}</Pre>
        <List>
          <Item>
            Sem aspas, <C>&apos;1.0&apos;</C> seria o número 1, e <C>&apos;yes&apos;</C> e{" "}
            <C>&apos;2024-01-01&apos;</C> ficam entre aspas porque os parsers de YAML 1.1, ainda
            usados por muitas ferramentas, os leem como um booleano e uma data.
          </Item>
          <Item>
            <C>&apos;a: b&apos;</C> fica entre aspas porque dois-pontos seguidos de espaço
            iniciariam um novo mapeamento.
          </Item>
          <Item>
            Strings, arrays e objetos vazios são gravados como <C>&apos;&apos;</C>, <C>[]</C> e{" "}
            <C>{`{}`}</C>, para que não virem <C>null</C>.
          </Item>
        </List>
        <P>Uma string com quebras de linha vira um bloco literal:</P>
        <Pre label="String de várias linhas">{`{"script":"echo one\\necho two"}

script: |-
  echo one
  echo two`}</Pre>
        <P>
          Um JSON inválido mostra a mensagem do parser do navegador, por exemplo{" "}
          <C>Expected double-quoted property name in JSON at position 15 (line 1 column 16)</C>{" "}
          para <C>{`{"name": "Ada",}`}</C> em navegadores baseados em Chromium.
        </P>
      </Section>

      <Section title="Lendo YAML">
        <P>
          O sentido de YAML para JSON usa um parser completo de YAML 1.2 (js-yaml com o core
          schema). Listas de mapeamentos, coleções flow e comentários depois de um valor
          funcionam:
        </P>
        <Pre label="YAML">{`users:
  - name: Ada
    born: 1815
tags: [a, b]
port: "8080"
url: https://example.com # home`}</Pre>
        <Pre label="JSON">{`{
  "users": [
    {
      "name": "Ada",
      "born": 1815
    }
  ],
  "tags": [
    "a",
    "b"
  ],
  "port": "8080",
  "url": "https://example.com"
}`}</Pre>
        <SubSection title="Strings em bloco, âncoras e merge keys">
          <P>
            <C>|</C> mantém as quebras de linha e <C>&gt;</C> junta as linhas em uma só, então{" "}
            <C>folded: &gt;</C> sobre as linhas <C>one</C> e <C>two</C> resulta em{" "}
            <C>&quot;one two\n&quot;</C>, enquanto <C>literal: |</C> resulta em{" "}
            <C>&quot;one\ntwo\n&quot;</C>. Âncoras, aliases e merge keys <C>&lt;&lt;</C>, comuns
            em arquivos do Docker Compose e de CI, são resolvidos:
          </P>
          <Pre label="Merge key">{`base: &base
  image: node
  port: 80
web:
  <<: *base
  port: 8080`}</Pre>
          <Pre label="JSON">{`{
  "base": {
    "image": "node",
    "port": 80
  },
  "web": {
    "image": "node",
    "port": 8080
  }
}`}</Pre>
        </SubSection>
        <SubSection title="Como os valores recebem tipo">
          <List>
            <Item>
              As aspas só são removidas quando envolvem o valor inteiro, então{" "}
              <C>title: &quot;It&apos;s fine&quot;</C> resulta em{" "}
              <C>&quot;It&apos;s fine&quot;</C>.
            </Item>
            <Item>
              Números sem aspas são números: <C>version: 1.10</C> resulta em <C>1.1</C>. Coloque
              entre aspas, <C>&quot;1.10&quot;</C>, para manter o texto.
            </Item>
            <Item>
              É usado o core schema do YAML 1.2, então <C>yes</C>, <C>no</C>, <C>on</C> e{" "}
              <C>off</C> continuam strings, e datas como <C>2024-01-01</C> continuam strings em vez
              de serem convertidas em timestamps.
            </Item>
            <Item>
              <C>.inf</C> e <C>.nan</C> não têm equivalente em JSON e viram <C>null</C>.
            </Item>
          </List>
        </SubSection>
        <SubSection title="Erros">
          <P>
            Erros de sintaxe indicam a linha e a coluna, com as linhas problemáticas mostradas
            logo abaixo. Uma chave repetida no mesmo mapeamento é um erro, como exige a
            especificação do YAML: <C>a: 1</C> seguido de <C>a: 2</C> resulta em{" "}
            <C>Linha 2, coluna 1: duplicated mapping key</C>. O campo JSON guarda um único valor,
            então um arquivo com vários documentos separados por <C>---</C> resulta em{" "}
            <C>expected a single document in the stream, but found more</C>; o{" "}
            <ToolLink id="yaml-validator" locale="pt-BR">
              Validador de YAML
            </ToolLink>{" "}
            lê esses arquivos como um array.
          </P>
        </SubSection>
      </Section>

      <Section title="Privado por padrão">
        <P>
          Os dois sentidos rodam no seu navegador. A ferramenta não faz nenhuma requisição de rede
          com a sua entrada e não a armazena, então arquivos de configuração com hostnames ou
          ajustes internos ficam no seu dispositivo. Mesmo assim, tire segredos como chaves de API
          de um arquivo antes de colá-lo em qualquer lugar em um computador compartilhado.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="pt-BR">
              Formatador de JSON
            </ToolLink>{" "}
            valida e formata o lado JSON.
          </Item>
          <Item>
            <ToolLink id="yaml-validator" locale="pt-BR">
              Validador de YAML
            </ToolLink>{" "}
            verifica um arquivo YAML, incluindo arquivos com vários documentos.
          </Item>
          <Item>
            <ToolLink id="toml-json" locale="pt-BR">
              TOML para JSON
            </ToolLink>{" "}
            cobre o outro formato de configuração comum.
          </Item>
          <Item>
            <ToolLink id="xml-json" locale="pt-BR">
              XML para JSON
            </ToolLink>{" "}
            e{" "}
            <ToolLink id="csv-json" locale="pt-BR">
              CSV para JSON
            </ToolLink>{" "}
            convertem dados de outros formatos.
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="pt-BR">
              Comparador de textos
            </ToolLink>{" "}
            mostra o que mudou entre duas versões de uma configuração.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como converto JSON em YAML?",
      answer:
        "Cole o JSON no campo JSON. O campo YAML é preenchido enquanto você digita, com indentação de 2 espaços, objetos como blocos key: value e arrays como listas com traço. Strings que mudariam de tipo, como \"1.0\" ou \"yes\", ficam entre aspas.",
    },
    {
      question: "Posso converter YAML em JSON com esta ferramenta?",
      answer:
        "Sim. Digite ou cole o YAML no campo YAML, ou clique em Trocar para colocá-lo em cima. A ferramenta usa um parser completo de YAML 1.2, então listas de mapeamentos, estilo flow como [a, b], comentários, strings em bloco com | e >, âncoras e merge keys funcionam. Chaves duplicadas e erros de sintaxe são informados com a linha e a coluna.",
    },
    {
      question: "Por que minha string está entre aspas no YAML?",
      answer:
        "Sem aspas, um parser de YAML a leria como outro tipo ou como sintaxe de YAML: \"1.0\" como número, \"yes\" como booleano no YAML 1.1, \"2024-01-01\" como data, \"a: b\" como um mapeamento aninhado. As aspas a mantêm como string quando o YAML é lido de volta.",
    },
    {
      question: "O YAML é um superconjunto do JSON?",
      answer:
        "O YAML 1.2 foi projetado para que um JSON válido também seja um YAML válido, então a maioria dos parsers de YAML consegue ler JSON diretamente. Converter para YAML no estilo de bloco é principalmente uma questão de legibilidade.",
    },
  ],
};
