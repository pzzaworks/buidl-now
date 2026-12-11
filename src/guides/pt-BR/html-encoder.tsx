import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/html-encoder-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Codificador e decodificador de entidades HTML",
  features: [
    "Escapa & < > \" ' e / como entidades HTML",
    "Decodifica as mesmas entidades de volta para caracteres, além de &apos;, uma camada por vez",
    "Duas caixas editáveis, codifique e decodifique em qualquer direção",
    "Texto não ASCII fica inalterado",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Codifique ou decodifique entidades HTML">
        <P>
          A ferramenta tem duas caixas. Digite ou cole em <strong>Texto simples</strong> e clique
          em <strong>Codificar</strong> para preencher <strong>Texto codificado em HTML</strong>{" "}
          com a versão escapada. Cole um texto escapado na caixa de baixo e clique em{" "}
          <strong>Decodificar</strong> para recuperar os caracteres na de cima. As duas caixas
          continuam editáveis, então você pode ir e voltar; <strong>Redefinir</strong> limpa as
          duas.
        </P>
        <Pre label="Texto simples">{`
<a href="/search?q=1&lang=en">Tom's page</a>
`}</Pre>
        <Pre label="Texto codificado em HTML">{`
&lt;a href=&quot;&#x2F;search?q=1&amp;lang=en&quot;&gt;Tom&#39;s page&lt;&#x2F;a&gt;
`}</Pre>
        <P>
          Colada em uma página, a versão codificada mostra a marcação como texto em vez de criar
          um link. É assim que a documentação exibe código-fonte HTML e que os templates impedem
          que a entrada do usuário vire tags.
        </P>
      </Section>

      <Section title="Quais caracteres são codificados">
        <Table
          caption="Caracteres que o codificador substitui"
          head={["Caractere", "Entidade", "Por que importa"]}
          rows={[
            [<C key="c">&amp;</C>, <C key="e">{"&amp;"}</C>, "Inicia toda entidade, então um & literal precisa ser escapado primeiro"],
            [<C key="c">&lt;</C>, <C key="e">{"&lt;"}</C>, "Inicia uma tag"],
            [<C key="c">&gt;</C>, <C key="e">{"&gt;"}</C>, "Fecha uma tag"],
            [<C key="c">&quot;</C>, <C key="e">{"&quot;"}</C>, "Fecha um valor de atributo entre aspas duplas"],
            [<C key="c">&apos;</C>, <C key="e">{"&#39;"}</C>, "Fecha um valor de atributo entre aspas simples"],
            [<C key="c">/</C>, <C key="e">{"&#x2F;"}</C>, "Não é exigido pelo HTML; escapado por precaução extra, sem efeito colateral"],
          ]}
        />
        <P>
          Todo o resto passa sem alteração, incluindo letras acentuadas, símbolos e emoji:{" "}
          <C>café © 2024 →</C> fica exatamente como está. Isso é o correto para páginas servidas
          em UTF-8, que são quase todas as páginas hoje. A ferramenta não transforma caracteres
          em entidades nomeadas como <C>{"&copy;"}</C> ou <C>{"&eacute;"}</C>.
        </P>
        <P>
          As regras das entidades, também chamadas de referências de caractere, estão no{" "}
          <Ext href="https://html.spec.whatwg.org/multipage/syntax.html#character-references">
            HTML Living Standard
          </Ext>
          .
        </P>
      </Section>

      <Section title="O que Decodificar entende">
        <P>
          Decodificar reverte exatamente as entidades do codificador, além de{" "}
          <C>{"&apos;"}</C>: <C>{"&amp;"}</C>, <C>{"&lt;"}</C>, <C>{"&gt;"}</C>,{" "}
          <C>{"&quot;"}</C>, <C>{"&#39;"}</C>, <C>{"&#x2F;"}</C> e <C>{"&apos;"}</C>. Assim,{" "}
          <C>{"&lt;p&gt;Fish &amp; Chips&lt;&#x2F;p&gt;"}</C> vira{" "}
          <C>{"<p>Fish & Chips</p>"}</C>.
        </P>
        <P>Ele não é um decodificador completo de entidades HTML. Estas ficam como estão:</P>
        <List>
          <Item>
            Outras entidades nomeadas, como <C>{"&copy;"}</C>, <C>{"&nbsp;"}</C> ou{" "}
            <C>{"&eacute;"}</C>.
          </Item>
          <Item>
            Referências numéricas escritas de outra forma, como <C>{"&#60;"}</C>,{" "}
            <C>{"&#x27;"}</C> ou o <C>{"&#x2f;"}</C> em minúsculas.
          </Item>
          <Item>
            Entidades com outra combinação de maiúsculas e minúsculas, como <C>{"&QUOT;"}</C>.
          </Item>
        </List>
        <P>
          Decodificar remove exatamente uma camada de escape, então é o inverso de Codificar. Um
          texto escapado duas vezes, <C>{"&amp;lt;b&amp;gt;"}</C>, vira <C>{"&lt;b&gt;"}</C>;
          decodificar esse resultado de novo gera <C>{"<b>"}</C>. Isso facilita ver quantas vezes
          um valor foi escapado. Para referências numéricas de qualquer caractere, a{" "}
          <ToolLink id="unicode-escape" locale="pt-BR">
            ferramenta de escape Unicode
          </ToolLink>{" "}
          decodifica as formas <C>{"&#x...;"}</C> e <C>{"&#...;"}</C> no seu modo HTML.
        </P>
      </Section>

      <Section title="Escape e XSS">
        <P>
          Cross-site scripting (XSS) acontece quando a entrada do usuário chega a uma página como
          marcação. Codificar a entrada transforma <C>{"<script>alert(1)</script>"}</C> em{" "}
          <C>{"&lt;script&gt;alert(1)&lt;&#x2F;script&gt;"}</C>, que o navegador mostra como
          texto e nunca executa.
        </P>
        <P>
          Esse tipo de escape protege dois lugares: o texto entre tags e os valores de atributo
          entre aspas. Ele não torna a entrada segura dentro de um bloco <C>{"<script>"}</C>, de
          um handler de evento como <C>onclick</C>, de uma URL (um link <C>javascript:</C> não
          precisa de nenhum caractere especial), de CSS ou de um atributo sem aspas. O{" "}
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html">
            OWASP XSS Prevention Cheat Sheet
          </Ext>{" "}
          traz a regra para cada contexto.
        </P>
        <P>
          No código da aplicação, prefira o escape que o seu framework faz por você: React, Vue,
          Angular, Svelte e a maioria das template engines de servidor escapam valores
          interpolados por padrão. Use esta ferramenta para tarefas pontuais, como escrever
          exemplos de HTML em documentação, preparar um trecho para um campo de CMS ou conferir
          como um valor fica escapado.
        </P>
      </Section>

      <Section title="Privado por padrão">
        <P>
          Codificar e decodificar são simples substituições de texto no seu navegador. A
          ferramenta não envia nada pela rede e não armazena nada.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            <ToolLink id="url-encoder" locale="pt-BR">
              Codificador de URL
            </ToolLink>{" "}
            para valores colocados em uma URL ou query string.
          </Item>
          <Item>
            <ToolLink id="escape-unescape" locale="pt-BR">
              Escape e unescape de strings
            </ToolLink>{" "}
            com sequências de barra invertida como <C>{"\\n"}</C> e <C>{'\\"'}</C>, como em
            literais de string.
          </Item>
          <Item>
            <ToolLink id="html-formatter" locale="pt-BR">
              Formatador de HTML
            </ToolLink>{" "}
            para indentar a marcação antes de escapá-la.
          </Item>
          <Item>
            <ToolLink id="markdown-html" locale="pt-BR">
              Markdown para HTML
            </ToolLink>{" "}
            para gerar a marcação em primeiro lugar.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como escapo caracteres especiais do HTML?",
      answer:
        "Cole o texto em Texto simples e clique em Codificar. Os caracteres & < > \" ' e / são substituídos por &amp; &lt; &gt; &quot; &#39; e &#x2F;, e todo o resto fica inalterado.",
    },
    {
      question: "Como decodifico entidades HTML?",
      answer:
        "Cole o texto codificado em Texto codificado em HTML e clique em Decodificar. Ele decodifica &amp; &lt; &gt; &quot; &#39; &#x2F; e &apos;. Outras entidades nomeadas e numéricas, como &copy; ou &#60;, ficam como estão.",
    },
    {
      question: "A codificação HTML impede XSS?",
      answer:
        "Ela impede XSS no texto entre tags e em valores de atributo entre aspas. Não é suficiente dentro de blocos script, atributos de handler de evento, URLs, CSS ou atributos sem aspas, e cada um desses contextos precisa da sua própria codificação ou validação.",
    },
    {
      question: "Por que letras acentuadas e emoji não são codificados?",
      answer:
        "Eles não têm significado especial no HTML. Em uma página servida em UTF-8 eles podem aparecer como estão, então a ferramenta só escapa os caracteres que podem alterar a marcação.",
    },
  ],
};
