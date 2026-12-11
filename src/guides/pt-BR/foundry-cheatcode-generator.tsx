import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every generated line and message below is asserted in
// src/tools/__tests__/foundry-cheatcode-generator-guide.test.tsx. Signatures are
// checked against forge-std's Vm.sol and StdCheats.sol.

const entryRows = [
  [
    "Pranking",
    "vm.prank, vm.startPrank, vm.stopPrank, vm.prank with origin",
    "Define msg.sender (e tx.origin) para a próxima chamada ou até o stopPrank",
  ],
  ["Saldo", "vm.deal, hoax", "Define um saldo em ETH; hoax também faz o prank"],
  ["Tempo", "vm.warp, skip, rewind", "Define ou move o block.timestamp"],
  [
    "Bloco",
    "vm.roll, vm.fee, vm.chainId, vm.coinbase",
    "Define block.number, block.basefee, block.chainid, block.coinbase",
  ],
  [
    "Mock",
    "vm.mockCall, vm.mockCall with value, vm.clearMockedCalls, vm.expectCall",
    "Simula os dados de retorno de uma chamada ou verifica se uma chamada acontece",
  ],
].map(([category, entries, purpose]) => [category, <C key="e">{entries}</C>, purpose]);

export const guide: ToolGuide = {
  heading: "Gerador de cheatcodes Foundry",
  features: [
    "Navegue por 17 cheatcodes do Foundry e helpers do forge-std em cinco categorias",
    "Pesquise por nome ou descrição",
    "Sintaxe, tipos de parâmetros e um exemplo de código para cada entrada",
    "Gere uma chamada de uma linha com os seus próprios argumentos, com campos obrigatórios e verificação de literais",
    "Copie a linha gerada ou o exemplo com um clique",
  ],
  body: (
    <>
      <Section title="Gere uma chamada de cheatcode">
        <P>
          Escolha uma categoria (<strong>Todos</strong>, <strong>Pranking</strong>,{" "}
          <strong>Saldo</strong>, <strong>Tempo</strong>, <strong>Bloco</strong> ou{" "}
          <strong>Mock</strong>) ou digite em <strong>Pesquisar cheatcodes...</strong>, que
          compara tanto o nome quanto a descrição, então pesquisar <C>timestamp</C> encontra{" "}
          <C>vm.warp</C>, <C>skip</C> e <C>rewind</C>. Clique em uma entrada para ver a{" "}
          <strong>Sintaxe</strong>, um campo por parâmetro e um bloco de{" "}
          <strong>Exemplo de uso</strong>. Preencha os parâmetros e clique em{" "}
          <strong>Gerar código</strong>.
        </P>
        <P>
          O gerador escreve a função a ser chamada, os seus valores em ordem e um <C>);</C> de
          fechamento. Os valores entram do jeito que você digitou, então variáveis Solidity,
          literais com unidade e chamadas <C>abi.encode</C> funcionam. Todos os campos são
          obrigatórios; um campo vazio é apontado em vez de preenchido:
        </P>
        <Pre label="Código gerado">{`
msgSender = alice                        ->  vm.prank(alice);
account = alice, newBalance = 100 ether  ->  vm.deal(alice, 100 ether);
(os dois campos vazios)                  ->  Preencha todos os parâmetros: account, newBalance
(sem parâmetros)                         ->  vm.stopPrank();
`}</Pre>
        <P>Dois tipos de literal são reescritos para que a linha compile:</P>
        <List>
          <Item>
            Um endereço hex em um campo <C>address</C> recebe o checksum EIP-55, porque o
            Solidity rejeita literais de endereço sem ele: 40 dígitos hex de <C>ab</C> viram{" "}
            <C>0xABaBaBaBABabABabAbAbABAbABabababaBaBABaB</C>. Um endereço com maiúsculas e
            minúsculas cujo checksum não bate é rejeitado como provável erro de digitação, e um
            valor <C>0x</C> que não tenha 40 dígitos hex também é rejeitado.
          </Item>
          <Item>
            Hex com <C>0x</C> em um campo <C>bytes</C> vira um literal de string hex, já que um{" "}
            <C>0x70a08231</C> solto é um número em Solidity: <C>0x70A08231</C> é escrito como{" "}
            <C>hex&quot;70a08231&quot;</C>. Um número ímpar de dígitos hex é um erro.
          </Item>
        </List>
        <P>
          Nada além disso é verificado, então uma variável com erro de digitação só falha quando
          você roda <C>forge build</C>. Mantenha o bloco Exemplo de uso por perto para ter
          contexto.
        </P>
      </Section>

      <Section title="O que as 17 entradas cobrem">
        <P>
          Cheatcodes são funções na instância <C>vm</C> que o contrato <C>Test</C> do forge-std
          expõe. O Foundry intercepta as chamadas ao endereço de cheatcode e altera a EVM de teste
          em vez de executar código. A lista completa está na{" "}
          <Ext href="https://www.getfoundry.sh/reference/cheatcodes/overview">
            referência de cheatcodes do Foundry
          </Ext>{" "}
          e no{" "}
          <Ext href="https://github.com/foundry-rs/forge-std/blob/master/src/Vm.sol">Vm.sol</Ext>{" "}
          do forge-std.
        </P>
        <Table
          caption="Categorias de cheatcodes no gerador"
          head={["Categoria", "Entradas", "O que fazem"]}
          rows={entryRows}
        />
        <P>
          <C>vm.prank</C> vale para exatamente uma chamada externa; <C>vm.startPrank</C> vale até{" "}
          <C>vm.stopPrank</C>. <C>vm.expectCall</C> precisa vir antes do código que faz a
          chamada, e <C>vm.mockCall</C> continua ativo até <C>vm.clearMockedCalls</C> ou até o fim
          do teste.
        </P>
      </Section>

      <Section title="Cheatcodes, overloads e helpers do forge-std">
        <P>
          Duas entradas são overloads do cheatcode acima delas e geram uma chamada a ele:{" "}
          <strong>vm.prank with origin</strong> escreve <C>vm.prank(alice, bob);</C> usando{" "}
          <C>prank(address msgSender, address txOrigin)</C>, e{" "}
          <strong>vm.mockCall with value</strong> escreve{" "}
          <C>vm.mockCall(address(vault), 1 ether, abi.encodeCall(vault.deposit, ()), abi.encode(true));</C>{" "}
          usando <C>mockCall(address callee, uint256 msgValue, bytes data, bytes returnData)</C>.
        </P>
        <P>
          <C>skip</C>, <C>rewind</C> e <C>hoax</C> não são cheatcodes, e sim helpers do{" "}
          <Ext href="https://github.com/foundry-rs/forge-std/blob/master/src/StdCheats.sol">
            StdCheats
          </Ext>{" "}
          do forge-std, herdados por <C>Test</C>, então o gerador os chama sem o prefixo{" "}
          <C>vm.</C>: <C>skip(1 days);</C>, <C>rewind(3600);</C> e <C>hoax(alice, 10 ether);</C>.
          Não adicione <C>vm.</C> à mão: <C>vm.hoax</C> não existe, e <C>vm.skip</C> é outro
          cheatcode, <C>vm.skip(bool)</C>, que marca o teste atual como pulado.
        </P>
      </Section>

      <Section title="Erros comuns em testes">
        <List>
          <Item>
            <strong>Prank consumido cedo demais.</strong> <C>vm.prank</C> se aplica à próxima
            chamada externa, inclusive a um getter que você chama para montar um argumento.
            Calcule os argumentos antes ou use <C>vm.startPrank</C>.
          </Item>
          <Item>
            <strong>Unidades erradas.</strong> <C>vm.deal</C> e <C>vm.fee</C> recebem wei. Digitar{" "}
            <C>100 ether</C> ou <C>20 gwei</C> no campo é mais claro do que contar zeros.
          </Item>
          <Item>
            <strong>Warp no lugar de skip.</strong> <C>vm.warp(86400)</C> define o timestamp como
            86400, perto de 1970. Para avançar a partir de agora, use <C>skip(1 days)</C> ou{" "}
            <C>vm.warp(block.timestamp + 1 days)</C>. Para encontrar um timestamp real, use o{" "}
            <ToolLink id="block-timestamp-converter" locale="pt-BR">
              conversor de timestamp de bloco
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Dados de mock que não batem.</strong> <C>vm.mockCall</C> compara pelo
            calldata, então monte-o com <C>abi.encodeWithSelector</C> ou confira o seletor com a{" "}
            <ToolLink id="function-selector" locale="pt-BR">
              calculadora de seletor de função
            </ToolLink>
            . Argumentos brutos podem ser gerados com o{" "}
            <ToolLink id="abi-encoder" locale="pt-BR">
              codificador ABI
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>deal em um token.</strong> <C>vm.deal(address, uint256)</C> define apenas ETH.
            Para saldos ERC-20, o forge-std tem um helper separado,{" "}
            <C>deal(token, to, amount)</C>.
          </Item>
        </List>
      </Section>

      <Section title="Privacidade">
        <P>
          O gerador é uma lista estática e um montador de strings que rodam no seu navegador. As
          suas entradas não são enviadas para lugar nenhum, e nada chama um nó ou uma instância
          do Foundry.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Qual é a diferença entre vm.prank e vm.startPrank?",
      answer:
        "vm.prank define o msg.sender apenas para a próxima chamada externa. vm.startPrank o define para todas as chamadas até vm.stopPrank. Os dois têm um overload com um segundo endereço, que também define o tx.origin.",
    },
    {
      question: "Por que vm.skip não compila no meu teste?",
      answer:
        "skip(uint256) é um helper do forge-std herdado de Test e é chamado sem o prefixo vm. vm.skip é outro cheatcode, que recebe um bool e marca o teste como pulado. O mesmo vale para rewind e hoax, que não têm versões com vm. O gerador escreve os três sem vm.",
    },
    {
      question: "Como defino msg.sender e tx.origin ao mesmo tempo no Foundry?",
      answer:
        "Chame vm.prank(sender, origin) para uma chamada ou vm.startPrank(sender, origin) para várias. A entrada 'vm.prank with origin' do gerador gera a versão para uma chamada.",
    },
    {
      question: "Como simulo uma chamada que envia ETH?",
      answer:
        "Use o overload de quatro argumentos vm.mockCall(address callee, uint256 msgValue, bytes data, bytes returnData). Ele só corresponde a chamadas com exatamente esse valor. A entrada 'vm.mockCall with value' do gerador o gera.",
    },
    {
      question: "O gerador verifica os meus argumentos?",
      answer:
        "Em parte. Todos os campos são obrigatórios, endereços hex recebem checksum (e um checksum errado com maiúsculas e minúsculas é rejeitado), e hex com 0x em um parâmetro bytes vira um literal hex\"...\". Os demais valores entram do jeito que você digitou, então o compilador é o primeiro a verificar nomes de variáveis e expressões.",
    },
  ],
};
