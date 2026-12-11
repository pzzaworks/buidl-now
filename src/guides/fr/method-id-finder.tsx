import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// The accepted inputs, error messages, search URL, selectors and decoded values
// below are asserted in src/tools/__tests__/method-id-finder-guide.test.tsx against
// the real MethodIdFinderTool, FunctionSelectorTool and AbiEncoderTool components.

export const guide: ToolGuide = {
  heading: "Recherche de method ID : du sélecteur de 4 octets à la signature de fonction",
  features: [
    "Recherche un method ID de 4 octets sur 4byte.directory dans un nouvel onglet",
    "Accepte l'ID avec ou sans préfixe 0x ou 0X, en majuscules comme en minuscules",
    "Vérifie que l'ID fait exactement 8 caractères hex avant de lancer la recherche",
    "Recherches d'exemple en un clic pour transfer, approve et transferFrom d'ERC-20",
  ],
  body: (
    <>
      <Section title="Rechercher un method ID de 4 octets">
        <P>
          Collez le method ID dans le champ <strong>Method ID (4 octets)</strong> et cliquez sur{" "}
          <strong>Rechercher sur 4byte.directory</strong>. Un nouvel onglet du navigateur ouvre la
          recherche <Ext href="https://www.4byte.directory/">4byte.directory</Ext> pour cet ID,
          qui liste les signatures de fonctions que des utilisateurs ont enregistrées pour lui.
          L&apos;outil ne récupère ni n&apos;affiche lui-même les résultats ; ils se trouvent sur
          la page qui s&apos;ouvre.
        </P>
        <P>
          L&apos;ID peut être écrit avec ou sans préfixe <C>0x</C> ou <C>0X</C>, en majuscules ou
          en minuscules, et les espaces qui l&apos;entourent sont supprimés. L&apos;outil
          recherche toujours la forme en minuscules : <C>0xa9059cbb</C>, <C>a9059cbb</C> et{" "}
          <C>0XA9059CBB</C> ouvrent donc tous{" "}
          <C>https://www.4byte.directory/signatures/?bytes4_signature=0xa9059cbb</C>. Les boutons
          sous <strong>Exemples courants</strong> remplissent le champ avec l&apos;ID ERC-20 de{" "}
          <C>transfer</C>, <C>approve</C> ou <C>transferFrom</C> et lancent aussitôt la même
          recherche. <strong>Réinitialiser</strong> vide le champ et efface toute erreur.
        </P>
        <SubSection title="Erreurs de saisie">
          <Table
            caption="Saisies refusées par l'outil"
            head={["Saisie", "Message"]}
            rows={[
              ["Champ vide", "Veuillez saisir un method ID"],
              [<C key="i">0xa9059cb</C>, "Format de method ID invalide. Doit faire 4 octets (8 caractères hex)"],
              ["Calldata complet (plus de 8 caractères hex)", "Format de method ID invalide. Doit faire 4 octets (8 caractères hex)"],
              [<C key="i">0x0xa9059cbb</C>, "Même message : un seul préfixe est retiré"],
              [<C key="i">transfer(address,uint256)</C>, "Même message : utilisez l'outil de sélecteur de fonction pour ce sens"],
            ]}
          />
          <P>
            Si vous avez copié toutes les données d&apos;entrée d&apos;une transaction, ne gardez
            que les 10 premiers caractères (<C>0x</C> plus 8 chiffres hex).
          </P>
        </SubSection>
      </Section>

      <Section title="Ce qui est envoyé, et à qui">
        <P>
          Rien ne quitte la page pendant la saisie. Quand vous cliquez sur Rechercher ou sur un
          exemple, votre navigateur ouvre 4byte.directory avec le method ID dans l&apos;adresse :
          ce site reçoit donc l&apos;ID et voit votre visite comme n&apos;importe quel chargement
          de page. Rien d&apos;autre provenant de la page n&apos;est inclus.
        </P>
      </Section>

      <Section title="D'où vient un method ID">
        <P>
          Le method ID, ou sélecteur de fonction, correspond aux 4 premiers octets du calldata
          d&apos;un appel de contrat. C&apos;est le début du hash Keccak-256 de la signature
          canonique de la fonction, tel que défini dans la{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#function-selector">
            spécification ABI de Solidity
          </Ext>
          . Un hash ne peut pas être inversé : trouver la signature d&apos;un ID revient donc à la
          chercher dans une collection de signatures que quelqu&apos;un a déjà hachées. Voici les
          ID que vous verrez le plus souvent :
        </P>
        <Table
          caption="Method ID ERC-20 courants"
          head={["Method ID", "Signature"]}
          rows={[
            [<C key="i">0xa9059cbb</C>, <C key="s">transfer(address,uint256)</C>],
            [<C key="i">0x095ea7b3</C>, <C key="s">approve(address,uint256)</C>],
            [<C key="i">0x23b872dd</C>, <C key="s">transferFrom(address,address,uint256)</C>],
            [<C key="i">0x70a08231</C>, <C key="s">balanceOf(address)</C>],
          ]}
        />
        <P>
          Les explorateurs de blocs affichent les données d&apos;entrée d&apos;une transaction ;
          si vous avez plutôt la transaction signée brute, le{" "}
          <ToolLink id="transaction-decoder" locale="fr">
            décodeur de transaction
          </ToolLink>{" "}
          en extrait le champ data.
        </P>
      </Section>

      <Section title="Lire les résultats : collisions et fausses entrées">
        <P>
          4byte.directory est une base de données publique alimentée par ses utilisateurs, et 4
          octets ne permettent qu&apos;environ 4,3 milliards de valeurs. Un même ID peut donc avoir
          plusieurs signatures : <C>burn(uint256)</C> et{" "}
          <C>collate_propagate_storage(bytes16)</C> donnent tous deux <C>0x42966c68</C>. Des
          signatures peuvent aussi être fabriquées exprès pour correspondre à un ID connu et
          donner à un appel une apparence inoffensive. Considérez un résultat comme un candidat,
          puis vérifiez-le :
        </P>
        <List ordered>
          <Item>
            Recalculez l&apos;ID à partir du candidat avec le{" "}
            <ToolLink id="function-selector" locale="fr">
              calculateur de sélecteur de fonction
            </ToolLink>
            .
          </Item>
          <Item>
            Décodez les arguments avec les types de paramètres du candidat (section suivante). Un
            mauvais candidat échoue généralement au décodage ou donne des valeurs absurdes, comme
            une adresse commençant par des octets nuls.
          </Item>
          <Item>
            Quand le contrat est vérifié sur un explorateur de blocs, c&apos;est son code source
            ou son ABI qui fait foi, pas la base de données.
          </Item>
        </List>
        <P>
          L&apos;absence de résultat ne signifie pas que l&apos;appel est invalide, seulement que
          personne n&apos;a soumis cette signature. Vérifiez aussi le type de hash dont vous
          disposez : les données de revert commencent par un sélecteur d&apos;erreur de 4 octets
          (essayez le{" "}
          <ToolLink id="revert-reason-decoder" locale="fr">
            décodeur de raison de revert
          </ToolLink>
          ), et un topic de log de 32 octets est un hash d&apos;événement (voir le{" "}
          <ToolLink id="event-topic" locale="fr">
            calculateur de topic d&apos;événement
          </ToolLink>
          ).
        </P>
      </Section>

      <Section title="Décoder les arguments une fois la signature connue">
        <P>
          Le calldata est le method ID suivi des arguments encodés en ABI. Prenons cet appel{" "}
          <C>transfer</C> :
        </P>
        <Pre label="Calldata">{`
0xa9059cbb
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045
0000000000000000000000000000000000000000000000000de0b6b3a7640000
`}</Pre>
        <P>
          Retirez les 4 premiers octets, placez <C>0x</C> devant le reste et décodez-le dans le{" "}
          <ToolLink id="abi-encoder" locale="fr">
            décodeur ABI
          </ToolLink>{" "}
          avec les types <C>address,uint256</C> :
        </P>
        <Pre label="Valeurs décodées">{`
[
  "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
  "1000000000000000000"
]
`}</Pre>
        <P>
          Si vous laissez le method ID, le décodeur lit chaque mot avec un décalage de 4 octets et
          renvoie des valeurs absurdes sans erreur, ici l&apos;adresse{" "}
          <C>0x00000000d8DA6bF26964af9D7eED9e03e53415d3</C> et un nombre à 77 chiffres.
        </P>
        <P>
          Dans le code, <C>decodeFunctionData</C> de viem fait correspondre l&apos;ID et décode
          les arguments en une seule étape quand vous avez l&apos;ABI :
        </P>
        <Pre label="TypeScript (viem)">{`
import { decodeFunctionData, parseAbi } from "viem";

const { functionName, args } = decodeFunctionData({
  abi: parseAbi(["function transfer(address to, uint256 amount)"]),
  data: calldata,
});
// "transfer", ["0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", 1000000000000000000n]
`}</Pre>
        <P>
          Vous trouverez d&apos;autres outils pour lire les transactions dans les{" "}
          <PageLink href="/?category=web3" locale="fr">
            outils pour développeurs Web3
          </PageLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment trouver la fonction derrière un method ID de 4 octets ?",
      answer:
        "Collez l'ID, par exemple 0xa9059cbb, dans l'outil et cliquez sur Rechercher sur 4byte.directory. Un nouvel onglet ouvre les correspondances de la base de données pour cet ID, ici transfer(address,uint256). Confirmez la correspondance avec le code source vérifié du contrat lorsqu'il existe.",
    },
    {
      question: "Pourquoi un même method ID a-t-il plusieurs signatures ?",
      answer:
        "Un method ID ne représente que 4 octets d'un hash Keccak-256 : des signatures différentes peuvent donc entrer en collision, et la base de données accepte toute signature dont le hash donne cet ID, y compris celles fabriquées pour imiter des fonctions connues. burn(uint256) et collate_propagate_storage(bytes16) donnent tous deux 0x42966c68.",
    },
    {
      question: "Cet outil envoie-t-il mes données quelque part ?",
      answer:
        "Uniquement quand vous cliquez sur Rechercher ou sur un exemple : le navigateur ouvre 4byte.directory avec le method ID dans l'URL, ce site reçoit donc l'ID. La validation se fait sur la page et rien n'est envoyé pendant la saisie.",
    },
    {
      question: "Et si 4byte.directory ne trouve aucune correspondance ?",
      answer:
        "La signature n'a tout simplement pas été soumise. Cherchez le code source vérifié ou l'ABI du contrat sur un explorateur de blocs, vérifiez si les 4 octets ne sont pas plutôt un sélecteur d'erreur issu de données de revert, ou devinez une signature et comparez son sélecteur avec le calculateur de sélecteur de fonction.",
    },
  ],
};
