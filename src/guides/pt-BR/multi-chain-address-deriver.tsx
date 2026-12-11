import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every phrase, path, address and message below is asserted in
// src/tools/__tests__/multi-chain-address-deriver-guide.test.tsx against the tool
// and viem. The phrase is the public Hardhat/Anvil test mnemonic.
const testPhrase = "test test test test test test test test test test test junk";

const pathRows = [
  ["m/44'/60'/0'/0/0", "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266", "Padrão; primeiro endereço (conta #0 do Hardhat)"],
  ["m/44'/60'/0'/0/1", "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", "Segundo endereço (conta #1)"],
  ["m/44'/60'/0'/0/2", "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", "Terceiro endereço (conta #2)"],
  ["m/44'/60'/1'/0/0", "0x8C8d35429F74ec245F8Ef2f4Fd1e551cFF97d650", "Segunda conta, primeiro endereço"],
  ["m/44'/60'/0'/0", "0x1e59ce931B4CFea3fe4B875411e280e173cB7A9C", "Layout legado de quatro níveis"],
].map(([path, address, note]) => [<C key="p">{path}</C>, <C key="a">{address}</C>, note]);

export const guide: ToolGuide = {
  heading: "Derivador de endereços EVM multi-chain",
  features: [
    "Deriva um endereço EVM a partir de um mnemônico de 12, 15, 18, 21 ou 24 palavras ou de uma chave privada",
    "Confere a frase com a lista de palavras BIP-39 em inglês e o checksum antes de derivar",
    "Ignora maiúsculas e minúsculas e espaços ou quebras de linha extras na frase",
    "Caminho de derivação BIP-32 personalizado, padrão m/44'/60'/0'/0/0",
    "Caminhos comuns do Ethereum com um clique",
    "Mostra o endereço para Ethereum, BSC, Polygon, Arbitrum, Optimism, Avalanche e Base com links para o explorer",
    "Campo de chave privada mascarado",
    "Roda no navegador sem nenhuma requisição de rede",
  ],
  body: (
    <>
      <Section title="Derive um endereço EVM a partir de uma seed phrase ou chave">
        <P>
          Escolha o <strong>Tipo de entrada</strong>: <strong>Frase mnemônica</strong> (o padrão)
          ou <strong>Chave privada</strong>. Para uma frase, digite as palavras e, se precisar,
          altere o <strong>Caminho de derivação</strong>; para uma chave, cole 64 caracteres hex,
          com ou sem <C>0x</C>, no campo mascarado. Clique em{" "}
          <strong>Derivar endereços</strong>.
        </P>
        <P>
          Em <strong>Endereços em várias chains</strong>, a ferramenta lista Ethereum (chain ID
          1), BSC (56), Polygon (137), Arbitrum (42161), Optimism (10), Avalanche C-Chain (43114)
          e Base (8453). Cada card tem um botão de copiar e um link{" "}
          <strong>Ver no explorer</strong>. Abaixo deles,{" "}
          <strong>Caminhos de derivação comuns</strong> oferece quatro caminhos com um botão{" "}
          <strong>Usar</strong>; ele só preenche o campo do caminho, então clique em{" "}
          <strong>Derivar endereços</strong> de novo para ver o novo endereço.{" "}
          <strong>Redefinir e limpar dados</strong> limpa as entradas e os resultados.
        </P>
        <P>
          Os sete cards sempre mostram o mesmo endereço. A ferramenta deriva um endereço no estilo
          Ethereum e lista as chains que o usam; ela não gera endereços de Bitcoin, Solana, Cosmos
          ou outras redes não EVM. A conta é a mesma em cada chain, mas saldos, nonces e estado de
          contratos são separados.
        </P>
      </Section>

      <Section title="Exemplo com a frase de teste pública">
        <P>
          A frase abaixo é a padrão do Hardhat e do Anvil. Ela está publicada em todo lugar, e
          qualquer coisa enviada para os seus endereços em uma rede pública é levada em segundos,
          então use-a só para aprender e testar.
        </P>
        <Pre label="Mnemônico de teste público">{testPhrase}</Pre>
        <Table head={["Caminho", "Endereço", "Observação"]} rows={pathRows} />
        <P>
          A frase passa nas verificações da lista de palavras e do checksum. Mudando para{" "}
          <strong>Chave privada</strong> e colando a chave privada da conta #0, a primeira chave
          que o Hardhat e o Anvil imprimem ao iniciar, você obtém o mesmo{" "}
          <C>0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266</C> do caminho padrão, porque foi por esse
          caminho que a chave foi derivada da frase.
        </P>
      </Section>

      <Section title="Como uma frase vira um endereço">
        <List ordered>
          <Item>
            O <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki">BIP-39</Ext>{" "}
            estende a frase em uma seed de 64 bytes com PBKDF2-HMAC-SHA512, 2048 rodadas e salt{" "}
            <C>mnemonic</C> mais uma passphrase opcional.
          </Item>
          <Item>
            O <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0032.mediawiki">BIP-32</Ext>{" "}
            transforma a seed em uma chave mestra e percorre o caminho um nível por vez. Um
            apóstrofo marca um nível hardened.
          </Item>
          <Item>
            A chave no fim do caminho gera o endereço: chave pública secp256k1, Keccak-256, últimos
            20 bytes.
          </Item>
        </List>
        <P>
          O <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0044.mediawiki">BIP-44</Ext>{" "}
          fixa o significado de cada nível:{" "}
          <C>m / purpose&apos; / coin_type&apos; / account&apos; / change / address_index</C>. O
          purpose é 44, e o coin type 60 é o Ether no registro{" "}
          <Ext href="https://github.com/satoshilabs/slips/blob/master/slip-0044.md">SLIP-44</Ext>
          . Redes EVM como BSC e Polygon reutilizam o coin type 60, e é por isso que uma frase gera
          o mesmo endereço em todas elas.
        </P>
        <SubSection title="Qual caminho a minha carteira usa?">
          <P>
            A maioria das carteiras, incluindo a MetaMask e as contas de teste do Hardhat e do
            Anvil, conta os endereços no último nível: <C>m/44&apos;/60&apos;/0&apos;/0/i</C>. O
            Ledger Live conta as contas no terceiro nível:{" "}
            <C>m/44&apos;/60&apos;/i&apos;/0/0</C>. Configurações mais antigas do Ledger e do
            MyEtherWallet usavam quatro níveis, <C>m/44&apos;/60&apos;/0&apos;/i</C>. Se uma
            carteira restaurada mostrar uma conta vazia, teste esses layouts antes de concluir que
            a frase está errada.
          </P>
          <P>
            O campo aceita qualquer caminho BIP-32, incluindo outros coin types. Com{" "}
            <C>m/44&apos;/0&apos;/0&apos;/0/0</C> (o coin type do Bitcoin), a ferramenta continua
            imprimindo um endereço Ethereum,{" "}
            <C>0xE2Bd0016af6738548F37234744532CA93d0aDEa1</C> para a frase de teste, e não um
            endereço Bitcoin.
          </P>
        </SubSection>
      </Section>

      <Section title="Regras de entrada e mensagens de erro">
        <List>
          <Item>
            <strong>12, 15, 18, 21 ou 24 palavras.</strong> Qualquer outra quantidade gera, por
            exemplo, <C>O mnemônico deve ter 12, 15, 18, 21 ou 24 palavras (recebido: 3)</C>.
          </Item>
          <Item>
            <strong>Maiúsculas e espaçamento não importam.</strong> A frase é normalizada em
            Unicode NFKD e convertida para minúsculas, e qualquer sequência de espaços, tabs ou
            quebras de linha conta como um único separador. <C>Test test test ... junk</C> com T
            maiúsculo, a frase toda em maiúsculas, uma palavra por linha ou um espaço no final
            derivam todos a conta #0, <C>0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266</C>. Teclados
            de celular que colocam a primeira palavra em maiúscula não causam problema.
          </Item>
          <Item>
            <strong>Toda palavra precisa estar na lista de palavras BIP-39 em inglês.</strong>{" "}
            Palavras desconhecidas são listadas no erro, então <C>junky</C> no lugar de{" "}
            <C>junk</C> gera <C>Fora da lista de palavras BIP-39 em inglês: junky</C>.
          </Item>
          <Item>
            <strong>O checksum precisa bater.</strong> A última palavra carrega alguns bits de um
            checksum SHA-256 sobre as outras, o que detecta a maioria das palavras trocadas ou
            erradas. Doze vezes <C>test</C> usa só palavras válidas, mas falha nessa verificação:{" "}
            <C>Checksum BIP-39 inválido: todas as palavras estão na lista, mas a frase não confere. Procure uma palavra digitada errado, trocada de lugar ou faltando.</C>{" "}
            Um erro de digitação que ainda passa no checksum (cerca de 1 em 16 para 12 palavras)
            deriva uma carteira diferente, então compare o resultado com o endereço que você
            espera.
          </Item>
          <Item>
            <strong>Sem passphrase.</strong> Uma carteira protegida com uma passphrase BIP-39 (a
            &quot;25ª palavra&quot;) deriva endereços diferentes, que esta ferramenta não
            consegue reproduzir.
          </Item>
          <Item>
            <strong>Erros de caminho.</strong> Um caminho que não começa com <C>m</C> gera{" "}
            <C>Path must start with &quot;m&quot; or &quot;M&quot;</C>. O caminho é ignorado no
            modo de chave privada.
          </Item>
          <Item>
            <strong>Erros de chave privada.</strong> Um campo vazio gera{" "}
            <C>A chave privada é obrigatória</C>, o tamanho errado gera{" "}
            <C>Tamanho de chave privada inválido (deve ter 64 caracteres hex)</C>, e caracteres
            não hex geram a mensagem da biblioteca,{" "}
            <C>invalid private key, expected hex or 32 bytes, got string</C>.
          </Item>
        </List>
      </Section>

      <Section title="Segurança e privacidade">
        <P>
          A ferramenta deriva tudo no seu navegador com <C>mnemonicToAccount</C> e{" "}
          <C>privateKeyToAccount</C> do viem. Ela não faz nenhuma requisição de rede e não
          armazena nada. Um link <strong>Ver no explorer</strong> abre o explorer em uma nova aba
          só quando você clica nele, e envia a ele o endereço, nunca a frase ou a chave.
        </P>
        <P>
          Uma seed phrase controla todos os endereços em todos os caminhos e em todas as chains.
          Nunca digite uma frase que guarda fundos reais em um site que você não auditou,
          incluindo este: extensões e malware podem ler a página. Use frases de teste aqui e
          derive endereços reais em uma hardware wallet ou offline com uma biblioteca. Uma frase
          que foi colada em uma página web deve ser tratada como exposta.
        </P>
        <P>
          Ferramentas relacionadas:{" "}
          <ToolLink id="private-key-to-address" locale="pt-BR">
            chave privada para endereço
          </ToolLink>{" "}
          para uma única chave e o conversor de{" "}
          <ToolLink id="address-checksum" locale="pt-BR">
            checksum de endereço
          </ToolLink>{" "}
          para conferir um endereço que você copiou.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "O meu endereço é o mesmo em todas as chains EVM?",
      answer:
        "Sim. Ethereum, BSC, Polygon, Arbitrum, Optimism, Avalanche C-Chain e Base derivam o endereço da mesma chave da mesma forma, então uma chave ou frase gera um único endereço em todas elas. Saldos, nonces e estado de contratos continuam separados em cada chain.",
    },
    {
      question: "Qual caminho de derivação a MetaMask usa?",
      answer:
        "A MetaMask usa m/44'/60'/0'/0/i, em que i é 0 para o primeiro endereço, 1 para o segundo e assim por diante. Esse também é o caminho padrão da ferramenta. O Ledger Live usa m/44'/60'/i'/0/0.",
    },
    {
      question: "Por que a minha seed phrase gera um endereço diferente do da minha carteira?",
      answer:
        "Normalmente a carteira usa outro caminho de derivação ou tem uma passphrase BIP-39. A ferramenta rejeita palavras desconhecidas e frases que falham no checksum BIP-39, mas um erro de digitação que por acaso passa no checksum ainda deriva uma carteira diferente e com aparência válida. Maiúsculas e minúsculas e espaçamento não fazem diferença.",
    },
    {
      question: "Esta ferramenta consegue derivar endereços de Bitcoin ou Solana?",
      answer:
        "Não. Ela deriva um endereço EVM e o lista para sete chains EVM. Trocar o coin type no caminho continua gerando um endereço no estilo Ethereum.",
    },
    {
      question: "É seguro digitar o meu mnemônico aqui?",
      answer:
        "A ferramenta roda no seu navegador e não faz nenhuma requisição de rede, mas uma frase que guarda fundos reais nunca deve ser digitada em um site. Use frases de teste aqui e derive endereços reais em uma hardware wallet ou offline.",
    },
  ],
};
