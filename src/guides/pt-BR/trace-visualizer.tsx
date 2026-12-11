import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The statistics, node labels and messages below are asserted in
// src/tools/__tests__/trace-visualizer-guide.test.tsx, using the same sample trace.

export const guide: ToolGuide = {
  heading: "Visualizador de trace de transações",
  features: [
    "Cole o JSON do callTracer ou busque um trace pelo hash da transação",
    "Árvore de chamadas recolhível com frames CALL, DELEGATECALL, STATICCALL, CREATE e CREATE2",
    "Seletor de função, gas usado e limite de gas, valor e erro de cada frame",
    "Frames com falha marcados com FALHOU",
    "Valor em ETH, total de chamadas, profundidade máxima de chamadas e o gas de execução da transação",
    "Copie endereços e dados de entrada e saída",
  ],
  body: (
    <>
      <Section title="Visualize um trace de chamadas">
        <P>
          Em <strong>Método de entrada</strong>, escolha <strong>Trace JSON</strong> para colar um
          trace que você já tem, ou <strong>Hash da transação</strong> para buscar um. No modo
          JSON, cole o resultado de um trace <C>callTracer</C> e clique em{" "}
          <strong>Fazer parse e visualizar</strong>. No modo hash, informe o hash e uma RPC URL
          cujo nó responda a <C>debug_traceTransaction</C> e clique em{" "}
          <strong>Buscar e visualizar</strong>. A ferramenta envia esta requisição:
        </P>
        <Pre label="Requisição JSON-RPC">{`
{"jsonrpc":"2.0","method":"debug_traceTransaction","params":["<tx hash>",{"tracer":"callTracer"}],"id":1}
`}</Pre>
        <P>
          O resultado é uma árvore com uma caixa por frame de chamada, todas expandidas no início.
          Clique em um frame que tenha filhos para recolhê-lo ou expandi-lo;{" "}
          <strong>Atualizar</strong>, acima da árvore, expande todos os frames de novo, nos dois
          modos de entrada. Cada caixa mostra o tipo de chamada, os quatro primeiros bytes do
          input como seletor de função, os endereços <strong>De:</strong> e <strong>Para:</strong>{" "}
          abreviados com botões de copiar, <strong>Gas:</strong> como gas usado / limite de gas em
          decimal, o valor em ETH quando não é zero (passe o mouse por cima para ver o wei bruto
          em hex), e os dados de entrada e saída. Um frame com um campo <C>error</C> fica vermelho,
          ganha um selo <strong>FALHOU</strong> e mostra o texto do erro.
        </P>
      </Section>

      <Section title="O formato do callTracer">
        <P>
          O{" "}
          <Ext href="https://geth.ethereum.org/docs/developers/evm-tracing/built-in-tracers">callTracer</Ext>{" "}
          embutido do Geth retorna um objeto por frame de chamada, com os frames aninhados em{" "}
          <C>calls</C>. Os números são strings hex. Outros clientes e provedores que implementam o{" "}
          <C>callTracer</C> retornam o mesmo formato. Um exemplo abreviado com três frames
          aninhados:
        </P>
        <Pre label="Saída do callTracer (abreviada)">{`
{
  "type": "CALL",
  "from": "0x1111111111111111111111111111111111111111",
  "to": "0x2222222222222222222222222222222222222222",
  "value": "0xde0b6b3a7640000",
  "gas": "0x30d40",
  "gasUsed": "0xc350",
  "input": "0xa9059cbb0000...3333",
  "calls": [
    { "type": "STATICCALL", "gasUsed": "0xa28", "input": "0x70a08231...", ... },
    { "type": "DELEGATECALL", "gasUsed": "0x2710", "input": "0x12345678",
      "calls": [{ "type": "CALL", "gasUsed": "0x1388", "error": "execution reverted", ... }] }
  ]
}
`}</Pre>
        <Table
          caption="Tipos de chamada na árvore"
          head={["Tipo", "Significado"]}
          rows={[
            [<C key="t">CALL</C>, "Uma chamada comum; executa o código do alvo no storage do alvo e pode enviar ETH"],
            [<C key="t">STATICCALL</C>, "Uma chamada somente leitura; qualquer mudança de estado dentro dela é revertida"],
            [<C key="t">DELEGATECALL</C>, "Executa o código do alvo no storage de quem chama, com o msg.sender e o msg.value de quem chama"],
            [<C key="t">CREATE / CREATE2</C>, "Deploy de contrato; o endereço to é o novo contrato"],
          ]}
        />
        <P>
          Para este exemplo, a caixa raiz mostra <C>0xa9059cbb</C>, <C>Gas: 50000 / 200000</C> e{" "}
          <C>Valor: 1 ETH</C>. O valor em wei hex <C>0xde0b6b3a7640000</C> é convertido com
          exatidão, sem arredondamento, então até valores muito grandes ou muito pequenos mantêm
          todos os dígitos; para outras unidades, use o{" "}
          <ToolLink id="eth-unit-converter" locale="pt-BR">conversor de unidades ETH</ToolLink>.
          Para dar nome a um seletor, consulte-o no{" "}
          <ToolLink id="method-id-finder" locale="pt-BR">localizador de method ID</ToolLink>; para
          ler os argumentos, decodifique o input depois dos quatro primeiros bytes com o{" "}
          <ToolLink id="abi-encoder" locale="pt-BR">decodificador ABI</ToolLink>.
        </P>
      </Section>

      <Section title="Leia as estatísticas corretamente">
        <P>Acima da árvore há três números. Para o trace de exemplo, eles são:</P>
        <Table
          caption="Estatísticas do trace de exemplo"
          head={["Estatística", "Valor", "Como é calculada"]}
          rows={[
            ["Total de chamadas", "4", "Todos os frames, incluindo a raiz"],
            ["Profundidade máxima", "2", "Nível de aninhamento do frame mais profundo; a raiz tem profundidade 0"],
            ["Gas total", "50,000", "O gasUsed do frame raiz"],
          ]}
        />
        <P>
          O Gas total é o <C>gasUsed</C> do frame raiz, o gas usado pela transação inteira. O{" "}
          <C>gasUsed</C> de um frame já inclui o gas das chamadas que ele fez, então a ferramenta
          não soma os frames aninhados de novo: somá-los aqui daria 50000 + 2600 + 10000 + 5000 e
          contaria o gas aninhado duas vezes. No Geth, o valor da raiz é o <C>gasUsed</C> do
          recibo. Para ver quanto custou uma chamada aninhada, leia a linha{" "}
          <strong>Gas:</strong> da caixa dela.
        </P>
      </Section>

      <Section title="Problemas comuns">
        <List>
          <Item>
            <strong>O método não existe.</strong> Muitos endpoints RPC públicos desativam o
            namespace <C>debug</C>. A mensagem do nó aparece depois de <C>Erro de RPC:</C>. Use um
            provedor que ofereça tracing, ou um nó local ou fork do Anvil. Fazer trace de
            transações antigas exige um archive node, ou um nó que consiga reexecutá-las.
          </Item>
          <Item>
            <strong>A busca falha com um erro de rede.</strong> A requisição sai do seu navegador,
            então a RPC precisa permitir requisições cross-origin. Nós locais muitas vezes precisam
            de CORS ativado.
          </Item>
          <Item>
            <strong>Tracer errado.</strong> Cole apenas a saída do <C>callTracer</C>. O struct
            logger padrão (opcode por opcode) e o <C>prestateTracer</C> têm outros formatos e geram
            uma árvore vazia ou quebrada.
          </Item>
          <Item>
            <strong>JSON inválido.</strong> A mensagem do parser do navegador aparece depois de{" "}
            <C>Erro:</C>. Cole o objeto <C>result</C>, não a resposta JSON-RPC inteira.
          </Item>
          <Item>
            <strong>Nenhum motivo de revert decodificado.</strong> Um frame com falha mostra o
            texto de <C>error</C> do tracer, como <C>execution reverted</C>. Copie a{" "}
            <strong>Saída:</strong> dele para o{" "}
            <ToolLink id="revert-reason-decoder" locale="pt-BR">decodificador de motivo de revert</ToolLink>{" "}
            para ler a mensagem ou o erro personalizado.
          </Item>
        </List>
      </Section>

      <Section title="Privacidade">
        <P>
          No modo Trace JSON, tudo roda no seu navegador e nada é enviado. No modo Hash da
          transação, seu navegador envia <C>debug_traceTransaction</C> com o hash diretamente para
          a RPC URL que você informar, então esse provedor vê de qual transação você fez o trace.
          Nenhum servidor do Buidl Now! está envolvido. Para um <C>DELEGATECALL</C> que você
          encontrar em um trace, o{" "}
          <ToolLink id="delegatecall-analyzer" locale="pt-BR">analisador de delegatecall</ToolLink>{" "}
          ajuda a verificar os layouts de storage.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como obtenho o trace de uma transação?",
      answer:
        "Chame debug_traceTransaction com o hash da transação e {\"tracer\":\"callTracer\"} em um nó que exponha o namespace debug, por exemplo com cast rpc ou curl. Cole o objeto result na ferramenta, ou deixe a ferramenta fazer a requisição no modo Hash da transação.",
    },
    {
      question: "Por que minha RPC diz que debug_traceTransaction não está disponível?",
      answer:
        "Fazer trace é caro, então muitos endpoints públicos desativam o namespace debug. Use um plano de provedor que inclua tracing, rode seu próprio nó com debug ativado ou faça o trace em um fork local. Transações antigas também exigem um archive node ou um nó que consiga reexecutar blocos históricos.",
    },
    {
      question: "O Gas total é o gas que minha transação usou?",
      answer:
        "Sim. O Gas total é o gasUsed do frame raiz, que já inclui o gas de todas as chamadas aninhadas, então o gas aninhado não é contado duas vezes. No Geth, ele é igual ao gasUsed do recibo. A linha Gas de cada caixa mostra quanto aquela chamada e as filhas dela usaram.",
    },
    {
      question: "O que significa um frame vermelho com FALHOU?",
      answer:
        "O callTracer marcou esse frame com um erro, como execution reverted ou out of gas. Uma chamada interna com falha nem sempre faz a transação falhar: quem chama pode capturar o erro e continuar. Verifique se o frame raiz também está marcado com FALHOU.",
    },
  ],
};
