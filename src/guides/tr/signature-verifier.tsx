import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every message, signature, hash and address below is asserted in
// src/tools/__tests__/signature-verifier-guide.test.tsx against the tool and viem.
// The signatures come from the demo private key 1, a trivially guessable key that
// must never hold funds.
const signature =
  "0x354908c96f41d48ce7dfd52a7befccd1e9ec675d68c8ca07e0dd0f682d698b3227e14e5f33acdd60c6862f9a939209250ce07a010b6f1b18ec290741a74380261b";
const signer = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";

export const guide: ToolGuide = {
  heading: "Ethereum imza doğrulayıcı (personal_sign)",
  features: [
    "Bir EIP-191 personal_sign mesaj imzasının imzalayan adresini kurtarır",
    "Beklenen bir imzalayan adresiyle isteğe bağlı karşılaştırma",
    "v değeri 27/28 veya 0/1 olan 65 baytlık imzaları ve 64 baytlık EIP-2098 kompakt imzaları kabul eder",
    "Hatalı biçimlendirilmiş imzalar ve geçersiz beklenen adresler için açık hata mesajları",
    "Sign-In with Ethereum metni gibi çok satırlı mesajlar",
    "Tarayıcıda viem'in recoverMessageAddress fonksiyonuyla, ağ isteği olmadan çalışır",
  ],
  body: (
    <>
      <Section title="İmzalı bir mesajı doğrulayın">
        <P>
          İmzalanan metnin tam halini <strong>Orijinal mesaj</strong> alanına, imzayı{" "}
          <strong>İmza (65 veya 64 bayt hex)</strong> alanına yapıştırın ve ardından{" "}
          <strong>İmzayı doğrula</strong> düğmesine basın. Araç imzayı üreten adresi kurtarır ve{" "}
          <strong>Kurtarılan imzalayan adresi</strong> alanında gösterir.
        </P>
        <P>
          <strong>Beklenen imzalayan adresi (isteğe bağlı)</strong> alanını da doldurursanız araç
          bunun geçerli bir adres olduğunu kontrol eder, iki adresi harf büyüklüğünü yok sayarak
          karşılaştırır ve <strong>İmza beklenen adresle eşleşiyor</strong> ya da{" "}
          <strong>İmza beklenen adresle eşleşmiyor</strong> mesajını gösterir. Sonuçlar yalnızca
          düğmeye yeniden bastığınızda değişir; <strong>Sıfırla</strong> tüm alanları temizler.
        </P>
        <P>
          Bunu demo özel anahtarı{" "}
          <C>0x0000000000000000000000000000000000000000000000000000000000000001</C> ile yapılmış
          bir imzayla deneyin. Bu, herkesin onunla imza atabileceği, kolayca tahmin edilebilen bir
          demo anahtarıdır; bu yüzden adresinde asla fon tutulmamalıdır:
        </P>
        <Pre label="Örnek">{`
Message    Hello, Ethereum!
Signature  ${signature}
Recovered  ${signer}
`}</Pre>
      </Section>

      <Section title="Ne imzalanır: EIP-191 personal_sign">
        <P>
          Araç <C>personal_sign</C> ile yapılan imzaları kontrol eder (viem&apos;de{" "}
          <C>signMessage</C>, ethers&apos;ta <C>signer.signMessage</C>). Bunlar{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-191">EIP-191</Ext>&apos;in <C>0x45</C>{" "}
          sürümünü izler: cüzdan metninizi doğrudan değil, önek eklenmiş halinin Keccak-256
          hash&apos;ini imzalar.
        </P>
        <Pre label="EIP-191 sürüm 0x45">{`
hash = keccak256("\\x19Ethereum Signed Message:\\n" + len(message) + message)

"Hello, Ethereum!" is 16 bytes, so the wallet hashes
"\\x19Ethereum Signed Message:\\n16Hello, Ethereum!"
= 0x5b001f2ad81fe86899545b51f8ecd1ca08674437d5c4748e1b70ba5dcf85ed86
`}</Pre>
        <P>
          Uzunluk, ondalık olarak yazılmış UTF-8 bayt sayısıdır. Önek, imzalı bir mesajın hiçbir
          zaman geçerli bir işlem olmamasını sağlar. Hash ve imzadan,{" "}
          <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext> üzerinde ECDSA kurtarma
          açık anahtarı, ondan da adresi verir.
        </P>
        <SubSection title="Kurtarma her zaman bir adres döndürür">
          <P>
            Mesaj yanlış olduğunda ECDSA kurtarma başarısız olmaz; farklı bir adres döndürür.
            Sondaki bir boşluk ya da küçük bir harf bunun için yeterlidir:
          </P>
          <Table
            head={["Mesaj", "Kurtarılan adres"]}
            rows={[
              [<C key="m">Hello, Ethereum!</C>, <C key="a">{signer}</C>],
              [
                <span key="m">
                  <C>Hello, Ethereum! </C> (sonda boşluk)
                </span>,
                <C key="a">0x25C6C2A50462F648F52bc009474461E52426076c</C>,
              ],
              [<C key="m">Hello, ethereum!</C>, <C key="a">0x569947D1d6f2EF93fEb899AcF9EC4FBf27e3d41e</C>],
            ]}
          />
          <P>
            Yani kurtarılan bir adres tek başına hiçbir şey kanıtlamaz. Her zaman beklenen adresi
            doldurun ya da sonucu beklediğiniz hesapla kendiniz karşılaştırın.
          </P>
        </SubSection>
      </Section>

      <Section title="Kabul edilen biçimler ve hata mesajları">
        <List>
          <Item>
            <strong>İmza:</strong> 130 hex karakter halinde 65 bayt; önce r, sonra s, sonra v. v
            değeri 27/28 (<C>1b</C>/<C>1c</C>) ya da 0/1 olabilir. Yüksek s değerli bir imza kabul
            edilir ve aynı imzalayanı kurtarır, ancak birçok kontrat bunu reddeder. <C>0x</C> öneki
            isteğe bağlıdır ve imzanın çevresindeki boşluklar veya satır sonları yok sayılır.
          </Item>
          <Item>
            <strong>Kompakt imzalar:</strong> 64 bayt (128 hex karakter),{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-2098">EIP-2098</Ext> kompakt imzası
            olarak okunur: r ve ardından <C>yParityAndS</C>; burada ikinci word&apos;ün en yüksek
            biti y paritesidir. Araç, kurtarılan adresin altında{" "}
            <C>64 baytlık EIP-2098 kompakt imza olarak okundu: Y paritesi ikinci 32 baytın en
            yüksek bitinden alınır.</C> notunu gösterir. Demo anahtarıyla imzalanmış{" "}
            <C>Hello World!</C> mesajının kompakt biçimi{" "}
            <C>0x7b994b87f3ce1d0be4082d5303642836b33df8ffcd3e112342792f99a1dd05c4d6bd61e2fd85d656c73505a737e01fe2d3c66c93253f91bf125f5db051f18157</C>{" "}
            olup <C>{signer}</C> adresini kurtarır.
          </Item>
          <Item>
            <strong>Beklenen adres:</strong> geçerli bir adres olmalıdır. Küçük harf çalışır, ancak
            EIP-55 checksum&apos;ı bozuk karışık harfli bir adres ya da başka herhangi bir geçersiz
            metin{" "}
            <C>Beklenen imzalayan adresi geçerli bir adres değil. 0x ve ardından 40 hex karakter
            kullanın; büyük-küçük harf karışıksa EIP-55 sağlama toplamı doğru olmalıdır.</C>{" "}
            hatasıyla reddedilir.
          </Item>
        </List>
        <P>Bunların dışındaki her şey sonuç yerine bir hata gösterir:</P>
        <Table
          head={["Girdi", "Hata"]}
          rows={[
            ["Boş mesaj", <C key="e">İmzalanan mesajı girin.</C>],
            ["Boş imza", <C key="e">İmzayı girin.</C>],
            [<C key="i">0x1234zz</C>, <C key="e">İmza bir hex dizesi değil.</C>],
            [
              <C key="i">0x1234</C>,
              <C key="e">
                İmza 65 bayt (130 hex karakter) ya da 64 baytlık bir EIP-2098 kompakt imza (128 hex
                karakter) olmalı, ancak 4 hex karakter içeriyor.
              </C>,
            ],
            [
              "v = 37 (bir EIP-155 işlem değeri)",
              <C key="e">Desteklenmeyen v değeri 37: mesaj imzaları 27 veya 28 (ya da 0 veya 1) kullanır.</C>,
            ],
            [
              "Eğri mertebesinin dışında r veya s",
              <span key="e">
                <C>İmzalayan kurtarılamadı:</C> ve ardından nedeni
              </span>,
            ],
          ]}
        />
        <P>
          Bir imzanın parçalarına bakmak için{" "}
          <ToolLink id="ecdsa-signature" locale="tr">ECDSA imza ayrıştırıcı</ToolLink> onu r, s ve
          v olarak ayırır.
        </P>
        <SubSection title="Mesajlar her zaman metindir">
          <P>
            Mesaj alanı, satır sonları dahil bayt bayt UTF-8 metin olarak hash&apos;lenir.{" "}
            <C>0x1234</C> gibi bir mesaj iki bayt değil, altı karakterdir. Uygulama ham baytları
            imzaladıysa (viem&apos;in <C>signMessage({"{ message: { raw } }"})</C> çağrısı), araç
            farklı bir adres kurtarır: demo anahtarıyla imzalanmış <C>0x1234</C> baytları için{" "}
            <C>0x5D745e956Aa13B04AFdF1C385d720dBC0363AEde</C> gösterir.
          </P>
        </SubSection>
      </Section>

      <Section title="Bu aracın doğrulamadıkları">
        <List>
          <Item>
            <strong>EIP-712 typed data</strong> (<C>eth_signTypedData_v4</C>, permit&apos;ler,
            emirler). Hash farklı biçimde oluşturulur; onu{" "}
            <ToolLink id="eip712-hasher" locale="tr">EIP-712 hash hesaplayıcıyla</ToolLink>{" "}
            hesaplayın.
          </Item>
          <Item>
            <strong>EIP-191 öneki olmadan ham 32 baytlık bir hash üzerine atılan imzalar.</strong>
          </Item>
          <Item>
            <strong>Safe gibi akıllı kontrat cüzdanları.</strong> Bunlar zincir üzerinde{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1271">EIP-1271</Ext>{" "}
            <C>isValidSignature</C> ile kontrol edilir ve bu bir RPC çağrısı gerektirir. Bu araç
            çevrimdışı çalışır, bu yüzden bir kontrat cüzdanının imzası cüzdan adresine kurtarılmaz.
          </Item>
          <Item>
            <strong>Sign-In with Ethereum kuralları.</strong> Bir SIWE mesajı düz{" "}
            <C>personal_sign</C> metnidir; bu yüzden mesajın tamamını satır sonlarıyla birlikte
            yapıştırırsanız araç imzalayanını kurtarabilir, ancak domain&apos;i, nonce&apos;u veya
            son kullanma süresini kontrol etmez.
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { recoverMessageAddress, verifyMessage } from "viem";

const signer = await recoverMessageAddress({ message, signature });
const ok = await verifyMessage({ address, message, signature }); // EOA only
`}</Pre>
      </Section>

      <Section title="Gizlilik">
        <P>
          Kurtarma, tarayıcınızda viem&apos;in <C>recoverMessageAddress</C> fonksiyonuyla çalışır.
          Araç hiçbir ağ isteği yapmaz ve hiçbir şey saklamaz. Bir imza, imzalayanın açık
          anahtarını ortaya çıkarır ama özel anahtarını çıkarmaz; bu yüzden burada bir imzayı
          kontrol etmek gizli hiçbir şeyi açığa çıkarmaz.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Ethereum'da imzalanmış bir mesajı nasıl doğrularım?",
      answer:
        "Mesajın tam halini ve 65 baytlık imzayı (ya da 64 baytlık bir EIP-2098 kompakt imzayı) yapıştırın, beklediğiniz adresi ekleyin ve İmzayı doğrula düğmesine basın. Araç imzalayanı EIP-191 personal_sign hash'inden kurtarır ve beklenen adresle eşleşip eşleşmediğini söyler.",
    },
    {
      question: "Kurtarılan adres neden eşleşmiyor?",
      answer:
        "Çoğu zaman mesaj bir karakter, bir boşluk ya da bir satır sonu kadar farklıdır; bu da kurtarmanın farklı bir adres döndürmesine yol açar. Diğer nedenler EIP-712 typed data veya ham baytlar üzerine atılmış bir imza ya da bir akıllı kontrat cüzdanıdır; bunların hiçbirini bu araç doğrulamaz.",
    },
    {
      question: "Doğrulayıcı hangi imza biçimlerini kabul ediyor?",
      answer:
        "v değeri 27, 28, 0 veya 1 olan 65 baytlık bir r, s, v imzası ya da 64 baytlık bir EIP-2098 kompakt imza. 0x öneki isteğe bağlıdır ve çevresindeki boşluklar yok sayılır. Başka herhangi bir uzunluk, hex olmayan bir karakter ya da başka bir v değeri, neyin yanlış olduğunu söyleyen bir hata gösterir.",
    },
    {
      question: "Bu araç EIP-712 veya akıllı kontrat cüzdanı imzalarını doğrulayabilir mi?",
      answer:
        "Hayır. Yalnızca normal hesaplardan gelen personal_sign (EIP-191) imzalarını işler. Typed data farklı bir hash kullanır, kontrat cüzdanları ise zincir üzerinde EIP-1271 aracılığıyla doğrulanır.",
    },
  ],
};
