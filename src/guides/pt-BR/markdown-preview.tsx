import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input and output below is asserted in
// src/tools/__tests__/markdown-preview-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Pré-visualização de Markdown: veja o Markdown renderizado enquanto digita",
  features: [
    "Pré-visualização ao vivo que atualiza a cada tecla",
    "Sintaxe CommonMark mais tabelas, texto riscado e listas de tarefas",
    "URLs soltas transformadas em links",
    "Quebras de linha simples mantidas como quebras de linha",
    "HTML bruto permitido e sanitizado antes de renderizar",
    "Saída em HTML gerado com botão de copiar",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Pré-visualize Markdown ao vivo">
        <P>
          Digite ou cole Markdown em <strong>Entrada Markdown</strong>. O painel{" "}
          <strong>Pré-visualização ao vivo</strong> o renderiza enquanto você digita, sem botão
          para clicar, e o campo <strong>HTML gerado</strong> abaixo mostra o HTML por trás da
          pré-visualização, pronto para copiar em uma página, um CMS ou um template de e-mail. Com
          a entrada vazia, a pré-visualização mostra uma mensagem curta no lugar.
        </P>
        <Pre label="Entrada Markdown">{`
# Release notes

Fixed **two** bugs and ~~one~~ typo.
See https://example.com
`}</Pre>
        <Pre label="HTML gerado">{`
<h1>Release notes</h1>
<p>Fixed <strong>two</strong> bugs and <s>one</s> typo.<br>
See <a href="https://example.com">https://example.com</a></p>
`}</Pre>
        <P>
          Três coisas aconteceram além da sintaxe básica: a quebra de linha simples virou um{" "}
          <C>{"<br>"}</C>, a URL solta virou um link, e <C>~~one~~</C> virou texto riscado.
        </P>
      </Section>

      <Section title="Qual Markdown é suportado">
        <P>
          A ferramenta renderiza com o{" "}
          <Ext href="https://github.com/markdown-it/markdown-it">markdown-it</Ext>, que segue a{" "}
          <Ext href="https://spec.commonmark.org/">especificação CommonMark</Ext> e acrescenta as
          tabelas e o texto riscado do{" "}
          <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext>. A ferramenta
          adiciona por cima as listas de tarefas do GFM. Quatro opções do markdown-it estão
          ligadas:
        </P>
        <Table
          caption="Opções de renderização e o efeito delas"
          head={["Opção", "Efeito", "Exemplo"]}
          rows={[
            [
              "Quebras de linha",
              "Uma quebra de linha simples dentro de um parágrafo vira <br>",
              "Duas linhas continuam sendo duas linhas",
            ],
            ["Linkify", "URLs soltas viram links", <C key="e">https://example.com</C>],
            [
              "Typographer",
              "Aspas retas viram aspas curvas, (c) vira ©, ... vira …",
              <C key="e">{'"quotes" (c) ...  →  “quotes” © …'}</C>,
            ],
            [
              "HTML",
              "Tags HTML brutas na entrada são renderizadas, depois de sanitizadas",
              <C key="e">{"<kbd>Ctrl</kbd>"}</C>,
            ],
          ]}
        />
        <P>
          Títulos, ênfase, links, imagens, citações em bloco, listas ordenadas e não ordenadas,
          código inline, blocos de código cercados, linhas horizontais e tabelas com barra
          vertical são todos renderizados. Um bloco cercado com linguagem, como <C>```js</C>,
          recebe <C>class=&quot;language-js&quot;</C> no elemento <C>code</C>, para que um
          realçador de sintaxe no seu próprio site o reconheça; a pré-visualização em si não
          colore o código.
        </P>
      </Section>

      <Section title="Listas de tarefas">
        <P>
          Um item de lista que começa com <C>[ ]</C> ou <C>[x]</C> (ou <C>[X]</C>) seguido de um
          espaço vira uma caixa de seleção, como no GitHub. As caixas ficam desabilitadas, então
          mostram o estado escrito no Markdown e não podem ser marcadas na pré-visualização. Itens
          sem marcador na mesma lista mantêm o marcador de lista comum.
        </P>
        <Pre label="Entrada Markdown">{`
## Release checklist

- [x] Fix task lists
- [ ] Update the guide
- Ship it
`}</Pre>
        <Pre label="HTML gerado">{`
<h2>Release checklist</h2>
<ul class="contains-task-list">
<li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled="" checked=""> Fix task lists</li>
<li class="task-list-item"><input type="checkbox" class="task-list-item-checkbox" disabled=""> Update the guide</li>
<li>Ship it</li>
</ul>
`}</Pre>
        <P>
          Os nomes de classe são os mesmos que o GitHub usa, então folhas de estilo escritas para
          listas de tarefas no estilo do GitHub funcionam no HTML copiado. O marcador precisa vir
          primeiro no item e ser seguido de um espaço: <C>- [ ]x</C> continua sendo um item de
          lista normal com o texto <C>[ ]x</C>. Listas de tarefas também funcionam em listas
          ordenadas, aninhadas e espaçadas.
        </P>
      </Section>

      <Section title="Diferenças em relação ao GitHub">
        <P>
          A pré-visualização é parecida com a do GitHub, mas não idêntica, o que importa quando
          você confere um README antes de fazer o push:
        </P>
        <Table
          caption="Onde a pré-visualização difere do GitHub"
          head={["Entrada", "Esta pré-visualização", "README no GitHub"]}
          rows={[
            [
              <C key="i">Text[^1]</C>,
              "Sem nota de rodapé; [^1] com uma definição é renderizado como link",
              "Uma nota de rodapé numerada",
            ],
            [
              "Uma quebra de linha simples",
              "Uma quebra de linha <br>",
              "Um espaço; as linhas se juntam",
            ],
            [<C key="i">{'"quotes"'}</C>, "Aspas curvas", "Aspas retas"],
          ]}
        />
        <P>
          O GitHub transforma quebras de linha simples em <C>{"<br>"}</C> em issues e comentários
          de pull request, então nesses casos a pré-visualização bate. Em arquivos README, termine
          a linha com dois espaços ou uma barra invertida se precisar de uma quebra forçada que o
          GitHub também mostre.
        </P>
      </Section>

      <Section title="HTML bruto e segurança">
        <P>
          O Markdown permite HTML bruto, então um README colado pode conter tags. Antes de qualquer
          coisa ser exibida, o HTML renderizado passa pelo{" "}
          <Ext href="https://github.com/cure53/DOMPurify">DOMPurify</Ext>, que remove scripts e
          atributos de event handler. O markdown-it também se recusa a criar links para URLs{" "}
          <C>javascript:</C> e as deixa como texto simples:
        </P>
        <Pre label="Entrada Markdown">{`
<img src=x onerror="alert(1)"><script>alert(1)</script>

[link](javascript:alert(1))
`}</Pre>
        <Pre label="HTML gerado">{`
<p><img src="x"></p>
<p>[link](javascript:alert(1))</p>
`}</Pre>
        <P>
          O HTML gerado é essa versão sanitizada. Se você colá-lo em outro site, esse site ainda
          deve sanitizar o conteúdo que não foi escrito por ele mesmo.
        </P>
      </Section>

      <Section title="Privacidade">
        <P>
          A renderização acontece no seu navegador; o Markdown não é enviado nem armazenado. Uma
          exceção vem do próprio conteúdo: uma imagem como{" "}
          <C>![logo](https://example.com/logo.png)</C> é carregada pelo seu navegador a partir
          desse endereço para ser exibida na pré-visualização, como qualquer imagem em uma página
          web.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <P>
          Para converter Markdown em HTML sem a pré-visualização ao vivo, use o{" "}
          <ToolLink id="markdown-html" locale="pt-BR">
            Markdown para HTML
          </ToolLink>
          . Comece o README de um projeto com o{" "}
          <ToolLink id="readme-generator" locale="pt-BR">
            gerador de README
          </ToolLink>{" "}
          e pré-visualize-o aqui. Organize o markup gerado com o{" "}
          <ToolLink id="html-formatter" locale="pt-BR">
            formatador de HTML
          </ToolLink>{" "}
          ou monte uma tabela Markdown a partir de dados com o{" "}
          <ToolLink id="ascii-table" locale="pt-BR">
            gerador de tabela ASCII
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como pré-visualizo Markdown online?",
      answer:
        "Digite ou cole Markdown na entrada. A Pré-visualização ao vivo atualiza enquanto você digita, e o campo HTML gerado abaixo mostra o HTML, que você pode copiar.",
    },
    {
      question: "A pré-visualização suporta GitHub Flavored Markdown?",
      answer:
        "Em grande parte. Tabelas, texto riscado, caixas de seleção de listas de tarefas e links automáticos são renderizados. Notas de rodapé não, e quebras de linha simples viram quebras de linha, o que o GitHub faz em comentários, mas não em arquivos README.",
    },
    {
      question: "Posso usar HTML dentro do Markdown?",
      answer:
        "Sim. Tags HTML brutas são renderizadas, mas a saída é sanitizada antes, então scripts, atributos de event handler e links javascript: são removidos ou deixados como texto.",
    },
    {
      question: "Por que as minhas aspas ficam diferentes no HTML?",
      answer:
        "A opção typographer está ligada, então aspas retas viram aspas curvas e sequências como (c) e ... viram © e …. O GitHub não faz isso.",
    },
    {
      question: "O meu Markdown é enviado para um servidor?",
      answer:
        "Não. Ele é renderizado no seu navegador e não é armazenado. Imagens referenciadas no Markdown são carregadas a partir das URLs delas para que a pré-visualização possa exibi-las.",
    },
  ],
};
