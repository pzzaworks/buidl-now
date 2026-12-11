import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The character sets, limits, messages and bit counts below are asserted in
// src/tools/__tests__/random-string-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Gerador de strings aleatórias: tokens, hex e chaves de API",
  features: [
    "Conjuntos de caracteres Alfanumérico, Hex, Numérico e Personalizado",
    "Conjunto personalizado montado a partir de minúsculas, maiúsculas, números e símbolos",
    "Comprimento de 1 a 512 caracteres, 32 por padrão",
    "Geração em lote, de 1 a 100 strings por vez",
    "Caracteres aleatórios uniformes do crypto.getRandomValues, sem viés de módulo",
  ],
  body: (
    <>
      <Section title="Gere strings aleatórias">
        <P>
          Escolha um <strong>Tipo de caractere</strong>, defina{" "}
          <strong>Comprimento (1-512)</strong> e <strong>Número de strings (1-100)</strong> e
          clique em <strong>Gerar string</strong> (ou <strong>Gerar strings</strong>, quando você
          pede mais de uma). Uma única string aparece em um campo com um botão de copiar; várias
          aparecem uma por linha, e o botão de copiar copia todas.
        </P>
        <P>
          O comprimento começa em 32. Os dois campos aceitam só números inteiros: um comprimento
          0, um campo vazio ou um valor acima de 512 mostra{" "}
          <strong>O comprimento deve ser um número inteiro de 1 a 512.</strong> abaixo do campo, e
          a quantidade mostra{" "}
          <strong>O número de strings deve ser um número inteiro de 1 a 100.</strong> do mesmo
          jeito. Enquanto um campo estiver inválido, clicar no botão não gera nada e limpa qualquer
          saída anterior.
        </P>
      </Section>

      <Section title="Conjuntos de caracteres">
        <Table
          caption="Tipos de caractere, os caracteres de cada um e a entropia por caractere"
          head={["Tipo de caractere", "Caracteres", "Tamanho do conjunto", "Bits por caractere"]}
          rows={[
            ["Alfanumérico (padrão)", <C key="c">a-z A-Z 0-9</C>, "62", "5.95"],
            ["Hex", <C key="c">0-9 a-f</C>, "16", "4"],
            ["Numérico", <C key="c">0-9</C>, "10", "3.32"],
            ["Personalizado, com as quatro opções marcadas", <C key="c">{"a-z A-Z 0-9 !@#$%^&*()_+-=[]{}|;:,.<>?"}</C>, "88", "6.46"],
          ]}
        />
        <P>
          <strong>Personalizado</strong> mostra quatro caixas de seleção em{" "}
          <strong>Incluir caracteres</strong>: Minúsculas, Maiúsculas e Números começam marcadas,
          Símbolos não. O conjunto de símbolos são os 26 caracteres{" "}
          <C>{"!@#$%^&*()_+-=[]{}|;:,.<>?"}</C>. A saída Hex sai em minúsculas e não tem o prefixo{" "}
          <C>0x</C>.
        </P>
        <P>
          Cada caractere é sorteado com{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>
          , e os sorteios que tornariam alguns caracteres mais prováveis que outros são rejeitados
          e refeitos, então cada caractere do conjunto tem exatamente a mesma chance. É o mesmo
          gerador que o{" "}
          <ToolLink id="password-generator" locale="pt-BR">
            gerador de senhas
          </ToolLink>{" "}
          usa.
        </P>
      </Section>

      <Section title="Qual deve ser o tamanho de um token?">
        <P>
          A entropia é o comprimento × os bits por caractere. 128 bits é uma meta comum para tokens
          que não podem ser adivinhados, e o{" "}
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html">
            OWASP Session Management Cheat Sheet
          </Ext>{" "}
          pede pelo menos 64 bits em um ID de sessão.
        </P>
        <Table
          caption="Comprimentos comuns e a sua entropia"
          head={["Configuração", "Entropia", "Uso típico"]}
          rows={[
            ["Numérico, 6 caracteres", "cerca de 19.9 bits", "Códigos de uso único, só com limite de tentativas"],
            ["Hex, 32 caracteres", "128 bits (16 bytes)", "IDs de requisição, tokens CSRF"],
            ["Alfanumérico, 22 caracteres", "cerca de 131 bits", "Menor string alfanumérica acima de 128 bits"],
            ["Alfanumérico, 32 caracteres (padrão)", "cerca de 190.5 bits", "Chaves de API, tokens de sessão"],
            ["Hex, 64 caracteres", "256 bits (32 bytes)", "Segredos de assinatura, chaves de criptografia em configuração"],
          ]}
        />
        <P>
          Dois caracteres hex formam um byte, então, quando uma biblioteca pede um segredo de 32
          bytes em hex, gere 64 caracteres hex.
        </P>
      </Section>

      <Section title="Casos especiais">
        <List>
          <Item>
            <strong>Zeros à esquerda.</strong> Strings Numérico e Hex podem começar com <C>0</C>.
            Guarde-as como texto; salvar <C>000123</C> em uma coluna de inteiros ou em uma planilha
            transforma o valor em <C>123</C>.
          </Item>
          <Item>
            <strong>Símbolos em arquivos de configuração.</strong> <C>$</C>, <C>#</C> e{" "}
            <C>&amp;</C> podem ser interpretados como variáveis, comentários ou separadores em
            shells, arquivos <C>.env</C> e URLs. Alfanumérico ou Hex evitam isso.
          </Item>
          <Item>
            <strong>Conjunto Personalizado vazio.</strong> Com todas as caixas desmarcadas não há
            de onde sortear, então a ferramenta mostra{" "}
            <strong>Selecione pelo menos um conjunto de caracteres para gerar uma string.</strong>{" "}
            e não gera nada até você marcar uma caixa.
          </Item>
          <Item>
            <strong>Não são únicas por construção.</strong> Strings aleatórias só são únicas na
            prática, e as curtas se repetem antes do que você imagina. Para IDs, adicione uma
            restrição de unicidade ou use o{" "}
            <ToolLink id="uuid-generator" locale="pt-BR">
              gerador de UUID
            </ToolLink>{" "}
            ou o{" "}
            <ToolLink id="nanoid-generator" locale="pt-BR">
              gerador de Nano ID
            </ToolLink>
            .
          </Item>
        </List>
      </Section>

      <Section title="O mesmo no código">
        <P>
          Quando um script ou um pipeline de deploy precisa de um segredo, crie-o onde ele é usado
          em vez de copiá-lo de uma página web:
        </P>
        <Pre label="Shell (OpenSSL)">{`openssl rand -hex 32`}</Pre>
        <Pre label="Node.js">{`import { randomBytes } from "node:crypto";

const secret = randomBytes(32).toString("hex"); // 64 hex characters`}</Pre>
        <P>Os dois imprimem 64 caracteres hex, como o tipo Hex com comprimento 64.</P>
      </Section>

      <Section title="Privado por padrão">
        <P>
          As strings são geradas no seu navegador e não são enviadas a um servidor nem
          armazenadas. Recarregar a página as descarta, então copie antes o que você precisa. Para
          tirar a impressão digital de um valor existente em vez de criar um novo, use o{" "}
          <ToolLink id="hash-generator" locale="pt-BR">
            gerador de hash
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como gerar uma chave de API aleatória?",
      answer:
        "Escolha Alfanumérico, mantenha o comprimento em 32 e clique em Gerar string. Isso dá cerca de 190 bits de entropia. Escolha Hex com comprimento 64 se o sistema espera uma chave de 32 bytes em hex.",
    },
    {
      question: "As strings são criptograficamente seguras?",
      answer:
        "Sim. Cada caractere é sorteado com crypto.getRandomValues, a fonte aleatória criptograficamente segura do navegador, com amostragem por rejeição para que todos os caracteres do conjunto tenham a mesma probabilidade.",
    },
    {
      question: "Como incluir símbolos?",
      answer:
        "Escolha Personalizado e marque Símbolos. O conjunto de símbolos é !@#$%^&*()_+-=[]{}|;:,.<>? e pode ser combinado com minúsculas, maiúsculas e números.",
    },
    {
      question: "Quantas strings posso gerar de uma vez?",
      answer:
        "Até 100, cada uma com até 512 caracteres. Elas aparecem uma por linha, e um único botão de copiar copia todas.",
    },
  ],
};
