import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Os limites, o alfabeto e os números de colisão abaixo seguem
// src/tools/__tests__/nanoid-generator-guide.test.tsx; mensagens e estimativas aparecem
// como a ferramenta as formata em pt-BR.

export const guide: ToolGuide = {
  heading: "Gerador de Nano ID: IDs únicos curtos e seguros para URL",
  features: [
    "Nano IDs com o alfabeto de 64 caracteres seguro para URL",
    "Comprimento de 1 a 128 caracteres, 21 por padrão",
    "Geração em lote, de 1 a 100 IDs por vez",
    "Estimativa de colisão ao vivo para o comprimento escolhido",
    "Aleatoriedade criptograficamente segura via crypto.getRandomValues",
    "Um ID por linha, copie todos com um clique",
  ],
  body: (
    <>
      <Section title="Gere Nano IDs">
        <P>
          Defina <strong>Comprimento (1-128)</strong>, defina{" "}
          <strong>Número de IDs (1-100)</strong> e clique em <strong>Gerar Nanoid</strong> (o
          botão passa a mostrar <strong>Gerar Nanoids</strong> quando você pede mais de um). Um
          único ID aparece em um campo; vários aparecem um por linha, e o botão de copiar copia a
          lista inteira.
        </P>
        <P>
          Os dois campos só aceitam números inteiros. Um comprimento 0, um campo vazio, um número
          decimal ou um valor acima de 128 mostra{" "}
          <strong>O comprimento deve ser um número inteiro de 1 a 128.</strong> abaixo do campo, e
          a quantidade mostra{" "}
          <strong>O número de IDs deve ser um número inteiro de 1 a 100.</strong> do mesmo jeito.
          Enquanto um campo estiver inválido, clicar no botão não gera nada e limpa qualquer saída
          anterior.
        </P>
      </Section>

      <Section title="O alfabeto e a aleatoriedade">
        <P>
          Cada caractere vem do mesmo alfabeto de 64 símbolos que a biblioteca{" "}
          <Ext href="https://github.com/ai/nanoid">nanoid</Ext> usa por padrão: <C>A-Z</C>,{" "}
          <C>a-z</C>, <C>0-9</C>, <C>_</C> e <C>-</C>. É o conjunto base64url do{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4648#section-5">RFC 4648</Ext>, e todos os
          caracteres dele estão no conjunto de caracteres não reservados do{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3986#section-2.3">RFC 3986</Ext>, então um
          ID pode entrar no caminho ou na query string de uma URL sem percent-encoding.
        </P>
        <P>
          A ferramenta tem a sua própria implementação pequena em vez de carregar o pacote. Ela
          preenche um array de bytes com{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>{" "}
          e mantém os 6 bits mais baixos de cada byte. Como 256 é um múltiplo exato de 64, todos
          os caracteres têm a mesma probabilidade e não há viés de módulo. Cada caractere carrega
          exatamente 6 bits, então um ID de 21 caracteres tem 126 bits aleatórios.
        </P>
      </Section>

      <Section title="Qual deve ser o comprimento de um ID?">
        <P>
          A questão é quantos IDs você vai criar antes que dois deles colidam. Abaixo do campo{" "}
          <strong>Comprimento</strong>, a ferramenta mostra a resposta para o comprimento
          informado, calculada a partir do tamanho do alfabeto e do comprimento. Para o padrão de
          21 caracteres, ela mostra:
        </P>
        <Pre label="Estimativa de colisão com comprimento 21">{`
Com cerca de 1,3 × 10¹⁸ IDs, a chance de uma colisão é de 1%. A 1 milhão de IDs por segundo, isso leva 41,4 mil anos.
`}</Pre>
        <P>
          Ela usa a mesma fórmula do limite do aniversário que a{" "}
          <Ext href="https://zelark.github.io/nano-id-cc/">calculadora de colisões de Nano ID</Ext>
          : o número de IDs para 1% de chance de pelo menos uma colisão é a raiz quadrada de 2 ×
          2<sup>bits</sup> × ln(1 / 0,99). A estimativa é atualizada conforme você muda o
          comprimento:
        </P>
        <Table
          caption="Comprimento do Nano ID, bits aleatórios e a estimativa de colisão da ferramenta"
          head={["Comprimento", "Bits aleatórios", "IDs para 1% de chance de uma colisão", "Tempo a 1 milhão de IDs por segundo"]}
          rows={[
            ["8", "48", "2,38 milhões", "2 segundos"],
            ["10", "60", "152 milhões", "3 minutos"],
            ["12", "72", "9,74 bilhões", "3 horas"],
            ["16", "96", "39,9 trilhões", "1,26 ano"],
            ["21 (padrão)", "126", "1,3 × 10¹⁸", "41,4 mil anos"],
            ["32", "192", "1,1 × 10²⁸", "356 trilhões anos"],
          ]}
        />
        <P>
          IDs curtos colidem rápido: 8 caracteres parecem aleatórios, mas chegam a 1% de chance
          de colisão depois de alguns milhões de IDs, então um ID curto usado como chave de banco
          de dados precisa de uma restrição de unicidade e de uma nova tentativa em caso de
          conflito. A calculadora indicada acima também aceita outros alfabetos e outras taxas de
          geração.
        </P>
      </Section>

      <Section title="Pontos de atenção">
        <List>
          <Item>
            <strong>
              IDs podem começar com <C>-</C> ou <C>_</C>.
            </strong>{" "}
            Um ID como <C>-abc…</C> passado para uma ferramenta de linha de comando pode ser lido
            como uma opção, então coloque-o entre aspas ou depois de <C>--</C>.
          </Item>
          <Item>
            <strong>Maiúsculas e minúsculas importam.</strong> <C>aBc</C> e <C>abc</C> são IDs
            diferentes. Uma collation de coluna ou um sistema de arquivos que não diferencia
            maiúsculas de minúsculas junta os dois e reduz silenciosamente o número de valores
            possíveis.
          </Item>
          <Item>
            <strong>Seleção de palavras.</strong> Muitos editores e terminais interrompem a
            seleção por duplo clique no <C>-</C>, então você pode acabar copiando só metade de um
            ID. Use o botão de copiar.
          </Item>
          <Item>
            <strong>Não são ordenáveis.</strong> Nano IDs são aleatórios, então não dizem nada
            sobre a ordem de criação e espalham as inserções por um índice B-tree, como o UUID v4.
          </Item>
        </List>
      </Section>

      <Section title="Nano ID vs UUID">
        <P>
          Um UUID v4 tem 36 caracteres com hifens e carrega 122 bits aleatórios. Um Nano ID padrão
          tem 21 caracteres e carrega 126, porque cada caractere guarda 6 bits em vez dos 4 de um
          dígito hex. Escolha um UUID quando uma coluna de banco de dados, uma API ou uma
          biblioteca espera esse formato, e um Nano ID quando o valor aparece em URLs, nomes de
          arquivos ou qualquer coisa que uma pessoa lê. O{" "}
          <ToolLink id="uuid-generator" locale="pt-BR">
            Gerador de UUID
          </ToolLink>{" "}
          cria UUIDs v4, e o{" "}
          <ToolLink id="random-string-generator" locale="pt-BR">
            gerador de strings aleatórias
          </ToolLink>{" "}
          cobre outros alfabetos, como só hex ou só dígitos.
        </P>
        <Pre label="JavaScript (pacote nanoid)">{`
import { nanoid, customAlphabet } from "nanoid";

nanoid();     // 21 characters, URL-safe alphabet
nanoid(10);   // 10 characters

const hexId = customAlphabet("0123456789abcdef", 16);
hexId();      // 16 hex characters
`}</Pre>
      </Section>

      <Section title="Privado por padrão">
        <P>
          Os IDs são gerados no seu navegador. A ferramenta não os envia para lugar nenhum nem os
          armazena, e eles somem quando você recarrega a página, então copie antes o que
          precisar.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "O que é um Nano ID?",
      answer:
        "Um ID aleatório curto feito de caracteres seguros para URL: A-Z, a-z, 0-9, sublinhado e hífen. O comprimento padrão é de 21 caracteres, o que comporta 126 bits aleatórios.",
    },
    {
      question: "Um Nano ID é mais curto que um UUID?",
      answer:
        "Sim. Um Nano ID padrão tem 21 caracteres, contra 36 de um UUID com hifens, e tem um pouco mais de aleatoriedade: 126 bits contra 122 de um UUID v4.",
    },
    {
      question: "Qual é a probabilidade de colisão de um Nano ID?",
      answer:
        "Com o padrão de 21 caracteres, você precisa de cerca de 1,3 × 10¹⁸ IDs para ter 1% de chance de uma única colisão, o que leva 41,4 mil anos a 1 milhão de IDs por segundo. IDs mais curtos colidem bem antes: com 8 caracteres, a mesma chance de 1% chega depois de cerca de 2,38 milhões de IDs. A ferramenta mostra essa estimativa abaixo do campo Comprimento para qualquer comprimento que você informar.",
    },
    {
      question: "Posso usar um Nano ID em uma URL?",
      answer:
        "Sim. Todos os caracteres estão no conjunto de caracteres não reservados do RFC 3986, então o ID não precisa de percent-encoding em um caminho nem em uma query string.",
    },
    {
      question: "Posso gerar muitos Nano IDs de uma vez?",
      answer:
        "Sim. Defina Número de IDs com qualquer valor de 1 a 100 e clique em Gerar Nanoids. Os IDs aparecem um por linha e um único botão de copiar copia todos.",
    },
  ],
};
