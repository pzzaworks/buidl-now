import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion and error message below is asserted in
// src/tools/__tests__/toml-json-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Conversor de TOML para JSON, e de JSON de volta para TOML",
  features: [
    "TOML para JSON enquanto você digita, indentado com 2 espaços",
    "JSON para TOML enquanto você digita, com tabelas e arrays de tabelas",
    "Parsing de TOML 1.0, incluindo arrays de tipos mistos, horários locais e inteiros de 64 bits",
    "Erros do parser que citam a linha problemática com um circunflexo sob o problema",
    "Botão para trocar o conteúdo dos dois campos",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Converta TOML e JSON nos dois sentidos">
        <P>
          Cole o TOML no campo <strong>TOML</strong> e o campo <strong>JSON</strong> abaixo é
          preenchido enquanto você digita, indentado com 2 espaços. Também funciona no sentido
          inverso: edite o JSON e o TOML é reescrito. O botão redondo <strong>Inverter</strong>{" "}
          troca os dois textos de lugar sem convertê-los. Quando o texto que você está digitando
          não pode ser interpretado, o erro aparece entre os campos e o outro lado mantém o
          último resultado válido.
        </P>
        <Pre label="TOML (Cargo.toml)">{`
[package]
name = "my-app"
version = "0.1.0"
edition = "2021"

[dependencies]
serde = { version = "1.0", features = ["derive"] }
`}</Pre>
        <Pre label="JSON">{`
{
  "package": {
    "name": "my-app",
    "version": "0.1.0",
    "edition": "2021"
  },
  "dependencies": {
    "serde": {
      "version": "1.0",
      "features": [
        "derive"
      ]
    }
  }
}
`}</Pre>
        <P>
          Cada cabeçalho <C>[table]</C> vira um objeto JSON aninhado, e tabelas inline como{" "}
          <C>{"{ version = \"1.0\" }"}</C> também viram objetos. Um array de tabelas, escrito
          com cabeçalhos <C>[[servers]]</C> repetidos, vira um array JSON de objetos.
        </P>
      </Section>

      <Section title="JSON para TOML">
        <P>
          Os valores simples vêm primeiro, depois uma <C>[section]</C> para cada objeto aninhado,
          e arrays de objetos viram blocos <C>[[array]]</C>:
        </P>
        <Pre label="JSON">{`
{"name":"app","port":8080,"debug":false,"tags":["web","api"],"database":{"host":"localhost","pool":5}}
`}</Pre>
        <Pre label="TOML">{`
name = "app"
port = 8080
debug = false
tags = [ "web", "api" ]

[database]
host = "localhost"
pool = 5
`}</Pre>
        <P>
          Os números são escritos como dígitos simples, então <C>8080</C> continua <C>8080</C>. O
          TOML não tem null, então um <C>null</C> em qualquer lugar do JSON interrompe a conversão
          com uma mensagem que o identifica, por exemplo{" "}
          <C>TOML não tem valor nulo. Remova servers[0].ip ou atribua um valor a ele.</C> Remova
          a chave ou dê um valor a ela, como uma string vazia.
        </P>
      </Section>

      <Section title="Como os tipos do TOML viram JSON">
        <P>
          O TOML tem mais tipos que o JSON, então alguns valores mudam de forma na saída. O parser
          é o <Ext href="https://github.com/squirrelchat/smol-toml">smol-toml</Ext>, que
          implementa o <Ext href="https://toml.io/en/v1.0.0">TOML 1.0</Ext>, incluindo arrays que
          misturam tipos, como <C>{`a = [1, "x"]`}</C>.
        </P>
        <Table
          caption="Valores TOML e o JSON que esta ferramenta produz"
          head={["TOML", "JSON"]}
          rows={[
            [<C key="t">released = 1979-05-27T07:32:00Z</C>, <C key="j">{`"released": "1979-05-27T07:32:00.000Z"`}</C>],
            [<C key="t">off = 1979-05-27T00:32:00-07:00</C>, <C key="j">{`"off": "1979-05-27T00:32:00.000-07:00"`}</C>],
            [<C key="t">local = 1979-05-27T07:32:00</C>, <C key="j">{`"local": "1979-05-27T07:32:00.000"`}</C>],
            [<C key="t">day = 1979-05-27</C>, <C key="j">{`"day": "1979-05-27"`}</C>],
            [<C key="t">start = 07:32:00</C>, <C key="j">{`"start": "07:32:00.000"`}</C>],
            [<C key="t">hex = 0xff</C>, <C key="j">{`"hex": 255`}</C>],
            [<C key="t">under = 1_000_000</C>, <C key="j">{`"under": 1000000`}</C>],
            [<C key="t">big = 9007199254740993</C>, <C key="j">{`"big": 9007199254740993`}</C>],
            [<C key="t">inf = inf</C>, <C key="j">{`"inf": null`}</C>],
          ]}
        />
        <P>
          Datas e horários viram strings que mantêm a forma original: um date-time com offset
          mantém o offset, e date-times locais, datas e horários continuam locais, com
          milissegundos acrescentados. <C>inf</C> e <C>nan</C> não têm forma em JSON e saem como{" "}
          <C>null</C>.
        </P>
        <P>
          Os inteiros do TOML têm 64 bits, então valores como <C>-9223372036854775808</C> são
          escritos no JSON com todos os dígitos. Muitos leitores de JSON, incluindo o{" "}
          <C>JSON.parse</C> do JavaScript, arredondam inteiros acima de 2^53, então leia esses
          valores com um parser que preserve inteiros grandes ou trate-os como texto.
        </P>
      </Section>

      <Section title="Erros e casos especiais">
        <P>
          Os erros de TOML trazem primeiro o problema e depois citam as linhas em volta, com os
          números das linhas e um circunflexo sob a coluna:
        </P>
        <Pre label="Erro de TOML">{`Invalid TOML document: unfinished string

1:  name = "unterminated
           ^`}</Pre>
        <P>
          Definir a mesma chave duas vezes, como em <C>a = 1</C> seguido de <C>a = 2</C>, gera{" "}
          <C>Invalid TOML document: trying to redefine an already defined table or value</C>.
        </P>
        <List>
          <Item>
            <strong>Nível superior.</strong> Um documento TOML é sempre uma tabela, então o JSON
            precisa ser um objeto. <C>[1,2]</C> gera{" "}
            <C>Um documento TOML é uma tabela, então o JSON precisa ser um objeto.</C>
          </Item>
          <Item>
            <strong>Floats que parecem inteiros.</strong> <C>{`{"n":1.0}`}</C> vira <C>n = 1</C>,
            um inteiro, porque o JSON não preserva a diferença entre 1.0 e 1.
          </Item>
          <Item>
            <strong>Chaves com ponto.</strong> <C>a.b.c = 1</C> se expande em objetos aninhados:{" "}
            <C>{`{"a": {"b": {"c": 1}}}`}</C>.
          </Item>
        </List>
        <P>
          Um JSON inválido mostra a mensagem do próprio parser do navegador, por exemplo{" "}
          <C>{`Unexpected token '}', "{"bad":}" is not valid JSON`}</C>. O{" "}
          <ToolLink id="json-formatter" locale="pt-BR">formatador de JSON</ToolLink> ajuda a
          encontrar o ponto exato.
        </P>
      </Section>

      <Section title="Onde o TOML aparece">
        <P>
          O <C>Cargo.toml</C> do Rust, o <C>pyproject.toml</C> do Python, o{" "}
          <C>foundry.toml</C> do Foundry e as configurações do Hugo e da Netlify são todos TOML.
          Converter um deles para JSON é um jeito rápido de ver a estrutura real, conferir em que
          uma chave com ponto como <C>a.b.c = 1</C> se expande, ou passar os valores para um
          script que só lê JSON. Para configurações em YAML, use{" "}
          <ToolLink id="json-yaml" locale="pt-BR">JSON para YAML</ToolLink> ou verifique a sintaxe
          com o <ToolLink id="yaml-validator" locale="pt-BR">validador de YAML</ToolLink>.
        </P>
      </Section>

      <Section title="Privacidade">
        <P>
          O parsing e a conversão rodam no seu navegador. A ferramenta não envia nada pela rede e
          não guarda nada, então arquivos de configuração com hostnames ou chaves ficam no seu
          dispositivo. Remova segredos reais de uma configuração antes de colá-la em qualquer
          lugar que você não controla.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como converto TOML em JSON?",
      answer:
        "Cole o TOML no campo TOML. O JSON aparece abaixo enquanto você digita, com as tabelas como objetos aninhados e os arrays de tabelas como arrays de objetos.",
    },
    {
      question: "Qual versão do TOML o conversor suporta?",
      answer:
        "TOML 1.0. Arrays que misturam tipos, como [1, \"x\"], horários locais como 07:32:00 e inteiros de 64 bits são todos lidos, e inteiros acima de 2^53 mantêm todos os dígitos no JSON.",
    },
    {
      question: "O que acontece com valores null ao converter JSON em TOML?",
      answer:
        "O TOML não tem null, então a conversão para com uma mensagem que identifica o primeiro null, como servers[0].ip. Remova essa chave ou dê um valor a ela, e o TOML aparece.",
    },
    {
      question: "Como as datas do TOML são convertidas para JSON?",
      answer:
        "Elas viram strings que mantêm a forma original. Um date-time com offset como 1979-05-27T00:32:00-07:00 gera 1979-05-27T00:32:00.000-07:00, e uma data simples continua como 1979-05-27.",
    },
    {
      question: "O meu arquivo de configuração é enviado para um servidor?",
      answer:
        "Não. A conversão roda no seu navegador, e a ferramenta não envia nem armazena o que você digita.",
    },
  ],
};
