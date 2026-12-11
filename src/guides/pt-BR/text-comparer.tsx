import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every diff shown below is asserted against computeWordDiff / computeCharDiff
// in src/tools/__tests__/text-comparer.test.tsx.

export const guide: ToolGuide = {
  heading: "Comparar textos: encontre as diferenças entre dois textos",
  features: [
    "Diff no nível de palavra para prosa, e-mails e contratos",
    "Diff no nível de caractere para IDs, hashes e erros de digitação de uma letra",
    "Texto adicionado destacado em verde, texto removido em vermelho e riscado",
    "Contadores de adições, exclusões e partes inalteradas",
    "Roda no seu navegador, sem precisar de conta",
  ],
  body: (
    <>
      <Section title="Compare dois textos online">
        <P>
          Cole o texto original na primeira caixa (<strong>Texto original</strong>) e a versão
          alterada na segunda (<strong>Texto modificado</strong>), escolha{" "}
          <strong>Nível de palavra</strong> ou <strong>Nível de caractere</strong> e clique em{" "}
          <strong>Comparar textos</strong>. O resultado mostra as duas versões combinadas em uma
          só: texto adicionado em verde, texto removido em vermelho e riscado, e o resto sem
          alteração. Acima dele, três contadores informam o número de adições, exclusões e partes
          inalteradas.
        </P>
        <P>
          É gratuito, não exige conta e a comparação roda no seu navegador: a ferramenta não envia
          nem armazena os textos que você cola.
        </P>
      </Section>

      <Section title="Como comparar dois textos">
        <List ordered>
          <Item>Cole o texto original em <strong>Texto original</strong>.</Item>
          <Item>Cole o texto alterado em <strong>Texto modificado</strong>.</Item>
          <Item>
            Escolha <strong>Nível de palavra</strong> (o padrão) ou{" "}
            <strong>Nível de caractere</strong>.
          </Item>
          <Item>
            Clique em <strong>Comparar textos</strong>. Se você trocar de modo depois, clique de
            novo para recalcular.
          </Item>
          <Item>
            Leia o quadro <strong>Diferenças</strong> (verde para o que foi adicionado, vermelho
            riscado para o que foi removido) e os contadores <strong>Adições</strong>,{" "}
            <strong>Exclusões</strong> e <strong>Inalterado</strong>.
          </Item>
        </List>
      </Section>

      <Section title="Diff por palavra, caractere ou linha: qual usar">
        <P>
          O modo decide o que conta como uma unidade de mudança. Escolha o que corresponde à
          estrutura do seu texto:
        </P>
        <Table
          caption="Modos de diff e para que cada um é melhor"
          head={["Modo", "Melhor para", "Exemplo"]}
          rows={[
            ["Palavra (esta ferramenta)", "Prosa, e-mails, contratos, notas de versão", <C key="w">brown fox</C>],
            ["Caractere (esta ferramenta)", "IDs, hashes, erros de digitação de uma letra, ortografia", <C key="c">0042 vs 0043</C>],
            [
              <ToolLink key="l" id="diff-viewer" locale="pt-BR">
                Linha (Visualizador de diff)
              </ToolLink>,
              "Código-fonte, arquivos de configuração, CSV, JSON formatado",
              <C key="l2">uma linha alterada</C>,
            ],
          ]}
        />
        <SubSection title="Modo de palavra">
          <P>
            O modo de palavra divide o texto em palavras e sequências de espaços em branco e
            compara esses tokens. Uma palavra alterada aparece como a palavra antiga removida e a
            nova adicionada, que é como as pessoas leem edições em frases. A pontuação fica presa
            à sua palavra, então <C>grey.</C> e <C>gray.</C> são duas palavras diferentes.
          </P>
        </SubSection>
        <SubSection title="Modo de caractere">
          <P>
            O modo de caractere compara um caractere por vez. Use-o quando a mudança estiver
            dentro de uma palavra: um erro de digitação, um dígito em um número de fatura, uma
            letra em um hash ou em um endereço. Em frases inteiras, ele pode gerar ruído, porque
            também casa letras soltas que duas palavras diferentes por acaso têm em comum.
          </P>
        </SubSection>
        <SubSection title="Modo de linha (Visualizador de diff)">
          <P>
            Esta ferramenta não tem modo de linha. Para código e arquivos de configuração, use o{" "}
            <ToolLink id="diff-viewer" locale="pt-BR">
              diff linha por linha com números de linha
            </ToolLink>
            : ele marca cada linha como adicionada (+) ou removida (-) e numera as linhas das duas
            versões, que é o que você quer quando um arquivo tem centenas de linhas e só algumas
            mudaram.
          </P>
        </SubSection>
      </Section>

      <Section title="Lendo o resultado">
        <P>
          Texto verde existe só na versão modificada (uma adição). Texto vermelho e riscado existe
          só no original (uma exclusão). Todo o resto está inalterado e aparece uma vez. Quando
          uma palavra é substituída, a palavra removida aparece primeiro, depois a adicionada.
        </P>
        <P>
          Veja um exemplo completo no modo de palavra. Abaixo, <C>[-x-]</C> representa texto
          vermelho riscado e <C>{"{+x+}"}</C> representa texto verde:
        </P>
        <Pre label="Modo de palavra">{`
Original:    The quick brown fox jumps over the lazy dog.
Modificado:  The quick red fox jumped over the lazy dog.

Resultado:   The quick [-brown-]{+red+} fox [-jumps-]{+jumped+} over the lazy dog.
Contadores:  Adições: 2  Exclusões: 2  Inalterado: 15
`}</Pre>
        <P>
          Os contadores contam partes, não linhas nem caracteres do texto. No modo de palavra, uma
          parte é uma palavra ou uma sequência de espaços em branco, então as 15 partes
          inalteradas são 7 palavras mais os 8 espaços entre elas. No modo de caractere, cada
          caractere é uma parte. O mesmo par curto mostra a diferença entre os modos:
        </P>
        <Pre label="Palavra vs caractere">{`
Original:    The colour is grey.
Modificado:  The color is gray.

Palavra:     The [-colour-]{+color+} is [-grey.-]{+gray.+}
Caractere:   The colo[-u-]r is gr[-e-]{+a+}y.
`}</Pre>
        <P>
          O modo de palavra informa duas palavras substituídas (2 adições, 2 exclusões). O modo de
          caractere aponta as letras exatas: um <C>u</C> removido e um <C>e</C> substituído por{" "}
          <C>a</C> (1 adição, 2 exclusões). Para um ID como <C>INV-2024-0042</C> contra{" "}
          <C>INV-2024-0043</C>, o modo de caractere mostra <C>INV-2024-004[-2-]{"{+3+}"}</C>.
        </P>
      </Section>

      <Section title="Compare arquivos, listas, código e páginas web">
        <SubSection title="Dois arquivos de texto">
          <P>
            A ferramenta não abre arquivos. Abra cada arquivo em um editor, copie o conteúdo e
            cole nas duas caixas. Isso funciona para qualquer formato de texto simples: .txt, .md,
            .csv, logs, legendas. Documentos Word ou PDF precisam ter o texto copiado antes.
          </P>
        </SubSection>
        <SubSection title="Duas listas (a ordem não importa)">
          <P>
            Um diff de texto se importa com a ordem: os mesmos itens em outra ordem aparecem como
            mudanças. Para descobrir quais e-mails, SKUs ou endereços estão faltando em uma lista,
            use{" "}
            <ToolLink id="list-comparer" locale="pt-BR">
              comparar duas listas
            </ToolLink>
            . Ele retorna os itens que estão só na lista 1, só na lista 2 e nas duas.
          </P>
        </SubSection>
        <SubSection title="Código e arquivos de configuração">
          <P>
            Código é organizado em linhas, então um diff por linha é mais fácil de revisar. Use o{" "}
            <ToolLink id="diff-viewer" locale="pt-BR">
              Visualizador de diff
            </ToolLink>
            . Para smart contracts compilados, o{" "}
            <ToolLink id="bytecode-differ" locale="pt-BR">
              Comparador de bytecode
            </ToolLink>{" "}
            compara bytecode EVM e separa os metadados do compilador no final, que muitas vezes
            diferem mesmo quando a lógica é a mesma.
          </P>
        </SubSection>
        <SubSection title="Duas páginas web">
          <P>
            A ferramenta não busca URLs. Copie o texto visível de cada página (ou o código-fonte
            da página, se a marcação importar para você) e cole as duas versões. Copiar o
            código-fonte de dois deploys é um jeito rápido de achar uma meta tag ou um script
            alterado.
          </P>
        </SubSection>
        <SubSection title="JSON e XML">
          <P>
            Dois documentos JSON ou XML com os mesmos dados podem diferir só em espaçamento e
            quebras de linha. Passe os dois antes pelo{" "}
            <ToolLink id="json-formatter" locale="pt-BR">
              formatador de JSON
            </ToolLink>{" "}
            ou pelo{" "}
            <ToolLink id="xml-formatter" locale="pt-BR">
              formatador de XML
            </ToolLink>{" "}
            para que fiquem com o mesmo layout e depois compare a saída formatada, de preferência
            linha por linha no Visualizador de diff.
          </P>
        </SubSection>
      </Section>

      <Section title="Privado por design: processado no seu navegador">
        <P>
          A comparação é JavaScript simples rodando na página. A ferramenta não faz nenhuma
          requisição de rede com o seu texto, não o salva e não cria links de compartilhamento,
          então rascunhos, contratos ou dados de clientes que você cola não são enviados nem
          armazenados pela ferramenta. Não há login nem nada para instalar. Fechar ou recarregar
          a aba limpa as duas caixas.
        </P>
      </Section>

      <Section title="Como a comparação funciona">
        <P>
          A ferramenta calcula a{" "}
          <Ext href="https://en.wikipedia.org/wiki/Longest_common_subsequence_problem">
            maior subsequência comum
          </Ext>{" "}
          (LCS) das duas listas de tokens: palavras e sequências de espaços em branco no modo de
          palavra, caracteres no modo de caractere. Os tokens nessa subsequência comum estão
          inalterados. Os tokens do original que não estão nela são exclusões, e os tokens do
          texto modificado que não estão nela são adições. É a mesma ideia por trás do clássico
          utilitário <Ext href="https://en.wikipedia.org/wiki/Diff">diff</Ext>, aplicada a
          palavras ou caracteres em vez de linhas. A correspondência é exata, então maiúsculas e
          minúsculas e espaçamento contam.
        </P>
      </Section>

      <Section title="Limites que vale conhecer">
        <List>
          <Item>
            <strong>Tamanho.</strong> O LCS preenche uma tabela com uma célula para cada par de
            tokens, então o trabalho cresce com o produto dos dois comprimentos. Dois textos de
            5.000 caracteres no modo de caractere significam cerca de 25 milhões de células.
            Páginas de texto funcionam bem; entradas muito grandes ficam lentas e podem travar a
            aba. O modo de palavra aguenta textos mais longos que o modo de caractere.
          </Item>
          <Item>
            <strong>Sem opções para ignorar.</strong> Não existe opção para ignorar maiúsculas e
            minúsculas ou espaços em branco: <C>Hello</C> e <C>hello</C> são diferentes, assim
            como um e dois espaços. Normalize os dois textos antes com o{" "}
            <ToolLink id="case-converter" locale="pt-BR">
              conversor de capitalização
            </ToolLink>{" "}
            ou o{" "}
            <ToolLink id="whitespace-remover" locale="pt-BR">
              removedor de espaços em branco
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Sem mesclagem nem salvamento.</strong> A ferramenta mostra diferenças; ela não
            mescla versões, não guarda histórico e não cria links para uma comparação.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como comparo dois textos online?",
      answer:
        "Cole o original em Texto original e a versão alterada em Texto modificado, escolha Nível de palavra ou Nível de caractere e clique em Comparar textos. O texto adicionado aparece em verde, o removido em vermelho e riscado, e os contadores mostram o número de adições, exclusões e partes inalteradas.",
    },
    {
      question: "O meu texto é enviado ou armazenado quando eu comparo?",
      answer:
        "Não. A comparação roda como JavaScript no seu navegador. A ferramenta não envia o seu texto a nenhum servidor, não o salva e não cria links de compartilhamento.",
    },
    {
      question: "Qual é a diferença entre a comparação por palavra e por caractere?",
      answer:
        "O modo de palavra compara palavras inteiras, então uma palavra alterada aparece como uma palavra removida e outra adicionada. O modo de caractere compara caracteres individuais e aponta uma letra ou um dígito alterado, o que é ideal para IDs, hashes e erros de digitação, mas gera mais ruído em prosa.",
    },
    {
      question: "Posso comparar dois arquivos online?",
      answer:
        "Sim, colando o conteúdo deles: abra cada arquivo, copie o texto e cole nas duas caixas. A ferramenta não faz upload nem abre arquivos por conta própria. Para código ou arquivos de configuração, o Visualizador de diff mostra um diff linha por linha com números de linha.",
    },
    {
      question: "Como comparo duas listas e encontro os itens que faltam?",
      answer:
        "Use o Comparador de listas, que ignora a ordem e retorna os itens que estão só na lista 1, só na lista 2 e nas duas. Um diff de texto é sensível à ordem, então informa itens reordenados como mudanças.",
    },
    {
      question: "Posso comparar duas páginas web?",
      answer:
        "Não pela URL: a ferramenta não busca páginas. Copie o texto visível ou o código-fonte de cada página e cole as duas versões para ver o que mudou.",
    },
    {
      question: "Existe um limite de tamanho?",
      answer:
        "Não há um limite fixo, mas a comparação monta, no seu navegador, uma tabela cujo tamanho é o produto dos comprimentos das duas entradas. Páginas de texto são comparadas rapidamente; entradas muito longas, principalmente no modo de caractere, ficam lentas e podem travar a aba.",
    },
    {
      question: "Ela ignora maiúsculas e minúsculas ou espaços extras?",
      answer:
        "Não. A correspondência é exata, então uma mudança entre maiúsculas e minúsculas ou na quantidade de espaços conta como diferença. Se essas mudanças não importam para você, normalize os dois textos antes com o conversor de capitalização ou o removedor de espaços em branco.",
    },
  ],
};
