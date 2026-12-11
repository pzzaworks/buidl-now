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

// The JSON, calldata and messages below are asserted in
// src/tools/__tests__/safe-batch-builder-guide.test.tsx (clock fixed at
// 1767225600000 ms). The file format, checksum and import behaviour of Safe's
// Transaction Builder are taken from its source, safe-global/safe-react-apps
// (apps/tx-builder).

const exampleJson = `
{
  "version": "1.0",
  "chainId": "1",
  "createdAt": 1767225600000,
  "meta": {
    "name": "Custom Transaction Batch",
    "description": "Generated with BUIDL NOW Safe Batch Builder",
    "txBuilderVersion": "1.18.3",
    "createdFromSafeAddress": "",
    "createdFromOwnerAddress": "",
    "checksum": "0x009e1a59f36dd7f74512f4881e2511761fd94daed40b4312c6fde319c3f4369b"
  },
  "transactions": [
    {
      "to": "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
      "value": "10000000000000000",
      "data": "0x",
      "contractMethod": null,
      "contractInputsValues": null
    },
    {
      "to": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      "value": "0",
      "data": "0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
      "contractMethod": null,
      "contractInputsValues": null
    }
  ]
}
`;

export const guide: ToolGuide = {
  heading: "Construtor de transações em lote para Safe",
  features: [
    "Qualquer número de transações, cada uma com um endereço to, um valor em wei e calldata em hex",
    "Seletor de rede para o chainId, ou qualquer chain ID personalizado",
    "Arquivo de batch no formato do Safe Transaction Builder, com o mesmo meta.checksum que o app grava",
    "Baixe como arquivo .json para soltar no Transaction Builder, ou copie o JSON",
    "Verifica cada endereço, valor e calldata antes de gerar",
  ],
  body: (
    <>
      <Section title="Monte um batch de transações para Safe">
        <P>
          Escolha a <strong>Rede</strong> do seu Safe (ou{" "}
          <strong>Outra (informar chain ID)</strong> para digitar um{" "}
          <strong>Chain ID</strong>). Cada card é uma transação: preencha{" "}
          <strong>Endereço de destino (To)</strong>, <strong>Valor (em Wei)</strong> e{" "}
          <strong>Dados (hex)</strong>, e clique em <strong>+ Adicionar transação</strong> para a
          próxima (<strong>Remover</strong> apaga um card quando há mais de um). Clique em{" "}
          <strong>Gerar lote</strong> para obter a <strong>Saída JSON do lote</strong>.
        </P>
        <P>
          A saída é um arquivo de batch para o app{" "}
          <Ext href="https://github.com/safe-global/safe-react-apps/tree/main/apps/tx-builder">Transaction Builder</Ext>{" "}
          do Safe. O Transaction Builder importa arquivos, não texto colado: clique em{" "}
          <strong>Baixar arquivo JSON</strong> para salvá-lo como <C>safe-batch-1.json</C> (o
          número é o chain ID), abra o Transaction Builder no seu Safe e arraste e solte o arquivo
          nele, ou clique na área de upload para escolher o arquivo. O Safe então propõe todas as
          transações como uma única transação multisig que os owners assinam uma vez. Se qualquer
          chamada do batch reverter, o batch inteiro reverte.
        </P>
        <P>
          A ferramenta roda no seu navegador e não faz nenhuma requisição de rede. Ela não se
          conecta ao seu Safe nem a uma carteira, e não verifica se o calldata faz o que você
          pretende.
        </P>
      </Section>

      <Section title="Exemplo prático: envie ETH e USDC em um único batch">
        <P>
          Rede Ethereum (chain ID 1). A transação 1 envia 0,01 ETH (
          <C>10000000000000000</C> wei) com data vazio. A transação 2 chama o USDC da mainnet com
          valor <C>0</C> e o calldata de{" "}
          <C>transfer(0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC, 1000000)</C>, que é 1 USDC
          porque o USDC tem 6 casas decimais. Os dois destinatários são contas de teste públicas
          do Hardhat/Anvil.
        </P>
        <Pre label="Saída JSON do lote">{exampleJson}</Pre>
        <P>
          O calldata é o seletor <C>0xa9059cbb</C> seguido do destinatário e do valor, cada um
          preenchido até 32 bytes. <C>createdAt</C> é o momento em que você clicou em{" "}
          <strong>Gerar lote</strong>, em milissegundos, então o checksum muda a cada geração.
        </P>
      </Section>

      <Section title="O formato do arquivo de batch">
        <Table
          head={["Campo", "O que a ferramenta grava", "Observações"]}
          rows={[
            [<C key="f">version</C>, <C key="w">&quot;1.0&quot;</C>, "Versão do formato do arquivo de batch"],
            [<C key="f">chainId</C>, "A rede selecionada, como string", "Chain ID em decimal"],
            [<C key="f">createdAt</C>, "Hora atual em ms", "Informativo"],
            [<C key="f">meta.txBuilderVersion</C>, <C key="w">&quot;1.18.3&quot;</C>, "A versão do Transaction Builder cujo formato este segue"],
            [<C key="f">meta.createdFrom…Address</C>, <C key="w">&quot;&quot;</C>, "A ferramenta não conhece o seu Safe nem o owner"],
            [<C key="f">meta.checksum</C>, "keccak256 do batch", "Veja abaixo"],
            [<C key="f">transactions[].to</C>, "O seu endereço, como digitado", "Com checksum ou todo em minúsculas"],
            [<C key="f">transactions[].value</C>, "O seu valor, como string", "Wei, como número inteiro"],
            [<C key="f">transactions[].data</C>, "O seu calldata", <><C>0x</C> para uma transferência simples</>],
            [<C key="f">contractMethod</C>, <C key="w">null</C>, "A ferramenta não recebe uma ABI"],
          ]}
        />
        <P>
          Não há campo <C>operation</C>: o formato não tem esse campo, e o Transaction Builder
          propõe cada entrada como uma chamada normal.
        </P>
        <SubSection title="O checksum">
          <P>
            Na importação, o Transaction Builder recalcula o <C>meta.checksum</C> e, quando ele
            está ausente ou não bate, avisa que o batch contém propriedades alteradas. A
            ferramenta o calcula exatamente como o <C>checksum.ts</C> do app: o batch sem{" "}
            <C>meta.checksum</C> e com <C>meta.name</C> definido como <C>null</C> é serializado com
            as chaves ordenadas, e o checksum é o hash keccak256 dessa string. A suíte de testes
            confere a implementação com o fixture de checksum dos próprios testes do app. Como o{" "}
            <C>meta.name</C> fica de fora, você pode renomear o batch no arquivo sem gerar aviso;
            mudar qualquer outro valor dispara o aviso.
          </P>
        </SubSection>
        <SubSection title="Escolha a rede certa">
          <P>
            O Transaction Builder compara o <C>chainId</C> com a rede do Safe aberto e avisa que o
            batch é de outra rede quando eles diferem. A lista cobre redes como <C>10</C> (OP
            Mainnet), <C>137</C> (Polygon), <C>8453</C> (Base), <C>42161</C> (Arbitrum One) e{" "}
            <C>11155111</C> (Sepolia); qualquer outro chain ID pode ser digitado como um número
            inteiro positivo.
          </P>
        </SubSection>
      </Section>

      <Section title="Validação e erros comuns">
        <Table
          head={["Mensagem", "Causa"]}
          rows={[
            ["Todas as transações devem ter um endereço 'to'", "Um card está com o Endereço de destino (To) vazio."],
            [<C key="m">Endereço inválido: 0x1234</C>, "Não é 0x mais 40 caracteres hex, ou é um endereço com maiúsculas e minúsculas e checksum errado."],
            [<C key="m">Valor inválido: 0.5</C>, "O valor não é um número inteiro de wei (o mesmo vale para 1e18, -1 ou 1,000)."],
            [<C key="m">Os dados devem ser 0x seguido de um número par de dígitos hex: 0xzz</C>, "O calldata não é hex, não tem 0x ou tem comprimento ímpar."],
            [<C key="m">Chain ID inválido: 0. Informe um número inteiro positivo, por exemplo 11155111</C>, "O chain ID personalizado está vazio, é zero ou não é um número inteiro."],
          ]}
        />
        <List>
          <Item>
            <strong>Valor em ETH em vez de wei.</strong> O valor é em wei. O{" "}
            <ToolLink id="eth-unit-converter" locale="pt-BR">conversor de unidades ETH</ToolLink>{" "}
            transforma 0,01 ETH em <C>10000000000000000</C>.
          </Item>
          <Item>
            <strong>Quantidades de token sem as casas decimais.</strong> As quantidades de token
            vão dentro do calldata, na menor unidade do token: 1 USDC é <C>1000000</C>, 1 DAI é{" "}
            <C>1000000000000000000</C>. O{" "}
            <ToolLink id="token-decimals-converter" locale="pt-BR">
              conversor de decimais de token
            </ToolLink>{" "}
            faz a conversão.
          </Item>
          <Item>
            <strong>Calldata em hex válido, mas errado.</strong> A ferramenta verifica a forma,
            não o significado. Monte o calldata a partir do{" "}
            <ToolLink id="function-selector" locale="pt-BR">seletor de função</ToolLink> mais os
            argumentos{" "}
            <ToolLink id="abi-encoder" locale="pt-BR">codificados em ABI</ToolLink>, e confira-o
            com o{" "}
            <ToolLink id="method-id-finder" locale="pt-BR">localizador de Method ID</ToolLink>.
          </Item>
          <Item>
            <strong>Enviar ETH para um contrato de token.</strong> Uma transferência de token tem
            valor <C>0</C>; o valor em ETH vai apenas nas transações que devem receber ETH.
          </Item>
        </List>
      </Section>

      <Section title="Monte o mesmo batch em código">
        <P>O viem gera o calldata que a ferramenta espera no campo data:</P>
        <Pre label="TypeScript (viem)">{`
import { encodeFunctionData, erc20Abi, parseEther } from "viem";

const transactions = [
  { to: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", value: parseEther("0.01").toString(), data: "0x" },
  {
    to: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
    value: "0",
    data: encodeFunctionData({
      abi: erc20Abi,
      functionName: "transfer",
      args: ["0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", 1_000_000n],
    }),
  },
];
`}</Pre>
        <P>
          Dentro de um Safe App, o <C>sdk.txs.send({"{ txs }"})</C> do Safe Apps SDK propõe um
          array desses como um único batch; é isso que o Transaction Builder chama depois da
          importação. Para fluxos de governança com atraso, veja o{" "}
          <ToolLink id="timelock-transaction-builder" locale="pt-BR">
            construtor de transações timelock
          </ToolLink>
          . Mais ferramentas estão nas{" "}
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
      question: "Como importo um batch no Safe Transaction Builder?",
      answer:
        "Escolha a rede do seu Safe, gere o batch e clique em Baixar arquivo JSON. Abra o app Transaction Builder no seu Safe e arraste e solte o arquivo nele, ou clique na área de upload para escolher o arquivo. Revise as transações listadas, depois crie o batch e peça para os owners assinarem.",
    },
    {
      question: "Por que o Transaction Builder avisa sobre propriedades alteradas ou outra rede?",
      answer:
        "O aviso de propriedades alteradas significa que o meta.checksum não bate com o arquivo, o que acontece quando o arquivo foi editado depois de gerado (renomear o meta.name é a exceção). O aviso de rede aparece quando o chainId difere da rede do Safe; gere de novo com a rede certa.",
    },
    {
      question: "O valor é em ETH ou em wei?",
      answer:
        "Em wei, como número inteiro escrito como string decimal. 0,01 ETH é 10000000000000000. Quantidades de token não são definidas aqui: elas fazem parte do calldata, na menor unidade do token.",
    },
    {
      question: "Posso fazer um DelegateCall com o Transaction Builder?",
      answer:
        "Não. O formato de arquivo de batch dele não tem campo operation e cada entrada é proposta como uma chamada normal, então esta ferramenta não tem opção de DelegateCall. Delegatecalls executam código com o próprio storage do Safe e podem mudar os owners; use-os apenas com contratos auditados e um fluxo feito para isso.",
    },
    {
      question: "O que acontece se uma transação de um batch do Safe falhar?",
      answer:
        "O batch é executado pelo MultiSend do Safe, que reverte todas as transações se qualquer uma delas falhar. Nada do batch tem efeito, embora quem executa ainda pague o gas.",
    },
  ],
};
