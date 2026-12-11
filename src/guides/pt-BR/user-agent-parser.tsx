import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every parse result below is asserted in src/tools/__tests__/user-agent-parser-guide.test.tsx.

const exampleRows = [
  ["Chrome 120 no Windows", "Chrome 120.0.0.0", "Windows 10/11", "Desktop", "Blink 120.0.0.0"],
  ["Edge 120 no Windows", "Microsoft Edge 120.0.2210.91", "Windows 10/11", "Desktop", "Blink 120.0.0.0"],
  ["Opera 106 no Windows", "Opera 106.0.0.0", "Windows 10/11", "Desktop", "Blink 120.0.0.0"],
  ["Safari 17 em um Mac", "Safari 17.2", "macOS 10.15.7", "Desktop", "WebKit 605.1"],
  ["Firefox 121 no Ubuntu", "Firefox 121.0", "Ubuntu", "Desktop", "Gecko 121.0"],
  ["Safari em um iPhone", "Safari 17.0", "iOS 17.0", "Celular, Apple, iPhone", "WebKit 605.1"],
  ["Safari em um iPad", "Safari 17.2", "iOS 17.2", "Tablet, Apple, iPad", "WebKit 605.1"],
  ["Chrome em um iPhone", "Chrome 120.0.6099.119", "iOS 17.2", "Celular, Apple, iPhone", "WebKit 605.1"],
  ["Chrome em um Samsung Galaxy S9", "Chrome 74.0.3729.157", "Android 9", "Celular, Samsung, SM-G960F", "Blink 74.0.3729.157"],
  ["Chrome em um tablet Android", "Chrome 120.0.0.0", "Android 13", "Tablet", "Blink 120.0.0.0"],
  ["Internet Explorer 11", "Internet Explorer 11.0", "Windows 7", "Desktop", "Trident 7.0"],
  [<C key="c">curl/8.4.0</C>, "Desconhecido", "Desconhecido", "Desktop", "Desconhecido"],
];

