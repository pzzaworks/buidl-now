import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";
import { panicCodeHex, panicCodes } from "@/lib/web3/revert-reason";

// Meaning of each panic code as the tool shows it in pt-BR
// (toolUI.revert-reason-decoder.panicDescriptions in src/i18n/messages/pt-BR.json).
// The codes themselves come from the tool's own list (panicCodes), so the table
// and the decoder cannot drift apart.
const panicMeanings: Record<number, string> = {
  0x00: "Panic genérico inserido pelo compilador",
  0x01: "assert chamado com uma condição falsa",
  0x11: "Overflow ou underflow aritmético fora de um bloco unchecked",
  0x12: "Divisão ou módulo por zero",
  0x21: "Conversão de um valor grande demais ou negativo para um tipo enum",
  0x22: "Acesso a um byte array de armazenamento codificado incorretamente",
  0x31: ".pop() em um array vazio",
  0x32: "Índice de array, bytesN ou slice de array fora dos limites ou negativo",
  0x41: "Memória alocada demais ou um array grande demais",
  0x51: "Chamada a uma variável de tipo função interna inicializada com zero",
};

// Usual cause and fix for each panic code.
const panicFixes: Record<number, string> = {
  0x00: "Raro. O compilador inseriu uma verificação que não tem um código mais específico; confira a versão do compilador e a lista de bugs conhecidos dela.",
  0x01: "Um invariante que você afirmou foi violado. Encontre o assert e o estado ou a entrada que o quebra; valide a entrada do usuário com require ou com um erro personalizado.",
  0x11: "Uma subtração ficou abaixo de zero ou uma soma passou do máximo do tipo, como um saldo menos um valor maior ou um contador uint8 acima de 255. Confira os valores e reverta com um erro claro antes da conta.",
  0x12: "Um divisor como o total supply, um preço ou uma quantidade de shares é zero. Proteja o denominador antes de dividir.",
  0x21: "Um inteiro fora do intervalo do enum foi convertido para o enum. Valide o valor antes da conversão.",
  0x22: "O storage foi escrito fora do código Solidity normal, por exemplo por inline assembly ou por um conflito de layout de storage.",
  0x31: "pop() foi chamado em um array vazio. Confira o comprimento antes.",
  0x32: "Um índice passou do fim de um array, muitas vezes por um limite de loop errado em um (off-by-one) ou por um índice vindo da entrada. Confira i < array.length.",
  0x41: "Um array foi dimensionado a partir da entrada, como new uint256[](n) com um n enorme. Limite o tamanho.",
  0x51: "Um ponteiro de função interna foi chamado antes de ser atribuído. Atribua-o antes de chamar.",
};

const panicRows = panicCodes.map(({ code }) => [
  <C key="code">{panicCodeHex(code)}</C>,
  panicMeanings[code],
  panicFixes[code] ?? "",
]);

