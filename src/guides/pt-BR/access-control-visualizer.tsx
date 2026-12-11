import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { knownRoleIds } from "@/lib/web3/access-control";

// Role ids come from the tool's own constants. The analysis results quoted below
// are asserted in src/tools/__tests__/access-control-visualizer-guide.test.tsx.
const roleRows = Object.entries(knownRoleIds).map(([name, id]) => [
  <C key="n">{name}</C>,
  name === "DEFAULT_ADMIN_ROLE" ? "0x00 (bytes32 zero)" : <C key="d">{`keccak256("${name}")`}</C>,
  <C key="i">{id}</C>,
]);

export const guide: ToolGuide = {
  heading: "Visualizador de controle de acesso de smart contracts",
  features: [
    "Classifica uma ABI como AccessControl, Ownable ou baseada em papéis a partir dos nomes das funções",
    "Agrupa funções privilegiadas em OWNER, DEFAULT_ADMIN_ROLE e papéis convencionais",
    "Avisos para transferência de propriedade em etapa única, renounceOwnership e funções sem proteção",
    "Analisa um contrato implantado sem ABI nem chave de API, seguindo proxies até a implementação",
    "Lê on-chain o owner, o owner pendente, o admin padrão, o estado de pausa, os admins e os membros de cada papel",
  ],
  body: (
    <>
      <Section title="Descubra quem controla um contrato">
        <P>
          A ferramenta tem dois modos de entrada. Em <strong>ABI direta</strong>, cole a ABI do
          contrato em <strong>ABI do contrato (JSON)</strong>. Em{" "}
          <strong>Endereço do contrato</strong>, informe o endereço e mantenha ou substitua a{" "}
          <strong>URL do RPC</strong>. Depois clique em{" "}
          <strong>Analisar controle de acesso</strong>.
        </P>
        <P>O resultado mostra:</P>
        <List>
          <Item>
            o <strong>Tipo de controle de acesso</strong>: <C>AccessControl</C> quando as funções
            incluem <C>hasRole</C> e <C>getRoleAdmin</C>, <C>Ownable</C> com <C>owner</C> e{" "}
            <C>transferOwnership</C>, <C>Roles</C> só com <C>hasRole</C> e, nos demais casos,{" "}
            <C>Unknown</C>;
          </Item>
          <Item><strong>Avisos de segurança</strong>, quando algum se aplica;</Item>
          <Item>
            a <strong>Hierarquia de papéis</strong>, com cada papel recuado abaixo do seu papel
            admin;
          </Item>
          <Item>
            <strong>Papéis e funções</strong>, as funções agrupadas sob cada papel;
          </Item>
          <Item>
            <strong>Funções que alteram o estado</strong> cujos nomes contêm <C>set</C>,{" "}
            <C>change</C>, <C>update</C>, <C>withdraw</C>, <C>transfer</C>, <C>grant</C> ou{" "}
            <C>revoke</C>, como uma checklist para verificar manualmente.
          </Item>
        </List>
        <P>
          O modo ABI roda inteiramente no seu navegador. O modo por endereço envia requisições
          JSON-RPC somente leitura do seu navegador para a URL do RPC informada no campo, que
          começa com um endpoint público da Ethereum mainnet (
          <C>https://ethereum-rpc.publicnode.com</C>); por isso esse provedor vê o endereço. Para
          outra chain EVM, cole a URL do RPC dessa chain.
        </P>
      </Section>

      <Section title="Lendo uma ABI: um exemplo Ownable">
        <P>
          A análise da ABI se baseia nos nomes das funções e na mutabilidade, não no código. Uma
          ABI com <C>owner</C>, <C>transferOwnership</C>, <C>renounceOwnership</C>, <C>mint</C>,{" "}
          <C>setFee</C> e <C>withdraw</C> gera:
        </P>
        <Pre label="Resultado">{`
Tipo de controle de acesso     Ownable
Avisos de segurança            Transferência de propriedade em etapa única detectada - considere usar uma transferência em duas etapas
                               renounceOwnership() presente - garanta que seja intencional permitir o abandono do contrato
Papéis e funções               OWNER: transferOwnership(), renounceOwnership()
                               MINTER_ROLE: mint()
Funções que alteram o estado   transferOwnership() setFee() withdraw()
`}</Pre>
        <P>
          <C>MINTER_ROLE</C> aqui é um rótulo, não um papel on-chain: funções cujos nomes contêm{" "}
          <C>mint</C>, <C>pause</C>, <C>burn</C> ou <C>upgrade</C> são agrupadas sob o nome de
          papel convencional correspondente. Só em um contrato <C>AccessControl</C> esses papéis
          recebem <C>DEFAULT_ADMIN_ROLE</C> como admin presumido, o que os coloca um nível abaixo
          dele na hierarquia. Funções que recebem um argumento cujo nome contém <C>role</C>{" "}
          também são reunidas em um grupo <C>ROLE_BASED_ACCESS</C>.
        </P>
        <P>
          Como se baseia em nomes, o modo ABI não consegue saber se <C>setFee</C> é realmente
          protegida por <C>onlyOwner</C>, e funções comuns, como o <C>transfer</C> de um ERC-20,
          aparecem na lista de funções que alteram o estado. Leia o código-fonte para confirmar
          cada uma. A ABI precisa ser um array JSON; um artefato de build inteiro, como{" "}
          <C>{`{"abi": [...]}`}</C>, é rejeitado, então cole apenas o valor de <C>abi</C>.
        </P>
      </Section>

      <Section title="Analisando um contrato implantado pelo endereço">
        <P>
          O modo por endereço não precisa de ABI nem de chave de API de explorer. Primeiro ele
          descobre se o endereço é um proxy (clone ERC-1167, slot de implementação ou de beacon
          EIP-1967, slot EIP-1822, uma função <C>implementation()</C> ou o antigo slot{" "}
          <C>org.zeppelinos.proxy.implementation</C> da OpenZeppelin) e então lê o código da
          implementação. O dispatcher de funções do Solidity compara o seletor de 4 bytes da
          chamada com constantes colocadas na pilha, então a ferramenta procura no bytecode os
          seletores de uma lista fixa de funções conhecidas: as funções de Ownable e
          Ownable2Step, as funções de AccessControl com os getters enumeráveis,{" "}
          <C>defaultAdmin</C>, os getters <C>DEFAULT_ADMIN_ROLE</C>, <C>MINTER_ROLE</C>,{" "}
          <C>PAUSER_ROLE</C>, <C>BURNER_ROLE</C> e <C>UPGRADER_ROLE</C>, <C>paused</C>,{" "}
          <C>pause</C>, <C>unpause</C>, <C>mint</C>, <C>burn</C>, <C>burnFrom</C>,{" "}
          <C>upgradeTo</C> e <C>upgradeToAndCall</C>.
        </P>
        <P>
          Em seguida, ela chama as funções de leitura que encontrou, através do proxy, e as
          mostra em <strong>Estado on-chain</strong>: o tipo de proxy e a implementação, o admin
          do proxy, os endereços de <C>owner()</C>, <C>pendingOwner()</C> e{" "}
          <C>defaultAdmin()</C>, o valor de <C>paused()</C> e, para cada papel conhecido, o seu
          admin segundo <C>getRoleAdmin</C> e, em contratos AccessControlEnumerable, a
          quantidade de membros com até 10 membros. O admin lido da chain substitui o presumido
          na hierarquia.
        </P>
        <P>
          Funções com outros nomes, ou com tipos de parâmetro diferentes, não estão na lista e
          não são reportadas, e papéis personalizados com outros nomes não são lidos. Para ter o
          quadro completo, cole também a ABI verificada no modo ABI direta.
        </P>
      </Section>

      <Section title="Identificadores de papéis">
        <P>
          No{" "}
          <Ext href="https://docs.openzeppelin.com/contracts/5.x/access-control">
            AccessControl da OpenZeppelin
          </Ext>
          , um papel é um <C>bytes32</C>, normalmente o hash keccak256 do seu nome. Todo papel tem
          um papel admin cujos detentores podem concedê-lo e revogá-lo, e{" "}
          <C>DEFAULT_ADMIN_ROLE</C> é o admin padrão de todos os papéis, inclusive de si mesmo.
          Estes são os ids que a ferramenta usa:
        </P>
        <Table
          caption="Ids de papéis usados pelo visualizador"
          head={["Papel", "Derivação", "Id"]}
          rows={roleRows}
        />
        <P>
          Para calcular o id de qualquer outro nome de papel, gere o hash dele com a{" "}
          <ToolLink id="keccak-hash" locale="pt-BR">
            ferramenta Keccak-256
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="O que os avisos significam">
        <List>
          <Item>
            <strong>Transferência de propriedade em etapa única</strong>: o contrato tem{" "}
            <C>transferOwnership</C>, mas não tem <C>acceptOwnership</C>. Um erro de digitação no
            endereço do novo owner entrega o contrato a um endereço que ninguém controla. O
            Ownable2Step da OpenZeppelin exige que o novo owner aceite primeiro.
          </Item>
          <Item>
            <strong>renounceOwnership() presente</strong>: o owner pode abrir mão da propriedade
            para sempre, o que também desativa todas as funções <C>onlyOwner</C>.
          </Item>
          <Item>
            <strong>Funções privilegiadas detectadas, mas nenhum controle de acesso encontrado</strong>
            : existe uma função com <C>mint</C>, <C>burn</C>, <C>pause</C>, <C>upgrade</C> ou{" "}
            <C>withdraw</C> no nome, mas nada a protege: nenhum <C>owner</C>, <C>hasRole</C>,{" "}
            <C>getRoleAdmin</C> ou <C>defaultAdmin</C>, nenhuma função que receba um argumento de
            papel, nenhum helper <C>onlyX</C> e nenhuma função de papel da OpenZeppelin 2.x, como{" "}
            <C>isMinter</C>. Os grupos de papéis convencionais (MINTER_ROLE para <C>mint</C> e
            assim por diante) são só agrupamentos por nome e não contam como controle de acesso,
            então uma ABI com um <C>mint</C> isolado recebe o aviso. O <C>burn(uint256)</C> e o{" "}
            <C>burnFrom(address,uint256)</C> padrão do ERC20Burnable não contam como
            privilegiados, já que só queimam tokens do próprio chamador ou aprovados para ele.
          </Item>
          <Item>
            <strong>Funções que alteram o estado</strong>: mais de cinco funções com{" "}
            <C>set</C>, <C>change</C> ou <C>update</C> no nome.
          </Item>
        </List>
        <P>
          Depois de descobrir o owner ou o admin, verifique o que ele é. Uma conta comum significa
          que uma única chave controla o contrato; um multisig ou um timelock acrescenta
          signatários ou um atraso. Para proxies, o{" "}
          <ToolLink id="proxy-implementation-checker" locale="pt-BR">
            verificador de implementação de proxy
          </ToolLink>{" "}
          mostra os slots de implementação e de admin, e o{" "}
          <ToolLink id="timelock-transaction-builder" locale="pt-BR">
            construtor de transações de timelock
          </ToolLink>{" "}
          ajuda a preparar chamadas de admin que passam por um timelock.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como descobrir quem é o dono de um smart contract?",
      answer:
        "Chame a função owner() dele ou use o modo Endereço do contrato desta ferramenta: ela detecta owner(), pendingOwner() e defaultAdmin() no bytecode, chama essas funções pela URL do RPC que você informar e mostra os endereços, seguindo antes um proxy até a sua implementação.",
    },
    {
      question: "O que é DEFAULT_ADMIN_ROLE?",
      answer:
        "No AccessControl da OpenZeppelin, é o papel com id 0x00. Ele é o admin padrão de todos os papéis, inclusive de si mesmo, então seus detentores podem conceder e revogar todos os papéis que não tenham outro admin definido.",
    },
    {
      question: "Preciso da ABI para analisar um contrato implantado?",
      answer:
        "Não. O modo por endereço procura no bytecode implantado os seletores de funções de controle de acesso conhecidas e lê o estado on-chain. Funções com outros nomes não são encontradas, então colar a ABI verificada no modo ABI direta gera uma lista mais completa.",
    },
    {
      question: "Por que a ferramenta mostra papéis que o contrato não tem?",
      answer:
        "No modo ABI, os papéis são inferidos a partir dos nomes das funções: uma função que contém mint é agrupada em MINTER_ROLE mesmo em um contrato Ownable que não tem papéis. Trate os nomes de papéis como grupos de funções privilegiadas e confirme as verificações reais no código-fonte.",
    },
    {
      question: "O visualizador envia meus dados para algum lugar?",
      answer:
        "O modo ABI direta roda só no seu navegador. O modo Endereço do contrato envia requisições JSON-RPC somente leitura do seu navegador para a URL do RPC do formulário, que por padrão é um endpoint público da Ethereum mainnet.",
    },
  ],
};
