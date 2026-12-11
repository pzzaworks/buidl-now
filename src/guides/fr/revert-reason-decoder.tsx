import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";
import { panicCodeHex, panicCodes } from "@/lib/web3/revert-reason";

// Meaning of each panic code as the tool shows it in French
// (toolUI.revert-reason-decoder.panicDescriptions in src/i18n/messages/fr.json).
const panicMeanings: Record<number, string> = {
  0x00: "Panic générique inséré par le compilateur",
  0x01: "assert appelé avec une condition fausse",
  0x11: "Dépassement arithmétique (overflow ou underflow) en dehors d'un bloc unchecked",
  0x12: "Division ou modulo par zéro",
  0x21: "Conversion d'une valeur trop grande ou négative en type enum",
  0x22: "Accès à un tableau d'octets en storage mal encodé",
  0x31: ".pop() sur un tableau vide",
  0x32: "Index de tableau, de bytesN ou de slice de tableau hors limites ou négatif",
  0x41: "Trop de mémoire allouée ou tableau trop grand",
  0x51: "Appel d'une variable de type fonction interne initialisée à zéro",
};

// Usual cause and fix for each panic code. The codes come from the tool's own list
// (panicCodes, copied from the Solidity docs), so the table and the decoder cannot
// drift apart; src/lib/__tests__/revert-reason-guide.test.ts checks that list against the docs.
const panicFixes: Record<number, string> = {
  0x00: "Rare. Le compilateur a inséré une vérification qui n'a pas de code plus précis ; vérifiez la version du compilateur et sa liste de bugs connus.",
  0x01: "Un invariant que vous avez affirmé est rompu. Trouvez l'assert et l'état ou l'entrée qui le rompt ; validez plutôt les entrées utilisateur avec require ou une erreur personnalisée.",
  0x11: "Une soustraction est passée sous zéro ou une somme a dépassé le maximum du type, comme un solde moins un montant plus grand ou un compteur uint8 au-delà de 255. Vérifiez les montants et faites un revert avec une erreur claire avant le calcul.",
  0x12: "Un diviseur comme une offre totale, un prix ou un nombre de parts vaut zéro. Protégez le dénominateur avant de diviser.",
  0x21: "Un entier hors de la plage de l'enum a été converti en enum. Validez la valeur avant la conversion.",
  0x22: "Le storage a été écrit en dehors du code Solidity normal, par exemple par de l'assembly inline ou un conflit de layout de stockage.",
  0x31: "pop() a été appelé sur un tableau vide. Vérifiez d'abord la longueur.",
  0x32: "Un index dépasse la fin d'un tableau, souvent à cause d'une borne de boucle décalée d'un ou d'un index tiré d'une entrée. Vérifiez i < array.length.",
  0x41: "Un tableau a été dimensionné à partir d'une entrée, comme new uint256[](n) avec un n énorme. Plafonnez la taille.",
  0x51: "Un pointeur de fonction interne a été appelé avant d'être assigné. Assignez-le avant l'appel.",
};

const panicRows = panicCodes.map(({ code, description }) => [
  <C key="code">{panicCodeHex(code)}</C>,
  panicMeanings[code] ?? description,
  panicFixes[code] ?? "",
]);

