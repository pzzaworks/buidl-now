import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/url-encoder-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Codificador e decodificador de URL (percent-encoding)",
  features: [
    "Aplique percent-encoding a um texto para usá-lo em um componente de URL",
    "Decodifique texto com percent-encoding de volta para caracteres legíveis",
    "Codificação UTF-8 para letras acentuadas, caracteres CJK e emoji",
    "Duas caixas editáveis, codifique e decodifique em qualquer direção",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Codifique ou decodifique um componente de URL">
        <P>
          Digite em <strong>Texto decodificado</strong> e clique em <strong>Codificar</strong>{" "}
          para preencher <strong>Texto codificado em URL</strong>. Cole um valor codificado na
          caixa de baixo e clique em <strong>Decodificar</strong> para obter o texto legível na de
          cima. As duas caixas continuam editáveis; <strong>Redefinir</strong> limpa as duas.
        </P>
        <Table
          caption="Exemplos de codificação de URL"
          head={["Decodificado", "Codificado"]}
          rows={[
            [<C key="d">Hello World! How are you?</C>, <C key="e">Hello%20World!%20How%20are%20you%3F</C>],
            [<C key="d">a+b=c&amp;d/e?f#g</C>, <C key="e">a%2Bb%3Dc%26d%2Fe%3Ff%23g</C>],
            [<C key="d">café 😀</C>, <C key="e">caf%C3%A9%20%F0%9F%98%80</C>],
          ]}
        />
        <P>
          A ferramenta usa{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/encodeURIComponent">
            encodeURIComponent()
          </Ext>{" "}
          e{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/decodeURIComponent">
            decodeURIComponent()
          </Ext>{" "}
          do JavaScript. Ela foi feita para uma parte da URL por vez: o valor de um parâmetro de
          query, um segmento de caminho ou um fragmento.
        </P>
      </Section>

      <Section title="Como o percent-encoding funciona">
        <P>
          Uma URL só pode conter um conjunto limitado de caracteres ASCII, e alguns deles, como{" "}
          <C>?</C>, <C>&amp;</C>, <C>=</C>, <C>/</C> e <C>#</C>, dão estrutura a ela. O
          percent-encoding, definido na{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.1">RFC 3986</Ext>, escreve
          qualquer outro byte como <C>%</C> seguido de dois dígitos hex. O texto é primeiro
          convertido em bytes UTF-8, então <C>é</C> (2 bytes) vira <C>%C3%A9</C> e o emoji{" "}
          <C>😀</C> (4 bytes) vira <C>%F0%9F%98%80</C>.
        </P>
        <P>
          Ficam como estão: <C>A-Z</C>, <C>a-z</C>, <C>0-9</C> e{" "}
          <C>{"- _ . ! ~ * ' ( )"}</C>. Todos os outros caracteres são codificados, incluindo
          todos os estruturais, e essa é a ideia: um valor como <C>a+b=c&amp;d</C> sobrevive como
          um único parâmetro em vez de ser dividido em vários.
        </P>
        <P>
          A RFC 3986 lista apenas <C>- _ . ~</C> como sempre seguros. Os cinco caracteres extras{" "}
          <C>{"! * ' ( )"}</C> são permitidos na maioria dos lugares, mas têm um significado
          reservado em alguns esquemas. Se uma API assina requisições com codificação RFC 3986
          estrita, como fazem o OAuth 1.0 e o AWS Signature Version 4, codifique esses cinco
          também.
        </P>
      </Section>

      <Section title="Espaços: %20 ou +?">
        <P>
          Esta ferramenta escreve um espaço como <C>%20</C> e decodifica <C>+</C> como um sinal de
          mais literal: <C>a+b%20c</C> é decodificado como <C>a+b c</C>. Isso é o correto para
          caminhos e para a maioria das APIs.
        </P>
        <P>
          Formulários HTML e <C>URLSearchParams</C> usam um formato diferente,{" "}
          <Ext href="https://url.spec.whatwg.org/#application/x-www-form-urlencoded">
            application/x-www-form-urlencoded
          </Ext>
          , em que um espaço é escrito como <C>+</C>. Para decodificar uma query string copiada do
          envio de um formulário, troque cada <C>+</C> por um espaço antes ou decodifique-a no
          código:
        </P>
        <Pre label="JavaScript">{`
new URLSearchParams("q=hello+world&lang=en").get("q"); // "hello world"
encodeURIComponent("hello world");                     // "hello%20world"
`}</Pre>
      </Section>

      <Section title="Erros comuns">
        <List>
          <Item>
            <strong>Codificar uma URL inteira.</strong> Como a ferramenta também codifica{" "}
            <C>:</C>, <C>/</C> e <C>?</C>, <C>https://example.com/a b?q=1</C> vira{" "}
            <C>https%3A%2F%2Fexample.com%2Fa%20b%3Fq%3D1</C>, que já não é um link que funciona.
            Codifique só os valores que você insere e depois monte a URL.
          </Item>
          <Item>
            <strong>Entrada malformada ao decodificar.</strong> Um <C>%</C> solto, como em{" "}
            <C>100%</C>, uma sequência cortada como <C>%E0%A4%A</C> ou um byte que não é UTF-8
            válido, como a antiga forma Latin-1 <C>caf%E9</C>, não podem ser decodificados. Nesse
            caso, a caixa Texto decodificado é limpa em vez de mostrar um erro.
          </Item>
          <Item>
            <strong>Codificação dupla.</strong> Codificar um valor já codificado transforma{" "}
            <C>%20</C> em <C>%2520</C>. Se você vir <C>%25</C> em uma URL, decodifique uma vez e
            confira se ela foi codificada duas vezes.
          </Item>
        </List>
      </Section>

      <Section title="Privado por padrão">
        <P>
          A codificação e a decodificação rodam no seu navegador com as funções nativas do
          JavaScript. A ferramenta não envia nada pela rede e não armazena nada, o que importa
          quando a URL contém tokens, parâmetros assinados ou endereços de e-mail.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            <ToolLink id="html-encoder" locale="pt-BR">
              Codificador de entidades HTML
            </ToolLink>{" "}
            para texto colocado dentro de HTML em vez de uma URL.
          </Item>
          <Item>
            <ToolLink id="base64-text" locale="pt-BR">
              Codificador Base64
            </ToolLink>{" "}
            para texto seguro para dados binários.
          </Item>
          <Item>
            <ToolLink id="punycode" locale="pt-BR">
              Conversor Punycode
            </ToolLink>{" "}
            para nomes de domínio internacionais, que usam a sua própria codificação em vez de
            percent-encoding.
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="pt-BR">
              Gerador de slug
            </ToolLink>{" "}
            para caminhos de URL legíveis que não precisam de nenhuma codificação.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como aplico URL encoding a uma string?",
      answer:
        "Digite-a em Texto decodificado e clique em Codificar. Todos os caracteres, exceto letras, dígitos e - _ . ! ~ * ' ( ), são substituídos por % e o valor hex dos seus bytes UTF-8, então um espaço vira %20.",
    },
    {
      question: "Por que um + continua sendo + quando eu decodifico?",
      answer:
        "No percent-encoding, um + é um sinal de mais literal. Só a codificação de formulários HTML usa + para um espaço. Troque + por um espaço antes de decodificar dados de formulário ou use URLSearchParams no código.",
    },
    {
      question: "Devo codificar uma URL inteira com esta ferramenta?",
      answer:
        "Não. Ela também codifica : / ? & = e #, o que quebra a estrutura da URL. Codifique cada valor de parâmetro ou segmento de caminho separadamente e depois monte a URL.",
    },
    {
      question: "Por que o resultado decodificado está vazio?",
      answer:
        "A entrada não é percent-encoding válido: um % que não é seguido de dois dígitos hex, uma sequência cortada ou bytes que não são UTF-8 válido. Corrija a entrada e clique em Decodificar de novo.",
    },
  ],
};
