import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every score and message below is asserted in
// src/tools/__tests__/bytecode-differ-guide.test.tsx.

const metadataExample =
  "a2646970667358221220<32-byte IPFS hash>64736f6c6343<3-byte solc version>0033";

export const guide: ToolGuide = {
  heading: "Diff de bytecode EVM: compare dois contratos",
  features: [
    "Compare dois bytecodes colados, byte a byte",
    "Busque o código implantado de dois endereços com eth_getCode em qualquer RPC EVM",
    "Pontuação de similaridade e um diff lado a lado dos trechos iguais e diferentes",
    "Mostra os metadados Solidity de cada bytecode separados do código",
  ],
  body: (
    <>
      <Section title="Compare dois bytecodes">
        <P>
          No modo <strong>Bytecode direto</strong>, cole um bytecode em{" "}
          <strong>Bytecode 1 (hex)</strong> e o outro em <strong>Bytecode 2 (hex)</strong> e
          clique em <strong>Comparar bytecode</strong>. No modo <strong>Buscar do RPC</strong>,
          informe uma <strong>URL do RPC</strong> e dois endereços de contrato; a ferramenta lê
          os dois com <C>eth_getCode</C> no bloco mais recente, preenche os dois campos de
          bytecode com o resultado e os compara.
        </P>
        <P>O resultado tem três partes:</P>
        <List>
          <Item>
            a <strong>Pontuação de similaridade</strong>, com{" "}
            <strong>Os bytecodes são idênticos</strong> em 100% ou, caso contrário, o número de
            trechos diferentes;
          </Item>
          <Item>
            o <strong>Hash de metadados</strong> de cada lado, quando a ferramenta encontra
            metadados Solidity no final;
          </Item>
          <Item>
            a <strong>Visualização de diferenças</strong>, que lista o código como trechos
            alternados de bytes iguais (verde) e bytes diferentes (vermelho), seguidos dos dois
            blocos de metadados (amarelo).
          </Item>
        </List>
        <P>
          O modo direto roda inteiramente no seu navegador e não envia nada. O modo de busca
          envia duas requisições <C>eth_getCode</C> do seu navegador para a URL do RPC que você
          informar, então esse provedor vê os dois endereços. O campo não tem valor padrão; cole
          a URL do RPC da rede em que os contratos estão.
        </P>
      </Section>

      <Section title="Como a pontuação é calculada">
        <P>
          As duas entradas são convertidas para minúsculas e perdem o <C>0x</C>. Se uma entrada
          termina com um trailer de metadados Solidity, a ferramenta o corta (mais sobre isso
          abaixo) e compara apenas o código antes dele. Em seguida, percorre os dois códigos um
          byte por vez, por posição: um byte só conta como igual quando o outro bytecode tem o
          mesmo byte no mesmo offset. A pontuação é o número de bytes iguais dividido pelo
          tamanho do código mais longo.
        </P>
        <Table
          caption="Pontuações para pequenos bytecodes de exemplo"
          head={["Mudança entre as duas entradas", "Resultado"]}
          rows={[
            ["Mesmo código, hash de metadados diferente", "100%, Os bytecodes são idênticos"],
            ["Um byte alterado em 21 bytes de código", "95.24%, 1 diferença detectada"],
            [
              "Um byte inserido perto do fim do mesmo código",
              "72.73%, 1 diferença detectada",
            ],
            [<><C>0x</C> nos dois lados (sem código)</>, "0%, 0 diferenças detectadas"],
          ]}
        />
        <P>
          A comparação é posicional, não um alinhamento. Um único byte inserido ou removido
          desloca tudo o que vem depois, e o resto do código aparece como diferente mesmo quando
          é igual. Uma pontuação baixa, portanto, significa &quot;não idêntico&quot;, e não
          &quot;quase todo reescrito&quot;. A contagem de diferenças é o número de trechos
          vermelhos, não o número de bytes.
        </P>
      </Section>

      <Section title="Metadados Solidity e por que o mesmo código-fonte pode gerar bytecodes diferentes">
        <P>
          O compilador Solidity anexa ao código de runtime um mapa codificado em CBOR, seguido do
          seu tamanho em dois bytes. Com as configurações padrão, ele contém um hash IPFS do
          arquivo de metadados do contrato e a versão do compilador, e o tamanho é{" "}
          <C>0x0033</C> (51 bytes). A{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/metadata.html">
            documentação de metadados do Solidity
          </Ext>{" "}
          descreve o layout, e a <Ext href="https://www.rfc-editor.org/rfc/rfc8949">RFC 8949</Ext>{" "}
          define o CBOR:
        </P>
        <Pre label="Trailer de metadados padrão do Solidity">{metadataExample}</Pre>
        <P>
          O arquivo de metadados inclui hashes do código-fonte e configurações, então um
          comentário, um caminho de arquivo ou uma configuração do compilador alterados mudam o
          hash enquanto o código executável continua o mesmo. É por isso que a ferramenta
          informa como idênticos dois builds que diferem só nesse ponto e mostra os dois hashes
          separadamente. O Sourcify chama isso de{" "}
          <Ext href="https://docs.sourcify.dev/docs/full-vs-partial-match/">partial match</Ext>.
        </P>
        <P>Outros motivos para duas implantações do mesmo código-fonte terem código diferente:</P>
        <List>
          <Item>
            <strong>Immutables.</strong> Os valores atribuídos a variáveis <C>immutable</C> no
            construtor são gravados no código de runtime, então duas implantações com argumentos
            de construtor diferentes divergem nesses offsets.
          </Item>
          <Item>
            <strong>Versão e configurações do compilador.</strong> Outra versão do solc, outra
            configuração do otimizador ou <C>viaIR</C> produzem código diferente.
          </Item>
          <Item>
            <strong>Bibliotecas linkadas.</strong> Os endereços das bibliotecas fazem parte do
            código.
          </Item>
        </List>
        <P>
          Os argumentos do construtor não fazem parte do código de runtime que o{" "}
          <C>eth_getCode</C> retorna. Eles são anexados ao código de criação na transação de
          implantação.
        </P>
      </Section>

      <Section title="Como os metadados são encontrados">
        <P>
          A ferramenta lê os dois últimos bytes de cada entrada como o tamanho do blob CBOR que
          vem antes deles e corta essa quantidade de bytes mais os dois bytes de tamanho. Ela só
          faz isso quando o blob cabe dentro da entrada e começa como os metadados do Solidity:
          um cabeçalho de mapa CBOR de <C>a1</C> a <C>a5</C> seguido de uma chave de texto como{" "}
          <C>ipfs</C>, <C>bzzr0</C> ou <C>solc</C>. Como a posição do corte vem do tamanho, um{" "}
          <C>a264</C> que por acaso apareça dentro do código continua sendo código, e uma mudança
          depois dele entra na pontuação: nesse caso, a ferramenta informa{" "}
          <strong>95.83%</strong> e <strong>1 diferença detectada</strong> para o código de
          exemplo de 24 bytes.
        </P>
        <List>
          <Item>
            Um trailer Solidity padrão aparece como 102 caracteres hex começando com{" "}
            <C>a2646970667358</C>.
          </Item>
          <Item>
            Com <C>bytecodeHash: &quot;none&quot;</C>, o trailer contém apenas a versão do
            compilador e termina em <C>000a</C>; ele também é reconhecido e aparece como{" "}
            <C>a164736f6c6343</C> mais a versão de 3 bytes.
          </Item>
          <Item>
            Quando os dois últimos bytes não apontam para um mapa desses, nada é cortado e a
            entrada inteira é comparada como código. Isso cobre Vyper, contratos compilados sem
            metadados e código de criação com argumentos de construtor anexados.
          </Item>
          <Item>
            A entrada não é validada como hex. Espaços ou quebras de linha dentro dela são
            comparados como se fossem bytes.
          </Item>
        </List>
        <P>
          Para uma resposta rigorosa, compare as strings hex completas ou seus hashes. Com o
          Foundry, <C>cast code $ADDRESS --rpc-url $RPC_URL</C> imprime o código implantado de um
          endereço, e a <ToolLink id="keccak-hash" locale="pt-BR">ferramenta Keccak-256</ToolLink>{" "}
          no modo hex transforma cada um em um hash de 32 bytes que você pode comparar a olho.
        </P>
      </Section>

      <Section title="Usos comuns">
        <List>
          <Item>
            Antes e depois de um upgrade de proxy, encontre as duas implementações com o{" "}
            <ToolLink id="proxy-implementation-checker" locale="pt-BR">
              verificador de implementação de proxy
            </ToolLink>
            , depois busque e compare as duas aqui.
          </Item>
          <Item>
            Confira se o mesmo contrato foi implantado em duas redes (busque cada endereço com o
            RPC da própria rede e cole os resultados no modo direto).
          </Item>
          <Item>
            Compare um build local com o código implantado, usando o <C>deployedBytecode</C> do
            artefato, e não o código de criação.
          </Item>
        </List>
        <P>
          Para ver o quanto um build está perto do limite de implantação de 24 KB, use a{" "}
          <ToolLink id="contract-size-calculator" locale="pt-BR">
            calculadora de tamanho de contrato
          </ToolLink>
          . Um valor de 4 bytes que difere dentro do dispatcher costuma ser um seletor de
          função; consulte-o com a{" "}
          <ToolLink id="function-selector" locale="pt-BR">
            ferramenta de seletor de função
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Por que o mesmo código-fonte Solidity gera bytecodes diferentes?",
      answer:
        "O compilador anexa um hash de metadados que muda com comentários, caminhos de arquivo e configurações. Valores immutable definidos no construtor, endereços de bibliotecas linkadas, a versão do compilador e as configurações do otimizador também mudam o código implantado.",
    },
    {
      question: "O comparador de bytecode ignora os metadados?",
      answer:
        "Sim, quando os encontra. A ferramenta lê o tamanho CBOR nos 2 últimos bytes, verifica se os bytes antes dele começam com um mapa de metadados Solidity e então mostra esse trailer como metadados e o deixa fora da pontuação de similaridade. Sem um trailer reconhecível, a entrada inteira é comparada como código.",
    },
    {
      question: "Por que a pontuação de similaridade é tão baixa para uma mudança pequena?",
      answer:
        "Os bytes são comparados por posição. Um único byte inserido ou removido desloca tudo o que vem depois, então o resto do código deixa de se alinhar mesmo que não tenha mudado.",
    },
    {
      question: "Esta ferramenta envia meu bytecode para algum lugar?",
      answer:
        "O modo Bytecode direto roda inteiramente no seu navegador. O modo Buscar do RPC envia requisições eth_getCode para os dois endereços do seu navegador para a URL do RPC que você informar.",
    },
  ],
};
