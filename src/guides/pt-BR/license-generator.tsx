import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The output lines, summaries and fallbacks below are asserted in
// src/tools/__tests__/license-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Gerador de licenças open source",
  features: [
    "Oito licenças: MIT, Apache 2.0, GPL 3.0, BSD 3-Clause, BSD 2-Clause, ISC, Unlicense e MPL 2.0",
    "Resumo de permissões, condições e limitações de cada licença",
    "Textos de licença completos e literais de gnu.org, mozilla.org, apache.org e dos templates do GitHub",
    "Ano e detentor dos direitos autorais preenchidos onde cada licença os espera",
    "Aviso por arquivo para Apache 2.0, GPL 3.0 e MPL 2.0",
    "Copie o texto da LICENSE com um clique",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Gere um arquivo LICENSE">
        <P>
          Escolha uma licença em <strong>Selecionar licença</strong>, confira o{" "}
          <strong>Ano</strong> (ele começa no ano atual) e preencha{" "}
          <strong>Autor / Detentor dos direitos autorais</strong>, depois clique em{" "}
          <strong>Gerar licença</strong>. O texto aparece em <strong>LICENSE gerada</strong>, com
          um botão de copiar. Salve-o como <C>LICENSE</C> (ou <C>LICENSE.md</C>,{" "}
          <C>LICENSE.txt</C>) na raiz do seu repositório, onde o GitHub e os registros de pacotes
          o procuram.
        </P>
        <Pre label="Licença MIT, primeiras linhas">{`
MIT License

Copyright (c) 2024 Example Labs
`}</Pre>
        <P>
          Cada licença é o texto completo, exatamente como o seu editor o distribui, terminando
          com uma quebra de linha, para que o GitHub e os scanners de licença a reconheçam. Os
          dois campos são inseridos exatamente como foram digitados, então um intervalo como{" "}
          <C>2019-2024</C> gera <C>Copyright (c) 2019-2024 Example Labs</C>. Se você deixar o
          autor vazio, o texto diz <C>[Author Name]</C>, e um ano vazio volta para o ano atual.
          Mudar a licença ou os campos não atualiza um texto já gerado; clique em Gerar licença de
          novo. <strong>Redefinir</strong> volta para MIT, o ano atual e um autor vazio.
        </P>
      </Section>

      <Section title="Compare as licenças">
        <P>
          Acima dos campos, a ferramenta resume a licença selecionada em três listas:{" "}
          <strong>Permissões</strong>, <strong>Condições</strong> e{" "}
          <strong>Limitações</strong>. Os mesmos dados lado a lado:
        </P>
        <Table
          caption="Licenças oferecidas e os seus principais termos"
          head={["Licença", "ID SPDX", "Tipo", "Condições", "Concessão de patentes"]}
          rows={[
            ["MIT License", <C key="s">MIT</C>, "Permissiva", "Manter o aviso de licença e de direitos autorais", "Não"],
            ["ISC License", <C key="s">ISC</C>, "Permissiva", "Manter o aviso de licença e de direitos autorais", "Não"],
            ["BSD 2-Clause", <C key="s">BSD-2-Clause</C>, "Permissiva", "Manter o aviso de licença e de direitos autorais", "Não"],
            ["BSD 3-Clause", <C key="s">BSD-3-Clause</C>, "Permissiva", "Como a 2-Clause, mais a proibição de usar o seu nome para endossar", "Não"],
            ["Apache License 2.0", <C key="s">Apache-2.0</C>, "Permissiva", "Manter os avisos, declarar alterações", "Sim"],
            ["Mozilla Public License 2.0", <C key="s">MPL-2.0</C>, "Copyleft fraco (por arquivo)", "Compartilhar os arquivos alterados sob a MPL", "Sim"],
            ["GNU GPL v3.0", <C key="s">GPL-3.0</C>, "Copyleft forte", "Compartilhar o código-fonte completo sob a GPL, declarar alterações", "Sim"],
            ["The Unlicense", <C key="s">Unlicense</C>, "Dedicação ao domínio público", "Nenhuma", "Não"],
          ]}
        />
        <P>
          Todas as licenças da lista se isentam de garantia e de responsabilidade. A Apache 2.0 e
          a MPL 2.0 também listam o uso de marca registrada como limitação: a licença cobre o
          código, não o nome nem o logo do seu projeto. Para os termos exatos, leia os textos
          completos na <Ext href="https://spdx.org/licenses/">SPDX License List</Ext> ou na{" "}
          <Ext href="https://opensource.org/licenses">Open Source Initiative</Ext>, e o{" "}
          <Ext href="https://choosealicense.com/">choosealicense.com</Ext> explica as vantagens e
          desvantagens em linguagem simples.
        </P>
      </Section>

      <Section title="Onde entram o ano e o autor">
        <P>
          Os textos vêm dos editores:{" "}
          <Ext href="https://www.gnu.org/licenses/gpl-3.0.txt">gnu.org/licenses/gpl-3.0.txt</Ext>,{" "}
          <Ext href="https://www.mozilla.org/en-US/MPL/2.0/">mozilla.org/MPL/2.0</Ext>,{" "}
          <Ext href="https://www.apache.org/licenses/LICENSE-2.0.txt">apache.org/licenses/LICENSE-2.0.txt</Ext>{" "}
          e, para as licenças curtas, os templates que o GitHub usa no{" "}
          <Ext href="https://choosealicense.com/">choosealicense.com</Ext>. Só os campos que
          esses templates marcam são preenchidos; nada mais é alterado.
        </P>
        <List>
          <Item>
            <strong>MIT, ISC, BSD 2-Clause e BSD 3-Clause</strong> têm uma linha de copyright
            perto do topo, que recebe o ano e o autor.
          </Item>
          <Item>
            <strong>Apache 2.0</strong> é o texto completo, incluindo o apêndice &quot;How to
            apply the Apache License to your work&quot;. O apêndice pede que você substitua os
            campos <C>[yyyy]</C> e <C>[name of copyright owner]</C>, então eles recebem o ano e o
            autor, do mesmo jeito que o GitHub faz.
          </Item>
          <Item>
            <strong>GPL 3.0 e MPL 2.0</strong> devem ser distribuídas sem alterações, então o ano
            e o autor não são escritos nelas. Eles vão para o aviso abaixo do texto da licença.
          </Item>
          <Item>
            <strong>The Unlicense</strong> não tem nenhuma linha de copyright.
          </Item>
        </List>
        <P>
          Para Apache 2.0, GPL 3.0 e MPL 2.0, uma segunda caixa,{" "}
          <strong>Aviso para o início de cada arquivo-fonte</strong>, traz o aviso que a própria
          licença pede para você colocar em um comentário no início de cada arquivo-fonte. Ele é
          copiado do próprio apêndice da licença (Exhibit A, no caso da MPL) com o seu ano e o
          seu nome preenchidos. Na GPL 3.0, a primeira linha continua sendo o pedido da licença
          por uma linha com o nome e uma breve descrição do seu programa; substitua-a pela sua.
        </P>
        <Pre label="Aviso da GPL 3.0, primeiras linhas">{`
<one line to give the program's name and a brief idea of what it does.>
Copyright (C) 2024  Example Labs

This program is free software: you can redistribute it and/or modify
`}</Pre>
        <Pre label="Aviso da MPL 2.0">{`
Copyright 2024 Example Labs

This Source Code Form is subject to the terms of the Mozilla Public
License, v. 2.0. If a copy of the MPL was not distributed with this
file, You can obtain one at https://mozilla.org/MPL/2.0/.
`}</Pre>
        <P>
          O Exhibit A da MPL não tem linha de copyright própria, mas permite &quot;additional
          accurate notices of copyright ownership&quot; (avisos adicionais precisos de
          titularidade dos direitos autorais), e é daí que vem a primeira linha.
        </P>
      </Section>

      <Section title="Detalhes que confundem">
        <List>
          <Item>
            <strong>A linha de copyright muda de uma licença para outra.</strong> MIT e ISC
            escrevem <C>Copyright (c) 2024 Example Labs</C>; as duas variantes BSD acrescentam uma
            vírgula, <C>Copyright (c) 2024, Example Labs</C>; a Apache escreve{" "}
            <C>Copyright 2024 Example Labs</C>, e o aviso da GPL{" "}
            <C>Copyright (C) 2024  Example Labs</C>, com dois espaços. Mantenha a forma que a
            licença usa.
          </Item>
          <Item>
            <strong>The Unlicense ignora o ano e o autor.</strong> Ela dedica a obra ao domínio
            público, então não há linha de copyright para preencher. Algumas jurisdições não
            reconhecem dedicações ao domínio público; se isso importar, MIT ou{" "}
            <Ext href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</Ext> são
            alternativas comuns.
          </Item>
          <Item>
            <strong>Quem é o detentor dos direitos autorais?</strong> Use a pessoa ou a
            organização dona do código. Trabalho feito para um empregador muitas vezes pertence
            ao empregador.
          </Item>
          <Item>
            <strong>Mudar de licença depois</strong> exige o acordo de todos que detêm direitos
            autorais sobre o código, o que fica mais difícil conforme entram colaboradores.
            Escolha antes de aceitar contribuições externas.
          </Item>
        </List>
        <P>
          Esta página gera texto de licença; ela não é aconselhamento jurídico. Para código
          comercial ou de propriedade de uma empresa, consulte quem cuida das questões jurídicas
          para você.
        </P>
      </Section>

      <Section title="Declare a licença no seu projeto">
        <P>
          Além do arquivo LICENSE, gerenciadores de pacotes e scanners leem um{" "}
          <Ext href="https://spdx.dev/learn/handling-license-info/">identificador SPDX</Ext>. Use
          os IDs da tabela acima:
        </P>
        <Pre label="package.json">{`
{
  "license": "MIT"
}
`}</Pre>
        <Pre label="Cabeçalho do arquivo-fonte (Solidity, JavaScript, Rust...)">{`
// SPDX-License-Identifier: MIT
`}</Pre>
        <P>
          O compilador Solidity emite um aviso quando um arquivo-fonte não tem o comentário{" "}
          <C>SPDX-License-Identifier</C>, então repositórios de smart contracts costumam tê-lo na
          primeira linha de cada arquivo <C>.sol</C>. Mencione a licença no seu README também; o{" "}
          <ToolLink id="readme-generator" locale="pt-BR">gerador de README</ToolLink> adiciona uma
          seção License, e o{" "}
          <ToolLink id="gitignore-generator" locale="pt-BR">gerador de .gitignore</ToolLink> cobre
          o outro arquivo de que a maioria dos repositórios novos precisa.
        </P>
      </Section>

      <Section title="Roda no seu navegador">
        <P>
          Todos os textos de licença vêm junto com a página e são preenchidos por JavaScript no
          seu navegador. O nome e o ano que você digita não são enviados a um servidor nem
          armazenados.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como adiciono uma licença ao meu projeto?",
      answer:
        "Selecione uma licença, informe o ano e o detentor dos direitos autorais, clique em Gerar licença e salve o texto como LICENSE na raiz do seu repositório. Para Apache 2.0, GPL 3.0 e MPL 2.0, copie também o aviso gerado para um comentário no início de cada arquivo-fonte.",
    },
    {
      question: "Qual é a diferença entre MIT e Apache 2.0?",
      answer:
        "As duas são permissivas. A MIT é curta e só pede que o aviso de direitos autorais e de licença seja mantido. A Apache 2.0 acrescenta uma concessão explícita de patentes pelos colaboradores, exige que arquivos modificados declarem que foram alterados e diz que a licença não concede direitos de marca registrada.",
    },
    {
      question: "Qual licença obriga os outros a compartilhar as alterações?",
      answer:
        "A GPL 3.0 exige que quem distribui o software ou uma obra derivada publique o código-fonte completo sob a GPL 3.0. A MPL 2.0 é mais fraca: só os arquivos alterados que estavam sob a MPL precisam continuar sob a MPL. MIT, BSD, ISC, Apache 2.0 e The Unlicense não exigem o compartilhamento das alterações.",
    },
    {
      question: "Por que The Unlicense não inclui o meu nome?",
      answer:
        "The Unlicense dedica a obra ao domínio público, então não tem linha de copyright. Para ela, a ferramenta ignora os campos de ano e autor.",
    },
  ],
};
