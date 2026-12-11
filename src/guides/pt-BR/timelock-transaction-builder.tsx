import type { ToolGuide } from "@/guides/types";
import {
  C,
  Ext,
  Item,
  List,
  P,
  PageLink,
  Pre,
  Section,
  SubSection,
  Table,
  ToolLink,
} from "@/guides/blocks";

// Every output below is asserted in
// src/tools/__tests__/timelock-transaction-builder-guide.test.tsx, with the clock
// fixed at Unix time 1767225600. The Timelock rules are those of Compound's
// Timelock.sol and OpenZeppelin's TimelockController.sol.

export const guide: ToolGuide = {
  heading: "Construtor de transações timelock",
  features: [
    "Compound Timelock (queueTransaction) e OpenZeppelin TimelockController (schedule)",
    "Codifica em ABI a chamada ao contrato de destino a partir da assinatura da função e de parâmetros separados por vírgula",
    "Calldata de queue/schedule e de execute pronto para enviar ao contrato timelock",
    "ETA com margem de segurança configurável, como timestamp Unix e no horário local",
    "Valor em ETH convertido para wei; cada entrada é validada com uma mensagem de erro clara",
  ],
  body: (
    <>
      <Section title="Gere o calldata de enfileiramento e execução do timelock">
        <P>
          Escolha o <strong>Tipo de timelock</strong> e preencha{" "}
          <strong>Endereço do contrato de destino</strong> (o contrato que o timelock vai chamar),{" "}
          <strong>Assinatura da função</strong> (por exemplo <C>transfer(address,uint256)</C>),{" "}
          <strong>Parâmetros (separados por vírgula)</strong>, <strong>Valor (ETH)</strong> e o
          atraso em <strong>Atraso (dias)</strong> e <strong>Atraso (horas)</strong>, e clique em{" "}
          <strong>Gerar dados de timelock</strong>. A ferramenta mostra:
        </P>
        <List>
          <Item>
            <strong>Calldata da função</strong>: o seletor mais os parâmetros codificados em ABI,
            a chamada que o timelock vai fazer ao contrato de destino.
          </Item>
          <Item>
            Os argumentos das funções de enfileiramento (ou schedule) e de execução como JSON, e
            essas mesmas chamadas codificadas em ABI como{" "}
            <strong>Calldata de queueTransaction</strong> e{" "}
            <strong>Calldata de executeTransaction</strong> (ou{" "}
            <strong>Calldata de schedule</strong> e <strong>Calldata de execute</strong>). Envie
            esses dados para o endereço do timelock, por exemplo a partir de uma Safe ou de uma
            proposta de governor.
          </Item>
          <Item>
            O horário de execução mais cedo possível como timestamp Unix e no idioma e fuso
            horário do seu navegador.
          </Item>
        </List>
        <P>
          Tudo é calculado no seu navegador com o viem, e a ferramenta não faz nenhuma requisição
          de rede. Ela não conecta uma carteira e não envia nada on-chain. Uma entrada inválida
          mostra uma mensagem acima dos resultados em vez da saída.
        </P>
      </Section>

      <Section title="Sintaxe dos parâmetros">
        <P>
          A assinatura pode incluir nomes de parâmetros e uma palavra-chave <C>function</C> no
          início; <C>function transfer(address to, uint256 amount)</C> é normalizada para{" "}
          <C>transfer(address,uint256)</C> antes de o seletor ser calculado. Os parâmetros são
          separados por vírgulas, na ordem da assinatura:
        </P>
        <Table
          head={["Tipo", "Como escrever", "Exemplo"]}
          rows={[
            [<C key="t">address</C>, "0x mais 40 caracteres hex; com maiúsculas e minúsculas misturadas, o checksum precisa ser válido", <C key="e">0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC</C>],
            [<C key="t">uint / int</C>, "Decimal ou hex com 0x, sem expoente nem separadores; mantido exato como bigint", <C key="e">1000000</C>],
            [<C key="t">bool</C>, <><C>true</C> ou <C>false</C></>, <C key="e">true</C>],
            [<C key="t">bytes / bytesN</C>, "Hex com 0x, comprimento par; bytesN precisa ter exatamente N bytes", <C key="e">0xa9059cbb</C>],
            [<C key="t">string</C>, "Texto simples, ou entre aspas duplas quando contém vírgula", <C key="e">&quot;a, b&quot;</C>],
            [<C key="t">T[]</C>, "Colchetes", <C key="e">[1, 2, 3]</C>],
            [<C key="t">tuple</C>, "Parênteses", <C key="e">(255, true)</C>],
          ]}
        />
        <P>
          <strong>Valor (ETH)</strong> é um número decimal simples como <C>0.5</C>, convertido
          para wei (<C>500000000000000000</C>); <C>1,5</C>, <C>1e3</C>, números negativos e mais
          de 18 casas decimais são rejeitados. Os campos de atraso aceitam dias e horas inteiros.
        </P>
      </Section>

      <Section title="Como funciona um Timelock no estilo Compound">
        <P>
          O{" "}
          <Ext href="https://github.com/compound-finance/compound-protocol/blob/master/contracts/Timelock.sol">
            Compound Timelock
          </Ext>{" "}
          (também usado por muitos forks do Governor Alpha e do Governor Bravo) permite que só o
          seu <C>admin</C>, geralmente um contrato governor, enfileire uma chamada e a execute
          depois:
        </P>
        <Pre label="Solidity (Compound Timelock)">{`
function queueTransaction(address target, uint value, string signature, bytes data, uint eta)
function executeTransaction(address target, uint value, string signature, bytes data, uint eta)
function cancelTransaction(address target, uint value, string signature, bytes data, uint eta)

txHash = keccak256(abi.encode(target, value, signature, data, eta))
`}</Pre>
        <Table
          head={["Regra", "Valor no Timelock da Compound"]}
          rows={[
            ["Enfileirar: eta precisa ser no mínimo", <C key="v">block.timestamp + delay</C>],
            ["Executar: não antes de", <C key="v">eta</C>],
            ["Executar: não depois de", <><C>eta + GRACE_PERIOD</C> (14 dias), senão a chamada fica obsoleta</>],
            ["Atraso permitido", "De MINIMUM_DELAY 2 dias a MAXIMUM_DELAY 30 dias"],
          ]}
        />
        <P>
          A execução precisa usar exatamente os cinco argumentos que foram enfileirados, porque o
          timelock os procura pelo <C>txHash</C>. É por isso que os JSON de enfileiramento e de
          execução são idênticos. A chamada de execução também precisa levar <C>value</C> wei,
          já que o timelock os repassa.
        </P>
        <SubSection title="Assinatura e data">
          <P>
            Com uma assinatura não vazia, o timelock monta a chamada como{" "}
            <C>abi.encodePacked(bytes4(keccak256(bytes(signature))), data)</C>. Por isso,{" "}
            <C>data</C> deve conter só os argumentos codificados em ABI; um seletor em{" "}
            <C>data</C> apareceria duas vezes. A ferramenta preenche <C>data</C> com o{" "}
            <strong>Argumento data (parâmetros codificados)</strong> e <C>signature</C> com a
            assinatura canônica.
          </P>
        </SubSection>
        <SubSection title="A margem de segurança da ETA">
          <P>
            A ETA é o horário atual mais o atraso mais a{" "}
            <strong>Margem de segurança da ETA (minutos)</strong>, 10 minutos por padrão. Sem
            margem, a transação de enfileiramento é minerada alguns segundos depois de a ETA ter
            sido calculada e reverte com{" "}
            <C>Estimated execution block must satisfy delay.</C> Aumente a margem quando a
            transação de enfileiramento precisar antes de assinaturas de uma multisig ou de uma
            votação de governança; defina-a como <C>0</C> para obter exatamente agora mais o
            atraso.
          </P>
        </SubSection>
      </Section>

      <Section title="Exemplo prático: enfileirar uma transferência de token">
        <P>
          Tipo de timelock <strong>Compound Timelock</strong>, destino o USDC da mainnet (
          <C>0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48</C>), assinatura{" "}
          <C>transfer(address,uint256)</C>, parâmetros{" "}
          <C>0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC, 1000000</C> (1 USDC para um endereço de
          teste público), valor <C>0</C>, um atraso de 2 dias e a margem padrão de 10 minutos.
          Gerada no horário Unix <C>1767225600</C>, a ETA é <C>1767399000</C> (172800 segundos
          mais 600) e a ferramenta gera:
        </P>
        <Pre label="Calldata da função">{`
0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240
`}</Pre>
        <Pre label="Dados da transação de fila">{`
{
  "target": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  "value": "0",
  "signature": "transfer(address,uint256)",
  "data": "0x0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
  "eta": "1767399000"
}
`}</Pre>
        <P>
          O <C>data</C> é o calldata da função sem o seletor <C>0xa9059cbb</C>. A ferramenta
          também codifica a chamada ao timelock, que começa com o seletor de{" "}
          <C>queueTransaction</C>, <C>0x3a66f901</C>:
        </P>
        <Pre label="Calldata de queueTransaction">{`
0x3a66f901000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000a000000000000000000000000000000000000000000000000000000000000000e00000000000000000000000000000000000000000000000000000000069585e5800000000000000000000000000000000000000000000000000000000000000197472616e7366657228616464726573732c75696e74323536290000000000000000000000000000000000000000000000000000000000000000000000000000400000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240
`}</Pre>
      </Section>

      <Section title="OpenZeppelin TimelockController">
        <P>
          O{" "}
          <Ext href="https://docs.openzeppelin.com/contracts/5.x/api/governance#TimelockController">
            TimelockController da OpenZeppelin
          </Ext>{" "}
          funciona de outro jeito: <C>schedule(target, value, data, predecessor, salt, delay)</C>{" "}
          recebe o calldata completo (com o seletor) e um <C>delay</C> relativo em segundos, e o
          contrato calcula o horário de prontidão a partir do bloco da transação de schedule,
          então nenhuma margem de segurança é necessária.{" "}
          <C>execute(target, value, payload, predecessor, salt)</C> repete os mesmos valores.{" "}
          <strong>Predecessor (bytes32)</strong> e <strong>Salt (bytes32)</strong> são zero por
          padrão. Não há período de carência: uma operação pronta continua executável até ser
          executada ou cancelada.
        </P>
        <P>
          A mesma transferência com o tipo <strong>OpenZeppelin TimelockController</strong> gera
          um <strong>Timestamp de prontidão (Unix)</strong> de <C>1767398400</C> e:
        </P>
        <Pre label="Dados da transação schedule">{`
{
  "target": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  "value": "0",
  "data": "0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
  "predecessor": "0x0000000000000000000000000000000000000000000000000000000000000000",
  "salt": "0x0000000000000000000000000000000000000000000000000000000000000000",
  "delay": "172800"
}
`}</Pre>
        <P>
          O <strong>Calldata de schedule</strong> começa com <C>0x01d5062a</C> e o{" "}
          <strong>Calldata de execute</strong> com <C>0x134008d3</C>.
        </P>
      </Section>

      <Section title="Mensagens de validação">
        <Table
          head={["Mensagem", "Causa"]}
          rows={[
            ["Endereço de destino inválido", "O destino não é um endereço válido (ou tem um checksum errado)."],
            [<C key="m">A assinatura recebe 2 parâmetros, mas 1 foi informado</C>, "A quantidade de parâmetros não bate com a assinatura."],
            [<C key="m">O parâmetro 2 (uint256) é inválido: 1e6</C>, "Um valor não cabe no seu tipo; escreva os inteiros por extenso."],
            [<C key="m">Valor (ETH) deve ser um número decimal não negativo com no máximo 18 casas decimais, por exemplo 0.5</C>, <>Por exemplo <C>1,5</C> ou <C>1e3</C>.</>],
            ["Os dias e horas do atraso devem ser números inteiros não negativos", <>Por exemplo <C>1.5</C> dia; coloque as 12 horas extras no campo de horas.</>],
            ["O atraso deve ser maior que 0", "Os dois campos de atraso estão vazios ou com zero."],
          ]}
        />
      </Section>

      <Section title="Erros comuns">
        <List>
          <Item>
            <strong>O tipo de timelock errado.</strong> O <C>data</C> da Compound não tem seletor
            e o <C>eta</C> dela é absoluto; o <C>data</C> do TimelockController é o calldata
            completo e o <C>delay</C> dele é relativo. Misturá-los faz a chamada falhar ou fazer
            outra coisa.
          </Item>
          <Item>
            <strong>Um atraso abaixo do mínimo do contrato.</strong> Leia antes{" "}
            <C>delay()</C> (Compound) ou <C>getMinDelay()</C> (TimelockController); um atraso
            menor reverte.
          </Item>
          <Item>
            <strong>Uma margem pequena demais.</strong> Se a transação de enfileiramento espera
            uma hora por assinaturas da multisig, uma margem de 10 minutos não basta. A ETA fica
            fixada quando você clica em <strong>Gerar dados de timelock</strong>.
          </Item>
          <Item>
            <strong>Ler o horário local como UTC.</strong> O horário legível usa o fuso horário do
            seu navegador; o timestamp Unix é o valor que vai on-chain. O{" "}
            <ToolLink id="epoch-converter" locale="pt-BR">
              conversor de epoch
            </ToolLink>{" "}
            o mostra em UTC.
          </Item>
          <Item>
            <strong>Executar tarde demais (Compound).</strong> Depois de <C>eta</C> mais o período
            de carência de 14 dias, a chamada não pode mais ser executada e precisa ser
            enfileirada de novo.
          </Item>
        </List>
        <P>
          Para conferir o calldata, decodifique-o com o{" "}
          <ToolLink id="abi-encoder" locale="pt-BR">
            codificador ABI
          </ToolLink>{" "}
          ou busque um seletor com a{" "}
          <ToolLink id="function-selector" locale="pt-BR">
            calculadora de seletor de função
          </ToolLink>
          . Se uma multisig Safe for o admin ou o proposer do timelock, o{" "}
          <ToolLink id="safe-batch-builder" locale="pt-BR">
            construtor de lotes da Safe
          </ToolLink>{" "}
          transforma o calldata de enfileiramento em um arquivo do Transaction Builder. Há mais
          ferramentas em{" "}
          <PageLink href="/?category=web3" locale="pt-BR">
            ferramentas para desenvolvedores Web3
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como a ETA de um timelock é calculada?",
      answer:
        "Em um Timelock no estilo Compound, a ETA é um timestamp Unix: o horário atual mais o atraso do timelock mais uma margem de segurança (10 minutos por padrão nesta ferramenta). O contrato rejeita uma chamada de enfileiramento cujo eta seja anterior a block.timestamp mais delay, e a chamada pode ser executada de eta até eta mais o período de carência de 14 dias. O TimelockController da OpenZeppelin recebe um atraso relativo, então não tem argumento de ETA.",
    },
    {
      question: "O que vai no campo data de queueTransaction?",
      answer:
        "Com uma assinatura definida, só os argumentos codificados em ABI: o próprio Timelock coloca bytes4(keccak256(signature)) na frente, então um seletor em data apareceria duas vezes. A ferramenta mostra isso como Argumento data (parâmetros codificados) e o usa no calldata de enfileiramento e de execução.",
    },
    {
      question: "Por que queueTransaction reverte com 'Estimated execution block must satisfy delay'?",
      answer:
        "O eta é menor que o timestamp do bloco atual mais o atraso do timelock, geralmente porque a transação de enfileiramento foi minerada mais tarde do que o planejado. Gere de novo com uma margem de segurança da ETA maior.",
    },
    {
      question: "Esta ferramenta funciona com o OpenZeppelin TimelockController?",
      answer:
        "Sim. Escolha OpenZeppelin TimelockController: data passa a ser o calldata completo, o atraso é informado em segundos, predecessor e salt são zero por padrão, e a ferramenta codifica as chamadas schedule e execute.",
    },
  ],
};
