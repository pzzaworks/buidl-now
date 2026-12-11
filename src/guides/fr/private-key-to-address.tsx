import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every key, public key, hash, address and error message below is asserted in
// src/tools/__tests__/private-key-to-address-guide.test.tsx against the tool and viem
// (English strings). The French error lines are what the tool shows in the fr locale:
// the fr catalog strings errorLabel, errorEmpty and errorFormat of
// toolUI.private-key-to-address, joined as "{errorLabel}: {error}".
// The only key on this page is the demo private key 1, a trivially guessable key that
// must never hold funds.
const testKey = "0x0000000000000000000000000000000000000000000000000000000000000001";
const testAddress = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";

export const guide: ToolGuide = {
  heading: "Clé privée vers adresse Ethereum",
  features: [
    "Dérive l'adresse Ethereum avec checksum d'une clé privée secp256k1",
    "Accepte 64 caractères hex avec ou sans préfixe 0x",
    "Champ de clé masqué",
    "Génère une clé aléatoire de 32 octets avec crypto.getRandomValues",
    "Explique les clés au format invalide ou hors plage",
    "Fonctionne dans le navigateur sans requête réseau",
  ],
  body: (
    <>
      <Section title="Obtenir l'adresse d'une clé privée">
        <P>
          Collez une clé privée dans <strong>Clé privée (hex)</strong> et cliquez sur{" "}
          <strong>Convertir en adresse</strong>. L&apos;adresse apparaît dans{" "}
          <strong>Adresse publique</strong>, au format checksum EIP-55 et avec un bouton de copie.
          Le champ de la clé est un champ de mot de passe : la clé est donc masquée à
          l&apos;écran.
        </P>
        <P>
          <strong>Générer aléatoirement</strong> remplit le champ avec 32 octets aléatoires issus
          de <C>crypto.getRandomValues</C> du navigateur. Il ne les convertit pas : cliquez sur{" "}
          <strong>Convertir en adresse</strong> pour voir l&apos;adresse.{" "}
          <strong>Réinitialiser</strong> efface la clé et le résultat.
        </P>
        <P>
          Essayez avec la clé de démonstration 1, la plus petite clé privée valide. C&apos;est une
          clé de démonstration triviale à deviner : n&apos;importe qui peut signer avec, et des
          bots vident en quelques secondes tous les fonds envoyés à son adresse. Elle ne doit donc
          jamais détenir de fonds. Utilisez-la uniquement pour apprendre et tester.
        </P>
        <Pre label="Clé de démonstration 1 (ne jamais y envoyer de fonds)">{`
Private key  ${testKey}
Address      ${testAddress}
`}</Pre>
      </Section>

      <Section title="Comment l'adresse est dérivée">
        <P>
          Une clé privée Ethereum est un nombre <C>k</C> de 256 bits avec{" "}
          <C>1 ≤ k &lt; n</C>, où <C>n</C> est l&apos;ordre de la courbe{" "}
          <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext> (SEC 2). L&apos;adresse
          s&apos;obtient en trois étapes :
        </P>
        <List ordered>
          <Item>
            <strong>Clé publique.</strong> Multipliez le point générateur de la courbe par{" "}
            <C>k</C>. Le résultat est un point (x, y), généralement écrit sous forme non
            compressée : <C>0x04</C> suivi des 32 octets de x et des 32 octets de y.
          </Item>
          <Item>
            <strong>Hash.</strong> Calculez le Keccak-256 des 64 octets de x et y, sans le
            préfixe <C>0x04</C>.
          </Item>
          <Item>
            <strong>Adresse.</strong> Gardez les 20 derniers octets du hash et écrivez-les avec le{" "}
            <ToolLink id="address-checksum" locale="fr">
              checksum EIP-55
            </ToolLink>
            .
          </Item>
        </List>
        <Pre label="Clé 1 étape par étape">{`
public key  0x04 79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798
                 483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8
keccak256   0xc0a6c424ac7157ae408398df 7e5f4552091a69125d5dfcb7b8c2659029395bdf
address     ${testAddress}
`}</Pre>
        <P>
          Avec <C>k = 1</C>, la clé publique est le point générateur lui-même, c&apos;est
          pourquoi sa coordonnée x, <C>79be667e...</C>, figure dans la spécification de
          secp256k1.
        </P>
        <P>
          Chaque étape est à sens unique. On peut passer de la clé à l&apos;adresse, mais pas
          revenir en arrière : une adresse ne révèle ni la clé publique (tant que le compte
          n&apos;a rien signé) ni la clé privée. L&apos;outil effectue les trois étapes avec{" "}
          <C>privateKeyToAddress</C> de viem.
        </P>
      </Section>

      <Section title="Ce que l'outil accepte et les erreurs qu'il affiche">
        <Table
          head={["Saisie", "Résultat"]}
          rows={[
            ["64 caractères hex, avec ou sans 0x, chiffres en minuscules ou en majuscules", "L'adresse"],
            ["Champ vide", <C key="e">Erreur: Veuillez saisir une clé privée</C>],
            [
              "Mauvaise longueur, un caractère non hex, un préfixe 0X en majuscule ou une espace en tête",
              <C key="e">
                Erreur: Format de clé privée invalide. Doit faire 64 caractères hex (avec ou sans
                préfixe 0x)
              </C>,
            ],
            ["Zéro, ou un nombre supérieur ou égal à l'ordre n de la courbe", "L'erreur de plage de la bibliothèque, ci-dessous"],
          ]}
        />
        <P>
          Toute chaîne hex de 64 caractères n&apos;est pas une clé. Une valeur entièrement nulle,
          ou toute valeur de <C>n</C> à <C>0xff...ff</C>, est rejetée avec l&apos;erreur de la
          bibliothèque secp256k1 sous-jacente, qui affiche n en décimal :
        </P>
        <Pre label="Clé 0x00...00">{`
Erreur: expected valid private key: 1 <= n < 115792089237316195423570985008687907852837564279074904382605163141518161494337, got 0
`}</Pre>
        <P>
          En hexadécimal, n vaut{" "}
          <C>0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141</C>. Une valeur
          aléatoire de 32 octets tombe hors de la plage avec une probabilité d&apos;environ 1 sur
          2<sup>128</sup> : en pratique, seules des valeurs fabriquées à la main déclenchent cette
          erreur.
        </P>
        <SubSection title="Ce qu'il n'accepte pas">
          <P>
            L&apos;outil n&apos;accepte qu&apos;une clé brute. Une seed phrase passe d&apos;abord
            par une dérivation BIP-32 ; utilisez pour cela le{" "}
            <ToolLink id="multi-chain-address-deriver" locale="fr">
              dérivateur d&apos;adresses multi-chaînes
            </ToolLink>
            . Les fichiers keystore JSON chiffrés, les clés Bitcoin WIF et les clés étendues (
            <C>xprv</C>) ne sont pas pris en charge, et l&apos;outil n&apos;affiche que
            l&apos;adresse, pas la clé publique.
          </P>
        </SubSection>
      </Section>

      <Section title="Sécurité des clés privées">
        <List>
          <Item>
            Celui qui détient la clé contrôle le compte sur toutes les chaînes EVM. Il n&apos;y a
            ni réinitialisation ni service d&apos;assistance.
          </Item>
          <Item>
            Ne collez jamais une clé qui détient de vrais fonds dans un site web que vous
            n&apos;avez pas audité, celui-ci compris. L&apos;outil fonctionne dans votre
            navigateur et n&apos;envoie rien, mais les extensions de navigateur, les gestionnaires
            de presse-papiers et les malwares peuvent lire ce que vous collez.
          </Item>
          <Item>
            Pour une vraie clé, dérivez l&apos;adresse hors ligne : dans du code avec une
            bibliothèque comme viem, sur une machine de confiance, en lisant la clé depuis
            l&apos;environnement plutôt qu&apos;en l&apos;écrivant dans le code source.
          </Item>
          <Item>
            Une clé tapée dans une page web, un chat, une capture d&apos;écran ou un commit git
            doit être considérée comme divulguée : transférez les fonds vers un nouveau compte.
          </Item>
          <Item>
            Les clés issues de <strong>Générer aléatoirement</strong> conviennent pour des comptes
            de test, mais elles n&apos;existent que dans cette page ; rien ne les enregistre.
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { privateKeyToAddress } from "viem/accounts";

const key = process.env.PRIVATE_KEY as \`0x\${string}\`;
console.log(privateKeyToAddress(key));
`}</Pre>
      </Section>

      <Section title="Confidentialité et outils associés">
        <P>
          La dérivation s&apos;exécute entièrement dans votre navigateur. L&apos;outil
          n&apos;effectue aucune requête réseau, n&apos;enregistre pas la clé et ne recherche
          l&apos;adresse sur aucune chaîne.
        </P>
        <P>
          Pour signer et vérifier des messages avec un compte de test, consultez le{" "}
          <ToolLink id="signature-verifier" locale="fr">
            vérificateur de signature
          </ToolLink>
          . Pour créer une seed phrase de test, utilisez le{" "}
          <ToolLink id="mnemonic-generator" locale="fr">
            générateur de mnémoniques BIP39
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment obtenir une adresse Ethereum à partir d'une clé privée ?",
      answer:
        "Calculez la clé publique secp256k1 de la clé privée, hachez ses 64 octets avec Keccak-256 et gardez les 20 derniers octets. L'outil le fait quand vous collez une clé hex de 64 caractères et cliquez sur Convertir en adresse, et il écrit le résultat au format checksum EIP-55.",
    },
    {
      question: "Puis-je coller ma clé privée dans cet outil sans risque ?",
      answer:
        "L'outil fonctionne dans votre navigateur et n'effectue aucune requête réseau, mais vous ne devez quand même jamais coller une clé qui détient de vrais fonds dans un site web que vous n'avez pas audité. Utilisez ici des clés de test et dérivez les vraies adresses hors ligne avec une bibliothèque, sur une machine de confiance.",
    },
    {
      question: "Pourquoi ma clé privée est-elle rejetée ?",
      answer:
        "L'outil attend exactement 64 caractères hex, avec un préfixe 0x facultatif en minuscules et sans espaces. Une clé entièrement nulle ou une valeur supérieure ou égale à l'ordre de la courbe secp256k1 est aussi rejetée, car ce n'est pas une clé privée valide.",
    },
    {
      question: "Puis-je retrouver la clé privée à partir d'une adresse ?",
      answer:
        "Non. L'adresse est l'aboutissement d'une chaîne d'étapes à sens unique : une multiplication sur courbe elliptique et un hash Keccak-256. Aucune des deux ne peut être inversée en pratique.",
    },
  ],
};
