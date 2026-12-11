import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";
import { exampleJwt, exampleJwtHeader, exampleJwtPayload } from "@/guides/en/jwt-decoder";

// The example token, its decoded parts and every error message below are asserted in
// src/tools/__tests__/jwt-decoder-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Decodificador de JWT: lee el header y el payload de un JSON Web Token",
  features: [
    "Decodifica un JWT en cuanto lo pegas",
    "Header y payload mostrados como JSON formateado, con botones de copiar",
    "Timestamps iat, exp y nbf mostrados como fechas en tu hora local",
    "Muestra los segmentos Base64url sin procesar y la firma",
    "Errores claros para tokens mal formados",
    "Se ejecuta en tu navegador; el token nunca se envía a ningún sitio",
  ],
  body: (
    <>
      <Section title="Decodifica un JWT">
        <P>
          Pega un token en <strong>Token JWT</strong>. Se decodifica al instante, sin pulsar
          ningún botón, en tres paneles:
        </P>
        <List>
          <Item>
            <strong>Header</strong>: el segmento codificado y el JSON decodificado, normalmente el
            algoritmo de firma (<C>alg</C>) y el tipo (<C>typ</C>).
          </Item>
          <Item>
            <strong>Payload</strong>: el segmento codificado, los claims decodificados como JSON y
            una lista <strong>Claims de timestamp</strong> que convierte <C>iat</C>, <C>exp</C> y{" "}
            <C>nbf</C> en fechas legibles con la zona horaria y el formato locales de tu navegador.
          </Item>
          <Item>
            <strong>Firma</strong>: el tercer segmento, tal como aparece en el token.
          </Item>
        </List>
        <Pre label="Token JWT">{exampleJwt}</Pre>
        <Pre label="Header, decodificado">{JSON.stringify(exampleJwtHeader, null, 2)}</Pre>
        <Pre label="Payload, decodificado">{JSON.stringify(exampleJwtPayload, null, 2)}</Pre>
        <P>
          Aquí <C>iat</C> es 1516239022, que corresponde a 2018-01-18 01:30:22 UTC; la lista
          Claims de timestamp lo muestra como <strong>Emitido en (iat)</strong> en tu propia zona
          horaria.
        </P>
      </Section>

      <Section title="Cómo se construye un JWT">
        <P>
          Un JSON Web Token, definido en{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7519">RFC 7519</Ext>, son tres segmentos
          Base64url separados por puntos: <C>header.payload.signature</C>. El header y el payload
          son objetos JSON. La firma se calcula sobre los dos primeros segmentos con el algoritmo
          indicado en el header, siguiendo{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7515">JSON Web Signature (RFC 7515)</Ext>
          . Base64url es Base64 con <C>-</C> y <C>_</C> en lugar de <C>+</C> y <C>/</C> y sin el
          relleno <C>=</C>; el decodificador restaura el relleno antes de decodificar.
        </P>
        <Table
          caption="Claims registrados de JWT"
          head={["Claim", "Nombre", "Significado"]}
          rows={[
            [<C key="c">iss</C>, "Issuer (emisor)", "Quién creó y firmó el token"],
            [<C key="c">sub</C>, "Subject (sujeto)", "A quién se refiere el token, normalmente un ID de usuario"],
            [<C key="c">aud</C>, "Audience (audiencia)", "A qué servicio va destinado el token"],
            [<C key="c">exp</C>, "Expiration time (caducidad)", "Segundos Unix a partir de los cuales el token debe rechazarse"],
            [<C key="c">nbf</C>, "Not before (no antes de)", "Segundos Unix antes de los cuales el token debe rechazarse"],
            [<C key="c">iat</C>, "Issued at (emitido en)", "Segundos Unix en que se creó el token"],
            [<C key="c">jti</C>, "JWT ID", "Un ID único, usado para detectar reutilizaciones (replays)"],
          ]}
        />
        <P>
          Los tres claims de tiempo están en segundos, no en milisegundos. Para comprobar uno a
          mano, pégalo en el{" "}
          <ToolLink id="epoch-converter" locale="es">
            conversor de epoch
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Decodificar no es verificar">
        <P>
          Esta herramienta solo decodifica. No comprueba la firma ni compara <C>exp</C> o{" "}
          <C>nbf</C> con la hora actual, así que un token falsificado o caducado se decodifica
          igual de bien que uno válido. Cualquiera que tenga un token puede leer su payload de la
          misma forma, lo que significa que:
        </P>
        <List>
          <Item>
            Nunca debes poner secretos, contraseñas ni datos personales sensibles en el payload de
            un JWT, salvo que el token también esté cifrado (JWE).
          </Item>
          <Item>
            Nunca debes fiarte de los claims en el servidor sin verificar la firma con una
            biblioteca mantenida, y debes fijar los algoritmos que aceptas. Los tokens con{" "}
            <C>{`"alg": "none"`}</C> o con un algoritmo inesperado deben rechazarse.
          </Item>
          <Item>
            Comprueba <C>exp</C>, <C>nbf</C>, <C>iss</C> y <C>aud</C> en cada petición.{" "}
            <Ext href="https://www.rfc-editor.org/rfc/rfc8725">RFC 8725</Ext>, las buenas
            prácticas actuales para JWT, enumera los ataques habituales.
          </Item>
        </List>
      </Section>

      <Section title="Mensajes de error y errores comunes">
        <Table
          caption="Errores del decodificador y su causa habitual"
          head={["Mensaje", "Causa habitual"]}
          rows={[
            [
              <C key="m">Formato de JWT no válido. Un JWT debe tener exactamente 3 partes separadas por puntos.</C>,
              "Solo se copió una parte del token, o es un token JWE cifrado, que tiene 5 partes",
            ],
            [
              <C key="m">Codificación Base64 no válida</C>,
              "El token aún lleva el prefijo Bearer de una cabecera Authorization, o se cortó un segmento",
            ],
            [<C key="m">JSON no válido en el header</C>, "El primer segmento se decodifica, pero no da JSON"],
            [<C key="m">JSON no válido en el payload</C>, "El segundo segmento se decodifica, pero no da JSON"],
          ]}
        />
        <P>
          Pega solo el token: copia lo que va después de <C>Bearer </C> en la cabecera, no todo el
          valor de la cabecera. Una firma vacía, como en un token sin proteger que termina en
          punto, se acepta y se muestra vacía.
        </P>
        <P>
          El header y el payload se leen como UTF-8, como exige{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc7519#section-7.2">RFC 7519</Ext>, así que
          los claims con acentos, otros alfabetos o emojis se muestran tal como se escribieron: un
          payload con <C>{`"name": "José Müller"`}</C> muestra <C>José Müller</C>.
        </P>
      </Section>

      <Section title="Privado por defecto">
        <P>
          Un JWT suele ser una credencial activa: quien lo tenga puede actuar como el usuario hasta
          que caduque. Este decodificador se ejecuta por completo en tu navegador. El token no se
          envía a ningún servidor, no se registra ni se guarda, y no hay enlace para compartir. Aun
          así, usa tokens de prueba o caducados cuando puedas, y trata un token de producción
          pegado como si fuera una contraseña.
        </P>
      </Section>

      <Section title="Herramientas relacionadas">
        <List>
          <Item>
            <ToolLink id="base64-text" locale="es">
              Codificador y decodificador Base64
            </ToolLink>{" "}
            para segmentos sueltos.
          </Item>
          <Item>
            <ToolLink id="json-formatter" locale="es">
              Formateador de JSON
            </ToolLink>{" "}
            para inspeccionar payloads grandes.
          </Item>
          <Item>
            <ToolLink id="epoch-converter" locale="es">
              Conversor de epoch
            </ToolLink>{" "}
            para los valores <C>exp</C>, <C>iat</C> y <C>nbf</C>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo decodifico un JWT?",
      answer:
        "Pega el token en el campo Token JWT. El header y el payload aparecen al instante como JSON formateado, y iat, exp y nbf también se muestran como fechas en tu hora local.",
    },
    {
      question: "¿Esta herramienta verifica la firma del JWT?",
      answer:
        "No. Solo decodifica el header y el payload y muestra el segmento de la firma. Verifica los tokens en el servidor con una biblioteca de JWT y la clave correcta antes de fiarte de cualquier claim.",
    },
    {
      question: "¿Es seguro pegar un JWT aquí?",
      answer:
        "El token se decodifica en tu navegador y no se envía a ningún servidor ni se guarda. Aun así, un JWT es una credencial, así que usa preferiblemente tokens de prueba o caducados y nunca compartas uno activo.",
    },
    {
      question: "¿Por qué aparece Codificación Base64 no válida?",
      answer:
        "Normalmente la entrada aún contiene el prefijo Bearer de una cabecera Authorization, o el token se cortó al copiarlo. Pega solo los tres segmentos separados por puntos.",
    },
    {
      question: "¿Qué significan exp, iat y nbf?",
      answer:
        "Son timestamps Unix en segundos: exp es cuándo caduca el token, iat es cuándo se emitió y nbf es el momento antes del cual no es válido.",
    },
  ],
};
