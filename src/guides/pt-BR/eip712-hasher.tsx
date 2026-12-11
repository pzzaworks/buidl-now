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

// Todos os hashes abaixo são verificados em src/lib/__tests__/eip712-guide.test.ts: os
// valores do Mail contra a implementação de referência da EIP-712 (assets/eip-712/Example.js),
// e o domain separator do USDC contra DOMAIN_SEPARATOR() lido da mainnet.

export const guide: ToolGuide = {
  heading: "Calculadora de hash de dados tipados EIP-712",
  features: [
    "Domain separator, struct hash e digest final 0x1901 da EIP-712",
    "Mostra a string do tipo do domínio, a string do tipo primário e o hash do tipo",
    "Deriva o EIP712Domain dos campos do domínio quando os types não o incluem",
    "Structs aninhadas, arrays, string, bytes, bytesN, inteiros, address e bool",
    "Mensagens de erro que dizem qual campo está faltando ou com tipo errado",
    "Exemplo Mail da especificação EIP-712 em um clique",
  ],
  body: (
    <>
      <Section title="Calcule o hash de dados tipados EIP-712">
        <P>
          Cole as quatro partes de um payload de <C>signTypedData</C>: o JSON do{" "}
          <strong>domain</strong>, o JSON dos <strong>types</strong>, o JSON da{" "}
          <strong>message</strong> e o <strong>tipo primário</strong> (a struct que está sendo
          assinada, como <C>Permit</C> ou <C>Mail</C>). Clique em <strong>Calcular hash</strong>{" "}
          para obter o domain separator (passo 1), o struct hash da mensagem (passo 2) e o digest
          final que a carteira assina (passo 3), além da string do tipo do domínio, da string do
          tipo primário e do hash desse tipo. Compare cada valor com o que o seu contrato calcula
          para descobrir onde a assinatura dá errado.
        </P>
        <P>
          Você pode deixar o <C>EIP712Domain</C> fora dos types; nesse caso, a ferramenta o monta a
          partir dos campos do domínio que você preencheu. Inteiros podem ser números JSON,
          strings decimais ou strings hex com 0x (use strings acima de 2^53). O hash é calculado
          no seu navegador com o{" "}
          <Ext href="https://viem.sh/docs/utilities/hashTypedData">viem</Ext>, sem nenhuma chamada
          de rede; a ferramenta não envia nem armazena seus dados. Ela só calcula hashes: não
          assina e não recupera o signatário.
        </P>
      </Section>

      <Section title="Como o digest EIP-712 é construído">
        <P>
          A <Ext href="https://eips.ethereum.org/EIPS/eip-712">especificação EIP-712</Ext>{" "}
          define três passos aninhados:
        </P>
        <Pre label="EIP-712">{`
digest          = keccak256("\\x19\\x01" ‖ domainSeparator ‖ hashStruct(message))
domainSeparator = hashStruct(eip712Domain)
hashStruct(s)   = keccak256(typeHash ‖ encodeData(s))
typeHash        = keccak256(encodeType(typeOf(s)))
`}</Pre>
        <SubSection title="Passo 1: o domain separator">
          <P>
            O domínio é ele próprio uma struct, <C>EIP712Domain</C>, cujo hash é calculado com{" "}
            <C>hashStruct</C>. Ele vincula a assinatura a um app, uma versão, uma rede e um
            contrato, então uma assinatura feita para uma testnet ou para outro contrato não pode
            ser reutilizada (replay).
          </P>
        </SubSection>
        <SubSection title="Passo 2: typeHash e encodeData">
          <P>
            O type hash é o keccak256 da string do tipo, por exemplo{" "}
            <C>Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)</C>.
            Em seguida, o encodeData escreve cada campo como uma palavra de 32 bytes, na ordem em
            que o tipo os lista, e o keccak256 do type hash mais essas palavras é o struct hash.
          </P>
        </SubSection>
        <SubSection title="Passo 3: o prefixo 0x1901 e o digest final">
          <P>
            A EIP-712 é uma versão do padrão de dados assinados{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-191">ERC-191</Ext>: <C>0x19</C> marca
            dados assinados que não podem ser uma transação RLP válida, e o byte de versão{" "}
            <C>0x01</C> indica que os próximos 32 bytes são um domain separator. O digest é o
            keccak256 desses 66 bytes mais o struct hash de 32 bytes.
          </P>
        </SubSection>
      </Section>

      <Section title="Os campos do EIP712Domain (e quais você pode omitir)">
        <Table
          head={["Campo", "Tipo", "Significado"]}
          rows={[
            [<C key="c">name</C>, "string", "Nome do app ou protocolo"],
            [<C key="c">version</C>, "string", "Versão principal atual do domínio de assinatura"],
            [<C key="c">chainId</C>, "uint256", "Chain id da EIP-155"],
            [<C key="c">verifyingContract</C>, "address", "O contrato que verifica a assinatura"],
            [<C key="c">salt</C>, "bytes32", "Um salt para desambiguação, como último recurso"],
          ]}
        />
        <P>
          Os cinco são opcionais: a especificação diz que quem projeta o protocolo só precisa
          incluir os campos que fazem sentido para o seu domínio. O tipo do domínio precisa listar
          exatamente os campos que o contrato usa no hash, porque{" "}
          <C>EIP712Domain(string name,string version,uint256 chainId)</C> e a versão com quatro
          campos geram separators diferentes para os mesmos valores. Quando a ferramenta deriva o
          tipo do domínio, ela usa os campos presentes no seu JSON de domain na ordem acima; se o
          seu contrato usa outra ordem, coloque um <C>EIP712Domain</C> explícito no JSON dos types.
          A ferramenta mostra o tipo de domínio que usou para você poder comparar.
        </P>
        <P>
          Para ver o que o contrato usa, chame a view <C>DOMAIN_SEPARATOR()</C> dele e compare com
          o passo 1, ou, se ele implementar a{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-5267">ERC-5267</Ext>, leia os campos de{" "}
          <C>eip712Domain()</C>. Nem todo contrato tem essa função: o USDC da mainnet reverte em{" "}
          <C>eip712Domain()</C>, mas expõe <C>DOMAIN_SEPARATOR()</C>.
        </P>
      </Section>

      <Section title="Regras de codificação que quebram assinaturas">
        <SubSection title="Structs aninhadas e a string do tipo">
          <P>
            Uma struct que referencia outras structs acrescenta as definições delas à sua string
            do tipo, ordenadas por nome. Clique em <strong>Carregar exemplo da EIP-712</strong>{" "}
            para carregar o exemplo Mail da especificação, em que <C>Mail</C> tem dois campos{" "}
            <C>Person</C>. A ferramenta mostra:
          </P>
          <Pre label="Exemplo Mail (EIP-712)">{`
Type string       Mail(Person from,Person to,string contents)Person(string name,address wallet)
Type hash         0xa0cedeb2dc280ba39b857546d74f5549c3a1d7bdc2dd96bf881f76108e23dac2
Domain separator  0xf2cee375fa42b42143804025fc449deafd50cc031ca257e0b194a650a912090f
Struct hash       0xc52c0ee5d84264471806290a3f2c4cecfc5490626bf912d01f240d7a274b371e
Digest            0xbe609aee343fb3c4b28e1df9e632fca64fcfaede20f02e86244efddf30957bd2
`}</Pre>
          <P>
            Esses valores batem com a implementação de referência que acompanha a EIP. O valor de
            uma struct aninhada é codificado como o seu próprio <C>hashStruct</C>, então um único
            campo errado lá dentro muda todos os hashes acima dele.
          </P>
        </SubSection>
        <SubSection title="string, bytes e arrays">
          <P>
            Valores <C>string</C> e <C>bytes</C> são codificados como o keccak256 do seu conteúdo,
            e não como dados codificados em ABI. Um array é codificado como o keccak256 da
            concatenação do encodeData dos seus elementos, o que, para um array de structs,
            significa os struct hashes delas. Arrays de tamanho fixo como <C>uint256[3]</C> precisam
            ter exatamente essa quantidade de itens.
          </P>
        </SubSection>
        <SubSection title="Inteiros, endereços e booleanos">
          <P>
            Inteiros são estendidos com sinal para 256 bits, endereços são codificados como{" "}
            <C>uint160</C> e booleanos como 0 ou 1, cada um em uma palavra de 32 bytes. Um campo
            cujo tipo no JSON é <C>uint256</C> enquanto a struct em Solidity diz <C>uint64</C> muda
            a string do tipo e, portanto, o type hash, mesmo que o valor seja o mesmo.
          </P>
        </SubSection>
      </Section>

      <Section title="Exemplo prático: permit ERC-2612">
        <P>
          O domínio abaixo é o do USDC na mainnet (<C>0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48</C>)
          como lido do contrato: <C>name()</C> retorna <C>USD Coin</C> e <C>version()</C>{" "}
          retorna <C>2</C>. O owner, o spender, o value, o nonce e o deadline são ilustrativos: 1
          USDC (6 casas decimais), nonce 0 e um deadline de 2027-01-01 00:00 UTC.
        </P>
        <Pre label="Entradas">{`
Domain   {"name": "USD Coin", "version": "2", "chainId": 1,
          "verifyingContract": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48"}
Types    {"Permit": [{"name": "owner", "type": "address"},
                     {"name": "spender", "type": "address"},
                     {"name": "value", "type": "uint256"},
                     {"name": "nonce", "type": "uint256"},
                     {"name": "deadline", "type": "uint256"}]}
Message  {"owner": "0x1111111111111111111111111111111111111111",
          "spender": "0x2222222222222222222222222222222222222222",
          "value": "1000000", "nonce": 0, "deadline": 1798761600}
Primary type  Permit
`}</Pre>
        <Pre label="Saída">{`
Domain separator  0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335
Type hash         0x6e71edae12b1b97f4d1f60370fef10105fa2faae0126114a169c64845d6126c9
Struct hash       0x20e1c7850a9e91d327ad5dc58748f4f67480e873f3e4f227d024a2c3ac8b884a
Digest            0xa63a97a7ede854c8fe9a0ab478abcb2f60c3ed8517b2991ee3712f3864d39b62
`}</Pre>
        <P>
          O domain separator é igual ao que o contrato retorna em <C>DOMAIN_SEPARATOR()</C>, e o
          type hash é igual ao seu <C>PERMIT_TYPEHASH()</C>, então o domínio está certo. Com{" "}
          <C>version</C> igual a <C>1</C> ou <C>chainId</C> de uma testnet, o struct hash continua
          o mesmo, mas o domain separator e o digest mudam, e o token rejeita a assinatura. Para
          um permit de verdade, leia o nonce atual do owner em <C>nonces(owner)</C>. Para montar os
          campos do Permit, use o{" "}
          <ToolLink id="erc20-permit-generator" locale="pt-BR">gerador de permit ERC-20 (EIP-2612)</ToolLink>{" "}
          e depois cole o domain e a message aqui para conferir os hashes.
        </P>
      </Section>

      <Section title="Depurando uma assinatura que não verifica">
        <P>Confira os hashes de fora para dentro: se o domain separator for diferente, o problema está no domínio; se só o struct hash for diferente, está nos types ou na message.</P>
        <List>
          <Item>
            <strong>chainId errado.</strong> Uma assinatura feita em uma testnet não verifica na
            mainnet, e uma carteira conectada à rede errada assina o domínio errado.
          </Item>
          <Item>
            <strong>verifyingContract errado.</strong> Atrás de um proxy, use o endereço do proxy
            (aquele que os usuários chamam), não o da implementação.
          </Item>
          <Item>
            <strong>Version ou name diferentes.</strong> Use exatamente as strings que o contrato
            usa no hash; o USDC na mainnet é <C>USD Coin</C> e <C>2</C>, não <C>USDC</C> e{" "}
            <C>1</C>.
          </Item>
          <Item>
            <strong>Campos do domínio faltando ou sobrando.</strong> Um domínio com <C>salt</C>, ou
            sem <C>verifyingContract</C>, tem uma string do tipo do domínio diferente.
          </Item>
          <Item>
            <strong>Ordem ou tipos dos campos diferentes da struct em Solidity.</strong> A string
            do tipo precisa bater com o type hash do contrato caractere por caractere.
          </Item>
          <Item>
            <strong>Nonce já usado ou deadline vencido.</strong> Os hashes podem estar certos e a
            chamada ainda assim reverter.
          </Item>
        </List>
        <P>
          Quando o digest bate, o problema está na própria assinatura. Você pode{" "}
          <ToolLink id="ecdsa-signature" locale="pt-BR">dividir uma assinatura em r, s, v</ToolLink>{" "}
          para conferir as partes, ou calcular um type hash isoladamente com a ferramenta de{" "}
          <ToolLink id="keccak-hash" locale="pt-BR">hash Keccak-256</ToolLink>.
        </P>
      </Section>

      <Section title="Calcule no código">
        <P>O viem recebe as mesmas quatro partes que a ferramenta:</P>
        <Pre label="TypeScript (viem)">{`
import { hashTypedData } from "viem";

const digest = hashTypedData({ domain, types, primaryType: "Permit", message });
`}</Pre>
        <P>
          No ethers v6, <C>TypedDataEncoder.hash(domain, types, value)</C> retorna o digest. Passe
          os types sem o <C>EIP712Domain</C>: o ethers monta o tipo do domínio a partir do objeto
          domain e descobre o tipo primário sozinho.
        </P>
        <Pre label="TypeScript (ethers v6)">{`
import { TypedDataEncoder } from "ethers";

const digest = TypedDataEncoder.hash(domain, { Permit: types.Permit }, message);
`}</Pre>
        <P>
          On-chain, o contrato <C>EIP712</C> da OpenZeppelin monta o domínio a partir de{" "}
          <C>name</C>, <C>version</C>, do chain id atual e de <C>address(this)</C>, e{" "}
          <C>_hashTypedDataV4(structHash)</C> retorna o digest:
        </P>
        <Pre label="Solidity (OpenZeppelin)">{`
bytes32 digest = _hashTypedDataV4(keccak256(abi.encode(
    keccak256("Mail(address to,string contents)"),
    mailTo,
    keccak256(bytes(mailContents))
)));
address signer = ECDSA.recover(digest, signature);
`}</Pre>
        <P>
          Mais ferramentas para assinaturas e contratos estão nas{" "}
          <PageLink href="/?category=web3" locale="pt-BR">ferramentas para desenvolvedores Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como calculo um digest EIP-712 para signTypedData?",
      answer:
        "Cole o domain, os types, a message e o tipo primário do payload de signTypedData na calculadora acima e clique em Calcular hash. O digest é o keccak256 de 0x1901, do domain separator e do struct hash da mensagem; no código, o hashTypedData do viem ou o TypedDataEncoder.hash do ethers retornam o mesmo valor.",
    },
    {
      question: "O que é o domain separator da EIP-712?",
      answer:
        "É o hashStruct da struct EIP712Domain: nome do app, versão, chain id, contrato verificador e um salt opcional. Ele amarra a assinatura a um contrato em uma rede, para que ela não possa ser reutilizada em outro lugar. Os contratos costumam expô-lo como DOMAIN_SEPARATOR().",
    },
    {
      question: "Por que minha assinatura EIP-712 não verifica on-chain?",
      answer:
        "Geralmente o domínio é diferente do usado pelo contrato: chainId errado, endereço da implementação em vez do proxy, string de name ou version diferente, ou um campo do domínio sobrando ou faltando. Se o domain separator bater, compare a string do tipo e o struct hash, e depois confira o nonce e o deadline.",
    },
    {
      question: "O que significa o prefixo 0x1901?",
      answer:
        "0x19 é o prefixo da ERC-191 que impede que os dados assinados sejam uma transação Ethereum válida, e 0x01 é o byte de versão para dados estruturados, indicando que os próximos 32 bytes são o domain separator. Em seguida vem o struct hash da mensagem.",
    },
    {
      question: "Quais campos do EIP712Domain são obrigatórios?",
      answer:
        "Nenhum individualmente: a especificação permite que cada protocolo inclua apenas os campos que fazem sentido para ele, entre name, version, chainId, verifyingContract e salt. O que importa é que o signatário e o contrato usem exatamente o mesmo conjunto, na mesma ordem.",
    },
    {
      question: "Como structs aninhadas e arrays entram no hash da EIP-712?",
      answer:
        "Um campo de struct aninhada é codificado como o hashStruct dessa struct, e a definição dela é acrescentada à string do tipo da struct pai, ordenada por nome. Um array é codificado como o keccak256 da concatenação das codificações dos seus elementos, e valores string e bytes como o keccak256 do seu conteúdo.",
    },
  ],
};
