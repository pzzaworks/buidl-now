import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every pattern, explanation and match list below is asserted in
// src/tools/__tests__/regex-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Gerador de regex: expressões regulares comuns com explicações",
  features: [
    "15 padrões prontos, de e-mail e URL a IPv4, datas e cores hex",
    "Busca de padrão a partir de uma descrição curta",
    "Uma explicação da esquerda para a direita de cada parte do padrão",
    "Padrões ancorados com ^ e $ para validar valores inteiros",
    "Testador embutido que verifica um valor por linha",
    "Copie o padrão com um clique",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Obtenha uma regex para um padrão comum">
        <P>
          Há duas formas de obter um padrão. Clique em um dos botões em{" "}
          <strong>Ou selecione um padrão comum</strong>, ou digite uma descrição curta como{" "}
          <C>email address</C> em <strong>Descreva o que você quer corresponder</strong> e clique
          em <strong>Gerar regex</strong>. O padrão aparece em <strong>Padrão regex gerado</strong>{" "}
          com um botão de copiar, seguido de uma <strong>Explicação do padrão</strong> e de um
          testador.
        </P>
        <P>
          Cada padrão verifica um valor inteiro, como um campo de formulário. Para testá-lo,
          digite valores de exemplo em <strong>String de teste</strong>, um por linha, e clique em{" "}
          <strong>Testar padrão</strong>. A ferramenta executa o padrão com as flags global e
          multiline, então cada linha é verificada separadamente, e lista cada linha que
          correspondeu, numerada, em <strong>Correspondências</strong>. O padrão E-mail nestas
          quatro linhas:
        </P>
        <Pre label="String de teste">{`
ada@example.com
ops@mail.example.org
bob@localhost
Contact ada@example.com
`}</Pre>
        <P>resulta em:</P>
        <Pre label="Correspondências (2)">{`
1. "ada@example.com"
2. "ops@mail.example.org"
`}</Pre>
        <P>
          <C>bob@localhost</C> não tem ponto no domínio, e a última linha tem texto ao redor do
          endereço, então nenhum dos dois é um e-mail válido por si só. O campo gerado é somente
          leitura. Para alterar um padrão ou testar outras flags, copie-o para o{" "}
          <ToolLink id="regex-tester" locale="pt-BR">testador de regex</ToolLink>.
        </P>
      </Section>

      <Section title="Como as descrições são identificadas">
        <P>
          A descrição não é interpretada por um modelo de linguagem. A ferramenta a coloca em
          minúsculas, divide em palavras e procura palavras-chave em uma ordem fixa; o primeiro
          acerto vence. Uma palavra-chave só conta como palavra inteira, com uma terminação de
          plural opcional, então <C>emails</C> e <C>phone numbers</C> funcionam,{" "}
          <C>zip code</C> resulta no padrão de CEP e <C>ip address</C> resulta em IPv4. Uma
          descrição sem nenhuma palavra-chave conhecida, como <C>birthday</C> ou{" "}
          <C>tooltip text</C>, mostra{" "}
          <strong>
            Não foi possível gerar um padrão a partir da descrição. Tente selecionar um padrão
            comum abaixo.
          </strong>
        </P>
        <Table
          caption="Palavras-chave da descrição, verificadas nesta ordem"
          head={["Palavras-chave", "Padrão"]}
          rows={[
            ["email, e-mail", "E-mail"],
            ["phone, telephone", "Telefone (EUA)"],
            ["url, link, website", "URL"],
            ["ipv6, ou ip junto com v6", "Endereço IPv6"],
            ["ipv4, ip", "Endereço IPv4"],
            ["date junto com iso ou yyyy", "Data (YYYY-MM-DD)"],
            ["date", "Data (MM/DD/YYYY)"],
            ["time", "Hora (24h)"],
            ["hex, color", "Cor hex"],
            ["credit, card", "Cartão de crédito"],
            ["zip, zipcode, postal", "CEP (EUA)"],
            ["username, user name", "Nome de usuário"],
            ["password", "Senha (forte)"],
            ["number, digit", <C key="p">{String.raw`^\d+$`}</C>],
            ["word", <C key="p">{String.raw`^\w+$`}</C>],
            ["slug", "Slug"],
            ["html, tag", "Tag HTML"],
          ]}
        />
      </Section>

      <Section title="O que os padrões correspondem">
        <P>
          Os padrões usam a sintaxe de expressões regulares do JavaScript, definida na{" "}
          <Ext href="https://tc39.es/ecma262/#sec-regexp-regular-expression-objects">
            especificação ECMAScript
          </Ext>{" "}
          e explicada no{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions">
            guia da MDN
          </Ext>
          . Eles verificam o formato de um valor, não se ele existe. Estes resultados vêm do
          testador, com um valor por linha:
        </P>
        <Table
          caption="Padrões comuns, linhas de exemplo e as linhas que corresponderam"
          head={["Padrão", "Linhas de teste", "Correspondências", "Observação"]}
          rows={[
            ["Telefone (EUA)", <C key="t">(555) 123-4567 / 555-123-4567 / 555.123.4567 / 12345678901</C>, <C key="m">(555) 123-4567, 555-123-4567</C>, "Espaços ou hífens entre os grupos; pontos e um 1 inicial não são aceitos"],
            ["Endereço IPv4", <C key="t">192.168.1.10 / 10.0.0.256 / 255.255.255.255</C>, <C key="m">192.168.1.10, 255.255.255.255</C>, "Cada octeto é limitado a 0-255"],
            ["Endereço IPv6", <C key="t">2001:0db8:85a3:0000:0000:8a2e:0370:7334 / 2001:db8::1</C>, "Só a primeira", "Só a forma completa com 8 grupos; a abreviação :: não corresponde"],
            ["Data (YYYY-MM-DD)", <C key="t">2024-02-31 / 2024-13-01 / 2024-12-25</C>, <C key="m">2024-02-31, 2024-12-25</C>, "Verifica os intervalos de mês e dia, não o calendário"],
            ["Cor hex", <C key="t">#fff / #ff8800 / #abcd / #12</C>, <C key="m">#fff, #ff8800</C>, "3 ou 6 dígitos; sem as formas com alfa de 4 ou 8 dígitos"],
            ["Nome de usuário", <C key="t">ab / alice_99 / a_very_long_username_here</C>, <C key="m">alice_99</C>, "De 3 a 16 caracteres, começando com uma letra"],
            ["Senha (forte)", <C key="t">password / Passw0rd!</C>, <C key="m">Passw0rd!</C>, "Precisa de uma letra minúscula e uma maiúscula, um dígito e um de @$!%*?&"],
            ["URL", <C key="t">https://example.com/docs?q=1#top / https://api.example.com:8443/v1 / http://localhost:3000</C>, <C key="m">https://example.com/docs?q=1#top, https://api.example.com:8443/v1</C>, "Precisa de um ponto no host; porta, caminho, query e fragmento são permitidos"],
            ["CEP (EUA)", <C key="t">12345 / 12345-6789 / 1234 / 123456</C>, <C key="m">12345, 12345-6789</C>, "5 dígitos com um sufixo -1234 opcional"],
          ]}
        />
        <P>
          Na tabela, <C>/</C> separa as linhas do texto de teste. O padrão Cartão de crédito
          aceita quaisquer 16 dígitos em grupos de quatro, com espaços ou hífens, e não executa o
          checksum de Luhn. Hora (24h) aceita <C>HH:MM</C> com segundos opcionais, e Slug aceita
          letras minúsculas e dígitos unidos por hífens simples.
        </P>
      </Section>

      <Section title="Ancorados para validação">
        <P>
          Todo padrão começa com <C>^</C> e termina com <C>$</C>, então só aceita um valor quando
          o valor inteiro se encaixa. É disso que a validação de formulários precisa: o padrão
          IPv4 aceita <C>10.0.0.1</C>, mas não <C>host 10.0.0.1 is up</C>, que resulta em{" "}
          <strong>Nenhuma correspondência encontrada</strong>. As âncoras também fazem os
          lookaheads de Senha (forte) verificarem apenas o valor que está sendo testado, então{" "}
          <C>password</C> é rejeitado mesmo quando uma senha mais forte vem na linha seguinte.
        </P>
        <P>
          Para procurar valores dentro de um texto mais longo, como um arquivo de log, remova o{" "}
          <C>^</C> do início e o <C>$</C> do final e execute o resultado no{" "}
          <ToolLink id="regex-tester" locale="pt-BR">testador de regex</ToolLink> com a flag
          global.
        </P>
      </Section>

      <Section title="Como ler a explicação">
        <P>
          A explicação percorre o padrão da esquerda para a direita e dá uma linha por
          construção. Caracteres literais, incluindo os escapados como <C>\.</C>, aparecem com o
          texto que correspondem, e as linhas dentro de um grupo ficam indentadas abaixo dele.
          Para o padrão de e-mail, ela mostra:
        </P>
        <Pre label="Explicação do padrão">{`
^ - Início da cadeia/linha
[...] - Classe de caracteres: corresponde a qualquer um de a-zA-Z0-9._%+-
+ - Um ou mais do elemento anterior
@ - Corresponde literalmente a "@"
[...] - Classe de caracteres: corresponde a qualquer um de a-zA-Z0-9.-
+ - Um ou mais do elemento anterior
\\. - Corresponde literalmente a "."
[...] - Classe de caracteres: corresponde a qualquer um de a-zA-Z
{n,} - 2 ou mais ocorrências
$ - Fim da cadeia/linha
`}</Pre>
        <P>
          Um quantificador como <C>+</C> ou <C>{"{n}"}</C> se aplica à linha logo acima dele. Um
          grupo sem captura <C>(?:...)</C> é identificado como tal, como no padrão de CEP, em que{" "}
          <C>(?:-\d{"{4}"})?</C> aparece como um grupo sem captura contendo um hífen literal e
          exatamente 4 dígitos, seguido de &quot;? - Zero ou um do elemento anterior
          (opcional)&quot;.
        </P>
      </Section>

      <Section title="Privado por padrão">
        <P>
          A busca de padrões e os testes rodam no seu navegador com o motor <C>RegExp</C>{" "}
          embutido. As strings de teste não são enviadas para lugar nenhum nem armazenadas, então
          você pode testar com linhas de log ou endereços reais no seu próprio dispositivo.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <P>
          Teste qualquer padrão com flags e grupos de captura no{" "}
          <ToolLink id="regex-tester" locale="pt-BR">testador de regex</ToolLink>. Crie slugs de
          URL com o <ToolLink id="slug-generator" locale="pt-BR">gerador de slug</ToolLink>, crie
          senhas fortes com o{" "}
          <ToolLink id="password-generator" locale="pt-BR">gerador de senhas</ToolLink> e trabalhe
          com os endereços que o padrão IPv4 encontra na{" "}
          <ToolLink id="ip-calculator" locale="pt-BR">calculadora de IP</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como gero uma regex para um endereço de e-mail?",
      answer:
        "Clique no botão E-mail, ou digite email address e clique em Gerar regex. A ferramenta mostra o padrão, uma explicação e um testador onde você pode conferi-lo com o seu próprio texto antes de copiar.",
    },
    {
      question: "Por que o testador não encontra nada em uma frase?",
      answer:
        "Os padrões são ancorados com ^ e $, então cada linha do texto de teste precisa ser exatamente um valor, como um campo de formulário. Para encontrar valores dentro de um texto mais longo, remova o ^ e o $ e use o testador de regex com a flag global.",
    },
    {
      question: "Posso descrever qualquer padrão em inglês simples?",
      answer:
        "Não. A descrição é comparada com uma lista fixa de palavras-chave como email, phone, url, date, time, hex, zip e slug. Cada palavra-chave precisa aparecer como palavra inteira, então zip code encontra o padrão de CEP em vez do IPv4. Descrições sem uma palavra-chave conhecida mostram um erro, e você pode escolher um padrão comum no lugar.",
    },
    {
      question: "Os padrões gerados são validadores completos?",
      answer:
        "Não. Eles verificam o formato de um valor. O padrão de data aceita 2024-02-31, o padrão de cartão de crédito não executa a verificação de Luhn e o padrão IPv6 só corresponde à forma completa com 8 grupos.",
    },
    {
      question: "Meu texto de teste é enviado a um servidor?",
      answer: "Não. A correspondência roda no seu navegador e o texto não é enviado nem armazenado.",
    },
  ],
};
