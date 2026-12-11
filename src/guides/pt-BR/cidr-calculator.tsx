import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/cidr-calculator-guide.test.tsx.

const prefixRows = [
  ["/8", "255.0.0.0", "16,777,216", "16,777,214"],
  ["/16", "255.255.0.0", "65,536", "65,534"],
  ["/20", "255.255.240.0", "4,096", "4,094"],
  ["/22", "255.255.252.0", "1,024", "1,022"],
  ["/24", "255.255.255.0", "256", "254"],
  ["/26", "255.255.255.192", "64", "62"],
  ["/28", "255.255.255.240", "16", "14"],
  ["/29", "255.255.255.248", "8", "6"],
  ["/30", "255.255.255.252", "4", "2"],
  ["/31", "255.255.255.254", "2", "2 (ponto a ponto)"],
  ["/32", "255.255.255.255", "1", "1"],
].map(([prefix, mask, total, usable]) => [<C key="p">{prefix}</C>, <C key="m">{mask}</C>, total, usable]);

export const guide: ToolGuide = {
  heading: "Calculadora CIDR: intervalos, blocos e divisão de sub-redes",
  features: [
    "Converta um bloco CIDR no primeiro e no último endereço, na máscara de sub-rede e no tamanho",
    "Converta um endereço IPv4 inicial e final na menor lista possível de blocos CIDR",
    "Divida um bloco CIDR em sub-redes iguais com um prefixo mais longo, paginadas de 256 em 256",
    "Quantidade de hosts utilizáveis em cada sub-rede, com tratamento de /31 e /32",
    "Referência rápida dos tamanhos de prefixo mais comuns",
  ],
  body: (
    <>
      <Section title="Três conversões CIDR em um só lugar">
        <P>A calculadora tem três painéis independentes. Cada um tem seu próprio botão:</P>
        <List>
          <Item>
            <strong>CIDR para intervalo de IP</strong>: informe um bloco como <C>10.0.0.0/8</C> e
            clique em <strong>Converter para intervalo</strong> para obter o{" "}
            <strong>IP inicial</strong>, o <strong>IP final</strong>, a{" "}
            <strong>Máscara de sub-rede</strong> e o <strong>Total de endereços</strong>.
          </Item>
          <Item>
            <strong>Intervalo de IP para CIDR</strong>: informe um endereço inicial e um final e
            clique em <strong>Converter para CIDR</strong> para obter a lista de blocos que cobre
            exatamente esse intervalo.
          </Item>
          <Item>
            <strong>Dividir CIDR em sub-redes menores</strong>: informe um bloco e um{" "}
            <strong>Novo prefixo</strong> e clique em <strong>Dividir sub-rede</strong> para listar
            todas as sub-redes desse tamanho dentro do bloco.
          </Item>
        </List>
        <P>
          Os erros de qualquer painel aparecem em um único aviso no topo da ferramenta, e{" "}
          <strong>Redefinir tudo</strong> limpa os três painéis de uma vez. Tudo é calculado no seu
          navegador com aritmética de inteiros de 32 bits; nenhum endereço sai da página.
        </P>
      </Section>

      <Section title="Notação CIDR em resumo">
        <P>
          Um bloco CIDR é um endereço IPv4 seguido de um comprimento de prefixo:{" "}
          <C>192.168.1.0/24</C> significa que os primeiros 24 bits são fixos e os últimos 8 podem
          assumir qualquer valor, o que dá 2^8 = 256 endereços. O formato é definido na{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4632">RFC 4632</Ext>. Cada passo a menos no
          comprimento do prefixo dobra o tamanho do bloco, e um bloco sempre começa em um múltiplo
          do seu próprio tamanho.
        </P>
        <Table
          caption="Tamanhos comuns de prefixo IPv4"
          head={["Prefixo", "Máscara de sub-rede", "Endereços", "Hosts utilizáveis"]}
          rows={prefixRows}
        />
        <P>
          A ferramenta mostra uma versão mais curta desta tabela em{" "}
          <strong>Referência rápida</strong>. Os hosts utilizáveis são o total menos os endereços
          de rede e de broadcast, exceto no <C>/31</C>, em que a{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3021">RFC 3021</Ext> permite usar os dois
          endereços em links ponto a ponto, e no <C>/32</C>, que é um único host.
        </P>
      </Section>

      <Section title="De CIDR para intervalo de IP">
        <P>
          A parte do endereço não precisa ser o início do bloco. A ferramenta primeiro zera os bits
          de host, então um endereço de host mostra o bloco ao qual ele pertence:
        </P>
        <Pre label="Converter para intervalo">{`
192.168.1.77/26

IP inicial           192.168.1.64
IP final             192.168.1.127
Máscara de sub-rede  255.255.255.192
Total de endereços   64
`}</Pre>
        <P>
          Sem a barra e o prefixo, a entrada é rejeitada com{" "}
          <C>Notação CIDR inválida. Use o formato: x.x.x.x/prefixo</C>. O endereço precisa de
          quatro octetos de 0 a 255 escritos só com dígitos decimais, então{" "}
          <C>192.168.1.1abc/24</C> também é rejeitado, e o prefixo deve estar entre 0 e 32.
        </P>
      </Section>

      <Section title="De intervalo de IP para blocos CIDR">
        <P>
          Regras de firewall, security groups na nuvem e listas de permissões muitas vezes só
          aceitam blocos CIDR. Quando um intervalo não se alinha a um limite de potência de dois,
          são necessários vários blocos para cobri-lo. A ferramenta percorre a partir do endereço
          inicial e, a cada passo, escolhe o maior bloco alinhado que ainda cabe antes do endereço
          final:
        </P>
        <Pre label="Converter para CIDR: 10.0.0.5 a 10.0.0.20">{`
Blocos CIDR (5)
10.0.0.5/32 (1 endereço)
10.0.0.6/31 (2 endereços)
10.0.0.8/29 (8 endereços)
10.0.0.16/30 (4 endereços)
10.0.0.20/32 (1 endereço)
`}</Pre>
        <P>
          Os cinco blocos somam os 16 endereços de <C>.5</C> a <C>.20</C>, sem lacunas e sem
          sobreposição. Um intervalo alinhado se reduz a um único bloco: <C>192.168.0.0</C> a{" "}
          <C>192.168.3.255</C> dá <C>192.168.0.0/22 (1,024 endereços)</C>. Os intervalos podem
          cruzar qualquer limite, inclusive o meio do espaço de endereços:{" "}
          <C>127.255.255.254</C> a <C>128.0.0.1</C> dá <C>127.255.255.254/31</C> e{" "}
          <C>128.0.0.0/31</C>, e o espaço inteiro de <C>0.0.0.0</C> a <C>255.255.255.255</C> é{" "}
          <C>0.0.0.0/0</C>. Um endereço inicial maior que o final dá{" "}
          <C>Intervalo de IP inválido</C>, e deixar qualquer um dos campos vazio dá{" "}
          <C>Informe os endereços IP inicial e final</C>.
        </P>
      </Section>

      <Section title="Divida um bloco em sub-redes">
        <P>
          Dividir é a forma de montar um plano de endereçamento: uma VPC em sub-redes por zona, o
          bloco de um site em VLANs. Passar do prefixo <C>/p</C> para <C>/n</C> gera 2^(n - p)
          sub-redes de 2^(32 - n) endereços cada. Cada linha mostra a sub-rede, seu primeiro e seu
          último endereço e a quantidade de hosts utilizáveis:
        </P>
        <Pre label="Dividir sub-rede: 10.0.0.0/16 em /18">{`
Sub-redes resultantes (4)
10.0.0.0/18    10.0.0.0 - 10.0.63.255 (16.382 utilizáveis)
10.0.64.0/18   10.0.64.0 - 10.0.127.255 (16.382 utilizáveis)
10.0.128.0/18  10.0.128.0 - 10.0.191.255 (16.382 utilizáveis)
10.0.192.0/18  10.0.192.0 - 10.0.255.255 (16.382 utilizáveis)
`}</Pre>
        <List>
          <Item>
            O novo prefixo precisa ser mais longo que o atual. Dividir um <C>/24</C> em{" "}
            <C>/24</C> retorna{" "}
            <C>CIDR ou prefixo inválido. O novo prefixo deve ser maior que o prefixo atual.</C>
          </Item>
          <Item>
            Um <strong>Novo prefixo</strong> vazio dá{" "}
            <C>Informe um comprimento de prefixo válido</C>.
          </Item>
          <Item>
            Um endereço de host é primeiro reduzido à sua rede: <C>10.0.0.77/24</C> dividido em{" "}
            <C>/25</C> dá <C>10.0.0.0/25</C> e <C>10.0.0.128/25</C>, com 126 utilizáveis cada.
          </Item>
          <Item>
            Ao dividir em <C>/31</C>, cada sub-rede conta 2 endereços utilizáveis, seguindo a RFC
            3021.
          </Item>
          <Item>
            Divisões grandes são exibidas com 256 sub-redes por página. Dividir{" "}
            <C>10.0.0.0/8</C> em <C>/30</C> dá <C>Sub-redes resultantes (4,194,304)</C> e começa
            com <C>Mostrando 1 a 256 de 4,194,304</C>; use <strong>Anterior</strong>,{" "}
            <strong>Próxima</strong> ou o campo <strong>Página</strong> (de 1 a 16,384, neste caso)
            para navegar pela lista. A página 16,384 termina em <C>10.255.255.252/30</C>.
          </Item>
        </List>
        <P>
          Os provedores de nuvem reservam alguns endereços em cada sub-rede, além dos endereços de
          rede e de broadcast. A AWS, por exemplo,{" "}
          <Ext href="https://docs.aws.amazon.com/vpc/latest/userguide/subnet-sizing.html">
            reserva cinco por sub-rede
          </Ext>
          , então um <C>/24</C> ali tem 251 endereços utilizáveis, e não 254.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <P>
          Para um único endereço com máscara curinga, classe, tipo de endereço e visualização em
          binário, use a{" "}
          <ToolLink id="ip-calculator" locale="pt-BR">
            calculadora de endereços IP
          </ToolLink>
          . Para conferir uma máscara ou um octeto em binário ou hexadecimal, use o{" "}
          <ToolLink id="number-base" locale="pt-BR">
            conversor de bases numéricas
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Quantos endereços IP existem em um bloco CIDR?",
      answer:
        "2 elevado a (32 menos o comprimento do prefixo). Um /24 tem 256 endereços, um /16 tem 65,536 e um /8 tem 16,777,216. Os hosts utilizáveis são dois a menos, exceto no /31 e no /32.",
    },
    {
      question: "Como converter um intervalo de IP em CIDR?",
      answer:
        "Informe o endereço inicial e o final em Intervalo de IP para CIDR e clique em Converter para CIDR. A ferramenta retorna a menor lista de blocos alinhados que cobre exatamente o intervalo. De 10.0.0.5 a 10.0.0.20, ela é 10.0.0.5/32, 10.0.0.6/31, 10.0.0.8/29, 10.0.0.16/30 e 10.0.0.20/32.",
    },
    {
      question: "Como dividir um /24 em sub-redes menores?",
      answer:
        "Escolha um prefixo mais longo: um /25 dá 2 sub-redes de 128 endereços, um /26 dá 4 de 64 e um /27 dá 8 de 32. Na ferramenta, informe 192.168.1.0/24 com Novo prefixo 26 para obter 192.168.1.0/26, .64/26, .128/26 e .192/26, cada uma com 62 hosts utilizáveis.",
    },
    {
      question: "Qual é o primeiro e o último IP de 10.0.0.0/8?",
      answer:
        "O primeiro endereço é 10.0.0.0 e o último é 10.255.255.255, com máscara de sub-rede 255.0.0.0 e 16,777,216 endereços no total.",
    },
  ],
};
