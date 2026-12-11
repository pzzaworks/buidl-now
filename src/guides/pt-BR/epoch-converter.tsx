import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "Conversor de epoch: timestamp Unix para data e vice-versa",
  features: [
    "Tempo Unix epoch atual, ao vivo",
    "Timestamp Unix para data ISO 8601 (UTC)",
    "Data para timestamp Unix",
    "Detecção automática de segundos, milissegundos, microssegundos e nanossegundos",
    "Conversão em lote, um timestamp por linha",
    "Segundos para dias, horas, minutos e segundos",
  ],
  body: (
    <>
      <Section title="Converta um timestamp Unix">
        <P>
          A caixa no topo mostra o tempo Unix epoch atual em segundos, avançando a cada segundo,
          com o mesmo instante como data em UTC logo abaixo. Embaixo dela ficam quatro painéis:
        </P>
        <List>
          <Item>
            <strong>Timestamp e data.</strong> Digite ou cole um timestamp e a data ISO 8601
            aparece enquanto você digita, com a unidade detectada (<C>s</C>, <C>ms</C>,{" "}
            <C>µs</C> ou <C>ns</C>) ao lado do campo. Também funciona ao contrário: digite uma
            data no segundo campo e o timestamp em segundos aparece. Clicar em{" "}
            <strong>Timestamp para data legível</strong> com o campo vazio carrega o segundo
            atual.
          </Item>
          <Item>
            <strong>Entrada manual de data.</strong> Preencha ano, mês e dia, e opcionalmente
            hora, minuto e segundo, para obter o timestamp em segundos. Esses campos são lidos no
            fuso horário local do seu navegador.
          </Item>
          <Item>
            <strong>Conversão em lote.</strong> Cole vários timestamps, um por linha, e converta
            todos de uma vez.
          </Item>
          <Item>
            <strong>Segundos para dias, horas, minutos.</strong> Divide uma duração em partes:{" "}
            <C>90061</C> vira <C>1 dia, 1 hora, 1 minuto, 1 segundo</C>.
          </Item>
        </List>
        <P>
          Tudo é calculado no seu navegador; a ferramenta não envia nem armazena seus timestamps.
        </P>
      </Section>

      <Section title="Segundos ou milissegundos?">
        <P>
          Um timestamp Unix conta o tempo desde 1970-01-01T00:00:00Z, mas cada sistema conta em
          uma unidade: ferramentas Unix e a maioria das APIs usam segundos, o JavaScript usa
          milissegundos, e alguns bancos de dados, sistemas de tracing e logs de alta resolução
          usam microssegundos ou nanossegundos. O conversor escolhe a unidade pelo tamanho do
          número:
        </P>
        <Table
          caption="Unidades de timestamp e como são detectadas"
          head={["Unidade", "Dígitos hoje", "Lido nesta unidade quando o valor é", "2024-01-01T00:00:00Z"]}
          rows={[
            ["Segundos (s)", "10", "menor que 10^11", <C key="e">1704067200</C>],
            ["Milissegundos (ms)", "13", "de 10^11 até 10^14", <C key="e">1704067200000</C>],
            ["Microssegundos (µs)", "16", "de 10^14 até 10^17", <C key="e">1704067200000000</C>],
            ["Nanossegundos (ns)", "19", "10^17 ou mais", <C key="e">1704067200000000000</C>],
          ]}
        />
        <P>
          Comparar magnitudes em vez de contar dígitos mantém corretos os valores curtos e os
          negativos. <C>946684800</C> tem só 9 dígitos, mas é lido como segundos e resulta em{" "}
          <C>2000-01-01T00:00:00.000Z</C>; <C>0</C> é o próprio epoch, e <C>-86400</C> é um dia
          antes, <C>1969-12-31T00:00:00.000Z</C>. Uma fração decimal também é aceita, então um
          valor de <C>time.time()</C> do Python como <C>1700000000.123</C> vira{" "}
          <C>2023-11-14T22:13:20.123Z</C>.
        </P>
        <P>
          Há dois limites que vale conhecer. A saída tem precisão de milissegundos, então os
          dígitos extras de microssegundos e nanossegundos são descartados:{" "}
          <C>1704067200123456789</C> aparece como <C>2024-01-01T00:00:00.123Z</C>. Além disso, as
          faixas só se sobrepõem nas bordas: um timestamp em milissegundos de antes de 1973-03-03
          (abaixo de 10^11) é lido como segundos, e um valor em segundos depois do ano 5138 seria
          lido como milissegundos.
        </P>
      </Section>

      <Section title="Obtenha o epoch atual na sua linguagem">
        <P>
          Cada linha indica se retorna segundos ou milissegundos; confundir os dois é o bug de
          timestamp mais comum.
        </P>
        <Pre label="JavaScript / TypeScript">{`Math.floor(Date.now() / 1000);              // seconds
Date.now();                                 // milliseconds
new Date(1704067200 * 1000).toISOString();  // "2024-01-01T00:00:00.000Z"`}</Pre>
        <Pre label="Python">{`import time
from datetime import datetime, timezone

int(time.time())   # seconds
time.time_ns()     # nanoseconds
datetime.fromtimestamp(1704067200, tz=timezone.utc).isoformat()
# '2024-01-01T00:00:00+00:00'`}</Pre>
        <Pre label="Go">{`time.Now().Unix()       // seconds
time.Now().UnixMilli()  // milliseconds (Go 1.17+)
time.Unix(1704067200, 0).UTC().Format(time.RFC3339)  // "2024-01-01T00:00:00Z"`}</Pre>
        <Pre label="Rust">{`use std::time::{SystemTime, UNIX_EPOCH};

let since_epoch = SystemTime::now()
    .duration_since(UNIX_EPOCH)
    .expect("system clock is before 1970");
let seconds: u64 = since_epoch.as_secs();   // seconds
let millis: u128 = since_epoch.as_millis(); // milliseconds`}</Pre>
        <Pre label="Solidity">{`uint256 nowSeconds = block.timestamp; // seconds`}</Pre>
        <Pre label="SQL">{`-- PostgreSQL
SELECT floor(extract(epoch FROM now()))::bigint;  -- seconds
SELECT to_timestamp(1704067200);                  -- timestamptz

-- MySQL
SELECT UNIX_TIMESTAMP();                          -- seconds

-- SQLite 3.38+
SELECT unixepoch();                               -- seconds
SELECT datetime(1704067200, 'unixepoch');         -- '2024-01-01 00:00:00'`}</Pre>
        <Pre label="Shell">{`date +%s                  # seconds
date -u -d @1704067200    # GNU date (Linux): timestamp to date
date -u -r 1704067200     # BSD date (macOS): timestamp to date`}</Pre>
      </Section>

      <Section title="UTC, ISO 8601 e fusos horários">
        <P>
          Um timestamp Unix não tem fuso horário: ele nomeia um instante, o mesmo em todo lugar. O
          conversor mostra esse instante no formato ISO 8601 em UTC, por exemplo{" "}
          <C>2024-01-01T00:00:00.000Z</C>. O <C>Z</C> no final significa UTC (deslocamento zero).
          Para ler no horário local, some o seu deslocamento: o mesmo instante é 09:00 de 1º de
          janeiro em Tóquio (UTC+9) e 19:00 de 31 de dezembro em Nova York (UTC-5). O tempo Unix
          também ignora os segundos bissextos, então todo dia tem exatamente 86.400 segundos.
        </P>
        <SubSection title="Como as datas que você digita são lidas">
          <List>
            <Item>
              Com <C>Z</C> ou um deslocamento, a data é exata: <C>2024-01-01T03:00:00+03:00</C>{" "}
              resulta em <C>1704067200</C>.
            </Item>
            <Item>
              Uma data sozinha, como <C>2024-01-01</C>, é meia-noite em UTC e também resulta em{" "}
              <C>1704067200</C>.
            </Item>
            <Item>
              Uma data e hora sem deslocamento, como <C>2024-01-01T00:00:00</C>, e os campos de
              Entrada manual de data usam o fuso horário local do seu navegador. Adicione{" "}
              <C>Z</C> quando quiser dizer UTC.
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Converta timestamps em lote">
        <P>
          Copie uma coluna de timestamps de um log, de um CSV ou do resultado de uma consulta ao
          banco, cole em Conversão em lote e clique no botão. Cada linha é convertida
          separadamente, com a sua própria detecção de unidade, então segundos e milissegundos
          podem vir misturados. Linhas em branco são ignoradas e qualquer coisa que não seja um
          timestamp é marcada como Inválido:
        </P>
        <Pre label="Timestamps (um por linha)">{`1609459200
1640995200000
1672531200
hello`}</Pre>
        <Pre label="Resultados">{`1609459200 → 2021-01-01T00:00:00.000Z
1640995200000 → 2022-01-01T00:00:00.000Z
1672531200 → 2023-01-01T00:00:00.000Z
hello → Inválido`}</Pre>
        <P>
          O resultado tem um botão de copiar, para você colar a coluna convertida de volta nas
          suas anotações ou no seu ticket.
        </P>
      </Section>

      <Section title="O problema do ano 2038">
        <P>
          Muitos sistemas antigos guardam o tempo Unix como um inteiro de 32 bits com sinal, em
          segundos. O maior valor possível é 2<sup>31</sup> - 1 = <C>2147483647</C>, que
          corresponde a <C>2038-01-19T03:14:07.000Z</C>. Um segundo depois o contador dá a volta
          para <C>-2147483648</C>, que esses sistemas leem como <C>1901-12-13T20:45:52.000Z</C>.
        </P>
        <P>
          A solução é um valor de tempo de 64 bits, que os sistemas operacionais e as linguagens
          modernas de 64 bits já usam. O risco está em dispositivos, formatos de arquivo,
          protocolos e colunas de banco de dados antigos de 32 bits: o tipo <C>TIMESTAMP</C> do
          MySQL, por exemplo, para em 2038-01-19 03:14:07 UTC. Campos de 32 bits sem sinal duram
          mais, até <C>4294967295</C> = <C>2106-02-07T06:28:15.000Z</C>. As datas do JavaScript não
          são afetadas: elas contam milissegundos em um float de 64 bits e vão muito além das duas
          datas.
        </P>
      </Section>

      <Section title="Timestamps em blockchain">
        <P>
          O Ethereum e outras redes EVM usam o mesmo relógio. Em Solidity, <C>block.timestamp</C>{" "}
          é o horário do bloco em segundos Unix como <C>uint256</C>, então dá para colá-lo direto
          no conversor. Desde o Merge, os slots do Ethereum ficam a 12 segundos de distância,
          então o intervalo entre dois blocos da mainnet é sempre um múltiplo de 12 segundos.
          Lembre-se de que o timestamp pertence ao bloco, não ao momento em que a transação foi
          enviada.
        </P>
        <P>
          Para ir da altura de um bloco até o seu horário, use{" "}
          <ToolLink id="block-timestamp-converter" locale="pt-BR">
            número de bloco para timestamp
          </ToolLink>
          . Para o contexto sobre o próprio epoch, veja{" "}
          <Ext href="https://en.wikipedia.org/wiki/Unix_time">Unix time na Wikipédia</Ext>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Qual é o tempo Unix epoch atual?",
      answer:
        "É o número de segundos desde 1970-01-01T00:00:00Z, e a caixa no topo desta página mostra esse valor ao vivo, atualizado a cada segundo. No código, Math.floor(Date.now() / 1000) em JavaScript ou int(time.time()) em Python retornam o mesmo valor.",
    },
    {
      question: "Por que meu timestamp tem 13 dígitos?",
      answer:
        "Ele está em milissegundos, a unidade que o Date.now() do JavaScript usa. Divida por 1000 para ter segundos, ou cole como está: o conversor detecta milissegundos automaticamente, assim como microssegundos de 16 dígitos e nanossegundos de 19 dígitos.",
    },
    {
      question: "Como converto tempo epoch em data?",
      answer:
        "Cole o timestamp no campo Timestamp Unix e a data ISO 8601 em UTC aparece enquanto você digita. Por exemplo, 1704067200 vira 2024-01-01T00:00:00.000Z.",
    },
    {
      question: "Um timestamp Unix está em UTC?",
      answer:
        "Um timestamp Unix não tem fuso horário próprio: ele conta os segundos desde a meia-noite UTC de 1º de janeiro de 1970, então o mesmo número significa o mesmo instante em qualquer lugar. Este conversor o mostra como uma data em UTC terminada em Z.",
    },
    {
      question: "O que acontece em 2038?",
      answer:
        "Em 2038-01-19T03:14:07Z, o tempo Unix passa de 2147483647, o maior inteiro de 32 bits com sinal. Sistemas que ainda guardam o tempo em 32 bits dão a volta para um valor negativo que é lido como dezembro de 1901; sistemas de 64 bits não são afetados.",
    },
    {
      question: "Como obtenho o timestamp atual em JavaScript ou Python?",
      answer:
        "Em JavaScript, Date.now() retorna milissegundos e Math.floor(Date.now() / 1000) retorna segundos. Em Python, int(time.time()) retorna segundos e time.time_ns() retorna nanossegundos.",
    },
  ],
};
