import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every digest below is asserted in src/tools/__tests__/hash-generator-guide.test.tsx
// against the tool itself; the shell outputs match the same values.

export const guide: ToolGuide = {
  heading: "Gerador de hash: MD5, SHA-1, SHA-256 e SHA-512 online",
  features: [
    "MD5, SHA-1, SHA-256 e SHA-512 do mesmo texto de uma só vez",
    "Os digests são atualizados enquanto você digita",
    "Texto codificado em UTF-8 antes do hash",
    "Saída em hex minúsculo com um botão de copiar por algoritmo",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Gere o hash de um texto com quatro algoritmos de uma vez">
        <P>
          Digite ou cole em <strong>Texto de entrada</strong> e os quatro campos em{" "}
          <strong>Hashes</strong> são preenchidos enquanto você digita: MD5, SHA-1, SHA-256 e
          SHA-512, cada um em hexadecimal minúsculo com o seu próprio botão de copiar.{" "}
          <strong>Gerar</strong> recalcula os digests do texto atual e <strong>Redefinir</strong>{" "}
          limpa tudo. Uma entrada vazia não mostra nenhum digest.
        </P>
        <P>
          O texto é codificado em UTF-8 antes do hash, que é o que a maioria das ferramentas de
          linha de comando e linguagens de programação faz com uma string. A ferramenta só gera
          hash de texto; ela não tem upload de arquivo, então, para o checksum de um arquivo
          baixado, use os comandos mais abaixo.
        </P>
        <Pre label="Entrada: Hello, World!">{`
MD5      65a8e27d8879283831b664bd8b7f0ad4
SHA-1    0a0a9f2a6772942557ab5355d76af442f8f65e01
SHA-256  dffd6021bb2bd5b0af676290809ec3a53191dd81c7f70a4b28688a362182986f
SHA-512  374d794a95cdcfd8b35993185fef9ba368f160d8daf432d08ba9f1ed1e5abe6cc69291e0fa2fe0006a52570ef18c19def4e617c33ce52ef0a6e5fbe318cb0387
`}</Pre>
      </Section>

      <Section title="Os quatro algoritmos comparados">
        <Table
          caption="Algoritmos de hash oferecidos pela ferramenta"
          head={["Algoritmo", "Tamanho do digest", "Caracteres hex", "Definido em", "Resistência a colisões"]}
          rows={[
            [
              "MD5",
              "128 bits",
              "32",
              <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc1321">RFC 1321</Ext>,
              "Quebrado: é possível gerar colisões em hardware comum",
            ],
            [
              "SHA-1",
              "160 bits",
              "40",
              <Ext key="s" href="https://csrc.nist.gov/pubs/fips/180-4/upd1/final">FIPS 180-4</Ext>,
              "Quebrado: colisões práticas já foram publicadas",
            ],
            ["SHA-256", "256 bits", "64", "FIPS 180-4 (SHA-2)", "Nenhum ataque prático conhecido"],
            ["SHA-512", "512 bits", "128", "FIPS 180-4 (SHA-2)", "Nenhum ataque prático conhecido"],
          ]}
        />
        <P>
          MD5 e SHA-1 ainda servem como checksums contra corrupção acidental, e muitas páginas de
          download e sistemas mais antigos ainda os publicam. Eles não são seguros quando alguém
          poderia criar duas entradas diferentes com o mesmo hash, como em assinaturas ou
          certificados. A{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc6151">RFC 6151</Ext> trata das fraquezas
          do MD5, e o NIST está{" "}
          <Ext href="https://csrc.nist.gov/news/2022/nist-transitioning-away-from-sha-1-for-all-apps">
            aposentando o SHA-1
          </Ext>{" "}
          para todas as aplicações. Escolha SHA-256 para qualquer coisa nova, ou SHA-512 quando um
          formato ou protocolo pedir o digest mais longo.
        </P>
      </Section>

      <Section title="Por que o seu hash não bate">
        <P>
          Um hash muda completamente quando um único byte da entrada muda, então uma divergência
          quase sempre significa que a entrada não é idêntica byte a byte. Trocar uma letra já
          basta: o SHA-256 de <C>Hello, world!</C> é <C>315f5bdb76d0…</C>, nada parecido com o{" "}
          <C>dffd6021bb2b…</C> de <C>Hello, World!</C> acima. Os suspeitos de sempre:
        </P>
        <List>
          <Item>
            <strong>Uma quebra de linha no final.</strong> O <C>echo</C> adiciona uma quebra de
            linha, então ele gera o hash de <C>hello\n</C>, não de <C>hello</C>. Use{" "}
            <C>printf</C> ou <C>echo -n</C> na linha de comando e confira se o seu editor não
            adicionou uma quebra de linha no final.
          </Item>
          <Item>
            <strong>Espaços em branco e maiúsculas.</strong> Um espaço no início ou no fim, um tab
            no lugar de espaços ou uma capitalização diferente contam como entradas diferentes.
          </Item>
          <Item>
            <strong>Codificação de caracteres.</strong> Esta ferramenta gera o hash em UTF-8,
            então <C>é</C> são os dois bytes <C>c3 a9</C>. Um programa que codifica o mesmo texto
            como Latin-1 ou UTF-16 gera o hash de bytes diferentes e obtém um digest diferente.
          </Item>
          <Item>
            <strong>Maiúsculas no hex.</strong> Algumas ferramentas imprimem hex em maiúsculas.{" "}
            <C>2CF24D…</C> e <C>2cf24d…</C> são o mesmo digest, então compare sem diferenciar
            maiúsculas de minúsculas.
          </Item>
        </List>
        <Pre label="Shell (macOS, Linux)">{`
$ printf 'hello' | shasum -a 256
2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824  -

$ echo 'hello' | shasum -a 256
5891b5b522d5df086d0ff0b110fbd9d21bb4fc7163af34d08286a2e846f6be03  -
`}</Pre>
        <P>
          A primeira linha corresponde ao que a ferramenta mostra para <C>hello</C>. A segunda é
          o hash de <C>hello</C> mais uma quebra de linha.
        </P>
      </Section>

      <Section title="Verifique um arquivo baixado">
        <P>
          Para conferir um download com um checksum publicado, gere o hash do arquivo localmente
          e compare. No macOS e no Linux, execute <C>shasum -a 256 file.zip</C> (ou{" "}
          <C>sha256sum file.zip</C>) e, no Windows PowerShell, execute{" "}
          <C>Get-FileHash file.zip -Algorithm SHA256</C>. Um checksum do mesmo servidor do arquivo
          só detecta downloads corrompidos; um checksum assinado ou um hash publicado em outro
          lugar também protege contra um servidor adulterado.
        </P>
      </Section>

      <Section title="Não use isto para fazer hash de senhas">
        <P>
          MD5, SHA-1 e as funções SHA-2 foram projetadas para ser rápidas, que é exatamente o que
          você não quer para senhas armazenadas: um atacante com uma tabela vazada pode testar
          bilhões de palpites por segundo, e o hash sem salt de uma senha comum pode ser
          consultado diretamente. Armazene senhas com uma função de hash de senha lenta e com
          salt, como Argon2id, scrypt ou bcrypt, como recomenda o{" "}
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html">
            OWASP Password Storage Cheat Sheet
          </Ext>
          . Para criar a senha em si, use o{" "}
          <ToolLink id="password-generator" locale="pt-BR">
            gerador de senhas
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Hash na Web3: Keccak-256 não é SHA-256">
        <P>
          O Ethereum usa Keccak-256, a submissão original do Keccak. Ele é diferente tanto do
          SHA-256 quanto do SHA3-256 padronizado, então nenhum dos digests desta página vai bater
          com um hash do Ethereum. Para isso, use a{" "}
          <ToolLink id="keccak-hash" locale="pt-BR">
            ferramenta de hash Keccak-256
          </ToolLink>
          , ou a{" "}
          <ToolLink id="function-selector" locale="pt-BR">
            calculadora de seletor de função
          </ToolLink>{" "}
          e a{" "}
          <ToolLink id="event-topic" locale="pt-BR">
            ferramenta de topic de evento
          </ToolLink>{" "}
          para os primeiros 4 bytes e o hash completo de uma assinatura Solidity.
        </P>
      </Section>

      <Section title="Privado por padrão">
        <P>
          Os hashes são calculados no seu navegador com a biblioteca crypto-js. Seu texto não é
          enviado a nenhum servidor nem armazenado. Se você precisa de valores aleatórios em vez
          de impressões digitais de uma entrada conhecida, o{" "}
          <ToolLink id="random-string-generator" locale="pt-BR">
            gerador de strings aleatórias
          </ToolLink>{" "}
          cria tokens hex ou alfanuméricos.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como gero um hash SHA-256 online?",
      answer:
        "Digite ou cole o seu texto em Texto de entrada. O digest SHA-256 aparece enquanto você digita, junto com MD5, SHA-1 e SHA-512, e cada um tem um botão de copiar.",
    },
    {
      question: "Por que o meu hash é diferente do que o meu terminal imprime?",
      answer:
        "Normalmente porque a entrada não é exatamente a mesma. O echo adiciona uma quebra de linha no final, então use printf ou echo -n. Espaços extras, maiúsculas e minúsculas diferentes e uma codificação de texto diferente também mudam o hash. Esta ferramenta gera o hash do texto em UTF-8.",
    },
    {
      question: "MD5 ou SHA-1 ainda são seguros?",
      answer:
        "Os dois servem para detectar corrupção acidental, mas ambos têm ataques de colisão práticos, então não os use para assinaturas, certificados ou qualquer coisa que um atacante possa adulterar. Use SHA-256 ou SHA-512.",
    },
    {
      question: "Posso gerar o hash de um arquivo com esta ferramenta?",
      answer:
        "Não, ela só gera hash de texto. Para um arquivo, execute shasum -a 256 ou sha256sum no macOS e no Linux, ou Get-FileHash no Windows PowerShell.",
    },
    {
      question: "Um hash pode ser revertido?",
      answer:
        "Não diretamente: funções de hash são de mão única. Mas entradas curtas ou comuns, como senhas simples, podem ser descobertas tentando palpites e comparando, e é por isso que hashes simples não são uma forma segura de armazenar senhas.",
    },
  ],
};
