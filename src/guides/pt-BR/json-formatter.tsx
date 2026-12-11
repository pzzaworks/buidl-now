import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The formatted output, sizes and every error message below are asserted in
// src/tools/__tests__/json-formatter.test.tsx (messages as produced by V8).

export const guide: ToolGuide = {
  heading: "Formatador e validador de JSON online",
  features: [
    "Formate JSON com indentação de 2 espaços",
    "Minifique JSON em uma única linha",
    "Valide JSON e veja a mensagem de erro do parser",
    "Números, escapes de string e ordem das chaves mantidos exatamente como foram escritos",
    "Copie o resultado com um clique",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Formate, minifique ou valide JSON">
        <P>
          Cole o JSON em <strong>Entrada JSON</strong> e clique em{" "}
          <strong>Formatar (legível)</strong> para indentá-lo com 2 espaços por nível, ou em{" "}
          <strong>Minificar</strong> para colocá-lo em uma linha, sem espaços extras. Os dois
          botões validam primeiro. Uma entrada válida mostra <strong>JSON válido</strong> e o
          resultado, com um botão de copiar. Uma entrada inválida mostra{" "}
          <strong>JSON inválido:</strong> seguido da mensagem do próprio parser do seu navegador,
          para você saber o que quebrou e onde.
        </P>
        <P>
          A validação usa o <C>JSON.parse</C> nativo do navegador, que segue o padrão JSON (
          <Ext href="https://www.rfc-editor.org/rfc/rfc8259">RFC 8259</Ext>). A saída é então gerada
          a partir do seu texto original, não dos valores analisados, então números, escapes de
          string como <C>é</C> e a ordem das chaves saem exatamente como você os escreveu. Isso
          importa para inteiros grandes: uma ida e volta de parse e stringify transformaria{" "}
          <C>9007199254740993</C> em <C>9007199254740992</C>.
        </P>
        <Pre label="Formatar (legível)">{`
{"name":"Ada Lovelace","born":1815,"languages":["English","French"],"active":false}

{
  "name": "Ada Lovelace",
  "born": 1815,
  "languages": [
    "English",
    "French"
  ],
  "active": false
}
`}</Pre>
      </Section>

      <Section title="Erros comuns de JSON e como corrigir">
        <P>
          A maior parte do JSON inválido vem de escrever com a sintaxe de objetos do JavaScript,
          ou de texto que passou por um processador de texto. As mensagens abaixo são as que
          navegadores baseados no Chromium e o Node.js (ambos usam o motor V8) mostram para cada
          exemplo. O Firefox e o Safari usam outras palavras, e o texto pode mudar entre versões do
          navegador, mas a causa é a mesma.
        </P>
        <Table
          caption="Erros comuns de JSON, a mensagem do V8 e a correção"
          head={["Problema", "Entrada inválida", "Mensagem (Chromium, Node.js)", "Correção"]}
          rows={[
            [
              "Vírgula sobrando no final",
              <C key="i">{`{"name": "Ada", "born": 1815,}`}</C>,
              <C key="m">Expected double-quoted property name in JSON at position 29 (line 1 column 30)</C>,
              "Apague a vírgula depois do último item",
            ],
            [
              "Aspas simples",
              <C key="i">{`{'name': 'Ada'}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "Use aspas duplas em chaves e strings",
            ],
            [
              "Chave sem aspas",
              <C key="i">{`{name: "Ada"}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "Coloque aspas em todas as chaves: \"name\"",
            ],
            [
              "Comentário",
              <C key="i">{`{"name": "Ada" /* first programmer */}`}</C>,
              <C key="m">{`Expected ',' or '}' after property value in JSON at position 15 (line 1 column 16)`}</C>,
              "Remova comentários // e /* */; JSON não tem comentários",
            ],
            [
              "NaN ou undefined",
              <C key="i">{`{"born": NaN}`}</C>,
              <C key="m">{`Unexpected token 'N', "{"born": NaN}" is not valid JSON`}</C>,
              "Use null, um número ou uma string",
            ],
            [
              "Aspas tipográficas",
              <C key="i">{`{“name”: “Ada”}`}</C>,
              <C key="m">{`Expected property name or '}' in JSON at position 1 (line 1 column 2)`}</C>,
              "Troque as aspas curvas por aspas duplas retas",
            ],
            [
              "Vírgula faltando",
              <C key="i">{`{"name": "Ada" "born": 1815}`}</C>,
              <C key="m">{`Expected ',' or '}' after property value in JSON at position 15 (line 1 column 16)`}</C>,
              "Adicione uma vírgula entre os membros",
            ],
            [
              "Entrada cortada",
              <C key="i">{`{"languages": ["English", "French"`}</C>,
              <C key="m">{`Expected ',' or ']' after array element in JSON at position 34 (line 1 column 35)`}</C>,
              "Copie a resposta completa, incluindo os colchetes e chaves de fechamento",
            ],
            [
              "Chave de fechamento a mais",
              <C key="i">{`{"name": "Ada"}}`}</C>,
              <C key="m">Unexpected non-whitespace character after JSON at position 15 (line 1 column 16)</C>,
              "Remova o que vem depois do valor de nível superior",
            ],
          ]}
        />
        <P>
          <strong>Como ler a posição.</strong> A posição é um índice de caractere que começa em
          zero, e a linha e a coluna são contadas a partir de 1, então a posição 29 é o 30º
          caractere. Vá até ela no seu editor e olhe logo antes: uma vírgula sobrando no final, por
          exemplo, é apontada na chave de fechamento que vem depois dela. Versões mais antigas do
          Chrome e do Node.js usavam uma forma mais curta, como{" "}
          <C>{"Unexpected token } in JSON at position 29"}</C>.
        </P>
        <P>
          <strong>Caracteres invisíveis.</strong> Um arquivo salvo com marca de ordem de byte (BOM)
          começa com o caractere invisível U+FEFF, que o <C>JSON.parse</C> rejeita com{" "}
          <C>Unexpected token</C> e uma citação que parece não mostrar nada. Apague o primeiro
          caractere ou salve o arquivo de novo como UTF-8 sem BOM.
        </P>
      </Section>

      <Section title="Formatar vs minificar">
        <P>
          Formatar é para pessoas: revisar uma resposta de API, ler uma configuração ou fazer commit
          de um arquivo que outras pessoas vão comparar no diff. Minificar é para máquinas: remove
          todos os espaços e quebras de linha fora das strings, o que deixa payloads, fixtures e
          variáveis de ambiente menores e mantém um valor em uma única linha. O exemplo acima tem
          83 caracteres minificado e 113 caracteres formatado, cerca de 36% a mais para os mesmos
          dados. A diferença cresce com o aninhamento, porque cada nível acrescenta dois espaços a
          cada linha dentro dele.
        </P>
        <P>
          As duas operações só mudam os espaços em branco entre os tokens. Valores, ordem das
          chaves e chaves duplicadas ficam como estão; não há ordenação de chaves.
        </P>
      </Section>

      <Section title="Trabalhando com respostas de API">
        <List ordered>
          <Item>
            Nas ferramentas de desenvolvedor do seu navegador, abra a aba Network (Rede), selecione
            a requisição e copie a resposta dela.
          </Item>
          <Item>
            Cole-a aqui e clique em Formatar (legível) para lê-la, ou para ver por que o parse
            falha.
          </Item>
          <Item>
            <ToolLink id="json-path" locale="pt-BR">
              Consulte o JSON com um path
            </ToolLink>{" "}
            para extrair o campo de que você precisa, ou veja um array de objetos como uma grade com{" "}
            <ToolLink id="json-to-table" locale="pt-BR">
              JSON para tabela
            </ToolLink>
            .
          </Item>
          <Item>
            Converta-o com{" "}
            <ToolLink id="json-yaml" locale="pt-BR">
              JSON para YAML
            </ToolLink>{" "}
            ou{" "}
            <ToolLink id="csv-json" locale="pt-BR">
              CSV para JSON
            </ToolLink>{" "}
            quando outro sistema precisar de outro formato.
          </Item>
          <Item>
            Para ver o que mudou entre duas respostas, formate as duas e depois{" "}
            <ToolLink id="text-comparer" locale="pt-BR">
              compare os dois documentos JSON
            </ToolLink>
            . Formatar antes dá o mesmo layout aos dois, então só as mudanças reais aparecem.
          </Item>
        </List>
        <P>
          Está trabalhando com XML?{" "}
          <ToolLink id="xml-formatter" locale="pt-BR">
            O formatador de XML
          </ToolLink>{" "}
          indenta o XML e verifica se ele está bem formado.
        </P>
      </Section>

      <Section title="Privado por padrão">
        <P>
          A formatação e a validação rodam no seu navegador com o parser de JSON nativo. A
          ferramenta não faz nenhuma requisição de rede com a sua entrada, não a armazena e não tem
          links para salvar ou compartilhar, então nada do que você cola fica acessível em uma URL
          pública. Isso a torna adequada para respostas que contêm tokens, nomes de host internos
          ou dados de clientes, desde que você confie no dispositivo que está usando.
        </P>
      </Section>

      <Section title="JSON para desenvolvedores Web3">
        <P>
          ABIs de contratos, artefatos do compilador e metadados de NFT são todos JSON. Formate uma
          ABI para encontrar a assinatura de uma função ou de um evento e, depois, codifique ou
          decodifique chamadas com o{" "}
          <ToolLink id="abi-encoder" locale="pt-BR">
            codificador de ABI
          </ToolLink>
          . Para metadados de tokens, esta página verifica a sintaxe, e o{" "}
          <ToolLink id="nft-metadata-validator" locale="pt-BR">
            validador de metadados de NFT
          </ToolLink>{" "}
          verifica os campos que os marketplaces esperam, como name, image e attributes.
        </P>
        <P>
          Como a saída mantém cada número do jeito que foi escrito, valores como o máximo de um{" "}
          <C>uint256</C> ou um saldo em wei passam pela formatação dígito por dígito, mesmo quando
          estão armazenados como números JSON e não como strings. O seu próprio código ainda
          precisa de cuidado: o <C>JSON.parse</C> puro do JavaScript transforma esses números em
          valores de ponto flutuante e perde precisão acima de 2^53.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como formatar JSON online?",
      answer:
        "Cole o seu JSON na entrada e clique em Formatar (legível). A ferramenta o valida e o exibe com indentação de 2 espaços, pronto para copiar. Clique em Minificar para tê-lo em uma única linha.",
    },
    {
      question: "Por que o meu JSON é inválido?",
      answer:
        "As causas mais comuns são uma vírgula sobrando no final, aspas simples, chaves sem aspas, comentários, valores como NaN ou undefined, aspas tipográficas vindas de um processador de texto e entradas cortadas. A mensagem de erro mostra a posição do problema; olhe esse caractere e o que vem logo antes dele.",
    },
    {
      question: "O JSON permite vírgulas no final ou comentários?",
      answer:
        "Não. O JSON padrão (RFC 8259) não permite nenhum dos dois, e o JSON.parse rejeita ambos. Formatos como JSON5 ou JSONC os aceitam, mas precisam de um parser próprio.",
    },
    {
      question: "Qual é a diferença entre formatar e minificar JSON?",
      answer:
        "Formatar adiciona quebras de linha e indentação para que as pessoas consigam ler a estrutura. Minificar remove todos os espaços em branco fora das strings para deixar os dados o menor possível. As duas operações mantêm os mesmos valores.",
    },
    {
      question: "É seguro colar JSON em um formatador online?",
      answer:
        "Com esta ferramenta, o JSON é analisado e formatado por JavaScript no seu navegador e não é enviado a um servidor nem armazenado, e não há links compartilháveis. Ainda assim, evite colar segredos reais em um computador compartilhado ou não confiável.",
    },
    {
      question: "Como validar JSON?",
      answer:
        "Cole-o e clique em Formatar (legível) ou Minificar. Uma entrada válida mostra JSON válido; uma entrada inválida mostra a mensagem de erro do parser com a posição do problema. Isso verifica a sintaxe do JSON, não um JSON Schema.",
    },
  ],
};
