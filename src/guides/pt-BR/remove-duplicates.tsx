import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input, output and count below is asserted in
// src/tools/__tests__/remove-duplicates-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Remova linhas duplicadas de uma lista",
  features: [
    "Remove linhas repetidas e mantém a primeira ocorrência",
    "Ordem original das linhas preservada",
    "Não diferencia maiúsculas de minúsculas por padrão, com a opção Diferenciar maiúsculas de minúsculas",
    "Contagem de linhas originais, linhas únicas e duplicatas removidas",
    "Copie o resultado com um clique",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Remova linhas duplicadas">
        <P>
          Cole sua lista em <strong>Texto de entrada (uma linha por item)</strong> e clique em{" "}
          <strong>Remover duplicatas</strong>. Cada linha é um item. A ferramenta percorre as
          linhas de cima para baixo, mantém uma linha na primeira vez que a encontra e descarta
          todas as cópias seguintes. Nada é ordenado, então o resultado mantém a ordem da sua
          lista original.
        </P>
        <P>
          Acima do resultado aparecem três contagens: <strong>Linhas originais</strong>,{" "}
          <strong>Linhas únicas</strong> e <strong>Duplicatas removidas</strong>. A lista limpa
          aparece em <strong>Saída (duplicatas removidas)</strong> com um botão de copiar.{" "}
          <strong>Redefinir</strong> limpa os dois campos.
        </P>
        <Pre label="Entrada">{`
apple
banana
Apple
cherry
banana
apple
`}</Pre>
        <Pre label="Saída (padrão, sem diferenciar maiúsculas de minúsculas)">{`
apple
banana
cherry
`}</Pre>
        <P>
          Aqui as contagens mostram 6 linhas originais, 3 linhas únicas e 3 duplicatas removidas.
          Repare que <C>Apple</C> na linha 3 é descartada porque <C>apple</C> veio antes: quando
          duas linhas diferem apenas em maiúsculas e minúsculas, a grafia da primeira vence.
        </P>
      </Section>

      <Section title="Diferenciar maiúsculas de minúsculas ou não">
        <P>
          Por padrão, a comparação ignora maiúsculas e minúsculas, então <C>Apple</C>,{" "}
          <C>apple</C> e <C>APPLE</C> contam como o mesmo item. Marque{" "}
          <strong>Diferenciar maiúsculas de minúsculas</strong> para tratá-las como linhas
          diferentes. Mudar a opção limpa o resultado atual, então clique no botão de novo depois.
        </P>
        <Table
          caption="A mesma entrada com e sem Diferenciar maiúsculas de minúsculas"
          head={["Modo", "Saída", "Originais", "Únicas", "Removidas"]}
          rows={[
            ["Padrão", <C key="o">apple, banana, cherry</C>, "6", "3", "3"],
            ["Diferenciar maiúsculas de minúsculas", <C key="o">apple, banana, Apple, cherry</C>, "6", "4", "2"],
          ]}
        />
        <P>
          Ignorar maiúsculas e minúsculas usa o{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/toLowerCase">
            toLowerCase()
          </Ext>{" "}
          do JavaScript em cada linha antes de comparar. É um mapeamento simples para minúsculas,
          não um case folding Unicode completo, então alguns pares que as pessoas leem como iguais
          continuam separados: <C>Straße</C> e <C>STRASSE</C> são duas linhas diferentes, assim
          como os turcos <C>İstanbul</C> e <C>istanbul</C>.
        </P>
      </Section>

      <Section title="O que conta como duplicata">
        <P>
          Fora a opção de maiúsculas e minúsculas, duas linhas precisam ser idênticas caractere
          por caractere. A surpresa mais comum são os espaços em branco:
        </P>
        <List>
          <Item>
            <strong>Espaços no início e no fim contam.</strong> <C>apple</C>,{" "}
            <C>{"apple "}</C> (com um espaço no fim) e <C>{" apple"}</C> (com um espaço no início)
            são três linhas diferentes, então nada é removido. Limpe a lista antes com o{" "}
            <ToolLink id="whitespace-remover" locale="pt-BR">removedor de espaços em branco</ToolLink>{" "}
            clicando em Aparar linhas, e depois remova as duplicatas.
          </Item>
          <Item>
            <strong>Linhas em branco também são linhas.</strong> A primeira linha vazia é mantida
            e as linhas vazias seguintes são removidas como qualquer outra repetição. A entrada{" "}
            <C>a</C>, vazia, <C>b</C>, vazia, <C>c</C> resulta em <C>a</C>, vazia, <C>b</C>,{" "}
            <C>c</C>: 5 linhas originais, 4 únicas, 1 removida.
          </Item>
          <Item>
            <strong>Só linhas inteiras são comparadas.</strong> Vírgulas, tabulações e outros
            separadores dentro de uma linha fazem parte da linha. Para remover duplicatas de uma
            lista separada por vírgulas, coloque antes um item por linha.
          </Item>
        </List>
      </Section>

      <Section title="O mesmo trabalho no código">
        <P>
          Quando a lista está em um arquivo ou script, estes comandos mantêm a primeira
          ocorrência e a ordem original, como esta ferramenta:
        </P>
        <Pre label="JavaScript / TypeScript">{`
const unique = [...new Set(text.split("\\n"))].join("\\n");
`}</Pre>
        <Pre label="Shell (awk)">{`
awk '!seen[$0]++' list.txt            # case-sensitive
awk '!seen[tolower($0)]++' list.txt   # ignore case
`}</Pre>
        <P>
          O <C>sort -u</C> também remove duplicatas, mas ainda ordena as linhas, e o <C>uniq</C>{" "}
          sozinho só remove repetições que estão lado a lado.
        </P>
      </Section>

      <Section title="Privado por padrão">
        <P>
          As linhas são comparadas no seu navegador. A ferramenta não faz nenhuma requisição de
          rede com o seu texto e não o armazena, então serve bem para listas de e-mails, listas de
          endereços de carteira ou linhas de log que você prefere não enviar.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            <ToolLink id="line-sorter" locale="pt-BR">Ordene as linhas</ToolLink> de A a Z ou de
            Z a A quando a lista já estiver sem duplicatas.
          </Item>
          <Item>
            <ToolLink id="list-comparer" locale="pt-BR">Compare duas listas</ToolLink> para
            encontrar itens que estão em uma lista, mas não na outra.
          </Item>
          <Item>
            <ToolLink id="word-frequency" locale="pt-BR">Conte a frequência de palavras</ToolLink>{" "}
            quando quiser saber quantas vezes cada item se repete, e não só remover as repetições.
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="pt-BR">Compare dois textos</ToolLink> linha por
            linha para ver o que mudou.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como removo linhas duplicadas de uma lista?",
      answer:
        "Cole a lista com um item por linha e clique em Remover duplicatas. A ferramenta mantém a primeira ocorrência de cada linha, remove as cópias seguintes e mantém a ordem original.",
    },
    {
      question: "A comparação diferencia maiúsculas de minúsculas?",
      answer:
        "Não por padrão: Apple e apple contam como a mesma linha, e a primeira grafia é mantida. Marque Diferenciar maiúsculas de minúsculas para tratar linhas que diferem apenas em maiúsculas e minúsculas como itens diferentes.",
    },
    {
      question: "Por que algumas duplicatas não são removidas?",
      answer:
        "As linhas precisam ser idênticas caractere por caractere, então um espaço no fim ou no início torna duas linhas diferentes. Apare as linhas antes com um removedor de espaços em branco e depois remova as duplicatas de novo.",
    },
    {
      question: "Remover duplicatas muda a ordem das minhas linhas?",
      answer:
        "Não. As linhas ficam na ordem original e só as repetições seguintes são removidas. Ordene o resultado separadamente se precisar dele ordenado.",
    },
  ],
};
