import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every signature, component and message below is asserted in
// src/tools/__tests__/ecdsa-signature-guide.test.tsx against the tool and viem. The
// example is "Hello World!" signed with personal_sign by the demo private key 1, a
// trivially guessable key that must never hold funds.
const demoKey = "0x0000000000000000000000000000000000000000000000000000000000000001";
const demoAddress = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";
const r = "0x7b994b87f3ce1d0be4082d5303642836b33df8ffcd3e112342792f99a1dd05c4";
const s = "0x56bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157";
const signature = `${r}${s.slice(2)}1c`;
const compactS = "0xd6bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157";
const highS = `${r}a9429e1d027a29a938cafa58c81fe01be6e870538a090e7cad7300dc7e44bfea1b`;

const vRows = [
  [
    "1b / 1c",
    "27 / 28",
    "0 (par) / 1 (ímpar)",
    "personal_sign, EIP-712 e o que o ecrecover do Solidity espera",
  ],
  [
    "00 / 01",
    "0 / 1",
    "0 (par) / 1 (ímpar)",
    "A paridade Y bruta, como em transações tipadas (EIP-2930, EIP-1559)",
  ],
  [
    "25 / 26",
    "37 / 38",
    "0 (Chain ID: 1) / 1 (Chain ID: 1)",
    "Transação legada EIP-155 na chain 1",
  ],
].map((row) => row.map((cell, index) => (index === 0 ? <C key="v">{cell}</C> : cell)));

