import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Los tamaños de los conjuntos, la tabla de entropía y las demás cifras de esta guía
// se comprueban en src/tools/__tests__/password-generator.test.tsx.
const entropyRows = [
  ["8", "38", "41", "48", "52"],
  ["12", "56", "62", "71", "78"],
  ["16", "75", "83", "95", "103"],
  ["20", "94", "103", "119", "129"],
  ["24", "113", "124", "143", "155"],
  ["32", "150", "165", "191", "207"],
];

const nistUrl = "https://pages.nist.gov/800-63-4/sp800-63b.html";

export const guide: ToolGuide = {
  heading: "Generador de contraseñas seguras y aleatorias",
  features: [
    "Longitud de 4 a 128 caracteres (16 por defecto)",
    "Minúsculas, mayúsculas, números y símbolos",
    "Aleatoriedad de crypto.getRandomValues sin sesgo de módulo",
    "Botón para copiar la contraseña generada",
  ],
  body: (
    <>
      <Section title="Genera una contraseña segura">
        <P>
          Elige la longitud, marca los tipos de caracteres que quieres y pulsa{" "}
          <strong>Generar contraseña</strong>. La longitud va de 4 a 128 caracteres y empieza en
          16; si escribes un número fuera de ese rango, la herramienta lo ajusta al límite más
          cercano. Hay cuatro tipos que puedes combinar: minúsculas (26 letras, a-z), mayúsculas
          (26, A-Z), números (10, 0-9) y símbolos (26: <C>{"!@#$%^&*()_+-=[]{}|;:,.<>?"}</C>). Con
          los cuatro activados, cada carácter sale de un conjunto de 88.
        </P>
        <P>
          Cada carácter se elige con <C>crypto.getRandomValues</C>, el generador criptográfico
          del navegador (Web Crypto API), y con muestreo por rechazo: los valores que harían que
          unos caracteres salieran más que otros se descartan y se vuelven a sacar. Así todos los
          caracteres del conjunto tienen exactamente la misma probabilidad. La contraseña se
          genera en tu navegador; la herramienta no la envía a ningún servidor ni la guarda.
        </P>
      </Section>

      <Section title="Cómo crear una contraseña segura en 3 pasos">
        <List ordered>
          <Item>
            <strong>Elige la longitud.</strong> Para una cuenta normal, 16 caracteres o más. Si
            la contraseña es lo único que protege la cuenta, no bajes de 15.
          </Item>
          <Item>
            <strong>Marca los tipos de caracteres.</strong> Deja los cuatro activados salvo que
            el sitio no acepte símbolos; en ese caso, desmárcalos y sube la longitud un par de
            caracteres para compensar.
          </Item>
          <Item>
            <strong>Genera y copia.</strong> Pulsa el botón, copia el resultado con el icono de
            copiar y guárdalo directamente en tu gestor de contraseñas antes de cerrar la página.
          </Item>
        </List>
        <P>
          Ten en cuenta que cada posición se sortea por separado, así que la herramienta no
          garantiza que aparezca al menos un carácter de cada tipo. Con 16 caracteres de los 88,
          aproximadamente 1 de cada 7 contraseñas no lleva ningún número. Si un sitio exige un
          número o un símbolo y el resultado no lo tiene, simplemente genera otra.
        </P>
      </Section>

      <Section title="¿Qué longitud debe tener una contraseña?">
        <P>
          La fuerza de una contraseña aleatoria se mide en bits de entropía: longitud ×
          log₂(tamaño del conjunto). Cada carácter elegido entre 88 aporta unos 6,46 bits; un
          dígito solo aporta 3,32. Cada bit más duplica el número de intentos que necesitaría un
          ataque de fuerza bruta. La tabla muestra los bits aproximados según la longitud y los
          tipos que marques:
        </P>
        <Table
          caption="Bits de entropía según longitud y conjunto de caracteres"
          head={[
            "Longitud",
            "Solo minúsculas (26)",
            "Minúsculas + números (36)",
            "Letras + números (62)",
            "Los cuatro tipos (88)",
          ]}
          rows={entropyRows}
        />
        <P>
          Fíjate en que alargar rinde más que añadir tipos: 16 minúsculas (75 bits) superan a 8
          caracteres con los cuatro tipos (52 bits). Los valores por defecto (16 caracteres,
          cuatro tipos) dan unos 103 bits, es decir, alrededor de 2<sup>103</sup> combinaciones
          posibles, todas igual de probables. Estos cálculos solo valen para contraseñas generadas al azar; una contraseña que
          inventas tú tiene mucha menos entropía de la que sugiere su longitud.
        </P>
        <P>
          La guía del NIST estadounidense,{" "}
          <Ext href={nistUrl}>SP 800-63B-4</Ext>, va en la misma dirección: pide a los servicios
          exigir al menos 15 caracteres cuando la contraseña es el único factor de autenticación
          (8 si se usa con un segundo factor), admitir al menos 64, no imponer reglas de
          composición como &quot;una mayúscula y un símbolo&quot;, no obligar a cambiarla
          periódicamente y permitir los gestores de contraseñas y la función de pegar.
        </P>
      </Section>

      <Section title="¿Es seguro usar un generador de contraseñas online?">
        <P>
          Depende de cómo esté hecho. Lo que importa es de dónde sale el azar y adónde va el
          resultado. Aquí el azar sale de <C>crypto.getRandomValues</C>, no de{" "}
          <C>Math.random</C> (que no es criptográfico y no debe usarse para contraseñas), y la
          contraseña se crea en tu navegador sin enviarse a ningún servidor ni guardarse en
          ningún sitio. Buidl Now! no tiene cuentas ni almacena lo que generas: si cierras la
          página sin copiarla, la contraseña se pierde.
        </P>
        <P>
          Lo más seguro es pegarla directamente en tu gestor de contraseñas y no dejarla en notas,
          chats ni capturas de pantalla. Si necesitas otro tipo de valor aleatorio, como un token
          o un identificador, el generador de{" "}
          <ToolLink id="random-string-generator" locale="es">
            cadenas aleatorias
          </ToolLink>{" "}
          sirve mejor; y para comprobar la integridad de un archivo o un texto puedes{" "}
          <ToolLink id="hash-generator" locale="es">
            generar un hash
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Consejos para contraseñas seguras">
        <List>
          <Item>
            <strong>Una contraseña distinta para cada cuenta.</strong> Cuando se filtra la base de
            datos de un servicio, los atacantes prueban esas mismas credenciales en otros sitios.
            Si no las repites, la filtración se queda en una sola cuenta.
          </Item>
          <Item>
            <strong>Usa un gestor de contraseñas.</strong> Nadie recuerda decenas de contraseñas
            aleatorias de 16 caracteres; un gestor las guarda cifradas y las rellena por ti.
          </Item>
          <Item>
            <strong>Activa la verificación en dos pasos (2FA).</strong> Una app de autenticación
            o una llave de seguridad protege la cuenta aunque alguien consiga la contraseña.
          </Item>
          <Item>
            <strong>Cámbiala cuando haya motivo</strong>, por ejemplo si el servicio comunica una
            brecha, no por calendario.
          </Item>
          <Item>
            <strong>Para lo que tengas que teclear de memoria, usa una frase de contraseña.</strong>{" "}
            Son varias palabras elegidas al azar de una lista, por ejemplo tirando dados con el
            método Diceware y su lista de 7776 palabras: cada palabra aporta unos 12,9 bits, así
            que seis palabras dan unos 78 bits y se recuerdan mejor que 12 caracteres sueltos.
            Esta herramienta no genera frases de contraseña; úsalas para la contraseña maestra de
            tu gestor o el inicio de sesión del ordenador.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo funciona un generador de contraseñas?",
      answer:
        "Junta los tipos de caracteres que eliges en un conjunto y saca de él un carácter al azar para cada posición. Este generador usa crypto.getRandomValues con muestreo por rechazo, de modo que los 88 caracteres posibles tienen la misma probabilidad. Todo ocurre en tu navegador.",
    },
    {
      question: "¿Es seguro el generador de contraseñas?",
      answer:
        "Sí, para crear contraseñas: el azar sale del generador criptográfico del navegador y la contraseña no se envía a ningún servidor ni se guarda. La seguridad final depende de lo que hagas después: guárdala en un gestor de contraseñas y no la reutilices en otras cuentas.",
    },
    {
      question: "¿Qué longitud debe tener mi contraseña?",
      answer:
        "Al menos 15 caracteres si la contraseña es lo único que protege la cuenta, que es el mínimo que la guía NIST SP 800-63B-4 pide a los servicios. Con los cuatro tipos de caracteres, 16 caracteres dan unos 103 bits de entropía. Si el sitio lo permite, ir a 20 o más no cuesta nada con un gestor.",
    },
    {
      question: "¿Qué hace que una contraseña sea segura?",
      answer:
        "Que sea larga, aleatoria y única. La longitud y el azar aportan la entropía; que sea única evita que una filtración en un sitio abra tus otras cuentas. Mezclar tipos de caracteres ayuda, pero añadir longitud ayuda más.",
    },
    {
      question: "¿Se guardan las contraseñas que genero?",
      answer:
        "No. La herramienta crea la contraseña en tu navegador y no la envía ni la almacena, y Buidl Now! no tiene cuentas de usuario. Si cierras o recargas la página sin copiarla, se pierde, así que pégala en tu gestor de contraseñas antes de salir.",
    },
    {
      question: "¿Cuál es la diferencia entre una contraseña y una frase de contraseña?",
      answer:
        "Una contraseña aleatoria es una cadena de caracteres sueltos, corta para su entropía y pensada para guardarse en un gestor. Una frase de contraseña son varias palabras elegidas al azar, más larga pero más fácil de recordar y teclear: seis palabras de una lista de 7776 dan unos 78 bits. Esta herramienta genera contraseñas, no frases.",
    },
  ],
};
