import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every key, public key, hash, address and error message below is asserted in
// src/tools/__tests__/private-key-to-address-guide.test.tsx against the tool and viem.
// The only key on this page is the demo private key 1, a trivially guessable key that
// must never hold funds.
const testKey = "0x0000000000000000000000000000000000000000000000000000000000000001";
const testAddress = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";

export const guide: ToolGuide = {
  heading: "Clave privada a dirección de Ethereum",
  features: [
    "Deriva la dirección de Ethereum con checksum de una clave privada secp256k1",
    "Acepta 64 caracteres hex con o sin el prefijo 0x",
    "Campo de clave enmascarado",
    "Genera una clave aleatoria de 32 bytes con crypto.getRandomValues",
    "Explica los errores de formato y las claves fuera de rango",
    "Funciona en el navegador sin ninguna petición de red",
  ],
  body: (
    <>
      <Section title="Obtén la dirección de una clave privada">
        <P>
          Pega una clave privada en <strong>Clave privada (hex)</strong> y pulsa{" "}
          <strong>Convertir a dirección</strong>. La dirección aparece en{" "}
          <strong>Dirección pública</strong>, en formato de checksum EIP-55 y con un botón de
          copiar. El campo de la clave es un campo de contraseña, así que la clave se ve
          enmascarada en pantalla.
        </P>
        <P>
          <strong>Generar aleatoria</strong> rellena el campo con 32 bytes aleatorios de{" "}
          <C>crypto.getRandomValues</C> del navegador. No los convierte: pulsa{" "}
          <strong>Convertir a dirección</strong> para ver la dirección.{" "}
          <strong>Restablecer</strong> borra la clave y el resultado.
        </P>
        <P>
          Pruébalo con la clave de demostración 1, la clave privada válida más pequeña. Es una
          clave de demostración trivialmente adivinable: cualquiera puede firmar con ella y los bots
          vacían en segundos cualquier fondo enviado a su dirección, así que nunca debe tener
          fondos. Úsala solo para aprender y hacer pruebas.
        </P>
        <Pre label="Clave de demostración 1 (nunca le envíes fondos)">{`
Private key  ${testKey}
Address      ${testAddress}
`}</Pre>
      </Section>

      <Section title="Cómo se deriva la dirección">
        <P>
          Una clave privada de Ethereum es un número de 256 bits <C>k</C> con{" "}
          <C>1 ≤ k &lt; n</C>, donde <C>n</C> es el orden de la curva{" "}
          <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext> (SEC 2). La dirección se
          obtiene en tres pasos:
        </P>
        <List ordered>
          <Item>
            <strong>Clave pública.</strong> Multiplica el punto generador de la curva por{" "}
            <C>k</C>. El resultado es un punto (x, y), que normalmente se escribe sin comprimir
            como <C>0x04</C> seguido de la x de 32 bytes y la y de 32 bytes.
          </Item>
          <Item>
            <strong>Hash.</strong> Calcula el Keccak-256 de los 64 bytes de x e y, sin el prefijo{" "}
            <C>0x04</C>.
          </Item>
          <Item>
            <strong>Dirección.</strong> Quédate con los últimos 20 bytes del hash y escríbelos con
            el{" "}
            <ToolLink id="address-checksum" locale="es">
              checksum EIP-55
            </ToolLink>
            .
          </Item>
        </List>
        <Pre label="Clave 1 paso a paso">{`
public key  0x04 79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798
                 483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8
keccak256   0xc0a6c424ac7157ae408398df 7e5f4552091a69125d5dfcb7b8c2659029395bdf
address     ${testAddress}
`}</Pre>
        <P>
          Con <C>k = 1</C> la clave pública es el propio punto generador, y por eso su coordenada
          x, <C>79be667e...</C>, aparece en la especificación de secp256k1.
        </P>
        <P>
          Cada paso es de un solo sentido. Puedes ir de la clave a la dirección, pero no volver:
          una dirección no revela ni la clave pública (hasta que la cuenta firma algo) ni la clave
          privada. La herramienta hace los tres pasos con <C>privateKeyToAddress</C> de viem.
        </P>
      </Section>

      <Section title="Qué acepta la herramienta y qué errores muestra">
        <Table
          head={["Entrada", "Resultado"]}
          rows={[
            ["64 caracteres hex, con o sin 0x, con dígitos en minúsculas o mayúsculas", "La dirección"],
            ["Campo vacío", <C key="e">Error: Introduce una clave privada</C>],
            [
              "Longitud incorrecta, un carácter que no es hex, un prefijo 0X en mayúscula o un espacio al principio",
              <C key="e">
                Error: Formato de clave privada no válido. Debe tener 64 caracteres hex (con o sin
                el prefijo 0x)
              </C>,
            ],
            ["Cero, o un número igual o mayor que el orden n de la curva", "El error de rango de la librería, más abajo"],
          ]}
        />
        <P>
          No todas las cadenas hex de 64 caracteres son una clave. Todo ceros, o cualquier valor
          desde <C>n</C> hasta <C>0xff...ff</C>, se rechaza con el error de la librería secp256k1
          subyacente, que muestra n en decimal:
        </P>
        <Pre label="Clave 0x00...00">{`
Error: expected valid private key: 1 <= n < 115792089237316195423570985008687907852837564279074904382605163141518161494337, got 0
`}</Pre>
        <P>
          En hex, n es{" "}
          <C>0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141</C>. Un valor
          aleatorio de 32 bytes cae fuera del rango con una probabilidad de aproximadamente 1 entre
          2<sup>128</sup>, así que en la práctica solo los valores hechos a mano provocan este
          error.
        </P>
        <SubSection title="Qué no acepta">
          <P>
            La herramienta solo admite una clave en bruto. Una frase semilla pasa antes por la
            derivación BIP-32; para eso usa el{" "}
            <ToolLink id="multi-chain-address-deriver" locale="es">
              derivador de direcciones multi-cadena
            </ToolLink>
            . No se admiten los archivos JSON de keystore cifrados, las claves WIF de Bitcoin ni
            las claves extendidas (<C>xprv</C>), y la herramienta muestra solo la dirección, no la
            clave pública.
          </P>
        </SubSection>
      </Section>

      <Section title="Seguridad de la clave privada">
        <List>
          <Item>
            Quien tiene la clave controla la cuenta en todas las cadenas EVM. No hay forma de
            restablecerla ni línea de soporte.
          </Item>
          <Item>
            Nunca pegues una clave que tenga fondos reales en un sitio web que no hayas auditado,
            incluido este. La herramienta funciona en tu navegador y no envía nada, pero las
            extensiones del navegador, los gestores del portapapeles y el malware pueden leer lo
            que pegas.
          </Item>
          <Item>
            Para una clave real, deriva la dirección sin conexión: en código con una librería como
            viem, en una máquina de confianza, leyendo la clave del entorno en lugar de escribirla
            en el código fuente.
          </Item>
          <Item>
            Una clave escrita en una página web, un chat, una captura de pantalla o un commit de
            git debe considerarse filtrada: mueve los fondos a una cuenta nueva.
          </Item>
          <Item>
            Las claves de <strong>Generar aleatoria</strong> sirven para cuentas de prueba, pero
            solo existen en esta página; nada las guarda.
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { privateKeyToAddress } from "viem/accounts";

const key = process.env.PRIVATE_KEY as \`0x\${string}\`;
console.log(privateKeyToAddress(key));
`}</Pre>
      </Section>

      <Section title="Privacidad y herramientas relacionadas">
        <P>
          La derivación se hace por completo en tu navegador. La herramienta no hace ninguna
          petición de red, no guarda la clave y no busca la dirección en ninguna cadena.
        </P>
        <P>
          Para firmar y comprobar mensajes con una cuenta de prueba, consulta el{" "}
          <ToolLink id="signature-verifier" locale="es">
            verificador de firmas
          </ToolLink>
          . Para crear una frase semilla de prueba, usa el{" "}
          <ToolLink id="mnemonic-generator" locale="es">
            generador de mnemónicos BIP39
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "¿Cómo obtengo una dirección de Ethereum a partir de una clave privada?",
      answer:
        "Calcula la clave pública secp256k1 de la clave privada, haz el hash de sus 64 bytes con Keccak-256 y quédate con los últimos 20 bytes. La herramienta lo hace cuando pegas una clave hex de 64 caracteres y pulsas Convertir a dirección, y escribe el resultado en formato de checksum EIP-55.",
    },
    {
      question: "¿Es seguro pegar mi clave privada en esta herramienta?",
      answer:
        "La herramienta funciona en tu navegador y no hace ninguna petición de red, pero aun así nunca deberías pegar una clave que tenga fondos reales en ningún sitio web que no hayas auditado. Usa aquí claves de prueba y deriva las direcciones reales sin conexión con una librería en una máquina de confianza.",
    },
    {
      question: "¿Por qué se rechaza mi clave privada?",
      answer:
        "La herramienta espera exactamente 64 caracteres hex con un prefijo 0x opcional en minúsculas y sin espacios. Una clave de todo ceros o un valor igual o mayor que el orden de la curva secp256k1 también se rechaza, porque no es una clave privada válida.",
    },
    {
      question: "¿Puedo recuperar la clave privada a partir de una dirección?",
      answer:
        "No. La dirección es el final de una cadena de pasos de un solo sentido: la multiplicación en curva elíptica y un hash Keccak-256. En la práctica, ninguno de los dos se puede invertir.",
    },
  ],
};