export const guide: ToolGuide = {
  heading: "Analisador de strings User-Agent",
  features: [
    "Nome e versão do navegador: Chrome, Edge, Firefox, Safari, Opera e Internet Explorer",
    "Sistema operacional e versão: Windows, macOS, Android, iOS, distribuições Linux e Chrome OS",
    "Tipo de dispositivo (desktop, celular, tablet, smart TV), com fabricante e modelo quando a string os traz",
    "Motor de renderização e versão: Blink, WebKit, Gecko, Trident e Presto",
    "Análise do User-Agent do seu próprio navegador com um clique",
    "Strings de exemplo para testar",
  ],
  body: (
    <>
      <Section title="Analise uma string User-Agent">
        <P>
          Cole uma string em <strong>String do User-Agent</strong> e clique em{" "}
          <strong>Analisar User-Agent</strong>, ou clique em{" "}
          <strong>Analisar meu User-Agent</strong> para preencher e analisar a string que o seu
          próprio navegador informa, exibida no topo da ferramenta. Os três botões em{" "}
          <strong>User-Agents de exemplo</strong> (Chrome em Windows, Safari em iPhone, Chrome em
          macOS) carregam e analisam uma string de exemplo. O resultado tem quatro caixas:
        </P>
        <List>
          <Item>
            <strong>Navegador</strong>: nome e versão.
          </Item>
          <Item>
            <strong>Sistema operacional</strong>: nome e versão.
          </Item>
          <Item>
            <strong>Dispositivo</strong>: tipo, fabricante e modelo.
          </Item>
          <Item>
            <strong>Motor de renderização</strong>: nome e versão.
          </Item>
        </List>
        <P>
          Os campos que o analisador não consegue encontrar mostram{" "}
          <strong>Desconhecido</strong> para nomes e <strong>N/D</strong> para versões,
          fabricantes e modelos. A análise acontece no seu navegador com um conjunto de
          verificações de string; o texto que você cola não é enviado para lugar nenhum.
        </P>
      </Section>

      <Section title="O que uma string User-Agent contém">
        <P>
          Os navegadores enviam a string no cabeçalho de requisição <C>User-Agent</C>, definido na{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9110#field.user-agent">RFC 9110</Ext> como
          uma lista de tokens de produto com comentários opcionais entre parênteses. Na prática,
          quase todo navegador começa com <C>Mozilla/5.0</C> por compatibilidade histórica e
          depois lista a plataforma e os motores como os quais quer ser tratado:
        </P>
        <Pre label="Chrome 120 no Windows">{`
Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36
`}</Pre>
        <P>
          O Chrome menciona WebKit, KHTML, Gecko e Safari aqui, mas só <C>Chrome/120.0.0.0</C>{" "}
          indica o navegador de verdade. É por isso que os analisadores verificam os tokens em
          uma ordem fixa: strings do Edge e do Opera também contêm um token Chrome, e strings do
          Chrome um token Safari, então Edge e Opera são verificados antes do Chrome, e o Chrome
          antes do Safari.
        </P>
        <Table
          caption="Resultados da análise de strings User-Agent comuns"
          head={["String", "Navegador", "SO", "Dispositivo", "Motor"]}
          rows={exampleRows}
        />
      </Section>

      <Section title="Como o analisador decide">
        <List>
          <Item>
            <strong>Navegador</strong>: verificado na ordem <C>Firefox/</C> ou <C>FxiOS/</C>,{" "}
            <C>Edg/</C> (também <C>EdgA/</C> e <C>EdgiOS/</C>), <C>OPR/</C> ou <C>Opera/</C>,{" "}
            <C>CriOS/</C> ou <C>Chrome/</C>, <C>Safari/</C> (com a versão vinda de{" "}
            <C>Version/</C>) e, por fim, <C>MSIE</C> ou <C>Trident/</C>. A primeira
            correspondência vence, então o Opera aparece como Opera com a versão de <C>OPR/</C>, e
            não como Chrome.
          </Item>
          <Item>
            <strong>Windows</strong>: a versão NT é mapeada para uma versão do sistema.{" "}
            <C>Windows NT 10.0</C> aparece como <C>10/11</C> porque o Windows 11 ainda envia 10.0;
            6.3 é 8.1, 6.2 é 8 e 6.1 é 7.
          </Item>
          <Item>
            <strong>Dispositivos móveis da Apple</strong>: uma string com <C>iPhone</C>,{" "}
            <C>iPad</C> ou <C>iPod</C> é iOS, com a versão tirada de <C>OS 17_2</C> como 17.2.
            Essas strings também contêm <C>like Mac OS X</C>, então são verificadas antes do macOS.
          </Item>
          <Item>
            <strong>Outros sistemas</strong>: <C>Mac OS X 10_15_7</C> vira macOS 10.15.7, a versão
            do Android é lida depois de <C>Android</C>, e strings Linux que mencionam Ubuntu, Fedora
            ou Debian mostram essa distribuição. <C>CrOS</C> é Chrome OS.
          </Item>
          <Item>
            <strong>Dispositivo</strong>: <C>iPad</C> é Tablet, <C>iPhone</C> e <C>iPod</C> são
            Celular, todos com Apple como fabricante. <C>TV</C> é Smart TV. Uma string{" "}
            <C>Android</C> é Celular quando contém <C>Mobile</C> e Tablet quando não contém, que é
            como os navegadores Android diferenciam os dois. Outras strings com <C>Mobile</C> são
            Celular, com <C>Tablet</C> são Tablet, e todo o resto é Desktop. No Android, o modelo é
            o texto antes de <C>Build/</C>, e modelos que começam com <C>SM-</C> ou contêm Pixel,
            Xiaomi ou Redmi recebem Samsung, Google ou Xiaomi como fabricante.
          </Item>
          <Item>
            <strong>Motor</strong>: todo navegador no iPhone, iPad e iPod é WebKit, porque a Apple
            exige isso. Nos outros casos, <C>Gecko/</C> é Gecko com a versão de <C>rv:</C>, um token{" "}
            <C>Chrome/</C> significa Blink (Chrome, Edge, Opera e outros navegadores Chromium) com a
            versão do Chromium, e qualquer outra string <C>AppleWebKit/</C>, como a do Safari em um
            Mac, é WebKit. Trident e Presto cobrem versões antigas do Internet Explorer e do Opera.
          </Item>
        </List>
      </Section>

      <Section title="Limites da análise de User-Agent">
        <P>
          Uma string User-Agent é autodeclarada, fácil de mudar e cheia de tokens de
          compatibilidade, então qualquer analisador que trabalhe só com a string erra alguns
          casos. Conhecê-los ajuda a ler os resultados deste:
        </P>
        <List>
          <Item>
            O Safari no iPadOS envia por padrão uma string de Mac desktop, que nenhum analisador
            consegue distinguir de um Mac, então ele aparece como macOS e Desktop. Só strings que
            dizem <C>iPad</C> são mostradas como iPad.
          </Item>
          <Item>
            Tablets Android são reconhecidos pela ausência do token <C>Mobile</C>, então um app ou
            navegador Android que omite o token em um celular é mostrado como Tablet.
          </Item>
          <Item>
            Navegadores Chromium além do Edge e do Opera aparecem como Chrome: o Samsung Internet
            aparece como Chrome com a versão do Chromium, e o Brave e o Vivaldi enviam de propósito
            uma string de Chrome comum.
          </Item>
          <Item>
            Bots e clientes de linha de comando como <C>curl/8.4.0</C> ou o Googlebot não são
            reconhecidos: todos os campos ficam como Desconhecido e o tipo de dispositivo volta
            para Desktop.
          </Item>
        </List>
        <P>
          Os navegadores Chromium também{" "}
          <Ext href="https://www.chromium.org/updates/ua-reduction/">reduzem a string</Ext>: a
          versão secundária é sempre <C>0.0.0</C>, o macOS fica congelado em <C>10_15_7</C>, o
          Windows em <C>NT 10.0</C> e o Android na versão 10 com o modelo <C>K</C>. Uma string
          Android reduzida como <C>Linux; Android 10; K</C> é, portanto, analisada como Android 10
          sem fabricante nem modelo, seja qual for o celular. Para dados precisos de plataforma e
          modelo, o Chromium oferece{" "}
          <Ext href="https://wicg.github.io/ua-client-hints/">User-Agent Client Hints</Ext>{" "}
          (cabeçalhos <C>Sec-CH-UA-*</C> e <C>navigator.userAgentData</C>); o Firefox e o Safari
          não os suportam.
        </P>
        <P>
          Para suporte a recursos, teste o próprio recurso em vez do nome do navegador, como{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Browser_detection_using_the_user_agent">
            o MDN recomenda
          </Ext>
          . Deixe a análise de User-Agent para analytics, logs e depuração.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <P>
          Para consultar o código de status que um servidor devolveu com uma resposta, use a{" "}
          <ToolLink id="http-status" locale="pt-BR">
            referência de códigos de status HTTP
          </ToolLink>
          . Para decodificar strings com percent-encoding de logs de acesso, use o{" "}
          <ToolLink id="url-encoder" locale="pt-BR">
            codificador e decodificador de URL
          </ToolLink>
          , e para testar uma expressão regular em uma lista de strings User-Agent, use o{" "}
          <ToolLink id="regex-tester" locale="pt-BR">
            testador de regex
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "O que é uma string User-Agent?",
      answer:
        "É o valor do cabeçalho HTTP User-Agent, que navegadores e outros clientes enviam em cada requisição para identificar o software, a versão dele e a plataforma em que roda. Os servidores o usam para analytics, logs e, às vezes, para servir conteúdos diferentes.",
    },
    {
      question: "Como descubro o User-Agent do meu navegador?",
      answer:
        "Abra o analisador: a string do seu navegador aparece no topo da ferramenta, e Analisar meu User-Agent a divide em navegador, sistema operacional, dispositivo e motor. Em código, navigator.userAgent retorna a mesma string.",
    },
    {
      question: "Por que o meu PC com Windows 11 aparece como Windows 10/11?",
      answer:
        "Os navegadores no Windows 11 ainda enviam Windows NT 10.0 na string User-Agent, igual ao Windows 10, então a string não consegue diferenciá-los. Os navegadores Chromium expõem a versão real pelo client hint Sec-CH-UA-Platform-Version.",
    },
    {
      question: "Por que o Chrome aparece como Blink se a string dele diz AppleWebKit?",
      answer:
        "O motor do Chrome é o Blink, um fork do WebKit, mas a string User-Agent dele ainda contém AppleWebKit/537.36 por compatibilidade. O analisador trata um token Chrome/ como Blink, então Chrome, Edge e Opera aparecem como Blink com a versão do Chromium. No iPhone ou no iPad, todo navegador, inclusive o Chrome, precisa usar o WebKit, então esses aparecem como WebKit.",
    },
    {
      question: "O User-Agent que eu colo é enviado para um servidor?",
      answer: "Não. A string é analisada no seu navegador e nunca sai da página.",
    },
  ],
};
