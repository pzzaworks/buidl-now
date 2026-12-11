import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every sorted output below is asserted in src/tools/__tests__/line-sorter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Ordenador de linhas: ordene linhas em ordem alfabética e remova duplicatas",
  features: [
    "Ordene linhas em ordem crescente (A a Z) ou decrescente (Z a A)",
    "Comparação com ou sem diferenciação de maiúsculas e minúsculas",
    "Remova linhas duplicadas, mantendo a primeira ocorrência",
    "Remova linhas vazias e linhas só com espaços em branco",
    "Copie o resultado ordenado com um clique",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Ordene uma lista de linhas">
        <P>
          Cole a sua lista em <strong>Texto de entrada (um item por linha)</strong>, escolha uma{" "}
          <strong>Ordem de classificação</strong>, ajuste as três opções e clique em{" "}
          <strong>Classificar linhas</strong>. O resultado aparece em{" "}
          <strong>Saída classificada</strong>, com um botão de copiar. Nada acontece até você
          clicar no botão, então você pode mudar as opções e ordenar de novo quantas vezes quiser.{" "}
          <strong>Redefinir</strong> limpa a entrada e a saída.
        </P>
        <List>
          <Item>
            <strong>Crescente (A → Z)</strong> ou <strong>Decrescente (Z → A)</strong> define o
            sentido. Crescente vem selecionado quando a página abre.
          </Item>
          <Item>
            <strong>Diferenciar maiúsculas de minúsculas</strong> (desligado por padrão) decide se{" "}
            <C>Apple</C> e <C>apple</C> contam como o mesmo texto, tanto para ordenar quanto para
            remover duplicatas.
          </Item>
          <Item>
            <strong>Remover duplicatas</strong> (desligado por padrão) mantém só a primeira
            ocorrência de cada linha.
          </Item>
          <Item>
            <strong>Remover linhas vazias</strong> (ligado por padrão) descarta linhas em branco e
            linhas que contêm apenas espaços ou tabulações.
          </Item>
        </List>
        <P>
          Os passos sempre rodam na mesma ordem: primeiro as linhas vazias são removidas, depois
          as duplicatas, e só então as linhas restantes são ordenadas.
        </P>
      </Section>

      <Section title="Como as opções mudam o resultado">
        <P>Os quatro resultados abaixo partem das mesmas seis linhas, uma delas em branco:</P>
        <Pre label="Entrada">{`banana
Apple
cherry

apple
Banana`}</Pre>
        <Table
          caption="Saída classificada para cada combinação de opções"
          head={["Opções", "Saída classificada"]}
          rows={[
            [
              "Padrão (crescente, sem diferenciar maiúsculas de minúsculas)",
              <C key="o">Apple, apple, banana, Banana, cherry</C>,
            ],
            ["Remover duplicatas", <C key="o">Apple, banana, cherry</C>],
            [
              "Remover duplicatas + Diferenciar maiúsculas de minúsculas",
              <C key="o">apple, Apple, banana, Banana, cherry</C>,
            ],
            ["Remover duplicatas + Decrescente (Z → A)", <C key="o">cherry, banana, Apple</C>],
          ]}
        />
        <P>
          A saída tem uma linha por item; a tabela os junta com vírgulas só para economizar
          espaço. Vale conhecer alguns detalhes:
        </P>
        <List>
          <Item>
            Com Diferenciar maiúsculas de minúsculas desligado, linhas que diferem só em
            maiúsculas e minúsculas são iguais, então ficam na ordem que tinham na entrada:{" "}
            <C>Apple</C> vinha antes de <C>apple</C>, e <C>banana</C> antes de <C>Banana</C>.
          </Item>
          <Item>
            A remoção de duplicatas mantém a grafia que encontrou primeiro. <C>banana</C> aparece
            antes de <C>Banana</C> na entrada, então a versão em minúsculas é a que fica.
          </Item>
          <Item>
            Com Diferenciar maiúsculas de minúsculas ligado, a linha em minúsculas vem antes da
            linha com inicial maiúscula quando, fora isso, elas são iguais. Essa é a ordem de
            dicionário, e não a ordem ASCII de um comando <C>sort</C> simples, em que todas as
            letras maiúsculas vêm antes de todas as minúsculas.
          </Item>
        </List>
      </Section>

      <Section title="Ordem de classificação e collation">
        <P>
          As linhas são comparadas com o{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/localeCompare">
            String.prototype.localeCompare
          </Ext>{" "}
          do JavaScript, que segue as regras de collation do idioma do seu navegador. Essas regras
          vêm do{" "}
          <Ext href="https://www.unicode.org/reports/tr10/">Unicode Collation Algorithm</Ext>, então
          letras acentuadas ficam junto da letra base (<C>é</C> perto de <C>e</C>), em vez de
          depois de <C>z</C>. Alguns idiomas têm regras próprias, como o sueco, que coloca{" "}
          <C>å</C> depois de <C>z</C>, então a ordem exata de textos em outros idiomas além do
          inglês pode depender da configuração de idioma do navegador.
        </P>
      </Section>

      <Section title="Surpresas comuns">
        <List>
          <Item>
            <strong>Números são ordenados como texto.</strong> A comparação é caractere por
            caractere, então <C>10</C>, <C>9</C>, <C>100</C>, <C>2</C> vira <C>10</C>,{" "}
            <C>100</C>, <C>2</C>, <C>9</C>. Complete os números com zeros à esquerda (<C>002</C>,{" "}
            <C>009</C>, <C>010</C>) se precisar da ordem numérica.
          </Item>
          <Item>
            <strong>Espaços no início contam.</strong> As linhas não são aparadas, e um espaço vem
            antes das letras na ordenação, então <C>{"  zebra"}</C> fica acima de <C>apple</C>.
            Remova a indentação antes se ela não tiver significado.
          </Item>
          <Item>
            <strong>Espaços no final atrapalham a remoção de duplicatas.</strong> <C>apple</C> e{" "}
            <C>{"apple "}</C> (com um espaço no final) são linhas diferentes, então as duas são
            mantidas.
          </Item>
          <Item>
            <strong>Linhas em branco vão para o topo.</strong> Se você desligar Remover linhas
            vazias, uma linha vazia fica antes de tudo na ordem crescente: <C>b</C>, linha em
            branco, <C>a</C> gera uma primeira linha em branco seguida de <C>a</C> e <C>b</C>.
          </Item>
          <Item>
            <strong>Entrada vazia não gera nada.</strong> Ordenar uma caixa vazia não mostra
            nenhuma saída, e o mesmo vale para uma entrada que fica vazia depois que as linhas em
            branco são removidas.
          </Item>
        </List>
      </Section>

      <Section title="Ferramentas de texto relacionadas">
        <List>
          <Item>
            Para descobrir quais linhas aparecem em uma lista e não em outra, use o{" "}
            <ToolLink id="list-comparer" locale="pt-BR">
              comparador de listas
            </ToolLink>
            .
          </Item>
          <Item>
            Para ver o que mudou entre duas versões de um arquivo, use o{" "}
            <ToolLink id="text-comparer" locale="pt-BR">
              comparador de textos
            </ToolLink>{" "}
            ou o{" "}
            <ToolLink id="diff-viewer" locale="pt-BR">
              visualizador de diff
            </ToolLink>
            . Ordenar os dois lados antes esconde mudanças que são só de ordem.
          </Item>
          <Item>
            Para contar quantas vezes cada palavra aparece em um texto, use o{" "}
            <ToolLink id="word-frequency" locale="pt-BR">
              contador de frequência de palavras
            </ToolLink>
            .
          </Item>
          <Item>
            Para padronizar maiúsculas e minúsculas antes de ordenar, passe as linhas pelo{" "}
            <ToolLink id="case-converter" locale="pt-BR">
              conversor de capitalização
            </ToolLink>
            .
          </Item>
        </List>
      </Section>

      <Section title="Privado por padrão">
        <P>
          A ordenação, a remoção de duplicatas e a remoção de linhas em branco acontecem no seu
          navegador. A ferramenta não envia a sua lista para lugar nenhum e não a armazena, então
          pode ser usada com listas de endereços de e-mail, hostnames ou endereços de carteira,
          desde que você confie no dispositivo que está usando.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como ordeno linhas em ordem alfabética?",
      answer:
        "Cole o seu texto com um item por linha, deixe Crescente (A → Z) selecionado e clique em Classificar linhas. Escolha Decrescente (Z → A) para a ordem inversa. O resultado aparece em Saída classificada, com um botão de copiar.",
    },
    {
      question: "Como removo linhas duplicadas?",
      answer:
        "Marque Remover duplicatas antes de clicar em Classificar linhas. A primeira ocorrência de cada linha é mantida. Com Diferenciar maiúsculas de minúsculas desligado, linhas que diferem só em maiúsculas e minúsculas contam como duplicatas.",
    },
    {
      question: "Por que 10 vem antes de 2?",
      answer:
        "O ordenador compara as linhas como texto, caractere por caractere, e o caractere 1 vem antes do 2. Para ordenar números pelo valor com esta ferramenta, complete-os com zeros à esquerda para que todos tenham o mesmo tamanho.",
    },
    {
      question: "Por que duas linhas que parecem iguais foram mantidas?",
      answer:
        "As linhas são comparadas exatamente como foram escritas, então um espaço no final, uma tabulação ou outro tipo de espaço as torna diferentes. Com Diferenciar maiúsculas de minúsculas ligado, uma diferença de maiúsculas e minúsculas também mantém as duas linhas.",
    },
  ],
};
