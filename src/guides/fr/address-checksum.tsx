import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every address, hash and message below is asserted in
// src/tools/__tests__/address-checksum-guide.test.tsx against the tool itself and
// viem. The test vectors come from EIP-55, https://eips.ethereum.org/EIPS/eip-55
const vectors = [
  ["Tout en majuscules", "0x52908400098527886E0F7030069857D2E4169EE7"],
  ["Tout en majuscules", "0x8617E340B3D01FA5F11F306F4090FD50E238070D"],
  ["Tout en minuscules", "0xde709f2102306220921060314715629080e2fb77"],
  ["Tout en minuscules", "0x27b1fdb04752bbc536007a920d24acb045561c26"],
  ["Mixte", "0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed"],
  ["Mixte", "0xfB6916095ca1df60bB79Ce92cE3Ea74c37c5d359"],
  ["Mixte", "0xdbF03B407c01E7cD3CBea99509d93f8DDDC8C6FB"],
  ["Mixte", "0xD1220A0cf47c7B9Be7A2E6BA89F429762e7b9aDb"],
].map(([kind, address]) => [kind, <C key="a">{address}</C>]);

export const guide: ToolGuide = {
  heading: "Convertisseur de checksum d'adresse EIP-55",
  features: [
    "Convertit toute adresse Ethereum valide en sa forme checksum EIP-55 en casse mixte",
    "Indique si l'adresse collée avait déjà un checksum correct",
    "Signale une adresse en casse mixte dont le checksum est faux, signe d'une faute de frappe",
    "Accepte les saisies en minuscules, en majuscules et en casse mixte, en supprimant les espaces autour",
    "Rejette toute saisie qui n'est pas 0x suivi de 40 caractères hex",
    "Bouton de copie sur le résultat avec checksum",
    "S'exécute dans le navigateur avec getAddress de viem, sans requête réseau",
  ],
  body: (
    <>
      <Section title="Appliquer le checksum à une adresse Ethereum">
        <P>
          Collez une adresse dans <strong>Adresse Ethereum</strong> et cliquez sur{" "}
          <strong>Convertir en checksum</strong>. L&apos;outil répond par l&apos;un de ces quatre
          messages :
        </P>
        <List>
          <Item>
            <strong>Déjà au format checksum correct (EIP-55)</strong> : ce que vous avez collé est
            exactement la forme avec checksum, caractère pour caractère.
          </Item>
          <Item>
            <strong>Converti au format checksum (EIP-55)</strong> : vous avez collé une adresse
            entièrement en minuscules ou en majuscules, qui ne porte aucun checksum. La forme avec
            checksum apparaît dans <strong>Adresse checksum (EIP-55)</strong> avec un bouton de
            copie.
          </Item>
          <Item>
            <strong>Somme de contrôle invalide : la casse ne correspond pas à EIP-55</strong> :
            vous avez collé une adresse en casse mixte, mais sa casse ne correspond pas à la forme
            EIP-55. L&apos;outil affiche tout de même la forme EIP-55 des caractères saisis, avec
            un avertissement vous invitant à confirmer l&apos;adresse avant de l&apos;utiliser.
          </Item>
          <Item>
            <strong>Adresse Ethereum invalide</strong> : la saisie n&apos;est pas <C>0x</C> suivi
            d&apos;exactement 40 caractères hex.
          </Item>
        </List>
        <P>
          Les espaces et sauts de ligne autour de l&apos;adresse sont supprimés. En dehors de
          cela, la saisie doit être un <C>0x</C> en minuscules suivi des 40 caractères hex : un
          préfixe manquant, un <C>0X</C> majuscule, une adresse tronquée ou un nom ENS comme{" "}
          <C>vitalik.eth</C> donnent tous <strong>Adresse Ethereum invalide</strong>. Modifier le
          champ efface le résultat précédent, et <strong>Réinitialiser</strong> vide tout.
        </P>
      </Section>

      <Section title="Lire le résultat : absence de checksum ou checksum erroné">
        <P>
          Les trois saisies ci-dessous représentent les mêmes 20 octets, et chacune affiche{" "}
          <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C> comme forme EIP-55. C&apos;est le
          message qui les distingue :
        </P>
        <Table
          head={["Saisie", "Message"]}
          rows={[
            [<C key="i">0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed</C>, "Converti au format checksum (EIP-55)"],
            [<C key="i">0x5AAEB6053F3E94C9B9A09F33669435E7EF1BEAED</C>, "Converti au format checksum (EIP-55)"],
            [<C key="i">0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAeD</C>, "Somme de contrôle invalide : la casse ne correspond pas à EIP-55"],
          ]}
        />
        <P>
          Les deux premières ne portent aucun checksum, leur conversion est donc le cas normal.
          Selon EIP-55, elles sont valides, simplement non protégées. La troisième est en casse
          mixte avec sa dernière lettre inversée, exactement ce qu&apos;un checksum doit
          détecter : l&apos;adresse contient peut-être une faute de frappe, ou elle a été modifiée
          à la main. N&apos;y envoyez pas de fonds avant de l&apos;avoir confirmée auprès de la
          source d&apos;origine, et ne copiez pas la forme EIP-55 affichée sous l&apos;avertissement
          comme correction, puisqu&apos;elle ne fait que recalculer la casse des caractères saisis.
        </P>
      </Section>

      <Section title="Fonctionnement d'EIP-55">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-55">EIP-55</Ext> cache un checksum dans la
          casse des lettres de l&apos;adresse hex, de sorte que l&apos;adresse garde la même
          longueur et reste compatible avec les logiciels qui ignorent la casse :
        </P>
        <List ordered>
          <Item>Écrivez les 40 caractères hex en minuscules, sans le <C>0x</C>.</Item>
          <Item>Hachez ce texte (les caractères ASCII, pas les 20 octets) avec Keccak-256.</Item>
          <Item>
            Pour chaque position, si le caractère de l&apos;adresse est une lettre de <C>a</C> à{" "}
            <C>f</C> et que le nibble du hash à la même position vaut 8 ou plus, écrivez la lettre
            en majuscule. Les chiffres ne changent jamais.
          </Item>
        </List>
        <P>
          Pour le vecteur de test de l&apos;EIP <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C> :
        </P>
        <Pre label="10 premiers caractères">{`
lowercase   5 a a e b 6 0 5 3 f ...
hash nibble d 3 8 5 6 5 0 c e 8 ...   keccak256 = 0xd385650ce8fd...
result      5 a A e b 6 0 5 3 F ...
`}</Pre>
        <P>
          Une adresse compte en moyenne 15 lettres, donc 15 bits de contrôle. L&apos;EIP estime à
          0,0247 % la probabilité qu&apos;une adresse mal saisie passe quand même la vérification.
          Comme seules les lettres portent le contrôle, une adresse dont le hash donne par hasard
          des lettres toutes en minuscules ou toutes en majuscules a tout de même un checksum
          correct ; les propres vecteurs de l&apos;EIP incluent de tels cas, et l&apos;outil les
          signale tous comme ayant déjà un checksum :
        </P>
        <Table head={["Type", "Vecteur de test EIP-55"]} rows={vectors} />
      </Section>

      <Section title="Erreurs fréquentes">
        <List>
          <Item>
            <strong>Considérer les minuscules comme une erreur.</strong> Une adresse entièrement en
            minuscules est valide ; elle n&apos;a simplement aucun checksum pour la protéger. La
            convertir ajoute cette protection pour la prochaine personne qui la copiera.
          </Item>
          <Item>
            <strong>Croire que la casse fait partie de l&apos;adresse.</strong> Le checksum ne
            change rien on-chain. <C>0x5aaeb6...</C> et <C>0x5aAeb6...</C> sont le même compte.
          </Item>
          <Item>
            <strong>Coller une adresse codée en dur dans Solidity.</strong> Le compilateur rejette
            un littéral d&apos;adresse qui n&apos;est pas au format checksum, convertissez-le donc
            ici d&apos;abord.
          </Item>
          <Item>
            <strong>Utiliser le mauvais appel de bibliothèque pour valider.</strong> Dans viem,{" "}
            <C>isAddress</C> est strict par défaut et renvoie false pour un checksum en casse mixte
            erroné, tandis que <C>getAddress</C> renvoie silencieusement la forme corrigée. Cet
            outil compare votre saisie avec <C>getAddress</C> et signale plutôt la différence.
            Dans ethers v6, <C>getAddress</C> lève une exception pour une saisie en casse mixte
            avec un checksum erroné.
          </Item>
          <Item>
            <strong>Checksums propres à une chaîne.</strong> Quelques réseaux utilisent{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1191">EIP-1191</Ext>, qui intègre le
            chain id dans le hash. Cet outil calcule uniquement l&apos;EIP-55 standard.
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { getAddress, isAddress } from "viem";

isAddress("0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAeD"); // false: bad checksum
getAddress("0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed");
// "0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed"
`}</Pre>
      </Section>

      <Section title="Confidentialité et outils associés">
        <P>
          La conversion s&apos;exécute dans votre navigateur avec <C>getAddress</C> de viem.
          L&apos;outil n&apos;envoie aucune requête réseau et ne conserve pas ce que vous collez,
          il ne vérifie donc jamais si une adresse existe ou détient des fonds.
        </P>
        <P>
          Pour calculer vous-même le hash Keccak-256, utilisez l&apos;outil{" "}
          <ToolLink id="keccak-hash" locale="fr">
            hash Keccak-256
          </ToolLink>
          . Pour obtenir l&apos;adresse qui correspond à une clé, utilisez{" "}
          <ToolLink id="private-key-to-address" locale="fr">
            clé privée vers adresse
          </ToolLink> ; pour convertir un nom ENS en adresse, utilisez le{" "}
          <ToolLink id="ens-resolver" locale="fr">
            résolveur ENS
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Qu'est-ce qu'une adresse avec checksum EIP-55 ?",
      answer:
        "C'est une adresse Ethereum écrite en casse mixte, où la casse de chaque lettre encode un checksum. Une lettre est en majuscule lorsque le nibble correspondant du hash Keccak-256 de l'adresse en minuscules vaut 8 ou plus. Les wallets l'utilisent pour détecter les fautes de frappe avant un transfert.",
    },
    {
      question: "Comment vérifier si une adresse Ethereum a un checksum valide ?",
      answer:
        "Collez-la dans l'outil et cliquez sur Convertir en checksum. «  Déjà au format checksum correct » signifie que la casse est bonne. «  Somme de contrôle invalide » signifie qu'une adresse en casse mixte a une casse erronée, confirmez-la donc auprès de sa source. «  Converti au format checksum » signifie que la saisie était entièrement en minuscules ou en majuscules et n'avait aucun checksum à vérifier.",
    },
    {
      question: "Une adresse Ethereum en minuscules est-elle valide ?",
      answer:
        "Oui. Les formes en minuscules et avec checksum désignent le même compte. Les minuscules ne portent simplement aucun checksum, donc une faute de frappe n'y est pas détectable. L'outil la convertit en forme avec checksum.",
    },
    {
      question: "Pourquoi mon adresse est-elle indiquée comme invalide ?",
      answer:
        "L'outil exige un préfixe 0x en minuscules suivi d'exactement 40 caractères hex. Les espaces autour de l'adresse sont supprimés, mais un préfixe manquant ou en majuscules 0X, une adresse raccourcie ou un nom ENS sont rejetés.",
    },
  ],
};
