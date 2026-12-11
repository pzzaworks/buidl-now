import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every slug below is asserted in src/tools/__tests__/slug-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Gerador de slug: transforme um título em slug de URL",
  features: [
    "Slug amigável para URL gerado enquanto você digita",
    "Separador de hífen ou underscore",
    "Conversão opcional para minúsculas",
    "Transliteração de letras latinas acentuadas (é para e, ő para o, İ para I, ß para ss, ł para l)",
    "Pontuação e símbolos removidos, separadores repetidos condensados",
    "Copie o slug com um clique",
  ],
  body: (
    <>
      <Section title="Gere um slug">
        <P>
          Digite ou cole um título em <strong>Entrada de texto</strong>. O slug aparece em{" "}
          <strong>Slug gerado</strong> enquanto você digita, com um botão de copiar; não há botão
          para clicar. <C>Hello World!</C> vira <C>hello-world</C>.
        </P>
        <P>
          Três opções mudam o resultado, e o slug é atualizado assim que você muda uma delas:
        </P>
        <List>
          <Item>
            <strong>Converter para minúsculas</strong> (ativada por padrão). Desative para manter
            as maiúsculas originais: <C>Hello-World</C>.
          </Item>
          <Item>
            <strong>Transliterar caracteres especiais</strong> (ativada por padrão). Substitui
            letras latinas acentuadas por letras simples antes de qualquer outra coisa.
          </Item>
          <Item>
            <strong>Separador</strong>: <strong>Hífen (-)</strong> ou{" "}
            <strong>Sublinhado (_)</strong>. Com underscore, <C>Hello World!</C> vira{" "}
            <C>hello_world</C>.
          </Item>
        </List>
        <P>
          <strong>Redefinir</strong> limpa o texto e deixa as suas opções como estão.
        </P>
      </Section>

      <Section title="Como o slug é montado">
        <List ordered>
          <Item>
            As letras acentuadas são transliteradas, se essa opção estiver ativada: <C>é</C> para{" "}
            <C>e</C>, <C>ş</C> para <C>s</C>, <C>İ</C> para <C>I</C>, <C>ß</C> para <C>ss</C>,{" "}
            <C>æ</C> para <C>ae</C>, <C>ł</C> para <C>l</C>. Maiúsculas continuam maiúsculas.
          </Item>
          <Item>O texto é convertido para minúsculas, se essa opção estiver ativada.</Item>
          <Item>
            Todo caractere que não seja uma letra ASCII, um dígito, um underscore, um hífen ou um
            espaço é removido. Os apóstrofos somem sem deixar espaço, então <C>Don&apos;t</C>{" "}
            vira <C>dont</C>.
          </Item>
          <Item>
            Cada sequência de espaços, hífens e underscores vira um único separador, e os
            separadores do início e do fim são removidos.
          </Item>
        </List>
        <Table
          caption="Exemplos de slugs com as opções padrão"
          head={["Entrada", "Slug"]}
          rows={[
            [<C key="i">Crème Brûlée &amp; Café</C>, <C key="o">creme-brulee-cafe</C>],
            [<C key="i">Top 10 Tips (2024 Edition)</C>, <C key="o">top-10-tips-2024-edition</C>],
            [<C key="i">Don&apos;t Stop Me Now</C>, <C key="o">dont-stop-me-now</C>],
            [<C key="i">C++ vs C#</C>, <C key="o">c-vs-c</C>],
            [<C key="i">--Already--slugged__text</C>, <C key="o">already-slugged-text</C>],
            [<C key="i">İstanbul&apos;da Şehir Gezisi</C>, <C key="o">istanbulda-sehir-gezisi</C>],
            [<C key="i">Ærø Øl</C>, <C key="o">aero-ol</C>],
          ]}
        />
      </Section>

      <Section title="Acentos, outros alfabetos e símbolos">
        <P>
          A transliteração primeiro aplica a decomposição canônica do Unicode (
          <Ext href="https://unicode.org/reports/tr15/">NFD</Ext>), que separa uma letra como{" "}
          <C>é</C>, <C>ő</C> ou <C>İ</C> em sua letra base e seus sinais diacríticos, e depois
          descarta os sinais. Isso cobre todas as letras latinas acentuadas que o Unicode consegue
          decompor, em qualquer idioma: <C>Szőlő és bor</C> vira <C>szolo-es-bor</C>. Letras que
          não têm decomposição vêm de uma pequena tabela: <C>æ</C>, <C>œ</C>, <C>ß</C>, <C>ð</C>,{" "}
          <C>đ</C>, <C>þ</C>, <C>ø</C>, <C>ł</C>, <C>ı</C> e algumas mais raras, então{" "}
          <C>Đorđe Łódź</C> vira <C>dorde-lodz</C>. Cada letra corresponde a uma única forma
          simples, então os tremas do alemão perdem os pontos em vez de ganhar um <C>e</C>:{" "}
          <C>Ärger über Straße</C> vira <C>arger-uber-strasse</C>, e não{" "}
          <C>aerger-ueber-strasse</C>.
        </P>
        <P>Alguns resultados que passam despercebidos com facilidade:</P>
        <List>
          <Item>
            <strong>As maiúsculas sobrevivem à transliteração.</strong> Com{" "}
            <strong>Converter para minúsculas</strong> desativado,{" "}
            <C>İstanbul&apos;da Şehir Gezisi</C> vira <C>Istanbulda-Sehir-Gezisi</C> e{" "}
            <C>Ærø Øl Straße</C> vira <C>Aero-Ol-Strasse</C>.
          </Item>
          <Item>
            <strong>Alfabetos não latinos somem por completo.</strong> Cirílico, grego, árabe,
            chinês e outros alfabetos não são transliterados, então <C>Привет мир</C> não deixa
            nada e nenhum slug é exibido. Escreva um título em alfabeto latino para essas páginas,
            ou mantenha o alfabeto original e deixe o navegador aplicar o percent-encoding.
          </Item>
          <Item>
            <strong>Os símbolos não têm significado.</strong> <C>C++</C> e <C>C#</C> viram{" "}
            <C>c</C>, e o <C>&amp;</C> é removido em vez de ser escrito por extenso. Escreva{" "}
            <C>and</C>, <C>plus</C> ou <C>sharp</C> no título se a diferença importar.
          </Item>
          <Item>
            <strong>Desativar a transliteração remove as letras acentuadas.</strong>{" "}
            <C>Crème Brûlée &amp; Café</C> passa a gerar <C>crme-brle-caf</C>, então mantenha a
            opção ativada, a menos que a sua entrada seja ASCII puro.
          </Item>
        </List>
      </Section>

      <Section title="Hífens ou underscores?">
        <P>
          Use hífens em URLs. As{" "}
          <Ext href="https://developers.google.com/search/docs/crawling-indexing/url-structure">
            diretrizes de estrutura de URL
          </Ext>{" "}
          do Google recomendam hífens em vez de underscores para separar palavras, e a maioria dos
          blogs, CMSs e frameworks gera slugs com hífens. Underscores são úteis para
          identificadores que não são URLs, como nomes de arquivos, chaves de banco de dados ou
          nomes no estilo de variáveis de ambiente.
        </P>
        <P>
          Os dois separadores estão entre os caracteres não reservados da{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.3">RFC 3986</Ext>, junto com
          as letras ASCII, os dígitos, o ponto e o til. Como um slug desta ferramenta contém só
          esses caracteres, ele nunca precisa de percent-encoding e aparece igual na barra de
          endereços, nos logs e nos links.
        </P>
        <P>
          A ferramenta não encurta slugs nem remove palavras como <C>a</C> ou <C>the</C>, então um
          título longo gera um slug longo. Encurte o título, ou edite o slug manualmente, se
          quiser uma URL compacta.
        </P>
      </Section>

      <Section title="Privado por padrão">
        <P>
          O slug é calculado no seu navegador enquanto você digita. Nada é enviado a um servidor
          nem armazenado.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            <ToolLink id="case-converter" locale="pt-BR">
              Converta entre camelCase, snake_case e kebab-case
            </ToolLink>{" "}
            para identificadores de código.
          </Item>
          <Item>
            <ToolLink id="url-encoder" locale="pt-BR">
              Codifique texto para URL
            </ToolLink>{" "}
            quando precisar manter caracteres que um slug descartaria.
          </Item>
          <Item>
            <ToolLink id="punycode" locale="pt-BR">
              Converta um nome de domínio internacionalizado
            </ToolLink>{" "}
            para a forma <C>xn--</C>.
          </Item>
          <Item>
            <ToolLink id="whitespace-remover" locale="pt-BR">
              Limpe os espaços em branco
            </ToolLink>{" "}
            do texto de origem.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "O que é um slug de URL?",
      answer:
        "Um slug é a parte legível de uma URL que dá nome a uma página, como hello-world em example.com/blog/hello-world. Ele geralmente contém só letras minúsculas, dígitos e hífens.",
    },
    {
      question: "Os slugs devem usar hífens ou underscores?",
      answer:
        "Hífens. O Google recomenda hífens em vez de underscores para separar palavras em URLs. Esta ferramenta usa hífen por padrão e oferece a opção de underscore para identificadores que não são URLs.",
    },
    {
      question: "Como os caracteres acentuados são tratados?",
      answer:
        "Com Transliterar caracteres especiais ativado, os acentos são removidos pela decomposição Unicode, então é vira e, ő vira o e İ vira I, e as letras sem decomposição vêm de uma pequena tabela, por exemplo ß vira ss e ł vira l. Alfabetos não latinos são removidos.",
    },
    {
      question: "Por que meu slug está vazio?",
      answer:
        "Tudo o que não for letra ASCII, dígito, espaço, hífen ou underscore é removido. Um título escrito só em cirílico, chinês ou outro alfabeto não latino, ou só com símbolos, não deixa nada para trás.",
    },
  ],
};
