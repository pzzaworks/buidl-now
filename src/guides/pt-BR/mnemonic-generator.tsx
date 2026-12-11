import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Mnemonics, seeds, valid-last-word counts and addresses on this page are asserted
// in src/lib/__tests__/bip39.test.ts against the BIP39 reference test vectors.
const allZeroPhrase =
  "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";

export const guide: ToolGuide = {
  heading: "Gerador e validador de mnemônicas BIP39",
  features: [
    "Gere mnemônicas BIP39 de 12, 15, 18, 21 ou 24 palavras",
    "Entropia de crypto.getRandomValues",
    "Lista completa de 2048 palavras BIP39 em inglês",
    "Valide a contagem de palavras, palavras desconhecidas e o checksum SHA-256",
  ],
  body: (
    <>
      <Section title="Gere ou valide uma mnemônica BIP39">
        <P>
          A ferramenta tem dois modos. <strong>Gerar</strong> obtém entropia aleatória nova com o{" "}
          <C>crypto.getRandomValues</C> do navegador e a codifica como uma frase de 12, 15, 18,
          21 ou 24 palavras da lista oficial de 2048 palavras em inglês.{" "}
          <strong>Validar</strong> verifica uma frase que você cola e diz exatamente o que há de
          errado com ela:
        </P>
        <List>
          <Item>
            <strong>Contagem de palavras</strong>: o BIP39 só define 12, 15, 18, 21 e 24
            palavras, então uma frase de 13 palavras é rejeitada antes de qualquer outra coisa.
          </Item>
          <Item>
            <strong>Palavras desconhecidas</strong>: todas as palavras precisam estar na lista em
            inglês. Um erro de digitação como <C>yelow</C> é informado pelo nome.
          </Item>
          <Item>
            <strong>Checksum</strong>: quando todas as palavras existem, a ferramenta recalcula o
            checksum SHA-256. Trocar as duas últimas palavras de{" "}
            <C>legal winner thank year wave sausage worth useful legal winner thank yellow</C>{" "}
            deixa só palavras reais, mas falha nesta verificação.
          </Item>
        </List>
        <P>
          Maiúsculas e minúsculas, espaços extras e quebras de linha são ignorados. A frase é
          processada no seu navegador; a ferramenta não a envia nem a armazena. Mesmo assim,
          considere exposto tudo o que você digita em uma página web: use esta página para
          carteiras de teste, fixtures de desenvolvimento e aprendizado, e nunca para uma seed
          phrase que guarda fundos reais.
        </P>
      </Section>

      <Section title="Como o BIP39 funciona">
        <P>
          O{" "}
          <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki">BIP-39</Ext>{" "}
          transforma bytes aleatórios em palavras que uma pessoa consegue anotar:
        </P>
        <List ordered>
          <Item>Gere ENT bits de entropia, um múltiplo de 32 entre 128 e 256.</Item>
          <Item>
            Calcule o hash SHA-256 da entropia e pegue os primeiros ENT / 32 bits como checksum (4
            bits para entropia de 128 bits, 8 bits para 256 bits).
          </Item>
          <Item>Acrescente o checksum à entropia e divida o resultado em grupos de 11 bits.</Item>
          <Item>
            Cada grupo é um número de 0 a 2047, um índice na lista de palavras: 0 é{" "}
            <C>abandon</C>, 2047 é <C>zoo</C>.
          </Item>
        </List>
        <Table
          head={["Palavras", "Entropia (ENT)", "Checksum (CS)", "Total de bits"]}
          rows={[
            ["12", "128 bits", "4 bits", "132"],
            ["15", "160 bits", "5 bits", "165"],
            ["18", "192 bits", "6 bits", "198"],
            ["21", "224 bits", "7 bits", "231"],
            ["24", "256 bits", "8 bits", "264"],
          ]}
        />
        <P>
          O checksum fica na última palavra. Em uma frase de 12 palavras, essa palavra carrega 7
          bits de entropia e 4 bits de checksum, então, com as 11 primeiras palavras fixas,
          apenas 2<sup>7</sup> = 128 das 2048 palavras produzem uma frase válida. Em uma frase de
          24 palavras, a última palavra tem 3 bits de entropia e 8 bits de checksum, o que deixa 8
          opções válidas. É por isso que uma frase de 12 palavras escolhidas à mão quase sempre é
          inválida, e por isso o vetor de teste só com zeros termina em <C>about</C>, e não em um
          décimo segundo <C>abandon</C>:
        </P>
        <Pre label="Vetor de teste BIP39">{`
entropy:  00000000000000000000000000000000
mnemonic: ${allZeroPhrase}
`}</Pre>
        <P>
          Depois, a carteira estende a frase em uma seed com PBKDF2-HMAC-SHA512: a senha é a
          mnemônica, o salt é a string <C>mnemonic</C> seguida de uma passphrase opcional, e a
          função roda 2048 iterações para produzir uma seed de 512 bits (64 bytes). Esta página
          para na mnemônica; ela não calcula seeds nem aceita passphrase. Os resultados do
          gerador batem com os 24 vetores em inglês da implementação de referência (
          <Ext href="https://github.com/trezor/python-mnemonic/blob/master/vectors.json">
            vectors.json
          </Ext>
          ), que os testes da ferramenta verificam um a um.
        </P>
      </Section>

      <Section title="Da mnemônica aos endereços">
        <P>
          Uma mnemônica vira endereços por meio da seed e de um caminho de derivação. Para o
          Ethereum, o caminho usual é <C>m/44&apos;/60&apos;/0&apos;/0/0</C>: purpose 44 (BIP44),
          coin type 60 (Ether), conta 0, a cadeia externa 0 e o índice de endereço 0. O apóstrofo
          marca uma etapa hardened. Aumente o último número para obter o próximo endereço da
          mesma carteira.
        </P>
        <Table
          head={["Caminho", "Endereço para a frase de teste só com zeros"]}
          rows={[
            [<C key="p">m/44&apos;/60&apos;/0&apos;/0/0</C>, <C key="a">0x9858EfFD232B4033E47d90003D41EC34EcaEda94</C>],
            [<C key="p">m/44&apos;/60&apos;/0&apos;/0/1</C>, <C key="a">0x6Fac4D18c912343BF86fa7049364Dd4E424Ab9C0</C>],
          ]}
        />
        <P>
          Para{" "}
          <ToolLink id="multi-chain-address-deriver" locale="pt-BR">
            derivar endereços de uma mnemônica
          </ToolLink>
          , use o derivador de endereços multi-chain: ele recebe uma frase de 12 ou 24 palavras e
          um caminho e mostra o endereço EVM, que é o mesmo em Ethereum, BSC, Polygon, Arbitrum,
          Optimism, Avalanche e Base. Ele não verifica o checksum, então valide a frase aqui
          primeiro; uma palavra digitada errado, mas que existe, ainda gera um endereço, só que
          de outra carteira. Se você já tem uma chave privada bruta, a ferramenta{" "}
          <ToolLink id="private-key-to-address" locale="pt-BR">
            chave privada para endereço
          </ToolLink>{" "}
          pula a etapa da mnemônica.
        </P>
        <Pre label="JavaScript (viem)">{`
import { english, generateMnemonic, mnemonicToAccount } from "viem/accounts";

const phrase = generateMnemonic(english);           // 12 words, 128-bit entropy
const account = mnemonicToAccount(phrase, {
  path: "m/44'/60'/0'/0/0",
});
console.log(account.address);
`}</Pre>
      </Section>

      <Section title="Regras de segurança para seed phrases">
        <List>
          <Item>
            A seed phrase é a carteira. Qualquer pessoa que a veja pode movimentar todos os ativos
            de todos os endereços que ela deriva, em todas as redes.
          </Item>
          <Item>
            Digite apenas frases de teste em sites, inclusive neste. Gere a frase de uma carteira
            real em uma hardware wallet ou em uma máquina offline, e anote-a em papel ou metal, não
            em um app de notas ou documento na nuvem.
          </Item>
          <Item>
            Nunca compartilhe uma frase com equipes de suporte, sites de airdrop ou pop-ups do
            navegador. Nenhum serviço legítimo pede isso.
          </Item>
          <Item>
            Não invente uma frase escolhendo as palavras você mesmo. Escolhas humanas têm pouca
            entropia, e a última palavra quase nunca passaria no checksum.
          </Item>
          <Item>
            Uma frase que já foi colada em uma página web, em um chat ou em uma captura de tela
            deve ser considerada queimada: mova os fundos para uma carteira nova.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como verifico se uma seed phrase é válida?",
      answer:
        "Mude a ferramenta para Validar, cole a frase e clique em Validar mnemônica. Ela verifica se há 12, 15, 18, 21 ou 24 palavras, se cada palavra está na lista BIP39 em inglês e se o checksum SHA-256 bate. Faça isso apenas com frases de teste, nunca com uma frase que guarda fundos reais.",
    },
    {
      question: "O que é um checksum BIP39?",
      answer:
        "São os primeiros ENT/32 bits do hash SHA-256 da entropia, acrescentados antes de os bits serem divididos em palavras: 4 bits para uma frase de 12 palavras e 8 bits para uma de 24 palavras. A carteira o recalcula na importação, então a maioria dos erros de digitação e das palavras trocadas é detectada antes de você restaurar a carteira errada.",
    },
    {
      question: "Por que só algumas últimas palavras são válidas em uma frase de 12 palavras?",
      answer:
        "A última palavra guarda 7 bits de entropia e os 4 bits do checksum, e o checksum depende de toda a entropia anterior. Com as 11 primeiras palavras fixas, apenas 128 das 2048 palavras dão um checksum correspondente. Em uma frase de 24 palavras, a última palavra carrega 8 bits de checksum, então só 8 palavras servem.",
    },
    {
      question: "Qual é a diferença entre 12 e 24 palavras?",
      answer:
        "Uma frase de 12 palavras codifica 128 bits de entropia mais um checksum de 4 bits, e uma de 24 palavras codifica 256 bits mais um checksum de 8 bits. As duas estão muito além do alcance da força bruta hoje; 24 palavras dão uma margem maior, ao custo de mais palavras para guardar. O BIP39 também define 15, 18 e 21 palavras, e esta ferramenta gera os cinco tamanhos.",
    },
    {
      question: "Como converto uma mnemônica em um endereço Ethereum?",
      answer:
        "A frase vira uma seed de 512 bits com PBKDF2-HMAC-SHA512, e depois uma chave BIP32 é derivada ao longo de um caminho, geralmente m/44'/60'/0'/0/0 para o primeiro endereço Ethereum. Esta página não faz essa etapa; o derivador de endereços multi-chain deste site faz, com o mnemonicToAccount do viem.",
    },
    {
      question: "É seguro digitar a minha seed phrase online?",
      answer:
        "Não. Esta ferramenta processa a frase no seu navegador e não a envia nem a armazena, mas qualquer página web, extensão do navegador ou malware na sua máquina ainda pode ler o que você digita. Use ferramentas online apenas com frases de teste e mantenha as seed phrases reais em uma hardware wallet ou offline.",
    },
  ],
};
