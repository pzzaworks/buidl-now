import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Counts and search results below match the tool with the pt-BR descriptions
// (src/i18n/messages/pt-BR.json), which the search also covers.

export const guide: ToolGuide = {
  heading: "Códigos de status HTTP: referência pesquisável",
  features: [
    "62 códigos de status HTTP de 100 a 511 com reason phrases",
    "Pesquise por código, nome ou descrição",
    "Filtre por classe: 1xx, 2xx, 3xx, 4xx e 5xx",
    "Descrição curta de cada código ao clicar",
  ],
  body: (
    <>
      <Section title="Consulte um código de status HTTP">
        <P>
          Digite em <strong>Pesquisar códigos de status</strong> para restringir a lista, ou use os
          botões de <strong>Filtrar por categoria</strong> para mostrar só uma classe. Um contador
          mostra quantos códigos correspondem, como{" "}
          <strong>Exibindo 10 de 62 códigos de status</strong>. Clique em um código para expandir a
          descrição e clique de novo para recolhê-la. <strong>Redefinir filtros</strong> limpa a
          pesquisa e a categoria.
        </P>
        <P>A pesquisa encontra qualquer trecho do código, da reason phrase ou da descrição:</P>
        <Table
          caption="Exemplos de pesquisa e os códigos que retornam"
          head={["Pesquisa", "Resultados"]}
          rows={[
            [<C key="q">40</C>, "400 a 409 (10 códigos)"],
            [<C key="q">5</C>, "Todo código com um 5: 205, 305, 405, 415, 425, 451 e todos os 11 códigos de 500 a 511"],
            [<C key="q">auth</C>, "203, 401, 407 e 511"],
            [<C key="q">redirect</C>, "307 e 308"],
            [<C key="q">teapot</C>, "418"],
          ]}
        />
        <P>
          Como as descrições são pesquisadas como texto simples, uma palavra curta pode ser
          encontrada dentro de uma mais longa: <C>rede</C> encontra 511 Network Authentication
          Required e também 205, cuja descrição contém &quot;redefina&quot;. Os espaços em volta
          da consulta são ignorados, então um <C> 404 </C> colado ainda encontra o 404.
        </P>
      </Section>

      <Section title="As cinco classes de status">
        <P>
          O primeiro dígito de um código de status é a sua classe. A{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc9110#section-15">RFC 9110, seção 15</Ext>{" "}
          define as cinco classes e a maioria dos códigos. Um cliente que recebe um código que não
          conhece deve tratá-lo como o código x00 da mesma classe, então um 4xx desconhecido é
          tratado como 400.
        </P>
        <Table
          caption="Classes de status HTTP"
          head={["Classe", "Significado", "Códigos na ferramenta"]}
          rows={[
            ["1xx informativo", "Resposta provisória; a final vem depois", "4"],
            ["2xx sucesso", "A requisição foi recebida, entendida e aceita", "10"],
            ["3xx redirecionamento", "O cliente precisa dar outro passo, geralmente seguir o Location", "8"],
            ["4xx Erro do cliente", "A requisição está errada ou não é permitida", "29"],
            ["5xx Erro do servidor", "O servidor falhou em uma requisição que parecia válida", "11"],
          ]}
        />
        <P>
          Vários códigos vêm de outras RFCs: 102, 207, 208, 423, 424, 507 e 508 do WebDAV e suas
          extensões, 103 da RFC 8297, 425 da RFC 8470, e 428, 429, 431 e 511 da RFC 6585. O{" "}
          <Ext href="https://www.iana.org/assignments/http-status-codes/http-status-codes.xhtml">
            registro de códigos de status da IANA
          </Ext>{" "}
          lista todos os códigos registrados com o documento que os define.
        </P>
      </Section>

      <Section title="Códigos fáceis de confundir">
        <List>
          <Item>
            <strong>401 vs 403.</strong> 401 significa que a requisição não tem credenciais
            válidas e vem com um cabeçalho <C>WWW-Authenticate</C>; fazer login pode resolver. 403
            significa que o servidor sabe quem você é, ou não se importa com isso, e mesmo assim
            recusa.
          </Item>
          <Item>
            <strong>301 e 302 vs 308 e 307.</strong> Os quatro redirecionam. Com 301 e 302, os
            clientes podem transformar um POST em GET ao seguir o redirecionamento; 308
            (permanente) e 307 (temporário) exigem o mesmo método e o mesmo corpo. 303 sempre
            significa &quot;busque o resultado com GET&quot;.
          </Item>
          <Item>
            <strong>400 vs 422.</strong> 400 é para uma requisição que o servidor não consegue
            interpretar. 422 é para uma requisição bem formada cujo conteúdo falha na validação,
            como um corpo JSON sem um campo obrigatório.
          </Item>
          <Item>
            <strong>404 vs 410.</strong> 404 diz que não há nada ali neste momento. 410 diz que o
            recurso foi removido de propósito e não vai voltar, o que permite que caches e
            crawlers o descartem.
          </Item>
          <Item>
            <strong>502, 503 e 504.</strong> 502 e 504 vêm de um gateway ou proxy: o upstream
            enviou uma resposta inválida (502) ou não respondeu a tempo (504). 503 significa que o
            próprio serviço está sobrecarregado ou fora do ar para manutenção, muitas vezes com um
            cabeçalho <C>Retry-After</C>.
          </Item>
          <Item>
            <strong>304 Not Modified</strong> não é um erro. Ele responde a uma requisição
            condicional (<C>If-None-Match</C> ou <C>If-Modified-Since</C>) e diz ao cliente para
            usar a cópia em cache.
          </Item>
        </List>
      </Section>

      <Section title="Nomes da RFC 9110">
        <P>
          As reason phrases seguem a RFC 9110. Duas delas foram renomeadas em relação às frases que
          muitos servidores e frameworks ainda enviam, e a ferramenta mostra o nome antigo ao lado
          do novo. Os dois nomes são pesquisáveis, então <C>payload</C> e{" "}
          <C>Content Too Large</C> encontram o 413:
        </P>
        <Table
          caption="Reason phrases renomeadas na RFC 9110"
          head={["Código", "Nome na RFC 9110", "Nome antigo"]}
          rows={[
            ["413", "Content Too Large", "Payload Too Large"],
            ["422", "Unprocessable Content", "Unprocessable Entity"],
          ]}
        />
        <P>
          A ferramenta lista o 418 como I&apos;m a Teapot, da RFC 2324 de 1º de abril; a RFC 9110
          marca o 418 como (Unused) e reservado. De qualquer forma, a reason phrase é apenas
          informativa: os clientes agem com base no número, e o HTTP/2 e o HTTP/3 nem enviam uma
          frase. O código 306 (não usado) não aparece na lista, assim como códigos de fornecedores,
          como o 499 do nginx ou a faixa 52x da Cloudflare, que não estão no registro da IANA.
        </P>
      </Section>

      <Section title="Verifique o código de status de uma URL">
        <P>
          Esta referência não faz requisições. Para ver o que um servidor realmente retorna, use o
          curl ou o seu próprio código:
        </P>
        <Pre label="Shell (curl)">{`
# Print only the status code
curl -s -o /dev/null -w '%{http_code}\\n' https://example.com

# Show the status line and response headers
curl -sI https://example.com
`}</Pre>
        <Pre label="JavaScript (fetch)">{`
const res = await fetch("https://example.com/api/items");
console.log(res.status, res.ok); // ok is true for 200-299
`}</Pre>
        <P>
          Note que o <C>fetch</C> não lança exceção em respostas 4xx ou 5xx; ele só rejeita em
          erros de rede, então verifique <C>res.ok</C> ou <C>res.status</C> por conta própria.
        </P>
      </Section>

      <Section title="Privacidade e ferramentas relacionadas">
        <P>
          A lista vem junto com a página, e a pesquisa e os filtros rodam no seu navegador. Nada do
          que você digita é enviado para lugar nenhum. Ao depurar a resposta de uma API, o{" "}
          <ToolLink id="json-formatter" locale="pt-BR">
            formatador de JSON
          </ToolLink>{" "}
          deixa o corpo legível, o{" "}
          <ToolLink id="jwt-decoder" locale="pt-BR">
            decodificador de JWT
          </ToolLink>{" "}
          ajuda com um 401 causado por um token expirado, e o{" "}
          <ToolLink id="url-encoder" locale="pt-BR">
            codificador de URL
          </ToolLink>{" "}
          corrige erros 400 causados por caracteres sem escape em uma query string.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Qual é a diferença entre 401 e 403?",
      answer:
        "401 Unauthorized significa que a requisição não tem credenciais válidas, e o servidor envia um cabeçalho WWW-Authenticate para que o cliente possa se autenticar. 403 Forbidden significa que o servidor entendeu a requisição e a recusa, e enviar as credenciais de novo não vai mudar isso.",
    },
    {
      question: "Devo usar 301 ou 308 para um redirecionamento permanente?",
      answer:
        "Os dois são permanentes. Com 301, os clientes podem transformar um POST em GET ao segui-lo. O 308 exige que o cliente repita o mesmo método e o mesmo corpo, então use 308 para endpoints de API que recebem POST, PUT ou DELETE, e 301 para simples mudanças de endereço de páginas.",
    },
    {
      question: "Quando uma API deve retornar 422 em vez de 400?",
      answer:
        "Retorne 400 quando a requisição não puder ser interpretada, por exemplo JSON quebrado ou um cabeçalho malformado. Retorne 422 quando a requisição estiver bem formada, mas o conteúdo for inválido, como um campo obrigatório ausente ou um valor fora do intervalo.",
    },
    {
      question: "Qual é a diferença entre 502, 503 e 504?",
      answer:
        "502 Bad Gateway e 504 Gateway Timeout vêm de um proxy ou load balancer: o servidor upstream enviou uma resposta inválida (502) ou não respondeu a tempo (504). 503 Service Unavailable significa que o próprio serviço não consegue tratar requisições no momento, por exemplo durante uma manutenção ou sobrecarga.",
    },
    {
      question: "Por que não encontro um código de status na lista?",
      answer:
        "A lista contém 62 códigos de 100 a 511, todos tirados do registro da IANA. Códigos de fornecedores, como o 499 do nginx ou os 520 a 527 da Cloudflare, não são registrados e não estão incluídos. Códigos renomeados na RFC 9110 podem ser encontrados por qualquer um dos nomes: Payload Too Large e Content Too Large encontram o 413.",
    },
  ],
};
