import type { ToolGuide } from "@/guides/types";
import { C, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { wordFrequencySample } from "@/guides/en/word-frequency";

// The sample text and every count and percentage below are asserted in
// src/tools/__tests__/word-frequency-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Contador de frequência de palavras",
  features: [
    "Conta quantas vezes cada palavra aparece, enquanto você digita",
    "Lista ordenada com contagens, porcentagens e barras",
    "Filtro opcional para 119 stop words comuns do inglês",
    "Não diferencia maiúsculas de minúsculas por padrão, com opção para diferenciar",
    "Filtro de comprimento mínimo da palavra",
    "Funciona com letras acentuadas e qualquer sistema de escrita",
    "Mostra das 1 às 500 palavras mais frequentes",
  ],
  body: (
    <>
      <Section title="Conte a frequência de palavras">
        <P>
          Cole o texto em <strong>Entrada de texto</strong>. As contagens se atualizam enquanto
          você digita. Duas caixas mostram <strong>Total de palavras</strong> e{" "}
          <strong>Palavras únicas</strong>, e a lista <strong>Frequência de palavras</strong>{" "}
          ordena as palavras da mais comum para a menos comum, cada uma com sua contagem, sua
          fatia do total e uma barra proporcional à palavra mais frequente.
        </P>
        <P>Quatro configurações moldam o resultado:</P>
        <List>
          <Item>
            <strong>Mostrar as N palavras mais frequentes</strong>: quantas linhas listar, 25 por
            padrão, até 500. Os totais acima sempre cobrem todas as palavras.
          </Item>
          <Item>
            <strong>Comprimento mínimo da palavra</strong>: ignora palavras mais curtas que isso,
            1 por padrão.
          </Item>
          <Item>
            <strong>Ignorar palavras comuns (the, and, is, etc.)</strong>, ativada por padrão:
            deixa de fora 119 stop words comuns do inglês.
          </Item>
          <Item>
            <strong>Diferenciar maiúsculas de minúsculas</strong>, desativada por padrão: quando
            desativada, <C>Cat</C> e <C>cat</C> são contadas juntas e listadas em minúsculas.
            Quando ativada, são contadas separadamente e listadas como foram escritas.
          </Item>
        </List>
      </Section>

      <Section title="Um exemplo prático">
        <Pre label="Texto">{wordFrequencySample}</Pre>
        <P>Com as configurações padrão, isso resulta em 16 palavras no total e 12 palavras únicas:</P>
        <Table
          caption="Palavras mais frequentes com as configurações padrão"
          head={["Posição", "Palavra", "Contagem", "Fatia"]}
          rows={[
            ["1", <C key="w">cat</C>, "2", "12.5%"],
            ["2", <C key="w">hat</C>, "2", "12.5%"],
            ["3", <C key="w">cats</C>, "2", "12.5%"],
            ["4", <C key="w">42</C>, "2", "12.5%"],
            ["5", <C key="w">sat</C>, "1", "6.3%"],
            ["6", <C key="w">mat</C>, "1", "6.3%"],
            ["7", <C key="w">cat&apos;s</C>, "1", "6.3%"],
          ]}
        />
        <P>Isso mostra algumas coisas sobre como as palavras são contadas:</P>
        <List>
          <Item>
            <strong>As porcentagens são sobre as palavras contadas.</strong> As stop words são
            removidas primeiro, então 2 de 16 dá 12,5%. Desmarque a opção de stop words e{" "}
            <C>the</C> passa para o primeiro lugar com 5 de 26 palavras, 19,2%.
          </Item>
          <Item>
            <strong>Empates mantêm a ordem da primeira aparição.</strong> <C>cat</C>,{" "}
            <C>hat</C>, <C>cats</C> e <C>42</C> aparecem duas vezes cada e são listadas na ordem
            em que aparecem pela primeira vez.
          </Item>
          <Item>
            <strong>Não há stemming.</strong> <C>cat</C>, <C>cats</C> e <C>cat&apos;s</C> são três
            palavras diferentes, assim como <C>hat</C> e <C>hats</C>.
          </Item>
          <Item>
            <strong>Números contam como palavras</strong>, então <C>42</C> aparece na lista.
            Aumente o Comprimento mínimo da palavra para 4 e só restam <C>cats</C> (2),{" "}
            <C>cat&apos;s</C>, <C>cat-lovers</C>, <C>rule</C> e <C>hats</C>: 6 palavras, 5
            únicas.
          </Item>
        </List>
      </Section>

      <Section title="Como as palavras são separadas">
        <P>
          As palavras são encontradas com a segmentação de palavras do Unicode, as mesmas regras
          que os navegadores usam para selecionar uma palavra com clique duplo. Letras e dígitos
          de qualquer sistema de escrita fazem parte de uma palavra, e o resto é separador. Como
          resultado:
        </P>
        <List>
          <Item>
            Contrações e possessivos ficam inteiros: <C>cat&apos;s</C>, <C>don&apos;t</C>.
          </Item>
          <Item>
            Palavras compostas com hífen ficam inteiras: <C>Cat-lovers</C> é uma palavra, listada
            como <C>cat-lovers</C>.
          </Item>
          <Item>
            Pontuação como vírgulas, pontos, dois-pontos e aspas duplas nunca fica grudada em uma
            palavra.
          </Item>
          <Item>
            <strong>Letras acentuadas e outros sistemas de escrita fazem parte da palavra.</strong>{" "}
            <C>Café naïve résumé café</C> resulta em <C>café</C> (2), <C>naïve</C> e{" "}
            <C>résumé</C>, e <C>Привет мир, привет</C> resulta em <C>привет</C> (2) e <C>мир</C>.
            Um acento digitado como marca combinante separada conta como a mesma palavra que a
            letra pré-composta.
          </Item>
        </List>
      </Section>

      <Section title="Stop words e maiúsculas/minúsculas">
        <P>
          Stop words são palavras curtas e frequentes, como artigos, pronomes, preposições e
          verbos auxiliares (<C>the</C>, <C>and</C>, <C>is</C>, <C>of</C>, <C>you</C>,{" "}
          <C>would</C>). Filtrá-las faz as palavras que definem o assunto do texto subirem para o
          topo, o que geralmente é o que você quer em verificações de palavras-chave e análise de
          conteúdo. A lista é apenas em inglês.
        </P>
        <P>
          As stop words são identificadas sem considerar maiúsculas e minúsculas, mesmo com{" "}
          <strong>Diferenciar maiúsculas de minúsculas</strong> ativada, então um <C>The</C>{" "}
          maiúsculo no início de uma frase é filtrado como <C>the</C>. No exemplo acima, o modo
          que diferencia maiúsculas de minúsculas continua contando 16 palavras, 12 únicas; a
          única diferença é que <C>Cat-lovers</C> mantém a maiúscula. Ative essa opção quando
          precisar distinguir nomes ou siglas de palavras comuns.
        </P>
      </Section>

      <Section title="Para que usar">
        <List>
          <Item>Encontrar palavras usadas em excesso em um rascunho, um README ou notas de versão.</Item>
          <Item>Verificar quais termos uma landing page ou um artigo realmente enfatiza.</Item>
          <Item>
            Encontrar os valores mais comuns em uma coluna colada, como códigos de status, tags ou
            nomes de eventos.
          </Item>
        </List>
        <P>
          Tudo roda no seu navegador enquanto você digita; o texto não é enviado para lugar
          nenhum nem armazenado.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            <ToolLink id="text-analyzer" locale="pt-BR">Analisador de texto</ToolLink> para
            contar caracteres, palavras, frases e linhas.
          </Item>
          <Item>
            <ToolLink id="remove-duplicates" locale="pt-BR">Remova linhas duplicadas</ToolLink>{" "}
            para obter os valores distintos de uma lista.
          </Item>
          <Item>
            <ToolLink id="line-sorter" locale="pt-BR">Ordene as linhas</ToolLink> de A a Z ou de Z
            a A.
          </Item>
          <Item>
            <ToolLink id="case-converter" locale="pt-BR">Converta a capitalização do texto</ToolLink>{" "}
            antes de contar, se quiser contagens que diferenciem maiúsculas de minúsculas em um
            texto com capitalização consistente.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como conto quantas vezes cada palavra aparece?",
      answer:
        "Cole o texto na entrada. A ferramenta lista cada palavra com sua contagem e sua porcentagem do total, da mais frequente para a menos frequente, e se atualiza enquanto você digita.",
    },
    {
      question: "O que são stop words?",
      answer:
        "Stop words são palavras muito comuns, como the, and, is e of. Com Ignorar palavras comuns ativada, 119 stop words do inglês ficam fora das contagens e das porcentagens, para que as palavras relevantes se destaquem.",
    },
    {
      question: "cat e cats são contadas como a mesma palavra?",
      answer:
        "Não. A ferramenta não faz stemming das palavras, então formas no singular e no plural, possessivos como cat's e outras variantes são contados separadamente.",
    },
    {
      question: "O contador de palavras funciona com letras acentuadas?",
      answer:
        "Sim. As palavras são encontradas com a segmentação de palavras do Unicode, então café, naïve e palavras em cirílico, grego ou outros sistemas de escrita são contadas inteiras. A lista de stop words é apenas em inglês.",
    },
  ],
};
