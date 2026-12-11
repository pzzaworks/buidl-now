import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// As expressões abaixo seguem src/tools/__tests__/cron-generator-guide.test.tsx; as
// descrições são as que a ferramenta mostra em pt-BR.

export const guide: ToolGuide = {
  heading: "Gerador de expressões cron",
  features: [
    "Monte uma expressão cron de 5 campos com menus suspensos",
    "Seis predefinições de um clique para agendamentos comuns",
    "Intervalos para minutos e horas, conjuntos de dias úteis e fins de semana",
    "Descrição da expressão em linguagem simples",
    "Copie a expressão com um clique",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Monte uma expressão cron com menus suspensos">
        <P>
          Escolha um valor em cada um dos cinco menus, <strong>Minuto</strong>,{" "}
          <strong>Hora</strong>, <strong>Dia do mês</strong>, <strong>Mês</strong> e{" "}
          <strong>Dia da semana</strong>, e o campo <strong>Expressão cron</strong> é atualizado
          na hora, com um botão de copiar ao lado. Logo abaixo, a caixa{" "}
          <strong>Descrição legível por humanos</strong> lê a expressão de volta em linguagem
          simples, para você conferir se montou o que queria. Todos os campos começam em{" "}
          <strong>Todos (*)</strong>, o que dá <C>* * * * *</C>, &quot;A cada minuto&quot;, e{" "}
          <strong>Restaurar padrão</strong> leva você de volta para lá.
        </P>
        <P>
          A linha de <strong>Predefinições rápidas</strong> preenche os cinco campos de uma vez: A
          cada minuto, A cada hora, Todos os dias à meia-noite, Todos os dias ao meio-dia, Toda
          segunda-feira às 9h e Todo dia útil às 9h. Uma predefinição é um ponto de partida;
          depois, altere o menu que quiser. Por exemplo, Todo dia útil às 9h define{" "}
          <C>0 9 * * 1-5</C>, descrito como &quot;No minuto 0, às 9:00, em dias úteis&quot;.
        </P>
      </Section>

      <Section title="O que cada menu oferece">
        <Table
          caption="Valores disponíveis em cada campo"
          head={["Campo", "Opções", "Faixa"]}
          rows={[
            ["Minuto", <>Todos, <C>*/5</C>, <C>*/10</C>, <C>*/15</C>, <C>*/30</C> ou um único minuto</>, "0-59"],
            ["Hora", <>Todos, <C>*/2</C>, <C>*/4</C>, <C>*/6</C>, <C>*/12</C> ou uma única hora</>, "0-23"],
            ["Dia do mês", "Todos ou um único dia", "1-31"],
            ["Mês", "Todos ou um mês pelo nome (gravado como o seu número)", "1-12"],
            ["Dia da semana", <>Todos, Dias úteis (<C>1-5</C>), Fins de semana (<C>0,6</C>) ou um único dia</>, "0-6, domingo é 0"],
          ]}
        />
        <P>
          A lista de horas mostra os valores como <C>09:00</C> para facilitar a leitura, mas só a
          hora entra na expressão; os minutos vêm do campo Minuto. Assim, Minuto 30 com Hora{" "}
          <C>*/2</C> resulta em <C>30 */2 * * *</C>, &quot;No minuto 30, a cada 2 horas&quot;, e
          Minuto 0, Hora 0, Dia do mês 1 e Mês Janeiro resultam em <C>0 0 1 1 *</C>, &quot;No
          minuto 0, às 0:00, no dia 1 do mês, em janeiro&quot;.
        </P>
        <P>
          Os menus cobrem valores únicos, alguns intervalos e os dois conjuntos de dias da semana.
          O cron em si também aceita listas como <C>0,30</C>, faixas como <C>9-17</C>, intervalos
          em qualquer campo e nomes de meses ou dias. Para usar esses recursos, copie a expressão
          gerada, edite-a à mão e depois cole-a no{" "}
          <ToolLink id="cron-parser" locale="pt-BR">
            analisador de expressões cron
          </ToolLink>{" "}
          para ver os próximos horários de execução. O guia do analisador também traz a
          referência rápida completa da sintaxe.
        </P>
      </Section>

      <Section title="Como ler a descrição corretamente">
        <P>
          A descrição é montada campo a campo e unida com vírgulas. É uma conferência rápida, não
          um simulador de agendamento, mas segue as regras que o cron usa quando executa o job:
        </P>
        <List>
          <Item>
            <strong>
              Um minuto com intervalo ou <C>*</C> junto com uma hora fixa roda várias vezes.
            </strong>{" "}
            <C>*/15 9 * * *</C> é descrito como &quot;A cada 15 minutos, das 9:00 às 9:45&quot;:
            quatro execuções, às 09:00, 09:15, 09:30 e 09:45. <C>* 9 * * *</C> aparece como
            &quot;A cada minuto, das 9:00 às 9:59&quot;, 60 execuções. Para uma única execução,
            coloque um número no campo Minuto: Minuto 0 com Hora 9 resulta em <C>0 9 * * *</C>,
            &quot;No minuto 0, às 9:00&quot;.
          </Item>
          <Item>
            <strong>Um minuto com intervalo junto com uma hora com intervalo.</strong>{" "}
            <C>*/15 */2 * * *</C> aparece como &quot;A cada 15 minutos, a cada 2 horas&quot;. Os
            dois intervalos valem: o job roda a cada 15 minutos a cada duas horas, das 00:00 às
            00:45, depois das 02:00 às 02:45, e assim por diante.
          </Item>
          <Item>
            <strong>Dia do mês e dia da semana juntos significam qualquer um dos dois.</strong>{" "}
            <C>0 0 15 * 1</C> é descrito como &quot;No minuto 0, às 0:00, no dia 15 do mês ou em
            segunda-feira&quot;. O cron padrão executa no dia 15 <em>e</em> em toda segunda-feira:
            quando os dois campos de dia estão restritos, conta qualquer dia que corresponda a um
            deles. O{" "}
            <Ext href="https://man7.org/linux/man-pages/man5/crontab.5.html">manual crontab(5)</Ext>{" "}
            deixa isso explícito. O mês continua limitando os dois, então <C>0 9 1 1 1-5</C>{" "}
            aparece como &quot;No minuto 0, às 9:00, no dia 1 do mês ou em dias úteis, em
            janeiro&quot;. Deixe um dos dois campos de dia em Todos para restringir só pelo outro.
          </Item>
          <Item>
            <strong>Os horários aparecem no formato de 24 horas.</strong> A hora 0 é 0:00
            (meia-noite) e a hora 12 é 12:00 (meio-dia). A própria expressão sempre usa o relógio de
            24 horas.
          </Item>
        </List>
        <P>
          Na dúvida, cole a expressão no{" "}
          <ToolLink id="cron-parser" locale="pt-BR">
            analisador
          </ToolLink>{" "}
          ou no{" "}
          <ToolLink id="crontab-guru" locale="pt-BR">
            Crontab Guru
          </ToolLink>
          , que listam os próximos horários reais de execução.
        </P>
      </Section>

      <Section title="Onde usar a expressão">
        <P>
          A saída é o formato clássico de cinco campos do cron do Unix, descrito na{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9799919799/utilities/crontab.html">
            especificação POSIX do crontab
          </Ext>
          . Os mesmos cinco campos funcionam na maioria dos agendadores, com pequenas diferenças:
        </P>
        <Pre label="crontab -e">{`
# minute hour day-of-month month day-of-week  command
0 9 * * 1-5  /usr/local/bin/backup.sh
`}</Pre>
        <Pre label="GitHub Actions">{`
on:
  schedule:
    - cron: "0 9 * * 1-5"
`}</Pre>
        <Pre label="Kubernetes CronJob">{`
spec:
  schedule: "0 9 * * 1-5"
  timeZone: "Etc/UTC"
`}</Pre>
        <List>
          <Item>
            Uma linha do crontab roda no fuso horário do servidor. Os{" "}
            <Ext href="https://docs.github.com/en/actions/writing-workflows/choosing-when-your-workflow-runs/events-that-trigger-workflows#schedule">
              agendamentos do GitHub Actions
            </Ext>{" "}
            sempre rodam em UTC, podem começar atrasados quando os runners estão ocupados e não
            rodam com frequência maior que a cada 5 minutos.
          </Item>
          <Item>
            Um{" "}
            <Ext href="https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/">
              CronJob do Kubernetes
            </Ext>{" "}
            usa o fuso horário do controller, a menos que você defina <C>timeZone</C>.
          </Item>
          <Item>
            Quartz e Spring esperam seis ou mais campos, começando pelos segundos, então uma
            expressão de cinco campos desta ferramenta precisa de um <C>0</C> na frente nesses
            casos. O Quartz também exige <C>?</C> em um dos dois campos de dia.
          </Item>
        </List>
        <P>
          Como a hora que você escolhe é lida no fuso horário que o agendador usar, decida isso
          primeiro. 9h em um servidor em UTC não é 9h no seu escritório. Para transformar uma
          execução planejada em um timestamp Unix e comparar com os logs, use o{" "}
          <ToolLink id="epoch-converter" locale="pt-BR">
            conversor de timestamp Epoch
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Roda no seu navegador">
        <P>
          A expressão e sua descrição são montadas por JavaScript na própria página conforme você
          muda os menus. Nada é enviado a um servidor nem armazenado, e a ferramenta não agenda
          nem executa nada: ela só escreve o texto que você cola no seu próprio agendador.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como crio uma expressão cron para todo dia útil às 9h?",
      answer:
        "Clique na predefinição Todo dia útil às 9h, ou defina Minuto como 0, Hora como 9 e Dia da semana como Dias úteis (1-5). O resultado é 0 9 * * 1-5. Ela roda às 09:00 no fuso horário do agendador em que você colar a expressão.",
    },
    {
      question: "O que significa */15 em uma expressão cron?",
      answer:
        "É um intervalo: a cada 15 valores do campo, começando pelo menor. No campo de minuto, */15 roda nos minutos 0, 15, 30 e 45 de cada hora que os outros campos permitirem.",
    },
    {
      question: "Por que meu job roda em mais dias do que eu esperava?",
      answer:
        "Se você define Dia do mês e Dia da semana ao mesmo tempo, o cron padrão executa o job quando qualquer um dos dois corresponde, e a descrição diz isso: 0 0 15 * 1 aparece como \"no dia 15 do mês ou em segunda-feira\" e roda no dia 15 e em toda segunda-feira. Deixe um dos dois campos em Todos (*) para restringir só pelo outro.",
    },
    {
      question: "Posso montar expressões com faixas ou listas?",
      answer:
        "Os menus oferecem valores únicos, alguns intervalos e os conjuntos de dias úteis e fins de semana. Para listas como 0,30 ou faixas como 9-17, copie a expressão, edite-a à mão e confira os horários de execução com o analisador de expressões cron.",
    },
    {
      question: "O gerador de cron usa o meu fuso horário?",
      answer:
        "Não. Uma expressão cron não tem fuso horário próprio. As horas que você escolhe são lidas no fuso horário do sistema que executa o job, que é UTC no GitHub Actions e em muitos servidores.",
    },
  ],
};
