import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/ip-calculator-guide.test.tsx.

const prefixRows = [
  ["192.168.1.100/24", "255.255.255.0", "192.168.1.0", "192.168.1.255", "192.168.1.1 - 192.168.1.254", "256 / 254"],
  ["172.20.3.4/20", "255.255.240.0", "172.20.0.0", "172.20.15.255", "172.20.0.1 - 172.20.15.254", "4,096 / 4,094"],
  ["10.0.0.1/30", "255.255.255.252", "10.0.0.0", "10.0.0.3", "10.0.0.1 - 10.0.0.2", "4 / 2"],
  ["10.0.0.0/31", "255.255.255.254", "10.0.0.0", "10.0.0.1", "10.0.0.0 - 10.0.0.1", "2 / 2"],
  ["10.0.0.5/32", "255.255.255.255", "10.0.0.5", "10.0.0.5", "10.0.0.5 - 10.0.0.5", "1 / 1"],
].map(([input, mask, network, broadcast, hosts, counts]) => [
  <C key="i">{input}</C>,
  <C key="m">{mask}</C>,
  <C key="n">{network}</C>,
  <C key="b">{broadcast}</C>,
  hosts,
  counts,
]);

export const guide: ToolGuide = {
  heading: "Calculateur d'adresses IP et de sous-réseaux",
  features: [
    "Masque de sous-réseau, masque générique, adresse réseau et adresse de diffusion à partir d'une adresse IPv4 et d'un préfixe",
    "Premier et dernier hôte utilisable, nombre total d'adresses et nombre d'hôtes utilisables",
    "Traitement de /31 et /32 selon RFC 3021",
    "Classe d'adresse classful (A à E)",
    "Type d'adresse d'après le registre IANA des adresses à usage spécial : privée, CGNAT, documentation, loopback, lien local, multicast, réservée, diffusion ou publique",
    "Vue binaire de l'adresse et du masque de sous-réseau",
  ],
  body: (
    <>
      <Section title="Calculer un sous-réseau à partir d'une adresse IP">
        <P>
          Saisissez une adresse IPv4 dans <strong>Adresse IP</strong> et cliquez sur{" "}
          <strong>Calculer</strong>. La longueur de préfixe peut aller directement dans l&apos;adresse
          (<C>192.168.1.100/24</C>) ou dans <strong>Préfixe CIDR (optionnel)</strong>. Quand les deux
          sont remplis, le préfixe écrit après la barre oblique l&apos;emporte, et quand aucun ne
          l&apos;est, l&apos;outil utilise <C>/24</C>. Ainsi, <C>8.8.8.8</C> seul est calculé comme{" "}
          <C>8.8.8.8/24</C>.
        </P>
        <P>Le résultat est réparti en quatre blocs :</P>
        <List>
          <Item>
            <strong>Informations réseau</strong> : l&apos;adresse avec son préfixe, le masque de
            sous-réseau, le masque générique, les adresses réseau et de diffusion et la classe IP
            classful.
          </Item>
          <Item>
            <strong>Plage d&apos;hôtes</strong> : le premier et le dernier hôte, le nombre total
            d&apos;adresses du bloc et combien d&apos;entre elles sont utilisables par des hôtes.
          </Item>
          <Item>
            <strong>Type d&apos;adresse</strong> : si l&apos;adresse saisie est publique ou tombe dans
            un bloc à usage spécial, comme un espace privé, CGNAT, de documentation ou de loopback.
          </Item>
          <Item>
            <strong>Représentation binaire</strong> : l&apos;adresse et le masque écrits sur 32 bits
            en quatre octets séparés par des points, pour voir où se termine la partie réseau.
          </Item>
        </List>
        <P>
          Pour <C>192.168.1.100/24</C>, la vue binaire place les deux côte à côte. Les 24 uns du
          masque couvrent les trois premiers octets, qui forment la partie réseau ; le dernier octet
          est la partie hôte :
        </P>
        <Pre label="Représentation binaire">{`
IP Address   11000000.10101000.00000001.01100100
Subnet Mask  11111111.11111111.11111111.00000000
`}</Pre>
      </Section>

      <Section title="Comment les valeurs sont calculées">
        <P>
          Une longueur de préfixe <C>/n</C> signifie que les <C>n</C> premiers des 32 bits
          identifient le réseau. Tout le reste en découle, comme le décrit{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4632">RFC 4632</Ext> (CIDR) :
        </P>
        <List>
          <Item>
            <strong>Masque de sous-réseau</strong> : <C>n</C> bits à un suivis de zéros. <C>/20</C>{" "}
            correspond à <C>255.255.240.0</C>.
          </Item>
          <Item>
            <strong>Masque générique</strong> : le masque avec chaque bit inversé, <C>0.0.15.255</C>{" "}
            pour <C>/20</C>. Les ACL Cisco et les instructions network d&apos;OSPF utilisent cette
            forme au lieu d&apos;un masque.
          </Item>
          <Item>
            <strong>Adresse réseau</strong> : l&apos;adresse AND le masque, donc tous les bits
            d&apos;hôte valent zéro.
          </Item>
          <Item>
            <strong>Adresse de diffusion</strong> : l&apos;adresse réseau avec tous les bits
            d&apos;hôte à un.
          </Item>
          <Item>
            <strong>Total des adresses</strong> : <C>2^(32 - n)</C>.{" "}
            <strong>Hôtes utilisables</strong> correspond à ce nombre moins 2, car les adresses réseau
            et de diffusion ne sont pas attribuées à des hôtes.
          </Item>
        </List>
        <Table
          caption="Exemples de calculs de sous-réseau"
          head={["Entrée", "Masque", "Réseau", "Diffusion", "Plage d'hôtes", "Total / utilisables"]}
          rows={prefixRows}
        />
        <P>
          L&apos;adresse saisie n&apos;a pas besoin d&apos;être l&apos;adresse réseau.{" "}
          <C>172.20.3.4/20</C> est un hôte à l&apos;intérieur de <C>172.20.0.0/20</C>, et l&apos;outil
          indique ce bloc.
        </P>
      </Section>

      <Section title="/31 et /32 sont des cas particuliers">
        <P>
          Retrancher deux adresses n&apos;a pas de sens pour les plus petits blocs, donc l&apos;outil
          les traite comme le font les routeurs. Un <C>/31</C> a deux adresses et les deux sont
          utilisables : <Ext href="https://www.rfc-editor.org/rfc/rfc3021">RFC 3021</Ext> l&apos;autorise
          sur les liaisons point à point, où aucune adresse de diffusion n&apos;est nécessaire. Un{" "}
          <C>/32</C> est une route vers un hôte unique, utilisée pour les interfaces de loopback et
          dans les règles de pare-feu. Dans les deux cas, le premier hôte est l&apos;adresse réseau et
          le dernier hôte est l&apos;adresse de diffusion.
        </P>
        <P>
          Un <C>/30</C> est le bloc point à point classique : quatre adresses, dont deux utilisables.
          Utiliser <C>/31</C> à la place économise la moitié de l&apos;espace sur chaque liaison.
        </P>
      </Section>

      <Section title="Classe d'adresse et type d'adresse">
        <P>
          La <strong>Classe IP</strong> découle du premier octet selon l&apos;ancien schéma classful :
          A en dessous de 128, B de 128 à 191, C de 192 à 223, D (multicast) de 224 à 239 et E
          (réservée) à partir de 240. CIDR a remplacé les classes pour le routage, donc la classe
          indique seulement le masque par défaut qu&apos;un ancien système supposerait. Un réseau{" "}
          <C>10.1.2.3/16</C> est toujours indiqué en Classe A.
        </P>
        <P>
          <strong>Type d&apos;adresse</strong> examine l&apos;adresse saisie (pas le reste du bloc) et
          la compare au{" "}
          <Ext href="https://www.iana.org/assignments/iana-ipv4-special-registry/iana-ipv4-special-registry.xhtml">
            registre IANA des adresses IPv4 à usage spécial
          </Ext>{" "}
          et à la plage multicast :
        </P>
        <Table
          caption="Types d'adresse reconnus par le calculateur"
          head={["Affiché comme", "Plage", "Défini dans"]}
          rows={[
            ["Ce réseau", <C key="r">0.0.0.0/8</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc791">RFC 791</Ext>],
            [<>Privée (<C>10.0.0.0/8</C>)</>, <C key="r">10.0.0.0 - 10.255.255.255</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc1918">RFC 1918</Ext>],
            ["Espace d’adressage partagé (CGNAT)", <C key="r">100.64.0.0/10</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc6598">RFC 6598</Ext>],
            ["Loopback", <C key="r">127.0.0.0/8</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc1122">RFC 1122</Ext>],
            ["Lien local", <C key="r">169.254.0.0/16</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc3927">RFC 3927</Ext>],
            [<>Privée (<C>172.16.0.0/12</C>)</>, <C key="r">172.16.0.0 - 172.31.255.255</C>, "RFC 1918"],
            ["Attributions de protocole de l’IETF", <C key="r">192.0.0.0/24</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc6890">RFC 6890</Ext>],
            [<>Documentation (<C>192.0.2.0/24</C>)</>, "TEST-NET-1", <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc5737">RFC 5737</Ext>],
            [<>Privée (<C>192.168.0.0/16</C>)</>, <C key="r">192.168.0.0 - 192.168.255.255</C>, "RFC 1918"],
            ["Tests de performance", <C key="r">198.18.0.0/15</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc2544">RFC 2544</Ext>],
            [<>Documentation (<C>198.51.100.0/24</C>)</>, "TEST-NET-2", "RFC 5737"],
            [<>Documentation (<C>203.0.113.0/24</C>)</>, "TEST-NET-3", "RFC 5737"],
            ["Multicast", <C key="r">224.0.0.0 - 239.255.255.255</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc5771">RFC 5771</Ext>],
            ["Réservée", <C key="r">240.0.0.0 - 255.255.255.254</C>, "RFC 1112"],
            ["Diffusion limitée", <C key="r">255.255.255.255</C>, <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc919">RFC 919</Ext>],
            ["Publique", "tout le reste", ""],
          ]}
        />
        <P>
          Tout ce qui n&apos;est pas Publique n&apos;est pas de l&apos;espace unicast Internet
          ordinaire. Par exemple, <C>100.64.1.1</C> s&apos;affiche comme{" "}
          <C>Espace d’adressage partagé (CGNAT)</C>, la plage que les opérateurs utilisent derrière
          leur NAT, <C>192.0.2.10</C> s&apos;affiche comme <C>Documentation (192.0.2.0/24)</C> et{" "}
          <C>0.0.0.0</C> s&apos;affiche comme <C>Ce réseau</C>. Quelques petits blocs que le registre
          indique comme joignables globalement, comme les blocs AS112, sont indiqués comme Publique.
        </P>
      </Section>

      <Section title="Règles de saisie et erreurs">
        <List>
          <Item>
            IPv4 uniquement. Une adresse IPv6 comme <C>2001:db8::1</C> donne{" "}
            <C>Format d&apos;adresse IP invalide. Utilisez le format : x.x.x.x</C> ; avec un préfixe
            comme <C>/64</C>, vous obtenez d&apos;abord <C>Le CIDR doit être compris entre 0 et 32</C>.
          </Item>
          <Item>
            L&apos;adresse doit comporter exactement quatre octets de 0 à 255, écrits uniquement avec
            des chiffres décimaux. <C>192.168.1/24</C>, <C>192.168.1.300</C> et{" "}
            <C>192.168.1.1abc</C> sont refusés avec la même erreur de format. Le préfixe doit lui aussi
            être composé de chiffres : <C>10.1.2.3/24abc</C> donne{" "}
            <C>Le CIDR doit être compris entre 0 et 32</C>.
          </Item>
          <Item>
            Les zéros initiaux sont lus en décimal : <C>010.000.000.001/8</C> correspond à{" "}
            <C>10.0.0.1</C>. Certaines fonctions système comme <C>inet_aton</C> lisent un zéro
            initial comme de l&apos;octal, évitez donc de compléter avec des zéros dans les fichiers de
            configuration.
          </Item>
          <Item>
            Un champ vide donne <C>Veuillez saisir une adresse IP</C>.{" "}
            <strong>Réinitialiser</strong> vide les deux champs et le résultat.
          </Item>
        </List>
        <P>
          Le calcul est une simple arithmétique sur les bits, dans votre navigateur. L&apos;adresse
          n&apos;est envoyée nulle part, vous pouvez donc coller des plages internes en toute sécurité.
        </P>
      </Section>

      <Section title="Outils associés">
        <P>
          Pour lister les blocs CIDR entre une adresse de début et une adresse de fin, ou pour
          découper un bloc en sous-réseaux plus petits, utilisez le{" "}
          <ToolLink id="cidr-calculator" locale="fr">
            calculateur CIDR
          </ToolLink>
          . Pour convertir un octet ou un masque entre binaire, décimal et hexadécimal, utilisez le{" "}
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
      question: "Comment trouver l'adresse réseau d'une IP ?",
      answer:
        "Appliquez le masque de sous-réseau à l'adresse avec un AND bit à bit, ce qui met tous les bits d'hôte à zéro. Pour 172.20.3.4/20, le masque est 255.255.240.0 et l'adresse réseau est 172.20.0.0. Saisissez l'adresse et le préfixe dans le calculateur pour l'obtenir directement.",
    },
    {
      question: "Combien d'hôtes utilisables contient un /24 ?",
      answer:
        "Un /24 compte 256 adresses. L'adresse réseau et l'adresse de diffusion sont réservées, ce qui laisse 254 hôtes utilisables, par exemple de 192.168.1.1 à 192.168.1.254 dans 192.168.1.0/24.",
    },
    {
      question: "Pourquoi un /31 affiche-t-il 2 hôtes utilisables ?",
      answer:
        "RFC 3021 autorise les réseaux /31 sur les liaisons point à point, où aucune adresse réseau ni de diffusion n'est nécessaire : les deux adresses peuvent donc être attribuées. Le calculateur suit cette règle pour /31 et traite un /32 comme un seul hôte utilisable.",
    },
    {
      question: "Qu'est-ce qu'un masque générique ?",
      answer:
        "C'est le masque de sous-réseau avec chaque bit inversé : les bits à 0 marquent la partie qui doit correspondre et les bits à 1 la partie qui peut varier. Pour un /24, le masque est 255.255.255.0 et le masque générique est 0.0.0.255. Les listes d'accès Cisco et la configuration OSPF l'utilisent.",
    },
    {
      question: "Le calculateur prend-il en charge IPv6 ?",
      answer:
        "Non. Il fonctionne avec des adresses IPv4 et des préfixes de /0 à /32. Une adresse IPv6 est refusée avec une erreur de format invalide.",
    },
  ],
};
