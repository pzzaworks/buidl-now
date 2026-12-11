import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every generated value below is asserted in
// src/tools/__tests__/token-uri-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Gerador de token URI para NFT",
  features: [
    "CIDv1 do IPFS calculado a partir do SHA-256 dos seus metadados, com URLs de gateway",
    "Espaço reservado ar:// no formato do Arweave e data URI em Base64 (data:application/json;base64)",
    "Botões de Tipo de armazenamento alternam entre as saídas IPFS, Arweave e data URI",
    "Codificação UTF-8, para que letras acentuadas e emoji sejam preservados",
    "Verifica se o JSON é válido e tem name, description e image",
    "Botões de copiar em todas as saídas",
  ],
  body: (
    <>
      <Section title="O que o gerador produz">
        <P>
          Cole os seus metadados em <strong>JSON de metadados do NFT</strong> e clique em{" "}
          <strong>Gerar URIs</strong>. O JSON precisa ser válido e conter <C>name</C>,{" "}
          <C>description</C> e <C>image</C>; caso contrário, você recebe &quot;Formato JSON
          inválido&quot; ou &quot;Os metadados devem incluir pelo menos: name, description e
          image&quot;. A ferramenta formata o JSON com indentação de 2 espaços, mostra-o como{" "}
          <strong>Pré-visualização dos metadados</strong> e calcula todas as saídas a partir
          exatamente desses bytes (UTF-8, sem quebra de linha no final). Os botões de{" "}
          <strong>Tipo de armazenamento</strong> escolhem qual saída é exibida:
        </P>
        <List>
          <Item>
            <strong>IPFS</strong>: a URI <C>ipfs://</C>, o CID e URLs de gateway em ipfs.io,
            dweb.link, Pinata e 4EVERLAND.
          </Item>
          <Item>
            <strong>Arweave</strong>: uma URI <C>ar://</C> e a URL <C>https://arweave.net/</C>{" "}
            correspondente.
          </Item>
          <Item>
            <strong>Data URI</strong>: os próprios metadados como uma{" "}
            <strong>Data URI Base64</strong>.
          </Item>
        </List>
        <P>
          Trocar de tipo depois de gerar não exige rodar de novo. Tudo é calculado no seu
          navegador, e a ferramenta deixa isso claro: &quot;Calculado localmente no seu navegador:
          nada é enviado nem fixado.&quot; Para estes metadados:
        </P>
        <Pre label="Entrada">{`
{"name":"Example #1","description":"A sample token.","image":"ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/1.png"}
`}</Pre>
        <Pre label="Saída">{`
URI ipfs://       ipfs://bafkreiacz6j2f3zr7m4y2q2pfqxzov5jhpbvveeop2ipb7i3zengg5z4o4
Data URI Base64   data:application/json;base64,ewogICJuYW1lIjogIkV4YW1wbGUgIzEiLAo...
`}</Pre>
      </Section>

      <Section title="Como os identificadores são calculados">
        <P>
          O CID é um CIDv1 com o codec <C>raw</C> e um multihash SHA-256, escrito em base32 (ele
          começa com <C>bafkrei</C>). É isso que <C>ipfs add --cid-version=1</C> retorna para um
          arquivo de até 256 KiB, o que cobre praticamente qualquer arquivo de metadados: a
          ferramenta gera <C>bafkreihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku</C> para
          um arquivo vazio, o mesmo valor que o IPFS gera. Um serviço de pinning ainda pode
          retornar um CID diferente para o mesmo arquivo quando usa CIDv0 (<C>Qm...</C>), envolve
          o arquivo em um nó UnixFS ou o fragmenta de outro jeito, então coloque no contrato o
          CID que o seu serviço retornar. Uma URL de gateway só funciona depois que o arquivo é
          fixado em algum lugar.
        </P>
        <P>
          O valor do Arweave é apenas um espaço reservado no formato certo: 43 caracteres
          base64url do SHA-256 dos metadados. Um ID de transação real do Arweave é o hash da
          transação de upload assinada, então ele só existe depois que você faz o upload;
          substitua o espaço reservado por ele. Como os dois valores vêm de um hash real, qualquer
          mudança no JSON, até mesmo reordenar caracteres, gera identificadores diferentes.
        </P>
      </Section>

      <Section title="Formatos de token URI">
        <P>
          Um token URI é a string que <C>tokenURI(tokenId)</C> retorna no{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-721">ERC-721</Ext> (ou <C>uri(id)</C> no{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-1155">ERC-1155</Ext>). Ele aponta para o
          JSON de metadados, e carteiras e marketplaces o buscam a partir dali.
        </P>
        <Table
          caption="Esquemas de token URI"
          head={["Esquema", "Forma", "De onde vem o identificador"]}
          rows={[
            [
              "IPFS",
              <C key="f">ipfs://&lt;CID&gt;/&lt;path&gt;</C>,
              <>
                O hash do conteúdo: um CIDv0 começa com <C>Qm</C> (46 caracteres base58), um CIDv1
                com <C>bafy</C> para um arquivo ou diretório UnixFS e com <C>bafkrei</C> para um
                bloco raw
              </>,
            ],
            [
              "Gateway IPFS",
              <C key="f">https://ipfs.io/ipfs/&lt;CID&gt;</C>,
              "Qualquer gateway HTTP que sirva o mesmo CID",
            ],
            [
              "Arweave",
              <C key="f">ar://&lt;transaction ID&gt;</C>,
              "O ID de 43 caracteres da transação de upload; servido em https://arweave.net/<ID>",
            ],
            [
              "Data URI",
              <C key="f">data:application/json;base64,&lt;base64&gt;</C>,
              "Os próprios metadados, codificados na URI",
            ],
          ]}
        />
        <P>
          Um CID é calculado a partir dos bytes do arquivo, então mudar um byte do JSON o altera;
          veja{" "}
          <Ext href="https://docs.ipfs.tech/concepts/content-addressing/">
            content addressing na documentação do IPFS
          </Ext>
          . O conteúdo só fica acessível depois que você o adiciona com <C>ipfs add</C>, um nó IPFS
          local ou um serviço de pinning. Um ID do Arweave vem do upload no{" "}
          <Ext href="https://docs.arweave.org/developers">Arweave</Ext>. Data URIs seguem a{" "}
          <Ext href="https://datatracker.ietf.org/doc/html/rfc2397">RFC 2397</Ext>.
        </P>
      </Section>

      <Section title="Usando a data URI on-chain">
        <P>
          A data URI é o base64 do JSON do jeito que a pré-visualização o mostra, indentado com 2
          espaços. Um contrato pode retorná-la diretamente, o que mantém os metadados on-chain ao
          custo de gas de armazenamento. A maioria das coleções on-chain monta a string dentro de{" "}
          <C>tokenURI</C> em vez de armazená-la:
        </P>
        <Pre label="Solidity (OpenZeppelin)">{`
import {Base64} from "@openzeppelin/contracts/utils/Base64.sol";
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";

function tokenURI(uint256 tokenId) public view override returns (string memory) {
    _requireOwned(tokenId);
    bytes memory json = abi.encodePacked(
        '{"name":"Example #', Strings.toString(tokenId),
        '","description":"A sample token.","image":"ipfs://<CID>/', Strings.toString(tokenId), '.png"}'
    );
    return string.concat("data:application/json;base64,", Base64.encode(json));
}
`}</Pre>
        <P>
          A formatação com indentação adiciona bytes que você paga on-chain; minifique o JSON com
          o{" "}
          <ToolLink id="json-formatter" locale="pt-BR">
            formatador de JSON
          </ToolLink>{" "}
          se for armazená-lo. Para arquivos hospedados no IPFS, o padrão comum é uma base URI como{" "}
          <C>ipfs://&lt;CID&gt;/</C> mais o ID do token, que é o que o <C>ERC721</C> da
          OpenZeppelin faz quando você sobrescreve <C>_baseURI()</C>.
        </P>
      </Section>

      <Section title="Casos-limite">
        <List>
          <Item>
            <strong>Texto não ASCII.</strong> A data URI codifica o JSON como UTF-8 antes do
            base64, então um nome como <C>Café 🚀</C> é decodificado de volta sem alterações. O
            CID e o espaço reservado do Arweave são calculados a partir dos mesmos bytes UTF-8.
          </Item>
          <Item>
            <strong>Limites de taxa dos gateways.</strong> Gateways públicos como ipfs.io e
            dweb.link limitam o uso intenso e respondem com HTTP 429. Provedores de pinning
            oferecem os próprios gateways dedicados.
          </Item>
          <Item>
            <strong>Gateways em contratos.</strong> Armazene URIs <C>ipfs://</C>, e não URLs de
            gateway. Um gateway pode deixar de existir, enquanto qualquer cliente consegue resolver
            uma URI <C>ipfs://</C> pelo gateway em que confia.
          </Item>
          <Item>
            <strong>Pinning.</strong> O conteúdo no IPFS só continua disponível enquanto algum nó o
            mantiver. Fixe os seus metadados e imagens com um serviço ou com o seu próprio nó.
          </Item>
        </List>
      </Section>

      <Section title="Privacidade">
        <P>
          Tudo roda no seu navegador: a ferramenta codifica o JSON localmente, não faz nenhuma
          requisição de rede e não envia nada para o IPFS nem para o Arweave. Antes de enviar os
          arquivos reais, confira o JSON com o{" "}
          <ToolLink id="nft-metadata-validator" locale="pt-BR">
            validador de metadados de NFT
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "O CID desta ferramenta é um hash IPFS real?",
      answer:
        "É um CIDv1 real (codec raw, SHA-256) dos metadados do jeito que a pré-visualização os mostra, calculado no seu navegador, e corresponde ao que ipfs add --cid-version=1 retorna para um arquivo de até 256 KiB. Nada é enviado nem fixado, e um serviço de pinning que usa CIDv0 ou outras configurações retorna um CID diferente para o mesmo arquivo, então use o CID que o seu serviço fornecer. O valor do Arweave é apenas um espaço reservado no formato correto até você fazer o upload.",
    },
    {
      question: "Qual é o formato de um token URI de NFT?",
      answer:
        "Normalmente ipfs://<CID>/<file>, uma URL https://, ar://<transaction ID> para o Arweave ou data:application/json;base64,<base64 JSON> para metadados armazenados on-chain. O tokenURI(tokenId) do contrato retorna essa string, e os clientes buscam o JSON a partir dela.",
    },
    {
      question: "Como armazeno os metadados de um NFT totalmente on-chain?",
      answer:
        "Retorne uma data URI no tokenURI: codifique o JSON de metadados em base64 e adicione o prefixo data:application/json;base64,. Os contratos geralmente montam o JSON no tokenURI e o codificam com uma biblioteca Base64, como a da OpenZeppelin, em vez de armazenar uma string fixa.",
    },
    {
      question: "A data URI suporta letras acentuadas e emoji?",
      answer:
        "Sim. A ferramenta codifica o JSON como bytes UTF-8 antes do base64, então qualquer texto Unicode é decodificado de volta sem alterações. Texto JSON é UTF-8 por definição (RFC 8259), que é o que os clientes que decodificam a URI esperam.",
    },
  ],
};
