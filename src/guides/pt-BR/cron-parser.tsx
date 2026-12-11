import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every run time below comes from cron-parser 5.4 and is asserted in
// src/tools/__tests__/cron-parser.test.tsx (start 2026-01-15T10:07:00Z, tz UTC).
const exampleRows = [
  ["*/5 * * * *", "A cada 5 minutos", "10:10, 10:15, 10:20 em 15 de jan."],
  ["30 3 * * *", "Todos os dias às 03:30", "16, 17 e 18 de jan. às 03:30"],
  ["0 9 * * 1-5", "Dias úteis às 09:00", "sex. 16 de jan., seg. 19 de jan., ter. 20 de jan. às 09:00"],
  ["0 0 1 * *", "Meia-noite do dia 1 de cada mês", "1º de fev., 1º de mar., 1º de abr. às 00:00"],
  ["0 */6 * * *", "A cada 6 horas, na hora cheia", "15 de jan. 12:00, 15 de jan. 18:00, 16 de jan. 00:00"],
  ["*/15 9-17 * * 1-5", "A cada 15 minutos, das 09:00 às 17:45, em dias úteis", "10:15, 10:30, 10:45 em 15 de jan."],
  ["0 0 1,15 * *", "Meia-noite dos dias 1 e 15", "1º de fev., 15 de fev., 1º de mar."],
  ["0 12 * * SUN", "Domingos ao meio-dia", "18 de jan., 25 de jan., 1º de fev. às 12:00"],
  ["0 0 L * *", "Meia-noite do último dia do mês", "31 de jan., 28 de fev., 31 de mar."],
  ["0 0 * * 5L", "Meia-noite da última sexta-feira do mês", "30 de jan., 27 de fev., 27 de mar."],
  ["0 0 * * 1#1", "Meia-noite da primeira segunda-feira do mês", "2 de fev., 2 de mar., 6 de abr."],
  ["@weekly", "Domingos à meia-noite", "18 de jan., 25 de jan., 1º de fev."],
].map(([expression, meaning, runs]) => [<C key="expr">{expression}</C>, meaning, runs]);

