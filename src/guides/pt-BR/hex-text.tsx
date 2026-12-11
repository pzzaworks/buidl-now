import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every hex string and decoded value below is asserted in
// src/tools/__tests__/hex-text-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Conversor de texto para hex e de hex para texto",
  features: [
    "Codifique texto como bytes UTF-8 em hexadecimal minúsculo, dois dígitos por byte",
    "Decodifique hex de volta para texto UTF-8, com mensagens de erro claras para entradas inválidas",
    "Aceita o prefixo 0x ou 0X e espaços ou quebras de linha entre os bytes",
    "Copie o resultado com um clique",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Converta texto em hex e vice-versa">
        <P>
          Escolha <strong>Codificar (texto → hex)</strong> ou{" "}
          <strong>Decodificar (hex → texto)</strong>, cole a sua entrada e clique em{" "}
          <strong>Codificar para hex</strong> ou <strong>Decodificar para texto</strong>. O
          resultado aparece abaixo com um botão de copiar. Trocar de modo limpa o resultado, e{" "}
          <strong>Redefinir</strong> limpa as duas caixas.
        </P>
        <Table
          caption="Exemplos de conversão hex"
          head={["Modo", "Entrada", "Resultado"]}
          rows={[
            ["Codificar", <C key="i">Hello</C>, <C key="o">48656c6c6f</C>],
            ["Codificar", <C key="i">Hello World</C>, <C key="o">48656c6c6f20576f726c64</C>],
            ["Decodificar", <C key="i">48656c6c6f</C>, <C key="o">Hello</C>],
            ["Decodificar", <C key="i">48 65 6c 6c 6f</C>, <C key="o">Hello</C>],
            ["Decodificar", <C key="i">0x48656c6c6f</C>, <C key="o">Hello</C>],
          ]}
        />
        <P>
          A saída codificada sai em minúsculas, sem separadores e sem o prefixo <C>0x</C>. Na
          decodificação, espaços, tabulações e quebras de linha são removidos primeiro, então um
          dump hex dividido em pares de bytes ou em linhas é decodificado do mesmo jeito, e um{" "}
          <C>0x</C> ou <C>0X</C> inicial é aceito.
        </P>
      </Section>

      <Section title="Como funciona a codificação hex">
        <P>
          Hexadecimal é base 16: os dígitos <C>0-9</C> e as letras <C>a-f</C>. Um dígito hex
          guarda 4 bits, então dois dígitos descrevem um byte, de <C>00</C> a <C>ff</C>. Em ASCII,
          cada caractere é um byte: <C>H</C> é 72, que é <C>48</C> em hex, e <C>e</C> é 101, que é{" "}
          <C>65</C>. Escrever esses bytes um depois do outro dá <C>48656c6c6f</C> para{" "}
          <C>Hello</C>. Um espaço é <C>20</C> e uma quebra de linha (line feed) é <C>0a</C>.
        </P>
        <P>
          O mapeamento completo está na{" "}
          <ToolLink id="ascii-table" locale="pt-BR">
            tabela ASCII
          </ToolLink>
          , e a <Ext href="https://www.rfc-editor.org/rfc/rfc20">RFC 20</Ext> é o padrão ASCII
          original para uso em redes.
        </P>
      </Section>

      <Section title="Acentos, outros alfabetos e emoji">
        <P>
          O texto é convertido para os seus bytes UTF-8 antes de ser escrito em hex, então a saída
          bate com a do <C>xxd</C>, do Node.js e do viem. Caracteres ASCII continuam ocupando um
          byte; os outros caracteres ocupam de dois a quatro bytes, e a decodificação lê os bytes
          de volta como UTF-8:
        </P>
        <Table
          caption="Hex UTF-8 para caracteres não ASCII"
          head={["Texto", "Hex"]}
          rows={[
            [<C key="i">é</C>, <C key="u">c3a9</C>],
            [<C key="i">€</C>, <C key="u">e282ac</C>],
            [<C key="i">😀</C>, <C key="u">f09f9880</C>],
          ]}
        />
      </Section>

      <Section title="Entradas que o decodificador rejeita">
        <P>A decodificação mostra uma mensagem de erro e deixa o resultado vazio quando:</P>
        <List>
          <Item>
            o hex tem um número ímpar de dígitos, como <C>48656c6c6</C>, normalmente um zero à
            esquerda que faltou ou uma cópia que foi cortada;
          </Item>
          <Item>
            ele contém qualquer coisa além de dígitos hex, espaços em branco e um <C>0x</C> ou{" "}
            <C>0X</C> inicial, como os dois-pontos em <C>48:65</C> ou o <C>G</C> em <C>4G</C>;
          </Item>
          <Item>
            os bytes não são texto UTF-8 válido, como <C>e9</C> (<C>é</C> em Latin-1) ou{" "}
            <C>d83d</C> (metade de um emoji em UTF-16).
          </Item>
        </List>
      </Section>

      <Section title="Strings hex na Web3">
        <P>
          As ferramentas do Ethereum escrevem bytes como hex com prefixo <C>0x</C>, então textos
          curtos aparecem com frequência como hex em calldata, dados de eventos, slots de storage
          e valores <C>bytes32</C>. Colar <C>0x48656c6c6f</C> aqui mostra <C>Hello</C>. Em
          Solidity, <C>bytes(&quot;Hello&quot;)</C> é esse mesmo <C>0x48656c6c6f</C>.
        </P>
        <P>
          Um valor <C>bytes32</C> é preenchido à direita com bytes zero, que decodificam para
          caracteres NUL invisíveis; remova antes os pares <C>00</C> do final. No código, use um
          helper que entenda UTF-8:
        </P>
        <Pre label="TypeScript (viem)">{`
import { hexToString, stringToHex } from "viem";

stringToHex("Hello");          // "0x48656c6c6f"
hexToString("0x48656c6c6f");   // "Hello"
`}</Pre>
        <P>
          Mensagens de revert são codificadas em ABI, não são texto hex simples; decodifique-as com
          o{" "}
          <ToolLink id="revert-reason-decoder" locale="pt-BR">
            decodificador de motivo de revert
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Privado por padrão">
        <P>
          A conversão roda no seu navegador. A ferramenta não envia nada pela rede e não armazena
          nada.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            <ToolLink id="binary-text" locale="pt-BR">
              Binário para texto
            </ToolLink>{" "}
            mostra os mesmos bytes como 0s e 1s, com suporte a UTF-8.
          </Item>
          <Item>
            <ToolLink id="number-base" locale="pt-BR">
              Conversor de base numérica
            </ToolLink>{" "}
            para números individuais em hex, decimal e binário.
          </Item>
          <Item>
            <ToolLink id="base64-text" locale="pt-BR">
              Codificador Base64
            </ToolLink>{" "}
            para uma codificação de bytes em texto mais compacta.
          </Item>
          <Item>
            <ToolLink id="keccak-hash" locale="pt-BR">
              Hash Keccak-256
            </ToolLink>{" "}
            para calcular o hash de texto ou de entrada hex.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como converter hex em texto?",
      answer:
        "Escolha Decodificar (hex → texto), cole o hex e clique em Decodificar para texto. Espaços, quebras de linha e um 0x inicial são aceitos, então 0x48656c6c6f e 48 65 6c 6c 6f decodificam para Hello.",
    },
    {
      question: "Como fica Hello em hex?",
      answer:
        "48656c6c6f. Cada caractere ASCII é um byte, escrito como dois dígitos hex: 48 65 6c 6c 6f.",
    },
    {
      question: "A ferramenta lida com acentos e emoji?",
      answer:
        "Sim. O texto é codificado como bytes UTF-8, então é vira c3a9, € vira e282ac e 😀 vira f09f9880, igual ao xxd, ao Node.js e ao viem. A decodificação lê os bytes de volta como UTF-8.",
    },
    {
      question: "Por que a decodificação mostra um erro?",
      answer:
        "A entrada tem um número ímpar de dígitos hex, contém caracteres além de 0-9, a-f, espaços em branco e um 0x inicial, ou os bytes dela não são texto UTF-8 válido. A mensagem abaixo dos botões diz qual é o caso.",
    },
  ],
};
