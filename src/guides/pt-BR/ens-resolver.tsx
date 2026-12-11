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

// The input handling and messages below are asserted in
// src/tools/__tests__/ens-resolver-guide.test.tsx. The vitalik.eth address is the
// name's live ENS record, read through the tool's /api/ens route.

export const guide: ToolGuide = {
  heading: "Resolvedor de nomes ENS",
  features: [
    "Resolve um nome ou subnome .eth para o endereço Ethereum dele na mainnet",
    "Normalização de nomes ENSIP-15 antes da verificação de .eth e da consulta",
    "Erro claro, com o motivo, para nomes que falham na normalização",
    "Consulta pelo Universal Resolver, que também lida com subnomes wildcard",
    "Fallback entre três endpoints RPC públicos do Ethereum",
    "URL de RPC personalizada opcional, consultada direto do navegador com CCIP-Read ativado",
    "Resultado com checksum EIP-55 e botão de copiar",
  ],
  body: (
    <>
      <Section title="Resolva um nome ENS para um endereço">
        <P>
          Digite um nome como <C>vitalik.eth</C> em <strong>Nome ENS</strong> e clique em{" "}
          <strong>Resolver endereço</strong>. A ferramenta lê o registro de endereço Ethereum do
          nome na mainnet e o mostra em <strong>Endereço Ethereum resolvido</strong>, no formato
          com checksum EIP-55, pronto para copiar. Para <C>vitalik.eth</C>, o resultado é{" "}
          <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>.
        </P>
        <P>
          A resposta é um dado ao vivo: é o endereço que o dono do nome configurou no resolver
          neste momento, e o dono pode alterá-lo a qualquer hora. Resolva o nome de novo logo
          antes de enviar fundos e compare o endereço completo, não só os primeiros e os últimos
          caracteres.
        </P>
        <P>
          A ferramenta faz apenas a resolução direta: de nome para endereço Ethereum. Ela não
          busca o nome principal de um endereço (resolução reversa), avatares, registros de texto
          nem endereços de outras redes.
        </P>
      </Section>

      <Section title="Como funciona a resolução ENS">
        <P>
          O <Ext href="https://docs.ens.domains/">Ethereum Name Service</Ext> armazena nomes em
          um contrato de registro na mainnet do Ethereum. Cada nome aponta para um contrato
          resolver, e o resolver guarda os registros: o endereço Ethereum, endereços em outras
          redes, registros de texto e assim por diante. Um nome é identificado on-chain pelo seu
          namehash, um keccak256 recursivo dos seus rótulos, então a grafia exata de cada rótulo
          importa.
        </P>
        <P>
          A ferramenta usa o <C>getEnsAddress</C> do viem, que envia uma única chamada ao{" "}
          <Ext href="https://docs.ens.domains/resolvers/universal">ENS Universal Resolver</Ext>.
          Esse contrato encontra o resolver certo para o nome, inclusive o resolver wildcard do
          nome pai (<Ext href="https://docs.ens.domains/ensip/10">ENSIP-10</Ext>) para subnomes
          que não têm uma entrada própria, e retorna o registro de endereço.
        </P>
        <SubSection title="Normalização de nomes (ENSIP-15)">
          <P>
            Antes da consulta, o nome é normalizado segundo o{" "}
            <Ext href="https://docs.ens.domains/ensip/15">ENSIP-15</Ext>, as mesmas regras que o
            app do ENS e as carteiras aplicam. A normalização converte as letras para minúsculas
            e mapeia caracteres equivalentes para uma única forma, então <C>Vitalik.eth</C> e{" "}
            <C> vitalik.eth </C> são resolvidos como <C>vitalik.eth</C>, e <C>nick.ETH</C> como{" "}
            <C>nick.eth</C>: o sufixo <C>.eth</C> é verificado depois da normalização. Nomes que
            não podem ser normalizados nunca podem ser registrados, então a ferramenta os rejeita
            sem fazer nenhuma requisição de rede e mostra o motivo, por exemplo{" "}
            <C>Nome ENS inválido, a normalização ENSIP-15 falhou: Invalid label &quot;a_b&quot;: underscore allowed only at start</C>
            :
          </P>
          <Table
            head={["Entrada", "Normalizado", "Por quê"]}
            rows={[
              [<C key="i">Vitalik.eth</C>, <C key="n">vitalik.eth</C>, "As letras viram minúsculas"],
              [<C key="i">nick.ETH</C>, <C key="n">nick.eth</C>, "O sufixo também vira minúsculo"],
              [<C key="i">_ab.eth</C>, <C key="n">_ab.eth</C>, "Um underscore é permitido no início de um rótulo"],
              [<C key="i">a_b.eth</C>, "Inválido", <>Em qualquer outra posição, não: <C key="r">underscore allowed only at start</C></>],
              [<C key="i">vitalik..eth</C>, "Inválido", <>Rótulo vazio: <C key="r">empty label</C></>],
              [<C key="i">abc def.eth</C>, "Inválido", <>Espaços não são permitidos: <C key="r">disallowed character: &quot; &quot; {"{20}"}</C></>],
            ]}
          />
        </SubSection>
        <SubSection title="Nomes offchain (CCIP-Read)">
          <P>
            Alguns nomes guardam seus registros fora da mainnet: o resolver responde com um erro{" "}
            <C>OffchainLookup</C> do{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-3668">EIP-3668 (CCIP-Read)</Ext>, que
            informa ao cliente qual URL de gateway consultar. Os nomes sob <C>base.eth</C>, por
            exemplo, funcionam assim. A consulta padrão roda em um servidor e não segue essas URLs
            de gateway, então um nome desse tipo falha com{" "}
            <strong>Falha ao resolver o nome ENS</strong>. Adicione uma URL de RPC personalizada
            (veja abaixo) para resolvê-lo: essa consulta roda no seu navegador com o CCIP-Read
            ativado.
          </P>
        </SubSection>
      </Section>

      <Section title="Use seu próprio endpoint RPC">
        <P>
          Abra <strong>Configurações avançadas</strong> e cole um endpoint da mainnet do Ethereum
          em <strong>URL de RPC personalizada (opcional)</strong>, por exemplo um do seu provedor
          de nós com a sua chave de API. Com uma URL personalizada, a ferramenta não usa a rota
          do servidor: seu navegador envia a requisição diretamente ao seu endpoint, segue as
          consultas a gateways CCIP-Read e desiste após um timeout de 10 segundos e uma nova
          tentativa. O endpoint precisa ser um RPC da mainnet do Ethereum, porque os nomes ENS
          ficam na mainnet; um endpoint de testnet ou de L2 não vai resolvê-los. Seu navegador
          precisa ter permissão para chamá-lo, então um endpoint que bloqueia requisições
          cross-origin mostra <strong>Falha ao resolver o nome ENS</strong>.
        </P>
      </Section>

      <Section title="Mensagens de erro e o que significam">
        <Table
          head={["Mensagem", "Causa"]}
          rows={[
            ["Informe um nome ENS", "O campo está vazio."],
            [
              "O nome ENS deve terminar com .eth",
              <>
                O nome normalizado não termina em <C>.eth</C>, por exemplo <C>vitalik.com</C> ou
                só <C>vitalik</C>. Nomes DNS como <C>.com</C> ou <C>.xyz</C> não são suportados.
                Maiúsculas e minúsculas não importam: <C>nick.ETH</C> é aceito.
              </>,
            ],
            [
              "Nome ENS inválido, a normalização ENSIP-15 falhou: ...",
              "O nome contém um caractere ou rótulo que o ENSIP-15 não permite; o motivo vem depois dos dois-pontos. Nenhuma requisição é enviada.",
            ],
            [
              "O nome ENS é longo demais (no máximo 253 caracteres)",
              "O nome é mais longo do que um nome DNS pode ser. Nenhuma requisição é enviada.",
            ],
            [
              "Nome ENS não encontrado ou não registrado",
              "O nome não tem registro de endereço Ethereum ou não está registrado.",
            ],
            [
              "Falha ao resolver o nome ENS",
              "Todos os endpoints RPC falharam ou excederam o tempo limite, o RPC personalizado não pôde ser alcançado, ou o nome precisa de uma consulta offchain (CCIP-Read) e nenhum RPC personalizado está configurado.",
            ],
          ]}
        />
      </Section>

      <Section title="Erros comuns">
        <List>
          <Item>
            <strong>Confiar em um nome parecido.</strong> A normalização mapeia caracteres
            equivalentes, mas não consegue dizer se o nome que enviaram a você é o que você
            pretendia. Confira a grafia e compare o endereço resolvido com uma fonte em que você
            confia.
          </Item>
          <Item>
            <strong>Achar que o endereço é permanente.</strong> O dono de um nome, ou do nome pai,
            pode apontá-lo para outro lugar, e um nome expirado pode ser registrado por outra
            pessoa.
          </Item>
          <Item>
            <strong>Confundir o registro de endereço com o dono.</strong> O endereço para o qual
            um nome resolve é um registro que o dono configura; não precisa ser a carteira do
            próprio dono.
          </Item>
          <Item>
            <strong>Esperar resolução reversa.</strong> Um nome resolver para um endereço não
            significa que esse endereço definiu o nome como seu nome principal.
          </Item>
        </List>
      </Section>

      <Section title="Privacidade: esta ferramenta faz requisições de rede">
        <P>
          Resolver um nome exige dados do Ethereum, então esta ferramenta, ao contrário da
          maioria das ferramentas do Buidl Now!, não roda só no seu navegador:
        </P>
        <List>
          <Item>
            <strong>Sem um RPC personalizado</strong>, seu navegador envia o nome para uma rota de
            servidor do Buidl Now!, que consulta endpoints RPC públicos do Ethereum (PublicNode,
            1RPC e dRPC, nessa ordem) até um deles responder. Esses provedores veem o nome como
            parte de um <C>eth_call</C>. A rota nunca aceita uma URL de RPC vinda da requisição e
            não segue gateways CCIP-Read.
          </Item>
          <Item>
            <strong>Com um RPC personalizado</strong>, nada passa pelo servidor do Buidl Now!: seu
            navegador chama o seu endpoint diretamente e, para nomes offchain, a URL de gateway
            para a qual o resolver do nome aponta. Sua chave de API fica no seu navegador.
          </Item>
        </List>
      </Section>

      <Section title="Resolva nomes ENS no código">
        <P>A consulta da ferramenta é a chamada padrão do viem:</P>
        <Pre label="TypeScript (viem)">{`
import { createPublicClient, http } from "viem";
import { mainnet } from "viem/chains";
import { normalize } from "viem/ens";

const client = createPublicClient({ chain: mainnet, transport: http() });
const address = await client.getEnsAddress({ name: normalize("vitalik.eth") });
// 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045, or null when there is no record
`}</Pre>
        <P>
          No ethers v6, <C>provider.resolveName(&quot;vitalik.eth&quot;)</C> retorna o mesmo
          endereço. Sempre normalize a entrada do usuário antes de calcular o hash ou resolver um
          nome, senão o namehash não vai bater com o registrado.
        </P>
        <P>
          Para verificar um endereço colado, use a{" "}
          <ToolLink id="address-checksum" locale="pt-BR">
            ferramenta de checksum de endereço
          </ToolLink>
          . Para verificar se uma mensagem assinada veio do endereço resolvido, use o{" "}
          <ToolLink id="signature-verifier" locale="pt-BR">
            verificador de assinaturas
          </ToolLink>
          . Há mais ferramentas em{" "}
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
      question: "Como encontro o endereço Ethereum de um nome ENS?",
      answer:
        "Digite o nome .eth no resolvedor e clique em Resolver endereço. A ferramenta normaliza o nome com o ENSIP-15, consulta o ENS Universal Resolver na mainnet do Ethereum pelo registro de endereço Ethereum e mostra o endereço com checksum. Para vitalik.eth, o resultado é 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045.",
    },
    {
      question: "Por que meu nome ENS aparece como não encontrado?",
      answer:
        "O nome não tem registro de endereço Ethereum ou não está registrado. Um nome registrado cujo dono nunca configurou um registro de endereço também retorna não encontrado. Um nome com caracteres que falham na normalização ENSIP-15, como um espaço ou um underscore fora do início de um rótulo, recebe em vez disso um erro separado de Nome ENS inválido, com o motivo.",
    },
    {
      question: "Por que base.eth e outros nomes offchain não são resolvidos?",
      answer:
        "Os registros deles ficam fora da mainnet e são obtidos por um gateway CCIP-Read do EIP-3668. A consulta padrão da ferramenta, feita no servidor, não segue URLs de gateway, então adicione uma URL de RPC da mainnet do Ethereum em Configurações avançadas: essa consulta roda no seu navegador com o CCIP-Read ativado.",
    },
    {
      question: "O resolvedor ENS envia minha consulta para um servidor?",
      answer:
        "Sem um RPC personalizado, sim: o nome vai para uma rota de servidor do Buidl Now! que consulta provedores RPC públicos do Ethereum. Com uma URL de RPC personalizada, seu navegador consulta esse endpoint diretamente e nada passa pelo servidor do Buidl Now!.",
    },
    {
      question: "O endereço de um nome ENS pode mudar?",
      answer:
        "Sim. O endereço é um registro que o dono do nome pode atualizar a qualquer momento, e um nome expirado pode ser registrado por outra pessoa. Resolva o nome de novo logo antes de enviar fundos.",
    },
  ],
};
