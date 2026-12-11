import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// As chaves, chaves públicas, hashes e endereços abaixo seguem
// src/tools/__tests__/private-key-to-address-guide.test.tsx; as mensagens de erro são as que
// a ferramenta mostra em pt-BR. A única chave desta página é a chave de demonstração 1, uma
// chave trivialmente adivinhável que nunca deve guardar fundos.
const testKey = "0x0000000000000000000000000000000000000000000000000000000000000001";
const testAddress = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";

export const guide: ToolGuide = {
  heading: "Chave privada para endereço Ethereum",
  features: [
    "Deriva o endereço Ethereum com checksum de uma chave privada secp256k1",
    "Aceita 64 caracteres hex, com ou sem o prefixo 0x",
    "Campo da chave mascarado",
    "Gera uma chave aleatória de 32 bytes com crypto.getRandomValues",
    "Explica erros de formato e chaves fora do intervalo",
    "Roda no navegador sem nenhuma requisição de rede",
  ],
  body: (
    <>
      <Section title="Obtenha o endereço de uma chave privada">
        <P>
          Cole uma chave privada em <strong>Chave privada (hex)</strong> e clique em{" "}
          <strong>Converter em endereço</strong>. O endereço aparece em{" "}
          <strong>Endereço público</strong>, no formato com checksum EIP-55 e com um botão de
          copiar. O campo da chave é um campo de senha, então a chave fica mascarada na tela.
        </P>
        <P>
          <strong>Gerar aleatória</strong> preenche o campo com 32 bytes aleatórios do{" "}
          <C>crypto.getRandomValues</C> do navegador. Ele não faz a conversão: clique em{" "}
          <strong>Converter em endereço</strong> para ver o endereço. <strong>Redefinir</strong>{" "}
          limpa a chave e o resultado.
        </P>
        <P>
          Teste com a chave de demonstração 1, a menor chave privada válida. É uma chave de
          demonstração trivialmente adivinhável: qualquer pessoa pode assinar com ela, e bots
          esvaziam em segundos qualquer fundo enviado para o endereço dela, então ela nunca deve
          guardar fundos. Use-a só para aprender e testar.
        </P>
        <Pre label="Chave de demonstração 1 (nunca envie fundos para ela)">{`
Private key  ${testKey}
Address      ${testAddress}
`}</Pre>
      </Section>

      <Section title="Como o endereço é derivado">
        <P>
          Uma chave privada Ethereum é um número de 256 bits <C>k</C> com <C>1 ≤ k &lt; n</C>, em
          que <C>n</C> é a ordem da curva{" "}
          <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext> (SEC 2). O endereço sai em
          três passos:
        </P>
        <List ordered>
          <Item>
            <strong>Chave pública.</strong> Multiplique o ponto gerador da curva por <C>k</C>. O
            resultado é um ponto (x, y), normalmente escrito sem compressão como <C>0x04</C>{" "}
            seguido do x de 32 bytes e do y de 32 bytes.
          </Item>
          <Item>
            <strong>Hash.</strong> Calcule o Keccak-256 dos 64 bytes de x e y, sem o prefixo{" "}
            <C>0x04</C>.
          </Item>
          <Item>
            <strong>Endereço.</strong> Fique com os últimos 20 bytes do hash e escreva-os com o{" "}
            <ToolLink id="address-checksum" locale="pt-BR">
              checksum EIP-55
            </ToolLink>
            .
          </Item>
        </List>
        <Pre label="Chave 1 passo a passo">{`
public key  0x04 79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798
                 483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8
keccak256   0xc0a6c424ac7157ae408398df 7e5f4552091a69125d5dfcb7b8c2659029395bdf
address     ${testAddress}
`}</Pre>
        <P>
          Com <C>k = 1</C>, a chave pública é o próprio ponto gerador, e é por isso que a
          coordenada x dela, <C>79be667e...</C>, aparece na especificação da secp256k1.
        </P>
        <P>
          Cada passo é de mão única. Dá para ir da chave ao endereço, mas não voltar: um endereço
          não revela nem a chave pública (até a conta assinar alguma coisa) nem a chave privada. A
          ferramenta faz os três passos com o <C>privateKeyToAddress</C> do viem.
        </P>
      </Section>

      <Section title="O que a ferramenta aceita e os erros que mostra">
        <Table
          head={["Entrada", "Resultado"]}
          rows={[
            ["64 caracteres hex, com ou sem 0x, com dígitos em minúsculas ou maiúsculas", "O endereço"],
            ["Campo vazio", <C key="e">Erro: Digite uma chave privada</C>],
            [
              "Comprimento errado, um caractere que não é hex, um prefixo 0X maiúsculo ou um espaço no início",
              <C key="e">
                Erro: Formato de chave privada inválido. Deve ter 64 caracteres hex (com ou sem
                prefixo 0x)
              </C>,
            ],
            ["Zero, ou um número igual ou maior que a ordem n da curva", "O erro de intervalo da biblioteca, abaixo"],
          ]}
        />
        <P>
          Nem toda string hex de 64 caracteres é uma chave. Tudo zero, ou qualquer valor de{" "}
          <C>n</C> até <C>0xff...ff</C>, é rejeitado com o erro da biblioteca secp256k1 usada por
          baixo, que mostra n em decimal:
        </P>
        <Pre label="Chave 0x00...00">{`
Erro: expected valid private key: 1 <= n < 115792089237316195423570985008687907852837564279074904382605163141518161494337, got 0
`}</Pre>
        <P>
          Em hex, n é{" "}
          <C>0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141</C>. Um valor
          aleatório de 32 bytes cai fora do intervalo com probabilidade de cerca de 1 em 2
          <sup>128</sup>, então na prática só valores feitos à mão caem nesse erro.
        </P>
        <SubSection title="O que ela não aceita">
          <P>
            A ferramenta só aceita uma chave bruta. Uma seed phrase passa antes pela derivação
            BIP-32; para isso, use o{" "}
            <ToolLink id="multi-chain-address-deriver" locale="pt-BR">
              Derivador de endereços multi-chain
            </ToolLink>
            . Arquivos JSON de keystore criptografados, chaves WIF do Bitcoin e chaves estendidas
            (<C>xprv</C>) não são suportados, e a ferramenta mostra só o endereço, não a chave
            pública.
          </P>
        </SubSection>
      </Section>

      <Section title="Segurança da chave privada">
        <List>
          <Item>
            Quem tem a chave controla a conta em todas as redes EVM. Não existe redefinição nem
            central de suporte.
          </Item>
          <Item>
            Nunca cole uma chave que guarda fundos reais em um site que você não auditou, incluindo
            este. A ferramenta roda no seu navegador e não envia nada, mas extensões do navegador,
            gerenciadores de área de transferência e malware conseguem ler o que você cola.
          </Item>
          <Item>
            Para uma chave real, derive o endereço offline: em código, com uma biblioteca como o
            viem, em uma máquina de sua confiança, com a chave lida do ambiente em vez de escrita
            no código-fonte.
          </Item>
          <Item>
            Uma chave digitada em uma página web, em um chat, em uma captura de tela ou em um
            commit do git deve ser tratada como vazada: mova os fundos para uma conta nova.
          </Item>
          <Item>
            Chaves de <strong>Gerar aleatória</strong> servem para contas de teste, mas só existem
            nesta página; nada as salva.
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { privateKeyToAddress } from "viem/accounts";

const key = process.env.PRIVATE_KEY as \`0x\${string}\`;
console.log(privateKeyToAddress(key));
`}</Pre>
      </Section>

      <Section title="Privacidade e ferramentas relacionadas">
        <P>
          A derivação roda inteiramente no seu navegador. A ferramenta não faz nenhuma requisição
          de rede, não armazena a chave e não consulta o endereço em nenhuma rede.
        </P>
        <P>
          Para assinar e verificar mensagens com uma conta de teste, veja o{" "}
          <ToolLink id="signature-verifier" locale="pt-BR">
            Verificador de assinatura
          </ToolLink>
          . Para criar uma seed phrase de teste, use o{" "}
          <ToolLink id="mnemonic-generator" locale="pt-BR">
            gerador de mnemônico BIP39
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como obtenho um endereço Ethereum a partir de uma chave privada?",
      answer:
        "Calcule a chave pública secp256k1 da chave privada, aplique Keccak-256 aos 64 bytes dela e fique com os últimos 20 bytes. A ferramenta faz isso quando você cola uma chave hex de 64 caracteres e clica em Converter em endereço, e escreve o resultado no formato com checksum EIP-55.",
    },
    {
      question: "É seguro colar minha chave privada nesta ferramenta?",
      answer:
        "A ferramenta roda no seu navegador e não faz nenhuma requisição de rede, mas mesmo assim você nunca deve colar uma chave que guarda fundos reais em nenhum site que não auditou. Use chaves de teste aqui e derive endereços reais offline, com uma biblioteca, em uma máquina de confiança.",
    },
    {
      question: "Por que minha chave privada é rejeitada?",
      answer:
        "A ferramenta espera exatamente 64 caracteres hex, com um prefixo 0x opcional em minúsculas e sem espaços. Uma chave só de zeros ou um valor igual ou maior que a ordem da curva secp256k1 também é rejeitado, porque não é uma chave privada válida.",
    },
    {
      question: "Consigo recuperar a chave privada a partir de um endereço?",
      answer:
        "Não. O endereço é o fim de uma cadeia de passos de mão única: a multiplicação na curva elíptica e um hash Keccak-256. Nenhum dos dois pode ser revertido na prática.",
    },
  ],
};
