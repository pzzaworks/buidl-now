import type { ToolGuide } from "@/guides/types";
import {
  C,
  Ext,
  Item,
  List,
  P,
  PageLink,
  Pre,
  Section,
  SubSection,
  Table,
  ToolLink,
} from "@/guides/blocks";

// The input handling and messages below are asserted in
// src/tools/__tests__/ens-resolver-guide.test.tsx. The vitalik.eth address is the
// name's live ENS record, read through the tool's /api/ens route.

export const guide: ToolGuide = {
  heading: "Résolveur de noms ENS",
  features: [
    "Résout un nom ou sous-nom .eth en son adresse Ethereum sur le mainnet",
    "Normalisation du nom selon ENSIP-15 avant la vérification du .eth et la recherche",
    "Erreur claire, avec la raison, pour les noms dont la normalisation échoue",
    "Recherche via l'Universal Resolver, qui gère aussi les sous-noms wildcard",
    "Basculement entre trois endpoints RPC Ethereum publics",
    "URL RPC personnalisée facultative, interrogée directement depuis le navigateur avec CCIP-Read activé",
    "Résultat avec checksum EIP-55 et bouton de copie",
  ],
  body: (
    <>
      <Section title="Résoudre un nom ENS en adresse">
        <P>
          Saisissez un nom comme <C>vitalik.eth</C> dans <strong>Nom ENS</strong> et appuyez sur{" "}
          <strong>Résoudre l&apos;adresse</strong>. L&apos;outil lit l&apos;enregistrement
          d&apos;adresse Ethereum du nom sur le mainnet et l&apos;affiche sous{" "}
          <strong>Adresse Ethereum résolue</strong>, au format checksum EIP-55, prête à copier.
          Pour <C>vitalik.eth</C>, il s&apos;agit de{" "}
          <C>0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045</C>.
        </P>
        <P>
          La réponse est une donnée en direct : c&apos;est l&apos;adresse que le propriétaire du
          nom a définie dans le resolver à cet instant, et il peut la changer à tout moment.
          Résolvez de nouveau le nom juste avant d&apos;envoyer des fonds, et comparez
          l&apos;adresse complète plutôt que les premiers et derniers caractères.
        </P>
        <P>
          L&apos;outil ne fait que la résolution directe : du nom vers l&apos;adresse Ethereum.
          Il ne recherche pas le nom principal d&apos;une adresse (résolution inverse), ni les
          avatars, ni les enregistrements texte, ni les adresses sur d&apos;autres chaînes.
        </P>
      </Section>

      <Section title="Comment fonctionne la résolution ENS">
        <P>
          L&apos;<Ext href="https://docs.ens.domains/">Ethereum Name Service</Ext> stocke les noms
          dans un contrat de registre sur le mainnet Ethereum. Chaque nom pointe vers un contrat
          resolver, et le resolver contient les enregistrements : l&apos;adresse Ethereum, les
          adresses sur d&apos;autres chaînes, les enregistrements texte, etc. Un nom est
          identifié on-chain par son namehash, un keccak256 récursif de ses labels, donc
          l&apos;orthographe exacte de chaque label compte.
        </P>
        <P>
          L&apos;outil utilise <C>getEnsAddress</C> de viem, qui envoie un seul appel à
          l&apos;<Ext href="https://docs.ens.domains/resolvers/universal">ENS Universal Resolver</Ext>.
          Ce contrat trouve le bon resolver pour le nom, y compris le resolver wildcard d&apos;un
          parent (<Ext href="https://docs.ens.domains/ensip/10">ENSIP-10</Ext>) pour les
          sous-noms qui n&apos;ont pas d&apos;entrée propre, et renvoie l&apos;enregistrement
          d&apos;adresse.
        </P>
        <SubSection title="Normalisation des noms (ENSIP-15)">
          <P>
            Avant la recherche, le nom est normalisé selon{" "}
            <Ext href="https://docs.ens.domains/ensip/15">ENSIP-15</Ext>, les mêmes règles que
            celles qu&apos;appliquent l&apos;application ENS et les wallets. La normalisation met
            les lettres en minuscules et ramène les caractères équivalents à une seule forme :{" "}
            <C>Vitalik.eth</C> et <C> vitalik.eth </C> sont donc tous deux résolus comme{" "}
            <C>vitalik.eth</C>, et <C>nick.ETH</C> comme <C>nick.eth</C> ; le suffixe{" "}
            <C>.eth</C> est vérifié après la normalisation. Les noms qui ne peuvent pas être
            normalisés ne peuvent jamais être enregistrés : l&apos;outil les rejette donc sans
            requête réseau et indique pourquoi, par exemple{" "}
            <C>Nom ENS invalide, la normalisation ENSIP-15 échoue : Invalid label &quot;a_b&quot;: underscore allowed only at start</C>
            {" :"}
          </P>
          <Table
            head={["Entrée", "Normalisé", "Pourquoi"]}
            rows={[
              [<C key="i">Vitalik.eth</C>, <C key="n">vitalik.eth</C>, "Les lettres sont mises en minuscules"],
              [<C key="i">nick.ETH</C>, <C key="n">nick.eth</C>, "Le suffixe aussi est mis en minuscules"],
              [<C key="i">_ab.eth</C>, <C key="n">_ab.eth</C>, "Un tiret bas est autorisé au début d'un label"],
              [<C key="i">a_b.eth</C>, "Invalide", <>Ailleurs, il ne l&apos;est pas : <C key="r">underscore allowed only at start</C></>],
              [<C key="i">vitalik..eth</C>, "Invalide", <>Label vide : <C key="r">empty label</C></>],
              [<C key="i">abc def.eth</C>, "Invalide", <>Les espaces ne sont pas autorisés : <C key="r">disallowed character: &quot; &quot; {"{20}"}</C></>],
            ]}
          />
        </SubSection>
        <SubSection title="Noms offchain (CCIP-Read)">
          <P>
            Certains noms gardent leurs enregistrements hors du mainnet : le resolver répond par
            une erreur{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-3668">EIP-3668 (CCIP-Read)</Ext>{" "}
            <C>OffchainLookup</C> qui indique au client quelle URL de passerelle interroger. Les
            noms sous <C>base.eth</C>, par exemple, fonctionnent ainsi. La recherche par défaut
            s&apos;exécute sur un serveur et ne suit pas ces URL de passerelle, donc un tel nom
            échoue avec <strong>Échec de la résolution du nom ENS</strong>. Ajoutez une URL RPC
            personnalisée (voir ci-dessous) pour le résoudre : cette recherche s&apos;exécute dans
            votre navigateur avec CCIP-Read activé.
          </P>
        </SubSection>
      </Section>

      <Section title="Utiliser votre propre endpoint RPC">
        <P>
          Ouvrez <strong>Paramètres avancés</strong> et collez un endpoint du mainnet Ethereum
          dans <strong>URL RPC personnalisée (optionnel)</strong>, par exemple celui de votre
          fournisseur de nœud avec votre clé API. Avec une URL personnalisée, l&apos;outil
          n&apos;utilise plus du tout sa route serveur : votre navigateur envoie la requête
          directement à votre endpoint, suit les recherches de passerelle CCIP-Read et abandonne
          après un délai de 10 secondes et une nouvelle tentative. L&apos;endpoint doit être un
          RPC du mainnet Ethereum, car les noms ENS vivent sur le mainnet ; un endpoint de testnet
          ou de L2 ne les résoudra pas. Votre navigateur doit être autorisé à l&apos;appeler,
          donc un endpoint qui bloque les requêtes cross-origin affiche{" "}
          <strong>Échec de la résolution du nom ENS</strong>.
        </P>
      </Section>

      <Section title="Messages d'erreur et leur signification">
        <Table
          head={["Message", "Cause"]}
          rows={[
            ["Veuillez saisir un nom ENS", "Le champ est vide."],
            [
              "Le nom ENS doit se terminer par .eth",
              <>
                Le nom normalisé ne se termine pas par <C>.eth</C>, par exemple{" "}
                <C>vitalik.com</C> ou simplement <C>vitalik</C>. Les noms DNS comme <C>.com</C> ou{" "}
                <C>.xyz</C> ne sont pas pris en charge. La casse n&apos;a pas d&apos;importance :{" "}
                <C>nick.ETH</C> est accepté.
              </>,
            ],
            [
              "Nom ENS invalide, la normalisation ENSIP-15 échoue : ...",
              "Le nom contient un caractère ou un label qu'ENSIP-15 n'autorise pas ; la raison suit les deux-points. Aucune requête n'est envoyée.",
            ],
            [
              "Le nom ENS est trop long (253 caractères au maximum)",
              "Le nom est plus long que ce qu'autorise un nom DNS. Aucune requête n'est envoyée.",
            ],
            [
              "Nom ENS introuvable ou non enregistré",
              "Le nom n'a pas d'enregistrement d'adresse Ethereum ou n'est pas enregistré.",
            ],
            [
              "Échec de la résolution du nom ENS",
              "Tous les endpoints RPC ont échoué ou expiré, le RPC personnalisé était injoignable, ou le nom nécessite une recherche offchain (CCIP-Read) et aucun RPC personnalisé n'est défini.",
            ],
          ]}
        />
      </Section>

      <Section title="Erreurs courantes">
        <List>
          <Item>
            <strong>Faire confiance à un nom qui ressemble.</strong> La normalisation ramène les
            caractères équivalents à une seule forme, mais elle ne peut pas vous dire que le nom
            qu&apos;on vous a envoyé est celui que vous vouliez. Vérifiez l&apos;orthographe, et
            vérifiez l&apos;adresse résolue auprès d&apos;une source de confiance.
          </Item>
          <Item>
            <strong>Supposer que l&apos;adresse est permanente.</strong> Le propriétaire d&apos;un
            nom, ou de son parent, peut le faire pointer ailleurs, et un nom expiré peut être
            enregistré par quelqu&apos;un d&apos;autre.
          </Item>
          <Item>
            <strong>Confondre l&apos;enregistrement d&apos;adresse avec le propriétaire.</strong>{" "}
            L&apos;adresse vers laquelle un nom est résolu est un enregistrement défini par le
            propriétaire ; ce n&apos;est pas forcément son propre wallet.
          </Item>
          <Item>
            <strong>S&apos;attendre à une résolution inverse.</strong> Qu&apos;un nom soit résolu
            vers une adresse ne signifie pas que cette adresse a défini ce nom comme nom
            principal.
          </Item>
        </List>
      </Section>

      <Section title="Confidentialité : cet outil effectue des requêtes réseau">
        <P>
          Résoudre un nom nécessite des données d&apos;Ethereum : contrairement à la plupart des
          outils Buidl Now!, celui-ci ne s&apos;exécute donc pas uniquement dans votre
          navigateur :
        </P>
        <List>
          <Item>
            <strong>Sans RPC personnalisé</strong>, votre navigateur envoie le nom à une route
            serveur de Buidl Now!, qui interroge des endpoints RPC Ethereum publics (PublicNode,
            1RPC et dRPC, dans cet ordre) jusqu&apos;à ce que l&apos;un d&apos;eux réponde. Ces
            fournisseurs voient le nom dans le cadre d&apos;un <C>eth_call</C>. La route
            n&apos;accepte jamais d&apos;URL RPC provenant de la requête, et elle ne suit pas les
            passerelles CCIP-Read.
          </Item>
          <Item>
            <strong>Avec un RPC personnalisé</strong>, rien ne passe par le serveur de Buidl Now! :
            votre navigateur appelle directement votre endpoint et, pour les noms offchain,
            l&apos;URL de passerelle vers laquelle pointe le resolver du nom. Votre clé API reste
            dans votre navigateur.
          </Item>
        </List>
      </Section>

      <Section title="Résoudre des noms ENS dans du code">
        <P>La recherche de l&apos;outil correspond à l&apos;appel viem standard :</P>
        <Pre label="TypeScript (viem)">{`
import { createPublicClient, http } from "viem";
import { mainnet } from "viem/chains";
import { normalize } from "viem/ens";

const client = createPublicClient({ chain: mainnet, transport: http() });
const address = await client.getEnsAddress({ name: normalize("vitalik.eth") });
// 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045, or null when there is no record
`}</Pre>
        <P>
          Dans ethers v6, <C>provider.resolveName(&quot;vitalik.eth&quot;)</C> renvoie la même
          adresse. Normalisez toujours la saisie de l&apos;utilisateur avant de hacher ou de
          résoudre un nom, sinon le namehash ne correspondra pas à celui du nom enregistré.
        </P>
        <P>
          Pour vérifier une adresse collée, utilisez{" "}
          <ToolLink id="address-checksum" locale="fr">l&apos;outil de checksum d&apos;adresse</ToolLink>.
          Pour vérifier qu&apos;un message signé provient de l&apos;adresse résolue, utilisez le{" "}
          <ToolLink id="signature-verifier" locale="fr">vérificateur de signature</ToolLink>.
          D&apos;autres outils se trouvent dans les{" "}
          <PageLink href="/?category=web3" locale="fr">outils pour développeurs Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment trouver l'adresse Ethereum d'un nom ENS ?",
      answer:
        "Saisissez le nom .eth dans le résolveur et appuyez sur Résoudre l'adresse. L'outil normalise le nom selon ENSIP-15, demande à l'ENS Universal Resolver sur le mainnet Ethereum son enregistrement d'adresse Ethereum et affiche l'adresse avec checksum. Pour vitalik.eth, il s'agit de 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045.",
    },
    {
      question: "Pourquoi mon nom ENS est-il introuvable ?",
      answer:
        "Le nom n'a pas d'enregistrement d'adresse Ethereum ou n'est pas enregistré. Un nom enregistré dont le propriétaire n'a jamais défini d'enregistrement d'adresse est aussi introuvable. Un nom contenant des caractères qui font échouer la normalisation ENSIP-15, comme une espace ou un tiret bas qui n'est pas au début d'un label, reçoit à la place une erreur distincte Nom ENS invalide, avec la raison.",
    },
    {
      question: "Pourquoi base.eth et d'autres noms offchain ne se résolvent-ils pas ?",
      answer:
        "Leurs enregistrements vivent hors du mainnet et sont récupérés via une passerelle CCIP-Read EIP-3668. La recherche serveur par défaut de l'outil ne suit pas les URL de passerelle, alors ajoutez une URL RPC du mainnet Ethereum dans Paramètres avancés : cette recherche s'exécute dans votre navigateur avec CCIP-Read activé.",
    },
    {
      question: "Le résolveur ENS envoie-t-il ma requête à un serveur ?",
      answer:
        "Sans RPC personnalisé, oui : le nom est envoyé à une route serveur de Buidl Now! qui interroge des fournisseurs RPC Ethereum publics. Avec une URL RPC personnalisée, votre navigateur interroge directement cet endpoint et rien ne passe par le serveur de Buidl Now!.",
    },
    {
      question: "L'adresse d'un nom ENS peut-elle changer ?",
      answer:
        "Oui. L'adresse est un enregistrement que le propriétaire du nom peut modifier à tout moment, et un nom expiré peut être enregistré par quelqu'un d'autre. Résolvez de nouveau le nom juste avant d'envoyer des fonds.",
    },
  ],
};
