import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/number-base-guide.test.tsx
// (English messages); the French messages are the fr catalog string of
// toolUI.number-base.invalidDigit.

export const guide: ToolGuide = {
  heading: "Convertisseur de base numérique : décimal, binaire, octal et hexadécimal",
  features: [
    "Conversion entre décimal, binaire, octal et hexadécimal",
    "Conversion en direct : modifiez n'importe lequel des quatre champs",
    "Résultats exacts pour des entiers de toute taille",
    "Nombres négatifs dans toutes les bases",
    "Signale les chiffres invalides au lieu de deviner",
    "Sortie hexadécimale en majuscules",
    "Copie de chaque valeur en un clic",
    "Fonctionne dans votre navigateur",
  ],
  body: (
    <>
      <Section title="Convertir un nombre d'une base à l'autre">
        <P>
          L&apos;outil comporte quatre champs liés : <strong>Décimal (base 10)</strong>,{" "}
          <strong>Binaire (base 2)</strong>, <strong>Octal (base 8)</strong> et{" "}
          <strong>Hexadécimal (base 16)</strong>. Tapez dans n&apos;importe lequel d&apos;entre
          eux et les trois autres se mettent à jour pendant la saisie ; il n&apos;y a pas de
          bouton de conversion. Chaque champ a un bouton de copie, et{" "}
          <strong>Réinitialiser</strong> remet les quatre à <C>0</C>. Vider un champ a le même
          effet.
        </P>
        <Table
          caption="Exemples de conversions"
          head={["Décimal", "Binaire", "Octal", "Hexadécimal"]}
          rows={[
            [<C key="d">42</C>, <C key="b">101010</C>, <C key="o">52</C>, <C key="h">2A</C>],
            [<C key="d">255</C>, <C key="b">11111111</C>, <C key="o">377</C>, <C key="h">FF</C>],
            [<C key="d">493</C>, <C key="b">111101101</C>, <C key="o">755</C>, <C key="h">1ED</C>],
            [<C key="d">1000</C>, <C key="b">1111101000</C>, <C key="o">1750</C>, <C key="h">3E8</C>],
            [<C key="d">3735928559</C>, <C key="b">11011110101011011011111011101111</C>, <C key="o">33653337357</C>, <C key="h">DEADBEEF</C>],
          ]}
        />
        <P>
          La sortie hexadécimale est en majuscules. Le champ dans lequel vous tapez garde votre
          texte tel quel : <C>ff</C> reste en minuscules pendant que le champ décimal affiche{" "}
          <C>255</C>. Chaque champ accepte aussi son préfixe habituel, en majuscules ou en
          minuscules : <C>0b</C> pour le binaire, <C>0o</C> pour l&apos;octal et <C>0x</C> pour
          l&apos;hexadécimal. Le binaire <C>0b1010</C> donne <C>10</C>, l&apos;octal{" "}
          <C>0o755</C> donne <C>493</C> et l&apos;hexadécimal <C>0x1F</C> donne <C>31</C>.
        </P>
      </Section>

      <Section title="Comment fonctionnent les bases positionnelles">
        <P>
          Dans un système positionnel, chaque chiffre est multiplié par la base élevée à la
          puissance de sa position, comptée à partir de 0 depuis la droite. La même valeur
          s&apos;écrit différemment dans chaque base :
        </P>
        <Pre label="1000 dans chaque base">{`
decimal  1000        = 1×10^3
binary   1111101000  = 2^9 + 2^8 + 2^7 + 2^6 + 2^5 + 2^3
octal    1750        = 1×8^3 + 7×8^2 + 5×8^1 + 0×8^0
hex      3E8         = 3×16^2 + 14×16^1 + 8×16^0
`}</Pre>
        <P>
          Un chiffre hexadécimal correspond exactement à quatre bits et un chiffre octal à trois,
          c&apos;est pourquoi l&apos;hexadécimal est la façon habituelle d&apos;écrire les
          octets, les adresses et les couleurs, et que l&apos;octal survit dans les permissions de
          fichiers Unix comme <C>755</C>. L&apos;outil lit les chiffres un par un dans un{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt">
            BigInt
          </Ext>{" "}
          JavaScript et écrit le résultat avec <C>BigInt.prototype.toString(radix)</C>.
        </P>
      </Section>

      <Section title="Les grands nombres restent exacts">
        <P>
          Comme les valeurs sont des grands entiers et non des nombres à virgule flottante, il
          n&apos;y a ni limite supérieure ni arrondi, même au-delà de{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/MAX_SAFE_INTEGER">
            Number.MAX_SAFE_INTEGER
          </Ext>{" "}
          (2<sup>53</sup> - 1) :
        </P>
        <List>
          <Item>
            Le décimal <C>9007199254740993</C> se convertit en hexadécimal{" "}
            <C>20000000000001</C>.
          </Item>
          <Item>
            L&apos;hexadécimal <C>ffffffffffffffff</C>, la plus grande valeur non signée sur 64
            bits, donne en décimal <C>18446744073709551615</C>.
          </Item>
          <Item>
            Soixante-quatre chiffres <C>F</C>, le plus grand <C>uint256</C>, donnent en décimal{" "}
            <C>115792089237316195423570985008687907853269984665640564039457584007913129639935</C>.
          </Item>
        </List>
        <P>
          L&apos;outil convient donc aux ID 64 bits, aux valeurs <C>uint256</C>, aux hashs et aux
          clés privées écrits sous forme de nombres. Pour les montants de tokens avec décimales,
          le{" "}
          <ToolLink id="eth-unit-converter" locale="fr">
            convertisseur d&apos;unités ETH
          </ToolLink>{" "}
          gère la mise à l&apos;échelle des unités.
        </P>
      </Section>

      <Section title="Nombres négatifs">
        <P>
          Chaque champ accepte un signe moins en tête, et le résultat conserve le signe dans les
          quatre bases. Le décimal <C>-255</C> affiche en binaire <C>-11111111</C>, en octal{" "}
          <C>-377</C> et en hexadécimal <C>-FF</C> ; le binaire <C>-101</C> affiche <C>-5</C>.
          Le moins se place avant le préfixe, comme dans <C>-0x1F</C>. L&apos;outil affiche des
          valeurs signées, pas une représentation binaire en complément à deux.
        </P>
      </Section>

      <Section title="Saisie invalide">
        <P>
          Chaque caractère doit être un chiffre de la base du champ. Si ce n&apos;est pas le cas,
          l&apos;outil le nomme sous le champ, vide les trois autres champs et garde votre texte
          pour que vous puissiez le corriger :
        </P>
        <Table
          caption="Messages pour une saisie invalide"
          head={["Champ", "Vous tapez", "Message"]}
          rows={[
            ["Décimal", <C key="i">12abc</C>, <C key="m">« a » n’est pas un chiffre valide en base 10</C>],
            ["Décimal", <C key="i">3.9</C>, <C key="m">« . » n’est pas un chiffre valide en base 10</C>],
            ["Décimal", <C key="i">1e3</C>, <C key="m">« e » n’est pas un chiffre valide en base 10</C>],
            ["Binaire", <C key="i">1012</C>, <C key="m">« 2 » n’est pas un chiffre valide en base 2</C>],
            ["Hexadécimal", <C key="i">1G</C>, <C key="m">« G » n’est pas un chiffre valide en base 16</C>],
          ]}
        />
        <P>
          Les fractions et la notation scientifique ne sont pas prises en charge : <C>3.9</C> et{" "}
          <C>1e3</C> sont donc rejetés au lieu d&apos;être lus comme <C>3</C> ou <C>1</C>. Tant
          que vous n&apos;avez tapé qu&apos;un signe moins ou un préfixe comme <C>0x</C>,
          l&apos;outil attend des chiffres sans afficher d&apos;erreur.
        </P>
      </Section>

      <Section title="Confidentiel par défaut">
        <P>
          Chaque conversion s&apos;exécute dans votre navigateur. L&apos;outil n&apos;envoie rien
          sur le réseau et n&apos;enregistre rien.
        </P>
      </Section>

      <Section title="Outils associés">
        <List>
          <Item>
            Transformez du texte en octets hexadécimaux ou binaires avec{" "}
            <ToolLink id="hex-text" locale="fr">
              hex vers texte
            </ToolLink>{" "}
            et{" "}
            <ToolLink id="binary-text" locale="fr">
              binaire vers texte
            </ToolLink>
            .
          </Item>
          <Item>
            Calculez des modes de fichier octaux comme <C>755</C> avec le{" "}
            <ToolLink id="chmod-calculator" locale="fr">
              calculateur de chmod
            </ToolLink>
            .
          </Item>
          <Item>
            Convertissez une couleur hexadécimale en RGB et HSL avec le{" "}
            <ToolLink id="color-converter" locale="fr">
              convertisseur de couleurs
            </ToolLink>
            .
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Comment convertir un nombre décimal en hexadécimal ?",
      answer:
        "Tapez le nombre dans le champ Décimal (base 10). Le champ Hexadécimal (base 16) se met à jour pendant la saisie, en majuscules : 255 devient FF et 1000 devient 3E8.",
    },
    {
      question: "Puis-je coller une valeur hexadécimale avec le préfixe 0x ?",
      answer:
        "Oui. Dans le champ hexadécimal, 0x1F est lu comme 31. Le champ binaire accepte 0b et le champ octal 0o de la même manière. Le préfixe reste dans le champ où vous l'avez tapé, tandis que les autres champs affichent la valeur convertie.",
    },
    {
      question: "Gère-t-il les très grands nombres ?",
      answer:
        "Oui. La conversion utilise BigInt : il n'y a ni limite de taille ni arrondi. L'hexadécimal ffffffffffffffff donne exactement 18446744073709551615, et les valeurs de 256 bits se convertissent elles aussi exactement.",
    },
    {
      question: "Le convertisseur prend-il en charge les nombres négatifs ou les fractions ?",
      answer:
        "Les nombres négatifs sont pris en charge dans chaque champ : un signe moins en tête donne un résultat signé dans toutes les bases, donc le décimal -255 devient -FF en hexadécimal et le binaire -101 devient -5. Il ne produit pas de complément à deux. Les fractions ne sont pas prises en charge, et 3.9 est signalé comme chiffre invalide.",
    },
  ],
};
