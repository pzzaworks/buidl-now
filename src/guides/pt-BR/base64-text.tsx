import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/base64-text-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Codificar e decodificar texto em Base64",
  features: [
    "Codifica texto em Base64 padrão como UTF-8",
    "Decodifica Base64 de volta para texto UTF-8, incluindo acentos, CJK e emoji",
    "Aceita Base64 sem preenchimento e com espaços ou quebras de linha",
    "Mensagens de erro claras para Base64 inválido e dados binários",
    "Copie o resultado com um clique",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Codifique ou decodifique Base64">
        <P>
          Escolha <strong>Codificar</strong> ou <strong>Decodificar</strong> no topo, cole a sua
          entrada e clique no botão abaixo do campo, que tem o mesmo nome. O resultado aparece na
          caixa de baixo, com um botão de copiar. Trocar de modo limpa o resultado;{" "}
          <strong>Redefinir</strong> limpa as duas caixas.
        </P>
        <Table
          caption="Exemplos de Base64"
          head={["Modo", "Entrada", "Resultado"]}
          rows={[
            ["Codificar", <C key="i">Hello, World!</C>, <C key="o">SGVsbG8sIFdvcmxkIQ==</C>],
            ["Decodificar", <C key="i">SGVsbG8sIFdvcmxkIQ==</C>, <C key="o">Hello, World!</C>],
            [
              "Decodificar, sem preenchimento",
              <C key="i">SGVsbG8sIFdvcmxkIQ</C>,
              <C key="o">Hello, World!</C>,
            ],
            ["Decodificar, com um espaço", <C key="i">SGVs bG8=</C>, <C key="o">Hello</C>],
          ]}
        />
        <P>
          A decodificação é tolerante: espaços e quebras de linha são ignorados, e a falta do
          preenchimento <C>=</C> é aceita, então um Base64 quebrado em linhas vindo de um e-mail
          ou de um arquivo PEM é decodificado do jeito que está.
        </P>
      </Section>

      <Section title="Como o Base64 funciona">
        <P>
          O Base64, definido na{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-4">RFC 4648</Ext>, escreve
          dados binários com 64 caracteres seguros: <C>A-Z</C>, <C>a-z</C>, <C>0-9</C>, <C>+</C>{" "}
          e <C>/</C>. Ele lê a entrada de 3 em 3 bytes (24 bits) e escreve cada grupo como 4
          caracteres de 6 bits cada. Quando o tamanho da entrada não é múltiplo de 3, o último
          grupo é completado com um ou dois sinais <C>=</C>.
        </P>
        <P>
          Por isso, a saída fica cerca de um terço maior que a entrada. <C>Hello, World!</C> tem
          13 bytes e vira 20 caracteres: quatro grupos completos de 3 bytes e depois um byte
          restante, escrito como 2 caracteres mais <C>==</C>.
        </P>
        <P>
          Base64 é uma codificação, não criptografia. Qualquer pessoa consegue decodificá-lo,
          então ele não esconde senhas, chaves de API nem dados pessoais. Ele existe para
          transportar bytes por canais feitos para texto: anexos de e-mail (MIME), data URLs,
          campos JSON, cabeçalhos HTTP Basic auth e certificados PEM.
        </P>
      </Section>

      <Section title="Acentos, outros alfabetos e emoji">
        <P>
          O Base64 codifica bytes, então o texto precisa primeiro ser transformado em bytes. A
          ferramenta usa UTF-8, assim como o TextEncoder do JavaScript, o Python, o Node.js e o
          comando <C>base64</C>, então a saída dela é igual à deles:
        </P>
        <Table
          caption="Exemplos de UTF-8"
          head={["Texto", "Bytes UTF-8", "Base64"]}
          rows={[
            [<C key="i">é</C>, "2", <C key="o">w6k=</C>],
            [<C key="i">café</C>, "5", <C key="o">Y2Fmw6k=</C>],
            [<C key="i">€</C>, "3", <C key="o">4oKs</C>],
            [<C key="i">Привет</C>, "12", <C key="o">0J/RgNC40LLQtdGC</C>],
            [<C key="i">😀</C>, "4", <C key="o">8J+YgA==</C>],
          ]}
        />
        <P>
          A decodificação lê os bytes de volta como UTF-8, então <C>Y2Fmw6k=</C> é decodificado
          para <C>café</C> e <C>8J+YgA==</C> para <C>😀</C>. A mesma conversão em código:
        </P>
        <Pre label="Node.js">{`
Buffer.from("café", "utf8").toString("base64");   // "Y2Fmw6k="
Buffer.from("Y2Fmw6k=", "base64").toString("utf8"); // "café"
`}</Pre>
      </Section>

      <Section title="Erros">
        <List>
          <Item>
            <strong>Base64 seguro para URL.</strong> A variante base64url (
            <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-5">RFC 4648 seção 5</Ext>
            ), usada em JWTs e em muitas URLs, escreve <C>-</C> e <C>_</C> no lugar de <C>+</C> e{" "}
            <C>/</C>. Esta ferramenta só aceita o alfabeto padrão, então <C>PDw_Pz8-Pg==</C> mostra
            &quot;Base64 inválido&quot;, enquanto <C>PDw/Pz8+Pg==</C> é decodificado para{" "}
            <C>{"<<???>>"}</C>. Substitua os dois caracteres antes ou use o{" "}
            <ToolLink id="jwt-decoder" locale="pt-BR">
              decodificador de JWT
            </ToolLink>{" "}
            para tokens.
          </Item>
          <Item>
            <strong>Caracteres ou tamanho inválidos.</strong> Caracteres fora do alfabeto, como{" "}
            <C>$</C>, ou um tamanho que deixa um único caractere sobrando, como <C>A</C>, mostram a
            mesma mensagem &quot;Base64 inválido&quot;.
          </Item>
          <Item>
            <strong>Dados binários.</strong> Se o Base64 contém bytes que não são texto UTF-8, como
            o cabeçalho de um PNG (<C>iVBORw0KGgo=</C>) ou texto Latin-1 (<C>6Q==</C> é <C>é</C>{" "}
            como um único byte), a ferramenta avisa que os bytes não são texto UTF-8 válido em vez
            de mostrar caracteres embaralhados. Use o{" "}
            <ToolLink id="image-base64" locale="pt-BR">
              conversor de imagem para Base64
            </ToolLink>{" "}
            para imagens.
          </Item>
        </List>
      </Section>

      <Section title="Privado por padrão">
        <P>
          A codificação e a decodificação rodam no seu navegador. A ferramenta não envia nada
          pela rede e não armazena nada. O Base64 costuma embrulhar credenciais, como cabeçalhos
          Basic auth, então vale saber que decodificá-las aqui não as expõe, desde que você
          confie no dispositivo que está usando.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            <ToolLink id="hex-text" locale="pt-BR">
              Texto para hex
            </ToolLink>{" "}
            e{" "}
            <ToolLink id="binary-text" locale="pt-BR">
              texto para binário
            </ToolLink>{" "}
            mostram os mesmos bytes em outras notações.
          </Item>
          <Item>
            <ToolLink id="url-encoder" locale="pt-BR">
              Codificador de URL
            </ToolLink>{" "}
            para fazer percent-encoding de valores de query.
          </Item>
          <Item>
            <ToolLink id="jwt-decoder" locale="pt-BR">
              Decodificador de JWT
            </ToolLink>{" "}
            para tokens formados por segmentos base64url.
          </Item>
          <Item>
            <ToolLink id="hash-generator" locale="pt-BR">
              Gerador de hash
            </ToolLink>{" "}
            quando você precisa de uma impressão digital, e não de uma codificação reversível.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como decodifico uma string Base64?",
      answer:
        "Escolha Decodificar, cole o Base64 e clique em Decodificar. Por exemplo, SGVsbG8sIFdvcmxkIQ== é decodificado para Hello, World!. Espaços, quebras de linha e falta de preenchimento são aceitos.",
    },
    {
      question: "Base64 é criptografia?",
      answer:
        "Não. Base64 é uma codificação reversível, sem chave. Qualquer pessoa consegue decodificá-lo, então ele não deve ser usado para proteger segredos.",
    },
    {
      question: "Por que o Base64 termina com = ou ==?",
      answer:
        "O Base64 codifica 3 bytes como 4 caracteres. Quando o tamanho da entrada não é múltiplo de 3, o último grupo é completado com um ou dois sinais =.",
    },
    {
      question: "Ele lida com acentos e emoji?",
      answer:
        "Sim. O texto é codificado como UTF-8, então é vira w6k= e 😀 vira 8J+YgA==, igual ao Node.js, ao Python e ao comando base64. A decodificação lê os bytes de volta como UTF-8; se eles não forem UTF-8 válido, a ferramenta avisa em vez de mostrar caracteres embaralhados.",
    },
    {
      question: "Esta ferramenta aceita Base64 seguro para URL?",
      answer:
        "Não. Ela aceita o alfabeto padrão, com + e /. Substitua - por + e _ por / antes de decodificar uma entrada base64url.",
    },
  ],
};
