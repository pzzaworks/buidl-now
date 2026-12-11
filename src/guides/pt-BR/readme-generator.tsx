import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The README output, headings and badge URL below are asserted in
// src/tools/__tests__/readme-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Gerador de README para arquivos README.md",
  features: [
    "Três estilos de template: Mínimo, Padrão e Detalhado",
    "Campos de nome do projeto, autor, descrição e lista de recursos",
    "Comandos de instalação e de uso personalizados",
    "Escolha da licença: MIT, Apache 2.0, GPL 3.0, BSD 3-Clause, ISC ou Unlicense",
    "Sumário e badge de licença no estilo Detalhado",
    "Copie o Markdown com um clique",
  ],
  body: (
    <>
      <Section title="Gere um README.md">
        <P>
          Escolha um <strong>Estilo do template</strong>, preencha os campos e clique em{" "}
          <strong>Gerar README</strong>. O Markdown aparece em <strong>README.md gerado</strong>{" "}
          com um botão de copiar; salve-o como <C>README.md</C> na raiz do seu repositório.{" "}
          <strong>Nome do projeto</strong> é o único campo obrigatório. Se ele estiver vazio,
          clicar em Gerar README limpa a saída em vez de gerar um arquivo.
        </P>
        <P>
          <strong>Comando de instalação</strong> e <strong>Comando de uso</strong> começam como{" "}
          <C>npm install</C> e <C>npm start</C>, e <strong>Licença</strong> começa em MIT.
          Coloque um recurso por linha em <strong>Recursos</strong>: cada linha vira um item de
          lista em Markdown, os espaços nas pontas são removidos e as linhas em branco são
          ignoradas. Este é o estilo Mínimo para um pequeno indexador:
        </P>
        <Pre label="Mínimo">{`
# Transfer Indexer

Indexes ERC-20 Transfer events into Postgres.

## Installation

\`\`\`bash
pnpm install
\`\`\`

## Usage

\`\`\`bash
pnpm dev
\`\`\`

## License

MIT
`}</Pre>
        <P>
          A saída é uma foto do momento. Trocar o estilo ou editar um campo não a altera até você
          clicar em Gerar README de novo. <strong>Redefinir</strong> volta os campos aos valores
          padrão e limpa a saída, mas mantém o estilo selecionado.
        </P>
      </Section>

      <Section title="Mínimo, Padrão ou Detalhado">
        <Table
          caption="Seções em cada estilo de template"
          head={["Estilo", "Seções depois do título e da descrição", "Usa autor e recursos"]}
          rows={[
            ["Mínimo", "Installation, Usage, License", "Não"],
            ["Padrão", "Features, Installation, Usage, Contributing, License, Author", "Sim"],
            [
              "Detalhado",
              "Badge de licença, Table of Contents, Features, Prerequisites, Installation, Usage, Configuration, API Reference, Contributing, Testing, License, Author",
              "Sim",
            ],
          ]}
        />
        <P>
          O Mínimo serve para scripts e pacotes pequenos. O Padrão é uma escolha razoável para a
          maioria dos projetos de código aberto. O Detalhado é um esqueleto completo: ele
          acrescenta os passos de clone e <C>cd</C> montados a partir do nome do projeto (em
          minúsculas, com espaços trocados por hifens, então &quot;Transfer Indexer&quot; vira{" "}
          <C>transfer-indexer</C>), um Table of Contents com links para cada título e um fluxo de
          contribuição numerado.
        </P>
      </Section>

      <Section title="Placeholders para substituir">
        <P>
          Os estilos Padrão e Detalhado preenchem as lacunas com texto de exemplo para que a
          estrutura fique completa. Procure estes trechos na saída antes de publicar:
        </P>
        <List>
          <Item>
            <C>- Feature 1</C>, <C>- Feature 2</C>, <C>- Feature 3</C> quando o campo Recursos
            está vazio, e <C>Your Name</C> quando Autor está vazio.
          </Item>
          <Item>
            No Detalhado: <C>github.com/username/...</C> na URL de clone, os usuários do GitHub e
            do Twitter <C>@username</C>, os pré-requisitos <C>Node.js &gt;= 18.0.0</C> e{" "}
            <C>npm &gt;= 9.0.0</C>, as variáveis de exemplo do <C>.env</C> e o endpoint de exemplo{" "}
            <C>GET /api/example</C>. Apague as seções que não se aplicam; uma biblioteca sem API
            HTTP não precisa de um API Reference.
          </Item>
          <Item>
            A seção Testing sempre diz <C>npm test</C>, sejam quais forem os seus comandos de
            instalação e de uso.
          </Item>
        </List>
        <P>
          Os valores dos campos são inseridos como foram escritos, sem escape, então o Markdown na
          sua descrição (links, <C>**bold**</C>, código inline) é renderizado quando o README é
          exibido. Isso é útil, mas um <C>#</C> ou um <C>*</C> perdido no início de uma linha vai
          virar um título ou um item de lista.
        </P>
      </Section>

      <Section title="O badge de licença no estilo Detalhado">
        <P>
          O Detalhado começa com um{" "}
          <Ext href="https://shields.io/badges/static-badge">badge estático do Shields.io</Ext>{" "}
          montado a partir do nome da licença:
        </P>
        <Pre label="Apache 2.0 selecionada">{`
[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
`}</Pre>
        <P>
          O Shields lê o caminho como <C>label-message-color</C> separados por hifens simples,
          então um hífen dentro do nome da licença precisa ser escrito como <C>--</C> (e um
          sublinhado como <C>__</C>). O gerador faz isso por você: <C>Apache-2.0</C> vira{" "}
          <C>Apache--2.0</C> e <C>BSD-3-Clause</C> vira <C>BSD--3--Clause</C>, e o badge continua
          mostrando &quot;license: Apache-2.0&quot;. MIT, ISC e Unlicense não têm hífen e são
          usados como estão.
        </P>
      </Section>

      <Section title="O que torna um README útil">
        <P>
          O GitHub mostra o README na página do repositório e{" "}
          <Ext href="https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes">
            descreve o que um README deve cobrir
          </Ext>
          : o que o projeto faz, por que ele é útil, como começar, onde conseguir ajuda e quem o
          mantém. As seções geradas correspondem a essa lista. Algumas coisas que os templates não
          têm como saber e que você deve acrescentar: um exemplo de uma linha de saída real, as
          versões ou chains suportadas e o status do projeto.
        </P>
        <P>
          O arquivo é{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext>, que adiciona
          tabelas e blocos de código cercados ao{" "}
          <Ext href="https://spec.commonmark.org/">CommonMark</Ext>. Para ver como ele fica
          renderizado antes de fazer o push, cole-o na{" "}
          <ToolLink id="markdown-preview" locale="pt-BR">
            pré-visualização de Markdown
          </ToolLink>
          , ou transforme-o em HTML com{" "}
          <ToolLink id="markdown-html" locale="pt-BR">
            Markdown para HTML
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Combine com um LICENSE e um .gitignore">
        <P>
          O README só cita o nome da licença. O texto jurídico fica em um arquivo <C>LICENSE</C>{" "}
          separado, para o qual o estilo Detalhado já aponta: crie-o com o{" "}
          <ToolLink id="license-generator" locale="pt-BR">
            gerador de licenças
          </ToolLink>
          . Para um repositório novo, o{" "}
          <ToolLink id="gitignore-generator" locale="pt-BR">
            gerador de .gitignore
          </ToolLink>{" "}
          cuida do terceiro arquivo com que a maioria dos projetos começa.
        </P>
        <P>
          Tudo é gerado por JavaScript no seu navegador. Os detalhes do projeto que você digita não
          são enviados a um servidor nem armazenados, e fechar a aba os descarta.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como criar um arquivo README.md?",
      answer:
        "Escolha um estilo de template, informe pelo menos o nome do projeto, adicione uma descrição, recursos e comandos e clique em Gerar README. Copie o Markdown e salve-o como README.md na raiz do seu repositório.",
    },
    {
      question: "Qual estilo de README devo escolher?",
      answer:
        "O Mínimo traz só instalação, uso e licença. O Padrão acrescenta as seções de recursos, contribuição e autor. O Detalhado acrescenta um badge, sumário, pré-requisitos, configuração, referência da API e testes, com texto de exemplo que você precisa substituir.",
    },
    {
      question: "Por que a URL do badge contém Apache--2.0?",
      answer:
        "O Shields.io separa o rótulo, a mensagem e a cor do badge com hifens simples, então um hífen dentro do nome da licença precisa ser duplicado. O gerador escreve Apache-2.0 como Apache--2.0, GPL-3.0 como GPL--3.0 e BSD-3-Clause como BSD--3--Clause, e o badge mostra o nome com hifens simples.",
    },
    {
      question: "O gerador de README também cria o arquivo LICENSE?",
      answer:
        "Não. Ele só menciona a licença no README. Use o gerador de licenças para criar o próprio arquivo LICENSE.",
    },
  ],
};
