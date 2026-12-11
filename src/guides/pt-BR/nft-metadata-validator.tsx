import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every score, error and warning below is asserted in
// src/tools/__tests__/nft-metadata-validator-guide.test.tsx.

const scoreRows = [
  ["name", "20", "Obrigatório. Deve ser uma string; mais de 50 caracteres gera um aviso"],
  ["description", "20", "Obrigatório. Deve ser uma string; mais de 1000 caracteres gera um aviso"],
  ["image", "20", "Obrigatório. Deve começar com ipfs://, https://, http://, ar:// ou data: (http:// gera um aviso, mas mantém os pontos). Quando image não existe, uma string SVG bruta em image_data conta no lugar dela"],
  ["attributes", "15", "Deve ser um array; só pontua quando todos os itens têm trait_type e value e qualquer display_type é válido"],
  ["external_url", "10", "Deve começar com http"],
  ["animation_url", "10", "Uma extensão de arquivo diferente de mp4, webm, mp3, wav, ogg, gltf, glb ou html gera um aviso; URIs sem extensão, como ipfs://<CID>, passam"],
  ["background_color", "5", "Deve ter seis dígitos hex sem #"],
].map(([field, points, check]) => [<C key="f">{field}</C>, points, check]);

export const guide: ToolGuide = {
  heading: "Validador de metadados de NFT",
  features: [
    "Valide JSON colado ou busque os metadados de uma URI ipfs://, https:// ou http://",
    "Verifica name, description, image ou image_data, attributes, external_url, animation_url e background_color",
    "Pontuação de conformidade de 0 a 100%",
    "Listas separadas de erros e avisos",
    "Confere o display_type dos atributos com os valores da OpenSea",
    "Pré-visualização de nome, descrição, URI da imagem e traits",
  ],
  body: (
    <>
      <Section title="Valide metadados de NFT">
        <P>
          Escolha <strong>Entrada JSON</strong> e cole os metadados, ou <strong>Entrada URI</strong>{" "}
          e digite a URL que o <C>tokenURI</C> do seu contrato retorna. Clique em{" "}
          <strong>Validar metadados</strong>. O resultado mostra uma{" "}
          <strong>Pontuação de conformidade</strong>, uma lista de <strong>Erros</strong> e de{" "}
          <strong>Avisos</strong> com as respectivas contagens, e uma{" "}
          <strong>Pré-visualização OpenSea</strong> com o nome, a descrição, os primeiros 50
          caracteres da URI da imagem (ou do SVG em <C>image_data</C>) e cada trait. Quando não há
          erros, você também recebe &quot;Os metadados são válidos e seguem os padrões
          OpenSea/ERC-721/ERC-1155!&quot;. Avisos não tornam os metadados inválidos.
        </P>
        <P>Estes metadados fazem 100% sem erros e sem avisos:</P>
        <Pre label="JSON">{`
{
  "name": "Example #1",
  "description": "A sample token.",
  "image": "ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.png",
  "external_url": "https://example.com/token/1",
  "animation_url": "ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.mp4",
  "background_color": "0F172A",
  "attributes": [
    { "trait_type": "Background", "value": "Blue" },
    { "trait_type": "Level", "value": 5, "display_type": "number" }
  ]
}
`}</Pre>
      </Section>

      <Section title="Os padrões de metadados">
        <P>
          A <Ext href="https://eips.ethereum.org/EIPS/eip-721">ERC-721</Ext> define uma extensão
          opcional de metadados: <C>tokenURI(tokenId)</C> retorna uma URI para um arquivo JSON com{" "}
          <C>name</C>, <C>description</C> e <C>image</C>. O schema dela lista os três campos, mas
          não marca nenhum como obrigatório; o validador trata os três como obrigatórios porque
          carteiras e marketplaces contam com eles. A{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1155">ERC-1155</Ext> usa os mesmos três
          campos, acrescenta <C>decimals</C>, <C>properties</C> e <C>localization</C>, e permite
          que a URI contenha <C>{"{id}"}</C>, que os clientes substituem pelo ID do token em 64
          dígitos hex minúsculos.
        </P>
        <P>
          O resto vem dos{" "}
          <Ext href="https://docs.opensea.io/docs/metadata-standards">padrões de metadados da OpenSea</Ext>
          , que a maioria dos marketplaces segue: <C>attributes</C> com <C>trait_type</C>,{" "}
          <C>value</C> e um <C>display_type</C> opcional (<C>number</C>, <C>boost_number</C>,{" "}
          <C>boost_percentage</C> ou <C>date</C>), <C>external_url</C>, <C>animation_url</C>,{" "}
          <C>background_color</C>, <C>youtube_url</C> e <C>image_data</C>, marcação SVG bruta
          para imagens geradas on-chain, que os marketplaces só usam quando <C>image</C> não
          existe.
        </P>
      </Section>

      <Section title="Como a pontuação é calculada">
        <P>
          Cada campo só soma seus pontos quando está presente e passa na sua verificação, até 100.
          Um campo que falha gera um erro ou um aviso em vez de pontos:
        </P>
        <Table caption="Campos, pontos e verificações" head={["Campo", "Pontos", "Verificação"]} rows={scoreRows} />
        <P>
          Uma <C>image</C> com protocolo inválido, um <C>background_color</C> com # no início ou um
          atributo sem <C>trait_type</C> não ganham nada nesse campo. Avisos de recomendação, como
          um nome com mais de 50 caracteres ou uma imagem <C>http://</C>, mantêm os pontos. Só
          name, description e image fazem 60%, com um aviso: &quot;Sem campo &apos;attributes&apos;
          (recomendado para NFTs baseados em traits)&quot;. Metadados totalmente on-chain com
          name, description, <C>image_data</C> e um array <C>attributes</C> vazio fazem 75% sem
          nenhum apontamento. Qualquer outra chave de nível superior além de <C>properties</C> e{" "}
          <C>youtube_url</C> gera um aviso de &quot;Campo desconhecido&quot; com o nome da chave.
        </P>
      </Section>

      <Section title="Erros comuns">
        <P>Estes metadados têm seis problemas típicos e fazem 20%, só com o name:</P>
        <Pre label="JSON">{`
{
  "name": "Example #1",
  "image": "QmYwAPJzv5CZsnA625s3Xf2nemtYgPpHdWEz79ojWnPbdG",
  "background_color": "#0F172A",
  "attributes": [
    { "value": "Gold" },
    { "trait_type": "Level", "value": 5, "display_type": "integer" }
  ],
  "edition": 1
}
`}</Pre>
        <Table
          caption="O que o validador informa e como corrigir"
          head={["Mensagem", "Correção"]}
          rows={[
            [<C key="m">Campo obrigatório ausente: &apos;description&apos;</C>, "Adicione uma string de description"],
            [<C key="m">&apos;image&apos; deve usar URI ipfs://, https://, ar:// ou data:</C>, <>Um CID sozinho não é uma URI; escreva <C>ipfs://Qm...</C></>],
            [<C key="m">Atributo 0 sem &apos;trait_type&apos;</C>, "Dê um nome ao trait (os atributos são contados a partir de 0)"],
            [<C key="m">Atributo 1 tem &apos;display_type&apos; inválido: integer</C>, <>Use <C>number</C> para traits numéricos</>],
            [<C key="m">&apos;background_color&apos; deve ser uma cor hex de 6 caracteres (sem #)</C>, <>Escreva <C>0F172A</C></>],
            [<C key="m">Campo desconhecido: &apos;edition&apos; (pode não ser exibido em todas as plataformas)</C>, "Mova os dados personalizados para attributes, ou ignore se for intencional"],
          ]}
        />
        <P>Saiba quais verificações a ferramenta não faz:</P>
        <List>
          <Item>
            Campos da ERC-1155 como <C>decimals</C> e <C>localization</C> são informados como
            desconhecidos.
          </Item>
          <Item>
            A ferramenta não abre as URLs da imagem nem da animação, então um link quebrado passa.
          </Item>
        </List>
      </Section>

      <Section title="Busca a partir de uma URI e privacidade">
        <P>
          No modo URI, uma URI <C>ipfs://</C> é reescrita para <C>https://ipfs.io/ipfs/</C> mais o
          resto do caminho; qualquer outro valor é buscado do jeito que foi digitado.{" "}
          <C>ar://</C> não é reescrito, então use a URL <C>https://arweave.net/</C> no lugar. Um
          erro do servidor é informado como, por exemplo, <C>HTTP 404: Not Found</C>. A requisição
          sai do seu navegador, então o servidor precisa permitir requisições cross-origin, e esse
          servidor (ou o ipfs.io) vê o seu endereço IP e a URL. Para uma URI{" "}
          <C>data:application/json;base64,...</C>, decodifique-a com o{" "}
          <ToolLink id="base64-text" locale="pt-BR">decodificador Base64</ToolLink> e cole o JSON.
        </P>
        <P>
          No modo JSON, nada sai do seu navegador. Para organizar o JSON antes, use o{" "}
          <ToolLink id="json-formatter" locale="pt-BR">formatador de JSON</ToolLink>; para gerar
          URIs e uma data URI para metadados prontos, veja o{" "}
          <ToolLink id="token-uri-generator" locale="pt-BR">gerador de token URI</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Quais campos os metadados de NFT precisam ter?",
      answer:
        "A ERC-721 e a ERC-1155 descrevem name, description e image. Os marketplaces também leem attributes (um array de trait_type e value), external_url, animation_url e background_color do padrão de metadados da OpenSea. O validador exige name, description e image (ou image_data, SVG bruto, quando não há image) e pontua o resto.",
    },
    {
      question: "Por que minha pontuação fica abaixo de 100% mesmo sem erros?",
      answer:
        "A pontuação soma pontos para cada campo presente que passa na sua verificação: 20 cada para name, description e image, 15 para attributes, 10 cada para external_url e animation_url, e 5 para background_color. Campos opcionais ausentes baixam a pontuação sem gerar erros, e um campo que falha na verificação não ganha pontos.",
    },
    {
      question: "A imagem deve usar ipfs:// ou https://?",
      answer:
        "Os dois são aceitos. ipfs:// amarra a imagem ao hash do seu conteúdo e funciona com qualquer gateway IPFS, e é por isso que a maioria das coleções o usa. Uma URL https:// depende de esse servidor continuar no ar. Um CID sozinho, sem ipfs://, é rejeitado.",
    },
    {
      question: "Por que background_color com # gera um aviso?",
      answer:
        "O padrão da OpenSea define background_color como seis caracteres hexadecimais sem # no início, por exemplo 0F172A.",
    },
    {
      question: "Ele consegue validar os metadados direto do meu contrato?",
      answer:
        "Não diretamente: ele não chama o contrato. Leia tokenURI(tokenId) com um block explorer ou com cast call e depois cole a URI no modo Entrada URI. Para URIs data: retornadas por metadados on-chain, decodifique a parte em base64 e cole o JSON.",
    },
  ],
};
