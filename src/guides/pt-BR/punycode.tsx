import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/punycode-guide.test.tsx,
// and the encodings are checked against Node.js's url.domainToASCII().

export const guide: ToolGuide = {
  heading: "Conversor Punycode para nomes de domínio internacionalizados",
  features: [
    "Converta nomes de domínio Unicode para a forma Punycode (xn--)",
    "Decodifique rótulos xn-- de volta para Unicode",
    "Conversão rótulo por rótulo; rótulos ASCII ficam como estão",
    "Cole uma URL completa ou um endereço de e-mail: só o nome do host é convertido",
    "Erros claros para rótulos xn-- inválidos e caracteres não permitidos",
    "Algoritmo Punycode da RFC 3492, incluindo emoji e outros caracteres fora do BMP",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Converta um nome de domínio">
        <P>
          Escolha <strong>Codificar (Unicode para Punycode)</strong> ou{" "}
          <strong>Decodificar (Punycode para Unicode)</strong>, digite um nome de domínio e clique
          em <strong>Codificar para Punycode</strong> ou <strong>Decodificar para Unicode</strong>.
          O resultado aparece abaixo, com um botão de copiar. <strong>Redefinir</strong> limpa a
          entrada e o resultado.
        </P>
        <Table
          caption="Domínios Unicode e sua forma Punycode"
          head={["Unicode", "Punycode"]}
          rows={[
            [<C key="u">münchen.de</C>, <C key="p">xn--mnchen-3ya.de</C>],
            [<C key="u">bücher.example</C>, <C key="p">xn--bcher-kva.example</C>],
            [<C key="u">faß.de</C>, <C key="p">xn--fa-hia.de</C>],
            [<C key="u">例え.テスト</C>, <C key="p">xn--r8jz45g.xn--zckzah</C>],
            [<C key="u">ドメイン名例.jp</C>, <C key="p">xn--eckwd4c7cu47r2wf.jp</C>],
          ]}
        />
        <P>
          O domínio é dividido nos pontos e cada rótulo é convertido separadamente. Rótulos que já
          são ASCII simples, como <C>de</C> ou <C>example</C>, ficam inalterados. A decodificação
          converte todo rótulo que começa com <C>xn--</C> e deixa o resto como está.
        </P>
      </Section>

      <Section title="Como o Punycode funciona">
        <P>
          O DNS só transporta letras, dígitos e hífens. Os nomes de domínio internacionalizados
          (IDNs) contornam isso guardando cada rótulo não ASCII em uma forma ASCII, definida pela{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3492">RFC 3492 (Punycode)</Ext> e usada
          pelo{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc5891">IDNA2008 (RFC 5891)</Ext>:
        </P>
        <List ordered>
          <Item>
            Primeiro, todos os caracteres ASCII do rótulo são copiados, seguidos de um hífen:{" "}
            <C>münchen</C> começa com <C>mnchen-</C>.
          </Item>
          <Item>
            Os caracteres não ASCII e suas posições são codificados como um número compacto
            escrito com <C>a-z</C> e <C>0-9</C>: aqui, <C>3ya</C> diz &quot;insira ü na posição
            1&quot;.
          </Item>
          <Item>
            O prefixo <C>xn--</C> marca o rótulo como codificado, resultando em{" "}
            <C>xn--mnchen-3ya</C>.
          </Item>
        </List>
        <P>
          Um rótulo escrito inteiramente em outro sistema de escrita não tem parte ASCII nem o
          hífen separador, como em <C>xn--r8jz45g</C> para <C>例え</C>. A ferramenta também lida
          com caracteres fora do Basic Multilingual Plane: <C>😀.example</C> é codificado como{" "}
          <C>xn--e28h.example</C>, embora a maioria dos registros não aceite domínios com emoji.
        </P>
      </Section>

      <Section title="URLs, endereços de e-mail e listas">
        <P>
          Você pode colar uma URL completa ou um endereço de e-mail. Só o nome do host é
          convertido; o esquema, o nome de usuário, a porta, o caminho, a query e o fragmento são
          mantidos exatamente como foram digitados:
        </P>
        <Table
          caption="Nomes de host dentro de URLs e endereços"
          head={["Entrada", "Resultado"]}
          rows={[
            [<C key="i">https://münchen.de/path</C>, <C key="o">https://xn--mnchen-3ya.de/path</C>],
            [<C key="i">info@münchen.de</C>, <C key="o">info@xn--mnchen-3ya.de</C>],
          ]}
        />
        <P>
          O caminho não recebe percent-encoding, então o texto não ASCII depois do host fica como
          está; use o <ToolLink id="url-encoder" locale="pt-BR">codificador de URL</ToolLink> para
          essa parte. Digite um domínio ou URL por linha para converter vários de uma vez. A
          decodificação funciona do mesmo jeito, então <C>https://xn--mnchen-3ya.de/path</C> é
          decodificado como <C>https://münchen.de/path</C>.
        </P>
      </Section>

      <Section title="Rótulos inválidos">
        <P>
          A decodificação verifica cada rótulo <C>xn--</C> e mostra um erro com o nome do rótulo
          em vez de devolvê-lo inalterado. Um rótulo é rejeitado quando:
        </P>
        <List>
          <Item>
            contém caracteres que não são dígitos Punycode, como em <C>xn--zz!.com</C>:{" "}
            <C>Rótulo xn--zz!: Punycode inválido: dígito inválido</C>;
          </Item>
          <Item>
            está cortado, como em <C>xn--mnchen-3y.de</C>: <C>fim inesperado da entrada</C>;
          </Item>
          <Item>
            é decodificado para um caractere que nenhum domínio pode conter, como um caractere de
            controle: <C>xn--a</C> é Punycode válido para U+0080, então a ferramenta informa{" "}
            <C>U+0080 não é permitido em um nome de domínio</C>;
          </Item>
          <Item>
            é decodificado para ASCII simples, como em <C>xn--abc-.com</C>, que precisa ser
            escrito sem o prefixo;
          </Item>
          <Item>não é a codificação padrão do texto para o qual é decodificado.</Item>
        </List>
        <P>
          A codificação aplica a mesma verificação de caracteres, então <C>mün chen.de</C> informa
          que U+0020, o espaço, não é permitido.
        </P>
      </Section>

      <Section title="O que o conversor não faz">
        <P>
          A ferramenta aplica o algoritmo Punycode com as verificações acima, e não o
          processamento IDNA completo que um navegador ou um registrador de domínios executa:
        </P>
        <List>
          <Item>
            <strong>Maiúsculas só viram minúsculas em rótulos codificados.</strong> Um rótulo com
            caracteres não ASCII é convertido para minúsculas antes da codificação, mas rótulos
            ASCII mantêm suas maiúsculas: <C>MÜNCHEN.DE</C> resulta em <C>xn--mnchen-3ya.DE</C>. O
            DNS ignora maiúsculas e minúsculas, então continua funcionando, mas a forma usual é em
            minúsculas.
          </Item>
          <Item>
            <strong>Sem normalização nem regras de registro.</strong> A entrada não é normalizada
            para NFC, não é mapeada como exige o{" "}
            <Ext href="https://www.unicode.org/reports/tr46/">UTS #46</Ext> e não é verificada
            quanto a mistura de sistemas de escrita nem ao limite de 63 caracteres por rótulo. Por
            isso, um resultado desta ferramenta pode ser um nome que nenhum registro emitiria.
          </Item>
        </List>
      </Section>

      <Section title="Como identificar domínios parecidos">
        <P>
          Algumas letras de outros sistemas de escrita são idênticas às latinas. O <C>а</C>{" "}
          cirílico (U+0430) parece um <C>a</C> latino, então <C>аpple.com</C> escrito com ele é
          outro domínio: esta ferramenta o codifica como <C>xn--pple-43d.com</C>. Atacantes
          registram nomes assim para phishing, uma técnica conhecida como ataque homográfico de
          IDN.
        </P>
        <P>
          Decodificar o Punycode de um link suspeito revela o que ele imita:{" "}
          <C>xn--80ak6aa92e.com</C> é decodificado como <C>аррӏе.com</C>, escrito inteiramente com
          letras cirílicas. É exatamente por isso que os navegadores passam a mostrar a forma{" "}
          <C>xn--</C> para muitos nomes com mistura de sistemas de escrita. Se um nome{" "}
          <C>xn--</C> aparecer onde você esperava uma marca conhecida, decodifique-o aqui antes de
          confiar nele.
        </P>
      </Section>

      <Section title="Privado por padrão">
        <P>
          A conversão roda no seu navegador com uma implementação de Punycode integrada. A
          ferramenta não faz consultas de DNS nem requisições de rede, e não armazena nada.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            <ToolLink id="url-encoder" locale="pt-BR">Codificador de URL</ToolLink> para o caminho
            e a query de uma URL, que usam percent-encoding em vez de Punycode.
          </Item>
          <Item>
            <ToolLink id="unicode-escape" locale="pt-BR">Conversor de escapes Unicode</ToolLink>{" "}
            para ver o code point de cada caractere de um nome suspeito.
          </Item>
          <Item>
            <ToolLink id="ens-resolver" locale="pt-BR">Resolvedor ENS</ToolLink> para nomes do
            Ethereum Name Service, que seguem suas próprias regras de normalização em vez do IDNA.
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="pt-BR">Gerador de slug</ToolLink> para caminhos
            de URL somente em ASCII.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "O que é Punycode?",
      answer:
        "Punycode, definido na RFC 3492, é uma forma de escrever texto Unicode usando só as letras ASCII, os dígitos e os hífens que o DNS permite. Os nomes de domínio internacionalizados guardam cada rótulo não ASCII nessa forma, com o prefixo xn--.",
    },
    {
      question: "O que significa xn-- em um nome de domínio?",
      answer:
        "Marca um rótulo que foi codificado com Punycode. Decodifique-o para ver o nome Unicode original; por exemplo, xn--mnchen-3ya.de é münchen.de.",
    },
    {
      question: "Como converto um IDN para Punycode?",
      answer:
        "Escolha Codificar (Unicode para Punycode), digite o domínio ou uma URL completa e clique em Codificar para Punycode. Cada rótulo não ASCII do nome do host vira um rótulo xn--, enquanto os rótulos ASCII e o resto da URL continuam iguais.",
    },
    {
      question: "O Punycode pode revelar domínios de phishing?",
      answer:
        "Sim. Domínios parecidos costumam usar letras de outros sistemas de escrita que lembram as latinas. Decodificar a forma xn-- mostra os caracteres reais; por exemplo, xn--80ak6aa92e.com é decodificado para um nome escrito com letras cirílicas que parece apple.com.",
    },
  ],
};
