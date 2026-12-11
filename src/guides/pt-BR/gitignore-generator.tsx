import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The outputs and counts below are asserted in
// src/tools/__tests__/gitignore-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Gerador de .gitignore",
  features: [
    "16 modelos para linguagens, frameworks, sistemas operacionais, editores e ferramentas",
    "Combine quantos modelos quiser em um único .gitignore",
    "Regras repetidas entre modelos são removidas",
    "Atalhos Selecionar todos e Limpar todos",
    "Cada modelo mantém um cabeçalho de comentário com o nome da sua origem",
    "Copie o resultado com um clique",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Gere um arquivo .gitignore">
        <P>
          Marque os modelos que combinam com o seu projeto em <strong>Selecionar modelos</strong> e
          clique em <strong>Gerar .gitignore</strong>. O resultado aparece em{" "}
          <strong>.gitignore gerado</strong> com um botão de copiar; salve-o como um arquivo
          chamado <C>.gitignore</C> na raiz do seu repositório. Node.js, macOS e VS Code já vêm
          marcados quando a página abre, o que cobre um projeto JavaScript típico em um Mac.
        </P>
        <P>
          Cada modelo começa com um comentário como <C># Node.js</C> e os modelos são separados
          por uma linha em branco, então dá para ver de onde veio cada regra. Eles aparecem na
          ordem em que você os marcou, não na ordem da tela. Limpar todos, depois VS Code, depois
          Linux dá:
        </P>
        <Pre label=".gitignore gerado">{`
# VS Code
.vscode/*
!.vscode/settings.json
!.vscode/tasks.json
!.vscode/launch.json
!.vscode/extensions.json
*.code-workspace
.history/

# Linux
*~
.fuse_hidden*
.directory
.Trash-*
.nfs*
`}</Pre>
        <P>
          A saída não acompanha as caixas de seleção em tempo real. Depois de mudar a seleção,
          clique em Gerar .gitignore de novo. Sem nada marcado, a saída é limpa.
        </P>
      </Section>

      <Section title="Modelos disponíveis">
        <Table
          caption="Modelos por categoria"
          head={["Categoria", "Modelos"]}
          rows={[
            ["Linguagens", "Node.js, Python, Java, Go, Rust"],
            ["Frameworks", "React, Vue, Next.js"],
            ["SO", "macOS, Windows, Linux"],
            ["IDE", "VS Code, JetBrains, Vim"],
            ["Ferramentas", "Docker, Terraform"],
          ]}
        />
        <P>
          Os modelos são listas curtas e selecionadas no espírito da coleção{" "}
          <Ext href="https://github.com/github/gitignore">github/gitignore</Ext> do GitHub, não
          cópias dela, e seguem as escolhas dela sobre o que continua versionado: o Rust não ignora{" "}
          <C>Cargo.lock</C> e o Go não ignora <C>vendor/</C>. Uma boa combinação é uma linguagem, o
          framework, se houver, os sistemas operacionais que o seu time usa e os editores dele.
          Arquivos de SO e de editor também se encaixam bem em um arquivo de ignore global (veja
          abaixo), então não precisam ficar em todos os repositórios.
        </P>
      </Section>

      <Section title="Revise o resultado antes de fazer o commit">
        <P>
          Um arquivo gerado é um ponto de partida. Leia-o uma vez, porque algumas regras podem não
          servir para o seu projeto:
        </P>
        <List>
          <Item>
            <strong>O Rust ignora só a saída de build.</strong> <C>/target/</C> e <C>/debug/</C>{" "}
            são ancorados na raiz do repositório, do jeito que o <C>cargo new</C> os escreve, então
            uma pasta de módulo <C>src/debug</C> não é pega. O <C>Cargo.lock</C> continua
            versionado: o{" "}
            <Ext href="https://doc.rust-lang.org/cargo/faq.html#why-have-cargolock-in-version-control">
              FAQ do Cargo
            </Ext>{" "}
            sugere fazer commit dele por padrão, tanto em bibliotecas quanto em aplicações. Um crate
            fora de um workspace com a sua própria pasta <C>target</C> precisa de uma regra
            própria.
          </Item>
          <Item>
            <strong>O Docker ignora só os overrides locais do Compose</strong>:{" "}
            <C>compose.override.yaml</C>, <C>docker-compose.override.yml</C> e os gêmeos{" "}
            <C>.yml</C>/<C>.yaml</C> deles. O Compose mescla um arquivo de override no{" "}
            <C>compose.yaml</C> automaticamente, o que faz dele o lugar habitual para portas e
            montagens de cada desenvolvedor. O seu <C>compose.yaml</C> ou{" "}
            <C>docker-compose.yml</C> continua versionado. Se o seu time faz commit de um override
            compartilhado, apague essas linhas.
          </Item>
          <Item>
            <strong>
              O Python ignora <C>lib/</C>, <C>build/</C> e <C>dist/</C>.
            </strong>{" "}
            Se o seu código-fonte fica em uma pasta chamada <C>lib</C>, esses arquivos vão ficar
            fora do Git sem nenhum aviso.
          </Item>
          <Item>
            <strong>O Java ignora arquivos compactados</strong> como <C>*.jar</C>, <C>*.zip</C> e{" "}
            <C>*.tar.gz</C>, mas inclui de volta o <C>gradle-wrapper.jar</C>, que o Gradle wrapper
            precisa.
          </Item>
          <Item>
            <strong>Modelos que se sobrepõem são deduplicados.</strong> Uma regra que um modelo
            anterior já adicionou fica de fora, assim como um bloco de comentário cujas regras
            foram todas repetidas; cada modelo mantém o seu cabeçalho <C># Name</C>. Com
            Selecionar todos, <C>.idea/</C>, <C>/build</C>, <C>.DS_Store</C> e <C>*~</C> aparecem
            uma vez cada. Como o Git aplica a última regra que corresponde, uma repetição é mantida
            quando uma regra <C>!</C> entre as duas cópias pode corresponder aos mesmos arquivos:
            com Vue e depois VS Code, <C>.vscode/*</C> e <C>!.vscode/extensions.json</C> aparecem
            duas vezes cada, e o resultado é o mesmo que se todas as linhas fossem mantidas.
          </Item>
        </List>
        <P>
          Os modelos de Node.js e Python ignoram arquivos <C>.env</C>, e o de Node.js também
          ignora <C>.env.local</C> e as variantes <C>.local</C> por ambiente. Mantenha essas
          linhas: elas impedem que credenciais acabem no seu histórico. Se você compartilha um
          modelo como <C>.env.example</C>, ele não corresponde a esses padrões e vai entrar no
          commit.
        </P>
      </Section>

      <Section title="Como funcionam os padrões do .gitignore">
        <P>
          As regras são definidas na{" "}
          <Ext href="https://git-scm.com/docs/gitignore">documentação do gitignore</Ext>. As que
          você vai encontrar no arquivo gerado:
        </P>
        <Table
          caption="Sintaxe de padrões do gitignore"
          head={["Padrão", "Significado", "Exemplo dos modelos"]}
          rows={[
            [<C key="p">*</C>, "Quaisquer caracteres, exceto /", <C key="e">*.log</C>],
            [<C key="p">**</C>, "Qualquer número de diretórios", <C key="e">**/.terraform/*</C>],
            [<C key="p">?</C>, "Exatamente um caractere, exceto /", "Nenhum; útil para nomes como log?.txt"],
            [<C key="p">[abc]</C>, "Um caractere do conjunto ou do intervalo", <C key="e">*.py[cod]</C>],
            ["/ no final", "Corresponde só a diretórios", <C key="e">node_modules/</C>],
            ["/ no início", "Ancorado na pasta do .gitignore", <C key="e">/build</C>],
            [<C key="p">!</C>, "Inclui de volta um arquivo que uma regra anterior excluiu", <C key="e">!.vscode/settings.json</C>],
            [<C key="p">#</C>, "Linha de comentário", <C key="e"># Node.js</C>],
          ]}
        />
        <P>
          Uma regra <C>!</C> não consegue trazer de volta um arquivo cujo diretório pai está
          ignorado, porque o Git nunca olha dentro de um diretório excluído. É por isso que o
          modelo do VS Code ignora <C>.vscode/*</C> (o conteúdo) em vez de <C>.vscode/</C> (a
          pasta): assim os arquivos de configuração compartilhados podem ser incluídos de volta.
        </P>
      </Section>

      <Section title="Arquivos que já estão versionados">
        <P>
          O <C>.gitignore</C> só afeta arquivos não versionados. Se um arquivo entrou em um commit
          antes de você adicionar a regra, o Git continua rastreando-o. Remova-o do índice
          mantendo-o no disco e depois faça o commit:
        </P>
        <Pre label="Shell">{`
git rm --cached .env
git rm -r --cached node_modules
git check-ignore -v path/to/file   # shows which rule matches
`}</Pre>
        <P>
          Se o arquivo continha um segredo, removê-lo agora não o remove do histórico: troque o
          segredo. Para arquivos pessoais que nunca deveriam estar em nenhum repositório, configure
          um arquivo de ignore global com{" "}
          <C>git config --global core.excludesFile ~/.gitignore_global</C> e, para regras que só
          você precisa em um repositório, use <C>.git/info/exclude</C>.
        </P>
      </Section>

      <Section title="Privado e offline">
        <P>
          Os modelos vêm embutidos na página e são combinados por JavaScript no seu navegador.
          Nada sobre a sua seleção é enviado a um servidor. Ao configurar um repositório novo, você
          também pode querer um{" "}
          <ToolLink id="readme-generator" locale="pt-BR">
            gerador de README
          </ToolLink>{" "}
          e um{" "}
          <ToolLink id="license-generator" locale="pt-BR">
            gerador de arquivo LICENSE
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como criar um arquivo .gitignore?",
      answer:
        "Marque os modelos da sua linguagem, do framework, do sistema operacional e do editor, clique em Gerar .gitignore, copie o resultado e salve-o como .gitignore na raiz do seu repositório.",
    },
    {
      question: "Por que um arquivo continua versionado depois que eu o adicionei ao .gitignore?",
      answer:
        "Um .gitignore só vale para arquivos não versionados. Rode git rm --cached no arquivo (ou git rm -r --cached em uma pasta) e faça o commit; o arquivo continua no disco, mas o Git para de rastreá-lo.",
    },
    {
      question: "Devo fazer commit de arquivos .env?",
      answer:
        "Não. Eles normalmente guardam credenciais. Os modelos de Node.js e Python ignoram .env, e o de Node.js também ignora .env.local e as variantes dele. Em vez disso, faça commit de um .env.example com valores fictícios.",
    },
    {
      question: "Posso combinar vários modelos?",
      answer:
        "Sim. Marque quantos precisar. Eles são unidos na ordem em que você os marcou, cada um com o seu próprio cabeçalho de comentário, e uma regra que um modelo anterior já adicionou fica de fora, a menos que uma negação entre eles torne a repetição relevante.",
    },
  ],
};
