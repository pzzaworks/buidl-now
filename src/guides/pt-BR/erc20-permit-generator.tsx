import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every hash and error message below comes from src/lib/web3/permit.ts and is asserted in
// src/tools/__tests__/erc20-permit-generator-guide.test.tsx. The USDC domain separator
// equals DOMAIN_SEPARATOR() of USDC on Ethereum mainnet.

export const guide: ToolGuide = {
  heading: "Gerador de dados tipados de permit ERC-20 (EIP-2612)",
  features: [
    "Monte os dados tipados do Permit EIP-2612 em JSON do eth_signTypedData_v4",
    "Calcule o domain separator, o struct hash do Permit e o digest EIP-712",
    "Validação por campo de endereços (com checksum EIP-55), valores uint256 e chain ID",
    "Exemplo de USDC no Ethereum com um clique",
    "Defina o deadline para daqui a 24 horas",
    "Snippet em viem que assina em uma carteira e chama permit()",
    "Nunca pede uma chave privada",
  ],
  body: (
    <>
      <Section title="Monte um permit para assinar">
        <P>
          Preencha o domínio do token (<strong>Nome do token</strong>, <strong>Versão</strong>,{" "}
          <strong>Chain ID</strong>,{" "}
          <strong>Endereço do contrato do token (verifyingContract)</strong>) e a aprovação (
          <strong>Endereço do owner</strong>, <strong>Endereço do spender</strong>,{" "}
          <strong>Valor (unidades brutas)</strong>, <strong>Nonce</strong>,{" "}
          <strong>Prazo (segundos Unix)</strong>) e clique em{" "}
          <strong>Gerar dados tipados e digest</strong>.{" "}
          <strong>Carregar exemplo de USDC</strong> preenche USDC no Ethereum com uma aprovação
          para o Permit2 da Uniswap e já gera o resultado.
        </P>
        <P>A ferramenta retorna:</P>
        <List>
          <Item>
            <strong>Digest EIP-712 (o que o owner assina)</strong>, o valor de 32 bytes que uma
            carteira assina;
          </Item>
          <Item>
            <strong>Domain separator</strong>, para comparar com o <C>DOMAIN_SEPARATOR()</C> do
            token;
          </Item>
          <Item>
            <strong>Struct hash do permit</strong>, o hash da aprovação em si;
          </Item>
          <Item>
            <strong>Dados tipados (JSON do eth_signTypedData_v4)</strong>, prontos para uma
            requisição à carteira;
          </Item>
          <Item>
            um snippet em viem que pede a uma carteira conectada que assine e depois chama{" "}
            <C>permit()</C>.
          </Item>
        </List>
        <P>
          A ferramenta não assina nada e não tem campo de chave privada. O owner assina os dados
          tipados na própria carteira, e o snippet divide a assinatura em <C>v</C>, <C>r</C> e{" "}
          <C>s</C> para a chamada ao contrato.
        </P>
      </Section>

      <Section title="Como funcionam os permits do EIP-2612">
        <P>
          O <Ext href="https://eips.ethereum.org/EIPS/eip-2612">EIP-2612</Ext> adiciona{" "}
          <C>permit(owner, spender, value, deadline, v, r, s)</C> ao ERC-20. Em vez de enviar uma
          transação <C>approve</C>, o owner assina uma mensagem{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-712">EIP-712</Ext>, e qualquer pessoa pode
          enviá-la. O token reconstrói o digest, recupera o signatário, verifica se ele é o owner,
          verifica o deadline, consome o nonce e define a allowance. O digest é:
        </P>
        <Pre label="Digest EIP-2612">{`
digest = keccak256(0x1901 || DOMAIN_SEPARATOR || hashStruct(Permit))

Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)
EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)
`}</Pre>
        <P>
          Para <strong>Carregar exemplo de USDC</strong> (nome <C>USD Coin</C>, versão <C>2</C>,
          chain 1, owner <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>, spender{" "}
          <C>0x000000000022D473030F116dDEE9F6B43aC78BA3</C>, valor <C>1000000000</C> (1000 USDC),
          nonce 0, deadline <C>1893456000</C>), a ferramenta mostra:
        </P>
        <Table
          caption="Hashes do exemplo de USDC"
          head={["Saída", "Valor"]}
          rows={[
            ["Type hash do Permit", <C key="v">0x6e71edae12b1b97f4d1f60370fef10105fa2faae0126114a169c64845d6126c9</C>],
            ["Domain separator", <C key="v">0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335</C>],
            ["Struct hash do permit", <C key="v">0x46764ace6c21974e5d7e3130aeeb83ec9985cc0754c64accc42a5a4707e9f73d</C>],
            ["Digest EIP-712", <C key="v">0xd0a23d61376c7d0d7dce4b2ae9a7199ca61d79cd8493daaaea5c7e366e66f830</C>],
          ]}
        />
        <P>
          O domain separator é o valor que o próprio <C>DOMAIN_SEPARATOR()</C> do USDC retorna na
          mainnet do Ethereum. Para ver cada etapa do EIP-712 para qualquer struct, use o{" "}
          <ToolLink id="eip712-hasher" locale="pt-BR">
            hasher EIP-712
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Acerte o domínio exatamente">
        <P>
          O nome e a versão entram no hash byte a byte, e a ferramenta não remove espaços deles.
          Um único caractere errado gera um domain separator diferente, a assinatura recupera um
          endereço diferente e <C>permit()</C> reverte. Com o exemplo de USDC:
        </P>
        <Table
          caption="Domain separators para valores errados no domínio do USDC"
          head={["Alteração", "Domain separator"]}
          rows={[
            ["Correto (USD Coin, 2, chain 1)", <C key="v">0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335</C>],
            ["Versão 1 em vez de 2", <C key="v">0x53af746ecdec49e555bd241cdef7a4e3f4012770364b774a3f9b60cc4ae63717</C>],
            ["Nome USDC em vez de USD Coin", <C key="v">0xe6984e982685c9d14478427463a34399d82bb28b963be70b7da59d2d666963f5</C>],
            ["Chain ID 8453 em vez de 1", <C key="v">0x482341c5e8fa836a1bebe0ca8233192058cfaf2d09db7b338f9a268b29180a11</C>],
          ]}
        />
        <P>
          Leia os valores no contrato, não em uma lista de tokens: <C>name()</C>,{" "}
          <C>version()</C> quando o token a tiver, ou <C>eip712Domain()</C> do{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-5267">EIP-5267</Ext>, que os tokens
          recentes da OpenZeppelin implementam. A maioria dos tokens <C>ERC20Permit</C> da
          OpenZeppelin usa a versão <C>1</C>; o USDC usa <C>2</C>. Se o Domain separator da
          ferramenta bate com o <C>DOMAIN_SEPARATOR()</C> do token, o domínio está certo.
        </P>
      </Section>

      <Section title="Regras dos campos e mensagens de erro">
        <List>
          <Item>
            <strong>Valor</strong> fica na menor unidade do token: 1 USDC (6 casas decimais) é{" "}
            <C>1000000</C>. Converta valores legíveis com o{" "}
            <ToolLink id="token-decimals-converter" locale="pt-BR">
              conversor de casas decimais de tokens
            </ToolLink>
            . O máximo,{" "}
            <C>115792089237316195423570985008687907853269984665640564039457584007913129639935</C>{" "}
            (2^256 - 1), é uma aprovação ilimitada.
          </Item>
          <Item>
            <strong>Nonce</strong> precisa ser igual a <C>nonces(owner)</C> no token neste
            momento. Cada permit bem-sucedido o incrementa, então uma assinatura com um nonce
            antigo deixa de funcionar.
          </Item>
          <Item>
            <strong>Prazo</strong> é um horário Unix em segundos;{" "}
            <strong>Definir para daqui a 24 horas</strong> preenche um. Um valor em milissegundos
            é aceito, mas significa uma data muito no futuro. Confira com o{" "}
            <ToolLink id="epoch-converter" locale="pt-BR">
              conversor de epoch
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Endereços</strong> podem estar em minúsculas, e a ferramenta aplica o
            checksum, ou em maiúsculas e minúsculas misturadas com um checksum EIP-55 válido. Um
            checksum quebrado é rejeitado.
          </Item>
        </List>
        <P>Cada erro cita o campo, por exemplo:</P>
        <Pre label="Mensagens de erro">{`
Endereço do spender: informe um endereço válido (0x seguido de 40 dígitos hex, com checksum correto se misturar maiúsculas e minúsculas).
Valor (unidades brutas): informe um número inteiro de 0 a 2^256 - 1.
Chain ID: informe um número inteiro positivo, como 1 para Ethereum.
`}</Pre>
      </Section>

      <Section title="Tokens que não seguem o EIP-2612">
        <P>
          Nem todo ERC-20 tem <C>permit</C>, e alguns usam uma mensagem diferente. O DAI na
          mainnet do Ethereum assina <C>Permit(holder, spender, nonce, expiry, allowed)</C>, e o
          domínio do UNI não tem campo de versão. Esta ferramenta não gera nenhum dos dois. Para
          tokens sem permit, o Permit2 da Uniswap precisa de um approve comum para o contrato do
          Permit2 e depois usa as próprias mensagens assinadas. Confira o código-fonte do token
          antes de depender de um permit.
        </P>
      </Section>

      <Section title="Privacidade e segurança">
        <P>
          Tudo é calculado no seu navegador; a ferramenta não faz nenhuma requisição de rede e não
          lê nada da blockchain. Isso também significa que ela não consegue verificar o nonce nem
          o domínio por você, então compare-os com o contrato por conta própria.
        </P>
        <P>
          Uma assinatura de permit é tão poderosa quanto uma transação approve e não custa nada ao
          owner para assinar, o que a torna um alvo comum de phishing. Antes de assinar, confira o
          spender, o valor e o deadline na janela da carteira. Para inspecionar uma assinatura
          depois,{" "}
          <ToolLink id="ecdsa-signature" locale="pt-BR">
            divida-a em r, s e v
          </ToolLink>{" "}
          ou{" "}
          <ToolLink id="signature-verifier" locale="pt-BR">
            verifique quem a assinou
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "O que uma assinatura de permit EIP-2612 contém?",
      answer:
        "O owner assina o digest EIP-712 de Permit(owner, spender, value, nonce, deadline) no domínio do token: nome, versão, chain ID e endereço dele. A função permit do token reconstrói esse digest, recupera o signatário e define a allowance se o signatário for o owner, o nonce bater e o deadline ainda não tiver passado.",
    },
    {
      question: "Por que permit() reverte com assinatura inválida?",
      answer:
        "Geralmente o domínio ou o nonce está errado. Compare o Domain separator da ferramenta com o DOMAIN_SEPARATOR() do token; se forem diferentes, o nome, a versão, o chain ID ou o endereço do token está errado. Depois confira se o nonce é igual a nonces(owner) e se o deadline ainda está no futuro.",
    },
    {
      question: "Qual versão o USDC usa para permit?",
      answer:
        "O USDC no Ethereum usa o nome USD Coin e a versão 2. Com o chain ID 1 e o endereço do USDC, isso gera o domain separator 0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335, o mesmo valor que o DOMAIN_SEPARATOR() do USDC retorna.",
    },
    {
      question: "Esta ferramenta precisa da minha chave privada?",
      answer:
        "Não. Ela só monta os dados tipados e o digest. O owner assina na própria carteira com eth_signTypedData_v4, e o snippet em viem incluído mostra como pedir essa assinatura e enviar permit().",
    },
    {
      question: "Posso usá-la para permits de DAI?",
      answer:
        "Não para o DAI na mainnet do Ethereum. Ele usa um permit mais antigo com holder, spender, nonce, expiry e um booleano allowed, então os dados tipados e o digest são diferentes dos do EIP-2612.",
    },
  ],
};
