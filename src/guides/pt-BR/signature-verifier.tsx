import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every message, signature, hash and address below is asserted in
// src/tools/__tests__/signature-verifier-guide.test.tsx against the tool and viem.
// The signatures come from the demo private key 1, a trivially guessable key that
// must never hold funds.
const signature =
  "0x354908c96f41d48ce7dfd52a7befccd1e9ec675d68c8ca07e0dd0f682d698b3227e14e5f33acdd60c6862f9a939209250ce07a010b6f1b18ec290741a74380261b";
const signer = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";

export const guide: ToolGuide = {
  heading: "Verificador de assinaturas Ethereum (personal_sign)",
  features: [
    "Recupera o endereço do signatário de uma assinatura de mensagem personal_sign da EIP-191",
    "Comparação opcional com um endereço de signatário esperado",
    "Aceita assinaturas de 65 bytes com v igual a 27/28 ou 0/1, e assinaturas compactas EIP-2098 de 64 bytes",
    "Mensagens de erro claras para assinaturas malformadas e endereços esperados inválidos",
    "Mensagens de várias linhas, como o texto do Sign-In with Ethereum",
    "Roda no navegador com o recoverMessageAddress do viem, sem requisição de rede",
  ],
  body: (
    <>
      <Section title="Verifique uma mensagem assinada">
        <P>
          Cole o texto exato que foi assinado em <strong>Mensagem original</strong> e a assinatura
          em <strong>Assinatura (65 ou 64 bytes em hex)</strong>, e clique em{" "}
          <strong>Verificar assinatura</strong>. A ferramenta recupera o endereço que gerou a
          assinatura e o mostra em <strong>Endereço do signatário recuperado</strong>.
        </P>
        <P>
          Se você também preencher <strong>Endereço esperado do signatário (opcional)</strong>, a
          ferramenta confere se ele é um endereço válido, compara os dois ignorando maiúsculas e
          minúsculas e mostra <strong>A assinatura corresponde ao endereço esperado</strong> ou{" "}
          <strong>A assinatura não corresponde ao endereço esperado</strong>. Os resultados só
          mudam quando você clica no botão de novo; <strong>Redefinir</strong> limpa todos os
          campos.
        </P>
        <P>
          Experimente com uma assinatura feita pela chave privada de demonstração{" "}
          <C>0x0000000000000000000000000000000000000000000000000000000000000001</C>. É uma chave de
          demonstração trivial de adivinhar, com a qual qualquer pessoa pode assinar, então o
          endereço dela nunca deve guardar fundos:
        </P>
        <Pre label="Exemplo">{`
Message    Hello, Ethereum!
Signature  ${signature}
Recovered  ${signer}
`}</Pre>
      </Section>

      <Section title="O que é assinado: personal_sign da EIP-191">
        <P>
          A ferramenta verifica assinaturas feitas com <C>personal_sign</C> (no viem,{" "}
          <C>signMessage</C>; no ethers, <C>signer.signMessage</C>). Elas seguem a versão{" "}
          <C>0x45</C> da <Ext href="https://eips.ethereum.org/EIPS/eip-191">EIP-191</Ext>: a
          carteira não assina o seu texto diretamente, e sim o hash Keccak-256 de uma versão dele
          com um prefixo.
        </P>
        <Pre label="EIP-191 versão 0x45">{`
hash = keccak256("\\x19Ethereum Signed Message:\\n" + len(message) + message)

"Hello, Ethereum!" is 16 bytes, so the wallet hashes
"\\x19Ethereum Signed Message:\\n16Hello, Ethereum!"
= 0x5b001f2ad81fe86899545b51f8ecd1ca08674437d5c4748e1b70ba5dcf85ed86
`}</Pre>
        <P>
          O comprimento é o número de bytes UTF-8, escrito em decimal. O prefixo impede que uma
          mensagem assinada seja, em algum momento, uma transação válida. A partir do hash e da
          assinatura, a recuperação ECDSA na curva{" "}
          <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext> dá a chave pública e, a
          partir dela, o endereço.
        </P>
        <SubSection title="A recuperação sempre retorna um endereço">
          <P>
            A recuperação ECDSA não falha quando a mensagem está errada; ela retorna outro
            endereço. Um espaço no final ou uma letra minúscula já bastam:
          </P>
          <Table
            head={["Mensagem", "Endereço recuperado"]}
            rows={[
              [<C key="m">Hello, Ethereum!</C>, <C key="a">{signer}</C>],
              [
                <span key="m">
                  <C>Hello, Ethereum! </C> (espaço no final)
                </span>,
                <C key="a">0x25C6C2A50462F648F52bc009474461E52426076c</C>,
              ],
              [<C key="m">Hello, ethereum!</C>, <C key="a">0x569947D1d6f2EF93fEb899AcF9EC4FBf27e3d41e</C>],
            ]}
          />
          <P>
            Por isso, um endereço recuperado sozinho não prova nada. Sempre preencha o endereço
            esperado, ou compare você mesmo o resultado com a conta que você espera.
          </P>
        </SubSection>
      </Section>

      <Section title="Formatos aceitos e mensagens de erro">
        <List>
          <Item>
            <strong>Assinatura:</strong> 65 bytes como 130 caracteres hex, r, depois s, depois v.
            v pode ser 27/28 (<C>1b</C>/<C>1c</C>) ou 0/1. Uma assinatura com s alto é aceita e
            recupera o mesmo signatário, embora muitos contratos a rejeitem. O prefixo <C>0x</C> é
            opcional, e espaços ou quebras de linha em volta da assinatura são ignorados.
          </Item>
          <Item>
            <strong>Assinaturas compactas:</strong> 64 bytes (128 caracteres hex) são lidos como
            uma assinatura compacta{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-2098">EIP-2098</Ext>, r seguido de{" "}
            <C>yParityAndS</C>, em que o bit mais alto da segunda palavra é a paridade y. Abaixo do
            endereço recuperado, a ferramenta observa{" "}
            <C>Lida como assinatura compacta EIP-2098 de 64 bytes: a paridade Y vem do bit mais
            alto dos 32 bytes seguintes.</C> <C>Hello World!</C> assinado pela chave de
            demonstração tem a forma compacta{" "}
            <C>0x7b994b87f3ce1d0be4082d5303642836b33df8ffcd3e112342792f99a1dd05c4d6bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157</C>{" "}
            e recupera <C>{signer}</C>.
          </Item>
          <Item>
            <strong>Endereço esperado:</strong> precisa ser um endereço válido. Minúsculas
            funcionam, mas um endereço com maiúsculas e minúsculas misturadas e checksum EIP-55
            quebrado, ou qualquer outro texto inválido, é rejeitado com{" "}
            <C>O endereço do signatário esperado não é um endereço válido. Use 0x mais 40
            caracteres hex; com maiúsculas e minúsculas misturadas, o checksum EIP-55 precisa estar
            correto.</C>
          </Item>
        </List>
        <P>Qualquer outra coisa mostra um erro em vez de um resultado:</P>
        <Table
          head={["Entrada", "Erro"]}
          rows={[
            ["Mensagem vazia", <C key="e">Digite a mensagem que foi assinada.</C>],
            ["Assinatura vazia", <C key="e">Digite a assinatura.</C>],
            [<C key="i">0x1234zz</C>, <C key="e">A assinatura não é uma string hexadecimal.</C>],
            [
              <C key="i">0x1234</C>,
              <C key="e">
                A assinatura deve ter 65 bytes (130 caracteres hex) ou ser uma assinatura compacta
                EIP-2098 de 64 bytes (128 caracteres hex), mas tem 4 caracteres hex.
              </C>,
            ],
            [
              "v = 37 (um valor de transação EIP-155)",
              <C key="e">Valor de v não suportado 37: uma assinatura de mensagem usa 27 ou 28 (ou 0 ou 1).</C>,
            ],
            [
              "r ou s fora da ordem da curva",
              <span key="e">
                <C>Não foi possível recuperar um signatário:</C> seguido do motivo
              </span>,
            ],
          ]}
        />
        <P>
          Para ver as partes de uma assinatura, o{" "}
          <ToolLink id="ecdsa-signature" locale="pt-BR">analisador de assinaturas ECDSA</ToolLink>{" "}
          a divide em r, s e v.
        </P>
        <SubSection title="Mensagens são sempre texto">
          <P>
            O campo da mensagem entra no hash como texto UTF-8, byte por byte, incluindo as
            quebras de linha. Uma mensagem como <C>0x1234</C> são os seis caracteres, não dois
            bytes. Se o app assinou bytes crus (<C>signMessage({"{ message: { raw } }"})</C> do
            viem), a ferramenta recupera outro endereço: para os bytes <C>0x1234</C> assinados pela
            chave de demonstração, ela mostra{" "}
            <C>0x5D745e956Aa13B04AFdF1C385d720dBC0363AEde</C>.
          </P>
        </SubSection>
      </Section>

      <Section title="O que esta ferramenta não verifica">
        <List>
          <Item>
            <strong>Dados tipados EIP-712</strong> (<C>eth_signTypedData_v4</C>, permits, ordens).
            O hash é montado de outro jeito; calcule-o com a{" "}
            <ToolLink id="eip712-hasher" locale="pt-BR">calculadora de hash EIP-712</ToolLink>.
          </Item>
          <Item>
            <strong>Assinaturas sobre um hash cru de 32 bytes</strong> sem o prefixo da EIP-191.
          </Item>
          <Item>
            <strong>Carteiras de smart contract</strong> como a Safe. Elas são verificadas
            on-chain com o <C>isValidSignature</C> da{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1271">EIP-1271</Ext>, o que exige uma
            chamada RPC. Esta ferramenta funciona offline, então a assinatura de uma carteira de
            contrato não vai recuperar o endereço da carteira.
          </Item>
          <Item>
            <strong>Regras do Sign-In with Ethereum.</strong> Uma mensagem SIWE é texto comum de{" "}
            <C>personal_sign</C>, então a ferramenta consegue recuperar o signatário se você colar
            a mensagem inteira com as quebras de linha, mas ela não verifica o domínio, o nonce nem
            a expiração.
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { recoverMessageAddress, verifyMessage } from "viem";

const signer = await recoverMessageAddress({ message, signature });
const ok = await verifyMessage({ address, message, signature }); // EOA only
`}</Pre>
      </Section>

      <Section title="Privacidade">
        <P>
          A recuperação roda no seu navegador com o <C>recoverMessageAddress</C> do viem. A
          ferramenta não faz nenhuma requisição de rede e não armazena nada. Uma assinatura revela
          a chave pública do signatário, mas não a chave privada, então verificar uma aqui não
          expõe nada secreto.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como verifico uma mensagem assinada no Ethereum?",
      answer:
        "Cole a mensagem exata e a assinatura de 65 bytes (ou uma compacta EIP-2098 de 64 bytes), adicione o endereço que você espera e clique em Verificar assinatura. A ferramenta recupera o signatário a partir do hash personal_sign da EIP-191 e diz se ele corresponde ao endereço esperado.",
    },
    {
      question: "Por que o endereço recuperado não corresponde?",
      answer:
        "Na maioria das vezes a mensagem difere em um caractere, um espaço ou uma quebra de linha, o que faz a recuperação retornar outro endereço. Outras causas são uma assinatura sobre dados tipados EIP-712 ou bytes crus, ou uma carteira de smart contract, e esta ferramenta não verifica nenhum desses casos.",
    },
    {
      question: "Quais formatos de assinatura o verificador aceita?",
      answer:
        "Uma assinatura r, s, v de 65 bytes com v igual a 27, 28, 0 ou 1, ou uma assinatura compacta EIP-2098 de 64 bytes. O prefixo 0x é opcional e os espaços em volta são ignorados. Qualquer outro comprimento, um caractere que não seja hex ou outro valor de v mostra um erro que diz o que está errado.",
    },
    {
      question: "Esta ferramenta consegue verificar assinaturas EIP-712 ou de carteiras de smart contract?",
      answer:
        "Não. Ela só lida com assinaturas personal_sign (EIP-191) de contas comuns. Dados tipados usam outro hash, e carteiras de contrato são verificadas on-chain por meio da EIP-1271.",
    },
  ],
};