export const guide: ToolGuide = {
  heading: "Analisador de expressões cron",
  features: [
    "Descrição em linguagem simples de uma expressão cron",
    "Próximas 1 a 20 execuções em ISO 8601 UTC",
    "Expressões de 5 campos e de 6 campos (com segundos)",
    "Intervalos, listas, passos, L, #, H e macros no estilo @daily",
    "Predefinições de um clique para agendamentos comuns",
  ],
  body: (
    <>
      <Section title="Analise uma expressão cron">
        <P>
          Digite ou cole uma expressão como <C>*/5 * * * *</C>, escolha quantas execuções futuras
          você quer ver (1 a 20) e clique em <strong>Analisar expressão</strong>. Você recebe uma
          descrição do agendamento em uma linha e os próximos horários de execução como
          timestamps ISO 8601 em UTC, prontos para copiar. Uma expressão inválida mostra o erro
          do analisador, por exemplo{" "}
          <C>Constraint error, got value 60 expected range 0-59</C>.
        </P>
        <P>
          O agendamento é calculado com a biblioteca de código aberto{" "}
          <Ext href="https://www.npmjs.com/package/cron-parser">cron-parser</Ext> (versão 5.4) no
          seu navegador, no fuso horário local do navegador, e depois exibido em UTC. A expressão
          não é enviada a um servidor nem armazenada pela ferramenta. A descrição cobre minutos,
          horas, dias, meses e dias da semana; para formatos que ela não sabe descrever (um valor
          de segundos diferente de 0, <C>L</C>, <C>#</C> ou os dois campos de dia preenchidos),
          ela diz &quot;Executa de acordo com o agendamento&quot; e a lista de execuções é a fonte
          da verdade. Para{" "}
          <ToolLink id="cron-generator" locale="pt-BR">montar uma expressão cron visualmente</ToolLink>,
          use o gerador e depois cole o resultado aqui.
        </P>
      </Section>

      <Section title="Colinha da sintaxe cron">
        <P>
          Uma expressão padrão tem cinco campos separados por espaços. Se você informar seis, o
          primeiro é o dos segundos.
        </P>
        <Table
          head={["Campo", "Valores permitidos", "Observações"]}
          rows={[
            ["Segundo (opcional, só com 6 campos)", "0-59", "Primeiro campo quando há seis"],
            ["Minuto", "0-59", ""],
            ["Hora", "0-23", "Relógio de 24 horas"],
            ["Dia do mês", "1-31", <>Também <C>L</C></>],
            ["Mês", "1-12", <><C>JAN</C>-<C>DEC</C> também funcionam</>],
            ["Dia da semana", "0-7", <>0 e 7 são domingo; <C>SUN</C>-<C>SAT</C> também funcionam</>],
          ]}
        />
        <Table
          head={["Sintaxe", "Significado", "Exemplo"]}
          rows={[
            [<C key="c">*</C>, "Qualquer valor", <><C>* * * * *</C> a cada minuto</>],
            [<C key="c">?</C>, "Qualquer valor (alias de *)", <><C>0 0 ? * MON</C></>],
            [<C key="c">,</C>, "Lista", <><C>0 0 1,15 * *</C> nos dias 1 e 15</>],
            [<C key="c">-</C>, "Intervalo", <><C>0 9 * * 1-5</C> de segunda a sexta</>],
            [<C key="c">/</C>, "Passo", <><C>*/5</C> a cada 5 valores; <C>5/15</C> significa 5, 20, 35, 50</>],
            [<C key="c">L</C>, "Último", <><C>L</C> no dia do mês é o último dia; <C>5L</C> no dia da semana é a última sexta-feira</>],
            [<C key="c">#</C>, "N-ésimo dia da semana do mês", <><C>1#1</C> primeira segunda-feira, <C>2#3</C> terceira terça-feira</>],
            [<C key="c">H</C>, "Um valor escolhido para você", <><C>H 3 * * *</C> roda uma vez na hora 3; aqui o minuto é aleatório a cada análise</>],
          ]}
        />
        <P>
          Macros: <C>@yearly</C> (igual a <C>@annually</C>), <C>@monthly</C>, <C>@weekly</C>,{" "}
          <C>@daily</C>, <C>@hourly</C>, além de <C>@minutely</C>, <C>@secondly</C>,{" "}
          <C>@weekdays</C> e <C>@weekends</C>. Elas precisam estar em minúsculas.{" "}
          <C>@reboot</C>, <C>@midnight</C> e o <C>W</C> do Quartz (dia útil mais próximo) não são
          suportados e retornam um erro.
        </P>
      </Section>

      <Section title="Exemplos comuns de cron">
        <P>
          As próximas três execuções de cada expressão, contadas a partir de 2026-01-15 10:07 UTC
          (uma quinta-feira) com o fuso horário definido como UTC. Clique em uma predefinição na
          ferramenta ou cole qualquer linha para conferir com o seu próprio relógio.
        </P>
        <Table head={["Expressão", "Significado", "Próximas 3 execuções (UTC)"]} rows={exampleRows} />
        <P>
          Uma armadilha: quando o dia do mês e o dia da semana estão definidos, o cron roda quando{" "}
          <em>qualquer um</em> deles corresponde. <C>0 0 1-7 * 1</C> não é &quot;a primeira
          segunda-feira&quot;; ele dispara em toda segunda-feira e em cada um dos dias 1 a 7 (19
          de jan., 26 de jan., 1º de fev., 2 de fev.). Use <C>0 0 * * 1#1</C> para a primeira
          segunda-feira.
        </P>
      </Section>

      <Section title="5 campos vs 6 campos (segundos) vs Quartz">
        <List>
          <Item>
            <strong>Cron Unix (5 campos)</strong>: minuto, hora, dia do mês, mês, dia da semana.
            É o que os arquivos crontab usam, e a menor unidade é um minuto.
          </Item>
          <Item>
            <strong>6 campos com segundos primeiro</strong>: usado pelo cron-parser e por vários
            outros agendadores JavaScript. <C>0 30 9 * * *</C> é 09:30:00 todos os dias, e{" "}
            <C>*/10 * * * * *</C> roda a cada 10 segundos (10:07:10, 10:07:20, 10:07:30).
          </Item>
          <Item>
            <strong>
              <Ext href="https://www.quartz-scheduler.org/documentation/quartz-2.3.0/tutorials/crontrigger.html">
                Quartz
              </Ext>
            </strong>{" "}
            (Java): 6 ou 7 campos, segundos primeiro e um ano opcional no final. Um dos dois campos
            de dia precisa ser <C>?</C>, e o dia da semana vai de 1 a 7, com 1 sendo domingo.
          </Item>
        </List>
        <P>
          Este analisador lê a numeração Unix, então uma expressão Quartz colada pode significar
          outra coisa: no Quartz, <C>0 0 12 ? * 2</C> é segunda-feira ao meio-dia, mas aqui o dia
          2 é terça-feira. Uma expressão de 7 campos com ano é rejeitada com &quot;too many
          fields&quot;. Antes de copiar um agendamento entre sistemas, verifique qual dialeto o
          destino usa.
        </P>
      </Section>

      <Section title="Fusos horários e horário de verão">
        <P>
          Um daemon cron avalia a expressão no próprio fuso horário, que em muitos servidores e
          agendadores hospedados é UTC. <C>0 9 * * *</C> em uma máquina em UTC roda às 09:00 UTC,
          que são 04:00 em Nova York no inverno. Esta ferramenta avalia a expressão no fuso
          horário do seu navegador e exibe em UTC, então em um notebook configurado para Berlim
          em janeiro, <C>0 9 * * *</C> lista <C>08:00:00.000Z</C>. Se o seu servidor roda em UTC,
          leia a parte da hora da saída como a hora em que o job vai rodar lá somente quando o
          seu próprio relógio também estiver em UTC.
        </P>
        <P>
          O horário de verão desloca os agendamentos locais em relação ao UTC. Com o fuso horário
          definido como <C>America/New_York</C>, <C>0 9 * * *</C> roda às 14:00Z até 7 de março
          de 2026 e às 13:00Z a partir de 8 de março. Nessa noite, 02:30 não existe, e o
          cron-parser roda <C>30 2 * * *</C> às 03:30 no horário local; em 1º de novembro de
          2026, quando 01:30 acontece duas vezes, ele roda <C>30 1 * * *</C> só uma vez. Outras
          implementações de cron tratam esses horários de forma diferente, então mantenha os jobs
          fora da janela de 01:00 a 03:00 ou agende em UTC. Para comparar execuções com logs,
          você pode{" "}
          <ToolLink id="epoch-converter" locale="pt-BR">converter os horários de execução em timestamps Unix</ToolLink>.
        </P>
      </Section>

      <Section title="Analise cron no código">
        <P>
          A mesma biblioteca roda no Node.js. Passe <C>tz</C> para fixar o fuso horário e{" "}
          <C>currentDate</C> para começar a contar a partir de um momento fixo:
        </P>
        <Pre label="JavaScript (npm install cron-parser)">{`
import { CronExpressionParser } from "cron-parser";

const interval = CronExpressionParser.parse("*/15 9-17 * * 1-5", {
  currentDate: "2026-01-15T10:07:00Z",
  tz: "UTC",
});

for (const date of interval.take(3)) {
  console.log(date.toDate().toISOString());
}
// 2026-01-15T10:15:00.000Z
// 2026-01-15T10:30:00.000Z
// 2026-01-15T10:45:00.000Z
`}</Pre>
        <P>
          Em Python, o <Ext href="https://pypi.org/project/croniter/">croniter</Ext> faz o mesmo
          trabalho:
        </P>
        <Pre label="Python (pip install croniter)">{`
from datetime import datetime, timezone
from croniter import croniter

base = datetime(2026, 1, 15, 10, 7, tzinfo=timezone.utc)
schedule = croniter("*/15 9-17 * * 1-5", base)

for _ in range(3):
    print(schedule.get_next(datetime).isoformat())
`}</Pre>
        <P>
          Um <C>try</C>/<C>catch</C> em volta de <C>CronExpressionParser.parse</C> também serve
          como validador: ele lança um erro para valores fora do intervalo, caracteres
          desconhecidos e mais de seis campos. Há mais contexto sobre o formato na{" "}
          <Ext href="https://en.wikipedia.org/wiki/Cron">Wikipédia</Ext>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como leio uma expressão cron?",
      answer:
        "Leia os cinco campos da esquerda para a direita: minuto, hora, dia do mês, mês e dia da semana. Um asterisco significa qualquer valor, então 30 3 * * * é o minuto 30 da hora 3 em todos os dias, ou seja, 03:30 diariamente. Se houver seis campos, o primeiro é o dos segundos.",
    },
    {
      question: "O que */5 significa no cron?",
      answer:
        "É um passo: cada quinto valor do campo, começando pelo menor. No campo de minutos, */5 significa os minutos 0, 5, 10 e assim por diante até 55, então o job roda a cada 5 minutos. Um valor inicial muda o deslocamento: 5/15 significa os minutos 5, 20, 35 e 50.",
    },
    {
      question: "Como vejo os próximos horários de execução de um cron job?",
      answer:
        "Cole a expressão no analisador acima, escolha quantas execuções quer ver (até 20) e clique em Analisar expressão. A ferramenta lista as próximas execuções como timestamps ISO 8601 em UTC, calculados no fuso horário do seu navegador. No código, o take() do cron-parser ou o get_next() do croniter retornam a mesma lista.",
    },
    {
      question: "Qual é a diferença entre cron de 5 campos e de 6 campos?",
      answer:
        "Uma expressão de 5 campos começa pelos minutos, então o menor intervalo é um minuto. Uma expressão de 6 campos adiciona um campo de segundos no início, que bibliotecas como o cron-parser suportam: 0 30 9 * * * é 09:30:00 todos os dias. O Quartz também coloca os segundos primeiro e permite um sétimo campo para o ano.",
    },
    {
      question: "O cron usa UTC ou horário local?",
      answer:
        "O cron usa o fuso horário da máquina ou do serviço que o executa, e muitos servidores e agendadores hospedados usam UTC. Esta ferramenta avalia a expressão no fuso horário do seu navegador e exibe os resultados em UTC. Se um job dispara em uma hora inesperada, compare o fuso horário do servidor com o que você tinha em mente.",
    },
    {
      question: "O que L e # significam no cron?",
      answer:
        "L significa último: L no campo de dia do mês é o último dia do mês, e 5L no campo de dia da semana é a última sexta-feira. O # escolhe o n-ésimo dia da semana do mês, então 1#1 é a primeira segunda-feira e 2#3 a terceira terça-feira. Os dois são extensões que o crontab Unix clássico não aceita, mas o cron-parser aceita.",
    },
  ],
};