export const guide: ToolGuide = {
  heading: "Décodeur de raison de revert",
  features: [
    "Décode les messages de revert Error(string), y compris le texte non ASCII",
    "Nomme les codes Panic(uint256) de Solidity, comme 0x11 pour l'overflow",
    "Décode les erreurs personnalisées et leurs arguments à partir de signatures collées ou d'un ABI JSON",
    "Signale les données de revert vides",
    "Rejoue le hash d'une transaction échouée avec eth_call via votre propre URL RPC",
    "Affiche le sélecteur et les données de revert brutes",
  ],
  body: (
    <>
      <Section title="Décoder des données de revert ou une transaction échouée">
        <P>Le décodeur a deux modes :</P>
        <List ordered>
          <Item>
            <strong>Données de revert (Hex)</strong> : collez l&apos;hex obtenu d&apos;un{" "}
            <C>eth_call</C> échoué, d&apos;une erreur de wallet ou d&apos;un test, puis cliquez sur{" "}
            <strong>Décoder les données de revert</strong>. Les espaces et les sauts de ligne sont
            ignorés. Le décodage se fait dans votre navigateur, sans requête réseau.
          </Item>
          <Item>
            <strong>Hash de transaction</strong> : collez le hash d&apos;une transaction échouée
            et une URL RPC de sa chaîne, puis cliquez sur <strong>Récupérer et décoder</strong>.
            Votre navigateur appelle <C>eth_getTransactionReceipt</C>, puis{" "}
            <C>eth_getTransactionByHash</C>, et rejoue la transaction avec <C>eth_call</C> pour
            obtenir ses données de revert. Ces requêtes partent de votre navigateur directement
            vers l&apos;URL RPC saisie, donc ce fournisseur voit le hash.
          </Item>
        </List>
        <P>
          Le résultat nomme l&apos;erreur et son sélecteur : le message d&apos;un{" "}
          <C>Error(string)</C>, le code et la signification d&apos;un <C>Panic(uint256)</C>, ou une
          erreur personnalisée. Le champ{" "}
          <strong>Signatures d&apos;erreurs ou ABI (facultatif)</strong> accepte des signatures
          d&apos;erreurs personnalisées, une par ligne (
          <C>error InsufficientBalance(uint256 available, uint256 required)</C>), ou un ABI JSON ou
          un artefact de build Foundry/Hardhat, et décode les erreurs personnalisées avec leurs
          arguments. Des données de revert vides sont signalées comme un revert sans raison.
          D&apos;autres outils de contrats se trouvent dans la catégorie{" "}
          <PageLink href="/?category=web3" locale="fr">Outils Web3</PageLink>.
        </P>
      </Section>

      <Section title="Structure des données de revert">
        <P>
          Les données de revert ont la même disposition que les calldata : les 4 premiers octets
          sont un sélecteur, les 4 premiers octets du hash keccak256 de la signature de
          l&apos;erreur, et le reste correspond à ses arguments, encodés en ABI. Voici{" "}
          <C>revert(&quot;Not enough Ether provided.&quot;)</C>, l&apos;exemple de la{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/control-structures.html#panic-via-assert-and-error-via-require">
            documentation Solidity
          </Ext>
          , découpé en ses parties :
        </P>
        <Pre label="Données de revert Error(string)">{`
0x08c379a0                                                         selector of Error(string)
0000000000000000000000000000000000000000000000000000000000000020   offset of the string: 32 bytes
000000000000000000000000000000000000000000000000000000000000001a   length: 26 bytes
4e6f7420656e6f7567682045746865722070726f76696465642e000000000000   the UTF-8 bytes, padded to 32
`}</Pre>
        <P>
          Collez-les dans l&apos;outil et le message revient sous la forme{" "}
          <C>Not enough Ether provided.</C>. Le décodeur lit le champ de longueur, donc les
          messages non ASCII passent intacts.
        </P>
        <SubSection title={'0x08c379a0 : Error(string) depuis require et revert("...")'}>
          <P>
            <C>0x08c379a0</C> est <C>bytes4(keccak256(&quot;Error(string)&quot;))</C>. Solidity
            le renvoie pour <C>require(condition, &quot;message&quot;)</C> et{" "}
            <C>revert(&quot;message&quot;)</C>. Si vous voyez ce sélecteur, la raison est une
            simple chaîne écrite par l&apos;auteur du contrat.
          </P>
        </SubSection>
        <SubSection title="0x4e487b71 : Panic(uint256) depuis assert et l'arithmétique vérifiée">
          <P>
            <C>0x4e487b71</C> est <C>bytes4(keccak256(&quot;Panic(uint256)&quot;))</C>. Le
            compilateur l&apos;insère pour les appels <C>assert</C> échoués et les vérifications
            à l&apos;exécution comme l&apos;overflow, la division par zéro et les index hors
            limites. L&apos;unique argument est un code. Un overflow ressemble à ceci et se décode
            en code <C>0x11</C> :
          </P>
          <Pre label="Données de revert Panic(uint256)">{`
0x4e487b710000000000000000000000000000000000000000000000000000000000000011
`}</Pre>
        </SubSection>
        <SubSection title="Tout autre sélecteur : une erreur personnalisée">
          <P>
            Depuis Solidity 0.8.4, les contrats peuvent déclarer des erreurs comme{" "}
            <C>error InsufficientBalance(uint256 available, uint256 required)</C> et{" "}
            <C>revert InsufficientBalance(100, 250)</C>. Les données commencent par le sélecteur
            propre à cette erreur. Des données vides (<C>0x</C>) signifient un simple{" "}
            <C>revert()</C>, un <C>require(condition)</C> sans message, ou un échec qui ne renvoie
            aucune donnée.
          </P>
        </SubSection>
      </Section>

      <Section title="Codes panic de Solidity">
        <P>
          La liste complète de la documentation Solidity, la même que celle qu&apos;utilise le
          décodeur, avec la cause habituelle et la correction :
        </P>
        <Table
          caption="Codes Panic(uint256) de Solidity"
          head={["Code", "Signification", "Cause habituelle et correction"]}
          rows={panicRows}
        />
        <P>
          Depuis Solidity 0.8.0, l&apos;arithmétique est vérifiée par défaut, donc <C>0x11</C>{" "}
          est le panic que vous rencontrerez le plus souvent. Avant 0.8.0, un <C>assert</C> échoué
          utilisait à la place l&apos;opcode invalide, qui consomme tout le gas restant et ne
          renvoie aucune donnée.
        </P>
      </Section>

      <Section title="Décoder les erreurs personnalisées">
        <P>
          Le sélecteur d&apos;une erreur personnalisée correspond aux 4 premiers octets du hash
          keccak256 de sa signature canonique : le nom et les types des paramètres, sans noms ni
          espaces. Pour <C>InsufficientBalance(uint256,uint256)</C>, c&apos;est{" "}
          <C>0xcf479181</C>, et le revert pour <C>InsufficientBalance(100, 250)</C> est :
        </P>
        <Pre label="Données de revert d'une erreur personnalisée">{`
0xcf479181
0000000000000000000000000000000000000000000000000000000000000064   available = 100
00000000000000000000000000000000000000000000000000000000000000fa   required = 250
`}</Pre>
        <P>
          Sans signature, l&apos;outil ne peut indiquer que « Erreur personnalisée » et le
          sélecteur <C>0xcf479181</C> ; il n&apos;interroge aucune base de signatures. Collez{" "}
          <C>error InsufficientBalance(uint256 available, uint256 required)</C> dans le champ
          facultatif, ou l&apos;ABI du contrat, et les mêmes données se décodent en{" "}
          <C>InsufficientBalance</C> avec <C>available: 100</C> et <C>required: 250</C>.
        </P>
        <P>Si vous n&apos;avez pas l&apos;ABI :</P>
        <List>
          <Item>
            Consultez le code source vérifié du contrat sur un block explorer et copiez les
            déclarations d&apos;erreurs.
          </Item>
          <Item>
            Devinez une signature et{" "}
            <ToolLink id="function-selector" locale="fr">calculez le sélecteur de l&apos;erreur personnalisée</ToolLink>{" "}
            pour confirmer qu&apos;il correspond. La formule du sélecteur est la même que pour les
            fonctions.
          </Item>
          <Item>
            <ToolLink id="method-id-finder" locale="fr">Recherchez un sélecteur de 4 octets</ToolLink>{" "}
            dans une base de signatures publique. Une correspondance n&apos;est pas garantie, et 4
            octets peuvent entrer en collision, donc confirmez le résultat.
          </Item>
          <Item>
            Une fois les types des paramètres connus, vous pouvez aussi{" "}
            <ToolLink id="abi-encoder" locale="fr">décoder les arguments de l&apos;erreur en ABI</ToolLink> :
            retirez les 4 premiers octets et décodez le reste.
          </Item>
        </List>
      </Section>

      <Section title="Obtenir la raison du revert à partir d'un hash de transaction">
        <P>
          Une transaction minée ne conserve pas ses données de revert : le receipt
          n&apos;enregistre que <C>status: 0x0</C>. Pour retrouver la raison, l&apos;outil
          réexécute la transaction avec <C>eth_call</C>, en utilisant son <C>from</C>, son{" "}
          <C>to</C>, son input, sa valeur et son gas, sur l&apos;état du bloc précédant celui où
          elle a été minée, et décode l&apos;erreur que renvoie le nœud. Le résultat indique
          l&apos;état de quel bloc a été utilisé. Une transaction qui a réussi est signalée comme
          telle.
        </P>
        <P>Un rejeu est une simulation, il peut donc différer de ce qui s&apos;est passé :</P>
        <List>
          <Item>
            Il s&apos;exécute avant toutes les transactions du même bloc. Si une transaction
            antérieure de ce bloc a causé l&apos;échec (un prix a bougé, un nonce a été utilisé,
            un solde a été dépensé), le rejeu peut réussir. L&apos;outil indique alors que le
            rejeu n&apos;a pas reverté.
          </Item>
          <Item>
            Certains fournisseurs ne renvoient aucune donnée d&apos;erreur depuis{" "}
            <C>eth_call</C>, seulement « execution reverted ». L&apos;outil affiche le message du
            fournisseur.
          </Item>
          <Item>
            Les anciens blocs nécessitent un nœud d&apos;archive. Beaucoup d&apos;endpoints RPC ne
            conservent que l&apos;état récent et rejettent les appels sur des numéros de bloc plus
            anciens.
          </Item>
          <Item>
            Une transaction qui a manqué de gas échoue sans données de revert, il n&apos;y a donc
            rien à décoder.
          </Item>
        </List>
        <P>
          Quand le rejeu ne reproduit pas l&apos;échec, une trace de l&apos;exécution réelle est
          plus fiable :{" "}
          <ToolLink id="trace-visualizer" locale="fr">tracez la transaction échouée</ToolLink> avec{" "}
          <C>debug_traceTransaction</C> pour voir quel appel interne a reverté. Si vous avez la
          transaction signée brute, vous pouvez aussi{" "}
          <ToolLink id="transaction-decoder" locale="fr">décoder la transaction brute</ToolLink>{" "}
          pour vérifier ses champs.
        </P>
      </Section>

      <Section title="Obtenir les données de revert dans le code">
        <P>
          Avec <Ext href="https://viem.sh/docs/contract/simulateContract">viem</Ext>, simulez
          l&apos;appel et parcourez la chaîne d&apos;erreurs jusqu&apos;au{" "}
          <C>ContractFunctionRevertedError</C>. Mettez vos erreurs personnalisées dans l&apos;ABI
          et viem les décode ; <C>Error(string)</C> et <C>Panic(uint256)</C> sont compris sans
          être listés.
        </P>
        <Pre label="TypeScript (viem)">{`
import { BaseError, ContractFunctionRevertedError, decodeErrorResult, parseAbi } from 'viem';

const abi = parseAbi([
  'function withdraw(uint256 amount)',
  'error InsufficientBalance(uint256 available, uint256 required)',
]);

try {
  await client.simulateContract({ address, abi, functionName: 'withdraw', args: [250n], account });
} catch (err) {
  if (err instanceof BaseError) {
    const revert = err.walk((e) => e instanceof ContractFunctionRevertedError);
    if (revert instanceof ContractFunctionRevertedError) {
      console.log(revert.data?.errorName, revert.data?.args, revert.raw);
    }
  }
}

// Raw revert data you already have:
decodeErrorResult({
  abi,
  data: '0x4e487b710000000000000000000000000000000000000000000000000000000000000011',
});
// { errorName: 'Panic', args: [17n], ... }
`}</Pre>
        <P>
          Avec <Ext href="https://docs.ethers.org/v6/api/utils/errors/">ethers v6</Ext>, un appel
          échoué lève une <C>CallExceptionError</C> : vérifiez-la avec{" "}
          <C>isCallException(err)</C>, puis lisez <C>err.data</C> (les données de revert brutes),{" "}
          <C>err.reason</C> et <C>err.revert</C> (nom, signature et arguments quand ethers a pu
          les décoder). Pour vos propres erreurs,{" "}
          <C>contract.interface.parseError(err.data)</C> renvoie un <C>ErrorDescription</C>, ou{" "}
          <C>null</C> quand aucune erreur de l&apos;ABI ne correspond.
        </P>
        <P>
          Avec <Ext href="https://getfoundry.sh/cast/overview">Foundry</Ext>,{" "}
          <C>cast decode-error</C> décode les données d&apos;erreur ; passez la signature avec{" "}
          <C>--sig</C>, sinon il essaie un cache local et une base de signatures publique.{" "}
          <C>cast run</C> rejoue localement une transaction minée et affiche sa trace :
        </P>
        <Pre label="Shell (Foundry)">{`
cast decode-error --sig "InsufficientBalance(uint256,uint256)" \\
  0xcf479181000000000000000000000000000000000000000000000000000000000000006400000000000000000000000000000000000000000000000000000000000000fa

cast run $TX_HASH --rpc-url $RPC_URL
`}</Pre>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment décoder une raison de revert à partir des données d'erreur ?",
      answer:
        "Regardez les 4 premiers octets. 0x08c379a0 correspond à Error(string) et le reste est un message encodé en ABI ; 0x4e487b71 correspond à Panic(uint256) avec un code ; tout le reste est une erreur personnalisée qui nécessite sa signature ou son ABI. Collez l'hex dans le décodeur ci-dessus pour obtenir le message, la signification du panic ou l'erreur personnalisée décodée.",
    },
    {
      question: "Que signifie 0x08c379a0 ?",
      answer:
        "C'est le sélecteur de Error(string), les 4 premiers octets de keccak256(\"Error(string)\"). Solidity le renvoie pour require(condition, \"message\") et revert(\"message\"), suivi du message encodé en ABI : un offset, une longueur et les octets UTF-8.",
    },
    {
      question: "Qu'est-ce que le code panic 0x11 en Solidity ?",
      answer:
        "Panic(0x11) signifie qu'une opération arithmétique a provoqué un overflow ou un underflow en dehors d'un bloc unchecked, par exemple en soustrayant d'un solde un montant plus grand. Depuis Solidity 0.8.0, l'arithmétique est vérifiée par défaut, donc la transaction fait un revert au lieu de reboucler. Vérifiez les valeurs en jeu et faites un revert avec une erreur claire avant le calcul.",
    },
    {
      question: "Comment obtenir la raison du revert d'une transaction échouée ?",
      answer:
        "Les receipts ne stockent pas les données de revert, donc la transaction doit être rejouée. Collez le hash et une URL RPC dans le mode transaction du décodeur : il rejoue l'appel avec eth_call sur l'état du bloc précédent et décode le résultat. Si l'échec dépendait de transactions antérieures du même bloc, utilisez plutôt une trace (debug_traceTransaction ou cast run).",
    },
    {
      question: "Comment décoder une erreur personnalisée Solidity ?",
      answer:
        "Il vous faut la signature de l'erreur. Collez-la, par exemple error InsufficientBalance(uint256 available, uint256 required), ou l'ABI du contrat dans le champ facultatif, et le décodeur affiche le nom de l'erreur et ses arguments. Sans elle, vous n'obtenez que le sélecteur de 4 octets, que vous pouvez rechercher dans une base de signatures ou comparer au code source vérifié.",
    },
    {
      question: "Pourquoi « execution reverted » n'affiche-t-il aucune raison ?",
      answer:
        "Le contrat a peut-être fait un revert sans données : revert(), require(condition) sans message, un échec par manque de gas, ou un opcode invalide avec les anciens compilateurs. Certains fournisseurs RPC suppriment aussi les données d'erreur des réponses eth_call. Essayez un autre fournisseur, ou tracez la transaction pour voir quel appel a échoué.",
    },
  ],
};
