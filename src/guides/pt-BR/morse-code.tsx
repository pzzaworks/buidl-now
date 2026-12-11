import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every encoded and decoded value below is asserted in
// src/tools/__tests__/morse-code-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Tradutor de código Morse com áudio",
  features: [
    "Traduza texto para código Morse",
    "Decodifique código Morse para texto",
    "Letras, dígitos e 18 sinais de pontuação",
    "Ouça o código Morse como um tom de 600 Hz",
    "Tabela de referência de A-Z e 0-9 integrada",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Traduza texto para código Morse e de volta">
        <P>
          Escolha <strong>Texto para Morse</strong> ou <strong>Morse para texto</strong>, digite
          ou cole a entrada e clique em <strong>Converter para Morse</strong> ou{" "}
          <strong>Converter para texto</strong>. O resultado aparece abaixo, com um botão de
          copiar. <strong>Redefinir</strong> limpa a entrada e o resultado e interrompe qualquer
          reprodução. Abaixo da ferramenta, a <strong>Referência de código Morse</strong> lista os
          códigos de A a Z e de 0 a 9.
        </P>
        <Pre label="Texto para Morse">{`
Hello, World!

.... . .-.. .-.. --- --..-- / .-- --- .-. .-.. -.. -.-.--
`}</Pre>
        <P>
          A saída usa <C>.</C> para ponto e <C>-</C> para traço, um espaço entre as letras e{" "}
          <C>/</C> entre as palavras. Maiúsculas e minúsculas geram o mesmo código, porque o Morse
          não diferencia maiúsculas de minúsculas.
        </P>
        <P>
          As quebras de linha são mantidas. Cada linha é traduzida separadamente, então um texto
          em várias linhas gera Morse no mesmo número de linhas, e decodificar esse Morse
          restaura as quebras de linha:
        </P>
        <Pre label="Duas linhas">{`
Hello
World

.... . .-.. .-.. ---
.-- --- .-. .-.. -..
`}</Pre>
      </Section>

      <Section title="Decodificando código Morse">
        <P>
          Escreva o código do mesmo jeito: pontos e traços, um único espaço entre as letras e{" "}
          <C>/</C> entre as palavras. Dois espaços seguidos também contam como separação de
          palavras, e cada linha de Morse é decodificada em uma linha de texto. O texto
          decodificado sai em maiúsculas.
        </P>
        <Table
          caption="Exemplos de decodificação"
          head={["Entrada de código Morse", "Saída de texto"]}
          rows={[
            [<C key="i">... --- ...</C>, <C key="o">SOS</C>],
            [<C key="i">.... . .-.. .-.. --- / .-- --- .-. .-.. -..</C>, <C key="o">HELLO WORLD</C>],
            [<C key="i">{".-  -..."}</C>, <C key="o">A B</C>],
            [<C key="i">........ .-</C>, <C key="o">?A</C>],
          ]}
        />
        <P>
          Um código que não corresponde a nenhum caractere aparece como <C>?</C>, o que facilita
          encontrar erros de digitação. Só o ponto e o hífen ASCII são lidos como ponto e traço.
          Códigos copiados de uma página que usa o marcador <C>•</C> ou o sinal de menos{" "}
          <C>−</C>, ou que separa as letras com <C>|</C>, são decodificados como <C>?</C>;
          substitua esses caracteres antes.
        </P>
      </Section>

      <Section title="Caracteres suportados">
        <P>
          O tradutor conhece as 26 letras, os 10 dígitos e 18 sinais de pontuação:{" "}
          <C>{`. , ? ' ! / ( ) & : ; = + - _ " $ @`}</C>. As letras, os dígitos e a maior parte da
          pontuação seguem o padrão internacional,{" "}
          <Ext href="https://www.itu.int/rec/R-REC-M.1677-1-200910-I/">ITU-R M.1677-1</Ext>.
          Alguns símbolos, como <C>!</C>, <C>$</C>, <C>_</C> e <C>;</C>, não estão nessa
          recomendação, mas são muito usados por radioamadores.
        </P>
        <Table
          caption="Códigos de pontuação selecionados"
          head={["Caractere", "Código", "Caractere", "Código"]}
          rows={[
            [<C key="a">.</C>, <C key="b">.-.-.-</C>, <C key="c">?</C>, <C key="d">..--..</C>],
            [<C key="a">,</C>, <C key="b">--..--</C>, <C key="c">@</C>, <C key="d">.--.-.</C>],
            [<C key="a">/</C>, <C key="b">-..-.</C>, <C key="c">=</C>, <C key="d">-...-</C>],
          ]}
        />
        <P>Na codificação, caracteres fora desse conjunto são deixados de fora sem aviso:</P>
        <List>
          <Item>
            Letras acentuadas, outros sistemas de escrita e símbolos como <C>#</C> são
            descartados, mas os espaços em volta deles continuam gerando separações de palavras:{" "}
            <C># ok</C> vira <C>/ --- -.-</C>.
          </Item>
          <Item>
            Prosigns não são suportados. <C>SOS</C> é codificado como três letras com intervalos,{" "}
            <C>... --- ...</C>, enquanto os operadores de rádio o transmitem como um único sinal
            contínuo.
          </Item>
        </List>
      </Section>

      <Section title="Ouvindo o código">
        <P>
          Depois de converter texto para Morse, clique em <strong>Reproduzir áudio</strong> para
          ouvi-lo; o botão vira <strong>Parar áudio</strong> durante a reprodução. O som é gerado
          no navegador com a Web Audio API, como um tom senoidal de 600 Hz:
        </P>
        <List>
          <Item>um ponto dura 80 ms e um traço 240 ms, três vezes mais;</Item>
          <Item>a pausa entre os pontos e traços de uma mesma letra é de 80 ms (1 unidade);</Item>
          <Item>
            a pausa entre letras é de 240 ms (3 unidades) e entre palavras de 560 ms (7
            unidades). Uma quebra de linha é tocada como separação de palavras.
          </Item>
        </List>
        <P>
          Essas são as temporizações padrão, e um ponto de 80 ms corresponde a uma velocidade de
          15 palavras por minuto pelo padrão PARIS usual, então a reprodução também serve para
          treinar o ritmo.
        </P>
      </Section>

      <Section title="Como o código Morse é estruturado">
        <P>
          O código Morse dá códigos curtos às letras mais frequentes: <C>E</C> é um único ponto e{" "}
          <C>T</C> um único traço, enquanto letras mais raras como <C>Q</C> (<C>--.-</C>) usam
          quatro elementos. A temporização carrega o resto do significado: um traço dura três
          pontos, o intervalo dentro de uma letra é de um ponto, entre letras de três pontos e
          entre palavras de sete pontos. O Morse escrito substitui esses intervalos por espaços e
          barras.
        </P>
      </Section>

      <Section title="Privado por padrão">
        <P>
          A tradução e o áudio rodam no seu navegador. A ferramenta não envia nada pela rede e
          não armazena nada.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            <ToolLink id="binary-text" locale="pt-BR">Conversor de binário para texto</ToolLink>{" "}
            para outro código formado por dois símbolos.
          </Item>
          <Item>
            <ToolLink id="rot13" locale="pt-BR">Codificador ROT13</ToolLink> para uma substituição
            simples de letras.
          </Item>
          <Item>
            <ToolLink id="ascii-art" locale="pt-BR">Gerador de arte ASCII</ToolLink> para banners
            de texto grandes.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como traduzo texto para código Morse?",
      answer:
        "Escolha Texto para Morse, digite o texto e clique em Converter para Morse. As letras são separadas por espaços e as palavras por uma barra; por exemplo, SOS vira ... --- ...",
    },
    {
      question: "Como decodifico código Morse?",
      answer:
        "Escolha Morse para texto, digite pontos e traços com um espaço entre as letras e uma barra entre as palavras, e clique em Converter para texto. Códigos desconhecidos aparecem como um ponto de interrogação.",
    },
    {
      question: "O tradutor mantém as quebras de linha?",
      answer:
        "Sim. Cada linha é traduzida separadamente, então Hello e World em duas linhas viram .... . .-.. .-.. --- e .-- --- .-. .-.. -.. em duas linhas, e a decodificação devolve HELLO e WORLD em duas linhas de novo.",
    },
    {
      question: "Posso ouvir o código Morse?",
      answer:
        "Sim. Depois de converter texto para Morse, clique em Reproduzir áudio. O código toca como um tom de 600 Hz com pontos de 80 ms, cerca de 15 palavras por minuto, com os intervalos padrão de 1, 3 e 7 pontos. Parar áudio interrompe a reprodução.",
    },
    {
      question: "Quais caracteres são suportados?",
      answer:
        "As letras de A a Z, os dígitos de 0 a 9 e 18 sinais de pontuação: . , ? ' ! / ( ) & : ; = + - _ \" $ @. Outros caracteres, como letras acentuadas, são ignorados na codificação, enquanto as quebras de linha são mantidas.",
    },
  ],
};
