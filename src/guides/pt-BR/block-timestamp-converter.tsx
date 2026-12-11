import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in
// src/tools/__tests__/block-timestamp-converter-guide.test.tsx. The reference pair
// (block 20,000,000 at 1717281407), the real timestamps of blocks 21,000,000
// (1729345547) and 18,000,000 (1693066895) and the built-in references are
// mainnet block headers.

export const guide: ToolGuide = {
  heading: "Conversor de número de bloco para timestamp",
  features: [
    "Estima o timestamp de um número de bloco",
    "Estima o número do bloco em um timestamp Unix ou uma data",
    "Tempos de bloco de Ethereum, Polygon, BSC, Arbitrum e Optimism",
    "Bloco de referência recente embutido para cada chain, ou seu próprio ponto de referência",
    "Aceita números com separadores de milhar",
    "Blocos por dia da chain selecionada",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Estime o horário de um bloco ou o bloco de um horário">
        <P>
          Escolha uma chain em <strong>Selecionar chain</strong> e depois um modo:{" "}
          <strong>Bloco → timestamp</strong> ou <strong>Timestamp → bloco</strong>. Informe o{" "}
          <strong>Número do bloco</strong> (ou um <strong>Timestamp alvo (Unix)</strong> ou uma{" "}
          <strong>Data alvo</strong>) e clique em <strong>Converter</strong>. O resultado mostra o
          bloco ou o timestamp Unix estimado, a data no fuso horário do seu navegador com a forma
          ISO 8601 em UTC logo abaixo, os blocos por dia e o tempo de bloco usado.
        </P>
        <P>
          A ferramenta não consulta a chain. Ela multiplica um tempo de bloco fixo por chain pela
          distância até um ponto de referência, um bloco cujo timestamp é conhecido:
        </P>
        <Pre label="Fórmulas">{`
timestamp = referenceTimestamp + (block - referenceBlock) * blockTime
block     = referenceBlock + floor((timestamp - referenceTimestamp) / blockTime)
`}</Pre>
        <P>
          Se você deixar <strong>Bloco de referência</strong> e{" "}
          <strong>Timestamp de referência</strong> vazios, a ferramenta usa um bloco recente da
          chain selecionada cujo timestamp de cabeçalho vem embutido, e uma observação abaixo do
          resultado indica qual é. Preencha os dois campos para usar sua própria referência;
          preencher só um deles é um erro.
        </P>
        <Table
          caption="Tempos de bloco e referências embutidas"
          head={["Chain", "Tempo de bloco usado", "Blocos por dia", "Referência embutida"]}
          rows={[
            ["Ethereum", "12 s", "7,200", "bloco 26,600,000 em 1796908139"],
            ["Polygon", "1.5 s", "57,600", "bloco 98,800,000 em 1796905507"],
            ["BSC", "0.45 s", "192,000", "bloco 138,000,000 em 1796666834"],
            ["Arbitrum", "0.25 s", "345,600", "bloco 530,000,000 em 1796360537"],
            ["Optimism", "2 s", "43,200", "bloco 160,000,000 em 1795598777"],
          ]}
        />
        <P>
          Os campos numéricos aceitam separadores de milhar, então <C>20,000,000</C>,{" "}
          <C>20_000_000</C> e <C>20 000 000</C> significam todos o bloco 20.000.000. Qualquer outra
          coisa que não seja um número inteiro, como <C>20abc</C> ou <C>1,0000</C>, é rejeitada
          com um erro. Trocar de chain ou de modo limpa o resultado, mas mantém o que você
          digitou, incluindo o ponto de referência. Tudo é calculado no seu navegador, e nada do
          que você digita é enviado para lugar nenhum.
        </P>
      </Section>

      <Section title="Um exemplo prático e o quanto ele se desvia">
        <P>
          O bloco 20.000.000 do Ethereum tem o timestamp de cabeçalho <C>1717281407</C>. Usando-o
          como referência, o bloco 21.000.000 resulta em:
        </P>
        <Pre label="Bloco → timestamp, Ethereum">{`
Bloco de referência      20000000
Timestamp de referência  1717281407
Número do bloco          21000000

Timestamp Unix           1729281407
ISO:                     2024-10-18T19:56:47.000Z
`}</Pre>
        <P>
          O timestamp real do bloco 21.000.000 é <C>1729345547</C>, 64.140 segundos (quase 18
          horas) depois. O Ethereum tem um slot a cada 12 segundos, mas alguns slots ficam sem
          bloco, então um milhão de blocos leva mais de 12 milhões de segundos. No sentido
          inverso, o timestamp real <C>1729345547</C> é convertido no bloco <C>21,005,345</C> em
          vez de 21.000.000.
        </P>
        <P>
          O erro cresce com a distância até a referência. Com os campos de referência vazios, o
          mesmo timestamp é contado para trás a partir do bloco embutido 26.600.000 e cai no
          bloco <C>20,969,784</C>, e o bloco 18.000.000 resulta em <C>1693708139</C>{" "}
          (2023-09-03T02:28:59Z), 641.244 segundos (cerca de 7,4 dias) depois do seu timestamp
          real <C>1693066895</C>. Para blocos antigos, informe uma referência próxima do seu alvo.
          As chains também se desviam por motivos próprios:
        </P>
        <List>
          <Item>
            O <strong>Arbitrum</strong> produz blocos conforme as transações chegam, não em um
            relógio fixo, então 0,25 segundo é só uma média aproximada. A{" "}
            <Ext href="https://docs.arbitrum.io/build-decentralized-apps/arbitrum-vs-ethereum/block-numbers-and-time">
              documentação sobre número de bloco e tempo
            </Ext>{" "}
            também explica por que <C>block.number</C> dentro de um contrato retorna ali um número
            de bloco do Ethereum.
          </Item>
          <Item>
            A <strong>BNB Smart Chain</strong> e a <strong>Polygon</strong> encurtaram seus
            intervalos de bloco em hard forks anteriores (a BSC começou com 3 segundos, a Polygon
            com cerca de 2), então o tempo de bloco atual não vale para blocos mais antigos. Use um
            ponto de referência próximo do seu alvo.
          </Item>
          <Item>
            O <strong>Ethereum</strong> antes do The Merge (bloco 15.537.394) tinha blocos de
            proof-of-work a cerca de 13 segundos em média. Mantenha a referência do mesmo lado
            desse bloco que o seu alvo.
          </Item>
        </List>
      </Section>

      <Section title="Erros comuns">
        <List>
          <Item>
            <strong>Clicar em Usar agora sem o bloco correspondente.</strong>{" "}
            <strong>Usar agora</strong> preenche apenas o timestamp de referência com o horário
            atual. O bloco de referência precisa ser o número do bloco mais recente da chain
            naquele momento, obtido em um explorer ou em um nó; com apenas um dos dois campos
            preenchidos, a ferramenta pede o outro.
          </Item>
          <Item>
            <strong>Milissegundos em vez de segundos.</strong> Timestamps de bloco são segundos
            Unix, com 10 dígitos para datas atuais. Um valor de 13 dígitos vindo do{" "}
            <C>Date.now()</C> do JavaScript está em milissegundos.
          </Item>
          <Item>
            <strong>Uma referência de outra chain.</strong> O ponto de referência precisa vir da
            chain selecionada em <strong>Selecionar chain</strong>; um número de bloco de uma chain
            não significa nada em outra.
          </Item>
        </List>
        <P>
          Uma <strong>Data alvo</strong> é lida como meia-noite UTC: <C>2024-10-19</C> vira{" "}
          <C>1729296000</C>, que é convertido no bloco <C>21,001,216</C> com a referência do bloco
          20.000.000 acima. As estimativas de bloco são arredondadas para baixo, e um horário
          anterior ao primeiro bloco da chain é rejeitado.
        </P>
      </Section>

      <Section title="Como obter o valor exato">
        <P>
          Todo cabeçalho de bloco armazena seu próprio timestamp, então, quando você precisar do
          valor real em vez de uma estimativa, consulte um nó. O método JSON-RPC{" "}
          <Ext href="https://ethereum.org/en/developers/docs/apis/json-rpc/#eth_getblockbynumber">
            eth_getBlockByNumber
          </Ext>{" "}
          o retorna em hex, e o{" "}
          <Ext href="https://getfoundry.sh/cast/overview">cast do Foundry</Ext> tem comandos para
          as duas direções:
        </P>
        <Pre label="Shell (Foundry)">{`
# Timestamp of a block
cast block 21000000 --field timestamp --rpc-url $RPC_URL

# Block closest to a timestamp
cast find-block 1729345547 --rpc-url $RPC_URL
`}</Pre>
        <P>
          A estimativa continua útil para planejamento: quantos blocos um timelock de 2 dias
          cobre, ou mais ou menos quando uma votação de governança que termina em determinado
          bloco vai fechar. Para transformar o resultado Unix em outros formatos, use o{" "}
          <ToolLink id="epoch-converter" locale="pt-BR">conversor de timestamp Unix</ToolLink>.
          Para atrasos medidos em segundos, o{" "}
          <ToolLink id="timelock-transaction-builder" locale="pt-BR">construtor de transações
          timelock</ToolLink> ajuda a preparar a chamada agendada.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como converto um número de bloco do Ethereum em uma data?",
      answer:
        "Para uma resposta exata, leia o cabeçalho do bloco: eth_getBlockByNumber retorna o timestamp dele em segundos Unix. Para uma estimativa, informe o bloco neste conversor; ele soma 12 segundos por bloco no Ethereum, contando a partir de um bloco recente embutido ou de um bloco e timestamp de referência que você informar.",
    },
    {
      question: "Quantos blocos são produzidos por dia?",
      answer:
        "Com os tempos de bloco que esta ferramenta usa: 7.200 no Ethereum (12 s), 57.600 na Polygon (1,5 s), 192.000 na BSC (0,45 s), 345.600 no Arbitrum (0,25 s) e 43.200 no Optimism (2 s). As contagens reais são diferentes, porque o Ethereum perde alguns slots e o Arbitrum cria blocos sob demanda.",
    },
    {
      question: "Por que a estimativa é diferente da do block explorer?",
      answer:
        "A ferramenta supõe que todo bloco leva exatamente o tempo de bloco da chain. Chains reais pulam slots, produzem blocos de forma irregular ou mudaram o tempo de bloco em um hard fork, então o erro cresce com a distância até o bloco de referência. Do bloco 20.000.000 ao 21.000.000 no Ethereum, a estimativa fica cerca de 18 horas adiantada.",
    },
    {
      question: "Preciso de um bloco de referência?",
      answer:
        "Não. Sem ele, a ferramenta conta a partir de um bloco recente da chain selecionada com timestamp de cabeçalho conhecido. Para blocos ou datas longe desse bloco, informe um bloco de referência e o timestamp dele próximos do seu alvo para obter uma estimativa melhor.",
    },
    {
      question: "O conversor chama um nó RPC?",
      answer:
        "Não. Ele faz as contas no seu navegador a partir de tempos de bloco fixos e do ponto de referência embutido ou digitado, e não envia nada pela rede.",
    },
  ],
};
