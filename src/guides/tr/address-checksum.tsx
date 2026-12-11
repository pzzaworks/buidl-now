import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every address, hash and message below is asserted in
// src/tools/__tests__/address-checksum-guide.test.tsx against the tool itself and
// viem. The test vectors come from EIP-55, https://eips.ethereum.org/EIPS/eip-55
const vectors = [
  ["Tamamen büyük harf", "0x52908400098527886E0F7030069857D2E4169EE7"],
  ["Tamamen büyük harf", "0x8617E340B3D01FA5F11F306F4090FD50E238070D"],
  ["Tamamen küçük harf", "0xde709f2102306220921060314715629080e2fb77"],
  ["Tamamen küçük harf", "0x27b1fdb04752bbc536007a920d24acb045561c26"],
  ["Karışık", "0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed"],
  ["Karışık", "0xfB6916095ca1df60bB79Ce92cE3Ea74c37c5d359"],
  ["Karışık", "0xdbF03B407c01E7cD3CBea99509d93f8DDDC8C6FB"],
  ["Karışık", "0xD1220A0cf47c7B9Be7A2E6BA89F429762e7b9aDb"],
].map(([kind, address]) => [kind, <C key="a">{address}</C>]);

export const guide: ToolGuide = {
  heading: "EIP-55 adres checksum dönüştürücü",
  features: [
    "Geçerli her Ethereum adresini EIP-55 karışık harfli checksum biçimine dönüştürür",
    "Yapıştırdığınız adresin zaten doğru checksum'a sahip olup olmadığını söyler",
    "Checksum'ı yanlış olan karışık harfli adresleri, yazım hatası belirtisi olarak işaretler",
    "Küçük harf, büyük harf ve karışık harfli girdiyi kabul eder, çevresindeki boşlukları kırpar",
    "0x ve ardından 40 hex karakterden oluşmayan girdiyi reddeder",
    "Checksum'lı sonuç için kopyalama düğmesi",
    "viem'in getAddress fonksiyonuyla tarayıcıda, ağ isteği yapmadan çalışır",
  ],
  body: (
    <>
      <Section title="Bir Ethereum adresinin checksum'ını alın">
        <P>
          Bir adresi <strong>Ethereum adresi</strong> alanına yapıştırın ve{" "}
          <strong>Checksum&apos;a dönüştür</strong> düğmesine basın. Araç dört mesajdan biriyle
          yanıt verir:
        </P>
        <List>
          <Item>
            <strong>Zaten doğru checksum formatında (EIP-55)</strong>: yapıştırdığınız şey,
            karakteri karakterine checksum&apos;lı biçimin ta kendisidir.
          </Item>
          <Item>
            <strong>Checksum formatına dönüştürüldü (EIP-55)</strong>: tamamen küçük harfli ya da
            tamamen büyük harfli, checksum taşımayan bir adres yapıştırdınız. Checksum&apos;lı biçim,
            kopyalama düğmesiyle birlikte <strong>Checksum adresi (EIP-55)</strong> alanında
            görünür.
          </Item>
          <Item>
            <strong>Geçersiz sağlama toplamı: büyük/küçük harf düzeni EIP-55 ile eşleşmiyor</strong>:
            karışık harfli bir adres yapıştırdınız, ancak harf düzeni EIP-55 biçiminde değil. Araç
            yine de girdiğiniz karakterlerin EIP-55 biçimini gösterir ve kullanmadan önce adresi
            doğrulamanız için bir uyarı ekler.
          </Item>
          <Item>
            <strong>Geçersiz Ethereum adresi</strong>: girdi, <C>0x</C> ve ardından tam olarak 40
            hex karakterden oluşmuyor.
          </Item>
        </List>
        <P>
          Adresin çevresindeki boşluklar ve satır sonları kırpılır. Bunun dışında girdi, küçük
          harfli bir <C>0x</C> ve ardından 40 hex karakter olmalıdır: eksik önek, büyük harfli{" "}
          <C>0X</C>, kısaltılmış bir adres ya da <C>vitalik.eth</C> gibi bir ENS adı, hepsi{" "}
          <strong>Geçersiz Ethereum adresi</strong> sonucunu verir. Alanı düzenlemek önceki sonucu
          temizler, <strong>Sıfırla</strong> ise her şeyi boşaltır.
        </P>
      </Section>

      <Section title="Sonucu okumak: checksum'sız adres ile yanlış checksum arasındaki fark">
        <P>
          Aşağıdaki üç girdinin üçü de aynı 20 bayttır ve her biri EIP-55 biçimi olarak{" "}
          <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C> gösterir. Onları birbirinden ayıran
          mesajdır:
        </P>
        <Table
          head={["Girdi", "Mesaj"]}
          rows={[
            [<C key="i">0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed</C>, "Checksum formatına dönüştürüldü (EIP-55)"],
            [<C key="i">0x5AAEB6053F3E94C9B9A09F33669435E7EF1BEAED</C>, "Checksum formatına dönüştürüldü (EIP-55)"],
            [<C key="i">0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAeD</C>, "Geçersiz sağlama toplamı: büyük/küçük harf düzeni EIP-55 ile eşleşmiyor"],
          ]}
        />
        <P>
          İlk ikisi hiç checksum taşımaz, bu yüzden onları dönüştürmek olağan durumdur. EIP-55&apos;e
          göre geçerlidirler, yalnızca korumasızdırlar. Üçüncüsü son harfi ters çevrilmiş karışık
          harfli bir adrestir ve checksum tam olarak bunu yakalamak için vardır: adreste bir yazım
          hatası olabilir ya da elle düzenlenmiş olabilir. Orijinal kaynaktan doğrulamadan bu
          adrese para göndermeyin ve uyarının altında gösterilen EIP-55 biçimini bir düzeltme gibi
          kopyalamayın; o yalnızca girdiğiniz karakterlerin harf büyüklüğünü yeniden düzenler.
        </P>
      </Section>

      <Section title="EIP-55 nasıl çalışır">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-55">EIP-55</Ext>, checksum&apos;ı hex
          adresin harf büyüklüğüne gizler; böylece adres aynı uzunlukta kalır ve büyük/küçük harfi
          yok sayan yazılımlarla uyumlu olmaya devam eder:
        </P>
        <List ordered>
          <Item>40 hex karakteri <C>0x</C> olmadan küçük harfle yazın.</Item>
          <Item>Bu metni (20 baytı değil, ASCII karakterleri) Keccak-256 ile hash&apos;leyin.</Item>
          <Item>
            Her konum için, adres karakteri <C>a</C> ile <C>f</C> arasında bir harfse ve aynı
            konumdaki hash nibble&apos;ı 8 veya daha büyükse, harfi büyük yazın. Rakamlar hiçbir
            zaman değişmez.
          </Item>
        </List>
        <P>EIP&apos;nin test vektörü <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C> için:</P>
        <Pre label="İlk 10 karakter">{`
lowercase   5 a a e b 6 0 5 3 f ...
hash nibble d 3 8 5 6 5 0 c e 8 ...   keccak256 = 0xd385650ce8fd...
result      5 a A e b 6 0 5 3 F ...
`}</Pre>
        <P>
          Bir adreste ortalama 15 harf, dolayısıyla 15 kontrol biti bulunur. EIP, yanlış yazılmış
          bir adresin yine de kontrolden geçme olasılığını %0,0247 olarak verir. Kontrolü yalnızca
          harfler taşıdığı için, hash&apos;i tesadüfen tüm harfleri küçük ya da tüm harfleri büyük
          yapan bir adres de doğru checksum&apos;a sahiptir; EIP&apos;nin kendi vektörleri bu tür
          örnekler içerir ve araç hepsini zaten checksum&apos;lı olarak bildirir:
        </P>
        <Table head={["Tür", "EIP-55 test vektörü"]} rows={vectors} />
      </Section>

      <Section title="Sık yapılan hatalar">
        <List>
          <Item>
            <strong>Küçük harfi yanlış saymak.</strong> Tamamen küçük harfli bir adres geçerlidir;
            yalnızca onu koruyacak bir checksum&apos;ı yoktur. Dönüştürmek, onu bir sonraki kopyalayan
            kişi için korumayı ekler.
          </Item>
          <Item>
            <strong>Harf büyüklüğünün adresin parçası olduğunu sanmak.</strong> Checksum zincir
            üzerinde hiçbir şeyi değiştirmez. <C>0x5aaeb6...</C> ve <C>0x5aAeb6...</C> aynı
            hesaptır.
          </Item>
          <Item>
            <strong>Sabit kodlanmış bir adresi Solidity&apos;ye yapıştırmak.</strong> Derleyici
            checksum biçiminde olmayan adres değişmezlerini reddeder, bu yüzden önce burada
            dönüştürün.
          </Item>
          <Item>
            <strong>Doğrulama için yanlış kütüphane çağrısını kullanmak.</strong> viem&apos;de{" "}
            <C>isAddress</C> varsayılan olarak katıdır ve bozuk bir karışık harfli checksum için
            false döndürür; <C>getAddress</C> ise düzeltilmiş biçimi sessizce döndürür. Bu araç
            girdinizi <C>getAddress</C> ile karşılaştırır ve bunun yerine uyuşmazlığı işaretler.
            ethers v6&apos;daki <C>getAddress</C>, checksum&apos;ı yanlış olan karışık harfli bir
            girdide hata fırlatır.
          </Item>
          <Item>
            <strong>Zincire özgü checksum&apos;lar.</strong> Birkaç ağ, chain id&apos;yi hash&apos;e
            karıştıran <Ext href="https://eips.ethereum.org/EIPS/eip-1191">EIP-1191</Ext>{" "}
            standardını kullanır. Bu araç yalnızca düz EIP-55 hesaplar.
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { getAddress, isAddress } from "viem";

isAddress("0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAeD"); // false: bad checksum
getAddress("0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed");
// "0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed"
`}</Pre>
      </Section>

      <Section title="Gizlilik ve ilgili araçlar">
        <P>
          Dönüştürme, viem&apos;in <C>getAddress</C> fonksiyonuyla tarayıcınızda çalışır. Araç hiçbir
          ağ isteği yapmaz ve yapıştırdığınızı saklamaz; bu yüzden bir adresin var olup olmadığını
          ya da bakiye tutup tutmadığını asla kontrol etmez.
        </P>
        <P>
          Keccak-256 hash&apos;ini kendiniz hesaplamak için{" "}
          <ToolLink id="keccak-hash" locale="tr">Keccak-256 hash</ToolLink> aracını kullanın. Bir
          anahtara ait adresi bulmak için{" "}
          <ToolLink id="private-key-to-address" locale="tr">özel anahtardan adrese</ToolLink>
          ; bir ENS adını adrese çevirmek için{" "}
          <ToolLink id="ens-resolver" locale="tr">ENS adı çözücü</ToolLink> aracını kullanın.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "EIP-55 checksum adresi nedir?",
      answer:
        "Karışık harflerle yazılmış, her harfin büyüklüğünün bir checksum kodladığı Ethereum adresidir. Küçük harfli adresin Keccak-256 hash'indeki karşılık gelen nibble 8 veya daha büyükse harf büyük yazılır. Cüzdanlar bunu bir transferden önce yazım hatalarını yakalamak için kullanır.",
    },
    {
      question: "Bir Ethereum adresinin checksum'ının geçerli olup olmadığını nasıl kontrol ederim?",
      answer:
        "Adresi araca yapıştırın ve Checksum'a dönüştür düğmesine basın. Zaten doğru checksum formatında mesajı harf düzeninin doğru olduğu anlamına gelir. Geçersiz sağlama toplamı mesajı, karışık harfli bir adresin harf düzeninin yanlış olduğunu gösterir; adresi kaynağından doğrulayın. Checksum formatına dönüştürüldü mesajı ise girdinin tamamen küçük ya da tamamen büyük harfli olduğu ve kontrol edilecek bir checksum'ı bulunmadığı anlamına gelir.",
    },
    {
      question: "Küçük harfli bir Ethereum adresi geçerli midir?",
      answer:
        "Evet. Küçük harfli ve checksum'lı biçimler aynı hesabı gösterir. Küçük harfli biçim yalnızca checksum taşımaz, bu yüzden içindeki bir yazım hatası fark edilemez. Araç onu checksum'lı biçime dönüştürür.",
    },
    {
      question: "Adresim neden geçersiz görünüyor?",
      answer:
        "Araç, küçük harfli bir 0x önekinin ardından tam olarak 40 hex karakter bekler. Adresin çevresindeki boşluklar kırpılır, ancak eksik ya da büyük harfli 0X öneki, kısaltılmış bir adres veya bir ENS adı reddedilir.",
    },
  ],
};
