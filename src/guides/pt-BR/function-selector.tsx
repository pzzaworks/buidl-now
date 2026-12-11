import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Os seletores e valores de calldata abaixo seguem
// src/tools/__tests__/function-selector-guide.test.tsx; as mensagens de erro são as
// que a ferramenta mostra em pt-BR.

export const guide: ToolGuide = {
  heading: "Calculadora de seletor de função Solidity",
  features: [
    "Seletor de função de 4 bytes a partir de uma assinatura ou de uma declaração Solidity completa",
    "Mostra a assinatura canônica que foi usada no hash",
    "Atualiza enquanto você digita, com um botão Converter para recalcular",
    "Erros claros para entradas que não podem ser interpretadas e para nomes de struct",
    "Funciona com assinaturas de erros personalizados, que usam a mesma fórmula",
    "Tipos de parâmetro tupla (struct) e array",
    "Copie o seletor com um clique",
  ],
  body: (
    <>
      <Section title="Calcule um seletor de função">
        <P>
          Digite uma assinatura de função como <C>transfer(address,uint256)</C>, ou cole uma
          declaração completa como{" "}
          <C>function transfer(address to, uint256 amount) external returns (bool)</C>, no campo{" "}
          <strong>Função</strong>. Enquanto você digita, o campo{" "}
          <strong>Assinatura canônica</strong> mostra a string exata que entra no hash, aqui{" "}
          <C>transfer(address,uint256)</C>, e o campo{" "}
          <strong>Seletor de função (codificação de 4 bytes)</strong> mostra o seletor,{" "}
          <C>0xa9059cbb</C>. Os dois têm um botão de copiar. <strong>Converter</strong> recalcula
          a entrada atual e <strong>Redefinir</strong> limpa tudo.
        </P>
        <P>
          Uma entrada que não pode ser interpretada mostra um erro em vez de um seletor. Um nome
          sozinho como <C>transfer</C> resulta em{" "}
          <em>
            Assinatura de função inválida. Use uma forma como transfer(address,uint256) ou
            function transfer(address to, uint256 amount).
          </em>{" "}
          A assinatura é interpretada com o{" "}
          <Ext href="https://viem.sh/docs/abi/parseAbiItem">parseAbiItem do viem</Ext> e o hash é
          calculado com <Ext href="https://viem.sh/docs/utilities/keccak256">keccak256</Ext> no
          seu navegador; nada é enviado pela rede.
        </P>
      </Section>

      <Section title="Como um seletor é calculado">
        <P>
          A{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#function-selector">
            especificação da ABI do Solidity
          </Ext>{" "}
          define o seletor como os primeiros 4 bytes do hash Keccak-256 da assinatura canônica da
          função: o nome dela e a lista de tipos de parâmetros entre parênteses, separados por
          vírgulas, sem espaços. O tipo de retorno não faz parte dela.
        </P>
        <Pre label="Seletor">{`
selector = bytes4(keccak256("transfer(address,uint256)"))
         = 0xa9059cbb
`}</Pre>
        <P>Seletores de funções comuns de ERC-20 e ERC-721, como a ferramenta os calcula:</P>
        <Table
          caption="Seletores de função comuns"
          head={["Assinatura", "Seletor"]}
          rows={[
            [<C key="s">transfer(address,uint256)</C>, <C key="v">0xa9059cbb</C>],
            [<C key="s">approve(address,uint256)</C>, <C key="v">0x095ea7b3</C>],
            [<C key="s">transferFrom(address,address,uint256)</C>, <C key="v">0x23b872dd</C>],
            [<C key="s">balanceOf(address)</C>, <C key="v">0x70a08231</C>],
            [<C key="s">totalSupply()</C>, <C key="v">0x18160ddd</C>],
            [<C key="s">ownerOf(uint256)</C>, <C key="v">0x6352211e</C>],
          ]}
        />
        <P>
          A mesma fórmula dá os seletores de erros personalizados:{" "}
          <C>InsufficientBalance(uint256,uint256)</C> é <C>0xcf479181</C>, e o{" "}
          <C>Error(string)</C> nativo, usado por <C>require(cond, &quot;message&quot;)</C>, é{" "}
          <C>0x08c379a0</C>. Eventos são diferentes: o tópico deles é o hash completo de 32 bytes,
          que a{" "}
          <ToolLink id="event-topic" locale="pt-BR">
            calculadora de tópico de evento
          </ToolLink>{" "}
          fornece.
        </P>
      </Section>

      <Section title="Declarações viram a assinatura canônica">
        <P>
          Calcular o hash de uma declaração como texto bruto dá um seletor com cara de válido, mas
          errado: o texto <C>function ownerOf(uint256 tokenId)</C>, o próprio placeholder do
          campo, gera o hash <C>0xa761a7bb</C>, e não o <C>0x6352211e</C> do ERC-721. Por isso a
          ferramenta interpreta o que você digita e reconstrói a assinatura canônica antes de
          calcular o hash. Todas as entradas abaixo dão o seletor correto:
        </P>
        <Table
          caption="Entradas, a assinatura canônica e o seletor que a ferramenta retorna"
          head={["Entrada", "Assinatura canônica", "Seletor"]}
          rows={[
            [<C key="i">function ownerOf(uint256 tokenId)</C>, <C key="c">ownerOf(uint256)</C>, <C key="o">0x6352211e</C>],
            [<C key="i">ownerOf(uint256 tokenId)</C>, <C key="c">ownerOf(uint256)</C>, <C key="o">0x6352211e</C>],
            [<C key="i">transfer(address, uint256)</C>, <C key="c">transfer(address,uint256)</C>, <C key="o">0xa9059cbb</C>],
            [<C key="i">transfer(address,uint)</C>, <C key="c">transfer(address,uint256)</C>, <C key="o">0xa9059cbb</C>],
            [<C key="i">function balanceOf(address owner) external view returns (uint256)</C>, <C key="c">balanceOf(address)</C>, <C key="o">0x70a08231</C>],
            [<C key="i">error InsufficientBalance(uint256 available, uint256 required);</C>, <C key="c">InsufficientBalance(uint256,uint256)</C>, <C key="o">0xcf479181</C>],
          ]}
        />
        <SubSection title="O que o parser faz e o que não faz">
          <List>
            <Item>
              Ele remove a palavra-chave <C>function</C> ou <C>error</C>, os nomes dos parâmetros,{" "}
              <C>memory</C>/<C>calldata</C>, <C>payable</C>, a visibilidade, a mutabilidade,{" "}
              <C>returns (...)</C>, os espaços e um ponto e vírgula no final. Sem palavra-chave, a
              entrada é lida como uma função.
            </Item>
            <Item>
              Ele expande <C>uint</C> para <C>uint256</C> e <C>int</C> para <C>int256</C>.
            </Item>
            <Item>
              Tuplas inline funcionam: <C>
                function batch((address target, address token, uint256 amount, bytes data)[] calldata calls)
              </C>{" "}
              vira <C>batch((address,address,uint256,bytes)[])</C>, seletor <C>0xc16ae7a4</C>.
            </Item>
            <Item>
              Ele não enxerga as suas definições de tipo. Uma struct escrita pelo nome, como em{" "}
              <C>function deposit(Order order)</C>, resulta em{" "}
              <em>
                Tipo desconhecido &quot;Order&quot;. Escreva uma struct como uma tupla com os tipos
                dos membros, como (address,uint256), e um enum como uint8.
              </em>{" "}
              Da mesma forma, escreva tipos de contrato e de interface como <C>address</C> e tipos
              de valor definidos pelo usuário como o tipo subjacente.
            </Item>
            <Item>
              Eventos são recusados, porque o tópico deles é o hash completo de 32 bytes;
              construtores, <C>fallback</C> e <C>receive</C> são recusados, porque não têm seletor.
            </Item>
            <Item>
              O nome continua diferenciando maiúsculas de minúsculas:{" "}
              <C>Transfer(address,uint256)</C> é <C>0x69ca02dd</C>, e não <C>0xa9059cbb</C>.
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Seletores no calldata">
        <P>
          O calldata de uma chamada a um contrato é o seletor seguido dos argumentos codificados
          em ABI. Para{" "}
          <C>transfer(0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045, 1000000000000000000)</C>, os
          argumentos codificados com o{" "}
          <ToolLink id="abi-encoder" locale="pt-BR">
            codificador ABI
          </ToolLink>{" "}
          (tipos <C>address,uint256</C>) são anexados a <C>0xa9059cbb</C>:
        </P>
        <Pre label="calldata do transfer">{`
0xa9059cbb                                                         selector
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   to
0000000000000000000000000000000000000000000000000de0b6b3a7640000   amount = 10^18
`}</Pre>
        <P>
          O caminho inverso, dos primeiros 4 bytes de um calldata desconhecido até uma assinatura,
          exige um banco de dados de assinaturas conhecidas, porque um hash não pode ser
          revertido. O{" "}
          <ToolLink id="method-id-finder" locale="pt-BR">
            localizador de Method ID
          </ToolLink>{" "}
          abre essa busca no 4byte.directory.
        </P>
        <SubSection title="Colisões">
          <P>
            Quatro bytes deixam cerca de 4,3 bilhões de valores possíveis, então assinaturas
            diferentes podem ter o mesmo seletor. <C>burn(uint256)</C> e{" "}
            <C>collate_propagate_storage(bytes16)</C> dão ambos <C>0x42966c68</C>. O compilador
            recusa duas funções com o mesmo seletor em um contrato, mas um proxy e a sua
            implementação são compilados separadamente: se uma função do proxy tiver o mesmo
            seletor que uma função da implementação, as chamadas destinadas à implementação caem
            no proxy. Compare os seletores dos dois lados quando escrever ou auditar um proxy.
          </P>
        </SubSection>
      </Section>

      <Section title="Calcule um seletor no código">
        <P>
          O <C>toFunctionSelector</C> do viem também interpreta a entrada primeiro, então, assim
          como esta ferramenta, aceita uma declaração de função completa e a normaliza:
        </P>
        <Pre label="TypeScript (viem)">{`
import { toFunctionSelector } from "viem";

toFunctionSelector("transfer(address,uint256)");          // 0xa9059cbb
toFunctionSelector("function ownerOf(uint256 tokenId)");  // 0x6352211e
`}</Pre>
        <P>
          No ethers v6, <C>id(signature).slice(0, 10)</C> calcula o hash do texto como ele está,
          então precisa da forma canônica; copie-a do campo <strong>Assinatura canônica</strong>.
          Em Solidity, use o membro <C>.selector</C> de uma função, ou calcule o hash da string da
          assinatura:
        </P>
        <Pre label="Solidity">{`
bytes4 a = IERC20.transfer.selector;                   // 0xa9059cbb
bytes4 b = bytes4(keccak256("transfer(address,uint256)"));
bytes memory data = abi.encodeWithSelector(a, to, amount);
`}</Pre>
        <P>
          Para calcular o hash de outras strings ou bytes brutos, use a ferramenta{" "}
          <ToolLink id="keccak-hash" locale="pt-BR">
            Hash Keccak-256
          </ToolLink>
          . Para identificar o seletor no início de um revert, use o{" "}
          <ToolLink id="revert-reason-decoder" locale="pt-BR">
            decodificador de motivo de revert
          </ToolLink>
          . Mais ferramentas de contrato estão nas{" "}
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
      question: "Como é calculado um seletor de função Solidity?",
      answer:
        "Pegue a assinatura canônica, o nome da função e os tipos dos parâmetros sem espaços nem nomes, por exemplo transfer(address,uint256). Calcule o hash Keccak-256 dela e fique com os primeiros 4 bytes. Para transfer(address,uint256), isso dá 0xa9059cbb.",
    },
    {
      question: "Por que meu seletor não bate com o da transação?",
      answer:
        "A assinatura usada no hash quase sempre não está na forma canônica. Nomes de parâmetros, a palavra-chave function, espaços ou uint em vez de uint256 mudam o hash quando o texto é usado como está. Esta ferramenta interpreta a declaração e mostra a assinatura canônica usada no hash, então compare-a com o que o seu código usa. Uma struct precisa ser escrita como uma tupla com os tipos dos membros, porque a ferramenta não enxerga a definição dela.",
    },
    {
      question: "O tipo de retorno faz parte do seletor de função?",
      answer:
        "Não. O seletor cobre só o nome da função e os tipos dos parâmetros. Visibilidade, mutabilidade de estado e a cláusula returns não entram, então mudar o que uma função retorna não muda o seletor dela.",
    },
    {
      question: "Duas funções podem ter o mesmo seletor?",
      answer:
        "Sim, 4 bytes podem colidir: burn(uint256) e collate_propagate_storage(bytes16) têm ambos o seletor 0x42966c68. O Solidity rejeita um conflito dentro de um mesmo contrato, mas um proxy e a sua implementação podem conflitar, e é por isso que os padrões de proxy verificam isso.",
    },
    {
      question: "Os erros personalizados usam a mesma fórmula de seletor?",
      answer:
        "Sim. O seletor de um erro personalizado são os primeiros 4 bytes do keccak256 da sua assinatura canônica, então InsufficientBalance(uint256,uint256) é 0xcf479181. Os dados do revert começam com esse seletor, assim como o calldata começa com o seletor da função.",
    },
  ],
};
