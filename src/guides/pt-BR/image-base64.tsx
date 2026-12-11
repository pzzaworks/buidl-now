import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The data URLs, sizes and the size note below are asserted in
// src/tools/__tests__/image-base64-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Imagem para Base64: converta uma imagem em data URL",
  features: [
    "Converta arquivos PNG, JPG, GIF, SVG, WebP e outros formatos de imagem em uma data URL Base64",
    "Prévia da imagem",
    "Tamanho original e codificado lado a lado",
    "Copie a data URL com um clique",
    "Arquivos de até 5MB",
    "O arquivo é lido no seu navegador, nunca enviado",
  ],
  body: (
    <>
      <Section title="Converta uma imagem em Base64">
        <P>
          Em <strong>Selecionar imagem</strong>, escolha um arquivo do seu dispositivo. A
          ferramenta o lê na hora e mostra uma <strong>Prévia da imagem</strong>, o{" "}
          <strong>Tamanho original</strong> do arquivo, o <strong>Tamanho codificado</strong> do
          resultado e a <strong>Data URL Base64</strong> completa, com um botão de copiar.{" "}
          <strong>Redefinir</strong> limpa tudo para você escolher outro arquivo.
        </P>
        <P>
          O seletor de arquivos aceita qualquer tipo de imagem que o seu navegador reconheça,
          incluindo PNG, JPEG, GIF, SVG e WebP, de até 5MB. Um arquivo que não é imagem mostra{" "}
          <strong>Selecione um arquivo de imagem válido</strong>, e um maior que isso mostra{" "}
          <strong>O tamanho da imagem deve ser menor que 5MB</strong>.
        </P>
        <P>Um PNG de 1×1 pixel com 70 bytes gera esta data URL, com 118 caracteres:</P>
        <Pre label="Data URL Base64">{`
data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==
`}</Pre>
      </Section>

      <Section title="O que é uma data URL">
        <P>
          Uma data URL carrega um arquivo dentro da própria URL, em vez de apontar para ele. O
          formato é definido na <Ext href="https://www.rfc-editor.org/rfc/rfc2397">RFC 2397</Ext>:
        </P>
        <Pre label="Estrutura de uma data URL">{`
data:<media type>;base64,<data>
data:image/png;base64,iVBORw0KGgo...
`}</Pre>
        <P>
          O media type vem do arquivo que o navegador leu, como <C>image/png</C>,{" "}
          <C>image/jpeg</C> ou <C>image/svg+xml</C>. Os dados são os bytes do arquivo em Base64
          padrão, conforme a <Ext href="https://www.rfc-editor.org/rfc/rfc4648">RFC 4648</Ext>:
          cada 3 bytes viram 4 caracteres de <C>A-Z</C>, <C>a-z</C>, <C>0-9</C>, <C>+</C> e{" "}
          <C>/</C>, com preenchimento <C>=</C> no final. A saída vem do{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/FileReader/readAsDataURL">
            FileReader.readAsDataURL
          </Ext>{" "}
          do navegador, então os bytes são codificados exatamente como estão; a imagem não é
          redimensionada nem recomprimida.
        </P>
      </Section>

      <Section title="Quanto a imagem codificada aumenta">
        <P>
          O Base64 deixa os dados cerca de um terço maiores, porque 3 bytes viram 4 caracteres. O{" "}
          <strong>Tamanho codificado</strong> conta os caracteres da data URL inteira, incluindo
          o prefixo <C>data:image/png;base64,</C>. Os tamanhos usam 1024 bytes por KB.
        </P>
        <Table
          caption="Tamanhos original e codificado"
          head={["Arquivo", "Tamanho original", "Tamanho codificado", "Aumento na observação"]}
          rows={[
            ["PNG 1×1", "70 Bytes", "118 Bytes", "69%"],
            ["Ícone SVG pequeno", "110 Bytes", "174 Bytes", "58%"],
            ["PNG de 30.000 bytes", "29.3 KB", "39.08 KB", "33%"],
          ]}
        />
        <P>
          Abaixo da data URL, uma observação mostra o aumento para o seu arquivo, por exemplo{" "}
          <strong>
            Observação: a URL de dados é 33% maior que o arquivo original. O Base64 acrescenta
            cerca de 33% a qualquer arquivo, então, para imagens grandes, prefira referenciar o
            arquivo diretamente.
          </strong>{" "}
          Para arquivos muito pequenos, o número é maior, porque o prefixo{" "}
          <C>data:image/png;base64,</C> e o preenchimento são uma parte grande do resultado.
        </P>
      </Section>

      <Section title="Quando embutir uma imagem">
        <P>
          Embutir economiza uma requisição HTTP e mantém um arquivo autocontido. Cole a URL em
          qualquer lugar onde se espera uma URL:
        </P>
        <Pre label="HTML">{`<img src="data:image/png;base64,iVBORw0KGgo..." alt="Logo" width="32" height="32">`}</Pre>
        <Pre label="CSS">{`.icon {
  background-image: url("data:image/png;base64,iVBORw0KGgo...");
}`}</Pre>
        <List>
          <Item>
            <strong>Bons casos:</strong> ícones e placeholders pequenos, imagens em e-mails HTML
            ou relatórios de arquivo único, fixtures de teste e metadados de NFT on-chain, em que
            o campo <C>image</C> muitas vezes guarda uma URL <C>data:image/svg+xml;base64,</C>.
          </Item>
          <Item>
            <strong>Maus casos:</strong> fotos grandes e imagens usadas em muitas páginas. Uma
            imagem embutida não pode ser armazenada em cache sozinha, é baixada de novo com cada
            página ou folha de estilo que a contém e deixa o HTML ou o CSS maiores para
            processar.
          </Item>
          <Item>
            <strong>SVG:</strong> a ferramenta codifica SVG em Base64 como qualquer outro arquivo.
            SVG é texto, então, para CSS, você também pode codificá-lo como URL, o que costuma
            ficar menor.
          </Item>
        </List>
      </Section>

      <Section title="Privado por padrão">
        <P>
          O arquivo é lido com a API FileReader do navegador e nunca sai do seu dispositivo: a
          ferramenta não faz upload nem nenhuma requisição de rede e não armazena nada. Por isso,
          ela serve para capturas de tela e designs ainda não lançados, desde que você confie no
          dispositivo que está usando.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            Codifique ou decodifique texto em Base64 com{" "}
            <ToolLink id="base64-text" locale="pt-BR">Texto Base64</ToolLink>.
          </Item>
          <Item>
            Visualize e inspecione marcação SVG com o{" "}
            <ToolLink id="svg-viewer" locale="pt-BR">visualizador de SVG</ToolLink>, ou gere
            tamanhos de ícone com o{" "}
            <ToolLink id="favicon-generator" locale="pt-BR">gerador de favicon</ToolLink>.
          </Item>
          <Item>
            Coloque a data URL no campo <C>image</C> dos metadados do seu NFT, transforme os
            metadados em um token URI com o{" "}
            <ToolLink id="token-uri-generator" locale="pt-BR">gerador de Token URI</ToolLink> e
            confira o resultado com o{" "}
            <ToolLink id="nft-metadata-validator" locale="pt-BR">
              validador de metadados de NFT
            </ToolLink>
            , que aceita URLs de imagem <C>data:</C>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como converto uma imagem em Base64?",
      answer:
        "Escolha o arquivo em Selecionar imagem. A ferramenta o lê no seu navegador e mostra a Data URL Base64, pronta para copiar, junto com uma prévia e os tamanhos original e codificado.",
    },
    {
      question: "A minha imagem é enviada para um servidor?",
      answer:
        "Não. A imagem é lida com a API FileReader do navegador e codificada no seu dispositivo. A ferramenta não faz nenhuma requisição de rede e não armazena o arquivo.",
    },
    {
      question: "Por que a versão Base64 é maior que a imagem?",
      answer:
        "O Base64 transforma cada 3 bytes em 4 caracteres de texto, então os dados crescem cerca de um terço, mais o prefixo data:image/...;base64,. Um arquivo de 30.000 bytes vira uma data URL de 40.022 caracteres.",
    },
    {
      question: "Como uso uma imagem Base64 em HTML ou CSS?",
      answer:
        "Use a data URL inteira em qualquer lugar onde vai uma URL: como src de uma tag img, ou dentro de url(\"...\") em um background-image do CSS. Reserve isso para imagens pequenas, porque imagens embutidas não podem ser armazenadas em cache separadamente.",
    },
  ],
};
