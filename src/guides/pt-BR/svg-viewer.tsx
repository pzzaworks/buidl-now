import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// Os números de tamanho do exemplo seguem src/tools/__tests__/svg-viewer-guide.test.tsx;
// as mensagens de erro são as que a ferramenta mostra em pt-BR.

export const guide: ToolGuide = {
  heading: "Visualizador de SVG: pré-visualize código SVG online",
  features: [
    "Pré-visualização ao vivo da marcação SVG colada",
    "Largura e altura da pré-visualização ajustáveis",
    "Visualização do código com destaque de sintaxe e números de linha",
    "Comprimento do código em caracteres e tamanho do arquivo em KB",
    "Pré-visualização segura: o SVG é exibido como imagem, então scripts não rodam",
    "SVG de exemplo para começar",
  ],
  body: (
    <>
      <Section title="Pré-visualize código SVG">
        <P>
          Cole a marcação SVG em <strong>Código SVG</strong>. Assim que o texto contém uma tag{" "}
          <C>{"<svg"}</C>, a ferramenta mostra:
        </P>
        <List>
          <Item>
            <strong>Pré-visualização SVG</strong>: o desenho, redimensionado para caber na caixa
            definida por <strong>Largura da pré-visualização (px)</strong> e{" "}
            <strong>Altura da pré-visualização (px)</strong> (300 por 300 por padrão), mantendo a
            proporção;
          </Item>
          <Item>
            uma cópia do código com destaque de sintaxe, números de linha e um botão de copiar;
          </Item>
          <Item>
            <strong>Comprimento do código</strong> em caracteres e{" "}
            <strong>Tamanho do arquivo</strong> em KB, medido em bytes UTF-8.
          </Item>
        </List>
        <P>
          <strong>Carregar SVG de exemplo</strong> preenche uma pequena carinha sorridente para
          você testar a ferramenta: 351 caracteres, exibidos como 0.34 KB.{" "}
          <strong>Redefinir</strong> limpa o código e volta o tamanho da pré-visualização para 300
          por 300.
        </P>
        <P>
          Se o campo tiver só espaços, a ferramenta pede que você digite o código SVG. Sem uma tag{" "}
          <C>{"<svg>"}</C>, ela mostra{" "}
          <strong>SVG inválido: deve conter uma tag &apos;&lt;svg&gt;&apos;</strong> em vez de uma
          pré-visualização. SVG é XML, em que os nomes de tag diferenciam maiúsculas de
          minúsculas, então um <C>{"<SVG>"}</C> ou <C>{"<Svg>"}</C> em maiúsculas não seria
          desenhado: nesses casos a ferramenta diz{" "}
          <strong>
            SVG inválido: nomes de tag diferenciam maiúsculas de minúsculas, então escreva
            &apos;&lt;svg&gt;&apos; em minúsculas
          </strong>
          .
        </P>
      </Section>

      <Section title="Por que a pré-visualização é uma imagem">
        <P>
          A pré-visualização é desenhada do jeito que uma tag <C>{"<img>"}</C> desenha um arquivo
          SVG, e não inserindo a marcação na página. Os navegadores aplicam regras rígidas ao SVG
          usado como imagem:
        </P>
        <List>
          <Item>
            Elementos <C>{"<script>"}</C> e manipuladores de eventos como <C>onload</C> não rodam,
            então um arquivo colado não consegue agir dentro deste site.
          </Item>
          <Item>
            Recursos externos não são carregados: imagens, fontes e folhas de estilo referenciadas
            por URL ficam em branco. Incorpore-os como data URLs se precisarem aparecer.
          </Item>
          <Item>
            Animações escritas em SMIL ou CSS dentro do arquivo continuam funcionando.
          </Item>
        </List>
        <P>
          Isso torna seguro abrir aqui arquivos SVG de origem desconhecida. Também significa que a
          pré-visualização corresponde à aparência do arquivo em uma página web via{" "}
          <C>{"<img>"}</C> ou um <C>background-image</C> de CSS. Se o SVG não tiver o atributo{" "}
          <C>xmlns</C>, que o SVG inline em HTML não precisa, a ferramenta adiciona{" "}
          <C>xmlns=&quot;http://www.w3.org/2000/svg&quot;</C> para a pré-visualização, para que o
          navegador ainda consiga lê-lo como SVG. O seu código não é alterado.
        </P>
      </Section>

      <Section title="Quando a pré-visualização fica vazia ou parece errada">
        <List>
          <Item>
            <strong>XML quebrado.</strong> A ferramenta só verifica a presença da tag{" "}
            <C>{"<svg"}</C>; ela não interpreta a marcação. Uma tag não fechada, um <C>&amp;</C>{" "}
            sem escape ou uma aspa perdida faz a imagem inteira deixar de ser desenhada.
          </Item>
          <Item>
            <strong>Sem viewBox.</strong> Sem um <C>viewBox</C>, um SVG não consegue redimensionar
            o conteúdo para a caixa de pré-visualização, então o desenho aparece no seu próprio
            tamanho ou é cortado. Adicione um <C>viewBox</C> que corresponda ao sistema de
            coordenadas, por exemplo <C>viewBox=&quot;0 0 24 24&quot;</C> para um ícone de 24
            pixels.
          </Item>
          <Item>
            <strong>Desenho fora do viewBox.</strong> Formas cujas coordenadas caem fora do{" "}
            <C>viewBox</C> são recortadas.
          </Item>
          <Item>
            <strong>Preenchimentos com currentColor.</strong> Ícones que usam{" "}
            <C>fill=&quot;currentColor&quot;</C> pegam a cor do texto ao redor, e uma imagem não
            tem texto ao redor, então eles aparecem em preto.
          </Item>
        </List>
        <Pre label="Um SVG mínimo e válido">{`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
  <circle cx="12" cy="12" r="10" fill="#4F46E5" />
</svg>
`}</Pre>
        <P>
          Os elementos e atributos são definidos na{" "}
          <Ext href="https://www.w3.org/TR/SVG2/">especificação SVG 2</Ext>; a{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/viewBox">
            referência do viewBox no MDN
          </Ext>{" "}
          explica o sistema de coordenadas.
        </P>
      </Section>

      <Section title="Privado por padrão">
        <P>
          A pré-visualização é montada no seu navegador a partir de uma data URL. O SVG não é
          enviado, não é armazenado e não tem link de compartilhamento, então ícones internos e
          artes ainda não lançadas ficam na sua máquina.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            <ToolLink id="image-base64" locale="pt-BR">
              Imagem para Base64
            </ToolLink>{" "}
            para transformar um arquivo de imagem em uma data URL.
          </Item>
          <Item>
            <ToolLink id="favicon-generator" locale="pt-BR">
              Gerador de favicon
            </ToolLink>{" "}
            para criar ícones de site.
          </Item>
          <Item>
            <ToolLink id="xml-formatter" locale="pt-BR">
              Formatador de XML
            </ToolLink>{" "}
            para indentar a marcação SVG e verificar se ela está bem formada.
          </Item>
          <Item>
            <ToolLink id="color-converter" locale="pt-BR">
              Conversor de cores
            </ToolLink>{" "}
            para cores de preenchimento e de contorno.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como pré-visualizo código SVG?",
      answer:
        "Cole a marcação SVG no campo Código SVG. A pré-visualização aparece assim que o texto contém uma tag <svg>, junto com uma cópia destacada do código e o tamanho dele.",
    },
    {
      question: "É seguro abrir aqui um SVG de origem desconhecida?",
      answer:
        "Sim. A pré-visualização é renderizada como imagem, e os navegadores não executam scripts nem manipuladores de eventos, nem carregam recursos externos, em imagens SVG. O arquivo também não é enviado para lugar nenhum.",
    },
    {
      question: "Por que meu SVG não aparece?",
      answer:
        "As causas comuns são XML malformado, como uma tag não fechada ou um e comercial (&) sem escape, a falta da tag <svg> ou a falta de um viewBox, o que impede o desenho de se ajustar à caixa de pré-visualização.",
    },
    {
      question: "Por que meu ícone aparece em preto?",
      answer:
        "Provavelmente ele usa fill=\"currentColor\", que pega a cor do texto ao redor. Um SVG exibido como imagem não tem cor de texto ao redor, então volta para o preto.",
    },
  ],
};
