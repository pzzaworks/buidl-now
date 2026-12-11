import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every diff, row and counter below is asserted against the tool in
// src/tools/__tests__/diff-viewer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Visualizador de diff: compare dois textos linha por linha",
  features: [
    "Diff linha por linha com números de linha das duas versões",
    "Diff palavra por palavra com destaque inline",
    "Contadores de adições, exclusões e itens inalterados",
    "Troque o texto original e o modificado com um clique",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Compare duas versões de um texto">
        <P>
          Cole a versão antiga em <strong>Texto original</strong> e a nova em{" "}
          <strong>Texto modificado</strong>. Em <strong>Modo de diferenças</strong>, mantenha{" "}
          <strong>Linha por linha</strong> (o padrão) ou escolha{" "}
          <strong>Palavra por palavra</strong> e clique em <strong>Comparar</strong>.{" "}
          <strong>Trocar</strong> inverte as duas entradas e <strong>Redefinir</strong> limpa
          tudo. Depois que um resultado aparece na tela, <strong>Trocar</strong> e os botões de
          modo o recalculam na hora, então ele sempre corresponde às entradas e ao modo
          selecionado.
        </P>
        <P>
          O resultado tem duas partes. <strong>Estatísticas</strong> conta as adições, as
          exclusões e os itens inalterados (linhas no modo de linha, palavras no modo de
          palavra). <strong>Diferenças</strong> mostra a visão combinada: conteúdo adicionado em
          verde, conteúdo removido em vermelho e o resto como está.
        </P>
        <P>
          No modo de linha, cada linha da tabela tem quatro colunas: o número da linha no
          original, o número da linha no texto modificado, um marcador <C>+</C> ou <C>-</C> e a
          própria linha. Veja um pequeno arquivo de configuração em que um valor mudou e uma
          linha foi acrescentada no final:
        </P>
        <Table
          caption="Diff de linhas de dois arquivos de configuração"
          head={["Original", "Modificado", "", "Linha"]}
          rows={[
            ["1", "1", "", <C key="l">host=localhost</C>],
            ["2", "", "-", <C key="l">port=8080</C>],
            ["", "2", "+", <C key="l">port=9090</C>],
            ["3", "3", "", <C key="l">debug=true</C>],
            ["", "4", "+", <C key="l">log=info</C>],
          ]}
        />
        <P>
          As estatísticas desse par mostram <strong>Adições: 2</strong>,{" "}
          <strong>Exclusões: 1</strong>, <strong>Inalterado: 2</strong>.
        </P>
      </Section>

      <Section title="Como o diff é calculado">
        <P>
          A ferramenta encontra a{" "}
          <Ext href="https://en.wikipedia.org/wiki/Longest_common_subsequence">
            maior subsequência comum
          </Ext>{" "}
          (LCS, longest common subsequence) das duas entradas: o maior conjunto de linhas (ou
          tokens) que aparecem nas duas, na mesma ordem. Tudo o que está no original e não faz
          parte dela é uma exclusão; tudo o que está no texto modificado e não faz parte dela é
          uma adição. É a mesma ideia por trás do clássico{" "}
          <Ext href="https://www.gnu.org/software/diffutils/manual/diffutils.html">diff</Ext> do
          Unix.
        </P>
        <P>Algumas consequências que vale conhecer ao ler o resultado:</P>
        <List>
          <Item>
            Não existe um tipo &quot;linha modificada&quot;. Uma linha que mudou aparece como uma
            linha removida seguida de uma linha adicionada, como <C>port=8080</C> e{" "}
            <C>port=9090</C> acima.
          </Item>
          <Item>
            As linhas são comparadas como strings exatas. Maiúsculas e minúsculas, indentação e
            espaços no final contam, então <C>x</C> e <C>x</C> seguido de dois espaços geram uma
            exclusão e uma adição.
          </Item>
          <Item>
            A tabela LCS tem uma célula para cada par de linhas, então o trabalho cresce com o
            produto das quantidades de linhas dos dois textos. Arquivos de alguns milhares de
            linhas funcionam bem; arquivos muito grandes deixam a página lenta.
          </Item>
        </List>
      </Section>

      <Section title="Linha por linha vs palavra por palavra">
        <P>
          <strong>Linha por linha</strong> é ideal para código, arquivos de configuração, CSV e
          qualquer outra coisa em que a linha é a unidade de mudança. Você recebe números de linha
          dos dois lados, o que facilita encontrar uma mudança no seu editor.
        </P>
        <P>
          <strong>Palavra por palavra</strong> divide os dois textos em sequências de espaços em
          branco e compara os tokens resultantes, então é ideal para prosa, mensagens de commit e
          linhas longas únicas. O resultado é um único bloco de texto: palavras removidas em
          vermelho e riscadas, palavras adicionadas em verde. Comparar{" "}
          <C>the quick brown fox</C> com <C>the quick red fox</C> marca <C>brown</C> como
          removida e <C>red</C> como adicionada.
        </P>
        <P>
          As estatísticas contam apenas palavras. Esse exemplo mostra{" "}
          <strong>Adições: 1</strong>, <strong>Exclusões: 1</strong> e{" "}
          <strong>Inalterado: 3</strong>: <C>the</C>, <C>quick</C> e <C>fox</C>. O espaço em
          branco entre as palavras continua sendo comparado e mantido no resultado, então uma
          mudança apenas no espaçamento é destacada, mas não soma nada aos contadores:{" "}
          <C>a</C> e <C>b</C> separados por um espaço contra as mesmas palavras separadas por dois
          espaços dá 0 adições, 0 exclusões e 2 inalterados. O modo de palavra não mostra números
          de linha. Para diferenças no nível de caractere, como uma letra errada em um hash ou em
          um ID, use o{" "}
          <ToolLink id="text-comparer" locale="pt-BR">
            Comparador de textos
          </ToolLink>{" "}
          no modo de caractere.
        </P>
      </Section>

      <Section title="Casos extremos e surpresas">
        <List>
          <Item>
            <strong>Quebra de linha final.</strong> A entrada é dividida nas quebras de linha,
            então um texto que termina com uma quebra de linha tem uma última linha extra, vazia.
            Comparar <C>a</C>, <C>b</C> mais uma quebra de linha final com as mesmas duas linhas
            sem ela gera uma exclusão: uma linha 3 vazia.
          </Item>
          <Item>
            <strong>Um lado vazio.</strong> Uma caixa vazia não tem linhas. Com o original vazio e{" "}
            <C>hello</C> como texto modificado, você recebe uma única adição e mais nada.
          </Item>
          <Item>
            <strong>Finais de linha.</strong> Os navegadores normalizam as quebras de linha de uma
            caixa de texto para LF, então um arquivo com finais CRLF do Windows e o mesmo arquivo
            com finais LF do Unix são comparados como idênticos. Para verificar os finais de linha,
            use <C>git diff</C> ou <C>file</C> na linha de comando.
          </Item>
          <Item>
            <strong>Editar depois de comparar.</strong> Digitar em qualquer uma das caixas não
            atualiza o resultado; clique em <strong>Comparar</strong> de novo.{" "}
            <strong>Trocar</strong> e os botões de modo atualizam: trocar <C>a</C> contra{" "}
            <C>a</C>, <C>b</C> transforma uma adição em uma exclusão.
          </Item>
          <Item>
            <strong>Ruído de formatação.</strong> JSON reformatado ou linhas reordenadas aparecem
            como grandes mudanças. Formate os dois lados do mesmo jeito antes com o{" "}
            <ToolLink id="json-formatter" locale="pt-BR">
              formatador de JSON
            </ToolLink>
            , remova espaços soltos com o{" "}
            <ToolLink id="whitespace-remover" locale="pt-BR">
              Removedor de espaços em branco
            </ToolLink>{" "}
            ou ordene as duas listas com o{" "}
            <ToolLink id="line-sorter" locale="pt-BR">
              Ordenador de linhas
            </ToolLink>{" "}
            quando a ordem não importar.
          </Item>
        </List>
      </Section>

      <Section title="O mesmo diff na linha de comando">
        <P>
          A visão de linhas traz a mesma informação que um{" "}
          <Ext href="https://www.gnu.org/software/diffutils/manual/html_node/Unified-Format.html">
            unified diff
          </Ext>
          . Para o exemplo de configuração acima, <C>diff -u a.conf b.conf</C> imprime este hunk
          depois das duas linhas de cabeçalho dos arquivos:
        </P>
        <Pre label="diff -u">{`
@@ -1,3 +1,4 @@
 host=localhost
-port=8080
+port=9090
 debug=true
+log=info
`}</Pre>
        <P>
          O Git consegue comparar quaisquer dois arquivos, versionados ou não, com{" "}
          <C>--no-index</C>, e{" "}
          <Ext href="https://git-scm.com/docs/git-diff">--word-diff</Ext> mostra a visão por
          palavra em um terminal:
        </P>
        <Pre label="git diff --no-index --word-diff a.conf b.conf">{`
host=localhost
[-port=8080-]{+port=9090+}
debug=true
{+log=info+}
`}</Pre>
      </Section>

      <Section title="Privacidade e ferramentas relacionadas">
        <P>
          A comparação roda inteiramente no seu navegador. Os textos que você cola não são
          enviados nem armazenados, então você pode comparar arquivos de configuração privados ou
          rascunhos não publicados.
        </P>
        <P>
          Para comparar duas listas como conjuntos (itens só em A, só em B ou nas duas), use o{" "}
          <ToolLink id="list-comparer" locale="pt-BR">
            Comparador de listas
          </ToolLink>
          . Para smart contracts implantados, o{" "}
          <ToolLink id="bytecode-differ" locale="pt-BR">
            Comparador de bytecode
          </ToolLink>{" "}
          compara o código compilado.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como comparo dois textos e vejo o que mudou?",
      answer:
        "Cole a versão antiga em Texto original e a nova em Texto modificado, escolha Linha por linha ou Palavra por palavra e clique em Comparar. Linhas ou palavras removidas aparecem em vermelho, as adicionadas em verde, e o quadro Estatísticas conta as adições, as exclusões e os itens inalterados.",
    },
    {
      question: "Por que uma linha alterada aparece como uma exclusão e uma adição?",
      answer:
        "O diff é montado a partir da maior subsequência comum dos dois textos, e duas linhas ou são exatamente iguais ou não são. Uma linha que mudou não está nos dois textos, então é listada como removida do original e adicionada no texto modificado.",
    },
    {
      question: "Devo usar o modo de linha ou o modo de palavra?",
      answer:
        "Use Linha por linha para código, arquivos de configuração e dados, quando você quer números de linha das duas versões. Use Palavra por palavra para prosa ou linhas longas únicas, em que a mudança de uma palavra marcaria a linha inteira como diferente.",
    },
    {
      question: "Por que o diff mostra uma linha vazia como removida?",
      answer:
        "O texto é dividido nas quebras de linha, então um texto que termina com uma quebra de linha tem uma última linha vazia que a outra versão pode não ter. Remova a quebra de linha final de um dos lados ou ignore essa linha.",
    },
    {
      question: "Meu texto é enviado para um servidor?",
      answer: "Não. O diff é calculado no seu navegador e os textos não são enviados nem armazenados.",
    },
  ],
};
