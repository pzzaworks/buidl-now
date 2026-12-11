import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every selector and calldata value below is asserted in
// src/tools/__tests__/function-selector-guide.test.tsx, by typing the input into
// the real FunctionSelectorTool component.

export const guide: ToolGuide = {
  heading: "Calculateur de sélecteur de fonction Solidity",
  features: [
    "Sélecteur de fonction de 4 octets à partir d'une signature ou d'une déclaration Solidity complète",
    "Affiche la signature canonique qui a été hachée",
    "Mise à jour au fil de la saisie, avec un bouton Convertir pour relancer le calcul",
    "Erreurs claires pour les saisies impossibles à analyser et les noms de struct",
    "Fonctionne pour les signatures d'erreurs personnalisées, qui utilisent la même formule",
    "Types de paramètres tuple (struct) et tableau",
    "Copiez le sélecteur en un clic",
  ],
  body: (
    <>
      <Section title="Calculer un sélecteur de fonction">
        <P>
          Saisissez une signature de fonction comme <C>transfer(address,uint256)</C>, ou collez
          une déclaration complète comme{" "}
          <C>function transfer(address to, uint256 amount) external returns (bool)</C>, dans le
          champ <strong>Fonction</strong>. Au fil de la saisie, le champ{" "}
          <strong>Signature canonique</strong> affiche la chaîne exacte qui est hachée, ici{" "}
          <C>transfer(address,uint256)</C>, et le champ{" "}
          <strong>Sélecteur de fonction (encodage sur 4 octets)</strong> affiche le sélecteur,{" "}
          <C>0xa9059cbb</C>. Les deux ont un bouton de copie. <strong>Convertir</strong> relance
          le calcul sur la saisie actuelle et <strong>Réinitialiser</strong> efface tout.
        </P>
        <P>
          Une saisie impossible à analyser affiche une erreur au lieu d&apos;un sélecteur. Un
          simple nom comme <C>transfer</C> donne{" "}
          <em>
            Signature de fonction invalide. Utilisez une forme comme transfer(address,uint256) ou
            function transfer(address to, uint256 amount).
          </em>{" "}
          La signature est analysée avec{" "}
          <Ext href="https://viem.sh/docs/abi/parseAbiItem">parseAbiItem de viem</Ext> et hachée
          avec <Ext href="https://viem.sh/docs/utilities/keccak256">keccak256</Ext> dans votre
          navigateur ; rien n&apos;est envoyé sur le réseau.
        </P>
      </Section>

      <Section title="Comment un sélecteur est calculé">
        <P>
          La{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#function-selector">
            spécification ABI de Solidity
          </Ext>{" "}
          définit le sélecteur comme les 4 premiers octets du hash Keccak-256 de la signature
          canonique de la fonction : son nom et la liste entre parenthèses des types de ses
          paramètres, séparés par des virgules, sans espaces. Le type de retour n&apos;en fait pas
          partie.
        </P>
        <Pre label="Sélecteur">{`
selector = bytes4(keccak256("transfer(address,uint256)"))
         = 0xa9059cbb
`}</Pre>
        <P>Sélecteurs de fonctions ERC-20 et ERC-721 courantes, tels que l&apos;outil les calcule :</P>
        <Table
          caption="Sélecteurs de fonction courants"
          head={["Signature", "Sélecteur"]}
          rows={[
            [<C key="s">transfer(address,uint256)</C>, <C key="v">0xa9059cbb</C>],
            [<C key="s">approve(address,uint256)</C>, <C key="v">0x095ea7b3</C>],
            [<C key="s">transferFrom(address,address,uint256)</C>, <C key="v">0x23b872dd</C>],
            [<C key="s">balanceOf(address)</C>, <C key="v">0x70a08231</C>],
            [<C key="s">totalSupply()</C>, <C key="v">0x18160ddd</C>],
            [<C key="s">ownerOf(uint256)</C>, <C key="v">0x6352211e</C>],
          ]}
        />
        <P>
          La même formule donne les sélecteurs d&apos;erreurs personnalisées :{" "}
          <C>InsufficientBalance(uint256,uint256)</C> vaut <C>0xcf479181</C>, et le{" "}
          <C>Error(string)</C> intégré, utilisé par <C>require(cond, &quot;message&quot;)</C>,
          vaut <C>0x08c379a0</C>. Les événements sont différents : leur topic est le hash complet
          de 32 octets, que vous donne le{" "}
          <ToolLink id="event-topic" locale="fr">calculateur de topic d&apos;événement</ToolLink>.
        </P>
      </Section>

      <Section title="Les déclarations sont transformées en signature canonique">
        <P>
          Hacher une déclaration comme du texte brut donne un sélecteur d&apos;apparence valide
          mais faux : le texte <C>function ownerOf(uint256 tokenId)</C>, le placeholder du champ
          lui-même, donne le hash <C>0xa761a7bb</C>, et non le <C>0x6352211e</C> d&apos;ERC-721.
          L&apos;outil analyse donc ce que vous saisissez et reconstruit la signature canonique
          avant de la hacher. Chacune des entrées ci-dessous donne le bon sélecteur :
        </P>
        <Table
          caption="Entrées, signature canonique et sélecteur renvoyé par l'outil"
          head={["Entrée", "Signature canonique", "Sélecteur"]}
          rows={[
            [<C key="i">function ownerOf(uint256 tokenId)</C>, <C key="c">ownerOf(uint256)</C>, <C key="o">0x6352211e</C>],
            [<C key="i">ownerOf(uint256 tokenId)</C>, <C key="c">ownerOf(uint256)</C>, <C key="o">0x6352211e</C>],
            [<C key="i">transfer(address, uint256)</C>, <C key="c">transfer(address,uint256)</C>, <C key="o">0xa9059cbb</C>],
            [<C key="i">transfer(address,uint)</C>, <C key="c">transfer(address,uint256)</C>, <C key="o">0xa9059cbb</C>],
            [<C key="i">function balanceOf(address owner) external view returns (uint256)</C>, <C key="c">balanceOf(address)</C>, <C key="o">0x70a08231</C>],
            [<C key="i">error InsufficientBalance(uint256 available, uint256 required);</C>, <C key="c">InsufficientBalance(uint256,uint256)</C>, <C key="o">0xcf479181</C>],
          ]}
        />
        <SubSection title="Ce que fait et ne fait pas le parseur">
          <List>
            <Item>
              Il supprime le mot-clé <C>function</C> ou <C>error</C>, les noms des paramètres,{" "}
              <C>memory</C>/<C>calldata</C>, <C>payable</C>, la visibilité, la mutabilité,{" "}
              <C>returns (...)</C>, les espaces et un point-virgule final. Sans mot-clé, la saisie
              est lue comme une fonction.
            </Item>
            <Item>
              Il développe <C>uint</C> en <C>uint256</C> et <C>int</C> en <C>int256</C>.
            </Item>
            <Item>
              Les tuples en ligne fonctionnent : <C>
                function batch((address target, address token, uint256 amount, bytes data)[] calldata calls)
              </C>{" "}
              devient <C>batch((address,address,uint256,bytes)[])</C>, sélecteur{" "}
              <C>0xc16ae7a4</C>.
            </Item>
            <Item>
              Il ne voit pas vos définitions de types. Une struct écrite par son nom, comme dans{" "}
              <C>function deposit(Order order)</C>, donne{" "}
              <em>
                Type inconnu « Order ». Écrivez une struct comme un tuple des types de ses membres,
                par exemple (address,uint256), et un enum comme uint8.
              </em>{" "}
              De même, écrivez les types contrat et interface sous la forme <C>address</C> et les
              types valeur définis par l&apos;utilisateur sous leur type sous-jacent.
            </Item>
            <Item>
              Les événements sont refusés, car leur topic est le hash complet de 32 octets ; les
              constructeurs, <C>fallback</C> et <C>receive</C> sont refusés, car ils n&apos;ont
              pas de sélecteur.
            </Item>
            <Item>
              Le nom reste sensible à la casse : <C>Transfer(address,uint256)</C> vaut{" "}
              <C>0x69ca02dd</C>, et non <C>0xa9059cbb</C>.
            </Item>
          </List>
        </SubSection>
      </Section>

      <Section title="Les sélecteurs dans le calldata">
        <P>
          Le calldata d&apos;un appel de contrat est le sélecteur suivi des arguments encodés en
          ABI. Pour{" "}
          <C>transfer(0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045, 1000000000000000000)</C>, les
          arguments encodés avec <ToolLink id="abi-encoder" locale="fr">l&apos;encodeur ABI</ToolLink>{" "}
          (types <C>address,uint256</C>) sont ajoutés après <C>0xa9059cbb</C> :
        </P>
        <Pre label="Calldata de transfer">{`
0xa9059cbb                                                         selector
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045   to
0000000000000000000000000000000000000000000000000de0b6b3a7640000   amount = 10^18
`}</Pre>
        <P>
          Dans l&apos;autre sens, passer des 4 premiers octets d&apos;un calldata inconnu à une
          signature nécessite une base de signatures connues, car un hash ne peut pas être
          inversé. Le{" "}
          <ToolLink id="method-id-finder" locale="fr">chercheur d&apos;ID de méthode</ToolLink>{" "}
          lance cette recherche sur 4byte.directory.
        </P>
        <SubSection title="Collisions">
          <P>
            Quatre octets laissent environ 4,3 milliards de valeurs possibles, donc des
            signatures différentes peuvent partager un sélecteur. <C>burn(uint256)</C> et{" "}
            <C>collate_propagate_storage(bytes16)</C> donnent tous deux <C>0x42966c68</C>. Le
            compilateur refuse deux fonctions ayant le même sélecteur dans un même contrat, mais un
            proxy et son implémentation sont compilés séparément : si une fonction du proxy
            partage un sélecteur avec une fonction de l&apos;implémentation, les appels destinés à
            l&apos;implémentation aboutissent dans le proxy. Comparez les sélecteurs des deux
            côtés quand vous écrivez ou auditez un proxy.
          </P>
        </SubSection>
      </Section>

      <Section title="Calculer un sélecteur dans du code">
        <P>
          <C>toFunctionSelector</C> de viem analyse aussi d&apos;abord son entrée : comme cet
          outil, il accepte donc une déclaration de fonction complète et la normalise :
        </P>
        <Pre label="TypeScript (viem)">{`
import { toFunctionSelector } from "viem";

toFunctionSelector("transfer(address,uint256)");          // 0xa9059cbb
toFunctionSelector("function ownerOf(uint256 tokenId)");  // 0x6352211e
`}</Pre>
        <P>
          Dans ethers v6, <C>id(signature).slice(0, 10)</C> hache le texte tel quel, il lui faut
          donc la forme canonique ; copiez-la depuis le champ{" "}
          <strong>Signature canonique</strong>. En Solidity, utilisez le membre{" "}
          <C>.selector</C> d&apos;une fonction, ou hachez la chaîne de la signature :
        </P>
        <Pre label="Solidity">{`
bytes4 a = IERC20.transfer.selector;                   // 0xa9059cbb
bytes4 b = bytes4(keccak256("transfer(address,uint256)"));
bytes memory data = abi.encodeWithSelector(a, to, amount);
`}</Pre>
        <P>
          Pour hacher d&apos;autres chaînes ou des octets bruts, utilisez l&apos;outil{" "}
          <ToolLink id="keccak-hash" locale="fr">Hash Keccak-256</ToolLink>. Pour nommer le
          sélecteur au début d&apos;un revert, utilisez le{" "}
          <ToolLink id="revert-reason-decoder" locale="fr">décodeur de raison de revert</ToolLink>.
          D&apos;autres outils pour les contrats se trouvent dans les{" "}
          <PageLink href="/?category=web3" locale="fr">outils pour développeurs Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment calcule-t-on un sélecteur de fonction Solidity ?",
      answer:
        "Prenez la signature canonique, c'est-à-dire le nom de la fonction et les types de ses paramètres sans espaces ni noms, par exemple transfer(address,uint256). Hachez-la avec Keccak-256 et gardez les 4 premiers octets. Pour transfer(address,uint256), cela donne 0xa9059cbb.",
    },
    {
      question: "Pourquoi mon sélecteur ne correspond-il pas à celui de la transaction ?",
      answer:
        "La signature hachée n'est presque toujours pas canonique. Les noms de paramètres, le mot-clé function, les espaces ou uint au lieu de uint256 changent tous le hash quand le texte est haché tel quel. Cet outil analyse la déclaration et affiche la signature canonique qu'il a hachée : comparez-la donc avec ce que hache votre code. Une struct doit être écrite comme un tuple des types de ses membres, car l'outil ne voit pas sa définition.",
    },
    {
      question: "Le type de retour fait-il partie du sélecteur de fonction ?",
      answer:
        "Non. Le sélecteur ne couvre que le nom de la fonction et les types de ses paramètres. La visibilité, la mutabilité d'état et la clause returns n'en font pas partie, donc changer ce que renvoie une fonction ne change pas son sélecteur.",
    },
    {
      question: "Deux fonctions peuvent-elles avoir le même sélecteur ?",
      answer:
        "Oui, 4 octets peuvent entrer en collision : burn(uint256) et collate_propagate_storage(bytes16) ont tous deux le sélecteur 0x42966c68. Solidity rejette un conflit au sein d'un même contrat, mais un proxy et son implémentation peuvent entrer en conflit, c'est pourquoi les patterns de proxy le vérifient.",
    },
    {
      question: "Les erreurs personnalisées utilisent-elles la même formule de sélecteur ?",
      answer:
        "Oui. Le sélecteur d'une erreur personnalisée correspond aux 4 premiers octets du keccak256 de sa signature canonique, donc InsufficientBalance(uint256,uint256) vaut 0xcf479181. Les données de revert commencent par ce sélecteur, comme le calldata commence par celui de la fonction.",
    },
  ],
};
