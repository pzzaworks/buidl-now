import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/cidr-calculator-guide.test.tsx.

const prefixRows = [
  ["/8", "255.0.0.0", "16 777 216", "16 777 214"],
  ["/16", "255.255.0.0", "65 536", "65 534"],
  ["/20", "255.255.240.0", "4 096", "4 094"],
  ["/22", "255.255.252.0", "1 024", "1 022"],
  ["/24", "255.255.255.0", "256", "254"],
  ["/26", "255.255.255.192", "64", "62"],
  ["/28", "255.255.255.240", "16", "14"],
  ["/29", "255.255.255.248", "8", "6"],
  ["/30", "255.255.255.252", "4", "2"],
  ["/31", "255.255.255.254", "2", "2 (point à point)"],
  ["/32", "255.255.255.255", "1", "1"],
].map(([prefix, mask, total, usable]) => [<C key="p">{prefix}</C>, <C key="m">{mask}</C>, total, usable]);

export const guide: ToolGuide = {
  heading: "Calculateur CIDR : plages, blocs et découpage en sous-réseaux",
  features: [
    "Convertissez un bloc CIDR en sa première et sa dernière adresse, son masque de sous-réseau et sa taille",
    "Convertissez une adresse IPv4 de début et de fin en la plus petite liste de blocs CIDR",
    "Divisez un bloc CIDR en sous-réseaux égaux avec un préfixe plus long, paginés par 256",
    "Nombre d'hôtes utilisables pour chaque sous-réseau, /31 et /32 compris",
    "Référence rapide des tailles de préfixe courantes",
  ],
  body: (
    <>
      <Section title="Trois conversions CIDR au même endroit">
        <P>Le calculateur comporte trois panneaux indépendants, chacun avec son propre bouton :</P>
        <List>
          <Item>
            <strong>CIDR vers plage IP</strong> : saisissez un bloc comme <C>10.0.0.0/8</C> et
            cliquez sur <strong>Convertir en plage</strong> pour obtenir l&apos;
            <strong>IP de début</strong>, l&apos;<strong>IP de fin</strong>, le{" "}
            <strong>Masque de sous-réseau</strong> et le <strong>Total des adresses</strong>.
          </Item>
          <Item>
            <strong>Plage IP vers CIDR</strong> : saisissez une adresse de début et une adresse de
            fin et cliquez sur <strong>Convertir en CIDR</strong> pour obtenir la liste des blocs
            qui couvre exactement cette plage.
          </Item>
          <Item>
            <strong>Diviser le CIDR en sous-réseaux plus petits</strong> : saisissez un bloc et un{" "}
            <strong>Nouveau préfixe</strong> et cliquez sur{" "}
            <strong>Diviser le sous-réseau</strong> pour lister chaque sous-réseau de cette taille
            à l&apos;intérieur du bloc.
          </Item>
        </List>
        <P>
          Les erreurs de tous les panneaux apparaissent dans une seule bannière en haut de
          l&apos;outil, et <strong>Tout réinitialiser</strong> vide les trois panneaux d&apos;un
          coup. Tout est calculé dans votre navigateur avec une arithmétique sur des entiers de 32
          bits ; aucune adresse ne quitte la page.
        </P>
      </Section>

      <Section title="La notation CIDR en bref">
        <P>
          Un bloc CIDR est une adresse IPv4 suivie d&apos;une longueur de préfixe :{" "}
          <C>192.168.1.0/24</C> signifie que les 24 premiers bits sont fixes et que les 8 derniers
          peuvent prendre n&apos;importe quelle valeur, ce qui donne 2^8 = 256 adresses. Le format
          est défini dans <Ext href="https://www.rfc-editor.org/rfc/rfc4632">RFC 4632</Ext>.
          Chaque diminution d&apos;un cran de la longueur de préfixe double la taille du bloc, et
          un bloc commence toujours sur un multiple de sa propre taille.
        </P>
        <Table
          caption="Tailles de préfixe IPv4 courantes"
          head={["Préfixe", "Masque de sous-réseau", "Adresses", "Hôtes utilisables"]}
          rows={prefixRows}
        />
        <P>
          L&apos;outil affiche une version abrégée de ce tableau sous{" "}
          <strong>Référence rapide</strong>. Les hôtes utilisables sont le total moins les
          adresses de réseau et de broadcast, sauf pour <C>/31</C>, où{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3021">RFC 3021</Ext> permet d&apos;utiliser
          les deux adresses sur les liaisons point à point, et pour <C>/32</C>, un hôte unique.
        </P>
      </Section>

      <Section title="Du CIDR à la plage IP">
        <P>
          La partie adresse n&apos;a pas besoin d&apos;être le début du bloc. L&apos;outil masque
          d&apos;abord les bits d&apos;hôte, donc une adresse d&apos;hôte affiche le bloc auquel
          elle appartient :
        </P>
        <Pre label="Convertir en plage">{`
192.168.1.77/26

Start IP         192.168.1.64
End IP           192.168.1.127
Subnet Mask      255.255.255.192
Total Addresses  64
`}</Pre>
        <P>
          Sans barre oblique ni préfixe, la saisie est rejetée avec{" "}
          <C>Notation CIDR invalide. Utilisez le format : x.x.x.x/prefix</C>. L&apos;adresse
          nécessite quatre octets de 0 à 255 écrits en chiffres décimaux simples, donc{" "}
          <C>192.168.1.1abc/24</C> est aussi rejeté, et le préfixe doit être compris entre 0 et 32.
        </P>
      </Section>

      <Section title="De la plage IP aux blocs CIDR">
        <P>
          Les règles de pare-feu, les groupes de sécurité cloud et les listes d&apos;autorisation
          n&apos;acceptent souvent que des blocs CIDR. Lorsqu&apos;une plage ne s&apos;aligne pas
          sur une frontière de puissance de deux, il faut plusieurs blocs pour la couvrir.
          L&apos;outil part de l&apos;adresse de début et choisit à chaque fois le plus grand bloc
          aligné qui tient encore avant l&apos;adresse de fin :
        </P>
        <Pre label="Convertir en CIDR : 10.0.0.5 à 10.0.0.20">{`
CIDR Blocks (5)
10.0.0.5/32 (1 address)
10.0.0.6/31 (2 addresses)
10.0.0.8/29 (8 addresses)
10.0.0.16/30 (4 addresses)
10.0.0.20/32 (1 address)
`}</Pre>
        <P>
          Les cinq blocs totalisent les 16 adresses de <C>.5</C> à <C>.20</C>, sans trou ni
          chevauchement. Une plage alignée se réduit à un seul bloc : <C>192.168.0.0</C> à{" "}
          <C>192.168.3.255</C> donne <C>192.168.0.0/22 (1 024 adresses)</C>. Les plages peuvent
          franchir n&apos;importe quelle frontière, y compris le milieu de l&apos;espace
          d&apos;adressage : <C>127.255.255.254</C> à <C>128.0.0.1</C> donne{" "}
          <C>127.255.255.254/31</C> et <C>128.0.0.0/31</C>, et l&apos;espace entier de{" "}
          <C>0.0.0.0</C> à <C>255.255.255.255</C> correspond à <C>0.0.0.0/0</C>. Une adresse de
          début supérieure à celle de fin donne <C>Plage IP invalide</C>, et laisser l&apos;un des
          champs vide donne <C>Veuillez saisir les adresses IP de début et de fin</C>.
        </P>
      </Section>

      <Section title="Diviser un bloc en sous-réseaux">
        <P>
          La division permet de construire un plan d&apos;adressage : un VPC en sous-réseaux par
          zone, le bloc d&apos;un site en VLAN. Passer du préfixe <C>/p</C> à <C>/n</C> produit
          2^(n - p) sous-réseaux de 2^(32 - n) adresses chacun. Chaque ligne affiche le
          sous-réseau, sa première et sa dernière adresse et son nombre d&apos;hôtes
          utilisables :
        </P>
        <Pre label="Diviser le sous-réseau : 10.0.0.0/16 en /18">{`
Sous-réseaux résultants (4)
10.0.0.0/18    10.0.0.0 - 10.0.63.255 (16 382 utilisables)
10.0.64.0/18   10.0.64.0 - 10.0.127.255 (16 382 utilisables)
10.0.128.0/18  10.0.128.0 - 10.0.191.255 (16 382 utilisables)
10.0.192.0/18  10.0.192.0 - 10.0.255.255 (16 382 utilisables)
`}</Pre>
        <List>
          <Item>
            Le nouveau préfixe doit être plus long que l&apos;actuel. Diviser un <C>/24</C> en{" "}
            <C>/24</C> renvoie{" "}
            <C>CIDR ou préfixe invalide. Le nouveau préfixe doit être plus grand que le préfixe actuel.</C>
          </Item>
          <Item>
            Un <strong>Nouveau préfixe</strong> vide donne{" "}
            <C>Veuillez saisir une longueur de préfixe valide</C>.
          </Item>
          <Item>
            Une adresse d&apos;hôte est d&apos;abord ramenée à son réseau : <C>10.0.0.77/24</C>{" "}
            divisé en <C>/25</C> donne <C>10.0.0.0/25</C> et <C>10.0.0.128/25</C>, avec 126
            adresses utilisables chacun.
          </Item>
          <Item>
            Diviser en <C>/31</C> compte 2 adresses utilisables par sous-réseau, conformément à
            RFC 3021.
          </Item>
          <Item>
            Les grandes divisions sont affichées par pages de 256 sous-réseaux. Diviser{" "}
            <C>10.0.0.0/8</C> en <C>/30</C> donne <C>Sous-réseaux résultants (4 194 304)</C> et commence
            par <C>Affichage de 1 à 256 sur 4 194 304</C> ; utilisez <strong>Précédent</strong>,{" "}
            <strong>Suivant</strong> ou le champ <strong>Page</strong> (de 1 à 16 384 ici) pour
            parcourir la liste. La page 16 384 se termine par <C>10.255.255.252/30</C>.
          </Item>
        </List>
        <P>
          Les fournisseurs cloud réservent certaines adresses dans chaque sous-réseau en plus des
          adresses de réseau et de broadcast. AWS, par exemple,{" "}
          <Ext href="https://docs.aws.amazon.com/vpc/latest/userguide/subnet-sizing.html">
            en réserve cinq par sous-réseau
          </Ext>
          , donc un <C>/24</C> y dispose de 251 adresses utilisables, et non de 254.
        </P>
      </Section>

      <Section title="Outils associés">
        <P>
          Pour une adresse unique avec son masque wildcard, sa classe, son type et sa vue
          binaire, utilisez le{" "}
          <ToolLink id="ip-calculator" locale="fr">
            calculateur d&apos;adresses IP
          </ToolLink>
          . Pour vérifier un masque ou un octet en binaire ou en hex, utilisez le{" "}
          <ToolLink id="number-base" locale="fr">
            convertisseur de base numérique
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Combien d'adresses IP contient un bloc CIDR ?",
      answer:
        "2 puissance (32 moins la longueur du préfixe). Un /24 contient 256 adresses, un /16 en contient 65 536 et un /8 16 777 216. Les hôtes utilisables sont deux de moins, sauf pour /31 et /32.",
    },
    {
      question: "Comment convertir une plage IP en CIDR ?",
      answer:
        "Saisissez l'adresse de début et de fin dans Plage IP vers CIDR et cliquez sur Convertir en CIDR. L'outil renvoie la plus courte liste de blocs alignés qui couvre exactement la plage. Pour 10.0.0.5 à 10.0.0.20, il s'agit de 10.0.0.5/32, 10.0.0.6/31, 10.0.0.8/29, 10.0.0.16/30 et 10.0.0.20/32.",
    },
    {
      question: "Comment diviser un /24 en sous-réseaux plus petits ?",
      answer:
        "Choisissez un préfixe plus long : un /25 donne 2 sous-réseaux de 128 adresses, un /26 en donne 4 de 64 et un /27 en donne 8 de 32. Dans l'outil, saisissez 192.168.1.0/24 avec un Nouveau préfixe de 26 pour obtenir 192.168.1.0/26, .64/26, .128/26 et .192/26, chacun avec 62 hôtes utilisables.",
    },
    {
      question: "Quelles sont la première et la dernière IP de 10.0.0.0/8 ?",
      answer:
        "La première adresse est 10.0.0.0 et la dernière 10.255.255.255, avec le masque de sous-réseau 255.0.0.0 et 16 777 216 adresses au total.",
    },
  ],
};
