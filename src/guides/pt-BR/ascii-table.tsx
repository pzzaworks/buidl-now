import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// As linhas, contagens e resultados de busca abaixo são verificados contra a ferramenta em
// src/tools/__tests__/ascii-table-guide.test.tsx.

const controlRows = [
  ["0", "0x00", "NUL", <C key="e">\0</C>, "Terminador de string em C"],
  ["9", "0x09", "HT", <C key="e">\t</C>, "Tab"],
  ["10", "0x0A", "LF", <C key="e">\n</C>, "Fim de linha no Linux e no macOS"],
  ["13", "0x0D", "CR", <C key="e">\r</C>, "Usado junto com LF (CR LF) no Windows e em cabeçalhos HTTP"],
  ["27", "0x1B", "ESC", <C key="e">\x1b</C>, "Inicia sequências de cor e de cursor do terminal"],
  ["127", "0x7F", "DEL", "", "Apagar (Delete)"],
];

export const guide: ToolGuide = {
  heading: "Tabela ASCII: códigos decimal, hex, octal e binário",
  features: [
    "Os 128 caracteres ASCII com valores decimal, hex, octal e binário de 8 bits",
    "Nomes e abreviações dos 33 caracteres de controle",
    "Busca por decimal, hex, caractere ou descrição",
    "Filtro por intervalo decimal",
    "Exibe só os caracteres imprimíveis ou só os de controle",
  ],
  body: (
    <>
      <Section title="Encontre o código de um caractere">
        <P>
          A tabela lista os 128 caracteres ASCII, um por linha, com as colunas{" "}
          <strong>Dec</strong>, <strong>Hex</strong>, <strong>Oct</strong>,{" "}
          <strong>Binário</strong>, <strong>Caractere</strong> e <strong>Descrição</strong>. Dá
          para restringir a lista de três formas, que podem ser combinadas:
        </P>
        <List>
          <Item>
            <strong>Pesquisar</strong> compara com o valor decimal, o valor hex, o caractere e os
            nomes dos caracteres de controle, sem diferenciar maiúsculas de minúsculas. Valores
            hex, octais e binários com prefixo, como <C>0x41</C>, são buscados de forma exata.
          </Item>
          <Item>
            <strong>Filtrar por intervalo (decimal)</strong> mantém as linhas de Início até Fim,
            incluindo as duas pontas. De 48 a 57 você tem os dez dígitos.
          </Item>
          <Item>
            <strong>Todos (128)</strong>, <strong>Imprimível (95)</strong> e{" "}
            <strong>Controle (33)</strong> alternam entre grupos de caracteres.{" "}
            <strong>Redefinir</strong> limpa todos os filtros.
          </Item>
        </List>
        <P>
          Uma busca por <C>65</C> retorna duas linhas, porque 65 é tanto um valor decimal quanto
          um valor hex:
        </P>
        <Table
          caption="Resultado da busca por 65"
          head={["Dec", "Hex", "Oct", "Binário", "Caractere", "Descrição"]}
          rows={[
            ["65", "0x41", "101", "01000001", "A", "Caractere “A”"],
            ["101", "0x65", "145", "01100101", "e", "Caractere “e”"],
          ]}
        />
      </Section>

      <Section title="Dicas de busca">
        <List>
          <Item>
            <strong>Números com prefixo são exatos.</strong> <C>0x41</C> ou <C>\x41</C> (hex),{" "}
            <C>0o101</C> (octal) e <C>0b1000001</C> (binário) retornam apenas a linha do 65,{" "}
            <C>A</C>.
          </Item>
          <Item>
            <strong>Números sem prefixo são encontrados em qualquer parte de Dec ou Hex.</strong>{" "}
            <C>41</C> encontra tanto o 41 (<C>)</C>) quanto o 0x41 (<C>A</C>).
          </Item>
          <Item>
            <strong>Um único caractere encontra esse caractere.</strong> <C>a</C> (ou{" "}
            <C>&apos;a&apos;</C> entre aspas) retorna <C>A</C> e <C>a</C>, já que a busca não
            diferencia maiúsculas de minúsculas. Um único dígito também encontra o código com esse
            valor decimal: <C>5</C> retorna ENQ (5) e o dígito <C>5</C> (53).
          </Item>
          <Item>
            <strong>Busque caracteres de controle pelo nome.</strong> <C>LF</C> encontra o line
            feed (10), <C>del</C> encontra o 127, e <C>esc</C> encontra tanto ESC (27) quanto DLE
            (16), cujo nome é Data Link Escape. O rótulo Caractere “X” das linhas imprimíveis não
            entra na busca, então uma palavra como <C>caractere</C> não encontra nada.
          </Item>
          <Item>
            <strong>Espaços em volta da busca são ignorados.</strong> Colar <C> 65 </C> funciona
            igual a <C>65</C>.
          </Item>
          <Item>
            <strong>Início precisa ser menor que Fim.</strong> Um intervalo como 90 a 65 não
            mostra nenhuma linha.
          </Item>
        </List>
      </Section>

      <Section title="Como o ASCII é organizado">
        <P>
          ASCII é um código de 7 bits: 128 valores, de 0 a 127, padronizado como ANSI X3.4 e
          descrito para uso em redes no{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc20">RFC 20</Ext>. A ferramenta mostra a
          coluna binária com 8 dígitos, já que o valor ocupa um byte com o bit mais alto zerado.
        </P>
        <Table
          caption="Faixas do ASCII"
          head={["Faixa (decimal)", "Hex", "Conteúdo"]}
          rows={[
            ["0-31 e 127", "0x00-0x1F, 0x7F", "Caracteres de controle (33)"],
            ["32", "0x20", "Espaço, mostrado como ␣ na coluna Caractere"],
            ["48-57", "0x30-0x39", "Dígitos 0-9"],
            ["65-90", "0x41-0x5A", "Maiúsculas A-Z"],
            ["97-122", "0x61-0x7A", "Minúsculas a-z"],
            ["Resto de 33-126", "", "Pontuação e símbolos"],
          ]}
        />
        <P>A organização tem algumas propriedades úteis:</P>
        <List>
          <Item>
            Uma letra maiúscula e sua forma minúscula diferem em 32 (<C>0x20</C>, um único bit):{" "}
            <C>A</C> é 65 e <C>a</C> é 97, então inverter esse bit troca a caixa da letra.
          </Item>
          <Item>
            O valor de um dígito é o seu código menos 48: <C>7</C> é 55.
          </Item>
          <Item>
            O grupo Imprimível (32 a 126) inclui o espaço. O grupo Controle vai de 0 a 31 mais o
            127 (DEL), por isso tem 33 itens.
          </Item>
        </List>
      </Section>

      <Section title="Caracteres de controle que você vai encontrar">
        <Table
          caption="Caracteres de controle comuns"
          head={["Dec", "Hex", "Nome", "Escape", "Onde aparece"]}
          rows={controlRows}
        />
        <P>
          Os finais de linha são a fonte mais comum de problemas: um arquivo gravado no Windows
          termina cada linha com CR LF (13 10), enquanto as ferramentas Unix esperam só LF. Um{" "}
          <C>\r</C> perdido no fim de uma linha quebra scripts de shell e comparações de strings.
          O{" "}
          <ToolLink id="hex-text" locale="pt-BR">
            Codificador/decodificador Hex
          </ToolLink>{" "}
          mostra os bytes brutos de um texto, para você identificar os pares <C>0d 0a</C>.
        </P>
      </Section>

      <Section title="ASCII no código">
        <Pre label="JavaScript">{`
"A".charCodeAt(0);                       // 65
String.fromCharCode(0x41);               // "A"
(65).toString(16);                       // "41"
(65).toString(2).padStart(8, "0");       // "01000001"
String.fromCharCode("g".charCodeAt(0) ^ 0x20); // "G"
`}</Pre>
        <Pre label="Shell">{`
printf '%d\\n' "'A"    # 65
printf '\\x41\\n'      # A
printf 'A' | xxd      # hex dump shows the byte 41
`}</Pre>
      </Section>

      <Section title="Além do 127">
        <P>
          A tabela para no 127 porque o ASCII para aí. Os valores de 128 a 255 não são ASCII: as
          chamadas tabelas de ASCII estendido são páginas de código separadas, como ISO-8859-1 ou
          Windows 1252, que não concordam entre si. Hoje o texto é quase sempre{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3629">UTF-8</Ext>, que mantém de 0 a 127
          exatamente como no ASCII e codifica todos os outros caracteres em dois a quatro bytes,
          cada um com valor 128 ou maior. Por isso, qualquer arquivo ASCII também é UTF-8 válido.
        </P>
        <P>
          Para caracteres fora do ASCII, use o{" "}
          <ToolLink id="unicode-escape" locale="pt-BR">
            Codificador de escape Unicode
          </ToolLink>
          ; para converter strings inteiras, o{" "}
          <ToolLink id="binary-text" locale="pt-BR">
            Codificador/decodificador binário
          </ToolLink>
          ; e para valores isolados em qualquer base, o{" "}
          <ToolLink id="number-base" locale="pt-BR">
            Conversor de base numérica
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Privacidade">
        <P>
          A tabela é gerada no seu navegador e a busca nunca sai da página. Nada do que você
          digita é enviado a um servidor.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Qual é o código ASCII do A?",
      answer:
        "O A maiúsculo é 65 em decimal, 0x41 em hex, 101 em octal e 01000001 em binário. O a minúsculo é 97 (0x61), exatamente 32 a mais, o que vale para todas as letras.",
    },
    {
      question: "Quantos caracteres ASCII existem?",
      answer:
        "128, numerados de 0 a 127. Desses, 95 são imprimíveis (de 32 a 126, incluindo o espaço) e 33 são caracteres de controle (de 0 a 31, mais o 127 do DEL).",
    },
    {
      question: "Qual é a diferença entre LF e CR?",
      answer:
        "LF (line feed, 10, \\n) termina uma linha no Linux e no macOS. CR (carriage return, 13, \\r) é usado junto com o LF, como CR LF, no Windows e em protocolos como o HTTP. Misturar os dois é uma causa comum de scripts quebrados e comparações de texto que falham.",
    },
    {
      question: "Como encontro um caractere pelo código hex?",
      answer:
        "Digite o código com o prefixo, como 0x41 ou \\x41, e a tabela mostra exatamente essa linha (65, A). Sem o prefixo, 41 é procurado em qualquer parte das colunas decimal e hex, então retorna tanto o 41 quanto o 0x41. Os prefixos octal (0o101) e binário (0b1000001) funcionam do mesmo jeito.",
    },
    {
      question: "O ASCII estendido (128 a 255) está incluído?",
      answer:
        "Não. O ASCII só define de 0 a 127. Os valores acima disso pertencem a outras codificações, como ISO-8859-1, Windows 1252 ou UTF-8, e representam caracteres diferentes em cada uma, por isso a tabela não os lista.",
    },
  ],
};
