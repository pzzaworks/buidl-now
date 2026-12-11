import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every description, normalized field list, run list and error below is asserted
// in src/tools/__tests__/crontab-guru-guide.test.tsx.

const exampleRows = [
  ["*/15 * * * *", "A cada 15 minutos", "*/15 * * * *"],
  ["0 9 * * MON-FRI", "no minuto 0, na hora 9, nos dias úteis 1-5", "0 9 * * 1-5"],
  ["0 */2 * * *", "no minuto 0, a cada 2 horas", "0 */2 * * *"],
  ["30 4 1,15 * *", "no minuto 30, na hora 4, no dia 1,15 do mês", "30 4 1,15 * *"],
  ["0 12 * JAN,JUL *", "no minuto 0, na hora 12, nos meses 1,7", "0 12 * 1,7 *"],
  ["5 4 * * sun", "no minuto 5, na hora 4, em domingo", "5 4 * * 0"],
  ["@weekly", "no minuto 0, na hora 0, em domingo", "0 0 * * 0"],
  ["@yearly", "no minuto 0, na hora 0, no dia 1 do mês, em janeiro", "0 0 1 1 *"],
  ["23 0-20/2 * * *", "Executa de acordo com o agendamento", "23 0-20/2 * * *"],
].map(([expression, description, fields]) => [<C key="e">{expression}</C>, description, <C key="f">{fields}</C>]);

