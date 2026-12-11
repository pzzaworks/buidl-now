import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every message, signature, hash and address below is asserted in
// src/tools/__tests__/signature-verifier-guide.test.tsx against the tool and viem.
// The signatures come from the demo private key 1, a trivially guessable key that
// must never hold funds.
const signature =
  "0x354908c96f41d48ce7dfd52a7befccd1e9ec675d68c8ca07e0dd0f682d698b3227e14e5f33acdd60c6862f9a939209250ce07a010b6f1b18ec290741a74380261b";
const signer = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";

export const guide: ToolGuide = {
  heading: "Vérificateur de signature Ethereum (personal_sign)",
  features: [
    "Retrouve l'adresse du signataire d'une signature de message EIP-191 personal_sign",
    "Comparaison facultative avec une adresse de signataire attendue",
    "Accepte les signatures de 65 octets avec v à 27/28 ou 0/1, et les signatures compactes EIP-2098 de 64 octets",
    "Messages d'erreur clairs pour les signatures mal formées et les adresses attendues invalides",
    "Messages multilignes, comme un texte Sign-In with Ethereum",
    "Fonctionne dans le navigateur avec recoverMessageAddress de viem, sans requête réseau",
  ],
  body: (
    <>
      <Section title="Vérifier un message signé">
        <P>
          Collez le texte exact qui a été signé dans <strong>Message original</strong> et la
          signature dans <strong>Signature (65 ou 64 octets en hex)</strong>, puis cliquez sur{" "}
          <strong>Vérifier la signature</strong>. L&apos;outil retrouve l&apos;adresse qui a
          produit la signature et l&apos;affiche dans{" "}
          <strong>Adresse du signataire récupérée</strong>.
        </P>
        <P>
          Si vous remplissez aussi{" "}
          <strong>Adresse du signataire attendue (facultatif)</strong>, l&apos;outil vérifie
          qu&apos;il s&apos;agit d&apos;une adresse valide, compare les deux sans tenir compte de
          la casse, et affiche{" "}
          <strong>La signature correspond à l&apos;adresse attendue</strong> ou{" "}
          <strong>La signature ne correspond pas à l&apos;adresse attendue</strong>. Les résultats
          ne changent que lorsque vous cliquez à nouveau sur le bouton ;{" "}
          <strong>Réinitialiser</strong> vide tous les champs.
        </P>
        <P>
          Essayez avec une signature produite par la clé privée de démonstration{" "}
          <C>0x0000000000000000000000000000000000000000000000000000000000000001</C>. C&apos;est
          une clé de démonstration triviale à deviner, avec laquelle n&apos;importe qui peut
          signer, donc son adresse ne doit jamais détenir de fonds :
        </P>
        <Pre label="Exemple">{`
Message    Hello, Ethereum!
Signature  ${signature}
Recovered  ${signer}
`}</Pre>
      </Section>

      <Section title="Ce qui est signé : EIP-191 personal_sign">
        <P>
          L&apos;outil vérifie les signatures produites avec <C>personal_sign</C> (dans viem,{" "}
          <C>signMessage</C> ; dans ethers, <C>signer.signMessage</C>). Elles suivent la version{" "}
          <C>0x45</C> d&apos;<Ext href="https://eips.ethereum.org/EIPS/eip-191">EIP-191</Ext> :
          le wallet ne signe pas directement votre texte, mais le hash Keccak-256 d&apos;une
          version préfixée de celui-ci.
        </P>
        <Pre label="EIP-191 version 0x45">{`
hash = keccak256("\\x19Ethereum Signed Message:\\n" + len(message) + message)

"Hello, Ethereum!" is 16 bytes, so the wallet hashes
"\\x19Ethereum Signed Message:\\n16Hello, Ethereum!"
= 0x5b001f2ad81fe86899545b51f8ecd1ca08674437d5c4748e1b70ba5dcf85ed86
`}</Pre>
        <P>
          La longueur est le nombre d&apos;octets UTF-8, écrit en décimal. Le préfixe empêche
          qu&apos;un message signé puisse jamais être une transaction valide. À partir du hash et
          de la signature, la récupération ECDSA sur{" "}
          <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext> donne la clé publique, et
          à partir de celle-ci l&apos;adresse.
        </P>
        <SubSection title="La récupération renvoie toujours une adresse">
          <P>
            La récupération ECDSA n&apos;échoue pas quand le message est faux ; elle renvoie une
            autre adresse. Un espace final ou une lettre minuscule suffit :
          </P>
          <Table
            head={["Message", "Adresse retrouvée"]}
            rows={[
              [<C key="m">Hello, Ethereum!</C>, <C key="a">{signer}</C>],
              [
                <span key="m">
                  <C>Hello, Ethereum! </C> (espace final)
                </span>,
                <C key="a">0x25C6C2A50462F648F52bc009474461E52426076c</C>,
              ],
              [<C key="m">Hello, ethereum!</C>, <C key="a">0x569947D1d6f2EF93fEb899AcF9EC4FBf27e3d41e</C>],
            ]}
          />
          <P>
            Une adresse retrouvée ne prouve donc rien à elle seule. Remplissez toujours
            l&apos;adresse attendue, ou comparez vous-même le résultat avec le compte que vous
            attendez.
          </P>
        </SubSection>
      </Section>

      <Section title="Formats acceptés et messages d'erreur">
        <List>
          <Item>
            <strong>Signature :</strong> 65 octets sous forme de 130 caractères hex, r puis s puis
            v. v peut valoir 27/28 (<C>1b</C>/<C>1c</C>) ou 0/1. Une signature high-s est
            acceptée et retrouve le même signataire, même si beaucoup de contrats la rejettent.
            Le préfixe <C>0x</C> est facultatif et les espaces ou sauts de ligne autour de la
            signature sont ignorés.
          </Item>
          <Item>
            <strong>Signatures compactes :</strong> 64 octets (128 caractères hex) sont lus comme
            une signature compacte{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-2098">EIP-2098</Ext>, r suivi de{" "}
            <C>yParityAndS</C>, où le bit de poids fort du second mot est la parité y. Sous
            l&apos;adresse retrouvée, l&apos;outil indique{" "}
            <C>Lue comme signature compacte EIP-2098 de 64 octets : la parité Y provient du bit de
            poids fort des 32 octets suivants.</C> <C>Hello World!</C> signé par la clé de démonstration a
            pour forme compacte{" "}
            <C>0x7b994b87f3ce1d0be4082d5303642836b33df8ffcd3e112342792f99a1dd05c4d6bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157</C>{" "}
            et retrouve <C>{signer}</C>.
          </Item>
          <Item>
            <strong>Adresse attendue :</strong> doit être une adresse valide. Les minuscules
            fonctionnent, mais une adresse en casse mixte avec un checksum EIP-55 cassé, ou tout
            autre texte invalide, est rejetée avec{" "}
            <C>
              {"L'adresse du signataire attendu n'est pas une adresse valide. Utilisez 0x suivi de 40 caractères hex ; en casse mixte, le checksum EIP-55 doit être correct."}
            </C>
          </Item>
        </List>
        <P>Tout le reste affiche une erreur au lieu d&apos;un résultat :</P>
        <Table
          head={["Entrée", "Erreur"]}
          rows={[
            ["Message vide", <C key="e">Saisissez le message qui a été signé.</C>],
            ["Signature vide", <C key="e">Saisissez la signature.</C>],
            [<C key="i">0x1234zz</C>, <C key="e">{"La signature n'est pas une chaîne hexadécimale."}</C>],
            [
              <C key="i">0x1234</C>,
              <C key="e">
                La signature doit faire 65 octets (130 caractères hex) ou être une signature
                compacte EIP-2098 de 64 octets (128 caractères hex), mais elle contient 4
                caractères hex.
              </C>,
            ],
            [
              "v = 37 (une valeur de transaction EIP-155)",
              <C key="e">Valeur v non prise en charge 37 : une signature de message utilise 27 ou 28 (ou 0 ou 1).</C>,
            ],
            [
              "r ou s hors de l'ordre de la courbe",
              <span key="e">
                <C>Impossible de retrouver un signataire :</C> suivi de la raison
              </span>,
            ],
          ]}
        />
        <P>
          Pour examiner les parties d&apos;une signature, le{" "}
          <ToolLink id="ecdsa-signature" locale="fr">analyseur de signature ECDSA</ToolLink> la
          découpe en r, s et v.
        </P>
        <SubSection title="Les messages sont toujours du texte">
          <P>
            Le champ du message est hashé comme du texte UTF-8, octet par octet, sauts de ligne
            compris. Un message comme <C>0x1234</C> correspond à ces six caractères, pas à deux
            octets. Si l&apos;app a signé des octets bruts (le{" "}
            <C>signMessage({"{ message: { raw } }"})</C> de viem), l&apos;outil retrouve une autre
            adresse : pour les octets <C>0x1234</C> signés par la clé de démonstration, il
            affiche <C>0x5D745e956Aa13B04AFdF1C385d720dBC0363AEde</C>.
          </P>
        </SubSection>
      </Section>

      <Section title="Ce que cet outil ne vérifie pas">
        <List>
          <Item>
            <strong>Les données typées EIP-712</strong> (<C>eth_signTypedData_v4</C>, permits,
            ordres). Le hash est construit différemment ; calculez-le avec le{" "}
            <ToolLink id="eip712-hasher" locale="fr">calculateur de hash EIP-712</ToolLink>.
          </Item>
          <Item>
            <strong>Les signatures sur un hash brut de 32 octets</strong> sans le préfixe EIP-191.
          </Item>
          <Item>
            <strong>Les wallets smart contract</strong> comme Safe. Ils sont vérifiés on-chain
            avec <Ext href="https://eips.ethereum.org/EIPS/eip-1271">EIP-1271</Ext>{" "}
            <C>isValidSignature</C>, ce qui nécessite un appel RPC. Cet outil fonctionne hors
            ligne, donc la signature d&apos;un wallet de contrat ne se résoudra pas vers
            l&apos;adresse du wallet.
          </Item>
          <Item>
            <strong>Les règles de Sign-In with Ethereum.</strong> Un message SIWE est un simple
            texte <C>personal_sign</C>, donc l&apos;outil peut retrouver son signataire si vous
            collez le message entier avec ses sauts de ligne, mais il ne vérifie ni le domaine,
            ni le nonce, ni l&apos;expiration.
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { recoverMessageAddress, verifyMessage } from "viem";

const signer = await recoverMessageAddress({ message, signature });
const ok = await verifyMessage({ address, message, signature }); // EOA only
`}</Pre>
      </Section>

      <Section title="Confidentialité">
        <P>
          La récupération s&apos;exécute dans votre navigateur avec le{" "}
          <C>recoverMessageAddress</C> de viem. L&apos;outil n&apos;effectue aucune requête
          réseau et ne stocke rien. Une signature révèle la clé publique du signataire mais pas
          sa clé privée, donc en vérifier une ici n&apos;expose rien de secret.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment vérifier un message signé Ethereum ?",
      answer:
        "Collez le message exact et la signature de 65 octets (ou une signature compacte EIP-2098 de 64 octets), ajoutez l'adresse attendue, puis cliquez sur Vérifier la signature. L'outil retrouve le signataire à partir du hash EIP-191 personal_sign et vous indique s'il correspond à l'adresse attendue.",
    },
    {
      question: "Pourquoi l'adresse retrouvée ne correspond-elle pas ?",
      answer:
        "Le plus souvent, le message diffère d'un caractère, d'un espace ou d'un saut de ligne, ce qui fait renvoyer une autre adresse à la récupération. D'autres causes possibles : une signature sur des données typées EIP-712 ou sur des octets bruts, ou un wallet smart contract, aucun de ces cas n'étant vérifié par cet outil.",
    },
    {
      question: "Quels formats de signature le vérificateur accepte-t-il ?",
      answer:
        "Une signature r, s, v de 65 octets avec v valant 27, 28, 0 ou 1, ou une signature compacte EIP-2098 de 64 octets. Le préfixe 0x est facultatif et les espaces autour sont ignorés. Toute autre longueur, un caractère non hex ou une autre valeur de v affiche une erreur qui indique le problème.",
    },
    {
      question: "Cet outil peut-il vérifier des signatures EIP-712 ou de wallets smart contract ?",
      answer:
        "Non. Il ne gère que les signatures personal_sign (EIP-191) de comptes ordinaires. Les données typées utilisent un autre hash, et les wallets de contrat sont vérifiés on-chain via EIP-1271.",
    },
  ],
};