export const guide: ToolGuide = {
  heading: "Decodificador de motivo de revert",
  features: [
    "Decodifique mensagens de revert Error(string), incluindo texto não ASCII",
    "Identifique códigos Panic(uint256) do Solidity, como o overflow 0x11",
    "Decodifique erros personalizados e os seus argumentos a partir de assinaturas coladas ou de uma ABI em JSON",
    "Informa quando os dados de revert estão vazios",
    "Repita uma transação que falhou pelo hash com eth_call usando a sua própria URL RPC",
    "Mostra o seletor e os dados de revert brutos",
  ],
  body: (
    <>
      <Section title="Decodifique dados de revert ou uma transação que falhou">
        <P>O decodificador tem dois modos:</P>
        <List ordered>
          <Item>
            <strong>Dados de revert (Hex)</strong>: cole o hex que você recebeu de um{" "}
            <C>eth_call</C> que falhou, de um erro da carteira ou de uma execução de testes e
            clique em <strong>Decodificar dados de revert</strong>. Espaços e quebras de linha são
            ignorados. A decodificação acontece no seu navegador, sem nenhuma requisição de rede.
          </Item>
          <Item>
            <strong>Hash da transação</strong>: cole o hash de uma transação que falhou e uma URL
            RPC da rede dela e clique em <strong>Buscar e decodificar</strong>. O seu navegador
            chama <C>eth_getTransactionReceipt</C>, depois <C>eth_getTransactionByHash</C>, e
            repete a transação com <C>eth_call</C> para obter os dados de revert. Essas requisições
            vão do seu navegador direto para a URL RPC que você informou, então esse provedor vê o
            hash.
          </Item>
        </List>
        <P>
          O resultado mostra o nome do erro e o seu seletor: a mensagem de um{" "}
          <C>Error(string)</C>, o código e o significado de um <C>Panic(uint256)</C>, ou um erro
          personalizado. O campo opcional <strong>Assinaturas de erros ou ABI</strong> aceita
          assinaturas de erros personalizados, uma por linha (
          <C>error InsufficientBalance(uint256 available, uint256 required)</C>), ou uma ABI em
          JSON ou um artefato de build do Foundry/Hardhat, e decodifica erros personalizados com
          os seus argumentos. Dados de revert vazios são informados como um revert sem motivo. Há
          mais ferramentas para contratos na categoria{" "}
          <PageLink href="/?category=web3" locale="pt-BR">
            ferramentas Web3
          </PageLink>
          .
        </P>
      </Section>

      <Section title="Como os dados de revert são estruturados">
        <P>
          Os dados de revert têm o mesmo layout que o calldata: os primeiros 4 bytes são um
          seletor, os primeiros 4 bytes do hash keccak256 da assinatura do erro, e o restante são
          os seus argumentos, codificados em ABI. Este é o{" "}
          <C>revert(&quot;Not enough Ether provided.&quot;)</C>, o exemplo da{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/control-structures.html#panic-via-assert-and-error-via-require">
            documentação do Solidity
          </Ext>
          , dividido em partes:
        </P>
        <Pre label="Dados de revert de Error(string)">{`
0x08c379a0                                                         selector of Error(string)
0000000000000000000000000000000000000000000000000000000000000020   offset of the string: 32 bytes
000000000000000000000000000000000000000000000000000000000000001a   length: 26 bytes
4e6f7420656e6f7567682045746865722070726f76696465642e000000000000   the UTF-8 bytes, padded to 32
`}</Pre>
        <P>
          Cole-o na ferramenta e a mensagem volta como <C>Not enough Ether provided.</C>. O
          decodificador lê o campo de comprimento, então mensagens não ASCII chegam intactas.
        </P>
        <SubSection title={'0x08c379a0: Error(string) de require e revert("...")'}>
          <P>
            <C>0x08c379a0</C> é <C>bytes4(keccak256(&quot;Error(string)&quot;))</C>. O Solidity o
            retorna para <C>require(condition, &quot;message&quot;)</C> e{" "}
            <C>revert(&quot;message&quot;)</C>. Se você vê esse seletor, o motivo é uma string
            simples escrita pelo autor do contrato.
          </P>
        </SubSection>
        <SubSection title="0x4e487b71: Panic(uint256) de assert e aritmética verificada">
          <P>
            <C>0x4e487b71</C> é <C>bytes4(keccak256(&quot;Panic(uint256)&quot;))</C>. O compilador
            o insere para chamadas de <C>assert</C> que falham e para verificações em tempo de
            execução como overflow, divisão por zero e índices fora dos limites. O único argumento
            é um código. Um overflow fica assim e é decodificado como o código <C>0x11</C>:
          </P>
          <Pre label="Dados de revert de Panic(uint256)">{`
0x4e487b710000000000000000000000000000000000000000000000000000000000000011
`}</Pre>
        </SubSection>
        <SubSection title="Qualquer outro seletor: um erro personalizado">
          <P>
            Desde o Solidity 0.8.4, os contratos podem declarar erros como{" "}
            <C>error InsufficientBalance(uint256 available, uint256 required)</C> e{" "}
            <C>revert InsufficientBalance(100, 250)</C>. Os dados começam com o seletor desse erro.
            Dados vazios (<C>0x</C>) significam um <C>revert()</C> puro, um{" "}
            <C>require(condition)</C> sem mensagem ou uma falha que não retorna dado nenhum.
          </P>
        </SubSection>
      </Section>

      <Section title="Códigos de panic do Solidity">
        <P>
          A lista completa da documentação do Solidity, a mesma lista que o decodificador usa, com
          a causa e a correção mais comuns:
        </P>
        <Table
          caption="Códigos Panic(uint256) do Solidity"
          head={["Código", "Significado", "Causa e correção mais comuns"]}
          rows={panicRows}
        />
        <P>
          Desde o Solidity 0.8.0, a aritmética é verificada por padrão, então <C>0x11</C> é o
          panic que você mais vai encontrar. Antes do 0.8.0, um <C>assert</C> que falhava usava o
          opcode inválido, que queima todo o gas restante e não retorna dados.
        </P>
      </Section>

      <Section title="Decodificando erros personalizados">
        <P>
          O seletor de um erro personalizado são os primeiros 4 bytes do hash keccak256 da sua
          assinatura canônica: o nome e os tipos dos parâmetros, sem nomes nem espaços. Para{" "}
          <C>InsufficientBalance(uint256,uint256)</C> ele é <C>0xcf479181</C>, e o revert de{" "}
          <C>InsufficientBalance(100, 250)</C> é:
        </P>
        <Pre label="Dados de revert de erro personalizado">{`
0xcf479181
0000000000000000000000000000000000000000000000000000000000000064   available = 100
00000000000000000000000000000000000000000000000000000000000000fa   required = 250
`}</Pre>
        <P>
          Sem uma assinatura, a ferramenta só consegue informar &quot;erro personalizado&quot; e o
          seletor <C>0xcf479181</C>; ela não consulta um banco de dados de assinaturas. Cole{" "}
          <C>error InsufficientBalance(uint256 available, uint256 required)</C> no campo opcional,
          ou a ABI do contrato, e os mesmos dados são decodificados como{" "}
          <C>InsufficientBalance</C> com <C>available: 100</C> e <C>required: 250</C>.
        </P>
        <P>Se você não tem a ABI:</P>
        <List>
          <Item>
            Confira o código-fonte verificado do contrato em um block explorer e copie as
            declarações de erros.
          </Item>
          <Item>
            Chute uma assinatura e{" "}
            <ToolLink id="function-selector" locale="pt-BR">
              calcule o seletor de um erro personalizado
            </ToolLink>{" "}
            para confirmar que ele corresponde. A fórmula do seletor é a mesma das funções.
          </Item>
          <Item>
            <ToolLink id="method-id-finder" locale="pt-BR">
              Procure um seletor de 4 bytes
            </ToolLink>{" "}
            em um banco de dados público de assinaturas. Não há garantia de encontrar uma
            correspondência, e 4 bytes podem colidir, então confirme o resultado.
          </Item>
          <Item>
            Quando você souber os tipos dos parâmetros, também pode{" "}
            <ToolLink id="abi-encoder" locale="pt-BR">
              decodificar os argumentos do erro com a ABI
            </ToolLink>
            : descarte os primeiros 4 bytes e decodifique o restante.
          </Item>
        </List>
      </Section>

      <Section title="Obtendo o motivo do revert a partir do hash da transação">
        <P>
          Uma transação minerada não guarda os seus dados de revert: o recibo só registra{" "}
          <C>status: 0x0</C>. Para recuperar o motivo, a ferramenta executa a transação de novo
          com <C>eth_call</C>, usando o <C>from</C>, o <C>to</C>, a entrada, o valor e o gas dela,
          sobre o estado do bloco anterior àquele em que ela foi minerada, e decodifica o erro que
          o nó retorna. O resultado mostra o estado de qual bloco foi usado. Uma transação que deu
          certo é informada como tal.
        </P>
        <P>Uma repetição é uma simulação, então pode ser diferente do que aconteceu:</P>
        <List>
          <Item>
            Ela roda antes de todas as transações do mesmo bloco. Se uma transação anterior nesse
            bloco causou a falha (um preço mudou, um nonce foi usado, um saldo foi gasto), a
            repetição pode dar certo. Nesse caso, a ferramenta informa que a repetição não
            reverteu.
          </Item>
          <Item>
            Alguns provedores não retornam dados de erro no <C>eth_call</C>, só &quot;execution
            reverted&quot;. A ferramenta mostra a mensagem do provedor.
          </Item>
          <Item>
            Blocos antigos precisam de um nó de arquivo (archive node). Muitos endpoints RPC
            guardam só o estado recente e rejeitam chamadas em números de bloco mais antigos.
          </Item>
          <Item>
            Uma transação que ficou sem gas falha sem dados de revert, então não há nada para
            decodificar.
          </Item>
        </List>
        <P>
          Quando a repetição não reproduz a falha, um trace da execução real é mais confiável:{" "}
          <ToolLink id="trace-visualizer" locale="pt-BR">
            faça o trace da transação que falhou
          </ToolLink>{" "}
          com <C>debug_traceTransaction</C> para ver qual chamada interna reverteu. Se você tem a
          transação assinada bruta, também pode{" "}
          <ToolLink id="transaction-decoder" locale="pt-BR">
            decodificar a transação bruta
          </ToolLink>{" "}
          para conferir os campos dela.
        </P>
      </Section>

      <Section title="Obtenha os dados de revert no código">
        <P>
          No <Ext href="https://viem.sh/docs/contract/simulateContract">viem</Ext>, simule a
          chamada e percorra a cadeia de erros até o <C>ContractFunctionRevertedError</C>. Coloque
          os seus erros personalizados na ABI e o viem os decodifica; <C>Error(string)</C> e{" "}
          <C>Panic(uint256)</C> são entendidos sem precisar estar na lista.
        </P>
        <Pre label="TypeScript (viem)">{`
import { BaseError, ContractFunctionRevertedError, decodeErrorResult, parseAbi } from 'viem';

const abi = parseAbi([
  'function withdraw(uint256 amount)',
  'error InsufficientBalance(uint256 available, uint256 required)',
]);

try {
  await client.simulateContract({ address, abi, functionName: 'withdraw', args: [250n], account });
} catch (err) {
  if (err instanceof BaseError) {
    const revert = err.walk((e) => e instanceof ContractFunctionRevertedError);
    if (revert instanceof ContractFunctionRevertedError) {
      console.log(revert.data?.errorName, revert.data?.args, revert.raw);
    }
  }
}

// Raw revert data you already have:
decodeErrorResult({
  abi,
  data: '0x4e487b710000000000000000000000000000000000000000000000000000000000000011',
});
// { errorName: 'Panic', args: [17n], ... }
`}</Pre>
        <P>
          No <Ext href="https://docs.ethers.org/v6/api/utils/errors/">ethers v6</Ext>, uma
          chamada que falha lança um <C>CallExceptionError</C>: verifique-o com{" "}
          <C>isCallException(err)</C> e depois leia <C>err.data</C> (os dados de revert brutos),{" "}
          <C>err.reason</C> e <C>err.revert</C> (nome, assinatura e argumentos, quando o ethers
          conseguiu decodificar). Para os seus próprios erros,{" "}
          <C>contract.interface.parseError(err.data)</C> retorna um <C>ErrorDescription</C>, ou{" "}
          <C>null</C> quando nenhum erro da ABI corresponde.
        </P>
        <P>
          Com o <Ext href="https://getfoundry.sh/cast/overview">Foundry</Ext>,{" "}
          <C>cast decode-error</C> decodifica dados de erro; passe a assinatura com <C>--sig</C>,
          senão ele tenta um cache local e um banco de dados público de assinaturas.{" "}
          <C>cast run</C> repete localmente uma transação minerada e imprime o trace dela:
        </P>
        <Pre label="Shell (Foundry)">{`
cast decode-error --sig "InsufficientBalance(uint256,uint256)" \\
  0xcf479181000000000000000000000000000000000000000000000000000000000000006400000000000000000000000000000000000000000000000000000000000000fa

cast run $TX_HASH --rpc-url $RPC_URL
`}</Pre>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como decodificar um motivo de revert a partir dos dados de erro?",
      answer:
        "Olhe os primeiros 4 bytes. 0x08c379a0 é Error(string) e o restante é uma mensagem codificada em ABI; 0x4e487b71 é Panic(uint256) com um código; qualquer outro valor é um erro personalizado, que precisa da sua assinatura ou da ABI. Cole o hex no decodificador acima para obter a mensagem, o significado do panic ou o erro personalizado decodificado.",
    },
    {
      question: "O que significa 0x08c379a0?",
      answer:
        "É o seletor de Error(string), os primeiros 4 bytes de keccak256(\"Error(string)\"). O Solidity o retorna para require(condition, \"message\") e revert(\"message\"), seguido da mensagem codificada em ABI: um offset, um comprimento e os bytes UTF-8.",
    },
    {
      question: "O que é o código de panic 0x11 no Solidity?",
      answer:
        "Panic(0x11) significa que uma operação aritmética deu overflow ou underflow fora de um bloco unchecked, por exemplo ao subtrair de um saldo um valor maior que ele. Desde o Solidity 0.8.0, a aritmética é verificada por padrão, então a transação reverte em vez de dar a volta. Confira os valores envolvidos e reverta com um erro claro antes da conta.",
    },
    {
      question: "Como obter o motivo do revert de uma transação que falhou?",
      answer:
        "Os recibos não guardam os dados de revert, então a transação precisa ser repetida. Cole o hash e uma URL RPC no modo de transação do decodificador: ele repete a chamada com eth_call sobre o estado do bloco anterior e decodifica o resultado. Se a falha dependia de transações anteriores no mesmo bloco, use um trace (debug_traceTransaction ou cast run).",
    },
    {
      question: "Como decodificar um erro personalizado do Solidity?",
      answer:
        "Você precisa da assinatura do erro. Cole-a, por exemplo error InsufficientBalance(uint256 available, uint256 required), ou a ABI do contrato no campo opcional, e o decodificador mostra o nome do erro e os seus argumentos. Sem ela, você só obtém o seletor de 4 bytes, que pode procurar em um banco de dados de assinaturas ou comparar com o código-fonte verificado.",
    },
    {
      question: "Por que 'execution reverted' não mostra nenhum motivo?",
      answer:
        "O contrato pode ter revertido sem dados: revert(), require(condition) sem mensagem, uma falha por falta de gas ou um opcode inválido em compiladores antigos. Alguns provedores RPC também descartam os dados de erro das respostas do eth_call. Tente outro provedor, ou faça o trace da transação para ver qual chamada falhou.",
    },
  ],
};
