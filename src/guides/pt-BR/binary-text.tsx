import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const lowercase = "abcdefghijklmnopqrstuvwxyz";
const digits = "0123456789";

const toBits = (char: string) => char.charCodeAt(0).toString(2).padStart(8, "0");

const asciiRows = Array.from(uppercase, (upper, index) => {
  const lower = lowercase[index];
  const digit = digits[index];
  return [
    upper,
    <C key="upper">{toBits(upper)}</C>,
    lower,
    <C key="lower">{toBits(lower)}</C>,
    digit ?? "",
    digit ? <C key="digit">{toBits(digit)}</C> : "",
  ];
});

export const guide: ToolGuide = {
  heading: "Decodificador binário: converta binário em texto e texto em binário",
  features: [
    "Decodifique binário (grupos de 8 bits) em texto",
    "Codifique texto em binário de 8 bits separado por espaços",
    "Suporte a UTF-8 para letras acentuadas, caracteres CJK e emoji",
    "Espaços e quebras de linha opcionais na decodificação",
    "Erros claros para dígitos inválidos, bytes incompletos e UTF-8 inválido",
  ],
  body: (
    <>
      <Section title="Decodifique binário ou codifique texto">
        <P>
          Escolha um modo, cole sua entrada e clique no botão. <strong>Decodificar</strong>{" "}
          transforma uma sequência de 0s e 1s em texto: <C>01001000 01101001</C> vira <C>Hi</C>.{" "}
          <strong>Codificar</strong> faz o caminho inverso e escreve cada byte do seu texto como 8
          dígitos binários, separados por um único espaço.
        </P>
        <P>
          Na decodificação, espaços, tabulações e quebras de linha são ignorados, então{" "}
          <C>0100100001101001</C> e um dump de bits dividido em várias linhas são decodificados da
          mesma forma. O texto é tratado como UTF-8, então letras acentuadas, caracteres chineses,
          japoneses ou coreanos e emoji são convertidos nos dois sentidos, não só ASCII puro. A
          conversão roda no seu navegador; a ferramenta não envia nem armazena sua entrada.
        </P>
      </Section>

      <Section title="Como funciona a conversão de binário para texto">
        <P>
          Computadores armazenam texto como bytes, e um byte tem 8 bits. A decodificação tem três
          etapas: dividir os bits em grupos de 8, ler cada grupo como um número de 0 a 255 e então
          decodificar essa sequência de bytes como texto UTF-8. Em ASCII puro, cada caractere
          ocupa exatamente um byte:
        </P>
        <Table
          caption="Decodificando 01001000 01101001"
          head={["Binário", "Decimal", "Hex", "Caractere"]}
          rows={[
            [<C key="b">01001000</C>, "72", "0x48", "H"],
            [<C key="b">01101001</C>, "105", "0x69", "i"],
          ]}
        />
        <P>
          Caracteres fora do ASCII precisam de dois a quatro bytes em UTF-8. Os primeiros bits de
          cada byte indicam a que ele pertence: <C>0xxxxxxx</C> é um caractere de um byte,{" "}
          <C>110xxxxx</C>, <C>1110xxxx</C> e <C>11110xxx</C> iniciam um caractere de dois, três ou
          quatro bytes, e <C>10xxxxxx</C> marca um byte de continuação. É por isso que o
          codificador pode gerar mais grupos do que o número de caracteres do seu texto:
        </P>
        <Table
          caption="Bytes UTF-8 de alguns caracteres"
          head={["Caractere", "Code point", "Bytes", "Binário"]}
          rows={[
            ["A", "U+0041", "1", <C key="b">01000001</C>],
            ["é", "U+00E9", "2", <C key="b">11000011 10101001</C>],
            ["ı (i sem ponto do turco)", "U+0131", "2", <C key="b">11000100 10110001</C>],
            ["中", "U+4E2D", "3", <C key="b">11100100 10111000 10101101</C>],
            ["😀", "U+1F600", "4", <C key="b">11110000 10011111 10011000 10000000</C>],
          ]}
        />
        <P>
          O layout dos bytes é definido na{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3629#section-3">RFC 3629, seção 3</Ext>. A
          codificação é simplesmente o inverso: primeiro os bytes UTF-8, depois cada byte
          completado até 8 dígitos binários.
        </P>
      </Section>

      <Section title="Erros que podem aparecer">
        <P>
          O decodificador para com uma mensagem, em vez de tentar adivinhar, quando a entrada não
          pode ser texto:
        </P>
        <List>
          <Item>
            <strong>String binária inválida. Apenas 0 e 1 são permitidos.</strong> Há na entrada
            algo diferente de 0, 1 ou espaço em branco, como um <C>2</C>, um <C>O</C> digitado no
            lugar de zero ou uma vírgula entre os bytes. Uma entrada vazia gera a mesma mensagem.
          </Item>
          <Item>
            <strong>O comprimento da string binária deve ser múltiplo de 8.</strong> A quantidade
            de bits não se divide em bytes inteiros. A causa mais comum é um zero à esquerda que
            se perdeu: <C>1001000 01101001</C> tem só 15 bits porque o <C>H</C> perdeu seu primeiro{" "}
            <C>0</C>. Complete cada grupo de volta até 8 dígitos.
          </Item>
          <Item>
            <strong>Estes bytes não são um texto UTF-8 válido.</strong> Os bits formam bytes
            inteiros, mas não decodificam como UTF-8, por exemplo um <C>11101001</C> sozinho (um
            byte inicial de três bytes sem nada depois), um byte de continuação solto como{" "}
            <C>10000000</C> ou um emoji cortado no meio. Verifique se falta ou sobra algum byte.
          </Item>
        </List>
      </Section>

      <Section title="Tabela ASCII em binário (A-Z, a-z, 0-9)">
        <P>
          Letras maiúsculas começam com <C>010</C>, minúsculas com <C>011</C>, e os dígitos com{" "}
          <C>0011</C> seguido do dígito em quatro bits. Maiúsculas e minúsculas diferem em um único
          bit (valor 32).
        </P>
        <Table
          caption="Códigos binários de A-Z, a-z e 0-9"
          head={["Caractere", "Binário", "Caractere", "Binário", "Dígito", "Binário"]}
          rows={asciiRows}
        />
      </Section>

      <Section title="Codificações relacionadas">
        <P>
          Os mesmos bytes podem ser escritos em outras notações. Use o{" "}
          <ToolLink id="hex-text" locale="pt-BR">
            conversor de hex para texto
          </ToolLink>{" "}
          para dois dígitos hex por byte, ou o{" "}
          <ToolLink id="base64-text" locale="pt-BR">
            codificador e decodificador Base64
          </ToolLink>{" "}
          para um transporte compacto e seguro em texto. Quando os bits representam um número e
          não texto,{" "}
          <ToolLink id="number-base" locale="pt-BR">
            converta números binários para decimal ou hex
          </ToolLink>{" "}
          com o conversor de bases numéricas. Para pontos e traços em vez de bits, experimente o{" "}
          <ToolLink id="morse-code" locale="pt-BR">
            tradutor de código Morse
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como converto binário em texto?",
      answer:
        "Escolha Decodificar, cole os bits e clique em Decodificar. A ferramenta remove os espaços em branco, divide os bits em bytes de 8 bits e os decodifica como UTF-8, então 01001000 01101001 vira Hi.",
    },
    {
      question: "O que significa 01001000 01101001?",
      answer:
        "É a palavra Hi. 01001000 é 72, o código ASCII de H, e 01101001 é 105, o código de i.",
    },
    {
      question: "Por que o binário precisa ter um múltiplo de 8 bits?",
      answer:
        "O texto é armazenado como bytes e cada byte tem 8 bits, então o decodificador precisa de bytes inteiros. Se a contagem não fecha, geralmente um grupo perdeu um zero à esquerda: complete-o de volta até 8 dígitos.",
    },
    {
      question: "Como converto texto em binário?",
      answer:
        "Escolha Codificar, digite ou cole o texto e clique em Codificar. Cada byte UTF-8 é escrito como 8 dígitos binários separados por um espaço, então A vira 01000001.",
    },
    {
      question: "A conversão de binário para texto funciona com caracteres UTF-8?",
      answer:
        "Sim. A codificação usa UTF-8, então é vira 11000011 10101001 e 中 vira três bytes, e a decodificação lê o UTF-8 de volta. Bytes que não são UTF-8 válido geram um erro em vez de texto embaralhado.",
    },
  ],
};
