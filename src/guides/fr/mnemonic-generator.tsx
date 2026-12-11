import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Mnemonics, seeds, valid-last-word counts and addresses on this page are asserted
// in src/lib/__tests__/bip39.test.ts against the BIP39 reference test vectors.
const allZeroPhrase =
  "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";

export const guide: ToolGuide = {
  heading: "Générateur et validateur de mnémoniques BIP39",
  features: [
    "Génère des mnémoniques BIP39 de 12, 15, 18, 21 ou 24 mots",
    "Entropie issue de crypto.getRandomValues",
    "Liste de mots anglaise BIP39 complète de 2048 mots",
    "Valide le nombre de mots, les mots inconnus et le checksum SHA-256",
  ],
  body: (
    <>
      <Section title="Générer ou valider une mnémonique BIP39">
        <P>
          L&apos;outil a deux modes. <strong>Générer</strong> tire une nouvelle entropie
          aléatoire avec <C>crypto.getRandomValues</C> du navigateur et l&apos;encode en une
          phrase de 12, 15, 18, 21 ou 24 mots tirés de la liste anglaise officielle de 2048 mots.{" "}
          <strong>Valider</strong> vérifie une phrase que vous collez et vous dit précisément ce
          qui ne va pas :
        </P>
        <List>
          <Item>
            <strong>Nombre de mots</strong> : BIP39 ne définit que 12, 15, 18, 21 et 24 mots, une
            phrase de 13 mots est donc rejetée avant toute autre vérification.
          </Item>
          <Item>
            <strong>Mots inconnus</strong> : chaque mot doit figurer dans la liste anglaise. Une
            faute de frappe comme <C>yelow</C> est signalée nommément.
          </Item>
          <Item>
            <strong>Checksum</strong> : quand tous les mots existent, l&apos;outil recalcule le
            checksum SHA-256. Intervertir les deux derniers mots de{" "}
            <C>legal winner thank year wave sausage worth useful legal winner thank yellow</C>{" "}
            ne laisse que des mots réels, mais fait échouer cette vérification.
          </Item>
        </List>
        <P>
          La casse et les espaces ou sauts de ligne superflus sont ignorés. La phrase est traitée
          dans votre navigateur ; l&apos;outil ne l&apos;envoie pas et ne l&apos;enregistre pas.
          Malgré cela, considérez tout ce que vous tapez dans une page web comme exposé :
          utilisez cette page pour des wallets de test, des fixtures de développement et
          l&apos;apprentissage, et jamais pour une seed phrase qui détient de vrais fonds.
        </P>
      </Section>

      <Section title="Comment fonctionne BIP39">
        <P>
          <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki">BIP-39</Ext>{" "}
          transforme des octets aléatoires en mots qu&apos;une personne peut noter :
        </P>
        <List ordered>
          <Item>Générer ENT bits d&apos;entropie, un multiple de 32 compris entre 128 et 256.</Item>
          <Item>
            Hacher l&apos;entropie avec SHA-256 et prendre les ENT / 32 premiers bits comme
            checksum (4 bits pour une entropie de 128 bits, 8 bits pour 256 bits).
          </Item>
          <Item>Ajouter le checksum à la fin de l&apos;entropie et découper le résultat en groupes de 11 bits.</Item>
          <Item>
            Chaque groupe est un nombre de 0 à 2047, un index dans la liste de mots : 0 correspond
            à <C>abandon</C>, 2047 à <C>zoo</C>.
          </Item>
        </List>
        <Table
          head={["Mots", "Entropie (ENT)", "Checksum (CS)", "Total de bits"]}
          rows={[
            ["12", "128 bits", "4 bits", "132"],
            ["15", "160 bits", "5 bits", "165"],
            ["18", "192 bits", "6 bits", "198"],
            ["21", "224 bits", "7 bits", "231"],
            ["24", "256 bits", "8 bits", "264"],
          ]}
        />
        <P>
          Le checksum se trouve dans le dernier mot. Dans une phrase de 12 mots, ce mot porte 7
          bits d&apos;entropie et 4 bits de checksum : une fois les 11 premiers mots fixés, seuls
          2<sup>7</sup> = 128 des 2048 mots produisent une phrase valide. Dans une phrase de 24
          mots, le dernier mot a 3 bits d&apos;entropie et 8 bits de checksum, ce qui laisse 8
          choix valides. C&apos;est pourquoi une phrase de 12 mots choisis à la main est presque
          toujours invalide, et pourquoi le vecteur de test tout à zéro se termine par{" "}
          <C>about</C> plutôt que par un douzième <C>abandon</C> :
        </P>
        <Pre label="Vecteur de test BIP39">{`
entropy:  00000000000000000000000000000000
mnemonic: ${allZeroPhrase}
`}</Pre>
        <P>
          Un wallet étire ensuite la phrase en une seed avec PBKDF2-HMAC-SHA512 : le mot de passe
          est la mnémonique, le sel est la chaîne <C>mnemonic</C> suivie d&apos;une passphrase
          facultative, et la fonction exécute 2048 itérations pour produire une seed de 512 bits
          (64 octets). Cette page s&apos;arrête à la mnémonique ; elle ne calcule pas de seed et
          n&apos;accepte pas de passphrase. Les résultats du générateur correspondent aux 24
          vecteurs anglais de l&apos;implémentation de référence (
          <Ext href="https://github.com/trezor/python-mnemonic/blob/master/vectors.json">
            vectors.json
          </Ext>
          ), que les tests de l&apos;outil vérifient un par un.
        </P>
      </Section>

      <Section title="De la mnémonique aux adresses">
        <P>
          Une mnémonique devient des adresses via la seed et un chemin de dérivation. Pour
          Ethereum, le chemin habituel est <C>m/44&apos;/60&apos;/0&apos;/0/0</C> : purpose 44
          (BIP44), coin type 60 (Ether), compte 0, chaîne externe 0 et index d&apos;adresse 0.
          L&apos;apostrophe marque une étape durcie (hardened). Augmentez le dernier nombre pour
          obtenir l&apos;adresse suivante du même wallet.
        </P>
        <Table
          head={["Chemin", "Adresse pour la phrase de test tout à zéro"]}
          rows={[
            [<C key="p">m/44&apos;/60&apos;/0&apos;/0/0</C>, <C key="a">0x9858EfFD232B4033E47d90003D41EC34EcaEda94</C>],
            [<C key="p">m/44&apos;/60&apos;/0&apos;/0/1</C>, <C key="a">0x6Fac4D18c912343BF86fa7049364Dd4E424Ab9C0</C>],
          ]}
        />
        <P>
          Pour{" "}
          <ToolLink id="multi-chain-address-deriver" locale="fr">
            dériver des adresses depuis une mnémonique
          </ToolLink>
          , utilisez le dérivateur d&apos;adresses multi-chaînes : il prend une phrase de 12 ou 24
          mots et un chemin, et affiche l&apos;adresse EVM, identique sur Ethereum, BSC, Polygon,
          Arbitrum, Optimism, Avalanche et Base. Il ne vérifie pas le checksum : validez donc
          d&apos;abord la phrase ici ; un mot mal saisi mais existant vous donne quand même une
          adresse, simplement celle d&apos;un autre wallet. Si vous avez déjà une clé privée
          brute, l&apos;outil{" "}
          <ToolLink id="private-key-to-address" locale="fr">
            clé privée vers adresse
          </ToolLink>{" "}
          saute l&apos;étape de la mnémonique.
        </P>
        <Pre label="JavaScript (viem)">{`
import { english, generateMnemonic, mnemonicToAccount } from "viem/accounts";

const phrase = generateMnemonic(english);           // 12 words, 128-bit entropy
const account = mnemonicToAccount(phrase, {
  path: "m/44'/60'/0'/0/0",
});
console.log(account.address);
`}</Pre>
      </Section>

      <Section title="Règles de sécurité pour les seed phrases">
        <List>
          <Item>
            Une seed phrase, c&apos;est le wallet. Quiconque la voit peut déplacer tous les actifs
            de toutes les adresses qu&apos;elle dérive, sur toutes les chaînes.
          </Item>
          <Item>
            Ne tapez que des phrases de test dans les sites web, y compris celui-ci. Générez la
            phrase d&apos;un vrai wallet sur un hardware wallet ou une machine hors ligne, et
            notez-la sur papier ou sur métal, pas dans une application de notes ni dans un
            document cloud.
          </Item>
          <Item>
            Ne communiquez jamais une phrase au support, à des sites d&apos;airdrop ou à des
            pop-ups du navigateur. Aucun service légitime ne la demande.
          </Item>
          <Item>
            N&apos;inventez pas une phrase en choisissant les mots vous-même. Les choix humains
            ont peu d&apos;entropie, et le dernier mot ne passerait presque jamais le checksum.
          </Item>
          <Item>
            Une phrase qui a été collée dans une page web, un chat ou une capture d&apos;écran doit
            être considérée comme compromise : transférez les fonds vers un nouveau wallet.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment vérifier si une seed phrase est valide ?",
      answer:
        "Passez l'outil en mode Valider, collez la phrase et cliquez sur Valider la mnémonique. Il vérifie qu'il y a 12, 15, 18, 21 ou 24 mots, que chaque mot figure dans la liste anglaise BIP39 et que le checksum SHA-256 correspond. Ne le faites qu'avec des phrases de test, jamais avec une phrase qui détient de vrais fonds.",
    },
    {
      question: "Qu'est-ce qu'un checksum BIP39 ?",
      answer:
        "Ce sont les ENT/32 premiers bits du hash SHA-256 de l'entropie, ajoutés avant que les bits ne soient découpés en mots : 4 bits pour une phrase de 12 mots et 8 bits pour une phrase de 24 mots. Un wallet le recalcule à l'import, si bien que la plupart des fautes de frappe et des mots intervertis sont détectés avant que vous ne restauriez le mauvais wallet.",
    },
    {
      question: "Pourquoi seuls certains derniers mots sont-ils valides dans une phrase de 12 mots ?",
      answer:
        "Le dernier mot contient 7 bits d'entropie et les 4 bits de checksum, et le checksum dépend de toute l'entropie qui précède. Avec les 11 premiers mots fixés, seuls 128 des 2048 mots donnent un checksum correspondant. Dans une phrase de 24 mots, le dernier mot porte 8 bits de checksum, donc seuls 8 mots conviennent.",
    },
    {
      question: "Quelle est la différence entre 12 et 24 mots ?",
      answer:
        "Une phrase de 12 mots encode 128 bits d'entropie plus un checksum de 4 bits, et une phrase de 24 mots encode 256 bits plus un checksum de 8 bits. Les deux sont aujourd'hui bien hors de portée de la force brute ; 24 mots offrent une marge plus large au prix de davantage de mots à sauvegarder. BIP39 définit aussi des phrases de 15, 18 et 21 mots, et cet outil génère les cinq tailles.",
    },
    {
      question: "Comment convertir une mnémonique en adresse Ethereum ?",
      answer:
        "La phrase est transformée en une seed de 512 bits avec PBKDF2-HMAC-SHA512, puis une clé BIP32 est dérivée le long d'un chemin, généralement m/44'/60'/0'/0/0 pour la première adresse Ethereum. Cette page ne fait pas cette étape ; le dérivateur d'adresses multi-chaînes de ce site la fait, avec mnemonicToAccount de viem.",
    },
    {
      question: "Est-il sûr de saisir ma seed phrase en ligne ?",
      answer:
        "Non. Cet outil traite la phrase dans votre navigateur et ne l'envoie ni ne l'enregistre, mais n'importe quelle page web, extension de navigateur ou malware sur votre machine pourrait quand même lire ce que vous tapez. N'utilisez les outils en ligne qu'avec des phrases de test, et conservez les vraies seed phrases sur un hardware wallet ou hors ligne.",
    },
  ],
};
