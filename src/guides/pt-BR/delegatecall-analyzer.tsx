import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every verdict, slot and message below is asserted in
// src/tools/__tests__/delegatecall-analyzer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Analisador de colisões de storage em delegatecall",
  features: [
    "Atribua slots e offsets às variáveis de estado com as regras de empacotamento do Solidity",
    "Calcule o tamanho de mappings, arrays, structs, enums, strings e tipos de contrato",
    "Ignore variáveis constant, immutable e transient, que não usam slot",
    "Sinalize variáveis diferentes do proxy e da implementação que compartilham storage",
    "Sinalize incompatibilidades de tipo entre variáveis na mesma posição",
    "Detecte um array __gap e informe quantos slots ele reserva",
    "Veredito Seguro, Aviso ou Perigoso com recomendações",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Verifique colisões de slots entre um proxy e sua implementação">
        <P>
          Cole as variáveis de estado do proxy em{" "}
          <strong>Código-fonte do contrato de proxy (ou ABI)</strong> e as da implementação em{" "}
          <strong>Código-fonte do contrato de implementação (ou ABI)</strong> e clique em{" "}
          <strong>Analisar layout de armazenamento</strong>. O resultado mostra uma{" "}
          <strong>Pontuação de segurança</strong>, os conflitos encontrados, uma{" "}
          <strong>Comparação de layout de armazenamento</strong> com o slot, o offset e o tamanho
          de cada variável reconhecida e uma lista de recomendações.
        </P>
        <P>
          A análise é feita por um parser de texto que roda no seu navegador. O código-fonte não é
          compilado, não é enviado para lugar nenhum e não é armazenado.
        </P>
      </Section>

      <Section title="Por que o delegatecall compartilha o storage">
        <P>
          <C>delegatecall</C> executa o código de outro contrato sobre o storage do chamador, com
          o <C>msg.sender</C> e o <C>msg.value</C> do chamador. Um proxy o usa para executar o
          código da implementação sobre o próprio estado do proxy. O storage é endereçado pelo
          número do slot, não pelo nome da variável: a primeira variável da implementação fica no
          slot 0 do proxy, seja lá o que o próprio proxy guarde ali. As{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            regras de layout de storage do Solidity
          </Ext>{" "}
          definem qual slot cada variável recebe.
        </P>
        <P>
          Os primeiros proxies declaravam o endereço da implementação como uma variável comum,
          então ele ficava no slot 0 e a implementação o sobrescrevia. É este o caso que a
          ferramenta verifica:
        </P>
        <Pre label="Entrada">{`
contract Proxy {
    address private _implementation;
    address private _owner;
}

contract Implementation {
    uint256 private _value;
    address private _admin;
}
`}</Pre>
        <Pre label="Resultado">{`
Pontuação de segurança: Perigoso
Conflitos de armazenamento (3)
Slot 0  alta    Colisão de armazenamento no slot 0: _implementation (proxy) conflita com _value (implementação)
Slot 1  alta    Colisão de armazenamento no slot 1: _owner (proxy) conflita com _admin (implementação)
Slot 0  média   Incompatibilidade de tipo no slot 0: _implementation (address) vs _value (uint256)
`}</Pre>
        <P>
          O <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext> resolveu isso
          movendo os dados do próprio proxy para slots pseudoaleatórios, bem longe do 0. Um proxy
          EIP-1967 padrão não declara variáveis de estado comuns, então o campo do proxy pode ser
          um <C>contract Proxy {"{}"}</C> vazio. Uma implementação com{" "}
          <C>uint256 public total;</C> e um <C>uint256[50] private __gap;</C> recebe então{" "}
          <strong>Seguro</strong> e &quot;Storage gap detectado: 50 slots reservados para
          variáveis futuras&quot;.
        </P>
      </Section>

      <Section title="Como o veredito é definido">
        <Table
          caption="Condições por trás de cada Pontuação de segurança"
          head={["Pontuação de segurança", "Quando"]}
          rows={[
            ["Perigoso", "Uma variável do proxy e uma variável diferente da implementação compartilham bytes de storage (alta)"],
            ["Aviso", "Apenas incompatibilidades de tipo entre variáveis na mesma posição (média)"],
            ["Seguro", "Nenhum conflito"],
          ]}
        />
        <P>
          A mesma variável declarada dos dois lados, com o mesmo nome e tipo no mesmo slot e
          offset, é storage compartilhado e não um conflito, então dois layouts idênticos são{" "}
          <strong>Seguro</strong>. A falta de um <C>__gap</C> não muda o veredito; ela adiciona a
          recomendação de incluir um.
        </P>
      </Section>

      <Section title="Como os slots são atribuídos">
        <P>
          A ferramenta lê as variáveis de estado dos contratos que você cola, em ordem, e segue as{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            regras de layout de storage do Solidity
          </Ext>
          . Declarações com ou sem palavra-chave de visibilidade contam; variáveis locais dentro
          de funções, comentários e conteúdo de strings não contam.
        </P>
        <List>
          <Item>
            Tipos de valor são empacotados na ordem de declaração: <C>bool</C> e enums ocupam 1
            byte, <C>address</C> e tipos de contrato ou interface 20, <C>uintN</C> N/8,{" "}
            <C>bytesN</C> N, e tipos de valor definidos pelo usuário o tamanho do tipo subjacente.
            Uma variável que não cabe no restante do slot atual começa no próximo, então{" "}
            <C>uint128 a; uint128 b;</C> compartilham o slot 0 nos offsets 0 e 16.
          </Item>
          <Item>
            Mappings, arrays dinâmicos, <C>string</C> e <C>bytes</C> ocupam um slot inteiro.
          </Item>
          <Item>
            Structs e arrays de tamanho fixo começam em um novo slot e ocupam slots inteiros, e a
            variável seguinte também começa em um novo slot. Um{" "}
            <C>uint256[49] private __gap</C> depois de <C>bool public paused;</C> no slot 2,
            portanto, começa no slot 3 e informa &quot;Storage gap detectado: 49 slots reservados
            para variáveis futuras&quot;.
          </Item>
          <Item>
            Variáveis <C>constant</C>, <C>immutable</C> e <C>transient</C> não ocupam slot de
            storage e ficam fora da lista.
          </Item>
        </List>
        <P>
          Para as declarações que reconhece, os slots batem com o layout que o solc informa. Cole
          as definições de struct, enum e <C>type ... is ...</C> junto com as variáveis para que
          os tamanhos sejam conhecidos; um nome de tipo que o trecho colado não define é tratado
          como tipo de contrato ou interface (20 bytes). Cole primeiro os contratos base, na ordem
          de herança, porque os imports não são seguidos.
        </P>
        <P>
          Uma declaração cujo tamanho não pode ser calculado, como uma struct de uma biblioteca
          como <C>Checkpoints.Trace224 private _history;</C>, uma variável de tipo função ou um
          array cujo comprimento não é um número nem uma constante do trecho colado, aparece
          abaixo do layout como &quot;Não posicionadas: _history. O tamanho delas é desconhecido
          aqui, então os slots seguintes podem estar errados.&quot; Uma ABI não contém informação
          de storage, então colar uma gera &quot;Nenhuma variável de armazenamento&quot; naquele
          lado.
        </P>
        <P>
          Para um layout definitivo, pergunte ao compilador:{" "}
          <C>forge inspect MyContract storageLayout</C> no Foundry, ou a seleção de saída{" "}
          <C>storageLayout</C> do solc, lista cada variável com seu slot, offset e tipo.
        </P>
      </Section>

      <Section title="Upgrades entre versões da implementação">
        <P>
          Você também pode colar uma versão da implementação no campo do proxy e a seguinte no
          campo da implementação. Variáveis que permanecem no lugar são compartilhadas, então
          layouts idênticos são <strong>Seguro</strong>. Uma variável inserida antes das
          existentes as desloca: com <C>uint256 public fee;</C> adicionada acima de{" "}
          <C>address public owner;</C> e <C>uint256 public total;</C>, a ferramenta informa{" "}
          <strong>Perigoso</strong> com &quot;Colisão de armazenamento no slot 0: owner (proxy)
          conflita com fee (implementação)&quot;. Uma variável renomeada no mesmo lugar também é
          informada como colisão, então confira esses casos manualmente.
        </P>
        <P>Em um upgrade, as regras são:</P>
        <List>
          <Item>mantenha todas as variáveis existentes na mesma ordem e com o mesmo tipo;</Item>
          <Item>adicione novas variáveis só depois das existentes, ou tire-as do gap;</Item>
          <Item>
            ao adicionar uma variável, reduza o <C>__gap</C> pelos slots que ela usa para que as
            variáveis seguintes mantenham seus slots.
          </Item>
        </List>
        <P>
          O{" "}
          <Ext href="https://docs.openzeppelin.com/upgrades-plugins/writing-upgradeable">
            guia de contratos atualizáveis
          </Ext>{" "}
          da OpenZeppelin explica essas regras, e os plugins de upgrades dela comparam os layouts
          compilados entre versões. Contratos mais novos muitas vezes evitam layouts ordenados por
          completo com o storage com namespace do{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-7201">ERC-7201</Ext>. Para calcular onde
          fica uma variável específica ou uma entrada de mapping, use a{" "}
          <ToolLink id="contract-storage-slot" locale="pt-BR">
            calculadora de storage slots
          </ToolLink>
          . Para ver para qual implementação um proxy implantado aponta, use o{" "}
          <ToolLink id="proxy-implementation-checker" locale="pt-BR">
            verificador de implementação de proxy
          </ToolLink>
          , e{" "}
          <ToolLink id="bytecode-differ" locale="pt-BR">
            compare o bytecode
          </ToolLink>{" "}
          da implementação antiga e da nova depois de um upgrade.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "O que é uma colisão de storage em um contrato proxy?",
      answer:
        "Um proxy executa o código da sua implementação com delegatecall, então os dois usam o storage do proxy. Se o proxy guarda uma variável própria em um slot que a implementação também usa, as escritas de um sobrescrevem as do outro. O EIP-1967 evita isso guardando os dados do proxy em slots pseudoaleatórios.",
    },
    {
      question: "O que o analisador de delegatecall verifica?",
      answer:
        "Ele lê as variáveis de estado dos dois códigos-fonte colados, atribui slots e offsets com as regras de layout do Solidity e informa variáveis diferentes que compartilham storage, incompatibilidades de tipo na mesma posição e se a implementação tem um array __gap.",
    },
    {
      question: "Posso usá-lo para comparar duas versões de uma implementação?",
      answer:
        "Sim, como primeira verificação. Cole a versão antiga no campo do proxy e a nova no campo da implementação: variáveis que mantêm nome, tipo e posição são compartilhadas e não são sinalizadas, enquanto variáveis inseridas ou reordenadas aparecem como colisões. Variáveis renomeadas também são sinalizadas, e os contratos herdados precisam ser colados, então confirme com forge inspect ou com os plugins de upgrades da OpenZeppelin.",
    },
    {
      question: "Por que algumas das minhas variáveis não aparecem no resultado?",
      answer:
        "Variáveis constant, immutable e transient não usam slot de storage, então ficam de fora de propósito. Declarações de tamanho desconhecido, como uma struct de uma biblioteca, aparecem como não posicionadas. Contratos herdados não são seguidos, então cole primeiro os contratos base.",
    },
    {
      question: "O que é um storage gap?",
      answer:
        "Um array de tamanho fixo, como uint256[50] private __gap, no final de um contrato base. Ele reserva slots para que uma versão futura possa adicionar variáveis sem deslocar o storage dos contratos que herdam dele; você reduz o gap pelo número de slots que adiciona.",
    },
  ],
};
