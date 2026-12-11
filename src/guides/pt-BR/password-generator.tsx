import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Pool sizes, the entropy table and the no-digit odds are asserted in
// src/tools/__tests__/password-generator.test.tsx; the length handling, the symbol
// set and the other bit counts in src/tools/__tests__/password-generator-guide.test.tsx.

const entropyRows = [
  ["8", "38", "41", "48", "52"],
  ["12", "56", "62", "71", "78"],
  ["16", "75", "83", "95", "103"],
  ["20", "94", "103", "119", "129"],
  ["24", "113", "124", "143", "155"],
  ["32", "150", "165", "191", "207"],
];

export const guide: ToolGuide = {
  heading: "Gerador de senhas: senhas aleatórias fortes online",
  features: [
    "Comprimento de 4 a 128 caracteres, 16 por padrão",
    "Minúsculas, maiúsculas, números e símbolos, cada um ativável",
    "Caracteres aleatórios uniformes com crypto.getRandomValues, sem viés de módulo",
    "Copie a senha com um clique",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Gere uma senha forte">
        <P>
          Defina o <strong>Comprimento da senha (4-128)</strong>, escolha os{" "}
          <strong>Tipos de caractere</strong> e clique em <strong>Gerar senha</strong>. O
          resultado aparece em <strong>Senha gerada</strong> com um botão de copiar. Cada clique
          gera uma senha nova.
        </P>
        <P>
          O comprimento começa em 16. Qualquer valor abaixo de 4, incluindo 0, sobe para 4,
          qualquer valor acima de 128 desce para 128, e um campo vazio volta para 16. Se você
          desmarcar os quatro tipos de caractere, não há de onde sortear, então nenhuma senha é
          exibida.
        </P>
        <Table
          caption="Tipos de caractere e seus tamanhos"
          head={["Opção", "Caracteres", "Quantidade"]}
          rows={[
            ["Minúsculas (a-z)", <C key="c">abcdefghijklmnopqrstuvwxyz</C>, "26"],
            ["Maiúsculas (A-Z)", <C key="c">ABCDEFGHIJKLMNOPQRSTUVWXYZ</C>, "26"],
            ["Números (0-9)", <C key="c">0123456789</C>, "10"],
            ["Símbolos (!@#$%^&*...)", <C key="c">{"!@#$%^&*()_+-=[]{}|;:,.<>?"}</C>, "26"],
            ["Os quatro (padrão)", "", "88"],
          ]}
        />
      </Section>

      <Section title="Como os caracteres são escolhidos">
        <P>
          Os tipos selecionados são juntados em um único conjunto, e cada posição é sorteada dele
          de forma independente com{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>
          , a fonte aleatória criptograficamente segura do navegador. Um simples{" "}
          <C>value % 88</C> sobre um número aleatório de 32 bits favoreceria levemente alguns
          caracteres, então os sorteios que caem na faixa superior incompleta são descartados e
          sorteados de novo (amostragem por rejeição). Todos os caracteres do conjunto têm
          exatamente a mesma chance.
        </P>
        <P>
          Como cada posição é independente, a ferramenta não força um caractere de cada tipo. Com
          16 caracteres dos 88, cerca de 1 senha em 7 (14,5%) não tem nenhum dígito. Se um site
          exigir um dígito ou um símbolo e o resultado não tiver, gere outra.
        </P>
      </Section>

      <Section title="Qual deve ser o comprimento de uma senha?">
        <P>
          A força de uma senha aleatória é a sua entropia em bits: comprimento × log₂(tamanho do
          conjunto). Cada caractere do conjunto de 88 acrescenta cerca de 6,46 bits, um dígito
          sozinho só 3,32, e cada bit extra dobra o número de palpites de que um ataque de força
          bruta precisa.
        </P>
        <Table
          caption="Bits de entropia por comprimento e conjunto de caracteres"
          head={["Comprimento", "Minúsculas (26)", "Minúsculas + números (36)", "Letras + números (62)", "Os quatro (88)"]}
          rows={entropyRows}
        />
        <P>
          O comprimento rende mais que a variedade: 16 letras minúsculas (75 bits) superam 8
          caracteres dos quatro tipos (52 bits). O padrão de 16 caracteres dos quatro tipos dá
          cerca de 103 bits. Se um site rejeitar símbolos, dois caracteres a mais compensam: 18
          letras e dígitos dão cerca de 107 bits. Esses números só valem para senhas geradas
          aleatoriamente; uma senha que você inventa tem muito menos entropia do que o seu
          comprimento sugere.
        </P>
        <P>
          A{" "}
          <Ext href="https://pages.nist.gov/800-63-4/sp800-63b.html">SP 800-63B-4</Ext> do NIST
          aponta na mesma direção. Ela pede que os serviços exijam pelo menos 15 caracteres
          quando a senha é o único fator (8 com um segundo fator), aceitem pelo menos 64,
          abandonem regras de composição como &quot;uma maiúscula e um símbolo&quot;, parem de
          forçar trocas periódicas e permitam gerenciadores de senhas e a função de colar.
        </P>
      </Section>

      <Section title="Símbolos que causam problemas">
        <P>
          O conjunto de símbolos não tem aspas, barra invertida, crase, barra nem espaço, o que
          evita os piores problemas de escape. Alguns dos seus caracteres ainda exigem cuidado
          quando uma senha vai parar fora de um formulário de login:
        </P>
        <List>
          <Item>
            <C>$</C> é expandido dentro de strings do shell entre aspas duplas, então coloque o
            valor entre aspas simples na linha de comando.
          </Item>
          <Item>
            <C>#</C> inicia um comentário em scripts de shell e em muitos parsers de{" "}
            <C>.env</C> quando o valor não está entre aspas.
          </Item>
          <Item>
            <C>@</C>, <C>:</C>, <C>?</C>, <C>#</C> e <C>&amp;</C> têm significado em URLs, então
            uma senha dentro de uma connection string como <C>postgres://user:pass@host</C>{" "}
            precisa de percent-encoding. O{" "}
            <ToolLink id="url-encoder" locale="pt-BR">
              codificador de URL
            </ToolLink>{" "}
            faz isso.
          </Item>
        </List>
        <P>
          Para um segredo de máquina que só vive em arquivos de configuração, muitas vezes é mais
          simples desmarcar os símbolos e aumentar o comprimento, ou usar o{" "}
          <ToolLink id="random-string-generator" locale="pt-BR">
            gerador de strings aleatórias
          </ToolLink>{" "}
          com o conjunto Hex ou Alfanumérico.
        </P>
      </Section>

      <Section title="Um gerador de senhas online é seguro?">
        <P>
          Depende de onde vem a aleatoriedade e para onde vai o resultado. Aqui a aleatoriedade
          vem de <C>crypto.getRandomValues</C>, e não de <C>Math.random</C>, que não foi projetado
          para segredos. A senha é criada no seu navegador; a ferramenta não a envia a nenhum
          servidor nem a armazena, então, se você fechar a página sem copiá-la, ela se perde.
          Cole-a direto no seu gerenciador de senhas, e não em notas, chats ou capturas de tela.
        </P>
        <List>
          <Item>Use uma senha diferente para cada conta, para que um vazamento fique restrito a uma conta.</Item>
          <Item>Ative a autenticação de dois fatores onde o serviço oferecer.</Item>
          <Item>Troque uma senha quando houver um motivo, como um vazamento anunciado, e não por calendário.</Item>
        </List>
        <P>
          Uma senha não é um backup de carteira. Para criar uma frase de recuperação para uma
          carteira cripto, use o{" "}
          <ToolLink id="mnemonic-generator" locale="pt-BR">
            gerador de mnemônico BIP39
          </ToolLink>
          , e para gerar a impressão digital de um texto em vez de proteger uma conta, use o{" "}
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
      question: "Qual deve ser o comprimento da minha senha?",
      answer:
        "Pelo menos 15 caracteres quando a senha é a única coisa que protege a conta, que é o mínimo que a NIST SP 800-63B-4 pede que os serviços exijam. O padrão aqui, 16 caracteres dos quatro tipos, dá cerca de 103 bits de entropia. Com um gerenciador de senhas, 20 ou mais não custa nada.",
    },
    {
      question: "Toda senha gerada contém um número e um símbolo?",
      answer:
        "Não necessariamente. Cada caractere é sorteado de forma independente do conjunto que você escolhe, então cerca de 1 em cada 7 senhas de 16 caracteres não tem nenhum dígito. Se um site exigir um, gere outra.",
    },
    {
      question: "Este gerador de senhas é seguro?",
      answer:
        "A aleatoriedade vem do gerador criptográfico do navegador, crypto.getRandomValues, com amostragem por rejeição para que todos os caracteres tenham a mesma probabilidade. A senha é criada no seu navegador e não é enviada a lugar nenhum nem armazenada.",
    },
    {
      question: "Devo incluir símbolos?",
      answer:
        "Símbolos acrescentam entropia por caractere, mas o comprimento acrescenta mais. Se um site ou um arquivo de configuração tiver problemas com símbolos, desmarque-os e acrescente dois caracteres: 18 letras e dígitos dão cerca de 107 bits, mais do que 16 caracteres com símbolos.",
    },
    {
      question: "As senhas que eu gero são salvas?",
      answer:
        "Não. A ferramenta mantém a senha só na página e não a envia nem a armazena. Recarregar ou fechar a página faz com que ela se perca, então copie-a para o seu gerenciador de senhas antes.",
    },
  ],
};
