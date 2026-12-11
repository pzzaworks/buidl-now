import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { exampleJwt, exampleJwtHeader, exampleJwtPayload } from "@/guides/en/jwt-decoder";

// The example token, its decoded parts and every error message below are asserted in
// src/tools/__tests__/jwt-decoder-guide.test.tsx (English source of this guide).

export const guide: ToolGuide = {
  heading: "Decodificador de JWT: leia o header e o payload de um JSON Web Token",
  features: [
    "Decodifique um JWT assim que colar",
    "Header e payload mostrados como JSON formatado, com botões de copiar",
    "Timestamps iat, exp e nbf mostrados como datas no seu horário local",
    "Segmentos Base64url brutos e assinatura exibidos",
    "Erros claros para tokens malformados",
    "Roda no seu navegador; o token nunca é enviado para lugar nenhum",
  ],
  body: (
    <>
      <Section title="Decodifique um JWT">
        <P>
          Cole um token em <strong>Token JWT</strong>. Ele é decodificado na hora, sem botão para
          clicar, em três painéis:
        </P>
        <List>
          <Item>
            <strong>Header</strong>: o segmento codificado e o JSON decodificado, normalmente o
            algoritmo de assinatura (<C>alg</C>) e o tipo (<C>typ</C>).
          </Item>
          <Item>
            <strong>Payload</strong>: o segmento codificado, as claims decodificadas como JSON e
            uma lista <strong>Claims de timestamp</strong> que transforma <C>iat</C>, <C>exp</C> e{" "}
            <C>nbf</C> em datas legíveis no fuso horário e no formato locais do seu navegador.
          </Item>
          <Item>
            <strong>Assinatura</strong>: o terceiro segmento, como aparece no token.
          </Item>
        </List>
        <Pre label="Token JWT">{exampleJwt}</Pre>
        <Pre label="Header decodificado">{JSON.stringify(exampleJwtHeader, null, 2)}</Pre>
        <Pre label="Payload decodificado">{JSON.stringify(exampleJwtPayload, null, 2)}</Pre>
        <P>
          Aqui, <C>iat</C> é 1516239022, ou seja, 2018-01-18 01:30:22 UTC; a lista Claims de
          timestamp o mostra como <strong>Emitido em (iat)</strong> no seu próprio fuso horário.
        </P>
      </Section>

      <Section title="Como um JWT é montado">
        <P>
          Um JSON Web Token, definido na{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7519">RFC 7519</Ext>, são três segmentos
          Base64url separados por pontos: <C>header.payload.signature</C>. O header e o payload
          são objetos JSON. A assinatura é calculada sobre os dois primeiros segmentos com o
          algoritmo indicado no header, segundo a{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7515">JSON Web Signature (RFC 7515)</Ext>
          . Base64url é Base64 com <C>-</C> e <C>_</C> no lugar de <C>+</C> e <C>/</C> e sem o
          preenchimento <C>=</C>; o decodificador restaura o preenchimento antes de decodificar.
        </P>
        <Table
          caption="Claims JWT registradas"
          head={["Claim", "Nome", "Significado"]}
          rows={[
            [<C key="c">iss</C>, "Issuer", "Quem criou e assinou o token"],
            [<C key="c">sub</C>, "Subject", "De quem o token trata, geralmente um ID de usuário"],
            [<C key="c">aud</C>, "Audience", "A qual serviço o token se destina"],
            [<C key="c">exp</C>, "Expiration time", "Segundos Unix a partir dos quais o token deve ser rejeitado"],
            [<C key="c">nbf</C>, "Not before", "Segundos Unix antes dos quais o token deve ser rejeitado"],
            [<C key="c">iat</C>, "Issued at", "Segundos Unix em que o token foi criado"],
            [<C key="c">jti</C>, "JWT ID", "Um ID único, usado para detectar replays"],
          ]}
        />
        <P>
          As três claims de tempo estão em segundos, não em milissegundos. Para conferir uma à
          mão, cole-a no{" "}
          <ToolLink id="epoch-converter" locale="pt-BR">conversor de timestamp Epoch</ToolLink>.
        </P>
      </Section>

      <Section title="Decodificar não é verificar">
        <P>
          Esta ferramenta só decodifica. Ela não verifica a assinatura e não compara{" "}
          <C>exp</C> ou <C>nbf</C> com a hora atual, então um token forjado ou expirado é
          decodificado tão bem quanto um válido. Qualquer pessoa com um token consegue ler o
          payload do mesmo jeito, o que significa:
        </P>
        <List>
          <Item>
            Nunca coloque segredos, senhas ou dados pessoais sensíveis no payload de um JWT, a
            menos que o token também seja criptografado (JWE).
          </Item>
          <Item>
            Nunca confie nas claims no servidor sem verificar a assinatura com uma biblioteca
            mantida, e fixe os algoritmos que você aceita. Tokens com{" "}
            <C>{`"alg": "none"`}</C> ou com um algoritmo inesperado devem ser rejeitados.
          </Item>
          <Item>
            Verifique <C>exp</C>, <C>nbf</C>, <C>iss</C> e <C>aud</C> em cada requisição. A{" "}
            <Ext href="https://www.rfc-editor.org/rfc/rfc8725">RFC 8725</Ext>, com as boas
            práticas atuais para JWT, lista os ataques mais comuns.
          </Item>
        </List>
      </Section>

      <Section title="Mensagens de erro e armadilhas">
        <Table
          caption="Erros do decodificador e a causa mais comum"
          head={["Mensagem", "Causa comum"]}
          rows={[
            [
              <C key="m">
                Formato de JWT inválido. Um JWT deve ter exatamente 3 partes separadas por pontos.
              </C>,
              "Só parte do token foi copiada, ou é um token JWE criptografado, que tem 5 partes",
            ],
            [
              <C key="m">Codificação base64 inválida</C>,
              "O token ainda tem o prefixo Bearer de um header Authorization, ou um segmento foi cortado",
            ],
            [<C key="m">JSON inválido no header</C>, "O primeiro segmento é decodificado, mas não resulta em JSON"],
            [<C key="m">JSON inválido no payload</C>, "O segundo segmento é decodificado, mas não resulta em JSON"],
          ]}
        />
        <P>
          Cole só o token: copie o que vem depois de <C>Bearer </C> no header, não o valor
          inteiro do header. Uma assinatura vazia, como em um token não protegido que termina com
          um ponto, é aceita e exibida como vazia.
        </P>
        <P>
          O header e o payload são lidos como UTF-8, como a{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7519#section-7.2">RFC 7519</Ext>{" "}
          exige, então claims com acentos, outros alfabetos ou emoji aparecem como foram
          escritas: um payload com <C>{`"name": "José Müller"`}</C> mostra <C>José Müller</C>.
        </P>
      </Section>

      <Section title="Privado por padrão">
        <P>
          Um JWT costuma ser uma credencial ativa: quem o tem pode agir como o usuário até ele
          expirar. Este decodificador roda inteiramente no seu navegador. O token não é enviado a
          um servidor, não é registrado em log nem armazenado, e não há link de
          compartilhamento. Mesmo assim, prefira tokens de teste ou expirados quando puder, e
          trate um token de produção colado aqui como uma senha.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            <ToolLink id="base64-text" locale="pt-BR">Codificador e decodificador Base64</ToolLink>{" "}
            para segmentos individuais.
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="pt-BR">Formatador de JSON</ToolLink> para
            inspecionar payloads grandes.
          </Item>
          <Item>
            <ToolLink id="epoch-converter" locale="pt-BR">Conversor de timestamp Epoch</ToolLink>{" "}
            para valores de <C>exp</C>, <C>iat</C> e <C>nbf</C>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como decodifico um JWT?",
      answer:
        "Cole o token no campo Token JWT. O header e o payload aparecem na hora como JSON formatado, e iat, exp e nbf também são mostrados como datas no seu horário local.",
    },
    {
      question: "Esta ferramenta verifica a assinatura do JWT?",
      answer:
        "Não. Ela só decodifica o header e o payload e mostra o segmento da assinatura. Verifique os tokens no servidor com uma biblioteca JWT e a chave correta antes de confiar em qualquer claim.",
    },
    {
      question: "É seguro colar um JWT aqui?",
      answer:
        "O token é decodificado no seu navegador e não é enviado a um servidor nem armazenado. Ainda assim, um JWT é uma credencial, então prefira tokens de teste ou expirados e nunca compartilhe um token ativo.",
    },
    {
      question: "Por que recebo Codificação base64 inválida?",
      answer:
        "Normalmente a entrada ainda contém o prefixo Bearer de um header Authorization, ou o token foi cortado ao copiar. Cole apenas os três segmentos separados por pontos.",
    },
    {
      question: "O que significam exp, iat e nbf?",
      answer:
        "São timestamps Unix em segundos: exp é quando o token expira, iat é quando ele foi emitido e nbf é o momento antes do qual ele não é válido.",
    },
  ],
};
