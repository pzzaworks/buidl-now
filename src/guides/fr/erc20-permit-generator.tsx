import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every hash and error message below comes from src/lib/web3/permit.ts and is asserted in
// src/tools/__tests__/erc20-permit-generator-guide.test.tsx. The USDC domain separator
// equals DOMAIN_SEPARATOR() of USDC on Ethereum mainnet.

export const guide: ToolGuide = {
  heading: "Générateur de données typées pour permit ERC-20 (EIP-2612)",
  features: [
    "Construit les données typées Permit EIP-2612 au format JSON eth_signTypedData_v4",
    "Calcule le séparateur de domaine, le hash de struct Permit et le digest EIP-712",
    "Valide les adresses (avec checksum EIP-55), les valeurs uint256 et le chain ID champ par champ",
    "Exemple USDC sur Ethereum en un clic",
    "Fixe la date limite à 24 heures à partir de maintenant",
    "Snippet viem qui signe dans un wallet et appelle permit()",
    "Ne demande jamais de clé privée",
  ],
  body: (
    <>
      <Section title="Construire un permit à signer">
        <P>
          Renseignez le domaine du token (<strong>Nom du token</strong>, <strong>Version</strong>,{" "}
          <strong>Chain ID</strong>,{" "}
          <strong>Adresse du contrat de token (verifyingContract)</strong>) et
          l&apos;approbation (<strong>Adresse du propriétaire</strong>,{" "}
          <strong>Adresse du dépensier</strong>, <strong>Valeur (unités brutes)</strong>,{" "}
          <strong>Nonce</strong>, <strong>Date limite (secondes Unix)</strong>), puis appuyez sur{" "}
          <strong>Construire les données typées et le digest</strong>.{" "}
          <strong>Charger l&apos;exemple USDC</strong> remplit les champs avec USDC sur Ethereum
          et une approbation vers Permit2 d&apos;Uniswap, puis lance immédiatement la
          construction.
        </P>
        <P>L&apos;outil renvoie :</P>
        <List>
          <Item>
            <strong>Digest EIP-712 (ce que signe le propriétaire)</strong>, la valeur de 32 octets
            que signe un wallet ;
          </Item>
          <Item>
            <strong>Séparateur de domaine</strong>, à comparer avec le{" "}
            <C>DOMAIN_SEPARATOR()</C> du token ;
          </Item>
          <Item>
            <strong>Hash de la structure Permit</strong>, le hash de l&apos;approbation
            elle-même ;
          </Item>
          <Item>
            <strong>Données typées (JSON eth_signTypedData_v4)</strong>, prêtes pour une requête
            de wallet ;
          </Item>
          <Item>
            un snippet viem qui demande à un wallet connecté de signer, puis appelle{" "}
            <C>permit()</C>.
          </Item>
        </List>
        <P>
          L&apos;outil ne signe rien et n&apos;a aucun champ de clé privée. Le propriétaire signe
          les données typées dans son propre wallet, et le snippet découpe la signature en{" "}
          <C>v</C>, <C>r</C> et <C>s</C> pour l&apos;appel au contrat.
        </P>
      </Section>

      <Section title="Comment fonctionnent les permits EIP-2612">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-2612">EIP-2612</Ext> ajoute{" "}
          <C>permit(owner, spender, value, deadline, v, r, s)</C> à ERC-20. Au lieu d&apos;envoyer
          une transaction <C>approve</C>, le propriétaire signe un message{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-712">EIP-712</Ext>, que n&apos;importe qui
          peut soumettre. Le token reconstruit le digest, retrouve le signataire, vérifie qu&apos;il
          s&apos;agit du propriétaire, vérifie la date limite, consomme le nonce et définit
          l&apos;allowance. Le digest est :
        </P>
        <Pre label="Digest EIP-2612">{`
digest = keccak256(0x1901 || DOMAIN_SEPARATOR || hashStruct(Permit))

Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)
EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)
`}</Pre>
        <P>
          Pour <strong>Charger l&apos;exemple USDC</strong> (nom <C>USD Coin</C>, version{" "}
          <C>2</C>, chaîne 1, propriétaire <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>,
          dépensier <C>0x000000000022D473030F116dDEE9F6B43aC78BA3</C>, valeur{" "}
          <C>1000000000</C> (1 000 USDC), nonce 0, date limite <C>1893456000</C>), l&apos;outil
          affiche :
        </P>
        <Table
          caption="Hashs de l'exemple USDC"
          head={["Sortie", "Valeur"]}
          rows={[
            ["Hash du type Permit", <C key="v">0x6e71edae12b1b97f4d1f60370fef10105fa2faae0126114a169c64845d6126c9</C>],
            ["Séparateur de domaine", <C key="v">0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335</C>],
            ["Hash de la structure Permit", <C key="v">0x46764ace6c21974e5d7e3130aeeb83ec9985cc0754c64accc42a5a4707e9f73d</C>],
            ["Digest EIP-712", <C key="v">0xd0a23d61376c7d0d7dce4b2ae9a7199ca61d79cd8493daaaea5c7e366e66f830</C>],
          ]}
        />
        <P>
          Le séparateur de domaine est la valeur que renvoie le propre <C>DOMAIN_SEPARATOR()</C>{" "}
          d&apos;USDC sur le mainnet Ethereum. Pour voir chaque étape EIP-712 pour n&apos;importe
          quel struct, utilisez le{" "}
          <ToolLink id="eip712-hasher" locale="fr">hacheur EIP-712</ToolLink>.
        </P>
      </Section>

      <Section title="Obtenir un domaine parfaitement exact">
        <P>
          Le nom et la version sont hachés octet par octet, et l&apos;outil ne les nettoie pas des
          espaces. Un seul caractère erroné donne un séparateur de domaine différent, la
          signature renvoie vers une autre adresse et <C>permit()</C> revert. Avec
          l&apos;exemple USDC :
        </P>
        <Table
          caption="Séparateurs de domaine pour des valeurs de domaine USDC erronées"
          head={["Modification", "Séparateur de domaine"]}
          rows={[
            ["Correct (USD Coin, 2, chaîne 1)", <C key="v">0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335</C>],
            ["Version 1 au lieu de 2", <C key="v">0x53af746ecdec49e555bd241cdef7a4e3f4012770364b774a3f9b60cc4ae63717</C>],
            ["Nom USDC au lieu de USD Coin", <C key="v">0xe6984e982685c9d14478427463a34399d82bb28b963be70b7da59d2d666963f5</C>],
            ["Chain ID 8453 au lieu de 1", <C key="v">0x482341c5e8fa836a1bebe0ca8233192058cfaf2d09db7b338f9a268b29180a11</C>],
          ]}
        />
        <P>
          Lisez les valeurs depuis le contrat, pas depuis une liste de tokens : <C>name()</C>,{" "}
          <C>version()</C> quand le token l&apos;a, ou <C>eip712Domain()</C> d&apos;
          <Ext href="https://eips.ethereum.org/EIPS/eip-5267">EIP-5267</Ext>, que les tokens
          OpenZeppelin récents implémentent. La plupart des tokens <C>ERC20Permit</C>{" "}
          d&apos;OpenZeppelin utilisent la version <C>1</C> ; USDC utilise <C>2</C>. Si le
          Séparateur de domaine de l&apos;outil correspond au <C>DOMAIN_SEPARATOR()</C> du token,
          le domaine est correct.
        </P>
      </Section>

      <Section title="Règles des champs et messages d'erreur">
        <List>
          <Item>
            <strong>Valeur</strong> s&apos;exprime dans la plus petite unité du token : 1 USDC
            (6 décimales) vaut <C>1000000</C>. Convertissez les montants lisibles avec le{" "}
            <ToolLink id="token-decimals-converter" locale="fr">
              convertisseur de décimales de token
            </ToolLink>
            . Le maximum,{" "}
            <C>115792089237316195423570985008687907853269984665640564039457584007913129639935</C>{" "}
            (2^256 - 1), correspond à une approbation illimitée.
          </Item>
          <Item>
            <strong>Nonce</strong> doit être égal à <C>nonces(owner)</C> sur le token à cet
            instant. Chaque permit réussi l&apos;incrémente, donc une signature avec un ancien
            nonce ne fonctionne plus.
          </Item>
          <Item>
            <strong>Date limite</strong> est un temps Unix en secondes ;{" "}
            <strong>Fixer à 24 heures à partir de maintenant</strong> en remplit une. Une valeur
            en millisecondes est acceptée, mais désigne une date très lointaine. Vérifiez-la avec
            le <ToolLink id="epoch-converter" locale="fr">convertisseur epoch</ToolLink>.
          </Item>
          <Item>
            <strong>Les adresses</strong> peuvent être en minuscules, auquel cas l&apos;outil
            applique le checksum, ou en casse mixte avec un checksum EIP-55 valide. Un checksum
            erroné est rejeté.
          </Item>
        </List>
        <P>Chaque erreur nomme le champ, par exemple :</P>
        <Pre label="Messages d'erreur">{`
Spender Address: enter a valid address (0x followed by 40 hex digits, with a correct checksum if mixed case).
Value (raw units): enter a whole number from 0 to 2^256 - 1.
Chain ID: enter a positive whole number, such as 1 for Ethereum.
`}</Pre>
      </Section>

      <Section title="Tokens qui ne suivent pas EIP-2612">
        <P>
          Tous les ERC-20 n&apos;ont pas de <C>permit</C>, et certains utilisent un autre
          message. DAI sur le mainnet Ethereum signe{" "}
          <C>Permit(holder, spender, nonce, expiry, allowed)</C>, et le domaine d&apos;UNI
          n&apos;a pas de champ version. Cet outil ne construit ni l&apos;un ni l&apos;autre. Pour
          les tokens sans permit, Permit2 d&apos;Uniswap nécessite un approve ordinaire vers le
          contrat Permit2, puis utilise ses propres messages signés. Consultez le code source du
          token avant de compter sur un permit.
        </P>
      </Section>

      <Section title="Confidentialité et sécurité">
        <P>
          Tout est calculé dans votre navigateur ; l&apos;outil n&apos;effectue aucune requête
          réseau et ne lit rien sur la chaîne. Cela signifie aussi qu&apos;il ne peut pas
          vérifier le nonce ni le domaine à votre place : comparez-les vous-même avec le
          contrat.
        </P>
        <P>
          Une signature de permit est aussi puissante qu&apos;une transaction approve, et elle ne
          coûte rien au propriétaire, ce qui en fait une cible courante de phishing. Avant de
          signer, vérifiez le dépensier, la valeur et la date limite dans la fenêtre du wallet.
          Pour inspecter une signature après coup,{" "}
          <ToolLink id="ecdsa-signature" locale="fr">séparez-la en r, s et v</ToolLink> ou{" "}
          <ToolLink id="signature-verifier" locale="fr">vérifiez qui l&apos;a signée</ToolLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Que contient une signature de permit EIP-2612 ?",
      answer:
        "Le propriétaire signe le digest EIP-712 de Permit(owner, spender, value, nonce, deadline) dans le domaine du token : son nom, sa version, son chain ID et son adresse. La fonction permit du token reconstruit ce digest, retrouve le signataire et définit l'allowance si le signataire est le propriétaire, si le nonce correspond et si la date limite n'est pas dépassée.",
    },
    {
      question: "Pourquoi permit() revert-il avec une signature invalide ?",
      answer:
        "Le plus souvent, le domaine ou le nonce est incorrect. Comparez le Séparateur de domaine de l'outil avec le DOMAIN_SEPARATOR() du token ; s'ils diffèrent, le nom, la version, le chain ID ou l'adresse du token est faux. Vérifiez ensuite que le nonce est égal à nonces(owner) et que la date limite est toujours dans le futur.",
    },
    {
      question: "Quelle version USDC utilise-t-il pour permit ?",
      answer:
        "USDC sur Ethereum utilise le nom USD Coin et la version 2. Avec le chain ID 1 et l'adresse d'USDC, cela donne le séparateur de domaine 0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335, la même valeur que renvoie le DOMAIN_SEPARATOR() d'USDC.",
    },
    {
      question: "Cet outil a-t-il besoin de ma clé privée ?",
      answer:
        "Non. Il construit uniquement les données typées et le digest. Le propriétaire signe dans son propre wallet avec eth_signTypedData_v4, et le snippet viem fourni montre comment demander cette signature et soumettre permit().",
    },
    {
      question: "Puis-je l'utiliser pour les permits DAI ?",
      answer:
        "Pas pour DAI sur le mainnet Ethereum. Il utilise un permit plus ancien avec holder, spender, nonce, expiry et un booléen allowed, donc les données typées et le digest diffèrent d'EIP-2612.",
    },
  ],
};
