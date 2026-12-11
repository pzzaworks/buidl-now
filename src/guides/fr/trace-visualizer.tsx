import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The statistics, node labels and messages below are asserted in
// src/tools/__tests__/trace-visualizer-guide.test.tsx, using the same sample trace.

export const guide: ToolGuide = {
  heading: "Visualiseur de trace de transaction",
  features: [
    "Collez du JSON callTracer ou récupérez une trace à partir du hash de transaction",
    "Arbre d'appels repliable avec des frames CALL, DELEGATECALL, STATICCALL, CREATE et CREATE2",
    "Sélecteur de fonction, gas utilisé et limite de gas, valeur et erreur pour chaque frame",
    "Frames en échec marquées ÉCHEC",
    "Valeur en ETH, nombre total d'appels, profondeur d'appel maximale et gas d'exécution de la transaction",
    "Copie des adresses et des données d'entrée et de sortie",
  ],
  body: (
    <>
      <Section title="Visualiser une trace d'appels">
        <P>
          Sous <strong>Méthode d&apos;entrée</strong>, choisissez <strong>JSON de trace</strong> pour
          coller une trace que vous avez déjà, ou <strong>Hash de transaction</strong> pour en
          récupérer une. En mode JSON, collez le résultat d&apos;une trace <C>callTracer</C> et
          cliquez sur <strong>Analyser et visualiser</strong>. En mode hash, saisissez le hash et
          une URL RPC dont le nœud répond à <C>debug_traceTransaction</C>, puis cliquez sur{" "}
          <strong>Récupérer et visualiser</strong>. L&apos;outil envoie cette requête :
        </P>
        <Pre label="Requête JSON-RPC">{`
{"jsonrpc":"2.0","method":"debug_traceTransaction","params":["<tx hash>",{"tracer":"callTracer"}],"id":1}
`}</Pre>
        <P>
          Le résultat est un arbre avec une boîte par frame d&apos;appel, toutes dépliées au départ.
          Cliquez sur une frame qui a des enfants pour la replier ou la déplier ;{" "}
          <strong>Actualiser</strong>, au-dessus de l&apos;arbre, déplie de nouveau toutes les
          frames, dans les deux modes de saisie. Chaque boîte affiche le type d&apos;appel, les
          quatre premiers octets de l&apos;input en tant que sélecteur de fonction, les adresses{" "}
          <strong>De :</strong> et <strong>Vers :</strong> raccourcies avec des boutons de
          copie, <strong>Gas :</strong> sous la forme gas utilisé / limite de gas en décimal, la
          valeur en ETH lorsqu&apos;elle n&apos;est pas nulle (survolez-la pour voir le wei brut en
          hex), ainsi que les données d&apos;entrée et de sortie. Une frame avec un champ{" "}
          <C>error</C> devient rouge, reçoit un badge <strong>ÉCHEC</strong> et affiche le texte de
          l&apos;erreur.
        </P>
      </Section>

      <Section title="Le format callTracer">
        <P>
          Le{" "}
          <Ext href="https://geth.ethereum.org/docs/developers/evm-tracing/built-in-tracers">callTracer</Ext>{" "}
          intégré à Geth renvoie un objet par frame d&apos;appel, avec les frames imbriquées dans{" "}
          <C>calls</C>. Les nombres sont des chaînes hex. Les autres clients et fournisseurs qui
          implémentent <C>callTracer</C> renvoient la même structure. Un exemple raccourci avec
          trois frames imbriquées :
        </P>
        <Pre label="Sortie callTracer (raccourcie)">{`
{
  "type": "CALL",
  "from": "0x1111111111111111111111111111111111111111",
  "to": "0x2222222222222222222222222222222222222222",
  "value": "0xde0b6b3a7640000",
  "gas": "0x30d40",
  "gasUsed": "0xc350",
  "input": "0xa9059cbb0000...3333",
  "calls": [
    { "type": "STATICCALL", "gasUsed": "0xa28", "input": "0x70a08231...", ... },
    { "type": "DELEGATECALL", "gasUsed": "0x2710", "input": "0x12345678",
      "calls": [{ "type": "CALL", "gasUsed": "0x1388", "error": "execution reverted", ... }] }
  ]
}
`}</Pre>
        <Table
          caption="Types d'appel dans l'arbre"
          head={["Type", "Signification"]}
          rows={[
            [<C key="t">CALL</C>, "Un appel classique ; exécute le code de la cible dans le stockage de la cible et peut envoyer de l'ETH"],
            [<C key="t">STATICCALL</C>, "Un appel en lecture seule ; toute modification d'état à l'intérieur est annulée"],
            [<C key="t">DELEGATECALL</C>, "Exécute le code de la cible dans le stockage de l'appelant, avec le msg.sender et le msg.value de l'appelant"],
            [<C key="t">CREATE / CREATE2</C>, "Déploiement de contrat ; l'adresse to est le nouveau contrat"],
          ]}
        />
        <P>
          Pour cet exemple, la boîte racine affiche <C>0xa9059cbb</C>,{" "}
          <C>Gas : 50000 / 200000</C> et <C>Valeur : 1 ETH</C>. Le montant en wei hex{" "}
          <C>0xde0b6b3a7640000</C> est converti exactement, sans arrondi, si bien que même les
          montants très grands ou très petits conservent tous leurs chiffres ; pour les autres
          unités, utilisez le{" "}
          <ToolLink id="eth-unit-converter" locale="fr">convertisseur d&apos;unités ETH</ToolLink>.
          Pour nommer un sélecteur, recherchez-le dans le{" "}
          <ToolLink id="method-id-finder" locale="fr">chercheur d&apos;ID de méthode</ToolLink> ;
          pour lire les arguments, décodez l&apos;input après les quatre premiers octets avec le{" "}
          <ToolLink id="abi-encoder" locale="fr">décodeur ABI</ToolLink>.
        </P>
      </Section>

      <Section title="Bien lire les statistiques">
        <P>Au-dessus de l&apos;arbre figurent trois nombres. Pour la trace d&apos;exemple, ce sont :</P>
        <Table
          caption="Statistiques de la trace d'exemple"
          head={["Statistique", "Valeur", "Mode de calcul"]}
          rows={[
            ["Total des appels", "4", "Toutes les frames, racine comprise"],
            ["Profondeur max", "2", "Niveau d'imbrication de la frame la plus profonde ; la racine est à la profondeur 0"],
            ["Gas total", "50,000", "Le gasUsed de la frame racine"],
          ]}
        />
        <P>
          Gas total est le <C>gasUsed</C> de la frame racine, c&apos;est-à-dire le
          gas utilisé par toute la transaction. Le <C>gasUsed</C> d&apos;une frame inclut déjà le
          gas des appels qu&apos;elle a effectués, donc l&apos;outil n&apos;ajoute pas une seconde
          fois les frames imbriquées : les additionner ici donnerait 50000 + 2600 + 10000 +
          5000 et compterait deux fois le gas imbriqué. Sur Geth, la valeur racine est le{" "}
          <C>gasUsed</C> du reçu. Pour voir ce qu&apos;a coûté un appel imbriqué, lisez la ligne{" "}
          <strong>Gas :</strong> de sa boîte.
        </P>
      </Section>

      <Section title="Problèmes courants">
        <List>
          <Item>
            <strong>La méthode n&apos;existe pas.</strong> De nombreux endpoints RPC publics
            désactivent l&apos;espace de noms <C>debug</C>. Le message du nœud apparaît après{" "}
            <C>Erreur RPC :</C>. Utilisez un fournisseur qui propose le tracing, ou un nœud local
            ou un fork Anvil. Tracer d&apos;anciennes transactions nécessite un archive node, ou un
            nœud capable de les réexécuter.
          </Item>
          <Item>
            <strong>La récupération échoue avec une erreur réseau.</strong> La requête part de
            votre navigateur, le RPC doit donc autoriser les requêtes cross-origin. Les nœuds
            locaux nécessitent souvent l&apos;activation de CORS.
          </Item>
          <Item>
            <strong>Mauvais tracer.</strong> Ne collez que la sortie de <C>callTracer</C>. Le
            struct logger par défaut (opcode par opcode) et <C>prestateTracer</C> ont d&apos;autres
            structures et donnent un arbre vide ou cassé.
          </Item>
          <Item>
            <strong>JSON invalide.</strong> Le message de l&apos;analyseur du navigateur
            s&apos;affiche après <C>Erreur :</C>. Collez l&apos;objet <C>result</C>, pas la réponse
            JSON-RPC entière.
          </Item>
          <Item>
            <strong>Aucune raison de revert décodée.</strong> Une frame en échec affiche le texte{" "}
            <C>error</C> du tracer, comme <C>execution reverted</C>. Copiez sa{" "}
            <strong>Sortie :</strong> dans le{" "}
            <ToolLink id="revert-reason-decoder" locale="fr">décodeur de raison de revert</ToolLink>{" "}
            pour lire le message ou l&apos;erreur personnalisée.
          </Item>
        </List>
      </Section>

      <Section title="Confidentialité">
        <P>
          En mode JSON de trace, tout s&apos;exécute dans votre navigateur et rien n&apos;est
          envoyé. En mode Hash de transaction, votre navigateur envoie{" "}
          <C>debug_traceTransaction</C> avec le hash directement à l&apos;URL RPC que vous
          saisissez, ce fournisseur voit donc quelle transaction vous avez tracée. Aucun serveur de
          Buidl Now! n&apos;intervient. Pour un <C>DELEGATECALL</C> repéré dans une trace,
          l&apos;
          <ToolLink id="delegatecall-analyzer" locale="fr">analyseur delegatecall</ToolLink> aide à
          vérifier les layouts de stockage.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment obtenir la trace d'une transaction ?",
      answer:
        "Appelez debug_traceTransaction avec le hash de la transaction et {\"tracer\":\"callTracer\"} sur un nœud qui expose l'espace de noms debug, par exemple avec cast rpc ou curl. Collez l'objet result dans l'outil, ou laissez l'outil effectuer la requête en mode Hash de transaction.",
    },
    {
      question: "Pourquoi mon RPC indique-t-il que debug_traceTransaction n'est pas disponible ?",
      answer:
        "Le tracing est coûteux, c'est pourquoi de nombreux endpoints publics désactivent l'espace de noms debug. Utilisez une offre de fournisseur qui inclut le tracing, faites tourner votre propre nœud avec debug activé, ou tracez sur un fork local. Les anciennes transactions nécessitent aussi un archive node ou un nœud capable de réexécuter les blocs historiques.",
    },
    {
      question: "Gas total correspond-il au gas utilisé par ma transaction ?",
      answer:
        "Oui. Gas total est le gasUsed de la frame racine, qui inclut déjà le gas de chaque appel imbriqué, donc le gas imbriqué n'est pas compté deux fois. Sur Geth, il est égal au gasUsed du reçu. La ligne Gas de chaque boîte indique ce qu'ont utilisé cet appel et ses enfants.",
    },
    {
      question: "Que signifie une frame rouge marquée ÉCHEC ?",
      answer:
        "Le callTracer a marqué cette frame avec une erreur, comme execution reverted ou out of gas. Un appel interne en échec ne fait pas toujours échouer la transaction : l'appelant peut l'intercepter et continuer. Vérifiez si la frame racine est elle aussi marquée ÉCHEC.",
    },
  ],
};
