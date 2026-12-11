import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every result shown below is asserted against compareLists in
// src/tools/__tests__/list-comparer.test.tsx.

export const guide: ToolGuide = {
  heading: "Comparar listas: encontre as diferenças entre duas listas",
  features: [
    "Itens que estão só na lista 1, só na lista 2 e nas duas listas",
    "Um item por linha, com os espaços nas pontas removidos e linhas vazias ignoradas",
    "Duplicatas listadas uma única vez em cada resultado",
    "Quantidade de itens de cada resultado",
    "Cópia de cada resultado com um clique",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Compare duas listas">
        <P>
          Cole uma lista em <strong>Lista 1</strong> e outra em <strong>Lista 2</strong>, um item
          por linha, e clique em <strong>Comparar listas</strong>. Você recebe três resultados,
          cada um com a sua quantidade de itens e um botão de copiar:{" "}
          <strong>Apenas na lista 1</strong>, <strong>Apenas na lista 2</strong> e{" "}
          <strong>Em ambas as listas</strong>.
        </P>
        <P>As regras são simples e exatas:</P>
        <List>
          <Item>
            Cada linha é um item. Espaços e tabulações no início e no fim de uma linha são
            removidos.
          </Item>
          <Item>Linhas vazias são ignoradas.</Item>
          <Item>
            A correspondência é exata e diferencia maiúsculas de minúsculas:{" "}
            <C>Bob@example.com</C> e <C>bob@example.com</C> são itens diferentes.
          </Item>
          <Item>
            As duplicatas são removidas dos resultados. Cada resultado lista um item uma única vez,
            na ordem em que ele aparece pela primeira vez na sua lista (Em ambas as listas segue a
            ordem da lista 1).
          </Item>
        </List>
        <P>
          A comparação roda no seu navegador; a ferramenta não envia nem armazena as suas listas.
        </P>
      </Section>

      <Section title="Como comparar duas listas em 3 passos">
        <List ordered>
          <Item>Cole a primeira lista em Lista 1, um item por linha.</Item>
          <Item>Cole a segunda lista em Lista 2.</Item>
          <Item>
            Clique em <strong>Comparar listas</strong> e copie o resultado de que você precisa com
            o ícone de copiar ao lado do título dele. <strong>Redefinir</strong> limpa as duas
            listas.
          </Item>
        </List>
      </Section>

      <Section title="Só na lista 1, só na lista 2, nas duas">
        <P>
          Os três resultados são operações básicas de conjuntos. Se A é a lista 1 e B é a lista 2,{" "}
          <strong>Apenas na lista 1</strong> é a diferença A menos B,{" "}
          <strong>Apenas na lista 2</strong> é B menos A, e <strong>Em ambas as listas</strong> é a
          interseção de A e B. Os dois resultados &quot;apenas&quot; juntos formam a diferença
          simétrica: todos os itens que estão em exatamente uma das listas.
        </P>
        <Pre label="Exemplo">{`
Lista 1: apple, banana, orange   (um por linha)
Lista 2: banana, grape, orange

Apenas na lista 1 (1):  apple
Apenas na lista 2 (1):  grape
Em ambas as listas (2): banana, orange
`}</Pre>
        <P>
          Em um diagrama de Venn, <C>apple</C> fica só no círculo da esquerda, <C>grape</C> só no
          círculo da direita, e <C>banana</C> e <C>orange</C> na interseção.
        </P>
      </Section>

      <Section title="Usos comuns">
        <P>
          Tarefas típicas: descobrir quais assinantes da newsletter estão faltando em uma
          exportação do CRM, quais SKUs estão no relatório do estoque mas não na loja, ou quais
          nomes de usuário entraram ou saíram de um grupo entre duas exportações. Aqui está uma
          lista de e-mails com a bagunça de sempre, um espaço perdido, uma repetição e
          maiúsculas/minúsculas diferentes:
        </P>
        <Pre label="Listas de e-mails">{`
Lista 1:
alice@example.com
Bob@example.com
  alice@example.com
carol@example.com

Lista 2:
bob@example.com
carol@example.com
dave@example.com

Apenas na lista 1 (2):  alice@example.com, Bob@example.com
Apenas na lista 2 (2):  bob@example.com, dave@example.com
Em ambas as listas (1): carol@example.com
`}</Pre>
        <P>
          A duplicata indentada de <C>alice@example.com</C> tem os espaços removidos e é listada
          uma vez, mas <C>Bob@example.com</C> e <C>bob@example.com</C> não correspondem porque as
          maiúsculas e minúsculas são diferentes. Veja as dicas abaixo para resolver isso.
        </P>
        <SubSection title="Comparando colunas do Excel ou do Google Sheets">
          <P>
            Selecione uma coluna na sua planilha, copie-a e cole-a em Lista 1; faça o mesmo com a
            outra coluna em Lista 2. Cada célula chega na sua própria linha, e as quebras de linha
            do Windows são tratadas porque cada linha tem os espaços das pontas removidos. Copie uma
            coluna de cada vez: se você copiar várias colunas, cada linha da planilha é colada como
            uma linha com tabulações entre as células, e a linha inteira vira um único item.
          </P>
        </SubSection>
        <SubSection title="Comparando listas de endereços de carteira">
          <P>
            Comparar uma allowlist com os holders de um token ou com quem resgatou um airdrop
            funciona do mesmo jeito, com um detalhe. Endereços Ethereum costumam ser escritos no
            formato de{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-55">checksum EIP-55</Ext>, com
            maiúsculas e minúsculas misturadas, enquanto muitas exportações usam só minúsculas.{" "}
            <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C> e a sua forma em minúsculas são o
            mesmo endereço, mas textos diferentes, então não correspondem. Converta antes as duas
            listas para minúsculas com o{" "}
            <ToolLink id="case-converter" locale="pt-BR">
              conversor de maiúsculas e minúsculas
            </ToolLink>
            . Para verificar ou gerar a forma com checksum de um único endereço, use a{" "}
            <ToolLink id="address-checksum" locale="pt-BR">
              ferramenta de checksum de endereço
            </ToolLink>
            .
          </P>
        </SubSection>
      </Section>

      <Section title="Dicas para resultados limpos">
        <Table
          caption="Problemas comuns e soluções"
          head={["Problema", "Solução"]}
          rows={[
            [
              "O mesmo item com maiúsculas e minúsculas diferentes",
              <>
                <ToolLink id="case-converter" locale="pt-BR">
                  Padronize as maiúsculas e minúsculas
                </ToolLink>{" "}
                das duas listas antes
              </>,
            ],
            [
              "Lista separada por vírgulas em uma única linha",
              "Troque antes cada vírgula por uma quebra de linha no seu editor; uma linha inteira conta como um item",
            ],
            [
              "Resultados necessários em ordem alfabética",
              <>
                Cole o resultado no{" "}
                <ToolLink id="line-sorter" locale="pt-BR">
                  ordenador de linhas
                </ToolLink>
              </>,
            ],
            [
              "Duplicatas dentro de uma mesma lista",
              <>
                Os resultados já vêm sem duplicatas; para limpar uma única lista, use{" "}
                <ToolLink id="remove-duplicates" locale="pt-BR">
                  remover duplicatas
                </ToolLink>
              </>,
            ],
          ]}
        />
        <P>
          Só os espaços nas pontas de uma linha são removidos. Os espaços dentro de um item
          continuam contando, então <C>New  York</C> com dois espaços não corresponde a{" "}
          <C>New York</C>.
        </P>
      </Section>

      <Section title="Comparar listas vs comparar textos">
        <P>
          A comparação de listas ignora a ordem e a posição: ela só verifica se um item existe na
          outra lista. É isso que você quer para conjuntos de coisas como e-mails, IDs ou
          endereços. Quando a ordem importa, por exemplo em duas versões de um documento, de um
          contrato ou de um arquivo de configuração, use a{" "}
          <ToolLink id="text-comparer" locale="pt-BR">
            ferramenta para comparar textos em que a ordem importa
          </ToolLink>
          , que destaca no lugar as palavras ou os caracteres adicionados e removidos.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como comparar duas listas e encontrar as diferenças?",
      answer:
        "Cole cada lista na sua caixa, um item por linha, e clique em Comparar listas. Apenas na lista 1 e Apenas na lista 2 mostram os itens que faltam na outra lista, cada um com uma contagem e um botão de copiar.",
    },
    {
      question: "Como encontrar os itens que estão nas duas listas?",
      answer:
        "Depois de clicar em Comparar listas, o resultado Em ambas as listas mostra todos os itens que aparecem nas duas listas, uma vez cada, na ordem da lista 1. Essa é a interseção das duas listas.",
    },
    {
      question: "A comparação diferencia maiúsculas de minúsculas?",
      answer:
        "Sim. Os itens precisam corresponder exatamente, então Apple e apple são diferentes. Se maiúsculas e minúsculas não devem importar, converta antes as duas listas para o mesmo formato com o conversor de maiúsculas e minúsculas.",
    },
    {
      question: "Posso comparar listas separadas por vírgulas?",
      answer:
        "Não diretamente: cada linha é um item, então uma linha separada por vírgulas é tratada como um único item. Troque antes as vírgulas por quebras de linha, por exemplo com localizar e substituir no seu editor.",
    },
    {
      question: "Como comparar duas colunas do Excel online?",
      answer:
        "Copie uma coluna do Excel ou do Google Sheets e cole-a em Lista 1, depois cole a outra coluna em Lista 2 e clique em Comparar listas. Cada célula vira uma linha; copie uma coluna de cada vez, porque uma linha com várias colunas é tratada como um único item.",
    },
    {
      question: "As duplicatas são removidas?",
      answer:
        "Sim, nos resultados. Se um item aparece várias vezes em uma lista, ele é listado uma vez no resultado a que pertence. A sua entrada não é alterada.",
    },
  ],
};
