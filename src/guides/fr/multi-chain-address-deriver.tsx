import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every phrase, path, address and message below is asserted in
// src/tools/__tests__/multi-chain-address-deriver-guide.test.tsx against the tool
// and viem (English strings); the French error messages are the fr catalog strings of
// toolUI.multi-chain-address-deriver. The phrase is the public Hardhat/Anvil test mnemonic.
const testPhrase = "test test test test test test test test test test test junk";

const pathRows = [
  ["m/44'/60'/0'/0/0", "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266", "Par défaut ; première adresse (compte Hardhat #0)"],
  ["m/44'/60'/0'/0/1", "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", "Deuxième adresse (compte #1)"],
  ["m/44'/60'/0'/0/2", "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", "Troisième adresse (compte #2)"],
  ["m/44'/60'/1'/0/0", "0x8C8d35429F74ec245F8Ef2f4Fd1e551cFF97d650", "Deuxième compte, première adresse"],
  ["m/44'/60'/0'/0", "0x1e59ce931B4CFea3fe4B875411e280e173cB7A9C", "Ancienne structure à quatre niveaux"],
].map(([path, address, note]) => [<C key="p">{path}</C>, <C key="a">{address}</C>, note]);

export const guide: ToolGuide = {
  heading: "Dérivateur d'adresses EVM multi-chaînes",
  features: [
    "Dérive une adresse EVM à partir d'une mnémonique de 12, 15, 18, 21 ou 24 mots ou d'une clé privée",
    "Vérifie la phrase avec la liste de mots anglaise BIP-39 et le checksum avant la dérivation",
    "Ignore la casse et les espaces ou sauts de ligne superflus dans la phrase",
    "Chemin de dérivation BIP-32 personnalisé, m/44'/60'/0'/0/0 par défaut",
    "Chemins Ethereum courants en un clic",
    "Affiche l'adresse pour Ethereum, BSC, Polygon, Arbitrum, Optimism, Avalanche et Base, avec liens vers les explorateurs",
    "Champ de clé privée masqué",
    "Fonctionne dans le navigateur sans requête réseau",
  ],
  body: (
    <>
      <Section title="Dériver une adresse EVM depuis une seed phrase ou une clé">
        <P>
          Choisissez le <strong>Type d&apos;entrée</strong> : <strong>Phrase mnémonique</strong>{" "}
          (par défaut) ou <strong>Clé privée</strong>. Pour une phrase, tapez les mots et, si
          nécessaire, modifiez le <strong>Chemin de dérivation</strong> ; pour une clé, collez 64
          caractères hex, avec ou sans <C>0x</C>, dans le champ masqué. Cliquez sur{" "}
          <strong>Dériver les adresses</strong>.
        </P>
        <P>
          Sous <strong>Adresses sur les différentes chaînes</strong>, l&apos;outil liste Ethereum
          (chain ID 1), BSC (56), Polygon (137), Arbitrum (42161), Optimism (10), Avalanche
          C-Chain (43114) et Base (8453). Chaque carte a un bouton de copie et un lien{" "}
          <strong>Voir sur l&apos;explorer</strong>. En dessous,{" "}
          <strong>Chemins de dérivation courants</strong> propose quatre chemins avec un bouton{" "}
          <strong>Utiliser</strong> ; il remplit seulement le champ du chemin, cliquez donc à
          nouveau sur <strong>Dériver les adresses</strong> pour voir la nouvelle adresse.{" "}
          <strong>Réinitialiser et effacer les données</strong> vide les champs et les résultats.
        </P>
        <P>
          Les sept cartes affichent toujours la même adresse. L&apos;outil dérive une seule
          adresse de type Ethereum et liste les chaînes qui l&apos;utilisent ; il ne produit pas
          d&apos;adresses Bitcoin, Solana, Cosmos ni d&apos;autres adresses non EVM. Le compte est
          le même sur chaque chaîne, mais les soldes, les nonces et l&apos;état des contrats sont
          distincts.
        </P>
      </Section>

      <Section title="Exemple avec la phrase de test publique">
        <P>
          La phrase ci-dessous est celle utilisée par défaut par Hardhat et Anvil. Elle est
          publiée partout, et tout ce qui est envoyé à ses adresses sur un réseau public est
          dérobé en quelques secondes : utilisez-la uniquement pour apprendre et tester.
        </P>
        <Pre label="Mnémonique de test publique">{testPhrase}</Pre>
        <Table head={["Chemin", "Adresse", "Remarque"]} rows={pathRows} />
        <P>
          La phrase passe les vérifications de la liste de mots et du checksum. En passant à{" "}
          <strong>Clé privée</strong> et en collant la clé privée du compte #0, la première clé
          qu&apos;affichent Hardhat et Anvil au démarrage, on obtient la même adresse{" "}
          <C>0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266</C> qu&apos;avec le chemin par défaut,
          car c&apos;est par ce chemin que la clé a été dérivée de la phrase.
        </P>
      </Section>

      <Section title="Comment une phrase devient une adresse">
        <List ordered>
          <Item>
            <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki">BIP-39</Ext>{" "}
            étire la phrase en une seed de 64 octets avec PBKDF2-HMAC-SHA512, 2048 tours, avec le
            sel <C>mnemonic</C> suivi d&apos;une passphrase facultative.
          </Item>
          <Item>
            <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0032.mediawiki">BIP-32</Ext>{" "}
            transforme la seed en clé maîtresse et parcourt le chemin niveau par niveau. Une
            apostrophe marque un niveau durci (hardened).
          </Item>
          <Item>
            La clé au bout du chemin donne l&apos;adresse : clé publique secp256k1, Keccak-256,
            20 derniers octets.
          </Item>
        </List>
        <P>
          <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0044.mediawiki">BIP-44</Ext>{" "}
          fixe le sens de chaque niveau :{" "}
          <C>m / purpose&apos; / coin_type&apos; / account&apos; / change / address_index</C>. Le
          purpose vaut 44, et le coin type 60 correspond à l&apos;Ether dans le registre{" "}
          <Ext href="https://github.com/satoshilabs/slips/blob/master/slip-0044.md">SLIP-44</Ext>
          . Les réseaux EVM comme BSC et Polygon réutilisent le coin type 60, c&apos;est pourquoi
          une même phrase donne la même adresse sur chacun d&apos;eux.
        </P>
        <SubSection title="Quel chemin utilise mon wallet ?">
          <P>
            La plupart des wallets, y compris MetaMask et les comptes de test de Hardhat et Anvil,
            comptent les adresses au dernier niveau : <C>m/44&apos;/60&apos;/0&apos;/0/i</C>.
            Ledger Live compte plutôt les comptes au troisième niveau :{" "}
            <C>m/44&apos;/60&apos;/i&apos;/0/0</C>. Les anciennes configurations Ledger et
            MyEtherWallet utilisaient quatre niveaux, <C>m/44&apos;/60&apos;/0&apos;/i</C>. Si un
            wallet restauré affiche un compte vide, essayez ces structures avant de conclure que
            la phrase est fausse.
          </P>
          <P>
            Le champ accepte n&apos;importe quel chemin BIP-32, y compris d&apos;autres coin
            types. Avec <C>m/44&apos;/0&apos;/0&apos;/0/0</C> (le coin type de Bitcoin),
            l&apos;outil affiche quand même une adresse Ethereum,{" "}
            <C>0xE2Bd0016af6738548F37234744532CA93d0aDEa1</C> pour la phrase de test, et non une
            adresse Bitcoin.
          </P>
        </SubSection>
      </Section>

      <Section title="Règles de saisie et messages d'erreur">
        <List>
          <Item>
            <strong>12, 15, 18, 21 ou 24 mots.</strong> Tout autre nombre donne, par exemple,{" "}
            <C>La phrase mnémonique doit compter 12, 15, 18, 21 ou 24 mots (reçu : 3)</C>.
          </Item>
          <Item>
            <strong>La casse et les espacements n&apos;ont pas d&apos;importance.</strong> La
            phrase est normalisée en Unicode NFKD et passée en minuscules, et toute suite
            d&apos;espaces, de tabulations ou de sauts de ligne compte comme un seul séparateur.{" "}
            <C>Test test test ... junk</C> avec un T majuscule, la phrase en majuscules, un mot par
            ligne ou une espace finale dérivent tous le compte #0,{" "}
            <C>0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266</C>. Les claviers de téléphone qui
            mettent une majuscule au premier mot sont donc sans conséquence.
          </Item>
          <Item>
            <strong>Chaque mot doit figurer dans la liste de mots anglaise BIP-39.</strong> Les
            mots inconnus sont listés dans l&apos;erreur : <C>junky</C> à la place de <C>junk</C>{" "}
            donne <C>Absent de la liste de mots BIP-39 anglaise : junky</C>.
          </Item>
          <Item>
            <strong>Le checksum doit correspondre.</strong> Le dernier mot porte quelques bits
            d&apos;un checksum SHA-256 calculé sur les autres, ce qui détecte la plupart des mots
            intervertis ou erronés. Douze fois <C>test</C> n&apos;utilise que des mots valides,
            mais échoue à cette vérification :{" "}
            <C>
              Somme de contrôle BIP-39 invalide : tous les mots sont dans la liste, mais la phrase
              n&apos;est pas cohérente. Cherchez un mot mal saisi, interverti ou manquant.
            </C>{" "}
            Une faute de frappe qui passe quand même le checksum (environ 1 sur 16 pour 12 mots)
            dérive un autre wallet : comparez donc le résultat avec l&apos;adresse attendue.
          </Item>
          <Item>
            <strong>Pas de passphrase.</strong> Un wallet protégé par une passphrase BIP-39 (le
            « 25e mot ») dérive des adresses différentes, que cet outil ne peut pas reproduire.
          </Item>
          <Item>
            <strong>Erreurs de chemin.</strong> Un chemin qui ne commence pas par <C>m</C> donne{" "}
            <C>Path must start with &quot;m&quot; or &quot;M&quot;</C>. Le chemin est ignoré en
            mode clé privée.
          </Item>
          <Item>
            <strong>Erreurs de clé privée.</strong> Un champ vide donne{" "}
            <C>La clé privée est requise</C>, une mauvaise longueur donne{" "}
            <C>Longueur de clé privée invalide (doit faire 64 caractères hex)</C>, et des
            caractères non hexadécimaux donnent le message de la bibliothèque,{" "}
            <C>invalid private key, expected hex or 32 bytes, got string</C>.
          </Item>
        </List>
      </Section>

      <Section title="Sécurité et confidentialité">
        <P>
          L&apos;outil dérive tout dans votre navigateur avec <C>mnemonicToAccount</C> et{" "}
          <C>privateKeyToAccount</C> de viem. Il n&apos;effectue aucune requête réseau et
          n&apos;enregistre rien. Un lien <strong>Voir sur l&apos;explorer</strong> n&apos;ouvre
          l&apos;explorateur dans un nouvel onglet que lorsque vous cliquez dessus, et ne lui
          transmet que l&apos;adresse, jamais la phrase ni la clé.
        </P>
        <P>
          Une seed phrase contrôle toutes les adresses, sur tous les chemins et toutes les
          chaînes. Ne tapez jamais une phrase qui détient de vrais fonds dans un site web que vous
          n&apos;avez pas audité, y compris celui-ci : des extensions et des malwares peuvent lire
          la page. Utilisez ici des phrases de test, et dérivez les vraies adresses sur un
          hardware wallet ou hors ligne avec une bibliothèque. Une phrase qui a été collée dans
          une page web doit être considérée comme exposée.
        </P>
        <P>
          Outils associés :{" "}
          <ToolLink id="private-key-to-address" locale="fr">
            clé privée vers adresse
          </ToolLink>{" "}
          pour une clé unique, et le convertisseur de{" "}
          <ToolLink id="address-checksum" locale="fr">
            checksum d&apos;adresse
          </ToolLink>{" "}
          pour vérifier une adresse que vous avez copiée.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Mon adresse est-elle la même sur toutes les chaînes EVM ?",
      answer:
        "Oui. Ethereum, BSC, Polygon, Arbitrum, Optimism, Avalanche C-Chain et Base dérivent l'adresse à partir de la même clé et de la même manière : une clé ou une phrase donne donc une seule adresse sur toutes ces chaînes. Les soldes, les nonces et l'état des contrats restent toutefois distincts sur chaque chaîne.",
    },
    {
      question: "Quel chemin de dérivation MetaMask utilise-t-il ?",
      answer:
        "MetaMask utilise m/44'/60'/0'/0/i, où i vaut 0 pour la première adresse, 1 pour la deuxième, et ainsi de suite. C'est aussi le chemin par défaut de l'outil. Ledger Live utilise plutôt m/44'/60'/i'/0/0.",
    },
    {
      question: "Pourquoi ma seed phrase donne-t-elle une autre adresse que mon wallet ?",
      answer:
        "En général, le wallet utilise un autre chemin de dérivation ou possède une passphrase BIP-39. L'outil rejette les mots inconnus et les phrases qui échouent au checksum BIP-39, mais une faute de frappe qui passe par hasard le checksum dérive quand même un autre wallet d'apparence valide. La casse et les espacements ne changent rien.",
    },
    {
      question: "Cet outil peut-il dériver des adresses Bitcoin ou Solana ?",
      answer:
        "Non. Il dérive une seule adresse EVM et l'affiche pour sept chaînes EVM. Changer le coin type dans le chemin produit quand même une adresse de type Ethereum.",
    },
    {
      question: "Est-il sûr de saisir ma mnémonique ici ?",
      answer:
        "L'outil fonctionne dans votre navigateur et n'effectue aucune requête réseau, mais une phrase qui détient de vrais fonds ne devrait jamais être tapée dans un site web. Utilisez ici des phrases de test et dérivez les vraies adresses sur un hardware wallet ou hors ligne.",
    },
  ],
};
