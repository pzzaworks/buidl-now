import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Every formatted and minified result below is asserted in
// src/tools/__tests__/js-formatter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Formatador e minificador de JavaScript",
  features: [
    "Formate JavaScript, TypeScript e JSX no estilo padrão do Prettier",
    "Minifique JavaScript com Terser: comentários e espaços em branco removidos, nomes locais encurtados",
    "Strings, template literals, comentários e código sem ponto e vírgula tratados corretamente",
    "Erros de sintaxe informados com linha e coluna",
    "Copie o resultado com um clique",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Formate ou minifique JavaScript">
        <P>
          Escolha <strong>Formatar</strong> ou <strong>Minificar</strong>, cole o código em{" "}
          <strong>Entrada JavaScript / TypeScript</strong> e clique em{" "}
          <strong>Formatar código</strong> ou <strong>Minificar código</strong>. O resultado
          aparece em <strong>Código formatado</strong> ou <strong>Código minificado</strong> com
          um botão de copiar. Trocar de modo limpa o resultado, e <strong>Redefinir</strong> limpa
          as duas caixas.
        </P>
        <Pre label="Entrada">{`
const greeting = 'Hello'; function sayHello() { console.log(greeting); }
`}</Pre>
        <Pre label="Código formatado">{`
const greeting = "Hello";
function sayHello() {
  console.log(greeting);
}
`}</Pre>
        <Pre label="Código minificado">{`
const greeting="Hello";function sayHello(){console.log("Hello")}
`}</Pre>
      </Section>

      <Section title="Como Formatar funciona">
        <P>
          Formatar faz o parse do código com o <Ext href="https://prettier.io/">Prettier</Ext> e o
          imprime de novo no estilo padrão do Prettier: indentação de 2 espaços, aspas duplas,
          ponto e vírgula no fim das instruções, vírgulas finais onde são permitidas e quebra de
          linha em 80 caracteres. Código que cabe em uma linha continua em uma linha, e cadeias
          mais longas são quebradas:
        </P>
        <Pre label="Código formatado">{`
const user = { name: "Ada", langs: ["en", "fr"] };
for (let i = 0; i < 3; i++) {
  log(i);
}
`}</Pre>
        <Pre label="Código formatado">{`
const items = [1, 2, 3]
  .map((n) => n * 2)
  .filter((n) => n > 2)
  .reduce((sum, n) => sum + n, 0);
`}</Pre>
        <P>
          Como o código passa por parse, o texto dentro de strings, template literals e
          expressões regulares nunca é alterado, exceto pelo estilo das aspas, e os comentários
          ficam onde você os escreveu. Código que omite o ponto e vírgula é lido do mesmo jeito
          que um engine JavaScript o lê, então a versão formatada os adiciona nos lugares certos:
        </P>
        <Pre label="Entrada">{`
const url = "https://example.com/a" // home page
const label = \`Go to \${url}\`
let n = a
++b
`}</Pre>
        <Pre label="Código formatado">{`
const url = "https://example.com/a"; // home page
const label = \`Go to \${url}\`;
let n = a;
++b;
`}</Pre>
        <P>
          TypeScript e JSX também são formatados. O parser de TypeScript também lê JavaScript
          puro, e o Babel assume para a sintaxe que só ele conhece, como tipos do Flow ou
          propostas como o operador pipeline.
        </P>
        <Pre label="Código formatado">{`
type User = { id: number; name?: string };
export function getName(user: User): string {
  return user.name ?? "anonymous";
}
`}</Pre>
      </Section>

      <Section title="Como Minificar funciona">
        <P>
          Minificar executa o <Ext href="https://terser.org/">Terser</Ext> com as configurações
          padrão. Ele remove comentários e espaços em branco, renomeia variáveis locais e
          parâmetros para nomes curtos e reescreve código simples em um equivalente mais curto,
          por exemplo juntando declarações ou incorporando uma constante usada uma única vez.
          Nomes declarados no nível superior são mantidos, para que outros scripts ainda possam
          chamá-los. Comentários de bloco que começam com <C>{"/*!"}</C> ou contêm{" "}
          <C>@license</C>, <C>@preserve</C> ou <C>@copyright</C> são mantidos.
        </P>
        <Pre label="Código minificado">{`
function add(t,d){return t+d}const total=add(1,2);
`}</Pre>
        <P>
          As strings e as regras de ponto e vírgula são respeitadas, então o exemplo acima, com a
          URL e os pontos e vírgulas faltando, é minificado para um código que funciona:
        </P>
        <Pre label="Código minificado">{`
const url="https://example.com/a",label=\`Go to \${url}\`;let n=a;++b;
`}</Pre>
        <P>
          Minificar aceita apenas JavaScript. Tipos do TypeScript são um erro de sintaxe ali,
          então formate o TypeScript, ou compile-o para JavaScript antes, e depois minifique o
          resultado.
        </P>
      </Section>

      <Section title="Erros de sintaxe">
        <P>
          Quando o código não pode passar por parse, nenhum resultado é exibido. Em vez disso, um
          erro indica o problema com a linha e a coluna, por exemplo{" "}
          <C>Expression expected. (1:11)</C> em Formatar ou{" "}
          <C>Unexpected token: punc (;) (1:11)</C> em Minificar para <C>const x = ;</C>.
        </P>
      </Section>

      <Section title="Privado por padrão">
        <P>
          O Prettier e o Terser rodam no seu navegador. O código não é enviado a nenhum servidor,
          não é executado e não é armazenado.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            <ToolLink id="json-formatter" locale="pt-BR">
              Formatador de JSON
            </ToolLink>{" "}
            para JSON, que ele analisa e valida.
          </Item>
          <Item>
            <ToolLink id="css-formatter" locale="pt-BR">
              Formatador de CSS
            </ToolLink>{" "}
            e{" "}
            <ToolLink id="html-formatter" locale="pt-BR">
              Formatador de HTML
            </ToolLink>{" "}
            para o restante de uma página.
          </Item>
          <Item>
            <ToolLink id="diff-viewer" locale="pt-BR">
              Visualizador de diff
            </ToolLink>{" "}
            para comparar o resultado com o seu código original.
          </Item>
          <Item>
            <ToolLink id="regex-tester" locale="pt-BR">
              Testador de expressões regulares
            </ToolLink>{" "}
            para as expressões regulares do seu código.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como formato JavaScript minificado?",
      answer:
        "Escolha Formatar, cole o código e clique em Formatar código. O Prettier faz o parse do código e o imprime com indentação de 2 espaços, aspas duplas e ponto e vírgula, quebrando as linhas em 80 caracteres. Erros de sintaxe são informados com a linha e a coluna.",
    },
    {
      question: "Como minifico JavaScript?",
      answer:
        "Escolha Minificar, cole o código e clique em Minificar código. O Terser remove comentários e espaços em branco, encurta nomes locais e comprime expressões simples. Strings e código sem ponto e vírgula são tratados corretamente.",
    },
    {
      question: "O formatador suporta TypeScript?",
      answer:
        "Formatar suporta: ele usa o parser de TypeScript do Prettier, que também lê JavaScript e JSX. Minificar aceita apenas JavaScript, então compile o TypeScript para JavaScript antes de minificá-lo.",
    },
    {
      question: "A minificação renomeia variáveis?",
      answer:
        "Sim, variáveis locais e parâmetros recebem nomes curtos. Nomes de nível superior são mantidos, então funções e variáveis usadas por outros scripts continuam funcionando.",
    },
  ],
};
