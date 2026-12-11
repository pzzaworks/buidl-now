import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every topic below is asserted in src/tools/__tests__/event-topic-guide.test.tsx,
// by typing the signature into the real EventTopicTool component.

export const guide: ToolGuide = {
  heading: "Calculateur de topic d'événement (topic0)",
  features: [
    "Hash topic0 complet de 32 octets à partir d'une signature d'événement ou d'une déclaration Solidity complète",
    "Affiche la signature canonique qui a été hachée",
    "Mise à jour au fil de la saisie, avec un bouton Calculer pour relancer le calcul",
    "Fonctionne pour tout événement, y compris avec des paramètres tuple et tableau",
    "Copiez le topic en un clic",
  ],
  body: (
    <>
      <Section title="Calculer le topic d'un événement">
        <P>
          Saisissez la signature de l&apos;événement, par exemple{" "}
          <C>Transfer(address,address,uint256)</C>, ou collez la déclaration issue du contrat,
          comme <C>event Transfer(address indexed from, address indexed to, uint256 value)</C>,
          dans le champ <strong>Signature de l&apos;événement</strong>. Au fil de la saisie, le
          champ <strong>Signature canonique</strong> affiche la chaîne qui est hachée et le champ{" "}
          <strong>Topic de l&apos;événement (Topic0 - 32 octets)</strong> affiche le topic, chacun
          avec un bouton de copie. <strong>Calculer</strong> relance le calcul et{" "}
          <strong>Réinitialiser</strong> efface tout.
        </P>
        <P>
          Une saisie impossible à analyser affiche une erreur au lieu d&apos;un topic. Un simple
          nom comme <C>Transfer</C> donne{" "}
          <em>
            Signature d’événement invalide. Utilisez une forme comme
            Transfer(address,address,uint256) ou event Transfer(address indexed from, address
            indexed to, uint256 value).
          </em>{" "}
          La signature est analysée avec{" "}
          <Ext href="https://viem.sh/docs/abi/parseAbiItem">parseAbiItem de viem</Ext> et hachée
          avec <Ext href="https://viem.sh/docs/utilities/keccak256">keccak256</Ext> dans votre
          navigateur. Aucune requête réseau n&apos;est effectuée.
        </P>
      </Section>

      <Section title="Ce qu'est topic0">
        <P>
          Chaque log émis par un contrat EVM porte jusqu&apos;à quatre <strong>topics</strong> de
          32 octets et un champ <strong>data</strong>. Pour un événement Solidity normal (non
          anonyme), la{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#events">
            spécification ABI
          </Ext>{" "}
          place le hash Keccak-256 de la signature de l&apos;événement dans topic0, les paramètres{" "}
          <C>indexed</C> dans les topics 1 à 3, et les autres paramètres encodés en ABI dans data.
          Un transfert ERC-20 de 10^18 unités de base de{" "}
          <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C> vers{" "}
          <C>0x1111111111111111111111111111111111111111</C> ressemble à ceci :
        </P>
        <Pre label="Log Transfer ERC-20">{`
topics[0]  0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef   Transfer(address,address,uint256)
topics[1]  0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   from (indexed)
topics[2]  0x0000000000000000000000001111111111111111111111111111111111111111   to (indexed)
data       0x0000000000000000000000000000000000000000000000000de0b6b3a7640000   value = 10^18
`}</Pre>
        <P>
          Les nœuds indexent les topics, donc topic0 permet de demander « tous les événements
          Transfer » sans lire chaque log. Contrairement à un sélecteur de fonction, qui ne garde
          que les 4 premiers octets, le topic est le hash complet de 32 octets.
        </P>
        <SubSection title="Paramètres indexés et événements anonymes">
          <List>
            <Item>
              Un événement non anonyme peut avoir jusqu&apos;à trois paramètres <C>indexed</C>. Un
              événement <C>anonymous</C> n&apos;a pas du tout de topic0 et peut en indexer quatre,
              ce qui signifie aussi qu&apos;il ne peut pas être filtré par signature.
            </Item>
            <Item>
              Un type valeur indexé (<C>address</C>, <C>uint256</C>, <C>bool</C>,{" "}
              <C>bytes32</C>...) est stocké complété à gauche jusqu&apos;à 32 octets, comme dans
              topics[1] ci-dessus.
            </Item>
            <Item>
              Un type référence indexé (<C>string</C>, <C>bytes</C>, tableaux, structs) est stocké
              sous forme de hash Keccak-256 de sa valeur, donc l&apos;original ne peut pas être
              relu depuis le log. Un <C>string</C> indexé contenant <C>hello</C> donne le topic{" "}
              <C>0x1c8aff950685c2ed4bc3174f3472287b56d9517b9c948127319a09a7a36deac8</C>, que{" "}
              <ToolLink id="keccak-hash" locale="fr">l&apos;outil Keccak-256</ToolLink> donne pour
              ce texte.
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Topics des événements de tokens courants">
        <Table
          caption="topic0 des événements ERC-20, ERC-721 et ERC-1155"
          head={["Signature de l'événement", "Standards", "topic0"]}
          rows={[
            [<C key="s">Transfer(address,address,uint256)</C>, "ERC-20, ERC-721", <C key="t">0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef</C>],
            [<C key="s">Approval(address,address,uint256)</C>, "ERC-20, ERC-721", <C key="t">0x8c5be1e5ebec7d5bd14f71427d1e84f3dd0314c0f7b2291e5b200ac8c7c3b925</C>],
            [<C key="s">ApprovalForAll(address,address,bool)</C>, "ERC-721, ERC-1155", <C key="t">0x17307eab39ab6107e8899845ad3d59bd9653f200f220920489ca2b5937696c31</C>],
            [<C key="s">TransferSingle(address,address,address,uint256,uint256)</C>, "ERC-1155", <C key="t">0xc3d58168c5ae7397731d063d5bbf3d657854427343f4c083240f7aacaa2d0f62</C>],
            [<C key="s">TransferBatch(address,address,address,uint256[],uint256[])</C>, "ERC-1155", <C key="t">0x4a39dc06d4c0dbc64b70af90fd698a233a518aa5d07e595d983b8c0526c8f7fb</C>],
          ]}
        />
        <P>
          Les <C>Transfer</C> d&apos;ERC-20 et d&apos;ERC-721 ont la même signature et donc le
          même topic0. La différence tient à ce qui est indexé : ERC-721 indexe l&apos;id du
          token, donc son log Transfer a quatre topics et des data vides, tandis que celui
          d&apos;ERC-20 a trois topics et le montant dans data. Vérifiez le nombre de topics avant
          de décoder un log identifié uniquement par topic0.
        </P>
      </Section>

      <Section title="La signature canonique que hache l'ABI">
        <P>
          topic0 est le hash de la signature canonique : le nom de l&apos;événement et les types
          des paramètres séparés par des virgules, sans mot-clé <C>event</C>, sans{" "}
          <C>indexed</C>, sans noms de paramètres et sans espaces. Hacher la déclaration comme du
          texte brut donne un hash différent et inutile ; le texte{" "}
          <C>event Transfer(address indexed from, address indexed to, uint256 value)</C> donne le
          hash <C>0x51036773fe28481fc6d2fd8a5227384f27d6d77b80d2e3187bdb59f1d6b9b9fe</C>.
          L&apos;outil analyse donc d&apos;abord la saisie et reconstruit la signature canonique,
          si bien que toutes les entrées suivantes donnent{" "}
          <C>Transfer(address,address,uint256)</C> et le bon topic <C>0xddf252ad...523b3ef</C> :
        </P>
        <List>
          <Item>
            <C>event Transfer(address indexed from, address indexed to, uint256 value);</C>
          </Item>
          <Item>
            <C>Transfer(address indexed,address indexed,uint256)</C>
          </Item>
          <Item>
            <C>Transfer(address, address, uint256)</C>
          </Item>
          <Item>
            <C>Transfer(address,address,uint)</C>, car <C>uint</C> est développé en{" "}
            <C>uint256</C>
          </Item>
        </List>
        <P>
          Les tuples en ligne sont aussi développés : <C>
            event OrderFilled((address maker, uint256 amount)[] orders, bytes32 indexed id)
          </C>{" "}
          devient <C>OrderFilled((address,uint256)[],bytes32)</C>, topic{" "}
          <C>0xb60e574d3cdf02eef2658e9ba10302f18281272417b3915f554f04936b293e5d</C>.
        </P>
        <P>
          L&apos;outil ne voit pas vos définitions de types, donc une struct écrite par son nom,
          comme dans <C>event Deposited(Order order)</C>, donne{" "}
          <em>
            Type inconnu « Order ». Écrivez une struct comme un tuple des types de ses membres, par
            exemple (address,uint256), et un enum comme uint8.
          </em>{" "}
          Écrivez aussi les types de contrat sous la forme <C>address</C>. Une déclaration{" "}
          <C>function</C> ou <C>error</C> est refusée avec un renvoi vers l&apos;outil de
          sélecteur de fonction. Le nom reste sensible à la casse.
        </P>
      </Section>

      <Section title="Filtrer les logs par topic">
        <P>
          En JSON-RPC brut, passez les topics à{" "}
          <Ext href="https://ethereum.org/en/developers/docs/apis/json-rpc/#eth_getlogs">
            eth_getLogs
          </Ext>{" "}
          par position. <C>null</C> correspond à n&apos;importe quoi, et un topic d&apos;adresse
          est l&apos;adresse complétée jusqu&apos;à 32 octets. Ce filtre renvoie les logs
          Transfer dont l&apos;expéditeur est <C>0xd8dA...6045</C> :
        </P>
        <Pre label="Paramètres eth_getLogs">{`
{
  "fromBlock": "0x1",
  "toBlock": "latest",
  "topics": [
    "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef",
    "0x000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045"
  ]
}
`}</Pre>
        <P>
          viem calcule le topic pour vous, et son <C>toEventSelector</C> accepte aussi une
          déclaration complète, qu&apos;il normalise avant de la hacher :
        </P>
        <Pre label="TypeScript (viem)">{`
import { parseAbiItem, toEventSelector } from "viem";

toEventSelector("event Transfer(address indexed from, address indexed to, uint256 value)");
// 0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef

const logs = await client.getLogs({
  event: parseAbiItem("event Transfer(address indexed from, address indexed to, uint256 value)"),
  args: { from: "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045" },
});
`}</Pre>
        <P>
          En Solidity, un événement non anonyme expose son topic sous la forme{" "}
          <C>Transfer.selector</C>, un <C>bytes32</C>. Dans ethers v6,{" "}
          <C>id(&quot;Transfer(address,address,uint256)&quot;)</C> renvoie le même hash mais hache
          le texte tel quel, il lui faut donc la forme canonique ; copiez-la depuis le champ{" "}
          <strong>Signature canonique</strong>.
        </P>
        <P>
          Pour décoder les valeurs non indexées des data d&apos;un log, collez-les dans le{" "}
          <ToolLink id="abi-encoder" locale="fr">décodeur ABI</ToolLink> avec leurs types. Pour
          les sélecteurs de 4 octets des fonctions et des erreurs, utilisez le{" "}
          <ToolLink id="function-selector" locale="fr">calculateur de sélecteur de fonction</ToolLink>.
          D&apos;autres outils se trouvent dans les{" "}
          <PageLink href="/?category=web3" locale="fr">outils pour développeurs Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Qu'est-ce que topic0 dans un log Ethereum ?",
      answer:
        "Pour un événement Solidity non anonyme, topic0 est le hash Keccak-256 de la signature canonique de l'événement, comme Transfer(address,address,uint256). Il identifie de quel événement il s'agit, ce qui permet de filtrer les logs avec. Les paramètres indexés suivent dans les topics 1 à 3.",
    },
    {
      question: "Quel est le topic de l'événement Transfer d'ERC-20 ?",
      answer:
        "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef, le hash keccak256 de Transfer(address,address,uint256). Le Transfer d'ERC-721 a la même signature et le même topic0, mais indexe l'id du token, donc ses logs ont quatre topics au lieu de trois.",
    },
    {
      question: "Pourquoi le topic de mon événement ne correspond-il pas aux logs ?",
      answer:
        "Vérifiez la signature canonique qu'affiche l'outil. Si elle diffère de l'événement du contrat, un type est faux : une struct doit être écrite comme un tuple des types de ses membres et un type de contrat comme address. Si votre code calcule lui-même le topic, il doit hacher exactement cette chaîne canonique ; le mot-clé event, indexed, les noms de paramètres et les espaces changent tous le hash.",
    },
    {
      question: "Pourquoi ne puis-je pas lire un string indexé depuis un log ?",
      answer:
        "Les types référence indexés, comme string, bytes, les tableaux et les structs, sont stockés sous forme de hash Keccak-256 de leur valeur, car un topic ne fait que 32 octets. Vous pouvez vérifier si un log correspond à une valeur connue en la hachant, mais vous ne pouvez pas retrouver la valeur à partir du topic.",
    },
    {
      question: "Les événements anonymes ont-ils un topic0 ?",
      answer:
        "Non. Un événement anonyme ne stocke pas le hash de sa signature, donc tous ses topics sont des paramètres indexés et il peut en indexer quatre au lieu de trois. Il ne peut pas être filtré par signature d'événement.",
    },
  ],
};
