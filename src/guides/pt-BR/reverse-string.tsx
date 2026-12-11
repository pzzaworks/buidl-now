import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every reversed output and count below is asserted in
// src/tools/__tests__/reverse-string-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Inverter texto: escreva um texto de trás para frente online",
  features: [
    "Inverta o texto caractere por caractere enquanto digita",
    "Emoji, bandeiras e letras acentuadas continuam intactos",
    "Funciona com texto de várias linhas",
    "Jogue o texto invertido de volta para a entrada",
    "Contagem de caracteres e palavras da entrada",
    "Copie o texto invertido com um clique",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Inverta qualquer texto">
        <P>
          Digite ou cole em <strong>Texto de entrada</strong> e a versão invertida aparece em{" "}
          <strong>Texto invertido</strong> enquanto você digita, com um botão de copiar. Não há
          botão para clicar. Abaixo dos dois campos, <strong>Caracteres</strong> e{" "}
          <strong>Palavras</strong> mostram as contagens da entrada.
        </P>
        <Pre label="Texto de entrada → Texto invertido">{`Hello, World!
!dlroW ,olleH`}</Pre>
        <P>
          Aqui, <strong>Caracteres</strong> mostra 13 e <strong>Palavras</strong> mostra 2. As
          palavras são contadas como trechos de texto separados por espaços, tabulações ou quebras
          de linha, então a pontuação continua fazendo parte da palavra em que encosta.
        </P>
        <List>
          <Item>
            <strong>Inverter entrada/saída</strong> copia o texto invertido para a entrada, o que
            o inverte de novo. Trocar <C>stressed</C> deixa <C>desserts</C> na entrada e{" "}
            <C>stressed</C> de volta na saída. O botão fica desativado enquanto não houver nada
            para trocar.
          </Item>
          <Item>
            <strong>Redefinir</strong> limpa a entrada e, com ela, a saída e as contagens.
          </Item>
        </List>
      </Section>

      <Section title="O que é invertido">
        <P>
          A entrada inteira é invertida como uma única string, incluindo espaços, pontuação e
          quebras de linha. Isso significa que a ordem das linhas se inverte, assim como as letras
          dentro delas, e a ordem das palavras também. A ferramenta não inverte a ordem das
          palavras mantendo cada palavra legível.
        </P>
        <Table
          caption="Exemplos de texto invertido"
          head={["Texto de entrada", "Texto invertido", "Observação"]}
          rows={[
            [<C key="i">Hello, World!</C>, <C key="o">!dlroW ,olleH</C>, "A pontuação e os espaços também mudam de lugar"],
            [<C key="i">never odd or even</C>, <C key="o">neve ro ddo reven</C>, "Um palíndromo: as mesmas letras, mas os espaços caem em outro lugar"],
            [<C key="i">stressed</C>, <C key="o">desserts</C>, "Um semordnilap: outra palavra quando lida de trás para frente"],
            [<C key="i">first / second (duas linhas)</C>, <C key="o">dnoces / tsrif</C>, "A segunda linha vem primeiro"],
            [<C key="i">0x1234</C>, <C key="o">4321x0</C>, "Invertido por caractere, não por byte"],
          ]}
        />
        <P>
          A última linha importa para dados hex. Inverter <C>0x1234</C> caractere por caractere dá{" "}
          <C>4321x0</C>, o que não é uma troca de bytes: os bytes <C>12 34</C> em ordem inversa são{" "}
          <C>34 12</C>. Se você está convertendo entre big-endian e little-endian, inverta os
          bytes em pares de dígitos hex.
        </P>
      </Section>

      <Section title="Emoji e letras acentuadas">
        <P>
          A ferramenta inverte grapheme clusters, as unidades que um leitor vê como um único
          caractere, conforme definido pelas regras de{" "}
          <Ext href="https://www.unicode.org/reports/tr29/">segmentação de texto Unicode</Ext>.
          Muitos caracteres são armazenados como mais de uma unidade de código, e inverter as
          unidades de código cruas os quebraria. Manter os clusters inteiros significa que:
        </P>
        <List>
          <Item>
            <strong>Os emoji continuam intactos.</strong> <C>a😀b</C> vira <C>b😀a</C>.
            Bandeiras, emoji de família montados com joiners e emoji com tom de pele são, cada um,
            um único cluster, então <C>🇹🇷 👨‍👩‍👧 👍🏽</C> vira <C>👍🏽 👨‍👩‍👧 🇹🇷</C>.
          </Item>
          <Item>
            <strong>Os acentos ficam na sua letra.</strong> Se <C>café</C> for digitado como{" "}
            <C>e</C> mais o acento combinante U+0301, o acento se move junto com o <C>e</C> e o
            resultado é <C>éfac</C>, o mesmo que com o <C>é</C> pré-composto (U+00E9).
          </Item>
          <Item>
            <strong>Caracteres conta o que você vê.</strong> Um emoji conta como 1, então{" "}
            <C>a😀b</C> mostra 3 e <C>🇹🇷 👨‍👩‍👧 👍🏽</C> mostra 5, incluindo os espaços.
          </Item>
        </List>
        <P>
          Para fazer o mesmo no seu código, divida o texto com{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
            Intl.Segmenter
          </Ext>{" "}
          em vez de <C>split(&quot;&quot;)</C>:
        </P>
        <Pre label="JavaScript: inverter por grapheme cluster">{`const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
const reversed = Array.from(segmenter.segment(text), (s) => s.segment)
  .reverse()
  .join("");`}</Pre>
      </Section>

      <Section title="Quando um texto invertido é útil">
        <List>
          <Item>Para verificar se uma palavra ou frase é um palíndromo.</Item>
          <Item>Para gerar strings de teste para parsers, índices de busca e rotinas de ordenação.</Item>
          <Item>Para charadas, jogos de palavras e efeitos simples de texto espelhado.</Item>
        </List>
        <P>
          Inverter não é criptografar nem ofuscar: qualquer pessoa pode desfazer isso com a mesma
          ferramenta.
        </P>
      </Section>

      <Section title="Ferramentas de texto relacionadas">
        <P>
          Para outra transformação simples de letras, experimente a{" "}
          <ToolLink id="rot13" locale="pt-BR">cifra ROT13</ToolLink>. Para ver as unidades de
          código e os escapes por trás de um emoji ou acento, use o{" "}
          <ToolLink id="unicode-escape" locale="pt-BR">codificador de escapes Unicode</ToolLink> ou
          o <ToolLink id="hex-text" locale="pt-BR">codificador hex</ToolLink>. Para mudar
          maiúsculas e minúsculas, use o{" "}
          <ToolLink id="case-converter" locale="pt-BR">conversor de maiúsculas e minúsculas</ToolLink>,
          e para estatísticas de palavras, frases e tempo de leitura, o{" "}
          <ToolLink id="text-analyzer" locale="pt-BR">analisador de texto</ToolLink>.
        </P>
      </Section>

      <Section title="Privado por padrão">
        <P>
          O texto é invertido no seu navegador enquanto você digita. A ferramenta não faz nenhuma
          requisição de rede com a sua entrada e não a armazena.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como inverto uma string online?",
      answer:
        "Digite ou cole o seu texto em Texto de entrada. A versão invertida aparece na hora em Texto invertido, com um botão de copiar. Inverter entrada/saída leva o resultado de volta para a entrada.",
    },
    {
      question: "Ela inverte palavras ou letras?",
      answer:
        "Letras. O texto inteiro é invertido caractere por caractere, incluindo espaços e quebras de linha, então tanto as letras dentro de cada palavra quanto a ordem das palavras são invertidas.",
    },
    {
      question: "Funciona com emoji e letras acentuadas?",
      answer:
        "Sim. A ferramenta inverte grapheme clusters em vez de unidades de código UTF-16, então emoji, bandeiras, tons de pele e letras com acentos combinantes continuam intactos. a😀b vira b😀a, e o emoji conta como um caractere.",
    },
    {
      question: "Como verifico se uma palavra é um palíndromo?",
      answer:
        "Cole-a e compare a entrada com o texto invertido: racecar invertido continua racecar. Para frases, remova antes os espaços e a pontuação e converta tudo para maiúsculas ou minúsculas, porque o texto é invertido exatamente como foi escrito, então never odd or even volta como neve ro ddo reven.",
    },
  ],
};
