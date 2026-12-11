import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every color value below is asserted in
// src/tools/__tests__/color-palette-generator-guide.test.tsx, with Math.random
// fixed so the base color is #3B82F6.

export const guide: ToolGuide = {
  heading: "Gerador de paleta de cores: aleatória, complementar, análoga e monocromática",
  features: [
    "Paletas aleatórias de 2 a 10 cores",
    "Paletas complementares, análogas e monocromáticas a partir de uma cor base aleatória",
    "Cada cor exibida em HEX, RGB e HSL",
    "Copie um código HEX ou todos eles, um por linha",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Gere uma paleta de cores">
        <P>
          Escolha um <strong>Tipo de paleta</strong> e clique em <strong>Gerar paleta</strong>.
          Cada cor aparece como uma amostra com o seu código HEX (em maiúsculas), um valor{" "}
          <C>rgb()</C> e um valor <C>hsl()</C>. O botão redondo ao lado de um código HEX copia
          aquela cor, e <strong>Copiar todos os códigos hex</strong> copia todos os códigos HEX
          da paleta, um por linha, prontos para um arquivo de design tokens ou uma lista de
          custom properties do CSS. Os dois confirmam a cópia: o botão redondo mostra um sinal de
          verificação e Copiar todos os códigos hex passa a exibir <strong>Copiado!</strong>{" "}
          por dois segundos.
        </P>
        <P>
          Cada clique começa de uma nova cor aleatória, então não dá para travar uma cor de que
          você gostou e sortear as demais de novo. Copie os códigos que quiser guardar antes de
          gerar outra vez.
        </P>
        <Table
          caption="Tipos de paleta e quantas cores cada um gera"
          head={["Tipo de paleta", "Cores", "Como são montadas"]}
          rows={[
            ["Aleatória", "2 a 10", "Cada cor é um valor RGB aleatório independente"],
            ["Complementar", "2", "Uma cor base aleatória e o matiz oposto a ela (a 180 graus)"],
            ["Análoga", "3", "Uma cor base aleatória e os matizes a 30 graus de cada lado"],
            ["Monocromática", "5", "A cor base e outros quatro níveis de luminosidade do seu matiz"],
          ]}
        />
        <P>
          <strong>Número de cores (2-10)</strong> só aparece em Aleatória e aceita um número
          inteiro de 2 a 10. Qualquer outro valor, como 0, 1, 25, 2.5 ou um campo vazio, mostra{" "}
          <strong>Digite um número inteiro de 2 a 10.</strong> abaixo do campo e desativa Gerar
          paleta até ser corrigido, para que você nunca receba uma quantidade diferente da que
          pediu.
        </P>
      </Section>

      <Section title="Como cada tipo de paleta funciona">
        <P>
          Os esquemas são rotações na roda de cores HSL, em que o matiz é um ângulo de 0 a 360
          graus e a saturação e a luminosidade são porcentagens. O HSL é definido no{" "}
          <Ext href="https://www.w3.org/TR/css-color-4/#the-hsl-notation">CSS Color Module Level 4</Ext>
          . Com a mesma cor base, <C>#3B82F6</C> (<C>hsl(217, 91%, 60%)</C>), a ferramenta gera:
        </P>
        <Pre label="Complementar">{`
#3B82F6  rgb(59, 130, 246)  hsl(217, 91%, 60%)
#F6AF3C  rgb(246, 175, 60)  hsl(37, 91%, 60%)
`}</Pre>
        <Pre label="Análoga">{`
#3B82F6  rgb(59, 130, 246)  hsl(217, 91%, 60%)
#523CF6  rgb(82, 60, 246)   hsl(247, 91%, 60%)
#3CE0F6  rgb(60, 224, 246)  hsl(187, 91%, 60%)
`}</Pre>
        <Pre label="Monocromática">{`
#052861  hsl(217, 91%, 20%)
#0846AA  hsl(217, 91%, 35%)
#0B64F4  hsl(217, 91%, 50%)
#3B82F6  hsl(217, 91%, 60%)
#9EC1FA  hsl(217, 91%, 80%)
`}</Pre>
        <P>
          Complementar mantém a saturação e a luminosidade e gira o matiz em 180 graus, de 217
          para 37, então um azul claro ganha um laranja igualmente claro. Análoga mantém a
          saturação e a luminosidade e desloca o matiz em +30 e -30 graus.
        </P>
        <P>
          Monocromática mantém o matiz e a saturação e parte de degraus fixos de luminosidade de
          20, 35, 50, 65 e 80 por cento. A cor base sempre ocupa o lugar do degrau mais próximo da
          sua própria luminosidade, então ela aparece na própria paleta e os tons continuam
          ordenados do mais escuro para o mais claro. Aqui, a base em 60% substitui o degrau de
          65%.
        </P>
        <P>
          As cores geradas partem dos valores HSL da base depois de arredondados para números
          inteiros. Por isso, a conversão de volta para RGB pode cair um passo ao lado de uma
          rotação matematicamente exata, o que não faz diferença visual, mas explica pequenas
          diferenças em relação a outras ferramentas. Para ver qualquer código HEX em outro
          formato, use o{" "}
          <ToolLink id="color-converter" locale="pt-BR">
            conversor de cores
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Armadilhas comuns">
        <List>
          <Item>
            <strong>Aleatória significa aleatória.</strong> O modo Aleatória sorteia cada canal
            com <C>Math.random()</C>, sem nenhuma regra de harmonia, então é uma fonte rápida de
            ideias, não um esquema pronto. Use um dos outros modos quando as cores precisarem se
            relacionar entre si.
          </Item>
          <Item>
            <strong>O contraste não é verificado.</strong> Cores vizinhas em uma paleta análoga
            podem ficar próximas demais para texto sobre um fundo. Confira os pares de texto e
            fundo com o{" "}
            <Ext href="https://www.w3.org/TR/WCAG22/#contrast-minimum">
              contraste mínimo da WCAG
            </Ext>{" "}
            (4.5:1 para texto normal) antes de usá-los.
          </Item>
          <Item>
            <strong>Bases muito escuras ou acinzentadas.</strong> Quando a base tem saturação
            baixa, todas as cores análogas e monocromáticas também ficam perto do cinza, porque a
            saturação é copiada sem alteração.
          </Item>
          <Item>
            <strong>A quantidade só vale para Aleatória.</strong> Os outros modos sempre retornam
            2, 3 ou 5 cores, seja qual for o valor que estava no campo antes da troca.
          </Item>
        </List>
      </Section>

      <Section title="Usando as cores">
        <P>
          Copiar todos os códigos hex gera linhas simples como <C>#3B82F6</C>, que entram direto
          em uma lista de custom properties do CSS ou em um arquivo de tema. A partir daí, monte
          um fundo com o{" "}
          <ToolLink id="gradient-generator" locale="pt-BR">
            gerador de gradientes CSS
          </ToolLink>
          , um anel de foco colorido com o{" "}
          <ToolLink id="box-shadow-generator" locale="pt-BR">
            gerador de box-shadow
          </ToolLink>{" "}
          ou um ícone de site nas cores da paleta com o{" "}
          <ToolLink id="favicon-generator" locale="pt-BR">
            gerador de favicon
          </ToolLink>
          . Para partir de cores que você já tem em uma captura de tela ou em um logo, colete-as
          com o{" "}
          <ToolLink id="image-color-picker" locale="pt-BR">
            seletor de cores de imagem
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Privado por padrão">
        <P>
          As paletas são geradas por JavaScript no seu navegador. A ferramenta não faz nenhuma
          requisição de rede, não armazena nada e não tem links de compartilhamento, então nada
          sobre as cores que você gera sai do seu dispositivo.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como gero uma paleta de cores?",
      answer:
        "Escolha Aleatória, Complementar, Análoga ou Monocromática em Tipo de paleta e clique em Gerar paleta. Cada cor é exibida em HEX, RGB e HSL, e Copiar todos os códigos hex copia a paleta inteira, um código por linha.",
    },
    {
      question: "Quantas cores uma paleta pode ter?",
      answer:
        "Paletas aleatórias têm de 2 a 10 cores, definidas em Número de cores. Complementar sempre gera 2 cores, Análoga gera 3 e Monocromática gera 5.",
    },
    {
      question: "Qual é a diferença entre cores análogas e monocromáticas?",
      answer:
        "Cores análogas têm matizes vizinhos, aqui a 30 graus de cada lado da base, com a mesma saturação e luminosidade. Cores monocromáticas compartilham o mesmo matiz e a mesma saturação e só diferem na luminosidade: a cor base mais quatro dos degraus de 20, 35, 50, 65 e 80 por cento, com a base substituindo o degrau mais próximo da sua própria luminosidade.",
    },
    {
      question: "Como a cor complementar é calculada?",
      answer:
        "O matiz é girado 180 graus na roda de cores HSL enquanto a saturação e a luminosidade continuam iguais, então #3B82F6, hsl(217, 91%, 60%), gera #F6AF3C, hsl(37, 91%, 60%). Cada amostra mostra os seus próprios valores HEX, RGB e HSL.",
    },
    {
      question: "O gerador de paletas verifica o contraste das cores?",
      answer:
        "Não. Ele não mede o contraste entre as cores, então confira os pares de texto e fundo com o mínimo de 4.5:1 da WCAG para texto normal antes de usá-los.",
    },
  ],
};
