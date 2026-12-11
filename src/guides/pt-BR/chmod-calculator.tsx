import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Cada conversão abaixo é verificada contra a ferramenta em
// src/tools/__tests__/chmod-calculator-guide.test.tsx.

const digitRows = [
  ["0", "---", "Sem acesso"],
  ["1", "--x", "Só execução"],
  ["2", "-w-", "Só escrita"],
  ["3", "-wx", "Escrita e execução"],
  ["4", "r--", "Só leitura"],
  ["5", "r-x", "Leitura e execução"],
  ["6", "rw-", "Leitura e escrita"],
  ["7", "rwx", "Leitura, escrita e execução"],
].map(([digit, symbolic, meaning]) => [<C key="d">{digit}</C>, <C key="s">{symbolic}</C>, meaning]);

export const guide: ToolGuide = {
  heading: "Calculadora chmod: permissões de arquivo em octal e simbólicas",
  features: [
    "Defina leitura, escrita e execução para dono, grupo e outros com caixas de seleção",
    "Converta um modo octal de 3 ou 4 dígitos para a notação rwx e vice-versa",
    "Bits setuid, setgid e sticky, com s, S, t e T na forma simbólica",
    "Erros claros para entradas que não podem ser lidas",
    "Comando chmod pronto para copiar",
    "Predefinições para 755, 644, 777, 700, 600 e 444",
    "Tabela com o detalhamento das permissões por papel",
  ],
  body: (
    <>
      <Section title="Descubra um valor de chmod">
        <P>
          A calculadora mantém três visões das mesmas permissões sincronizadas. Marque as caixas{" "}
          <strong>Leitura (r)</strong>, <strong>Escrita (w)</strong> e{" "}
          <strong>Execução (x)</strong> para <strong>Dono (usuário)</strong>, <strong>Grupo</strong>{" "}
          e <strong>Outros (todos)</strong>, digite três ou quatro dígitos em{" "}
          <strong>Numérico (octal)</strong> ou digite nove caracteres em{" "}
          <strong>Simbólico</strong>. Qualquer que seja a que você alterar, as outras duas
          acompanham.
        </P>
        <P>
          Abaixo dos campos, <strong>chmod Comando</strong> mostra o comando a executar, por
          exemplo <C>chmod 640 filename</C>; copie-o e troque <C>filename</C> pelo seu caminho. Os
          botões de <strong>Predefinições comuns</strong> carregam 755, 644, 777, 700, 600 e 444,{" "}
          <strong>Restaurar padrão (755)</strong> volta para <C>rwxr-xr-x</C>, e a tabela{" "}
          <strong>Detalhamento das permissões</strong> lista cada papel com seus bits 4, 2 e 1,
          seu dígito e seu trio rwx.
        </P>
      </Section>

      <Section title="Como funcionam as permissões em octal">
        <P>
          Cada um dos três papéis recebe um dígito octal, formado pela soma de leitura (4),
          escrita (2) e execução (1). O primeiro dígito é o dono do arquivo, o segundo é o grupo
          e o terceiro, todos os outros. Digitar <C>640</C> resulta em <C>rw-r-----</C>: o dono
          pode ler e escrever (4 + 2), o grupo pode ler (4) e os outros não têm nada (0). Digitar{" "}
          <C>rwxr-x---</C> em Simbólico resulta em <C>750</C>.
        </P>
        <Table
          caption="Dígitos de permissão em octal"
          head={["Dígito", "Simbólico", "Significado"]}
          rows={digitRows}
        />
        <P>
          O formato é definido pelo POSIX; veja a{" "}
          <Ext href="https://pubs.opengroup.org/onlinepubs/9699919799/utilities/chmod.html">
            especificação do chmod
          </Ext>{" "}
          e o{" "}
          <Ext href="https://www.gnu.org/software/coreutils/manual/html_node/chmod-invocation.html">
            manual do GNU coreutils
          </Ext>{" "}
          para a sintaxe completa.
        </P>
      </Section>

      <Section title="Valores de permissão comuns">
        <Table
          caption="Valores de chmod comuns e onde são usados"
          head={["Octal", "Simbólico", "Uso típico"]}
          rows={[
            [<C key="o">755</C>, <C key="s">rwxr-xr-x</C>, "Diretórios, scripts e binários que todos podem executar"],
            [<C key="o">644</C>, <C key="s">rw-r--r--</C>, "Arquivos comuns: páginas web, configuração, código-fonte"],
            [<C key="o">700</C>, <C key="s">rwx------</C>, "Diretórios privados, como ~/.ssh"],
            [<C key="o">600</C>, <C key="s">rw-------</C>, "Segredos: chaves privadas SSH, arquivos .env, tokens"],
            [<C key="o">444</C>, <C key="s">r--r--r--</C>, "Arquivos que ninguém deve modificar"],
            [<C key="o">777</C>, <C key="s">rwxrwxrwx</C>, "Qualquer um pode alterar ou substituir; evite"],
          ]}
        />
        <P>
          Apelar para 777 para resolver um erro de &quot;permission denied&quot; costuma esconder
          o problema real, que na maioria das vezes é o dono ou o grupo errado. Confira os dois
          com <C>ls -l</C> e corrija com <C>chown</C> antes de abrir o modo. O OpenSSH também se
          recusa a usar uma chave privada que outros usuários conseguem ler, então as chaves
          precisam de 600 (ou 400).
        </P>
      </Section>

      <Section title="Arquivos vs diretórios">
        <P>Os mesmos bits significam coisas diferentes em um diretório:</P>
        <List>
          <Item>
            <strong>r</strong> lista os nomes dentro do diretório.
          </Item>
          <Item>
            <strong>w</strong> cria, renomeia e apaga entradas nele (junto com x).
          </Item>
          <Item>
            <strong>x</strong> permite entrar no diretório e acessar os arquivos dentro dele. Sem
            x, a permissão de leitura sozinha mostra os nomes, mas não os arquivos.
          </Item>
        </List>
        <P>
          É por isso que diretórios costumam ser 755 ou 700 e arquivos 644 ou 600. Um{" "}
          <C>chmod -R 644</C> recursivo tira o x de todos os diretórios e deixa você trancado do
          lado de fora. Use um <C>X</C> maiúsculo, que adiciona execução só aos diretórios e aos
          arquivos que já a têm:
        </P>
        <Pre label="Shell">{`
chmod 640 notes.txt            # same as: chmod u=rw,g=r,o= notes.txt
chmod -R u=rwX,go=rX site/     # directories 755, plain files 644
stat -c '%a %A' notes.txt      # Linux: 640 -rw-r-----
stat -f '%Lp %Sp' notes.txt    # macOS: 640 -rw-r-----
`}</Pre>
      </Section>

      <Section title="Setuid, setgid e o sticky bit">
        <P>
          Um quarto dígito octal antes dos outros três guarda os bits especiais: setuid (4),
          setgid (2) e sticky (1). Digite um modo de 4 dígitos em{" "}
          <strong>Numérico (octal)</strong> ou marque as caixas <strong>Setuid (4)</strong>,{" "}
          <strong>Setgid (2)</strong> e <strong>Sticky (1)</strong> em{" "}
          <strong>Bits especiais</strong>. Quando nenhum bit especial está ativo, o modo aparece
          com três dígitos, então <C>0755</C> resulta em <C>chmod 755 filename</C>.
        </P>
        <Table
          caption="Bits de permissão especiais"
          head={["Octal", "Simbólico", "Significado"]}
          rows={[
            [<C key="o">4755</C>, <C key="s">rwsr-xr-x</C>, "Setuid: o programa roda como o dono do arquivo (passwd, sudo)"],
            [<C key="o">2755</C>, <C key="s">rwxr-sr-x</C>, "Setgid: roda como o grupo do arquivo; em um diretório, os arquivos novos herdam o grupo dele"],
            [<C key="o">1777</C>, <C key="s">rwxrwxrwt</C>, "Sticky em um diretório compartilhado como /tmp: só o dono de um arquivo pode apagá-lo"],
            [<C key="o">4644</C>, <C key="s">rwSr--r--</C>, "Setuid sem execução, mostrado como S maiúsculo (geralmente um erro)"],
          ]}
        />
        <P>
          Na forma simbólica, os bits especiais substituem a letra de execução de um papel:{" "}
          <C>s</C> na posição do dono para setuid, <C>s</C> na posição do grupo para setgid e{" "}
          <C>t</C> na última posição para sticky. Uma letra minúscula indica que a execução
          também está ativa, e um <C>S</C> ou <C>T</C> maiúsculo indica que não está, então{" "}
          <C>rwxrwxrwT</C> é <C>1776</C>. O chmod do GNU mantém os bits setuid e setgid de um
          diretório quando você passa um modo de 3 dígitos; limpe-os com um zero inicial
          explícito, como em <C>chmod 00755 dir</C>.
        </P>
      </Section>

      <Section title="O que a calculadora não cobre">
        <List>
          <Item>
            <strong>Modos simbólicos relativos.</strong> <C>u+x</C>, <C>g-w</C> ou <C>a=r</C> são
            sintaxe do chmod, mas o campo Simbólico só aceita a forma de nove caracteres{" "}
            <C>rwxr-xr-x</C>, em minúsculas, exceto <C>S</C> e <C>T</C>.
          </Item>
          <Item>
            <strong>O caractere do tipo de arquivo.</strong> <C>ls -l</C> imprime dez caracteres,
            como <C>-rw-r--r--</C> ou <C>drwxr-xr-x</C>. Cole só os últimos nove.
          </Item>
        </List>
        <P>
          Cada posição simbólica aceita apenas a própria letra ou <C>-</C>, então{" "}
          <C>wr-r--r--</C> é rejeitado em vez de ser interpretado como outra coisa. Uma entrada
          que não se encaixa (um dígito acima de 7, menos de três dígitos, letras no lugar errado,{" "}
          <C>RWX</C> em maiúsculas) mostra um erro abaixo do campo, como{" "}
          <C>Modo inválido: digite 3 ou 4 dígitos octais (0-7), como 755 ou 4755.</C>, e as outras
          visões mantêm o último valor válido até a entrada ser corrigida.
        </P>
        <P>
          Arquivos novos recebem o modo a partir do <C>umask</C> do processo: com o umask comum{" "}
          <C>022</C>, os arquivos começam em 644 (666 com 022 mascarado) e os diretórios em 755.
        </P>
      </Section>

      <Section title="Privacidade e ferramentas relacionadas">
        <P>
          Tudo é calculado no seu navegador; nada do que você digita é enviado para lugar nenhum.
          Para outras conversões em octal, binário ou hex, use o{" "}
          <ToolLink id="number-base" locale="pt-BR">
            Conversor de base numérica
          </ToolLink>
          . Quando estiver configurando um servidor, o{" "}
          <ToolLink id="crontab-guru" locale="pt-BR">
            Crontab Guru
          </ToolLink>{" "}
          explica agendamentos do cron e a{" "}
          <ToolLink id="cidr-calculator" locale="pt-BR">
            Calculadora CIDR
          </ToolLink>{" "}
          calcula faixas para o firewall.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "O que significa chmod 755?",
      answer:
        "755 é rwxr-xr-x: o dono pode ler, escrever e executar (7 = 4 + 2 + 1), enquanto o grupo e todos os outros podem ler e executar (5 = 4 + 1), mas não escrever. É o modo usual para diretórios e para scripts ou programas que outras pessoas podem executar.",
    },
    {
      question: "Qual é a diferença entre chmod 644 e 755?",
      answer:
        "Os dois deixam só o dono escrever. 644 (rw-r--r--) não dá permissão de execução a ninguém, o que serve para arquivos comuns. 755 (rwxr-xr-x) adiciona execução para todos, que é o que um diretório precisa para ser acessado e um script precisa para ser executado.",
    },
    {
      question: "Como converto permissões rwx em números?",
      answer:
        "Divida os nove caracteres em três grupos de três e, em cada grupo, some 4 para r, 2 para w e 1 para x. rw-r----- vira 6, 4 e 0, ou seja, 640. Digite a string no campo Simbólico e a calculadora mostra o número e o comando chmod.",
    },
    {
      question: "A calculadora suporta setuid, setgid e o sticky bit?",
      answer:
        "Sim. Digite um modo de 4 dígitos como 4755, 2755 ou 1777, marque a caixa Setuid (4), Setgid (2) ou Sticky (1), ou digite s, S, t ou T nas posições de execução do campo Simbólico. 4755 aparece como rwsr-xr-x e 1777 como rwxrwxrwt.",
    },
    {
      question: "Por que chmod 777 é uma má ideia?",
      answer:
        "777 permite que qualquer usuário do sistema altere ou substitua o arquivo e, no caso de um diretório, apague qualquer arquivo dentro dele. Raramente resolve a causa real de um erro de permissão, que costuma ser o dono ou o grupo errado. Corrija a propriedade com chown e use 755 ou 644.",
    },
  ],
};
