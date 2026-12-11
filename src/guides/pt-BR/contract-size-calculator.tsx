import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Os tamanhos, porcentagens e mensagens deste guia são verificados (na versão em inglês) em
// src/tools/__tests__/contract-size-calculator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Calculadora de tamanho de smart contract (limite de 24 KB da EIP-170)",
  features: [
    "Tamanho em bytes de bytecode hex, com ou sem o prefixo 0x",
    "Porcentagem do limite de 24.576 bytes da EIP-170 e os bytes restantes",
    "Três níveis de status, com dicas de otimização perto do limite",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Meça o tamanho do bytecode de um contrato">
        <P>
          Cole o hex em <strong>Bytecode do contrato (Hex)</strong> e clique em{" "}
          <strong>Calcular tamanho</strong>. A ferramenta remove um <C>0x</C> inicial, confere se o
          resto é hexadecimal com um número par de dígitos e conta cada dois dígitos hex como um
          byte. Você recebe o tamanho em bytes e em KB, uma barra de progresso em relação ao limite
          de 24.576 bytes, o <strong>Tamanho atual</strong> e os bytes em{" "}
          <strong>Restante</strong>.
        </P>
        <P>
          Como exemplo pequeno e fácil de conferir, o código de runtime de um proxy mínimo ERC-1167
          tem 45 bytes:
        </P>
        <Pre label="Entrada e resultado">{`
0x363d3d373d3d3d363d73bebebebebebebebebebebebebebebebebebebebe5af43d82803e903d91602b57fd5bf3

O tamanho do contrato está dentro dos limites seguros
45 bytes (0.04 KB)   Progresso do limite de tamanho 0.2%   Restante 24531 bytes
`}</Pre>
        <P>
          Tudo é calculado no seu navegador. Seu bytecode não é enviado para lugar nenhum e nada
          fica armazenado. A ferramenta mede apenas bytecode compilado; ela não estima o tamanho a
          partir do código-fonte Solidity, porque o tamanho real depende da versão do compilador,
          do otimizador e de cada contrato e biblioteca herdados.
        </P>
      </Section>

      <Section title="O limite da EIP-170 e o que entra na conta">
        <P>
          A <Ext href="https://eips.ethereum.org/EIPS/eip-170">EIP-170</Ext>, ativa no Ethereum desde
          o fork Spurious Dragon, faz a criação de um contrato falhar quando o código que ela
          retorna tem mais de <C>0x6000</C> bytes, ou seja, 24.576. Esse código retornado é o
          código de runtime, os bytes que ficam no endereço do contrato. Um contrato com exatamente
          24.576 bytes ainda faz deploy; com um byte a mais, não.
        </P>
        <P>
          O código de criação (initcode) que executa o construtor tem um limite próprio e maior
          desde o Shanghai: a <Ext href="https://eips.ethereum.org/EIPS/eip-3860">EIP-3860</Ext> o
          limita ao dobro do limite de código, 49.152 bytes. Esta ferramenta compara apenas com
          24.576, então cole o código de runtime para ter uma resposta que faça sentido:
        </P>
        <Table
          caption="Onde encontrar o bytecode de runtime"
          head={["Origem", "Campo ou comando"]}
          rows={[
            ["Artefato do Hardhat", <C key="h">deployedBytecode</C>],
            ["Artefato do Foundry (out/<File>.sol/<Contract>.json)", <C key="f">deployedBytecode.object</C>],
            ["solc", <C key="s">solc --bin-runtime</C>],
            ["Um contrato já implantado", <><C>eth_getCode</C>, ou <C>cast code</C> com o Foundry</>],
          ]}
        />
        <P>
          O campo <C>bytecode</C> de um artefato é o código de criação. Ele é mais longo que o
          código de runtime, porque também contém o construtor e uma cópia do código de runtime;
          por isso, medi-lo superestima o tamanho que a EIP-170 verifica. Os metadados do Solidity
          anexados ao final do código de runtime, descritos na{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/metadata.html">documentação do Solidity</Ext>,
          fazem parte do código implantado e contam para o limite.
        </P>
      </Section>

      <Section title="Como os níveis de status são definidos">
        <Table
          caption="Limites de status usados pela calculadora"
          head={["Tamanho em bytes", "Status exibido"]}
          rows={[
            ["Abaixo de 20.480", "O tamanho do contrato está dentro dos limites seguros"],
            ["De 20.480 a 24.576", "O contrato está se aproximando do limite de tamanho - considere otimizar"],
            ["24.577 ou mais", "O contrato excede o limite de 24 KB e o deploy vai falhar!"],
          ]}
        />
        <P>
          O limite é inclusivo, então o status vermelho significa que o contrato não pode ser
          implantado: 24.576 bytes mostra o status amarelo com 100.0% e 0 bytes restantes, e 24.577
          bytes é o primeiro tamanho exibido em vermelho. Fora da faixa segura, a ferramenta também
          lista dicas de otimização e pequenos exemplos de código, incluindo um trecho para Hardhat
          que lê <C>deployedBytecode</C> do artefato e remove o <C>0x</C> antes de dividir o
          comprimento por dois.
        </P>
      </Section>

      <Section title="Erros comuns">
        <List>
          <Item>
            <strong>Espaços ou quebras de linha dentro do hex.</strong> Só os espaços no início e
            no fim são removidos; qualquer outro caso retorna{" "}
            <C>O bytecode deve ser hexadecimal válido</C>.
          </Item>
          <Item>
            <strong>Bibliotecas não vinculadas.</strong> Bytecode que ainda tem um placeholder de
            link <C>__$...$__</C> não é hex e recebe o mesmo erro. Vincule a biblioteca ou substitua
            antes o placeholder por um endereço de 20 bytes de mesmo comprimento.
          </Item>
          <Item>
            <strong>Cópias truncadas.</strong> Um número ímpar de dígitos hex, como <C>0x123</C>, é
            rejeitado com{" "}
            <C>O bytecode tem um número ímpar de dígitos hexadecimais</C>, porque provavelmente
            falta uma parte do bytecode.
          </Item>
          <Item>
            <strong>Confiar em um teste local.</strong> Redes de desenvolvimento podem desativar o
            limite, por exemplo a opção <C>allowUnlimitedContractSize</C> do Hardhat ou a{" "}
            <C>--disable-code-size-limit</C> do Anvil. Um contrato que faz deploy ali ainda pode
            falhar em uma rede pública.
          </Item>
        </List>
      </Section>

      <Section title="Como ficar abaixo do limite">
        <P>
          Ativar o otimizador com um valor baixo de <C>runs</C> favorece código menor em vez de
          chamadas mais baratas. Erros personalizados no lugar de strings em <C>require</C> tiram
          essas strings do bytecode. Mover código para funções de bibliotecas externas ou para
          contratos separados (por exemplo atrás de um proxy ou como facets) divide o tamanho entre
          vários deploys. Meça de novo após cada mudança; com o Foundry, <C>forge build --sizes</C>{" "}
          mostra o tamanho do runtime e do initcode de cada contrato de um projeto.
        </P>
        <Pre label="Solidity">{`
// The revert string is stored in the bytecode
require(msg.sender == owner, "Only owner can call this function");

// A custom error only stores its 4-byte selector
error NotOwner();
if (msg.sender != owner) revert NotOwner();
`}</Pre>
        <P>
          Para ver quais bytes mudaram entre dois builds, você pode{" "}
          <ToolLink id="bytecode-differ" locale="pt-BR">comparar os dois bytecodes</ToolLink>. Se
          você dividir um contrato atrás de um proxy,{" "}
          <ToolLink id="delegatecall-analyzer" locale="pt-BR">verifique o layout de
          armazenamento</ToolLink> do proxy e da implementação, e{" "}
          <ToolLink id="proxy-implementation-checker" locale="pt-BR">encontre a implementação de
          um proxy implantado</ToolLink> para medir o código que realmente roda.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Qual é o tamanho máximo de um smart contract no Ethereum?",
      answer:
        "24.576 bytes (0x6000) de código de runtime, definido pela EIP-170. Um contrato com exatamente 24.576 bytes faz deploy; qualquer coisa maior faz a criação falhar. Desde o Shanghai, a EIP-3860 também limita o código de criação (initcode) a 49.152 bytes.",
    },
    {
      question: "Devo colar bytecode ou deployedBytecode?",
      answer:
        "Cole o código de runtime: deployedBytecode nos artefatos do Hardhat, deployedBytecode.object nos artefatos do Foundry, ou o resultado de eth_getCode para um contrato já implantado. O campo bytecode é o código de criação, que também contém o construtor, então ele superestima o tamanho que a EIP-170 verifica.",
    },
    {
      question: "Como a calculadora conta os bytes?",
      answer:
        "Ela remove um 0x inicial, confere se o resto é hexadecimal com um número par de dígitos e divide a quantidade de dígitos hex por dois. O resultado é comparado com 24.576 bytes para obter a porcentagem e os bytes restantes.",
    },
    {
      question: "Ela consegue estimar o tamanho a partir do código-fonte Solidity?",
      answer:
        "Não. O tamanho do código compilado depende da versão do compilador, das configurações do otimizador, dos imports e da herança, então qualquer estimativa a partir de linhas de código-fonte seria enganosa. Compile o contrato e cole o bytecode de runtime dele, ou rode forge build --sizes com o Foundry.",
    },
    {
      question: "Como reduzo o tamanho do meu contrato?",
      answer:
        "Ative o otimizador com um valor baixo de runs, troque as strings de revert por erros personalizados, remova código não utilizado e mova lógica para bibliotecas externas ou para contratos separados atrás de um proxy. Meça de novo após cada mudança.",
    },
  ],
};
