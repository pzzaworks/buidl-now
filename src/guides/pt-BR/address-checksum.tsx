import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every address, hash and message below is asserted in
// src/tools/__tests__/address-checksum-guide.test.tsx against the tool itself and
// viem. The test vectors come from EIP-55, https://eips.ethereum.org/EIPS/eip-55
const vectors = [
  ["Tudo maiúsculo", "0x52908400098527886E0F7030069857D2E4169EE7"],
  ["Tudo maiúsculo", "0x8617E340B3D01FA5F11F306F4090FD50E238070D"],
  ["Tudo minúsculo", "0xde709f2102306220921060314715629080e2fb77"],
  ["Tudo minúsculo", "0x27b1fdb04752bbc536007a920d24acb045561c26"],
  ["Misto", "0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed"],
  ["Misto", "0xfB6916095ca1df60bB79Ce92cE3Ea74c37c5d359"],
  ["Misto", "0xdbF03B407c01E7cD3CBea99509d93f8DDDC8C6FB"],
  ["Misto", "0xD1220A0cf47c7B9Be7A2E6BA89F429762e7b9aDb"],
].map(([kind, address]) => [kind, <C key="a">{address}</C>]);

export const guide: ToolGuide = {
  heading: "Conversor de checksum de endereço EIP-55",
  features: [
    "Converte qualquer endereço Ethereum válido para a forma com checksum EIP-55 em maiúsculas e minúsculas",
    "Informa se o endereço colado já estava com o checksum correto",
    "Sinaliza um endereço com maiúsculas e minúsculas misturadas cujo checksum está errado, sinal de erro de digitação",
    "Aceita entrada em minúsculas, maiúsculas ou misturada, removendo os espaços ao redor",
    "Rejeita entrada que não seja 0x mais 40 caracteres hex",
    "Botão de copiar no resultado com checksum",
    "Roda no navegador com o getAddress do viem, sem requisição de rede",
  ],
  body: (
    <>
      <Section title="Aplique o checksum a um endereço Ethereum">
        <P>
          Cole um endereço em <strong>Endereço Ethereum</strong> e clique em{" "}
          <strong>Converter para checksum</strong>. A ferramenta responde com uma de quatro
          mensagens:
        </P>
        <List>
          <Item>
            <strong>Já está no formato de checksum correto (EIP-55)</strong>: o que você colou é
            exatamente a forma com checksum, caractere por caractere.
          </Item>
          <Item>
            <strong>Convertido para o formato de checksum (EIP-55)</strong>: você colou um
            endereço todo em minúsculas ou todo em maiúsculas, que não carrega checksum. A forma
            com checksum aparece em <strong>Endereço com checksum (EIP-55)</strong> com um botão
            de copiar.
          </Item>
          <Item>
            <strong>Checksum inválido: as maiúsculas e minúsculas não correspondem ao EIP-55</strong>:
            você colou um endereço com maiúsculas e minúsculas misturadas, mas essa combinação não
            é a forma EIP-55. A ferramenta ainda mostra a forma EIP-55 dos caracteres digitados,
            com um aviso para confirmar o endereço antes de usá-lo.
          </Item>
          <Item>
            <strong>Endereço Ethereum inválido</strong>: a entrada não é <C>0x</C> seguido de
            exatamente 40 caracteres hex.
          </Item>
        </List>
        <P>
          Espaços e quebras de linha ao redor do endereço são removidos. Fora isso, a entrada
          precisa ser um <C>0x</C> minúsculo seguido dos 40 caracteres hex: um prefixo ausente, um{" "}
          <C>0X</C> maiúsculo, um endereço truncado ou um nome ENS como <C>vitalik.eth</C>, todos
          resultam em <strong>Endereço Ethereum inválido</strong>. Editar o campo limpa o
          resultado anterior, e <strong>Redefinir</strong> esvazia tudo.
        </P>
      </Section>

      <Section title="Como ler o resultado: sem checksum versus checksum errado">
        <P>
          As três entradas abaixo são os mesmos 20 bytes, e todas mostram{" "}
          <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C> como forma EIP-55. É a mensagem que
          as diferencia:
        </P>
        <Table
          head={["Entrada", "Mensagem"]}
          rows={[
            [<C key="i">0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed</C>, "Convertido para o formato de checksum (EIP-55)"],
            [<C key="i">0x5AAEB6053F3E94C9B9A09F33669435E7EF1BEAED</C>, "Convertido para o formato de checksum (EIP-55)"],
            [<C key="i">0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAeD</C>, "Checksum inválido: as maiúsculas e minúsculas não correspondem ao EIP-55"],
          ]}
        />
        <P>
          As duas primeiras não carregam checksum nenhum, então convertê-las é o caso normal.
          Pelo EIP-55 elas são válidas, só não estão protegidas. A terceira tem maiúsculas e
          minúsculas misturadas com a última letra invertida, que é exatamente o que um checksum
          deve detectar: o endereço pode ter um erro de digitação ou foi editado à mão. Não envie
          fundos para ele antes de confirmá-lo na fonte original, e não copie a forma EIP-55
          mostrada abaixo do aviso como correção, já que ela apenas ajusta as maiúsculas e
          minúsculas dos caracteres que você digitou.
        </P>
      </Section>

      <Section title="Como o EIP-55 funciona">
        <P>
          O <Ext href="https://eips.ethereum.org/EIPS/eip-55">EIP-55</Ext> esconde um checksum
          nas maiúsculas e minúsculas do endereço hex, então o endereço mantém o mesmo tamanho e
          continua compatível com softwares que ignoram maiúsculas e minúsculas:
        </P>
        <List ordered>
          <Item>Escreva os 40 caracteres hex em minúsculas, sem o <C>0x</C>.</Item>
          <Item>Gere o hash desse texto (os caracteres ASCII, não os 20 bytes) com Keccak-256.</Item>
          <Item>
            Para cada posição, se o caractere do endereço for uma letra de <C>a</C> a <C>f</C> e
            o nibble do hash na mesma posição for 8 ou maior, escreva a letra em maiúscula.
            Dígitos nunca mudam.
          </Item>
        </List>
        <P>Para o vetor de teste do EIP <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C>:</P>
        <Pre label="Primeiros 10 caracteres">{`
lowercase   5 a a e b 6 0 5 3 f ...
hash nibble d 3 8 5 6 5 0 c e 8 ...   keccak256 = 0xd385650ce8fd...
result      5 a A e b 6 0 5 3 F ...
`}</Pre>
        <P>
          Em média um endereço tem 15 letras, ou seja, 15 bits de verificação. O EIP estima em
          0,0247% a chance de um endereço digitado errado ainda passar. Como só as letras carregam
          a verificação, um endereço cujo hash por acaso resulte em letras todas minúsculas ou
          todas maiúsculas continua com o checksum correto; os próprios vetores do EIP incluem
          esses casos, e a ferramenta informa todos eles como já estando com checksum:
        </P>
        <Table head={["Tipo", "Vetor de teste do EIP-55"]} rows={vectors} />
      </Section>

      <Section title="Erros comuns">
        <List>
          <Item>
            <strong>Achar que minúsculas estão erradas.</strong> Um endereço todo em minúsculas é
            válido; ele só não tem checksum para protegê-lo. Convertê-lo adiciona essa proteção
            para quem for copiá-lo depois.
          </Item>
          <Item>
            <strong>Supor que maiúsculas e minúsculas fazem parte do endereço.</strong> O checksum
            não muda nada na chain. <C>0x5aaeb6...</C> e <C>0x5aAeb6...</C> são a mesma conta.
          </Item>
          <Item>
            <strong>Colar um endereço fixo no código Solidity.</strong> O compilador rejeita um
            literal de endereço que não esteja na forma com checksum, então converta-o aqui
            primeiro.
          </Item>
          <Item>
            <strong>Usar a chamada de biblioteca errada para validar.</strong> No viem,{" "}
            <C>isAddress</C> é estrito por padrão e retorna false para um checksum misto quebrado,
            enquanto <C>getAddress</C> retorna silenciosamente a forma corrigida. Esta ferramenta
            compara sua entrada com o <C>getAddress</C> e sinaliza a diferença. No ethers v6,{" "}
            <C>getAddress</C> lança um erro para uma entrada com maiúsculas e minúsculas
            misturadas e checksum errado.
          </Item>
          <Item>
            <strong>Checksums específicos de chain.</strong> Algumas redes usam o{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1191">EIP-1191</Ext>, que mistura o
            chain id no hash. Esta ferramenta calcula apenas o EIP-55 puro.
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { getAddress, isAddress } from "viem";

isAddress("0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAeD"); // false: bad checksum
getAddress("0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed");
// "0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed"
`}</Pre>
      </Section>

      <Section title="Privacidade e ferramentas relacionadas">
        <P>
          A conversão roda no seu navegador com o <C>getAddress</C> do viem. A ferramenta não faz
          nenhuma requisição de rede e não armazena o que você cola, então ela nunca verifica se
          um endereço existe ou tem fundos.
        </P>
        <P>
          Para calcular o hash Keccak-256 você mesmo, use a ferramenta{" "}
          <ToolLink id="keccak-hash" locale="pt-BR">Hash Keccak-256</ToolLink>. Para obter o
          endereço que pertence a uma chave, use{" "}
          <ToolLink id="private-key-to-address" locale="pt-BR">chave privada para endereço</ToolLink>
          ; para transformar um nome ENS em endereço, use o{" "}
          <ToolLink id="ens-resolver" locale="pt-BR">resolvedor ENS</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "O que é um endereço com checksum EIP-55?",
      answer:
        "É um endereço Ethereum escrito com maiúsculas e minúsculas misturadas, em que a caixa de cada letra codifica um checksum. Uma letra fica maiúscula quando o nibble correspondente do hash Keccak-256 do endereço em minúsculas é 8 ou maior. As carteiras usam isso para detectar erros de digitação antes de uma transferência.",
    },
    {
      question: "Como verifico se um endereço Ethereum tem um checksum válido?",
      answer:
        "Cole-o na ferramenta e clique em Converter para checksum. Já está no formato de checksum correto significa que as maiúsculas e minúsculas estão certas. Checksum inválido significa que um endereço misto tem as maiúsculas e minúsculas erradas, então confirme-o na fonte. Convertido para o formato de checksum significa que a entrada estava toda em minúsculas ou toda em maiúsculas e não tinha checksum para verificar.",
    },
    {
      question: "Um endereço Ethereum em minúsculas é válido?",
      answer:
        "Sim. As formas em minúsculas e com checksum apontam para a mesma conta. A forma em minúsculas simplesmente não carrega checksum, então um erro de digitação nela não pode ser detectado. A ferramenta a converte para a forma com checksum.",
    },
    {
      question: "Por que meu endereço aparece como inválido?",
      answer:
        "A ferramenta precisa de um prefixo 0x minúsculo seguido de exatamente 40 caracteres hex. Espaços ao redor do endereço são removidos, mas um prefixo ausente ou um 0X maiúsculo, um endereço encurtado ou um nome ENS são rejeitados.",
    },
  ],
};
