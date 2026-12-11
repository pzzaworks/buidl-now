import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/case-converter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Convertidor de mayúsculas y minúsculas: camelCase, snake_case, kebab-case y más",
  features: [
    "Ocho estilos a la vez: MAYÚSCULAS, minúsculas, Tipo Título, camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE",
    "Separa las palabras por espacios, guiones bajos, guiones, fronteras de camelCase y siglas",
    "Convierte la entrada de varias líneas línea a línea",
    "Conversión en directo mientras escribes",
    "Copia cada resultado con un clic",
    "Se ejecuta en tu navegador",
  ],
  body: (
    <>
      <Section title="Convierte texto a cualquier estilo">
        <P>
          Escribe o pega en <strong>Texto de entrada</strong> y los ocho resultados de{" "}
          <strong>Conversiones</strong> se actualizan mientras escribes. Cada uno tiene su propio
          botón para copiar, así que puedes coger el que necesites sin elegir antes un modo.
        </P>
        <Table
          caption="Todas las conversiones de user profile data"
          head={["Estilo", "Resultado para user profile data", "Habitual en"]}
          rows={[
            ["MAYÚSCULAS", <C key="r">USER PROFILE DATA</C>, "Encabezados, etiquetas"],
            ["minúsculas", <C key="r">user profile data</C>, "Normalizar texto antes de compararlo"],
            ["Tipo Título", <C key="r">User Profile Data</C>, "Títulos, elementos de menú"],
            ["camelCase", <C key="r">userProfileData</C>, "Variables y funciones de JavaScript y Solidity"],
            ["PascalCase", <C key="r">UserProfileData</C>, "Clases, tipos, componentes de React, contratos de Solidity"],
            ["snake_case", <C key="r">user_profile_data</C>, "Python, Rust, columnas SQL"],
            ["kebab-case", <C key="r">user-profile-data</C>, "URLs, clases CSS, nombres de archivo, flags de CLI"],
            ["CONSTANT_CASE", <C key="r">USER_PROFILE_DATA</C>, "Constantes, variables de entorno"],
          ]}
        />
      </Section>

      <Section title="Dos tipos de conversión">
        <P>
          Los tres primeros resultados solo cambian las mayúsculas y minúsculas y dejan el resto
          del texto intacto:
        </P>
        <List>
          <Item>
            <strong>MAYÚSCULAS</strong> y <strong>minúsculas</strong> cambian todas las letras y
            conservan los espacios, la puntuación y los separadores, así que{" "}
            <C>user_id-v2 field</C> se convierte en <C>USER_ID-V2 FIELD</C>.
          </Item>
          <Item>
            <strong>Tipo Título</strong> pasa el texto a minúsculas y luego pone en mayúscula la
            primera letra de cada palabra separada por espacios, manteniendo el espaciado tal
            cual. Pone en mayúscula todas las palabras, incluidas las cortas como «of» y «the», y
            no separa por guiones bajos ni guiones: <C>user_id-v2 field</C> se convierte en{" "}
            <C>User_id-v2 Field</C>.
          </Item>
        </List>
        <P>
          Los otros cinco son estilos de identificador. Primero dividen el texto en palabras y
          luego las unen con la regla propia de cada estilo. Las separaciones entre palabras se
          detectan en los espacios, los guiones bajos (<C>_</C>), los guiones (<C>-</C>), allí
          donde una minúscula o un dígito va seguido de una mayúscula, y al final de una serie
          de mayúsculas seguida de una palabra con inicial mayúscula. Así,{" "}
          <C>user_id-v2 field</C> se convierte en <C>userIdV2Field</C>, <C>user_id_v2_field</C>{" "}
          y <C>user-id-v2-field</C>, y <C>HELLO_WORLD</C> se convierte en <C>helloWorld</C>. Eso
          hace que la herramienta sea útil para renombrar entre lenguajes, por ejemplo un{" "}
          <C>balanceOf</C> de Solidity a un <C>balance_of</C> al estilo de Python.
        </P>
      </Section>

      <Section title="Siglas, números y puntuación">
        <P>
          Las siglas y los números se separan como lo hacen la mayoría de las librerías de
          nombres. Una sigla se convierte en una sola palabra, así que en camelCase y PascalCase
          se escribe con una sola mayúscula:
        </P>
        <Table
          caption="Cómo se separan las siglas, los números y la puntuación"
          head={["Entrada", "camelCase", "snake_case", "Por qué"]}
          rows={[
            [<C key="i">getUserID</C>, <C key="c">getUserId</C>, <C key="s">get_user_id</C>, "Una sigla al final se convierte en una sola palabra"],
            [<C key="i">tokenURI</C>, <C key="c">tokenUri</C>, <C key="s">token_uri</C>, "Igual: la sigla pasa a minúsculas tras su primera letra"],
            [<C key="i">XMLHttpRequest</C>, <C key="c">xmlHttpRequest</C>, <C key="s">xml_http_request</C>, "Una serie de mayúsculas termina antes de la siguiente palabra con inicial mayúscula"],
            [<C key="i">parseHTMLString</C>, <C key="c">parseHtmlString</C>, <C key="s">parse_html_string</C>, "Igual, con la sigla en medio"],
            [<C key="i">ERC20Token</C>, <C key="c">erc20Token</C>, <C key="s">erc20_token</C>, "Un dígito seguido de una mayúscula inicia una palabra nueva"],
            [<C key="i">tokenId2</C>, <C key="c">tokenId2</C>, <C key="s">token_id2</C>, "Un dígito detrás de una letra se queda en la misma palabra"],
            [<C key="i">first.last name</C>, <C key="c">first.lastName</C>, <C key="s">first.last_name</C>, "Los puntos no son separadores"],
            [<C key="i">don&apos;t stop</C>, <C key="c">don&apos;tStop</C>, <C key="s">don&apos;t_stop</C>, "Los apóstrofos se conservan"],
          ]}
        />
        <P>
          Los puntos y los apóstrofos no son separadores. Sustitúyelos antes por un espacio si
          deben separar palabras. Tipo Título pasa a minúsculas el resto de cada palabra, así que{" "}
          <C>getUserID</C> se convierte en <C>Getuserid</C> e <C>iPhone 15 pro</C> se convierte
          en <C>Iphone 15 Pro</C>.
        </P>
        <P>
          Las letras con tilde funcionan, porque la herramienta usa las funciones de mayúsculas y
          minúsculas de JavaScript, que entienden Unicode: <C>café au lait</C> se convierte en{" "}
          <C>caféAuLait</C> y <C>CAFÉ_AU_LAIT</C>. Las fronteras entre mayúsculas y minúsculas
          funcionan con letras de cualquier escritura, así que <C>étatCivil</C> se convierte en{" "}
          <C>état_civil</C>.
        </P>
        <P>
          La entrada de varias líneas se convierte línea a línea, y los resultados conservan los
          saltos de línea, así que puedes pegar una lista de nombres y convertirlos todos a la
          vez. Las líneas vacías siguen vacías. Las tres líneas <C>user id</C>,{" "}
          <C>XMLHttpRequest</C> y <C>balanceOf</C> se convierten en <C>user_id</C>,{" "}
          <C>xml_http_request</C> y <C>balance_of</C> en snake_case, todavía una por línea.
        </P>
      </Section>

      <Section title="Convenciones de nombres por lenguaje">
        <P>
          La mayoría de las guías de estilo fijan el estilo según el tipo de nombre y no según el
          proyecto. Dos que conviene conocer: la{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/style-guide.html#naming-conventions">
            guía de estilo de Solidity
          </Ext>{" "}
          usa CapWords (PascalCase) para contratos, eventos y structs, mixedCase (camelCase) para
          funciones y variables y UPPER_CASE_WITH_UNDERSCORES para constantes.{" "}
          <Ext href="https://peps.python.org/pep-0008/#naming-conventions">PEP 8</Ext> usa
          snake_case para las funciones y variables de Python y CapWords para las clases.
        </P>
      </Section>

      <Section title="Privado por defecto">
        <P>
          Todas las conversiones son operaciones de cadenas en tu navegador. La herramienta no
          hace ninguna petición de red con tu texto ni lo guarda.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            Crea un slug apto para URL a partir de un título con el{" "}
            <ToolLink id="slug-generator" locale="es">generador de slugs</ToolLink>.
          </Item>
          <Item>
            Cuenta palabras y caracteres con el{" "}
            <ToolLink id="text-analyzer" locale="es">analizador de texto</ToolLink>.
          </Item>
          <Item>
            Obtén el selector de una función de Solidity renombrada con la herramienta de{" "}
            <ToolLink id="function-selector" locale="es">selector de función</ToolLink>. Cambiar
            las mayúsculas y minúsculas del nombre de una función cambia su selector.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo convierto camelCase a snake_case?",
      answer:
        "Pega el nombre en Texto de entrada y copia el resultado snake_case. La herramienta separa las palabras donde una minúscula va seguida de una mayúscula, así que balanceOf se convierte en balance_of.",
    },
    {
      question: "¿Qué diferencia hay entre camelCase y PascalCase?",
      answer:
        "Los dos unen las palabras sin separadores y ponen en mayúscula la inicial de cada palabra. camelCase deja la primera palabra en minúsculas (userProfileData) y PascalCase también la pone en mayúscula (UserProfileData).",
    },
    {
      question: "¿Cómo se separan siglas como XMLHttpRequest?",
      answer:
        "Una serie de mayúsculas es una sola palabra, y termina antes de la última mayúscula cuando esa mayúscula inicia una palabra en minúsculas. XMLHttpRequest se convierte en xml_http_request en snake_case y en xmlHttpRequest en camelCase, y getUserID se convierte en get_user_id.",
    },
    {
      question: "¿Tipo Título sigue las reglas de AP o de Chicago?",
      answer:
        "No. Pone en mayúscula la primera letra de cada palabra separada por espacios, incluidas las palabras cortas, y pasa a minúsculas el resto de cada palabra.",
    },
  ],
};