export const guide: ToolGuide = {
  heading: "Crontab Guru: entenda um agendamento do crontab",
  features: [
    "Descrição em linguagem simples de um agendamento crontab de 5 campos",
    "Detalhamento dos campos com nomes e macros convertidos em números",
    "Próximos 5 horários de execução em ISO 8601 UTC",
    "Macros padrão: @yearly, @annually, @monthly, @weekly, @daily e @hourly",
    "Doze expressões comuns para carregar com um clique",
  ],
  body: (
    <>
      <Section title="Entenda uma linha do crontab">
        <P>
          Digite os cinco campos de agendamento de uma linha do crontab em{" "}
          <strong>Expressão cron</strong> e clique em <strong>Analisar expressão</strong> ou
          pressione Enter. Deixe de fora a parte do comando: <C>30 4 1,15 * *</C>, e não{" "}
          <C>30 4 1,15 * * /usr/local/bin/backup.sh</C>. O resultado tem três partes:
        </P>
        <List>
          <Item>uma descrição do agendamento em uma linha;</Item>
          <Item>
            o <strong>Detalhamento dos campos</strong>, que mostra cada um dos cinco campos sob o
            seu nome (minuto, hora, dia do mês, mês, dia da semana) depois da normalização, do
            jeito que eles passam a valer;
          </Item>
          <Item>
            os <strong>Próximos 5 horários de execução (UTC)</strong> como timestamps ISO 8601.
          </Item>
        </List>
        <P>
          A lista <strong>Expressões cron comuns</strong> carrega com um clique um de doze
          agendamentos típicos, cada um identificado pela sua descrição. A análise usa a biblioteca
          de código aberto <Ext href="https://www.npmjs.com/package/cron-parser">cron-parser</Ext>{" "}
          no seu navegador; nada é enviado a um servidor.
        </P>
      </Section>

      <Section title="Os cinco campos do crontab">
        <Pre label="linha do crontab">{`
┌───────── minute (0-59)
│ ┌─────── hour (0-23)
│ │ ┌───── day of month (1-31)
│ │ │ ┌─── month (1-12 or JAN-DEC)
│ │ │ │ ┌─ day of week (0-7 or SUN-SAT, 0 and 7 are Sunday)
│ │ │ │ │
30 4 1,15 * *  /usr/local/bin/backup.sh
`}</Pre>
        <P>
          Cada campo aceita <C>*</C> para qualquer valor, um número, uma lista (<C>1,15</C>), um
          intervalo (<C>1-5</C>) ou um passo (<C>*/15</C>, <C>0-20/2</C>). Os nomes de meses e de
          dias da semana não diferenciam maiúsculas de minúsculas. O formato é descrito na página
          de manual <Ext href="https://man7.org/linux/man-pages/man5/crontab.5.html">crontab(5)</Ext>{" "}
          e, para a base POSIX, na especificação{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9799919799/utilities/crontab.html">
            POSIX crontab
          </Ext>
          , que não inclui nomes, passos nem macros.
        </P>
      </Section>

      <Section title="Exemplos de agendamento">
        <P>
          A descrição e os campos normalizados que a ferramenta mostra para cada expressão. Os
          nomes viram números, <C>7</C> vira <C>0</C> para domingo e as macros são expandidas:
        </P>
        <Table
          caption="Exemplos de crontab com a descrição e o detalhamento dos campos da ferramenta"
          head={["Expressão", "Descrição", "Detalhamento dos campos"]}
          rows={exampleRows}
        />
        <P>
          As descrições são montadas a partir de frases curtas e cobrem números simples, listas,
          intervalos e passos <C>*/n</C>. Para formatos fora disso, como um intervalo com passo (
          <C>0-20/2</C>), <C>L</C>, <C>#</C> ou um agendamento que define os dois campos de dia, a
          ferramenta diz <C>Executa de acordo com o agendamento</C> em vez de tentar adivinhar, e a
          lista de execuções é o lugar para conferir.
        </P>
      </Section>

      <Section title="Próximas execuções e fusos horários">
        <P>
          As execuções são calculadas no fuso horário local do seu navegador e exibidas em UTC.
          Iniciado às 10:07 UTC, <C>*/15 * * * *</C> lista:
        </P>
        <Pre label="Próximos 5 horários de execução (UTC)">{`
1.  2026-01-15T10:15:00.000Z
2.  2026-01-15T10:30:00.000Z
3.  2026-01-15T10:45:00.000Z
4.  2026-01-15T11:00:00.000Z
5.  2026-01-15T11:15:00.000Z
`}</Pre>
        <P>
          Para horários fixos, o fuso faz diferença. O daemon do cron em um servidor usa o fuso
          horário do servidor (muitas vezes UTC), então <C>0 9 * * *</C> roda às 09:00 lá. Em um
          navegador configurado para Berlim no inverno, a ferramenta lista a mesma expressão às{" "}
          <C>08:00:00.000Z</C>, porque avalia 09:00 no horário de Berlim. Compare os horários em
          UTC com o relógio do servidor, não com o seu.
        </P>
      </Section>

      <Section title="Erros comuns">
        <List>
          <Item>
            <strong>Dia do mês e dia da semana juntos</strong>: o cron roda quando qualquer um dos
            campos corresponde. <C>0 0 1-7 * 1</C> dispara em toda segunda-feira e em cada um dos
            dias de 1 a 7, e não só na primeira segunda-feira, e a ferramenta avisa isso abaixo da
            descrição. Por isso, um campo que cobre todos os dias, como <C>1-31</C>, torna o
            agendamento diário: <C>0 0 1-31 * 1</C> aparece como <C>0 0 * * *</C>,{" "}
            <C>À meia-noite todos os dias</C>.
          </Item>
          <Item>
            <strong>
              Um campo de dia que começa com <C>*</C>
            </strong>{" "}
            inverte a regra. O Vixie cron e o cronie passam a rodar só nos dias que correspondem
            aos dois campos, então <C>0 0 */2 * 1</C> dispara nas segundas-feiras que caem em um
            dia ímpar do mês (em janeiro de 2026, nos dias 5 e 19), e não em toda segunda-feira e
            em todo dia ímpar. A lista de execuções segue essa regra, o que o cron-parser sozinho
            não faz.
          </Item>
          <Item>
            <strong>Seis campos</strong>: o crontab não tem campo de segundos, então{" "}
            <C>0 30 9 * * *</C> é rejeitado com{" "}
            <C>
              Um agendamento crontab tem exatamente 5 campos (minuto hora dia-do-mês mês
              dia-da-semana) ou é uma macro como @daily.
            </C>{" "}
            A mesma mensagem aparece para <C>@reboot</C>, que não tem agendamento para mostrar, e
            para macros que o cron não define, como <C>@midnight</C>.
          </Item>
          <Item>
            <strong>Valores fora do intervalo</strong>: <C>60 * * * *</C> dá{" "}
            <C>Constraint error, got value 60 expected range 0-59</C>, e <C>0 0 * * 8</C> dá{" "}
            <C>Constraint error, got value 8 expected range 0-7</C>.
          </Item>
          <Item>
            <strong>Caracteres não suportados</strong>: <C>a b c d e</C> dá{" "}
            <C>Invalid characters, got value: a</C>.
          </Item>
          <Item>
            <strong>Extensões</strong>: a ferramenta também aceita as extensões do cron-parser{" "}
            <C>L</C>, <C>#</C> e <C>?</C>. O Vixie cron e o cronie padrão não aceitam, então teste
            esses agendamentos no sistema que vai executá-los.
          </Item>
          <Item>
            <strong>Sinais de porcentagem</strong>: na parte do comando de uma linha real do
            crontab, um <C>%</C> sem escape inicia a entrada padrão, então <C>date +%F</C> precisa
            ser escrito como <C>date +\%F</C>.
          </Item>
        </List>
      </Section>

      <Section title="Ferramentas relacionadas">
        <P>
          Para até 20 horários de execução, expressões de 6 campos com segundos e a referência
          completa da sintaxe, use o{" "}
          <ToolLink id="cron-parser" locale="pt-BR">
            analisador de expressões cron
          </ToolLink>
          . Para montar uma expressão com menus suspensos em vez de digitá-la, use o{" "}
          <ToolLink id="cron-generator" locale="pt-BR">
            gerador de expressões cron
          </ToolLink>
          . Para comparar um horário de execução com um timestamp Unix nos seus logs, use o{" "}
          <ToolLink id="epoch-converter" locale="pt-BR">
            conversor de timestamp Epoch
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "O que significa */15 * * * * no crontab?",
      answer:
        "Executa a cada 15 minutos: nos minutos 0, 15, 30 e 45 de cada hora, todos os dias. O */15 no campo de minuto é um passo sobre todo o intervalo 0-59.",
    },
    {
      question: "Como rodar um cron job só em dias úteis?",
      answer:
        "Coloque 1-5 (ou MON-FRI) no campo de dia da semana. 0 9 * * 1-5 roda às 09:00 de segunda a sexta, o que a ferramenta descreve como no minuto 0, na hora 9, nos dias úteis 1-5.",
    },
    {
      question: "No cron, domingo é 0 ou 7?",
      answer:
        "Os dois. Os dias da semana 0 e 7 são domingo, e a ferramenta normaliza 7 para 0 no detalhamento dos campos. Segunda-feira é 1 e sábado é 6.",
    },
    {
      question: "Por que a ferramenta rejeita minha expressão de 6 campos?",
      answer:
        "Uma linha do crontab tem exatamente cinco campos de agendamento, começando pelo minuto. Um sexto campo para segundos é um recurso de algumas bibliotecas e agendadores, não do cron. Use o Analisador de expressões CRON deste site para expressões de 6 campos.",
    },
    {
      question: "Qual fuso horário o cron usa?",
      answer:
        "O fuso horário da máquina ou do serviço que executa o daemon do cron, que em muitos servidores é UTC. Esta ferramenta avalia o agendamento no fuso horário do seu navegador e lista as execuções em UTC, então confira o fuso do servidor antes de confiar em um horário fixo.",
    },
  ],
};
