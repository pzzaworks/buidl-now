import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// The accepted inputs, error messages, search URL, selectors and decoded values
// below are asserted in src/tools/__tests__/method-id-finder-guide.test.tsx against
// the real MethodIdFinderTool, FunctionSelectorTool and AbiEncoderTool components.

export const guide: ToolGuide = {
  heading: "Consulta de method ID: de seletor de 4 bytes para assinatura de função",
  features: [
    "Consulta um method ID de 4 bytes no 4byte.directory em uma nova aba",
    "Aceita o ID com ou sem prefixo 0x ou 0X, em maiúsculas ou minúsculas",
    "Verifica se o ID tem exatamente 8 caracteres hex antes de pesquisar",
    "Pesquisas de exemplo com um clique para transfer, approve e transferFrom do ERC-20",
  ],
  body: (
    <>
      <Section title="Consulte um method ID de 4 bytes">
        <P>
          Cole o method ID no campo <strong>Method ID (4 bytes)</strong> e clique em{" "}
          <strong>Pesquisar no 4byte.directory</strong>. Uma nova aba do navegador abre a
          pesquisa do <Ext href="https://www.4byte.directory/">4byte.directory</Ext> para esse ID,
          que lista as assinaturas de função que as pessoas registraram para ele. A ferramenta não
          busca nem exibe os resultados por conta própria; eles ficam na página que se abre.
        </P>
        <P>
          O ID pode ser escrito com ou sem prefixo <C>0x</C> ou <C>0X</C>, em maiúsculas ou
          minúsculas, e os espaços ao redor são removidos. A ferramenta sempre pesquisa a forma em
          minúsculas, então <C>0xa9059cbb</C>, <C>a9059cbb</C> e <C>0XA9059CBB</C> abrem todos{" "}
          <C>https://www.4byte.directory/signatures/?bytes4_signature=0xa9059cbb</C>. Os botões em{" "}
          <strong>Exemplos comuns</strong> preenchem o campo com o ID de <C>transfer</C>,{" "}
          <C>approve</C> ou <C>transferFrom</C> do ERC-20 e fazem a mesma pesquisa na hora.{" "}
          <strong>Redefinir</strong> limpa o campo e qualquer erro.
        </P>
        <SubSection title="Erros de entrada">
          <Table
            caption="Entradas que a ferramenta rejeita"
            head={["Entrada", "Mensagem"]}
            rows={[
              ["Campo vazio", "Digite um method ID"],
              [<C key="i">0xa9059cb</C>, "Formato de method ID inválido. Deve ter 4 bytes (8 caracteres hex)"],
              ["Calldata completo (mais de 8 caracteres hex)", "Formato de method ID inválido. Deve ter 4 bytes (8 caracteres hex)"],
              [<C key="i">0x0xa9059cbb</C>, "Mesma mensagem: só um prefixo é removido"],
              [<C key="i">transfer(address,uint256)</C>, "Mesma mensagem: use a ferramenta de seletor de função para essa direção"],
            ]}
          />
          <P>
            Se você copiou todo o input data de uma transação, mantenha apenas os 10 primeiros
            caracteres (<C>0x</C> mais 8 dígitos hex).
          </P>
        </SubSection>
      </Section>

      <Section title="O que é enviado, e para quem">
        <P>
          Nada sai da página enquanto você digita. Quando você clica em Pesquisar ou em um
          exemplo, seu navegador abre o 4byte.directory com o method ID no endereço, então esse
          site recebe o ID e vê sua visita como qualquer outro carregamento de página. Nada mais
          da página é incluído.
        </P>
      </Section>

      <Section title="De onde vem um method ID">
        <P>
          O method ID, ou seletor de função, são os 4 primeiros bytes do calldata de uma chamada
          de contrato. Ele é o início do hash Keccak-256 da assinatura canônica da função,
          conforme definido na{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#function-selector">
            especificação da ABI do Solidity
          </Ext>
          . Um hash não pode ser revertido, então encontrar a assinatura de um ID significa
          procurá-lo em uma coleção de assinaturas que alguém já calculou. Estes são os IDs que
          você mais vai ver:
        </P>
        <Table
          caption="Method IDs comuns do ERC-20"
          head={["Method ID", "Assinatura"]}
          rows={[
            [<C key="i">0xa9059cbb</C>, <C key="s">transfer(address,uint256)</C>],
            [<C key="i">0x095ea7b3</C>, <C key="s">approve(address,uint256)</C>],
            [<C key="i">0x23b872dd</C>, <C key="s">transferFrom(address,address,uint256)</C>],
            [<C key="i">0x70a08231</C>, <C key="s">balanceOf(address)</C>],
          ]}
        />
        <P>
          Os block explorers mostram o input data de uma transação; se em vez disso você tiver a
          transação assinada bruta, o{" "}
          <ToolLink id="transaction-decoder" locale="pt-BR">decodificador de transações</ToolLink>{" "}
          extrai o campo de dados dela.
        </P>
      </Section>

      <Section title="Como ler os resultados: colisões e entradas falsas">
        <P>
          O 4byte.directory é um banco de dados público, alimentado pelos usuários, e 4 bytes
          permitem apenas cerca de 4,3 bilhões de valores. Um ID pode, portanto, ter várias
          assinaturas: <C>burn(uint256)</C> e <C>collate_propagate_storage(bytes16)</C> geram o
          mesmo hash <C>0x42966c68</C>. Assinaturas também podem ser criadas de propósito para
          bater com um ID conhecido e fazer uma chamada parecer inofensiva. Trate um resultado
          como candidato e depois confira:
        </P>
        <List ordered>
          <Item>
            Recalcule o ID a partir do candidato com a{" "}
            <ToolLink id="function-selector" locale="pt-BR">calculadora de seletor de função</ToolLink>.
          </Item>
          <Item>
            Decodifique os argumentos com os tipos de parâmetro do candidato (próxima seção). Um
            candidato errado geralmente falha na decodificação ou gera valores sem sentido, como
            um endereço com bytes zero à esquerda.
          </Item>
          <Item>
            Quando o contrato é verificado em um block explorer, o código-fonte ou a ABI dele é a
            referência, não o banco de dados.
          </Item>
        </List>
        <P>
          Nenhum resultado não significa que a chamada é inválida, só que ninguém enviou essa
          assinatura. Verifique também que tipo de hash você tem: dados de revert começam com um
          seletor de erro de 4 bytes (experimente o{" "}
          <ToolLink id="revert-reason-decoder" locale="pt-BR">decodificador de motivo de revert</ToolLink>),
          e um topic de log de 32 bytes é um hash de evento (veja a{" "}
          <ToolLink id="event-topic" locale="pt-BR">calculadora de topic de evento</ToolLink>).
        </P>
      </Section>

      <Section title="Decodifique os argumentos quando souber a assinatura">
        <P>
          O calldata é o method ID seguido dos argumentos codificados em ABI. Veja esta chamada
          de <C>transfer</C>:
        </P>
        <Pre label="Calldata">{`
0xa9059cbb
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045
0000000000000000000000000000000000000000000000000de0b6b3a7640000
`}</Pre>
        <P>
          Remova os 4 primeiros bytes, coloque <C>0x</C> na frente do resto e decodifique no{" "}
          <ToolLink id="abi-encoder" locale="pt-BR">decodificador ABI</ToolLink> com os tipos{" "}
          <C>address,uint256</C>:
        </P>
        <Pre label="Valores decodificados">{`
[
  "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
  "1000000000000000000"
]
`}</Pre>
        <P>
          Se você deixar o method ID, o decodificador lê cada palavra deslocada em 4 bytes e
          retorna lixo sem nenhum erro, aqui o endereço{" "}
          <C>0x00000000d8DA6bF26964af9D7eED9e03e53415d3</C> e um número de 77 dígitos.
        </P>
        <P>
          No código, o <C>decodeFunctionData</C> do viem identifica o ID e decodifica os
          argumentos em um só passo quando você tem a ABI:
        </P>
        <Pre label="TypeScript (viem)">{`
import { decodeFunctionData, parseAbi } from "viem";

const { functionName, args } = decodeFunctionData({
  abi: parseAbi(["function transfer(address to, uint256 amount)"]),
  data: calldata,
});
// "transfer", ["0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", 1000000000000000000n]
`}</Pre>
        <P>
          Há mais ferramentas para ler transações em{" "}
          <PageLink href="/?category=web3" locale="pt-BR">ferramentas para desenvolvedores Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como encontro a função por trás de um method ID de 4 bytes?",
      answer:
        "Cole o ID, por exemplo 0xa9059cbb, na ferramenta e clique em Pesquisar no 4byte.directory. Uma nova aba abre as correspondências do banco de dados para esse ID, aqui transfer(address,uint256). Confirme a correspondência com o código-fonte verificado do contrato quando ele existir.",
    },
    {
      question: "Por que um method ID tem várias assinaturas?",
      answer:
        "Um method ID são apenas 4 bytes de um hash Keccak-256, então assinaturas diferentes podem colidir, e o banco de dados aceita qualquer assinatura cujo hash dê esse ID, incluindo assinaturas criadas para imitar funções conhecidas. burn(uint256) e collate_propagate_storage(bytes16) resultam ambas em 0x42966c68.",
    },
    {
      question: "Esta ferramenta envia meus dados para algum lugar?",
      answer:
        "Só quando você clica em Pesquisar ou em um exemplo: o navegador abre o 4byte.directory com o method ID na URL, então esse site recebe o ID. A validação acontece na página e nada é enviado enquanto você digita.",
    },
    {
      question: "E se o 4byte.directory não tiver nenhuma correspondência?",
      answer:
        "A assinatura simplesmente não foi enviada. Procure o código-fonte verificado ou a ABI do contrato em um block explorer, verifique se os 4 bytes são um seletor de erro vindo de dados de revert em vez de uma função, ou chute uma assinatura e compare o seletor dela com a calculadora de seletor de função.",
    },
  ],
};
