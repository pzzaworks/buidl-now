import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every truncated string and length below is asserted in
// src/tools/__tests__/string-truncator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Truncador de strings: encurte textos com reticências",
  features: [
    "Trunque texto até um comprimento máximo, reticências incluídas",
    "Reticências no fim, no meio ou no início",
    "Limites de palavras opcionais, para que as palavras não sejam cortadas ao meio",
    "Caracteres de reticências personalizados, como …",
    "Comprimento da entrada e da saída exibido ao vivo, com emoji contado como um caractere",
    "Copie o resultado com um clique",
  ],
  body: (
    <>
      <Section title="Trunque uma string">
        <P>
          Cole o texto em <strong>Entrada de texto</strong> e defina o{" "}
          <strong>Comprimento máximo</strong> (50 por padrão). O resultado aparece em{" "}
          <strong>Texto truncado</strong> enquanto você digita, e uma linha acima das opções
          mostra o comprimento da entrada e o da saída em caracteres. Um texto que já cabe é
          devolvido sem alterações.
        </P>
        <P>As outras configurações:</P>
        <List>
          <Item>
            <strong>Caractere(s) de reticências</strong>: o que marca o corte, <C>...</C> por
            padrão. Você pode usar o caractere único <C>…</C> (U+2026) para economizar dois
            caracteres, ou qualquer outro marcador. Um campo vazio volta para <C>...</C>.
          </Item>
          <Item>
            <strong>Posição das reticências</strong>: <strong>Fim</strong> mantém o começo,{" "}
            <strong>Início</strong> mantém o final, e <strong>Meio</strong> mantém as duas pontas.
          </Item>
          <Item>
            <strong>Respeitar limites de palavras (evitar cortar palavras)</strong>, ligado por
            padrão, move o corte para um espaço para que nenhuma palavra seja dividida.
          </Item>
        </List>
        <P>
          As reticências contam para o limite, então um Comprimento máximo de 20 sempre gera no
          máximo 20 caracteres, marcador incluído. <strong>Redefinir</strong> limpa o texto e
          restaura todos os padrões.
        </P>
      </Section>

      <Section title="Fim, meio e início comparados">
        <P>
          Todas as linhas abaixo encurtam <C>The quick brown fox jumps over the lazy dog</C> (43
          caracteres) para um Comprimento máximo de 20 com o <C>...</C> padrão:
        </P>
        <Table
          caption="Resultados do truncamento por posição e configuração de limites de palavras"
          head={["Posição", "Limites de palavras", "Resultado", "Comprimento"]}
          rows={[
            ["Fim", "Ligado", <C key="r">The quick brown...</C>, "18"],
            ["Fim", "Desligado", <C key="r">The quick brown f...</C>, "20"],
            ["Meio", "Ligado ou desligado", <C key="r">The quick...lazy dog</C>, "20"],
            ["Início", "Ligado", <C key="r">...the lazy dog</C>, "15"],
            ["Início", "Desligado", <C key="r">...over the lazy dog</C>, "20"],
          ]}
        />
        <P>
          Com os limites de palavras ligados, o resultado pode ficar menor que o limite: a
          ferramenta abre mão de alguns caracteres para não deixar um <C>f...</C> pendurado. Ela
          só move o corte quando há um espaço razoavelmente perto. No fim, o último espaço
          precisa estar depois dos primeiros 30% do limite; caso contrário, a palavra é cortada
          onde o limite cai, então uma palavra ou URL muito longa ainda assim é truncada.
        </P>
        <P>
          Com <C>…</C> como reticências, o resultado em Fim vira <C>The quick brown…</C>, com 16
          caracteres.
        </P>
      </Section>

      <Section title="Quando usar cada posição">
        <List>
          <Item>
            <strong>Fim</strong> para títulos, prévias, meta descriptions e células de tabela, em
            que o começo carrega o significado.
          </Item>
          <Item>
            <strong>Meio</strong> para identificadores em que as duas pontas importam, como
            caminhos de arquivo, hashes de transação e endereços de carteira.
          </Item>
          <Item>
            <strong>Início</strong> para valores em que o final é o que mais importa, como o fim
            de um caminho longo ou de uma linha de log.
          </Item>
        </List>
        <P>
          Um endereço Ethereum de 42 caracteres encurtado no meio para 13 caracteres mantém o
          prefixo <C>0x</C> com mais três caracteres, e os últimos cinco:
        </P>
        <Pre label="Endereço e depois Meio com Comprimento máximo 13">{`
0x71C7656EC7ab88b098defB751B7401B5f6d8976F
0x71C...8976F
`}</Pre>
        <P>
          Ao exibir um endereço encurtado, mantenha o valor completo disponível para cópia e
          compare mais do que os caracteres visíveis antes de enviar fundos. Endereços parecidos
          são criados justamente para coincidir nos primeiros e nos últimos caracteres.
        </P>
      </Section>

      <Section title="Casos-limite">
        <List>
          <Item>
            <strong>Emoji e letras acentuadas contam como um caractere.</strong> Os comprimentos
            são contados em caracteres como você os vê (grapheme clusters, encontrados com{" "}
            <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
              Intl.Segmenter
            </Ext>
            ), e não em unidades de código UTF-16, então <C>Hi 😀😀😀 there</C> aparece com 12
            caracteres, e um corte nunca cai dentro de um emoji. Com Comprimento máximo 7, Fim e
            limites de palavras desligados, ele vira <C>Hi 😀...</C>. Um emoji de família como{" "}
            <C>👨‍👩‍👧</C>, formado por vários code points, também conta como um e é mantido ou
            descartado inteiro: <C>👨‍👩‍👧 family photo</C> com Comprimento máximo 6 gera{" "}
            <C>👨‍👩‍👧 f...</C>.
          </Item>
          <Item>
            <strong>O resultado nunca passa do Comprimento máximo.</strong> Quando o limite não é
            maior que as reticências, não sobra espaço para texto, então as próprias reticências
            são cortadas no limite, como faz o <C>text-overflow</C> do CSS: Comprimento máximo 2
            gera <C>..</C> e 3 gera <C>...</C>. No modo Meio, um caractere ímpar vai para o
            início, então Comprimento máximo 4 gera <C>T...</C> e 5 gera <C>T...g</C>.
          </Item>
          <Item>
            <strong>0 ou um Comprimento máximo vazio significa 50.</strong> O campo volta para o
            valor padrão em vez de gerar uma string vazia.
          </Item>
          <Item>
            <strong>Limites em bytes são diferentes.</strong> Colunas de banco de dados, segmentos
            de SMS e algumas APIs limitam bytes, e não caracteres. Em UTF-8, letras acentuadas
            ocupam 2 bytes e emoji 4, então uma string de 50 caracteres pode passar bem dos 50
            bytes.
          </Item>
        </List>
      </Section>

      <Section title="Truncando em código e em CSS">
        <P>Só para exibição, o CSS pode adicionar as reticências sem mudar o texto:</P>
        <Pre label="CSS (uma linha)">{`
.title {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
`}</Pre>
        <P>
          Veja{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/CSS/text-overflow">
            text-overflow no MDN
          </Ext>
          . Trunque a própria string quando o limite fizer parte dos dados, por exemplo no título
          de uma página, em uma notificação ou em um campo com comprimento máximo.
        </P>
      </Section>

      <Section title="Privado por padrão">
        <P>
          O truncamento roda no seu navegador enquanto você digita. A ferramenta não envia nem
          armazena o seu texto.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            <ToolLink id="text-analyzer" locale="pt-BR">
              Conte caracteres, palavras e linhas
            </ToolLink>{" "}
            antes de escolher um limite.
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="pt-BR">
              Gere um slug de URL
            </ToolLink>{" "}
            a partir de um título.
          </Item>
          <Item>
            <ToolLink id="whitespace-remover" locale="pt-BR">
              Reduza os espaços em branco extras
            </ToolLink>{" "}
            antes, para que os espaços não consumam o limite.
          </Item>
          <Item>
            <ToolLink id="address-checksum" locale="pt-BR">
              Verifique o checksum de um endereço Ethereum
            </ToolLink>{" "}
            antes de encurtá-lo para exibição.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "As reticências contam para o comprimento máximo?",
      answer:
        "Sim. Com Comprimento máximo 20 e as reticências padrão de três pontos, no máximo 17 caracteres de texto são mantidos, então o resultado nunca passa de 20 caracteres. Se o limite não for maior que as reticências, as próprias reticências são encurtadas para caber.",
    },
    {
      question: "Como trunco sem cortar palavras ao meio?",
      answer:
        "Deixe Respeitar limites de palavras ligado. O corte volta para o espaço mais próximo, então o resultado pode ficar alguns caracteres menor que o limite. The quick brown fox jumps over the lazy dog com 20 caracteres vira The quick brown... em vez de The quick brown f...",
    },
    {
      question: "Como encurto um endereço de carteira ou um hash no meio?",
      answer:
        "Escolha Meio como posição das reticências e defina o comprimento que quiser. Um endereço Ethereum com Comprimento máximo 13 vira os cinco primeiros e os cinco últimos caracteres com ... entre eles, por exemplo 0x71C...8976F.",
    },
    {
      question: "Como emoji e letras acentuadas são contados?",
      answer:
        "Cada um como um caractere. A ferramenta conta grapheme clusters, os caracteres que você vê, então um emoji, uma bandeira ou uma letra com acento combinante conta uma vez e nunca é cortado ao meio. O length de String no JavaScript conta unidades de código UTF-16 e dá um número maior para emoji.",
    },
  ],
};
