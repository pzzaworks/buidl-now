import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/punycode-guide.test.tsx,
// and the encodings are checked against Node.js's url.domainToASCII().

export const guide: ToolGuide = {
  heading: "Convertidor de Punycode para nombres de dominio internacionalizados",
  features: [
    "Convierte nombres de dominio Unicode a la forma Punycode (xn--)",
    "Decodifica etiquetas xn-- de vuelta a Unicode",
    "Conversión etiqueta por etiqueta; las etiquetas ASCII se dejan como están",
    "Pega una URL completa o una dirección de email: solo se convierte el nombre de host",
    "Errores claros para etiquetas xn-- no válidas y caracteres no permitidos",
    "Algoritmo Punycode de RFC 3492, incluidos los emojis y otros caracteres fuera del BMP",
    "Funciona en tu navegador",
  ],
  body: (
    <>
      <Section title="Convierte un nombre de dominio">
        <P>
          Elige <strong>Codificar (Unicode a Punycode)</strong> o{" "}
          <strong>Decodificar (Punycode a Unicode)</strong>, escribe un nombre de dominio y pulsa{" "}
          <strong>Codificar a Punycode</strong> o <strong>Decodificar a Unicode</strong>. El
          resultado aparece debajo con un botón para copiarlo. <strong>Restablecer</strong> borra
          la entrada y el resultado.
        </P>
        <Table
          caption="Dominios Unicode y su forma Punycode"
          head={["Unicode", "Punycode"]}
          rows={[
            [<C key="u">münchen.de</C>, <C key="p">xn--mnchen-3ya.de</C>],
            [<C key="u">bücher.example</C>, <C key="p">xn--bcher-kva.example</C>],
            [<C key="u">faß.de</C>, <C key="p">xn--fa-hia.de</C>],
            [<C key="u">例え.テスト</C>, <C key="p">xn--r8jz45g.xn--zckzah</C>],
            [<C key="u">ドメイン名例.jp</C>, <C key="p">xn--eckwd4c7cu47r2wf.jp</C>],
          ]}
        />
        <P>
          El dominio se divide por los puntos y cada etiqueta se convierte por separado. Las
          etiquetas que ya son ASCII simple, como <C>de</C> o <C>example</C>, no se modifican. Al
          decodificar se convierte cada etiqueta que empieza por <C>xn--</C> y el resto se deja
          igual.
        </P>
      </Section>

      <Section title="Cómo funciona Punycode">
        <P>
          El DNS solo admite letras, dígitos y guiones. Los nombres de dominio internacionalizados
          (IDN) lo resuelven guardando cada etiqueta no ASCII en una forma ASCII, definida por{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc3492">RFC 3492 (Punycode)</Ext> y usada
          por{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc5891">IDNA2008 (RFC 5891)</Ext>:
        </P>
        <List ordered>
          <Item>
            Primero se copian todos los caracteres ASCII de la etiqueta, seguidos de un guion:{" "}
            <C>münchen</C> empieza por <C>mnchen-</C>.
          </Item>
          <Item>
            Los caracteres no ASCII y sus posiciones se codifican como un número compacto escrito
            con <C>a-z</C> y <C>0-9</C>: aquí <C>3ya</C> significa «inserta ü en la posición 1».
          </Item>
          <Item>
            El prefijo <C>xn--</C> marca la etiqueta como codificada, lo que da{" "}
            <C>xn--mnchen-3ya</C>.
          </Item>
        </List>
        <P>
          Una etiqueta escrita por completo en otro sistema de escritura no tiene parte ASCII ni
          guion separador, como en <C>xn--r8jz45g</C> para <C>例え</C>. La herramienta también
          admite caracteres fuera del Plano Multilingüe Básico: <C>😀.example</C> se codifica
          como <C>xn--e28h.example</C>, aunque la mayoría de los registros no aceptan dominios
          con emojis.
        </P>
      </Section>

      <Section title="URLs, direcciones de email y listas">
        <P>
          Puedes pegar una URL completa o una dirección de email. Solo se convierte el nombre de
          host; el esquema, el nombre de usuario, el puerto, la ruta, la query y el fragmento se
          mantienen exactamente como los escribiste:
        </P>
        <Table
          caption="Nombres de host dentro de URLs y direcciones"
          head={["Entrada", "Resultado"]}
          rows={[
            [<C key="i">https://münchen.de/path</C>, <C key="o">https://xn--mnchen-3ya.de/path</C>],
            [<C key="i">info@münchen.de</C>, <C key="o">info@xn--mnchen-3ya.de</C>],
          ]}
        />
        <P>
          La ruta no se codifica con porcentajes, así que el texto no ASCII que va después del
          host se queda como está; usa el{" "}
          <ToolLink id="url-encoder" locale="es">
            codificador de URL
          </ToolLink>{" "}
          para esa parte. Escribe un dominio o una URL por línea para convertir varios a la vez.
          La decodificación funciona igual, así que <C>https://xn--mnchen-3ya.de/path</C> se
          decodifica como <C>https://münchen.de/path</C>.
        </P>
      </Section>

      <Section title="Etiquetas no válidas">
        <P>
          Al decodificar se comprueba cada etiqueta <C>xn--</C> y, en lugar de devolverla sin
          cambios, se muestra un error que nombra la etiqueta. Una etiqueta se rechaza cuando:
        </P>
        <List>
          <Item>
            contiene caracteres que no son dígitos de Punycode, como en <C>xn--zz!.com</C>:{" "}
            <C>Etiqueta xn--zz!: Punycode no válido: dígito no válido</C>;
          </Item>
          <Item>
            está cortada, como en <C>xn--mnchen-3y.de</C>: <C>fin inesperado de la entrada</C>;
          </Item>
          <Item>
            se decodifica en un carácter que ningún dominio puede contener, como un carácter de
            control: <C>xn--a</C> es Punycode válido para U+0080, así que la herramienta indica{" "}
            <C>U+0080 no está permitido en un nombre de dominio</C>;
          </Item>
          <Item>
            se decodifica en ASCII simple, como en <C>xn--abc-.com</C>, que debe escribirse sin el
            prefijo;
          </Item>
          <Item>no es la codificación estándar del texto en que se decodifica.</Item>
        </List>
        <P>
          La codificación aplica la misma comprobación de caracteres, así que{" "}
          <C>mün chen.de</C> indica que U+0020, el espacio, no está permitido.
        </P>
      </Section>

      <Section title="Lo que el convertidor no hace">
        <P>
          La herramienta aplica el algoritmo Punycode con las comprobaciones anteriores, no el
          procesamiento IDNA completo que hace un navegador o un registrador:
        </P>
        <List>
          <Item>
            <strong>Las mayúsculas solo se pasan a minúsculas en las etiquetas codificadas.</strong>{" "}
            Una etiqueta con caracteres no ASCII se pasa a minúsculas antes de codificarla, pero
            las etiquetas ASCII conservan sus mayúsculas: <C>MÜNCHEN.DE</C> da{" "}
            <C>xn--mnchen-3ya.DE</C>. El DNS no distingue mayúsculas y minúsculas, así que sigue
            funcionando, pero lo habitual es escribirlo en minúsculas.
          </Item>
          <Item>
            <strong>Sin normalización ni reglas de registro.</strong> La entrada no se normaliza a
            NFC, no se mapea como exige{" "}
            <Ext href="https://www.unicode.org/reports/tr46/">UTS #46</Ext> y no se comprueba si
            mezcla sistemas de escritura ni el límite de 63 caracteres por etiqueta. Por eso, un
            resultado de esta herramienta puede ser un nombre que ningún registro emitiría.
          </Item>
        </List>
      </Section>

      <Section title="Cómo detectar dominios que se hacen pasar por otros">
        <P>
          Algunas letras de otros sistemas de escritura son idénticas a las latinas. La{" "}
          <C>а</C> cirílica (U+0430) se parece a una <C>a</C> latina, así que{" "}
          <C>аpple.com</C> escrito con ella es un dominio distinto: esta herramienta lo codifica
          como <C>xn--pple-43d.com</C>. Los atacantes registran nombres así para phishing, una
          técnica conocida como ataque homógrafo IDN.
        </P>
        <P>
          Decodificar el Punycode de un enlace sospechoso revela lo que imita:{" "}
          <C>xn--80ak6aa92e.com</C> se decodifica como <C>аррӏе.com</C>, escrito por completo con
          letras cirílicas. Precisamente por eso los navegadores muestran la forma{" "}
          <C>xn--</C> en muchos nombres que mezclan sistemas de escritura. Si aparece un nombre{" "}
          <C>xn--</C> donde esperabas una marca conocida, decodifícalo aquí antes de fiarte.
        </P>
      </Section>

      <Section title="Privado por defecto">
        <P>
          La conversión se ejecuta en tu navegador con una implementación de Punycode integrada.
          La herramienta no hace ninguna consulta DNS ni ninguna petición de red, y no guarda nada.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            <ToolLink id="url-encoder" locale="es">
              Codificador de URL
            </ToolLink>{" "}
            para la ruta y la query de una URL, que usan codificación por porcentajes en lugar de
            Punycode.
          </Item>
          <Item>
            <ToolLink id="unicode-escape" locale="es">
              Codificador de escape Unicode
            </ToolLink>{" "}
            para ver el punto de código de cada carácter de un nombre sospechoso.
          </Item>
          <Item>
            <ToolLink id="ens-resolver" locale="es">
              Resolutor de nombres ENS
            </ToolLink>{" "}
            para nombres de Ethereum Name Service, que siguen sus propias reglas de normalización
            en lugar de IDNA.
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="es">
              Generador de slugs
            </ToolLink>{" "}
            para rutas de URL solo en ASCII.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Qué es Punycode?",
      answer:
        "Punycode, definido en RFC 3492, es una forma de escribir texto Unicode solo con las letras ASCII, los dígitos y los guiones que admite el DNS. Los nombres de dominio internacionalizados guardan cada etiqueta no ASCII en esta forma con un prefijo xn--.",
    },
    {
      question: "¿Qué significa xn-- en un nombre de dominio?",
      answer:
        "Marca una etiqueta codificada con Punycode. Decodifícala para ver el nombre Unicode original; por ejemplo, xn--mnchen-3ya.de es münchen.de.",
    },
    {
      question: "¿Cómo convierto un IDN a Punycode?",
      answer:
        "Elige Codificar (Unicode a Punycode), escribe el dominio o una URL completa y pulsa Codificar a Punycode. Cada etiqueta no ASCII del nombre de host se convierte en una etiqueta xn--, mientras que las etiquetas ASCII y el resto de la URL no cambian.",
    },
    {
      question: "¿Puede Punycode revelar dominios de phishing?",
      answer:
        "Sí. Los dominios que imitan a otros suelen usar letras de otros sistemas de escritura que se parecen a las latinas. Decodificar la forma xn-- muestra los caracteres reales; por ejemplo, xn--80ak6aa92e.com se decodifica en un nombre escrito con letras cirílicas que parece apple.com.",
    },
  ],
};
