import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/ip-calculator-guide.test.tsx.

const prefixRows = [
  ["192.168.1.100/24", "255.255.255.0", "192.168.1.0", "192.168.1.255", "192.168.1.1 - 192.168.1.254", "256 / 254"],
  ["172.20.3.4/20", "255.255.240.0", "172.20.0.0", "172.20.15.255", "172.20.0.1 - 172.20.15.254", "4,096 / 4,094"],
  ["10.0.0.1/30", "255.255.255.252", "10.0.0.0", "10.0.0.3", "10.0.0.1 - 10.0.0.2", "4 / 2"],
  ["10.0.0.0/31", "255.255.255.254", "10.0.0.0", "10.0.0.1", "10.0.0.0 - 10.0.0.1", "2 / 2"],
  ["10.0.0.5/32", "255.255.255.255", "10.0.0.5", "10.0.0.5", "10.0.0.5 - 10.0.0.5", "1 / 1"],
].map(([input, mask, network, broadcast, hosts, counts]) => [
  <C key="i">{input}</C>,
  <C key="m">{mask}</C>,
  <C key="n">{network}</C>,
  <C key="b">{broadcast}</C>,
  hosts,
  counts,
]);

export const guide: ToolGuide = {
  heading: "Calculadora de endereço IP e sub-rede",
  features: [
    "Máscara de sub-rede, máscara curinga, endereço de rede e de broadcast a partir de um endereço IPv4 e um prefixo",
    "Primeiro e último host utilizável, total de endereços e quantidade de hosts utilizáveis",
    "Tratamento de /31 e /32 conforme a RFC 3021",
    "Classe do endereço no esquema classful (A a E)",
    "Tipo de endereço segundo o registro de uso especial da IANA: privado, CGNAT, documentação, loopback, link-local, multicast, reservado, broadcast ou público",
    "Visualização em binário do endereço e da máscara de sub-rede",
  ],
  body: (
    <>
      <Section title="Calcule uma sub-rede a partir de um endereço IP">
        <P>
          Digite um endereço IPv4 em <strong>Endereço IP</strong> e clique em{" "}
          <strong>Calcular</strong>. O tamanho do prefixo pode ir direto no endereço (
          <C>192.168.1.100/24</C>) ou em <strong>Prefixo CIDR (opcional)</strong>. Quando os dois
          estão preenchidos, vale o prefixo escrito depois da barra, e quando nenhum está, a
          ferramenta usa <C>/24</C>. Assim, <C>8.8.8.8</C> sozinho é calculado como{" "}
          <C>8.8.8.8/24</C>.
        </P>
        <P>O resultado é dividido em quatro caixas:</P>
        <List>
          <Item>
            <strong>Informações de rede</strong>: o endereço com o prefixo, a máscara de
            sub-rede, a máscara curinga, os endereços de rede e de broadcast e a classe do IP no
            esquema classful.
          </Item>
          <Item>
            <strong>Intervalo de hosts</strong>: o primeiro e o último host, o número total de
            endereços do bloco e quantos deles podem ser usados por hosts.
          </Item>
          <Item>
            <strong>Tipo de endereço</strong>: se o endereço que você digitou é público ou cai em
            um bloco de uso especial, como espaço privado, CGNAT, de documentação ou de loopback.
          </Item>
          <Item>
            <strong>Representação binária</strong>: o endereço e a máscara escritos como 32 bits
            em quatro octetos separados por pontos, para você ver onde termina a parte de rede.
          </Item>
        </List>
        <P>
          Para <C>192.168.1.100/24</C>, a visualização em binário coloca os dois lado a lado. Os
          24 uns da máscara cobrem os três primeiros octetos, que são a parte de rede; o último
          octeto é a parte de host:
        </P>
        <Pre label="Representação binária">{`
Endereço IP         11000000.10101000.00000001.01100100
Máscara de sub-rede 11111111.11111111.11111111.00000000
`}</Pre>
      </Section>

      <Section title="Como os números são calculados">
        <P>
          Um tamanho de prefixo <C>/n</C> significa que os primeiros <C>n</C> dos 32 bits
          identificam a rede. Todo o resto decorre disso, como descrito na{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4632">RFC 4632</Ext> (CIDR):
        </P>
        <List>
          <Item>
            <strong>Máscara de sub-rede</strong>: <C>n</C> bits um seguidos de zeros. <C>/20</C> é{" "}
            <C>255.255.240.0</C>.
          </Item>
          <Item>
            <strong>Máscara curinga</strong>: a máscara com todos os bits invertidos,{" "}
            <C>0.0.15.255</C> para <C>/20</C>. ACLs da Cisco e instruções network do OSPF usam
            essa forma em vez de uma máscara.
          </Item>
          <Item>
            <strong>Endereço de rede</strong>: o endereço AND a máscara, de modo que todos os bits
            de host ficam zerados.
          </Item>
          <Item>
            <strong>Endereço de broadcast</strong>: o endereço de rede com todos os bits de host
            em um.
          </Item>
          <Item>
            <strong>Total de endereços</strong>: <C>2^(32 - n)</C>.{" "}
            <strong>Hosts utilizáveis</strong> é esse número menos 2, porque os endereços de rede
            e de broadcast não são atribuídos a hosts.
          </Item>
        </List>
        <Table
          caption="Exemplos de cálculo de sub-rede"
          head={["Entrada", "Máscara", "Rede", "Broadcast", "Intervalo de hosts", "Total / utilizáveis"]}
          rows={prefixRows}
        />
        <P>
          O endereço que você digita não precisa ser o endereço de rede. <C>172.20.3.4/20</C> é
          um host dentro de <C>172.20.0.0/20</C>, e a ferramenta mostra esse bloco.
        </P>
      </Section>

      <Section title="/31 e /32 são especiais">
        <P>
          Subtrair dois endereços não faz sentido nos blocos menores, então a ferramenta os trata
          do mesmo jeito que os roteadores. Um <C>/31</C> tem dois endereços, e os dois são
          utilizáveis: a <Ext href="https://www.rfc-editor.org/rfc/rfc3021">RFC 3021</Ext>{" "}
          permite isso em links ponto a ponto, onde não é preciso endereço de broadcast. Um{" "}
          <C>/32</C> é uma rota para um único host, usada em interfaces de loopback e em regras de
          firewall. Nos dois casos, o primeiro host é o endereço de rede e o último host é o
          endereço de broadcast.
        </P>
        <P>
          Um <C>/30</C> é o bloco ponto a ponto clássico: quatro endereços, dois deles
          utilizáveis. Usar <C>/31</C> no lugar economiza metade do espaço em cada link.
        </P>
      </Section>

      <Section title="Classe e tipo de endereço">
        <P>
          A <strong>Classe do IP</strong> vem do primeiro octeto no antigo esquema classful: A
          abaixo de 128, B de 128 a 191, C de 192 a 223, D (multicast) de 224 a 239 e E
          (reservado) de 240 para cima. O CIDR substituiu as classes no roteamento, então a classe
          só indica a máscara padrão que um sistema antigo assumiria. Uma rede{" "}
          <C>10.1.2.3/16</C> continua sendo mostrada como Classe A.
        </P>
        <P>
          O <strong>Tipo de endereço</strong> olha para o endereço que você digitou (e não para o
          resto do bloco) e o compara com o{" "}
          <Ext href="https://www.iana.org/assignments/iana-ipv4-special-registry/iana-ipv4-special-registry.xhtml">
            registro de endereços IPv4 de uso especial da IANA
          </Ext>{" "}
          e com a faixa de multicast:
        </P>
        <Table
          caption="Tipos de endereço que a calculadora reconhece"
          head={["Exibido como", "Faixa", "Definido em"]}
          rows={[
            ["Esta rede", <C key="r">0.0.0.0/8</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc791">RFC 791</Ext>],
            [<>Privado (<C>10.0.0.0/8</C>)</>, <C key="r">10.0.0.0 - 10.255.255.255</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc1918">RFC 1918</Ext>],
            ["Espaço de endereços compartilhado (CGNAT)", <C key="r">100.64.0.0/10</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc6598">RFC 6598</Ext>],
            ["Loopback", <C key="r">127.0.0.0/8</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc1122">RFC 1122</Ext>],
            ["Link-local", <C key="r">169.254.0.0/16</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc3927">RFC 3927</Ext>],
            [<>Privado (<C>172.16.0.0/12</C>)</>, <C key="r">172.16.0.0 - 172.31.255.255</C>, "RFC 1918"],
            ["Atribuições de protocolo da IETF", <C key="r">192.0.0.0/24</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc6890">RFC 6890</Ext>],
            [<>Documentação (<C>192.0.2.0/24</C>)</>, "TEST-NET-1", <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc5737">RFC 5737</Ext>],
            [<>Privado (<C>192.168.0.0/16</C>)</>, <C key="r">192.168.0.0 - 192.168.255.255</C>, "RFC 1918"],
            ["Testes de desempenho", <C key="r">198.18.0.0/15</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc2544">RFC 2544</Ext>],
            [<>Documentação (<C>198.51.100.0/24</C>)</>, "TEST-NET-2", "RFC 5737"],
            [<>Documentação (<C>203.0.113.0/24</C>)</>, "TEST-NET-3", "RFC 5737"],
            ["Multicast", <C key="r">224.0.0.0 - 239.255.255.255</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc5771">RFC 5771</Ext>],
            ["Reservado", <C key="r">240.0.0.0 - 255.255.255.254</C>, "RFC 1112"],
            ["Broadcast limitado", <C key="r">255.255.255.255</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc919">RFC 919</Ext>],
            ["Público", "todo o resto", ""],
          ]}
        />
        <P>
          Tudo o que não é Público fica fora do espaço comum de unicast da internet. Por exemplo,{" "}
          <C>100.64.1.1</C> aparece como <C>Espaço de endereços compartilhado (CGNAT)</C>, a faixa
          que as operadoras usam atrás do NAT delas, <C>192.0.2.10</C> aparece como{" "}
          <C>Documentação (192.0.2.0/24)</C> e <C>0.0.0.0</C> aparece como <C>Esta rede</C>.
          Alguns blocos pequenos que o registro lista como alcançáveis globalmente, como os blocos
          AS112, são mostrados como Público.
        </P>
      </Section>

      <Section title="Regras de entrada e erros">
        <List>
          <Item>
            Somente IPv4. Um endereço IPv6 como <C>2001:db8::1</C> gera{" "}
            <C>Formato de endereço IP inválido. Use o formato: x.x.x.x</C>; com um prefixo como{" "}
            <C>/64</C>, você recebe antes <C>O CIDR deve estar entre 0 e 32</C>.
          </Item>
          <Item>
            O endereço precisa de exatamente quatro octetos de 0 a 255, escritos só com dígitos
            decimais. <C>192.168.1/24</C>, <C>192.168.1.300</C> e <C>192.168.1.1abc</C> são
            rejeitados com o mesmo erro de formato. O prefixo também precisa ser só dígitos:{" "}
            <C>10.1.2.3/24abc</C> gera <C>O CIDR deve estar entre 0 e 32</C>.
          </Item>
          <Item>
            Zeros à esquerda são lidos como decimal: <C>010.000.000.001/8</C> é <C>10.0.0.1</C>.
            Algumas funções do sistema, como <C>inet_aton</C>, leem um zero à esquerda como octal,
            então evite completar com zeros em arquivos de configuração.
          </Item>
          <Item>
            Um campo vazio gera <C>Informe um endereço IP</C>. <strong>Redefinir</strong> limpa os
            dois campos e o resultado.
          </Item>
        </List>
        <P>
          O cálculo é aritmética de bits simples no seu navegador. O endereço não é enviado para
          lugar nenhum, então você pode colar faixas internas com segurança.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <P>
          Para listar os blocos CIDR entre um endereço inicial e um final, ou para dividir um
          bloco em sub-redes menores, use a{" "}
          <ToolLink id="cidr-calculator" locale="pt-BR">
            calculadora CIDR
          </ToolLink>
          . Para converter um único octeto ou uma máscara entre binário, decimal e hex, use o{" "}
          <ToolLink id="number-base" locale="pt-BR">
            conversor de base numérica
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como encontro o endereço de rede de um IP?",
      answer:
        "Aplique a máscara de sub-rede ao endereço com um AND bit a bit, que zera todos os bits de host. Para 172.20.3.4/20, a máscara é 255.255.240.0 e o endereço de rede é 172.20.0.0. Digite o endereço e o prefixo na calculadora para obtê-lo direto.",
    },
    {
      question: "Quantos hosts utilizáveis há em um /24?",
      answer:
        "Um /24 tem 256 endereços. O endereço de rede e o de broadcast são reservados, o que deixa 254 hosts utilizáveis, por exemplo de 192.168.1.1 a 192.168.1.254 em 192.168.1.0/24.",
    },
    {
      question: "Por que um /31 mostra 2 hosts utilizáveis?",
      answer:
        "A RFC 3021 permite redes /31 em links ponto a ponto, onde não é preciso endereço de rede nem de broadcast, então os dois endereços podem ser atribuídos. A calculadora segue essa regra para /31 e trata um /32 como um host utilizável.",
    },
    {
      question: "O que é uma máscara curinga?",
      answer:
        "É a máscara de sub-rede com todos os bits invertidos: os bits 0 marcam a parte que precisa corresponder, e os bits 1, a parte que pode variar. Para um /24, a máscara é 255.255.255.0 e a máscara curinga é 0.0.0.255. Listas de acesso da Cisco e a configuração do OSPF a usam.",
    },
    {
      question: "A calculadora aceita IPv6?",
      answer:
        "Não. Ela trabalha com endereços IPv4 e prefixos de /0 a /32. Um endereço IPv6 é rejeitado com um erro de formato inválido.",
    },
  ],
};
