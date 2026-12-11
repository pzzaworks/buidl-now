import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every statistic below is asserted in src/tools/__tests__/text-analyzer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Analisador de texto: contagem de palavras, de caracteres e tempo de leitura",
  features: [
    "Contagem de caracteres com e sem espaços em branco",
    "Contagem de linhas e parágrafos",
    "Contagem total de palavras e de palavras únicas",
    "Comprimento médio das palavras e das frases",
    "Razão type-token (variedade de vocabulário)",
    "Conta palavras em qualquer idioma, incluindo letras acentuadas e textos sem espaços",
    "Palavra mais longa e mais curta",
    "Tempo de leitura a 200 palavras por minuto",
    "As 15 letras e dígitos mais frequentes",
    "Atualiza enquanto você digita, no seu navegador",
  ],
  body: (
    <>
      <Section title="Analise um texto">
        <P>
          Digite ou cole em <strong>Digite o texto para analisar</strong>. As estatísticas
          aparecem abaixo da caixa assim que houver algum texto e se atualizam a cada tecla; não
          há botão para clicar. Elas são agrupadas em três blocos:
        </P>
        <List>
          <Item>
            <strong>Contagens básicas</strong>: Caracteres, Caracteres (sem espaços), Linhas e
            Parágrafos.
          </Item>
          <Item>
            <strong>Estatísticas de palavras</strong>: Total de palavras, Palavras únicas,
            Comprimento médio das palavras, Razão type-token, Palavra mais longa, Palavra mais
            curta, Comprimento médio das frases e Tempo de leitura.
          </Item>
          <Item>
            <strong>Distribuição de frequência de caracteres</strong>: as 15 letras e dígitos mais
            comuns, cada um com uma barra, sua contagem e sua parcela entre todas as letras e
            dígitos.
          </Item>
        </List>
        <P>Veja o que a ferramenta informa para um texto curto de dois parágrafos:</P>
        <Pre label="Digite o texto para analisar">{`The quick brown fox jumps over the lazy dog. The dog sleeps!

A second paragraph.`}</Pre>
        <Table
          caption="Estatísticas do texto de exemplo"
          head={["Métrica", "Valor"]}
          rows={[
            ["Caracteres", "81"],
            ["Caracteres (sem espaços)", "66"],
            ["Linhas", "3"],
            ["Parágrafos", "2"],
            ["Total de palavras", "15"],
            ["Palavras únicas", "12"],
            ["Comprimento médio das palavras", "4.20"],
            ["Razão type-token", "80.0%"],
            ["Palavra mais longa", "paragraph (9 caracteres)"],
            ["Palavra mais curta", "a (1 caractere)"],
            ["Comprimento médio das frases", "5.0 palavras"],
            ["Tempo de leitura", "1 minuto"],
            ["Letras mais frequentes", "e 7 (11.1%), o 6 (9.5%), a 5 (7.9%)"],
          ]}
        />
      </Section>

      <Section title="Como cada número é contado">
        <Table
          caption="Regras de contagem"
          head={["Métrica", "Regra"]}
          rows={[
            ["Caracteres", "Cada caractere como você o vê, incluindo espaços e quebras de linha; um emoji conta como 1"],
            ["Caracteres (sem espaços)", "Caracteres menos espaços, tabulações e quebras de linha"],
            ["Linhas", "Quebras de linha mais um, então uma quebra de linha no final acrescenta uma linha vazia"],
            ["Parágrafos", "Blocos separados por pelo menos uma linha vazia"],
            ["Palavras", "Segmentação de palavras Unicode: letras e dígitos em qualquer sistema de escrita, com apóstrofos, hífens e pontos decimais mantidos dentro da palavra"],
            ["Palavras únicas", "Palavras distintas, ignorando maiúsculas e minúsculas: The e the são uma palavra só"],
            ["Frases", "Segmentação de frases Unicode, então 3.14, e.g. e títulos como Mr. e Dr. não encerram uma frase"],
            ["Tempo de leitura", "Total de palavras dividido por 200, arredondado para cima em minutos inteiros"],
            ["Frequência de caracteres", "Letras e dígitos em qualquer sistema de escrita, sem diferenciar maiúsculas e minúsculas, os 15 primeiros"],
          ]}
        />
        <P>
          A <strong>Razão type-token</strong> é o número de palavras únicas (types) dividido pelo
          número total de palavras (tokens), em porcentagem. É uma medida simples de{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lexical_diversity">diversidade lexical</Ext>, e
          não é o mesmo que{" "}
          <Ext href="https://en.wikipedia.org/wiki/Lexical_density">densidade lexical</Ext>, que
          conta as palavras de conteúdo (substantivos, verbos, adjetivos) em relação a todas as
          palavras. A razão cai à medida que o texto fica mais longo, porque palavras comuns se
          repetem: 201 cópias da mesma palavra dão 0,5%. Compare-a apenas entre textos de tamanho
          parecido.
        </P>
      </Section>

      <Section title="Palavras, frases e caracteres em qualquer idioma">
        <P>
          Palavras e frases são identificadas com as regras de{" "}
          <Ext href="https://www.unicode.org/reports/tr29/">segmentação de texto Unicode</Ext>{" "}
          que os navegadores usam para selecionar palavras e quebrar linhas, por meio do{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
            Intl.Segmenter
          </Ext>
          . Os caracteres são contados do mesmo jeito, como os caracteres que um leitor vê. Alguns
          exemplos:
        </P>
        <Table
          caption="Como entradas comuns são contadas"
          head={["Entrada", "Resultado", "Por quê"]}
          rows={[
            [<C key="i">{"don't e-mail"}</C>, "Total de palavras 2, Palavra mais longa e-mail", "Apóstrofos e hífens dentro de uma palavra a mantêm inteira"],
            [<C key="i">café</C>, "Total de palavras 1, Palavra mais longa café (4 caracteres)", "Letras acentuadas são letras, digitadas pré-compostas ou com acento combinante"],
            [<C key="i">Привет мир</C>, "Total de palavras 2, Tempo de leitura 1 minuto", "Qualquer sistema de escrita conta"],
            [<C key="i">你好世界，我是学生</C>, "Total de palavras 4", "Chinês, japonês e tailandês são divididos em palavras sem espaços"],
            [<C key="i">Pi is 3.14 e.g. here</C>, "Total de palavras 5, Comprimento médio das frases 5.0 palavras", "Um ponto decimal ou uma abreviação não encerra uma frase"],
            [<C key="i">Mr. Smith met Dr. Jones. They talked.</C>, "Total de palavras 7, Comprimento médio das frases 3.5 palavras", "Títulos como Mr. e Dr. não encerram uma frase"],
            [<C key="i">😀 👍🏽</C>, "Caracteres 3, Caracteres (sem espaços) 2", "Um emoji, mesmo com tom de pele, é um caractere"],
            [<C key="i">{"one\\ntwo\\n"}</C>, "Linhas 3", "A quebra de linha no final inicia uma terceira linha"],
          ]}
        />
        <P>
          Como os caracteres são contados do jeito que aparecem na tela, os números podem ser
          menores que o{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/length">
            String length
          </Ext>{" "}
          do JavaScript ou um limite <C>maxlength</C> do HTML, que contam unidades de código
          UTF-16, em que um emoji ocupa 2 ou mais. A detecção de frases conhece as abreviações
          comuns do inglês; uma abreviação incomum seguida de letra maiúscula ainda pode iniciar
          uma nova frase.
        </P>
      </Section>

      <Section title="Tempo de leitura">
        <P>
          O tempo de leitura considera 200 palavras por minuto e sempre arredonda para cima, então
          de 1 a 200 palavras mostram <strong>1 minuto</strong> e 201 palavras mostram{" "}
          <strong>2 minutos</strong>. Um texto sem palavras contáveis mostra{" "}
          <strong>0 minutos</strong>. Leitores adultos de inglês normalmente leem não ficção um
          pouco mais rápido que 200 palavras por minuto, então trate o número como uma estimativa
          conservadora para um post de blog ou um README, e não como uma medição.
        </P>
      </Section>

      <Section title="Ferramentas de texto relacionadas">
        <List>
          <Item>
            Para uma tabela completa de quantas vezes cada palavra aparece, use a{" "}
            <ToolLink id="word-frequency" locale="pt-BR">frequência de palavras</ToolLink>.
          </Item>
          <Item>
            Para cortar um texto em um limite de caracteres, use o{" "}
            <ToolLink id="string-truncator" locale="pt-BR">truncador de strings</ToolLink>.
          </Item>
          <Item>
            Para ordenar uma lista ou remover duplicatas, use o{" "}
            <ToolLink id="line-sorter" locale="pt-BR">ordenador de linhas</ToolLink>.
          </Item>
          <Item>
            Para preencher um layout com texto de exemplo de tamanho conhecido, use o{" "}
            <ToolLink id="lorem-ipsum" locale="pt-BR">gerador de Lorem Ipsum</ToolLink>.
          </Item>
          <Item>
            Para comparar dois rascunhos, use o{" "}
            <ToolLink id="text-comparer" locale="pt-BR">comparador de textos</ToolLink>.
          </Item>
        </List>
      </Section>

      <Section title="Privado por padrão">
        <P>
          Toda a contagem acontece no seu navegador enquanto você digita. A ferramenta não faz
          nenhuma requisição de rede com o seu texto e não o armazena, então rascunhos, contratos
          e documentos internos ficam no seu dispositivo.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como conto as palavras e os caracteres de um texto?",
      answer:
        "Cole o texto em Digite o texto para analisar. Caracteres, Caracteres (sem espaços), Linhas, Parágrafos e Total de palavras aparecem na hora abaixo da caixa e se atualizam enquanto você edita.",
    },
    {
      question: "Como o tempo de leitura é calculado?",
      answer:
        "A contagem total de palavras é dividida por 200 palavras por minuto e arredondada para cima em um minuto inteiro, então qualquer texto de 1 a 200 palavras é lido em 1 minuto.",
    },
    {
      question: "O que é a razão type-token?",
      answer:
        "É o número de palavras únicas dividido pelo número total de palavras, mostrado em porcentagem, uma medida da variedade de vocabulário. Ela cai à medida que o texto fica mais longo, então compare-a apenas entre textos de tamanho parecido.",
    },
    {
      question: "Por que minha contagem de palavras é diferente da do meu editor de texto?",
      answer:
        "Esta ferramenta usa a segmentação de palavras Unicode em vez de dividir nos espaços, então pontuação, travessões e símbolos isolados não são palavras, enquanto don't e e-mail contam como uma palavra cada. Textos em chinês e japonês são divididos em palavras de dicionário, enquanto alguns editores de texto contam cada caractere como uma palavra.",
    },
    {
      question: "Como os emoji são contados?",
      answer:
        "Como um caractere cada. A ferramenta conta os caracteres que você vê (grapheme clusters), então um emoji, uma bandeira ou um emoji com tom de pele conta uma vez, mesmo que o String length do JavaScript o conte como dois ou mais.",
    },
  ],
};