export const guide: ToolGuide = {
  heading: "Analisador de assinaturas ECDSA: separe r, s e v",
  features: [
    "Separa uma assinatura Ethereum de 65 bytes em r, s e v",
    "Mostra a paridade Y para v de 27/28 e 0/1, e o chain id para valores de v EIP-155 a partir de 35",
    "Marca qualquer outro valor de v como inválido em vez de adivinhar um chain id",
    "Decodifica assinaturas compactas EIP-2098 de 64 bytes em r, s, v e paridade Y",
    "Avisa sobre assinaturas com s alto (EIP-2) e mostra a assinatura equivalente com s baixo",
    "Prefixo 0x opcional, espaços em volta ignorados",
    "Analisa enquanto você digita, sem requisição de rede",
  ],
  body: (
    <>
      <Section title="Separe uma assinatura em r, s e v">
        <P>
          Cole uma assinatura em <strong>Assinatura (string hex)</strong>. A ferramenta a analisa
          enquanto você digita (o botão <strong>Analisar</strong> executa o mesmo passo de novo) e
          mostra quatro campos: <strong>Componente: r</strong>, <strong>Componente: s</strong> e{" "}
          <strong>Componente: v</strong>, cada um em hex, e <strong>Paridade Y</strong>.{" "}
          <strong>Redefinir</strong> limpa tudo.
        </P>
        <P>
          Este é <C>Hello World!</C> assinado com <C>personal_sign</C> pela chave privada de
          demonstração <C>{demoKey}</C> (endereço <C>{demoAddress}</C>). Chaves como esta são
          chaves de demonstração fáceis de adivinhar: qualquer pessoa consegue assinar com elas,
          então nunca envie fundos para os endereços delas.
        </P>
        <Pre label="Entrada">{signature}</Pre>
        <Pre label="Saída">{`
Componente: r  ${r}
Componente: s  ${s}
Componente: v  0x1c (28)
Paridade Y     1 (ímpar)
`}</Pre>
        <P>
          O prefixo <C>0x</C> é opcional, e espaços e quebras de linha em volta são ignorados. Um{" "}
          <C>0X</C> maiúsculo ou qualquer caractere não hex gera <C>String hex inválida</C>;
          qualquer tamanho diferente de 128 ou 130 caracteres hex gera{" "}
          <C>A assinatura deve ter 64 ou 65 bytes (128 ou 130 caracteres hex)</C>. A ferramenta
          verifica se r e s estão entre 1 e n - 1 e sinaliza um s alto, mas não verifica se a
          assinatura pertence a alguma mensagem.
        </P>
      </Section>

      <Section title="O que são r, s e v">
        <P>
          O Ethereum assina com ECDSA na curva{" "}
          <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext>. Quem assina escolhe um
          número de uso único k, calcula o ponto k·G e usa a coordenada x dele (mod n) como{" "}
          <strong>r</strong>. O <strong>s</strong> liga r ao hash da mensagem e à chave privada.
          Cada um tem 32 bytes. Só com r e s, duas chaves públicas poderiam ter gerado a
          assinatura; o <strong>v</strong> diz qual delas, registrando se a coordenada y de k·G é
          par ou ímpar (a paridade Y). É isso que permite ao <C>ecrecover</C> retornar um
          endereço a partir de um hash e de uma assinatura.
        </P>
        <P>
          A forma de 65 bytes é r, depois s, depois um byte v. O byte v aparece em três estilos:
        </P>
        <Table
          head={["Byte v", "Decimal", "Paridade Y exibida", "Onde você o encontra"]}
          rows={vRows}
        />
        <P>
          A <Ext href="https://eips.ethereum.org/EIPS/eip-155">EIP-155</Ext> define{" "}
          <C>v = chainId × 2 + 35 + yParity</C> para transações legadas, então só um v de 35 ou
          mais carrega um chain id: <C>chainId = (v - 35) &gt;&gt; 1</C>, e a paridade Y é o bit
          mais baixo de <C>v - 35</C>. Um único byte só comporta chain ids até 110 (v = 255),
          então valores EIP-155 da maioria das redes nunca aparecem em uma assinatura de 65
          bytes. Qualquer outro v (2 a 26 e 29 a 34) não é um valor de recuperação válido. A
          ferramenta mostra a Paridade Y como <C>Desconhecida (v inválido)</C> e avisa, para v =
          29:{" "}
          <C>
            v = 29 não é um valor de recuperação válido. Esperado: 27 ou 28, 0 ou 1, ou um valor
            EIP-155 de 35 ou mais (chainId × 2 + 35 + paridade Y).
          </C>{" "}
          Um v desses em uma assinatura de mensagem geralmente indica uma assinatura corrompida
          ou montada errado.
        </P>
      </Section>

      <Section title="Assinaturas compactas de 64 bytes (EIP-2098)">
        <P>
          A <Ext href="https://eips.ethereum.org/EIPS/eip-2098">EIP-2098</Ext> elimina o byte v
          guardando a paridade Y no bit mais alto de s, que é sempre 0 em uma assinatura canônica
          (com s baixo). Os 32 bytes seguintes passam a se chamar <C>yParityAndS</C>. Não
          confunda isso com um v de 0 ou 1: essa é uma assinatura de 65 bytes com a paridade Y
          bruta, e não uma assinatura compacta. A forma compacta da assinatura de exemplo é r
          seguido de:
        </P>
        <Pre label="yParityAndS">{compactS}</Pre>
        <P>
          A ferramenta decodifica entradas de 64 bytes como EIP-2098. O bit mais alto da segunda
          palavra é a paridade Y, e zerá-lo resulta em s: aqui o primeiro dígito hex <C>d</C>{" "}
          vira <C>5</C>, então <strong>Componente: s</strong> mostra <C>{s}</C>,{" "}
          <strong>Componente: v</strong> mostra <C>0x1c (28)</C> (27 + paridade Y, já que uma
          assinatura compacta não guarda v) e <strong>Paridade Y</strong> mostra{" "}
          <C>1 (ímpar)</C>: os mesmos valores da assinatura de 65 bytes. Uma nota acima dos campos
          repete a palavra <C>yParityAndS</C> bruta.
        </P>
        <Pre label="TypeScript (viem)">{`
import {
  compactSignatureToSignature,
  parseCompactSignature,
  parseSignature,
  serializeSignature,
} from "viem";

const { r, s, v, yParity } = parseSignature(signature65);
const signature65again = serializeSignature(
  compactSignatureToSignature(parseCompactSignature(compact64)),
);
`}</Pre>
      </Section>

      <Section title="s baixo e maleabilidade">
        <P>
          Para toda assinatura válida (r, s) existe uma segunda, (r, n − s), com a paridade
          oposta, que recupera o mesmo endereço. Desde a{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-2">EIP-2</Ext>, as transações precisam
          usar o valor baixo, s ≤ n/2 ={" "}
          <C>0x7fffffffffffffffffffffffffffffff5d576e7357a4501ddfe92f46681b20a0</C>, e bibliotecas
          como o <C>ECDSA</C> da OpenZeppelin rejeitam um s alto. O <C>ecrecover</C> puro não
          rejeita.
        </P>
        <P>
          A ferramenta sinaliza um s alto. A gêmea invertida da assinatura de exemplo,{" "}
          <C>{highS}</C>, mostra s como{" "}
          <C>0xa9429e1d027a29a938cafa58c81fe01be6e870538a090e7cad7300dc7e44bfea</C>, v como{" "}
          <C>0x1b (27)</C> e Paridade Y como <C>0 (par)</C>, com o aviso{" "}
          <C>
            s alto: s é maior que n/2. A EIP-2 rejeita essa forma em transações, e bibliotecas
            como o ECDSA da OpenZeppelin também a rejeitam. A gêmea com s baixo (n - s com a
            paridade Y oposta) recupera o mesmo signatário.
          </C>{" "}
          Abaixo dos campos, <strong>Assinatura normalizada com s baixo</strong> mostra a gêmea no
          mesmo formato da entrada, que aqui é de novo a assinatura original. O byte v se inverte
          dentro do próprio estilo: 27 e 28 trocam de lugar, 0 e 1 trocam de lugar, e um v
          EIP-155 muda em uma unidade. Com um v inválido a paridade é desconhecida, então só o
          aviso aparece.
        </P>
      </Section>

      <Section title="Erros comuns e ferramentas relacionadas">
        <List>
          <Item>
            <strong>Passar 0/1 para o ecrecover.</strong> O <C>ecrecover</C> do Solidity espera
            27 ou 28; some 27 a uma paridade Y bruta antes.
          </Item>
          <Item>
            <strong>Ordem de bytes errada.</strong> O layout de 65 bytes do Ethereum é r, s, v.
            Algumas APIs retornam os três como campos separados, e assinaturas de mensagem no
            estilo Bitcoin colocam o byte de recuperação primeiro; remonte os bytes na ordem r, s,
            v antes de colar.
          </Item>
          <Item>
            <strong>Cortar no lugar errado.</strong> r são os caracteres hex de 1 a 64 depois de{" "}
            <C>0x</C>, s vai de 65 a 128 e v de 129 a 130. Um byte a mais em qualquer lugar
            desloca todos os campos, e é por isso que a ferramenta rejeita outros tamanhos.
          </Item>
          <Item>
            <strong>Esperar que o analisador verifique.</strong> A análise só separa bytes. Para
            conferir quem assinou uma mensagem, use o{" "}
            <ToolLink id="signature-verifier" locale="pt-BR">
              verificador de assinatura
            </ToolLink>
            ; para calcular um digest EIP-712, use a{" "}
            <ToolLink id="eip712-hasher" locale="pt-BR">
              calculadora de hash EIP-712
            </ToolLink>
            .
          </Item>
        </List>
        <P>
          A ferramenta roda no seu navegador e não faz nenhuma requisição de rede. Uma assinatura
          é um dado público que não revela a chave privada, então analisá-la aqui é seguro.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como separo uma assinatura Ethereum em r, s e v?",
      answer:
        "Pegue a assinatura hex de 65 bytes: r são os primeiros 32 bytes, s os 32 bytes seguintes e v o último byte. Cole-a na ferramenta e ela mostra as três partes e a paridade Y. No viem, parseSignature faz o mesmo.",
    },
    {
      question: "Qual é a diferença entre v = 27/28 e v = 0/1?",
      answer:
        "Os dois codificam o mesmo bit de paridade Y. 27 e 28 são a convenção do personal_sign, do EIP-712 e do ecrecover do Solidity; 0 e 1 são a paridade bruta usada em transações tipadas. Some ou subtraia 27 para converter.",
    },
    {
      question: "O que é uma assinatura compacta EIP-2098?",
      answer:
        "Uma assinatura de 64 bytes que guarda a paridade Y no bit mais alto de s, em vez de um byte v separado. A ferramenta a decodifica: o bit mais alto dá a paridade Y, zerá-lo dá s, e v é exibido como 27 mais a paridade. Um v de 0 ou 1 em uma assinatura de 65 bytes é a paridade Y bruta, não EIP-2098.",
    },
    {
      question: "Esta ferramenta verifica assinaturas com s alto ou inválidas?",
      answer:
        "Em parte. Ela avisa quando s está acima de n/2 (proibido pela EIP-2) e mostra a assinatura equivalente com s baixo, sinaliza r ou s fora do intervalo de 1 a n - 1 e sinaliza um v que não seja 0, 1, 27, 28 ou 35 em diante. Ela não verifica se a assinatura corresponde a alguma mensagem; para isso, use o verificador de assinatura.",
    },
  ],
};
