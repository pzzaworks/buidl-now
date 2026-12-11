import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// A-M pair with N-Z: each row reads both ways, because ROT13 is its own inverse.
const alphabetRows = Array.from(alphabet.slice(0, 13), (letter, index) => {
  const partner = alphabet[index + 13];
  return [letter, partner, partner, letter];
});

export const guide: ToolGuide = {
  heading: "Decodificador e codificador ROT13",
  features: [
    "Decodifique texto em ROT13",
    "Codifique texto com ROT13",
    "Mantém maiúsculas e minúsculas",
    "Deixa dígitos, pontuação, espaços e quebras de linha inalterados",
    "Copie o resultado com um clique",
  ],
  body: (
    <>
      <Section title="Decodifique ou codifique ROT13">
        <P>
          Cole o seu texto e clique em <strong>Converter (ROT13)</strong>. O mesmo botão
          decodifica e codifica, porque aplicar ROT13 duas vezes devolve o texto original:{" "}
          <C>Uryyb</C> vira <C>Hello</C>, e <C>Hello</C> vira <C>Uryyb</C>.
        </P>
        <P>
          Só as 26 letras latinas A-Z e a-z mudam. Cada uma avança 13 posições e mantém a caixa
          (maiúscula ou minúscula). Dígitos, pontuação, espaços e quebras de linha ficam
          exatamente onde estão, assim como letras acentuadas e outros alfabetos: <C>café</C>{" "}
          vira <C>pnsé</C>. A conversão roda no seu navegador; a ferramenta não envia nem
          armazena o seu texto.
        </P>
      </Section>

      <Section title="Como o ROT13 funciona">
        <P>
          ROT13 significa &quot;rotate by 13 places&quot;, ou seja, rotacionar 13 posições.
          Escreva o alfabeto em um círculo e substitua cada letra pela que está 13 passos à
          frente. Como o alfabeto tem 26 letras, 13 é exatamente metade do círculo, então A e N
          trocam de lugar, B e O trocam de lugar, e assim por diante:
        </P>
        <Table
          caption="Tabela de substituição do ROT13"
          head={["Letra", "Vira", "Letra", "Vira"]}
          rows={alphabetRows}
        />
        <P>
          As letras minúsculas seguem a mesma tabela. Um exemplo passo a passo:{" "}
          <C>Hello, World!</C> vira <C>Uryyb, Jbeyq!</C>. O H vai para U, o e para r, os dois l
          para y, o o para b, e a vírgula, o espaço e o ponto de exclamação são copiados sem
          alteração.
        </P>
      </Section>

      <Section title="Como reconhecer texto em ROT13">
        <P>
          O ROT13 mantém o tamanho das palavras, os espaços e a pontuação, então um texto em
          inglês ainda parece formado por frases, só que com uma grafia estranha. Procure estas
          pistas:
        </P>
        <List>
          <Item>
            Palavras curtas que se repetem: <C>gur</C> (the), <C>naq</C> (and), <C>vf</C> (is),{" "}
            <C>bs</C> (of), <C>gb</C> (to). Uma linha como <C>Gur dhvpx oebja sbk</C> é
            decodificada como <C>The quick brown fox</C>.
          </Item>
          <Item>O próprio nome codificado: <C>EBG13</C> é ROT13.</Item>
          <Item>
            Números e símbolos que fazem sentido enquanto as letras não fazem, como uma data, um
            preço ou a estrutura de uma URL em volta de palavras ilegíveis.
          </Item>
          <Item>
            Letras duplicadas em lugares estranhos: o &quot;ll&quot; do inglês vira <C>yy</C> e
            o &quot;ee&quot; vira <C>rr</C>.
          </Item>
        </List>
        <P>
          Se estiver em dúvida, converta uma vez. Um ROT13 de verdade vira texto legível na hora;
          qualquer outra coisa continua embaralhada.
        </P>
      </Section>

      <Section title="ROT13 vs cifra de César vs ROT47">
        <P>
          O ROT13 é uma cifra de César com deslocamento fixo de 13. Uma{" "}
          <Ext href="https://en.wikipedia.org/wiki/Caesar_cipher">cifra de César</Ext> genérica
          pode usar qualquer deslocamento de 1 a 25, e aí a decodificação precisa do deslocamento
          oposto. Só o 13 é o seu próprio inverso, e é por isso que um único botão basta aqui.
        </P>
        <P>
          O ROT47 rotaciona os 94 caracteres ASCII imprimíveis de <C>!</C> (33) a <C>~</C> (126)
          em 47 posições, então dígitos e pontuação também mudam. O ROT5 rotaciona só os dígitos
          0-9 em 5, e o ROT18 combina o ROT13 para letras com o ROT5 para dígitos. Esta ferramenta
          faz apenas ROT13: ela deixa dígitos e símbolos como estão.
        </P>
      </Section>

      <Section title="ROT13 é criptografia?">
        <P>
          Não. Não há chave, e qualquer pessoa consegue revertê-lo em um passo, então o ROT13 não
          oferece sigilo nenhum. Ele esconde o texto de uma olhada rápida, e é para isso que é
          usado: spoilers e desfechos de piadas na Usenet, dicas de enigmas e de geocaching, e
          desafios de aquecimento em competições CTF.
        </P>
        <P>
          Para proteger dados, use criptografia de verdade de uma biblioteca confiável. Para
          gerar uma impressão digital ou comparar dados sem armazená-los, use um hash, por
          exemplo com o <ToolLink id="hash-generator" locale="pt-BR">gerador de hash</ToolLink>.
          Para outras codificações divertidas, experimente o{" "}
          <ToolLink id="morse-code" locale="pt-BR">tradutor de código Morse</ToolLink> ou o{" "}
          <ToolLink id="binary-text" locale="pt-BR">decodificador binário</ToolLink>.
        </P>
      </Section>

      <Section title="Exemplos">
        <Table
          caption="Exemplos de ROT13"
          head={["Caso", "Entrada", "Saída"]}
          rows={[
            ["Texto simples", <C key="i">Hello World</C>, <C key="o">Uryyb Jbeyq</C>],
            ["Com números e símbolos", <C key="i">Test123!</C>, <C key="o">Grfg123!</C>],
            ["A conversão dupla devolve o original", <C key="i">ABC</C>, <C key="o">NOP → ABC</C>],
          ]}
        />
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como decodifico ROT13?",
      answer:
        "Cole o texto em ROT13 e clique em Converter (ROT13). Decodificar e codificar são a mesma operação, então a saída é o texto original, por exemplo Uryyb, Jbeyq! vira Hello, World!.",
    },
    {
      question: "Por que duas aplicações de ROT13 se anulam?",
      answer:
        "O alfabeto tem 26 letras e o ROT13 desloca 13, então dois deslocamentos somam 26, uma volta completa até a letra inicial. Isso faz do ROT13 o seu próprio inverso.",
    },
    {
      question: "Qual é a diferença entre o ROT13 e a cifra de César?",
      answer:
        "O ROT13 é uma cifra de César com o deslocamento fixo em 13. Uma cifra de César pode usar qualquer deslocamento, e só um deslocamento de 13 decodifica com o mesmo passo que codificou.",
    },
    {
      question: "Como reconheço texto em ROT13?",
      answer:
        "Procure tamanhos de palavra e pontuação normais com uma grafia estranha, e palavras comuns como gur (the), naq (and) e vf (is). Converter uma vez tira a dúvida: um ROT13 de verdade vira texto legível.",
    },
    {
      question: "O ROT13 é seguro?",
      answer:
        "Não. Ele não tem chave e qualquer pessoa consegue revertê-lo na hora. Use-o para esconder spoilers ou respostas de enigmas, nunca para proteger senhas ou dados privados.",
    },
    {
      question: "O que é ROT47?",
      answer:
        "O ROT47 rotaciona todos os 94 caracteres ASCII imprimíveis de ! a ~ em 47 posições, então dígitos e símbolos mudam, além das letras. Esta ferramenta aplica apenas ROT13 e deixa dígitos e símbolos inalterados.",
    },
  ],
};
