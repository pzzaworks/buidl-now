import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { whitespaceExample } from "@/guides/en/whitespace-remover";

// Spaces and tabs are invisible in a code block, so the example shows them as · and →.
const visible = (text: string) => text.replace(/ /g, "·").replace(/\t/g, "→");

export const guide: ToolGuide = {
  heading: "Removedor de espaços em branco: apare, reduza ou elimine espaços",
  features: [
    "Remova os espaços em branco do início e do fim de cada linha",
    "Remova todos os espaços em branco, incluindo tabs e quebras de linha",
    "Normalize: reduza sequências de espaços em branco e descarte linhas vazias",
    "Lida com tabs e espaços não separáveis",
    "Copie o resultado com um clique",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Três jeitos de limpar espaços em branco">
        <P>
          Cole o seu texto em <strong>Texto de entrada</strong> e clique em um dos três botões.
          Cada um parte da sua entrada original, então você pode testá-los um depois do outro e
          comparar. O resultado aparece em <strong>Saída</strong>, com um botão de copiar;{" "}
          <strong>Redefinir</strong> limpa tudo.
        </P>
        <Table
          caption="O que cada botão faz"
          head={["Botão", "O que ele muda", "O que ele mantém"]}
          rows={[
            [
              <strong key="b">Aparar linhas</strong>,
              "Remove espaços e tabs no início e no fim de cada linha",
              "Quebras de linha, linhas vazias e o espaçamento dentro de uma linha",
            ],
            [
              <strong key="b">Remover tudo</strong>,
              "Apaga todos os caracteres de espaço em branco: espaços, tabs e quebras de linha",
              "Só os caracteres visíveis, todos juntos",
            ],
            [
              <strong key="b">Normalizar</strong>,
              "Apara cada linha, transforma qualquer sequência de espaços em branco em um único espaço e remove as linhas vazias",
              "Uma linha para cada linha não vazia da entrada, com espaçamento simples",
            ],
          ]}
        />
      </Section>

      <Section title="Um exemplo de cada modo">
        <P>
          A entrada abaixo tem uma sequência de quatro espaços entre palavras, espaços no final,
          uma linha vazia e um tab no início e no meio da terceira linha. Para tornar visíveis os
          caracteres invisíveis, <C>·</C> marca um espaço e <C>→</C> marca um tab:
        </P>
        <Pre label="Entrada">{visible(whitespaceExample.input)}</Pre>
        <Pre label="Aparar linhas">{visible(whitespaceExample.trimLines)}</Pre>
        <Pre label="Remover tudo">{visible(whitespaceExample.removeAll)}</Pre>
        <Pre label="Normalizar">{visible(whitespaceExample.normalize)}</Pre>
        <P>
          Aparar linhas deixou os quatro espaços e o tab interno como estavam e manteve a linha
          vazia. Normalizar substituiu os dois por um único espaço e descartou a linha vazia.
          Remover tudo juntou tudo em uma única palavra.
        </P>
      </Section>

      <Section title="Quais caracteres contam como espaço em branco">
        <P>
          A ferramenta usa a definição do próprio JavaScript: <C>trim()</C> para as pontas das
          linhas e a classe de expressão regular <C>\s</C> para todo o resto. As duas cobrem o
          espaço, o tab, o line feed, o carriage return, o form feed, o tab vertical, o espaço não
          separável (U+00A0) e os demais separadores de espaço do Unicode. A lista completa está
          na{" "}
          <Ext href="https://tc39.es/ecma262/#sec-white-space">
            tabela de espaços em branco do ECMAScript
          </Ext>{" "}
          e na{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Regular_expressions/Character_classes">
            página de classes de caracteres do MDN
          </Ext>
          .
        </P>
        <P>
          Espaços não separáveis são um motivo comum para um texto copiado de uma página web ou
          de um editor de texto não bater: eles parecem espaços normais, mas são outro caractere.
          Os três modos os tratam como espaço em branco, então Normalizar transforma dois deles
          seguidos em um único espaço comum.
        </P>
        <P>
          O espaço de largura zero (U+200B) <strong>não</strong> é espaço em branco no JavaScript
          e continua no lugar em todos os modos. Se um valor ainda não bate depois da limpeza, um
          caractere invisível como esse é uma causa provável; a{" "}
          <ToolLink id="unicode-escape" locale="pt-BR">
            ferramenta de escape Unicode
          </ToolLink>{" "}
          o torna visível como <C>​</C>.
        </P>
      </Section>

      <Section title="Quando usar cada um">
        <List>
          <Item>
            <strong>Aparar linhas</strong> para listas e valores de configuração copiados com
            indentação perdida ou espaços no final, quando a estrutura das linhas precisa ficar
            exatamente como está.
          </Item>
          <Item>
            <strong>Normalizar</strong> para textos corridos e parágrafos copiados: espaços
            duplos, tabs e linhas em branco somem, mas as palavras continuam separadas.
          </Item>
          <Item>
            <strong>Remover tudo</strong> para valores que nunca deveriam conter espaços em
            branco, como uma string hex, um bloco Base64 ou um endereço de carteira quebrado em
            várias linhas. Não use em frases, porque as palavras ficam grudadas.
          </Item>
        </List>
        <P>
          Nenhum dos modos trata a indentação de código de forma inteligente: Normalizar e Aparar
          linhas removem a indentação no início, o que quebra Python ou YAML. Para código, use um
          formatador.
        </P>
      </Section>

      <Section title="Privado por padrão">
        <P>
          As três operações rodam no seu navegador. A ferramenta não faz nenhuma requisição de
          rede com o seu texto e não o armazena.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            <ToolLink id="remove-duplicates" locale="pt-BR">
              Remova linhas duplicadas
            </ToolLink>{" "}
            depois de aparar, para que linhas que só diferiam por um espaço no final virem uma só.
          </Item>
          <Item>
            <ToolLink id="text-analyzer" locale="pt-BR">
              Conte caracteres e palavras
            </ToolLink>{" "}
            antes e depois da limpeza.
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="pt-BR">
              Transforme um título em um slug de URL
            </ToolLink>
            , o que também substitui os espaços.
          </Item>
          <Item>
            <ToolLink id="case-converter" locale="pt-BR">
              Mude as maiúsculas e minúsculas
            </ToolLink>{" "}
            do texto limpo.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como removo espaços extras entre palavras?",
      answer:
        "Cole o texto e clique em Normalizar. Toda sequência de espaços ou tabs vira um único espaço, cada linha é aparada e as linhas vazias são removidas.",
    },
    {
      question: "Como removo todos os espaços em branco, incluindo quebras de linha?",
      answer:
        "Clique em Remover tudo. Ele apaga todos os caracteres de espaço em branco, incluindo espaços, tabs, quebras de linha e espaços não separáveis, e junta o resto em uma única linha.",
    },
    {
      question: "Aparar linhas remove linhas vazias?",
      answer:
        "Não. Aparar linhas só remove os espaços em branco do início e do fim de cada linha e mantém as linhas vazias. Normalizar remove as linhas vazias.",
    },
    {
      question: "Por que o meu texto ainda tem um caractere invisível depois da limpeza?",
      answer:
        "Provavelmente é um espaço de largura zero (U+200B) ou um caractere de formatação parecido. O JavaScript não os conta como espaço em branco, então nenhum dos modos os remove.",
    },
  ],
};
