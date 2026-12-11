import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/case-converter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Conversor de capitalização: camelCase, snake_case, kebab-case e mais",
  features: [
    "Oito estilos de uma vez: MAIÚSCULAS, minúsculas, Formato de título, camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE",
    "Separa palavras em espaços, underscores, hífens, fronteiras de camelCase e siglas",
    "Converte entradas com várias linhas, linha por linha",
    "Conversão ao vivo enquanto você digita",
    "Copie cada resultado com um clique",
    "Roda no seu navegador",
  ],
  body: (
    <>
      <Section title="Converta texto para qualquer capitalização">
        <P>
          Digite ou cole em <strong>Texto de entrada</strong> e os oito resultados em{" "}
          <strong>Conversões</strong> se atualizam enquanto você digita. Cada um tem seu próprio
          botão de copiar, então você pega o que precisa sem escolher um modo antes.
        </P>
        <Table
          caption="Todas as conversões de user profile data"
          head={["Estilo", "Resultado para user profile data", "Comum em"]}
          rows={[
            ["MAIÚSCULAS", <C key="r">USER PROFILE DATA</C>, "Cabeçalhos, rótulos"],
            ["minúsculas", <C key="r">user profile data</C>, "Normalizar texto antes de comparar"],
            ["Formato de título", <C key="r">User Profile Data</C>, "Títulos, itens de menu"],
            ["camelCase", <C key="r">userProfileData</C>, "Variáveis e funções em JavaScript e Solidity"],
            ["PascalCase", <C key="r">UserProfileData</C>, "Classes, tipos, componentes React, contratos Solidity"],
            ["snake_case", <C key="r">user_profile_data</C>, "Python, Rust, colunas SQL"],
            ["kebab-case", <C key="r">user-profile-data</C>, "URLs, classes CSS, nomes de arquivo, flags de CLI"],
            ["CONSTANT_CASE", <C key="r">USER_PROFILE_DATA</C>, "Constantes, variáveis de ambiente"],
          ]}
        />
      </Section>

      <Section title="Dois tipos de conversão">
        <P>
          Os três primeiros resultados só mudam maiúsculas e minúsculas e mantêm o resto do texto
          intacto:
        </P>
        <List>
          <Item>
            <strong>MAIÚSCULAS</strong> e <strong>minúsculas</strong> mudam todas as letras e
            mantêm espaços, pontuação e separadores, então <C>user_id-v2 field</C> vira{" "}
            <C>USER_ID-V2 FIELD</C>.
          </Item>
          <Item>
            <strong>Formato de título</strong> coloca o texto em minúsculas e depois deixa
            maiúscula a primeira letra de cada palavra separada por espaço, mantendo o
            espaçamento como está. Ele capitaliza todas as palavras, incluindo as curtas como
            &quot;of&quot; e &quot;the&quot;, e não separa em underscores nem hífens:{" "}
            <C>user_id-v2 field</C> vira <C>User_id-v2 Field</C>.
          </Item>
        </List>
        <P>
          Os outros cinco são estilos de identificador. Primeiro eles dividem o texto em palavras
          e depois juntam as palavras com a regra do próprio estilo. As quebras de palavra são
          encontradas em espaços, underscores (<C>_</C>), hífens (<C>-</C>), onde quer que uma
          letra minúscula ou um dígito seja seguido de uma letra maiúscula, e no fim de uma
          sequência de maiúsculas seguida de uma palavra capitalizada. Assim,{" "}
          <C>user_id-v2 field</C> vira <C>userIdV2Field</C>, <C>user_id_v2_field</C> e{" "}
          <C>user-id-v2-field</C>, e <C>HELLO_WORLD</C> vira <C>helloWorld</C>. Isso torna a
          ferramenta prática para renomear entre linguagens, por exemplo um <C>balanceOf</C> do
          Solidity para um <C>balance_of</C> no estilo Python.
        </P>
      </Section>

      <Section title="Siglas, números e pontuação">
        <P>
          Siglas e números são divididos do jeito que a maioria das bibliotecas de nomenclatura
          divide. Uma sigla vira uma única palavra, então é escrita com uma só maiúscula em
          camelCase e PascalCase:
        </P>
        <Table
          caption="Como siglas, números e pontuação são divididos"
          head={["Entrada", "camelCase", "snake_case", "Por quê"]}
          rows={[
            [<C key="i">getUserID</C>, <C key="c">getUserId</C>, <C key="s">get_user_id</C>, "Uma sigla no final vira uma única palavra"],
            [<C key="i">tokenURI</C>, <C key="c">tokenUri</C>, <C key="s">token_uri</C>, "Igual: a sigla fica em minúsculas depois da primeira letra"],
            [<C key="i">XMLHttpRequest</C>, <C key="c">xmlHttpRequest</C>, <C key="s">xml_http_request</C>, "Uma sequência de maiúsculas termina antes da próxima palavra capitalizada"],
            [<C key="i">parseHTMLString</C>, <C key="c">parseHtmlString</C>, <C key="s">parse_html_string</C>, "Igual, com a sigla no meio"],
            [<C key="i">ERC20Token</C>, <C key="c">erc20Token</C>, <C key="s">erc20_token</C>, "Um dígito seguido de maiúscula inicia uma nova palavra"],
            [<C key="i">tokenId2</C>, <C key="c">tokenId2</C>, <C key="s">token_id2</C>, "Um dígito depois de uma letra fica na mesma palavra"],
            [<C key="i">first.last name</C>, <C key="c">first.lastName</C>, <C key="s">first.last_name</C>, "Pontos não são separadores"],
            [<C key="i">don&apos;t stop</C>, <C key="c">don&apos;tStop</C>, <C key="s">don&apos;t_stop</C>, "Apóstrofos são mantidos"],
          ]}
        />
        <P>
          Pontos e apóstrofos não são separadores. Substitua-os por um espaço antes se eles
          devem quebrar palavras. O Formato de título coloca o resto de cada palavra em
          minúsculas, então <C>getUserID</C> vira <C>Getuserid</C> e <C>iPhone 15 pro</C> vira{" "}
          <C>Iphone 15 Pro</C>.
        </P>
        <P>
          Letras acentuadas funcionam, porque a ferramenta usa as funções de capitalização do
          JavaScript que entendem Unicode: <C>café au lait</C> vira <C>caféAuLait</C> e{" "}
          <C>CAFÉ_AU_LAIT</C>. As fronteiras de capitalização funcionam com letras de qualquer
          sistema de escrita, então <C>étatCivil</C> vira <C>état_civil</C>.
        </P>
        <P>
          Entradas com várias linhas são convertidas linha por linha, e os resultados mantêm as
          quebras de linha, então você pode colar uma lista de nomes e converter todos de uma vez.
          Linhas vazias continuam vazias. As três linhas <C>user id</C>, <C>XMLHttpRequest</C> e{" "}
          <C>balanceOf</C> viram <C>user_id</C>, <C>xml_http_request</C> e <C>balance_of</C> em
          snake_case, ainda uma por linha.
        </P>
      </Section>

      <Section title="Convenções de nomenclatura por linguagem">
        <P>
          A maioria dos guias de estilo define a capitalização por tipo de nome, e não por
          projeto. Dois que vale conhecer: o{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/style-guide.html#naming-conventions">
            guia de estilo do Solidity
          </Ext>{" "}
          usa CapWords (PascalCase) para contratos, eventos e structs, mixedCase (camelCase) para
          funções e variáveis e UPPER_CASE_WITH_UNDERSCORES para constantes. O{" "}
          <Ext href="https://peps.python.org/pep-0008/#naming-conventions">PEP 8</Ext> usa
          snake_case para funções e variáveis em Python e CapWords para classes.
        </P>
      </Section>

      <Section title="Privado por padrão">
        <P>
          Todas as conversões são operações de string no seu navegador. A ferramenta não faz
          nenhuma requisição de rede com o seu texto e não o armazena.
        </P>
      </Section>

      <Section title="Ferramentas relacionadas">
        <List>
          <Item>
            Crie um slug seguro para URL a partir de um título com o{" "}
            <ToolLink id="slug-generator" locale="pt-BR">gerador de slug</ToolLink>.
          </Item>
          <Item>
            Conte palavras e caracteres com o{" "}
            <ToolLink id="text-analyzer" locale="pt-BR">analisador de texto</ToolLink>.
          </Item>
          <Item>
            Obtenha o seletor de uma função Solidity renomeada com a ferramenta{" "}
            <ToolLink id="function-selector" locale="pt-BR">seletor de função</ToolLink>. Mudar a
            capitalização do nome de uma função muda o seletor dela.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Como converto camelCase para snake_case?",
      answer:
        "Cole o nome em Texto de entrada e copie o resultado em snake_case. A ferramenta quebra as palavras onde uma letra minúscula é seguida de uma maiúscula, então balanceOf vira balance_of.",
    },
    {
      question: "Qual é a diferença entre camelCase e PascalCase?",
      answer:
        "Os dois juntam as palavras sem separadores e capitalizam cada palavra. O camelCase mantém a primeira palavra em minúsculas (userProfileData), e o PascalCase também a capitaliza (UserProfileData).",
    },
    {
      question: "Como siglas como XMLHttpRequest são divididas?",
      answer:
        "Uma sequência de maiúsculas é uma única palavra, e ela termina antes da última maiúscula quando essa maiúscula inicia uma palavra em minúsculas. XMLHttpRequest vira xml_http_request em snake_case e xmlHttpRequest em camelCase, e getUserID vira get_user_id.",
    },
    {
      question: "O Formato de título segue as regras da AP ou do Chicago?",
      answer:
        "Não. Ele capitaliza a primeira letra de cada palavra separada por espaço, incluindo palavras curtas, e coloca o resto de cada palavra em minúsculas.",
    },
  ],
};
