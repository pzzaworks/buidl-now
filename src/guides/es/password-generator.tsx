import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Pool sizes, the entropy table and the no-digit odds are asserted in
// src/tools/__tests__/password-generator.test.tsx; the length handling, the symbol
// set and the other bit counts in src/tools/__tests__/password-generator-guide.test.tsx.

const entropyRows = [
  ["8", "38", "41", "48", "52"],
  ["12", "56", "62", "71", "78"],
  ["16", "75", "83", "95", "103"],
  ["20", "94", "103", "119", "129"],
  ["24", "113", "124", "143", "155"],
  ["32", "150", "165", "191", "207"],
];

export const guide: ToolGuide = {
  heading: "Generador de contraseñas: contraseñas aleatorias y seguras online",
  features: [
    "Longitud de 4 a 128 caracteres, 16 por defecto",
    "Minúsculas, mayúsculas, números y símbolos, cada uno activable por separado",
    "Caracteres aleatorios uniformes con crypto.getRandomValues, sin sesgo de módulo",
    "Copia la contraseña con un clic",
    "Funciona en tu navegador",
  ],
  body: (
    <>
      <Section title="Genera una contraseña segura">
        <P>
          Ajusta <strong>Longitud de la contraseña (4-128)</strong>, elige los{" "}
          <strong>Tipos de caracteres</strong> y pulsa <strong>Generar contraseña</strong>. El
          resultado aparece en <strong>Contraseña generada</strong> con un botón para copiarlo.
          Cada pulsación da una contraseña nueva.
        </P>
        <P>
          La longitud empieza en 16. Cualquier valor por debajo de 4, incluido el 0, se sube a 4;
          cualquier valor por encima de 128 se baja a 128, y si el campo queda vacío se vuelve a
          16. Si desmarcas los cuatro tipos de caracteres no queda nada de donde sacar, así que no
          se muestra ninguna contraseña.
        </P>
        <Table
          caption="Tipos de caracteres y sus tamaños"
          head={["Opción", "Caracteres", "Cantidad"]}
          rows={[
            ["Minúsculas (a-z)", <C key="c">abcdefghijklmnopqrstuvwxyz</C>, "26"],
            ["Mayúsculas (A-Z)", <C key="c">ABCDEFGHIJKLMNOPQRSTUVWXYZ</C>, "26"],
            ["Números (0-9)", <C key="c">0123456789</C>, "10"],
            ["Símbolos", <C key="c">{"!@#$%^&*()_+-=[]{}|;:,.<>?"}</C>, "26"],
            ["Los cuatro (por defecto)", "", "88"],
          ]}
        />
      </Section>

      <Section title="Cómo se eligen los caracteres">
        <P>
          Los tipos seleccionados se juntan en un único conjunto y cada posición se saca de él de
          forma independiente con{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues">
            crypto.getRandomValues
          </Ext>
          , la fuente de aleatoriedad criptográficamente segura del navegador. Un simple{" "}
          <C>value % 88</C> sobre un número aleatorio de 32 bits favorecería muy ligeramente a
          algunos caracteres, así que los valores que caen en el tramo superior incompleto se
          descartan y se vuelven a sacar (muestreo por rechazo). Todos los caracteres del conjunto
          tienen exactamente la misma probabilidad.
        </P>
        <P>
          Como cada posición es independiente, la herramienta no obliga a que haya un carácter de
          cada tipo. Con 16 caracteres de los 88, aproximadamente 1 de cada 7 contraseñas (el
          14,5 %) no lleva ningún dígito. Si un sitio exige un dígito o un símbolo y el resultado no
          lo tiene, genera otra.
        </P>
      </Section>

      <Section title="¿Qué longitud debe tener una contraseña?">
        <P>
          La fuerza de una contraseña aleatoria es su entropía en bits: longitud × log₂(tamaño del
          conjunto). Cada carácter del conjunto de 88 aporta unos 6,46 bits, un dígito solo apenas
          3,32, y cada bit adicional duplica el número de intentos que necesita un ataque de fuerza
          bruta.
        </P>
        <Table
          caption="Bits de entropía según longitud y conjunto de caracteres"
          head={["Longitud", "Minúsculas (26)", "Minúsculas + números (36)", "Letras + números (62)", "Los cuatro (88)"]}
          rows={entropyRows}
        />
        <P>
          La longitud rinde más que la variedad: 16 minúsculas (75 bits) superan a 8 caracteres de
          los cuatro tipos (52 bits). El valor por defecto, 16 caracteres de los cuatro tipos, da
          unos 103 bits. Si un sitio rechaza los símbolos, dos caracteres más lo compensan: 18
          letras y dígitos dan unos 107 bits. Estas cifras solo valen para contraseñas generadas al
          azar; una contraseña que inventas tú tiene mucha menos entropía de la que sugiere su
          longitud.
        </P>
        <P>
          La guía{" "}
          <Ext href="https://pages.nist.gov/800-63-4/sp800-63b.html">SP 800-63B-4</Ext> del NIST
          va en la misma dirección. Pide a los servicios exigir al menos 15 caracteres cuando la
          contraseña es el único factor (8 con un segundo factor), admitir al menos 64, eliminar
          reglas de composición como «una mayúscula y un símbolo», dejar de obligar a
          cambiarla periódicamente y permitir los gestores de contraseñas y la función de pegar.
        </P>
      </Section>

      <Section title="Símbolos que dan problemas">
        <P>
          El conjunto de símbolos no incluye comillas, barra invertida, acento grave, barra ni
          espacio, lo que evita los peores problemas de escapado. Aun así, algunos de sus
          caracteres requieren cuidado cuando la contraseña acaba fuera de un formulario de inicio
          de sesión:
        </P>
        <List>
          <Item>
            <C>$</C> se expande dentro de cadenas de shell entre comillas dobles, así que en la
            línea de comandos envuelve el valor en comillas simples.
          </Item>
          <Item>
            <C>#</C> inicia un comentario en scripts de shell y en muchos parsers de <C>.env</C>{" "}
            cuando el valor no va entre comillas.
          </Item>
          <Item>
            <C>@</C>, <C>:</C>, <C>?</C>, <C>#</C> y <C>&amp;</C> tienen significado en las URL, así
            que una contraseña dentro de una cadena de conexión como{" "}
            <C>postgres://user:pass@host</C> debe codificarse con porcentajes. El{" "}
            <ToolLink id="url-encoder" locale="es">
              codificador de URL
            </ToolLink>{" "}
            lo hace por ti.
          </Item>
        </List>
        <P>
          Para un secreto de máquina que solo vive en archivos de configuración, suele ser más
          sencillo desmarcar Símbolos y añadir longitud, o usar el{" "}
          <ToolLink id="random-string-generator" locale="es">
            generador de cadenas aleatorias
          </ToolLink>{" "}
          con el conjunto Hex o Alfanumérico.
        </P>
      </Section>

      <Section title="¿Es seguro un generador de contraseñas online?">
        <P>
          Depende de dónde sale la aleatoriedad y adónde va el resultado. Aquí la aleatoriedad sale
          de <C>crypto.getRandomValues</C>, no de <C>Math.random</C>, que no está pensado para
          secretos. La contraseña se crea en tu navegador; la herramienta no la envía a ningún
          servidor ni la guarda, así que si cierras la página sin copiarla, se pierde. Pégala
          directamente en tu gestor de contraseñas y no en notas, chats ni capturas de pantalla.
        </P>
        <List>
          <Item>Usa una contraseña distinta para cada cuenta, para que una filtración se quede en una sola.</Item>
          <Item>Activa la verificación en dos pasos donde el servicio la ofrezca.</Item>
          <Item>Cambia una contraseña cuando haya un motivo, como una brecha comunicada, no por calendario.</Item>
        </List>
        <P>
          Una contraseña no es una copia de seguridad de una wallet. Para crear una frase de
          recuperación para una wallet de criptomonedas, usa el{" "}
          <ToolLink id="mnemonic-generator" locale="es">
            generador de mnemónicos BIP39
          </ToolLink>
          , y para obtener la huella de un texto en lugar de proteger una cuenta, usa el{" "}
          <ToolLink id="hash-generator" locale="es">
            generador de hashes
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Qué longitud debe tener mi contraseña?",
      answer:
        "Al menos 15 caracteres cuando la contraseña es lo único que protege la cuenta, que es el mínimo que la guía NIST SP 800-63B-4 pide exigir a los servicios. El valor por defecto aquí, 16 caracteres de los cuatro tipos, da unos 103 bits de entropía. Con un gestor de contraseñas, usar 20 o más no cuesta nada.",
    },
    {
      question: "¿Todas las contraseñas generadas llevan un número y un símbolo?",
      answer:
        "No necesariamente. Cada carácter se saca de forma independiente del conjunto que elijas, así que aproximadamente 1 de cada 7 contraseñas de 16 caracteres no lleva ningún dígito. Si un sitio lo exige, genera otra.",
    },
    {
      question: "¿Es seguro este generador de contraseñas?",
      answer:
        "La aleatoriedad sale del generador criptográfico del navegador, crypto.getRandomValues, con muestreo por rechazo para que todos los caracteres tengan la misma probabilidad. La contraseña se crea en tu navegador y no se envía a ningún sitio ni se guarda.",
    },
    {
      question: "¿Debo incluir símbolos?",
      answer:
        "Los símbolos aportan más entropía por carácter, pero la longitud aporta más. Si un sitio o un archivo de configuración tiene problemas con los símbolos, desmárcalos y añade dos caracteres: 18 letras y dígitos dan unos 107 bits, más que 16 caracteres con símbolos.",
    },
    {
      question: "¿Se guardan las contraseñas que genero?",
      answer:
        "No. La herramienta mantiene la contraseña solo en la página y no la envía ni la guarda. Si recargas o cierras la página, se pierde, así que cópiala antes en tu gestor de contraseñas.",
    },
  ],
};
