import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every generated line and message below is asserted in
// src/tools/__tests__/foundry-cheatcode-generator-guide.test.tsx. Signatures are
// checked against forge-std's Vm.sol and StdCheats.sol.

const entryRows = [
  ["Pranking", "vm.prank, vm.startPrank, vm.stopPrank, vm.prank with origin", "Définir msg.sender (et tx.origin) pour le prochain appel ou jusqu'à stopPrank"],
  ["Solde", "vm.deal, hoax", "Définir un solde ETH ; hoax fait aussi un prank"],
  ["Temps", "vm.warp, skip, rewind", "Définir ou déplacer block.timestamp"],
  ["Bloc", "vm.roll, vm.fee, vm.chainId, vm.coinbase", "Définir block.number, block.basefee, block.chainid, block.coinbase"],
  ["Mock", "vm.mockCall, vm.mockCall with value, vm.clearMockedCalls, vm.expectCall", "Simuler les données renvoyées par un appel, ou vérifier qu'un appel a lieu"],
].map(([category, entries, purpose]) => [category, <C key="e">{entries}</C>, purpose]);

export const guide: ToolGuide = {
  heading: "Générateur de cheatcodes Foundry",
  features: [
    "Parcourez 17 cheatcodes Foundry et helpers forge-std répartis en cinq catégories",
    "Recherche par nom ou par description",
    "Syntaxe, types des paramètres et exemple de code pour chaque entrée",
    "Générez un appel sur une ligne à partir de vos propres arguments, avec champs obligatoires et vérification des littéraux",
    "Copiez la ligne générée ou l'exemple en un clic",
  ],
  body: (
    <>
      <Section title="Générer un appel de cheatcode">
        <P>
          Choisissez une catégorie (<strong>Tous</strong>, <strong>Pranking</strong>,{" "}
          <strong>Solde</strong>, <strong>Temps</strong>, <strong>Bloc</strong> ou{" "}
          <strong>Mock</strong>) ou tapez dans <strong>Rechercher des cheatcodes...</strong>, qui
          porte à la fois sur le nom et sur la description : rechercher <C>timestamp</C> trouve
          donc <C>vm.warp</C>, <C>skip</C> et <C>rewind</C>. Cliquez sur une entrée pour voir sa{" "}
          <strong>Syntaxe</strong>, un champ par paramètre et un bloc{" "}
          <strong>Exemple d&apos;utilisation</strong>. Renseignez les paramètres et appuyez sur{" "}
          <strong>Générer le code</strong>.
        </P>
        <P>
          Le générateur écrit la fonction à appeler, vos valeurs dans l&apos;ordre et un{" "}
          <C>);</C> final. Les valeurs sont collées telles que saisies, donc les variables
          Solidity, les littéraux avec unité et les appels <C>abi.encode</C> fonctionnent. Chaque
          champ est obligatoire ; un champ vide est signalé au lieu d&apos;être rempli :
        </P>
        <Pre label="Code généré">{`
msgSender = alice                        ->  vm.prank(alice);
account = alice, newBalance = 100 ether  ->  vm.deal(alice, 100 ether);
(both fields empty)                      ->  Fill in every parameter: account, newBalance
(no parameters)                          ->  vm.stopPrank();
`}</Pre>
        <P>Deux types de littéraux sont réécrits pour que la ligne compile :</P>
        <List>
          <Item>
            Une adresse hex dans un champ <C>address</C> reçoit son checksum EIP-55, car Solidity
            rejette les littéraux d&apos;adresse qui n&apos;en ont pas : 40 chiffres hex{" "}
            <C>ab</C> deviennent <C>0xABaBaBaBABabABabAbAbABAbABabababaBaBABaB</C>. Une adresse
            en casse mixte dont le checksum ne correspond pas est rejetée comme une probable faute
            de frappe, et une valeur <C>0x</C> qui ne fait pas 40 chiffres hex est également
            rejetée.
          </Item>
          <Item>
            Une valeur hex <C>0x</C> dans un champ <C>bytes</C> devient un littéral de chaîne hex,
            car un simple <C>0x70a08231</C> est un nombre en Solidity : <C>0x70A08231</C>{" "}
            s&apos;écrit <C>hex&quot;70a08231&quot;</C>. Un nombre impair de chiffres hex est une
            erreur.
          </Item>
        </List>
        <P>
          Rien d&apos;autre n&apos;est vérifié, donc une variable mal orthographiée n&apos;échoue
          qu&apos;au lancement de <C>forge build</C>. Gardez le bloc Exemple d&apos;utilisation à
          portée de main pour le contexte.
        </P>
      </Section>

      <Section title="Ce que couvrent les 17 entrées">
        <P>
          Les cheatcodes sont des fonctions de l&apos;instance <C>vm</C> qu&apos;expose le contrat{" "}
          <C>Test</C> de forge-std. Foundry intercepte les appels à l&apos;adresse des cheatcodes
          et modifie l&apos;EVM de test au lieu d&apos;exécuter du code. La liste complète se
          trouve dans la{" "}
          <Ext href="https://www.getfoundry.sh/reference/cheatcodes/overview">référence des cheatcodes Foundry</Ext>{" "}
          et dans le fichier{" "}
          <Ext href="https://github.com/foundry-rs/forge-std/blob/master/src/Vm.sol">Vm.sol</Ext>{" "}
          de forge-std.
        </P>
        <Table caption="Catégories de cheatcodes du générateur" head={["Catégorie", "Entrées", "Ce qu'elles font"]} rows={entryRows} />
        <P>
          <C>vm.prank</C> dure exactement un appel externe ; <C>vm.startPrank</C> dure jusqu&apos;à{" "}
          <C>vm.stopPrank</C>. <C>vm.expectCall</C> doit précéder le code qui effectue
          l&apos;appel, et <C>vm.mockCall</C> reste actif jusqu&apos;à <C>vm.clearMockedCalls</C>{" "}
          ou la fin du test.
        </P>
      </Section>

      <Section title="Cheatcodes, surcharges et helpers forge-std">
        <P>
          Deux entrées sont des surcharges du cheatcode qui les précède et génèrent un appel à
          celui-ci : <strong>vm.prank with origin</strong> écrit <C>vm.prank(alice, bob);</C> en
          utilisant <C>prank(address msgSender, address txOrigin)</C>, et{" "}
          <strong>vm.mockCall with value</strong> écrit{" "}
          <C>vm.mockCall(address(vault), 1 ether, abi.encodeCall(vault.deposit, ()), abi.encode(true));</C>{" "}
          en utilisant <C>mockCall(address callee, uint256 msgValue, bytes data, bytes returnData)</C>.
        </P>
        <P>
          <C>skip</C>, <C>rewind</C> et <C>hoax</C> ne sont pas des cheatcodes mais des helpers
          du{" "}
          <Ext href="https://github.com/foundry-rs/forge-std/blob/master/src/StdCheats.sol">StdCheats</Ext>{" "}
          de forge-std, hérités par <C>Test</C> : le générateur les appelle donc sans le préfixe{" "}
          <C>vm.</C> : <C>skip(1 days);</C>, <C>rewind(3600);</C> et{" "}
          <C>hoax(alice, 10 ether);</C>. N&apos;ajoutez pas <C>vm.</C> à la main : <C>vm.hoax</C>{" "}
          n&apos;existe pas, et <C>vm.skip</C> est un autre cheatcode, <C>vm.skip(bool)</C>, qui
          marque le test en cours comme ignoré.
        </P>
      </Section>

      <Section title="Erreurs courantes dans les tests">
        <List>
          <Item>
            <strong>Prank consommé trop tôt.</strong> <C>vm.prank</C> s&apos;applique au prochain
            appel externe, y compris un getter que vous appelez pour construire un argument.
            Calculez d&apos;abord les arguments, ou utilisez <C>vm.startPrank</C>.
          </Item>
          <Item>
            <strong>Mauvaises unités.</strong> <C>vm.deal</C> et <C>vm.fee</C> prennent des wei.
            Saisir <C>100 ether</C> ou <C>20 gwei</C> dans le champ est plus clair que de compter
            les zéros.
          </Item>
          <Item>
            <strong>warp au lieu de skip.</strong> <C>vm.warp(86400)</C> règle le timestamp sur
            86400, près de 1970. Pour avancer à partir de maintenant, utilisez{" "}
            <C>skip(1 days)</C> ou <C>vm.warp(block.timestamp + 1 days)</C>. Pour trouver un vrai
            timestamp, utilisez le{" "}
            <ToolLink id="block-timestamp-converter" locale="fr">convertisseur de timestamp de bloc</ToolLink>.
          </Item>
          <Item>
            <strong>Données de mock qui ne correspondent pas.</strong> <C>vm.mockCall</C> compare
            le calldata, alors construisez-le avec <C>abi.encodeWithSelector</C> ou vérifiez le
            sélecteur avec le{" "}
            <ToolLink id="function-selector" locale="fr">calculateur de sélecteur de fonction</ToolLink>.
            Les arguments bruts peuvent être produits avec{" "}
            <ToolLink id="abi-encoder" locale="fr">l&apos;encodeur ABI</ToolLink>.
          </Item>
          <Item>
            <strong>deal sur un token.</strong> <C>vm.deal(address, uint256)</C> ne définit que
            l&apos;ETH. Pour les soldes ERC-20, forge-std dispose d&apos;un helper distinct{" "}
            <C>deal(token, to, amount)</C>.
          </Item>
        </List>
      </Section>

      <Section title="Confidentialité">
        <P>
          Le générateur est une liste statique et un constructeur de chaînes qui s&apos;exécutent
          dans votre navigateur. Vos saisies ne sont envoyées nulle part et rien n&apos;appelle un
          nœud ni une instance Foundry.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Quelle est la différence entre vm.prank et vm.startPrank ?",
      answer:
        "vm.prank définit msg.sender pour le prochain appel externe uniquement. vm.startPrank le définit pour chaque appel jusqu'à vm.stopPrank. Les deux ont une surcharge avec une seconde adresse qui définit aussi tx.origin.",
    },
    {
      question: "Pourquoi vm.skip ne compile-t-il pas dans mon test ?",
      answer:
        "skip(uint256) est un helper forge-std hérité de Test et s'appelle sans le préfixe vm. vm.skip est un autre cheatcode qui prend un bool et marque le test comme ignoré. Il en va de même pour rewind et hoax, qui n'ont pas de version vm. Le générateur écrit les trois sans vm.",
    },
    {
      question: "Comment définir à la fois msg.sender et tx.origin dans Foundry ?",
      answer:
        "Appelez vm.prank(sender, origin) pour un seul appel ou vm.startPrank(sender, origin) pour plusieurs. L'entrée « vm.prank with origin » du générateur produit la version pour un seul appel.",
    },
    {
      question: "Comment mocker un appel qui envoie des ETH ?",
      answer:
        "Utilisez la surcharge à quatre arguments vm.mockCall(address callee, uint256 msgValue, bytes data, bytes returnData). Elle ne correspond qu'aux appels avec exactement cette valeur. L'entrée « vm.mockCall with value » du générateur la produit.",
    },
    {
      question: "Le générateur vérifie-t-il mes arguments ?",
      answer:
        "En partie. Chaque champ est obligatoire, les adresses hex reçoivent leur checksum (et un checksum erroné en casse mixte est rejeté), et une valeur hex 0x pour un paramètre bytes devient un littéral hex\"...\". Les autres valeurs sont collées telles que saisies, donc c'est le compilateur qui vérifie en premier les noms de variables et les expressions.",
    },
  ],
};
