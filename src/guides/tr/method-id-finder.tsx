import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// The accepted inputs, error messages, search URL, selectors and decoded values
// below are asserted in src/tools/__tests__/method-id-finder-guide.test.tsx against
// the real MethodIdFinderTool, FunctionSelectorTool and AbiEncoderTool components.

export const guide: ToolGuide = {
  heading: "Method ID Sorgulama: 4 Baytlık Selector'den Fonksiyon İmzasına",
  features: [
    "4 baytlık bir method ID'yi yeni bir sekmede 4byte.directory üzerinde arar",
    "ID'yi 0x ya da 0X önekiyle veya öneksiz, her türlü harf büyüklüğünde kabul eder",
    "Aramadan önce ID'nin tam olarak 8 hex karakter olduğunu kontrol eder",
    "ERC-20 transfer, approve ve transferFrom için tek tıklık örnek aramalar",
  ],
  body: (
    <>
      <Section title="4 baytlık bir method ID'yi sorgulayın">
        <P>
          Method ID&apos;yi <strong>Method ID (4 bayt)</strong> alanına yapıştırın ve{" "}
          <strong>4byte.directory üzerinde ara</strong> düğmesine basın. Yeni bir tarayıcı
          sekmesinde, o ID için kaydedilmiş fonksiyon imzalarını listeleyen{" "}
          <Ext href="https://www.4byte.directory/">4byte.directory</Ext> araması açılır. Araç
          sonuçları kendisi getirmez ya da göstermez; sonuçlar açılan sayfadadır.
        </P>
        <P>
          ID, <C>0x</C> ya da <C>0X</C> önekiyle veya öneksiz, büyük ya da küçük harfle yazılabilir
          ve çevresindeki boşluklar kırpılır. Araç her zaman küçük harfli biçimi arar; bu yüzden{" "}
          <C>0xa9059cbb</C>, <C>a9059cbb</C> ve <C>0XA9059CBB</C>, hepsi{" "}
          <C>https://www.4byte.directory/signatures/?bytes4_signature=0xa9059cbb</C> adresini açar.{" "}
          <strong>Yaygın örnekler</strong> altındaki düğmeler alanı ERC-20 <C>transfer</C>,{" "}
          <C>approve</C> ya da <C>transferFrom</C> ID&apos;siyle doldurur ve aynı aramayı hemen
          çalıştırır. <strong>Sıfırla</strong> alanı ve varsa hatayı temizler.
        </P>
        <SubSection title="Girdi hataları">
          <Table
            caption="Aracın reddettiği girdiler"
            head={["Girdi", "Mesaj"]}
            rows={[
              ["Boş alan", "Lütfen bir method ID girin"],
              [<C key="i">0xa9059cb</C>, "Geçersiz method ID biçimi. 4 bayt (8 hex karakter) olmalıdır"],
              ["Calldata'nın tamamı (8'den fazla hex karakter)", "Geçersiz method ID biçimi. 4 bayt (8 hex karakter) olmalıdır"],
              [<C key="i">0x0xa9059cbb</C>, "Aynı mesaj: yalnızca bir önek kaldırılır"],
              [<C key="i">transfer(address,uint256)</C>, "Aynı mesaj: bu yön için function selector aracını kullanın"],
            ]}
          />
          <P>
            Bir işlemin input data&apos;sının tamamını kopyaladıysanız yalnızca ilk 10 karakteri
            (<C>0x</C> artı 8 hex basamak) bırakın.
          </P>
        </SubSection>
      </Section>

      <Section title="Ne, kime gönderilir">
        <P>
          Siz yazarken sayfadan hiçbir şey çıkmaz. Arama düğmesine ya da bir örneğe bastığınızda
          tarayıcınız 4byte.directory&apos;yi adres çubuğunda method ID ile açar; böylece o site
          ID&apos;yi alır ve ziyaretinizi diğer her sayfa yüklemesi gibi görür. Sayfadan başka hiçbir
          şey dahil edilmez.
        </P>
      </Section>

      <Section title="Method ID nereden gelir">
        <P>
          Method ID ya da function selector, bir kontrat çağrısının calldata&apos;sının ilk 4
          baytıdır.{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/abi-spec.html#function-selector">
            Solidity ABI spesifikasyonunda
          </Ext>
          {" "}tanımlandığı gibi, fonksiyonun kanonik imzasının Keccak-256 hash&apos;inin başlangıcıdır.
          Bir hash geri çevrilemez; bu yüzden bir ID&apos;nin imzasını bulmak, birilerinin daha önce
          hash&apos;lediği imzalardan oluşan bir koleksiyonda arama yapmak demektir. En sık
          göreceğiniz ID&apos;ler şunlardır:
        </P>
        <Table
          caption="Yaygın ERC-20 method ID'leri"
          head={["Method ID", "İmza"]}
          rows={[
            [<C key="i">0xa9059cbb</C>, <C key="s">transfer(address,uint256)</C>],
            [<C key="i">0x095ea7b3</C>, <C key="s">approve(address,uint256)</C>],
            [<C key="i">0x23b872dd</C>, <C key="s">transferFrom(address,address,uint256)</C>],
            [<C key="i">0x70a08231</C>, <C key="s">balanceOf(address)</C>],
          ]}
        />
        <P>
          Blok explorer&apos;lar bir işlemin input data&apos;sını gösterir; bunun yerine elinizde ham
          imzalı işlem varsa{" "}
          <ToolLink id="transaction-decoder" locale="tr">işlem çözücü</ToolLink> onun data alanını
          çıkarır.
        </P>
      </Section>

      <Section title="Sonuçları okumak: çakışmalar ve sahte kayıtlar">
        <P>
          4byte.directory, kullanıcıların gönderdiği kayıtlardan oluşan herkese açık bir
          veritabanıdır ve 4 bayt yalnızca yaklaşık 4,3 milyar değere izin verir. Bu yüzden bir
          ID&apos;nin birden fazla imzası olabilir: <C>burn(uint256)</C> ve{" "}
          <C>collate_propagate_storage(bytes16)</C>, ikisi de <C>0x42966c68</C> hash&apos;ini
          verir. İmzalar, bilinen bir ID ile eşleşip bir çağrıyı zararsız gösterecek şekilde
          bilerek de üretilebilir. Bir sonucu bir aday olarak görün, ardından kontrol edin:
        </P>
        <List ordered>
          <Item>
            ID&apos;yi adaydan{" "}
            <ToolLink id="function-selector" locale="tr">function selector hesaplayıcısıyla</ToolLink>{" "}
            yeniden hesaplayın.
          </Item>
          <Item>
            Argümanları adayın parametre türleriyle çözün (sonraki bölüm). Yanlış bir aday
            genellikle çözülemez ya da başında sıfır baytlar olan bir adres gibi anlamsız değerler
            verir.
          </Item>
          <Item>
            Kontrat bir blok explorer&apos;da doğrulanmışsa, belirleyici olan veritabanı değil,
            kontratın kaynak kodu ya da ABI&apos;sidir.
          </Item>
        </List>
        <P>
          Sonuç çıkmaması çağrının geçersiz olduğu anlamına gelmez, yalnızca kimsenin o imzayı
          göndermediğini gösterir. Elinizdeki hash&apos;in türünü de kontrol edin: revert verisi 4
          baytlık bir hata selector&apos;üyle başlar (
          <ToolLink id="revert-reason-decoder" locale="tr">revert nedeni çözücüyü</ToolLink>{" "}
          deneyin), 32 baytlık bir log topic&apos;i ise bir event hash&apos;idir (
          <ToolLink id="event-topic" locale="tr">event topic hesaplayıcısına</ToolLink> bakın).
        </P>
      </Section>

      <Section title="İmzayı bildiğinizde argümanları çözün">
        <P>
          Calldata, method ID ve ardından gelen ABI ile kodlanmış argümanlardır. Şu{" "}
          <C>transfer</C> çağrısını ele alalım:
        </P>
        <Pre label="Calldata">{`
0xa9059cbb
000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa96045
0000000000000000000000000000000000000000000000000de0b6b3a7640000
`}</Pre>
        <P>
          İlk 4 baytı kaldırın, geri kalanın önüne <C>0x</C> koyun ve onu{" "}
          <ToolLink id="abi-encoder" locale="tr">ABI çözücüde</ToolLink>{" "}
          <C>address,uint256</C> türleriyle çözün:
        </P>
        <Pre label="Çözülmüş değerler">{`
[
  "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
  "1000000000000000000"
]
`}</Pre>
        <P>
          Method ID&apos;yi içinde bırakırsanız çözücü her word&apos;ü 4 bayt kaymış olarak okur ve
          hata vermeden anlamsız sonuçlar döndürür; burada{" "}
          <C>0x00000000d8DA6bF26964af9D7eED9e03e53415d3</C> adresi ve 77 basamaklı bir sayı.
        </P>
        <P>
          Kodda, ABI elinizdeyse viem&apos;in <C>decodeFunctionData</C> fonksiyonu ID&apos;yi
          eşleştirir ve argümanları tek adımda çözer:
        </P>
        <Pre label="TypeScript (viem)">{`
import { decodeFunctionData, parseAbi } from "viem";

const { functionName, args } = decodeFunctionData({
  abi: parseAbi(["function transfer(address to, uint256 amount)"]),
  data: calldata,
});
// "transfer", ["0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045", 1000000000000000000n]
`}</Pre>
        <P>
          İşlemleri okumak için daha fazla araç{" "}
          <PageLink href="/?category=web3" locale="tr">Web3 geliştirici araçları</PageLink>{" "}
          arasında.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "4 baytlık bir method ID'nin arkasındaki fonksiyonu nasıl bulurum?",
      answer:
        "ID'yi, örneğin 0xa9059cbb, araca yapıştırın ve 4byte.directory üzerinde ara düğmesine basın. Yeni bir sekmede veritabanının o ID için bulduğu eşleşmeler açılır, burada transfer(address,uint256). Varsa eşleşmeyi kontratın doğrulanmış kaynak koduyla teyit edin.",
    },
    {
      question: "Neden bir method ID'nin birden fazla imzası var?",
      answer:
        "Bir method ID, Keccak-256 hash'inin yalnızca 4 baytıdır; bu yüzden farklı imzalar çakışabilir ve veritabanı, bilinen fonksiyonları taklit etmek için üretilmiş olanlar dahil, o ID'ye hash'lenen her imzayı kabul eder. burn(uint256) ve collate_propagate_storage(bytes16), ikisi de 0x42966c68 verir.",
    },
    {
      question: "Bu araç verilerimi bir yere gönderiyor mu?",
      answer:
        "Yalnızca arama düğmesine ya da bir örneğe bastığınızda: tarayıcı 4byte.directory'yi URL'de method ID ile açar, böylece o site ID'yi alır. Doğrulama sayfada yapılır ve siz yazarken hiçbir şey gönderilmez.",
    },
    {
      question: "4byte.directory'de eşleşme yoksa ne olur?",
      answer:
        "İmza henüz gönderilmemiştir, o kadar. Bir blok explorer'da kontratın doğrulanmış kaynak kodunu ya da ABI'sini arayın, 4 baytın bir fonksiyon yerine revert verisinden gelen bir hata selector'ü olup olmadığını kontrol edin ya da bir imza tahmin edip selector'ünü function selector hesaplayıcısıyla karşılaştırın.",
    },
  ],
};
