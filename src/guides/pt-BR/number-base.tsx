import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/number-base-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Conversor de base numérica: decimal, binário, octal e hex",
  features: [
    "Converta entre decimal, binário, octal e hexadecimal",
    "Conversão em tempo real: edite qualquer um dos quatro campos",
    "Resultados exatos para inteiros de qualquer tamanho",
    "Números negativos em todas as bases",
    "Sinaliza dígitos inválidos em vez de tentar adivinhar",
    "Saída hexadecimal em maiúsculas",
    "Copie cada valor com um clique",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Converta um número entre bases">
        <P>
          A ferramenta tem quatro campos vinculados: <strong>Decimal (base 10)</strong>,{" "}
          <strong>Binário (base 2)</strong>, <strong>Octal (base 8)</strong> e{" "}
          <strong>Hexadecimal (base 16)</strong>. Digite em qualquer um deles e os outros três se
          atualizam enquanto você digita; não há botão de converter. Cada campo tem um botão de
          copiar, e <strong>Redefinir</strong> volta os quatro para <C>0</C>. Limpar um campo faz
          o mesmo.
        </P>
        <Table
          caption="Exemplos de conversão"
          head={["Decimal", "Binário", "Octal", "Hexadecimal"]}
          rows={[
            [<C key="d">42</C>, <C key="b">101010</C>, <C key="o">52</C>, <C key="h">2A</C>],
            [<C key="d">255</C>, <C key="b">11111111</C>, <C key="o">377</C>, <C key="h">FF</C>],
            [<C key="d">493</C>, <C key="b">111101101</C>, <C key="o">755</C>, <C key="h">1ED</C>],
            [<C key="d">1000</C>, <C key="b">1111101000</C>, <C key="o">1750</C>, <C key="h">3E8</C>],
            [<C key="d">3735928559</C>, <C key="b">11011110101011011011111011101111</C>, <C key="o">33653337357</C>, <C key="h">DEADBEEF</C>],
          ]}
        />
        <P>
          A saída hexadecimal fica em maiúsculas. O campo em que você digita mantém o texto como
          foi digitado, então <C>ff</C> continua em minúsculas enquanto o decimal mostra{" "}
          <C>255</C>. Cada campo também aceita o prefixo usual, em maiúsculas ou minúsculas:{" "}
          <C>0b</C> para binário, <C>0o</C> para octal e <C>0x</C> para hex. O binário{" "}
          <C>0b1010</C> gera <C>10</C>, o octal <C>0o755</C> gera <C>493</C> e o hex <C>0x1F</C>{" "}
          gera <C>31</C>.
        </P>
      </Section>

      <Section title="Como funcionam as bases posicionais">
        <P>
          Em um sistema posicional, cada dígito é multiplicado pela base elevada à potência da sua
          posição, contada a partir de 0 da direita para a esquerda. O mesmo valor é escrito de
          forma diferente em cada base:
        </P>
        <Pre label="1000 em cada base">{`
decimal  1000        = 1×10^3
binary   1111101000  = 2^9 + 2^8 + 2^7 + 2^6 + 2^5 + 2^3
octal    1750        = 1×8^3 + 7×8^2 + 5×8^1 + 0×8^0
hex      3E8         = 3×16^2 + 14×16^1 + 8×16^0
`}</Pre>
        <P>
          Um dígito hex corresponde a exatamente quatro bits e um dígito octal a três, e é por
          isso que o hex é a forma usual de escrever bytes, endereços e cores, e o octal
          sobrevive nas permissões de arquivo do Unix, como <C>755</C>. A ferramenta lê os
          dígitos um a um em um{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt">
            BigInt
          </Ext>{" "}
          do JavaScript e escreve o resultado com <C>BigInt.prototype.toString(radix)</C>.
        </P>
      </Section>

      <Section title="Números grandes continuam exatos">
        <P>
          Como os valores são inteiros grandes e não números de ponto flutuante, não há limite
          superior nem arredondamento, mesmo além de{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER">
            Number.MAX_SAFE_INTEGER
          </Ext>{" "}
          (2<sup>53</sup> - 1):
        </P>
        <List>
          <Item>
            O decimal <C>9007199254740993</C> é convertido no hex <C>20000000000001</C>.
          </Item>
          <Item>
            O hex <C>ffffffffffffffff</C>, o maior valor sem sinal de 64 bits, gera o decimal{" "}
            <C>18446744073709551615</C>.
          </Item>
          <Item>
            Sessenta e quatro dígitos <C>F</C>, o maior <C>uint256</C>, geram o decimal{" "}
            <C>115792089237316195423570985008687907853269984665640564039457584007913129639935</C>.
          </Item>
        </List>
        <P>
          Isso torna a ferramenta segura para IDs de 64 bits, valores <C>uint256</C>, hashes e
          chaves privadas escritas como números. Para valores de tokens com casas decimais, o{" "}
          <ToolLink id="eth-unit-converter" locale="pt-BR">
            conversor de unidades de ETH
          </ToolLink>{" "}
          cuida da conversão de escala das unidades.
        </P>
      </Section>

      <Section title="Números negativos">
        <P>
          Todos os campos aceitam um sinal de menos no início, e o resultado mantém o sinal nas
          quatro bases. O decimal <C>-255</C> mostra o binário <C>-11111111</C>, o octal{" "}
          <C>-377</C> e o hex <C>-FF</C>; o binário <C>-101</C> mostra <C>-5</C>. O sinal de menos
          vem antes do prefixo, como em <C>-0x1F</C>. A ferramenta mostra valores com sinal, não
          um padrão de bits em complemento de dois.
        </P>
      </Section>

      <Section title="Entrada inválida">
        <P>
          Cada caractere precisa ser um dígito da base do campo. Quando algum não é, a ferramenta
          o identifica abaixo do campo, limpa os outros três campos e mantém o seu texto para você
          corrigir:
        </P>
        <Table
          caption="Mensagens para entrada inválida"
          head={["Campo", "Você digita", "Mensagem"]}
          rows={[
            ["Decimal", <C key="i">12abc</C>, <C key="m">“a” não é um dígito válido na base 10</C>],
            ["Decimal", <C key="i">3.9</C>, <C key="m">“.” não é um dígito válido na base 10</C>],
            ["Decimal", <C key="i">1e3</C>, <C key="m">“e” não é um dígito válido na base 10</C>],
            ["Binário", <C key="i">1012</C>, <C key="m">“2” não é um dígito válido na base 2</C>],
            ["Hexadecimal", <C key="i">1G</C>, <C key="m">“G” não é um dígito válido na base 16</C>],
          ]}
        />
        <P>
          Frações e notação científica não são suportadas, então <C>3.9</C> e <C>1e3</C> são
          rejeitados em vez de serem lidos como <C>3</C> ou <C>1</C>. Enquanto você tiver digitado
          só um sinal de menos ou um prefixo como <C>0x</C>, a ferramenta espera pelos dígitos sem
          mostrar erro.
        </P>
      </Section>

      <Section title="Privado por padrão">
        <P>
          Todas as conversões rodam no seu navegador. A ferramenta não envia nada pela rede e não
          armazena nada.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            Transforme texto nos seus bytes em hex ou binário com{" "}
            <ToolLink id="hex-text" locale="pt-BR">
              hex para texto
            </ToolLink>{" "}
            e{" "}
            <ToolLink id="binary-text" locale="pt-BR">
              binário para texto
            </ToolLink>
            .
          </Item>
          <Item>
            Calcule modos de arquivo em octal, como <C>755</C>, com a{" "}
            <ToolLink id="chmod-calculator" locale="pt-BR">
              calculadora de chmod
            </ToolLink>
            .
          </Item>
          <Item>
            Converta uma cor hex para RGB e HSL com o{" "}
            <ToolLink id="color-converter" locale="pt-BR">
              conversor de cores
            </ToolLink>
            .
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como converto decimal para hexadecimal?",
      answer:
        "Digite o número no campo Decimal (base 10). O campo Hexadecimal (base 16) se atualiza enquanto você digita, em maiúsculas: 255 vira FF e 1000 vira 3E8.",
    },
    {
      question: "Posso colar um valor hex com o prefixo 0x?",
      answer:
        "Sim. No campo hexadecimal, 0x1F é lido como 31. O campo binário aceita 0b e o campo octal aceita 0o da mesma forma. O prefixo permanece no campo em que você digitou, enquanto os outros campos mostram o valor convertido.",
    },
    {
      question: "Ele lida com números muito grandes?",
      answer:
        "Sim. A conversão usa BigInt, então não há limite de tamanho nem arredondamento: o hex ffffffffffffffff gera exatamente 18446744073709551615, e valores de 256 bits também são convertidos com exatidão.",
    },
    {
      question: "O conversor aceita números negativos ou frações?",
      answer:
        "Números negativos são aceitos em todos os campos: um sinal de menos no início gera um resultado com sinal em todas as bases, então o decimal -255 vira o hex -FF e o binário -101 vira -5. Ele não gera complemento de dois. Frações não são suportadas, e 3.9 é informado como dígito inválido.",
    },
  ],
};
