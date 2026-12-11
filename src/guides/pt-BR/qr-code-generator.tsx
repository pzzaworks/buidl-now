import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Versions, capacities, the error correction level, the PNG sizes, the quiet
// zone and the messages below are asserted in
// src/tools/__tests__/qr-code-generator-guide.test.tsx by running the tool and
// the same qrcode library it uses.

export const guide: ToolGuide = {
  heading: "Gerador de QR code: texto e URLs para PNG",
  features: [
    "QR codes a partir de qualquer texto, URL ou payload estruturado",
    "Tamanho da imagem de 128 a 1024 pixels, 256 por padrão",
    "Baixe como um arquivo PNG exatamente do tamanho escolhido",
    "Zona de silêncio padrão de 4 módulos (ISO/IEC 18004)",
    "Menor versão de QR escolhida automaticamente, nível de correção de erros M",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Crie um QR code">
        <P>
          Digite ou cole em <strong>Texto ou URL</strong>, defina o{" "}
          <strong>Tamanho do QR code (128-1024)</strong> em pixels e clique em{" "}
          <strong>Gerar QR code</strong>. O código aparece abaixo como uma imagem preta sobre
          branco, e <strong>Baixar QR code</strong> o salva como <C>qrcode.png</C>.
        </P>
        <P>
          O tamanho começa em 256 e aceita números inteiros de 128 a 1024. Qualquer outro valor,
          incluindo 0 ou um campo vazio, mostra{" "}
          <strong>O tamanho deve ser um número inteiro de pixels de 128 a 1024.</strong> abaixo do
          campo e não gera nada. Uma entrada vazia, ou só com espaços, mostra{" "}
          <strong>Digite um texto ou URL</strong>. Uma entrada grande demais para qualquer QR code
          mostra <strong>Falha ao gerar o QR code</strong>. Fora essa verificação, o texto é
          codificado exatamente como foi digitado, então um espaço ou uma quebra de linha no final
          passa a fazer parte dos dados.
        </P>
      </Section>

      <Section title="O que vai dentro do código">
        <P>
          A ferramenta usa a biblioteca{" "}
          <Ext href="https://github.com/soldair/node-qrcode">node-qrcode</Ext>, que segue o padrão
          QR Code, ISO/IEC 18004. Ela escolhe a menor das 40 versões de QR que comporta os seus
          dados, de 21 × 21 módulos (versão 1) até 177 × 177 (versão 40), e divide o texto em
          segmentos numéricos, alfanuméricos e de bytes para manter o código pequeno. A correção de
          erros é fixa no nível M, que consegue recuperar cerca de 15% dos módulos danificados ou
          cobertos.
        </P>
        <Table
          caption="Entradas de exemplo e a versão de QR de que elas precisam"
          head={["Entrada", "Versão", "Módulos"]}
          rows={[
            [<C key="i">HELLO WORLD</C>, "1", "21 × 21"],
            [<C key="i">https://example.com</C>, "2", "25 × 25"],
            [<C key="i">WIFI:T:WPA;S:NetworkName;P:password;;</C>, "3", "29 × 29"],
          ]}
        />
        <P>
          Menos caracteres significam módulos em menor número e maiores, que são lidos com mais
          facilidade de longe ou quando impressos em tamanho pequeno, então encurte URLs longas
          sempre que puder.
        </P>
      </Section>

      <Section title="Quanto cabe em um QR code">
        <Table
          caption="Dados máximos no nível de correção de erros M (versão 40)"
          head={["Conteúdo", "Máximo"]}
          rows={[
            ["Só dígitos", "5,596 dígitos"],
            ["A-Z maiúsculas, dígitos, espaço e $%*+-./:", "3,391 caracteres"],
            ["Qualquer outro texto (bytes UTF-8)", "2,331 bytes"],
          ]}
        />
        <P>
          Qualquer coisa fora do conjunto alfanumérico, incluindo letras minúsculas, usa o modo de
          bytes, e caracteres não ASCII ocupam mais de um byte cada em UTF-8: <C>é</C> tem 2 bytes,
          então só cabem 1,165 deles. Códigos perto desses limites são densos e difíceis de ler com
          um celular; mantenha os payloads em algumas centenas de caracteres para qualquer coisa
          que as pessoas vão escanear.
        </P>
      </Section>

      <Section title="Formatos de payload para Wi-Fi, contatos e mais">
        <P>
          Um QR code só armazena texto. Os celulares agem sobre esse texto quando ele segue um
          formato conhecido, e a ferramenta codifica o que você digitar, então é você quem escreve
          o formato. A página{" "}
          <Ext href="https://github.com/zxing/zxing/wiki/Barcode-Contents">
            ZXing barcode contents
          </Ext>{" "}
          documenta os formatos que a maioria dos apps de leitura entende:
        </P>
        <Pre label="Payloads comuns">{`
https://example.com/page
WIFI:T:WPA;S:NetworkName;P:password;;
MECARD:N:Doe,John;TEL:+1234567890;EMAIL:john@example.com;;
mailto:john@example.com
tel:+1234567890
geo:52.3676,4.9041
`}</Pre>
        <P>
          Em payloads <C>WIFI:</C>, os caracteres <C>\</C>, <C>;</C>, <C>,</C>, <C>:</C> e{" "}
          <C>&quot;</C> dentro de um valor precisam ser escapados com uma barra invertida; caso
          contrário, um nome de rede ou uma senha que os contenha é cortado. Os parâmetros de
          consulta de uma URL devem ser codificados com percent-encoding usando o{" "}
          <ToolLink id="url-encoder" locale="pt-BR">
            codificador de URL
          </ToolLink>
          , e um domínio internacionalizado pode ser escrito na sua forma ASCII com o{" "}
          <ToolLink id="punycode" locale="pt-BR">
            conversor de Punycode
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Tamanho, margens e impressão">
        <List>
          <Item>
            <strong>Tamanho em pixels.</strong> O PNG baixado tem exatamente o tamanho que você
            definiu. Cada módulo recebe o mesmo número inteiro de pixels, então nenhum módulo fica
            borrado ou mais largo que os vizinhos, e os pixels que sobram alargam a borda branca. Por
            exemplo, <C>https://example.com</C> a 256 pixels tem módulos de 7 pixels, com uma borda
            de 40 pixels em cima e à esquerda e de 41 pixels embaixo e à direita. 5,596 dígitos a
            1024 pixels ficam com módulos de 5 pixels.
          </Item>
          <Item>
            <strong>Dados densos demais para o tamanho.</strong> Um código precisa de pelo menos um
            pixel por módulo, mais a borda. Se não couber, a ferramenta mostra uma mensagem como{" "}
            <strong>
              Este texto precisa de um tamanho de pelo menos 185 pixels para que cada módulo ocupe
              um pixel inteiro. Aumente o tamanho ou encurte o texto.
            </strong>{" "}
            (5,596 dígitos a 128 pixels) em vez de gerar um arquivo maior.
          </Item>
          <Item>
            <strong>Zona de silêncio.</strong> A ferramenta adiciona uma borda branca de pelo menos
            4 módulos em todos os lados, como exige a ISO/IEC 18004. Mantenha essa borda branca ao
            colocar o código sobre um fundo escuro ou poluído.
          </Item>
          <Item>
            <strong>Contraste.</strong> Mantenha o código escuro sobre fundo claro. Cores
            invertidas ou de baixo contraste falham em alguns leitores.
          </Item>
          <Item>
            <strong>Conteúdo estático.</strong> Os dados ficam na própria imagem. Não há
            redirecionamento, contador de leituras nem expiração, e você não pode alterar um código
            impresso depois, então teste-o com um celular antes de imprimir.
          </Item>
        </List>
      </Section>

      <Section title="Privado por padrão">
        <P>
          O QR code é desenhado no seu navegador e o PNG é criado ali mesmo como uma data URL. O
          seu texto não é enviado a um servidor nem armazenado, então você pode codificar uma senha
          de Wi-Fi sem que ela passe por um serviço de terceiros. Para incorporar a imagem em HTML
          ou CSS, o{" "}
          <ToolLink id="image-base64" locale="pt-BR">
            conversor de imagem para Base64
          </ToolLink>{" "}
          transforma o PNG baixado em uma data URI.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como fazer um QR code para uma URL?",
      answer:
        "Cole a URL completa, incluindo https://, em Texto ou URL, escolha um tamanho e clique em Gerar QR code. Depois clique em Baixar QR code para salvá-lo como PNG.",
    },
    {
      question: "Como criar um QR code para Wi-Fi?",
      answer:
        "Digite um payload como WIFI:T:WPA;S:YourNetwork;P:YourPassword;; e gere o código. Escape com uma barra invertida qualquer barra invertida, ponto e vírgula, vírgula, dois-pontos ou aspas duplas no nome ou na senha.",
    },
    {
      question: "Os QR codes expiram?",
      answer:
        "Não. O conteúdo fica armazenado na própria imagem, sem serviço de redirecionamento ou rastreamento, então o código funciona enquanto o conteúdo for válido. Ele também não pode ser editado depois que você o imprime.",
    },
    {
      question: "Quanto texto cabe em um QR code?",
      answer:
        "Com o nível de correção de erros que esta ferramenta usa (M), até 5,596 dígitos, 3,391 caracteres alfanuméricos maiúsculos ou 2,331 bytes de outro texto. Uma entrada maior mostra Falha ao gerar o QR code.",
    },
    {
      question: "Os meus dados são enviados para algum lugar?",
      answer:
        "Não. O QR code é gerado no seu navegador e o texto não é enviado nem armazenado.",
    },
  ],
};
