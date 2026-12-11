import type { ToolGuide } from "@/guides/types";
import { C, Ext, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

export const guide: ToolGuide = {
  heading: "Gerador de UUID: UUIDs v4 aleatórios online",
  features: [
    "Gere UUIDs aleatórios da versão 4",
    "Geração em lote, de 1 a 100 UUIDs por vez",
    "Aleatoriedade criptograficamente segura via crypto.randomUUID()",
    "Um UUID por linha, copie todos com um clique",
  ],
  body: (
    <>
      <Section title="Gere UUIDs">
        <P>
          Informe quantos UUIDs você precisa, de 1 a 100, e clique em <strong>Gerar</strong>. Um
          único UUID aparece em um campo; mais de um aparecem um por linha, prontos para colar em
          código, fixtures, arquivos de seed ou linhas de banco de dados. O botão de copiar copia a
          lista inteira. Um número acima de 100 é limitado a 100, e 0 ou um campo vazio gera um
          UUID.
        </P>
        <P>
          Todo valor é um UUID aleatório da versão 4 gerado pelo{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID">
            crypto.randomUUID()
          </Ext>{" "}
          do navegador, que usa um gerador de números aleatórios criptograficamente seguro. Os
          UUIDs são criados no seu navegador e a ferramenta não os envia nem os armazena.
        </P>
      </Section>

      <Section title="Como é um UUID v4">
        <P>
          Um UUID tem 128 bits escritos como 32 dígitos hexadecimais em cinco grupos, 8-4-4-4-12,
          totalizando 36 caracteres com os hifens. Em um UUID da versão 4, só duas posições são
          fixas:
        </P>
        <Pre label="Estrutura">{`550e8400-e29b-41d4-a716-446655440000
xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
              ^    ^
              |    y = 8, 9, a or b (variant)
              4 = version`}</Pre>
        <Table
          caption="Partes de um UUID v4"
          head={["Parte", "No exemplo", "Significado"]}
          rows={[
            ["Primeiro dígito do grupo 3", <C key="v">4</C>, "Versão 4: aleatório"],
            [
              "Primeiro dígito do grupo 4",
              <C key="y">a</C>,
              "Bits de variante 10, então esse dígito é sempre 8, 9, a ou b",
            ],
            ["Os outros 30 dígitos e os 2 bits menos significativos de y", "Hex aleatório", "122 bits aleatórios"],
          ]}
        />
        <P>
          128 bits menos 4 bits de versão menos 2 bits de variante sobram 122 bits aleatórios. Os
          dois campos são definidos na{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9562">RFC 9562</Ext>, que substituiu a RFC
          4122 em 2024.
        </P>
      </Section>

      <Section title="Dois UUIDs podem colidir?">
        <P>
          Na teoria, sim; na prática, não. Com 2<sup>122</sup> valores possíveis (cerca de 5,32 ×
          10<sup>36</sup>), o limite do aniversário diz que são necessários aproximadamente a raiz
          quadrada dessa quantidade de UUIDs antes que uma repetição se torne provável:
        </P>
        <Pre label="Limite do aniversário">{`n ≈ sqrt(2 × 2^122 × ln 2) ≈ 2.71 × 10^18`}</Pre>
        <P>
          Isso dá cerca de 2,71 quintilhões de UUIDs v4 para uma chance de 50% de uma única
          colisão, ou cerca de 86 anos gerando um bilhão de UUIDs por segundo. Mesmo 103 trilhões
          de UUIDs mantêm a chance de qualquer colisão em cerca de uma em um bilhão.
        </P>
        <P>
          Esses números pressupõem uma boa fonte de aleatoriedade. Um gerador fraco como{" "}
          <C>Math.random()</C> pode repetir muito antes, e é por isso que esta ferramenta usa{" "}
          <C>crypto.randomUUID()</C>.
        </P>
      </Section>

      <Section title="UUID v4 vs v7 vs v1 como chaves de banco de dados">
        <Table
          caption="Versões de UUID comparadas"
          head={["Versão", "Formado por", "Ordena por tempo", "Atenção a"]}
          rows={[
            ["v4", "122 bits aleatórios", "Não", "Inserções aleatórias espalhadas por um índice B-tree"],
            [
              "v7",
              "Tempo Unix de 48 bits em milissegundos, seguido de bits aleatórios",
              "Sim",
              "Revela quando o ID foi criado",
            ],
            [
              "v1",
              "Timestamp de 60 bits, sequência de clock e ID do nó",
              "Não como texto",
              "O ID do nó muitas vezes é o endereço MAC",
            ],
          ]}
        />
        <P>
          O v4 é o padrão seguro para IDs que não podem revelar nada. Como chave primária em um
          índice B-tree (PostgreSQL, MySQL InnoDB), porém, cada novo valor aleatório cai em uma
          página aleatória, o que custa divisões de página e falhas de cache em tabelas grandes. A
          versão 7 começa com um timestamp, então os IDs novos ficam lado a lado no fim do índice e
          continuam únicos entre máquinas. A RFC 9562 recomenda o v7 em vez do v1 e do v6 para
          sistemas novos. O PostgreSQL 18 traz uma função <C>uuidv7()</C> e o Python 3.14
          adiciona <C>uuid.uuid7()</C>. Esta ferramenta gera só v4.
        </P>
      </Section>

      <Section title="UUID vs GUID vs Nano ID">
        <P>
          GUID (globally unique identifier) é o nome que a Microsoft dá ao mesmo valor de 128 bits,
          e a RFC 9562 observa que os UUIDs também são conhecidos como GUIDs. As ferramentas da
          Microsoft costumam exibir GUIDs em maiúsculas ou entre chaves, e a estrutura{" "}
          <C>GUID</C> do Windows armazena os três primeiros grupos em ordem de bytes little-endian,
          mas a forma em texto identifica o mesmo valor.
        </P>
        <P>
          Quando 36 caracteres são longos demais para uma URL ou um código curto, use{" "}
          <ToolLink id="nanoid-generator" locale="pt-BR">
            IDs mais curtos e seguros para URL
          </ToolLink>
          : um Nano ID padrão tem 21 caracteres de um alfabeto de 64 símbolos, o que dá 126 bits
          aleatórios. Para tirar a impressão digital de um conteúdo em vez de nomeá-lo, use um{" "}
          <ToolLink id="hash-generator" locale="pt-BR">
            gerador de hash
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Gere um UUID no código">
        <Pre label="JavaScript / TypeScript (navegadores, Node.js 19+)">{`const id = crypto.randomUUID();`}</Pre>
        <Pre label="Python">{`import uuid

id = str(uuid.uuid4())`}</Pre>
        <Pre label="PostgreSQL 13+">{`SELECT gen_random_uuid();`}</Pre>
        <Pre label="Go (github.com/google/uuid)">{`import "github.com/google/uuid"

id := uuid.NewString()`}</Pre>
        <P>
          Nos navegadores, <C>crypto.randomUUID()</C> precisa de um contexto seguro (HTTPS ou
          localhost). Versões mais antigas do Node.js o exportam a partir de <C>node:crypto</C>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como gerar um UUID online?",
      answer:
        "Deixe a quantidade em 1 e clique em Gerar UUID, depois copie o valor. O UUID é um valor aleatório da versão 4 criado no seu navegador.",
    },
    {
      question: "Os valores UUID v4 são únicos?",
      answer:
        "Não há garantia, mas uma colisão é extremamente improvável. Um UUID v4 tem 122 bits aleatórios, então você precisaria de cerca de 2,71 quintilhões deles para ter 50% de chance de uma duplicata, desde que a fonte de aleatoriedade seja criptograficamente segura.",
    },
    {
      question: "Qual é a diferença entre UUID v4 e v7?",
      answer:
        "O v4 é totalmente aleatório, exceto pelos bits de versão e de variante. O v7 começa com um timestamp Unix de 48 bits em milissegundos, então os IDs v7 são ordenados pela hora de criação e indexam melhor como chaves de banco de dados, mas revelam quando foram gerados.",
    },
    {
      question: "UUID é a mesma coisa que GUID?",
      answer:
        "Sim. GUID é o nome que a Microsoft dá ao mesmo identificador de 128 bits. As ferramentas da Microsoft podem exibi-lo em maiúsculas ou entre chaves, mas o valor é o mesmo.",
    },
    {
      question: "Posso gerar UUIDs em lote?",
      answer:
        "Sim. Defina a quantidade como qualquer número de 1 a 100 e clique em Gerar UUIDs. Eles aparecem um por linha, e o botão de copiar copia a lista inteira.",
    },
    {
      question: "É seguro usar um UUID v4 como token secreto?",
      answer:
        "Não como a sua única proteção. Os valores do crypto.randomUUID() são difíceis de adivinhar, mas a RFC 9562 alerta contra presumir que UUIDs são difíceis de adivinhar e contra usá-los como credenciais de segurança. Para tokens de sessão ou chaves de API, use um gerador de tokens aleatórios dedicado e trate o token como um segredo.",
    },
  ],
};
