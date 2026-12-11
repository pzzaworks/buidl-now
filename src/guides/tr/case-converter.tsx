import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/case-converter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Yazım biçimi dönüştürücü: camelCase, snake_case, kebab-case ve dahası",
  features: [
    "Aynı anda sekiz yazım biçimi: BÜYÜK HARF, küçük harf, Başlık biçimi, camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE",
    "Kelimeleri boşluklardan, alt çizgilerden, tirelerden, camelCase sınırlarından ve kısaltmalardan böler",
    "Çok satırlı girdiyi satır satır dönüştürür",
    "Siz yazarken canlı dönüştürme",
    "Her sonucu tek tıkla kopyalayın",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Metni istediğiniz yazım biçimine dönüştürün">
        <P>
          <strong>Giriş metni</strong> alanına yazın ya da yapıştırın; <strong>Dönüşümler</strong>{" "}
          altındaki sekiz sonucun hepsi siz yazarken güncellenir. Her birinin kendi kopyalama
          düğmesi vardır, böylece önce bir mod seçmeden ihtiyacınız olanı alabilirsiniz.
        </P>
        <Table
          caption="user profile data için tüm dönüşümler"
          head={["Biçim", "user profile data için sonuç", "Yaygın kullanım"]}
          rows={[
            ["BÜYÜK HARF", <C key="r">USER PROFILE DATA</C>, "Başlıklar, etiketler"],
            ["küçük harf", <C key="r">user profile data</C>, "Karşılaştırmadan önce metni normalleştirme"],
            ["Başlık biçimi", <C key="r">User Profile Data</C>, "Başlıklar, menü öğeleri"],
            ["camelCase", <C key="r">userProfileData</C>, "JavaScript ve Solidity değişkenleri ve fonksiyonları"],
            ["PascalCase", <C key="r">UserProfileData</C>, "Sınıflar, tipler, React bileşenleri, Solidity kontratları"],
            ["snake_case", <C key="r">user_profile_data</C>, "Python, Rust, SQL sütunları"],
            ["kebab-case", <C key="r">user-profile-data</C>, "URL'ler, CSS sınıfları, dosya adları, CLI bayrakları"],
            ["CONSTANT_CASE", <C key="r">USER_PROFILE_DATA</C>, "Sabitler, ortam değişkenleri"],
          ]}
        />
      </Section>

      <Section title="İki tür dönüştürme">
        <P>
          İlk üç sonuç yalnızca harflerin büyüklüğünü değiştirir ve metninizi bunun dışında olduğu
          gibi bırakır:
        </P>
        <List>
          <Item>
            <strong>BÜYÜK HARF</strong> ve <strong>küçük harf</strong> her harfi değiştirir;
            boşlukları, noktalama işaretlerini ve ayırıcıları korur. Böylece{" "}
            <C>user_id-v2 field</C>, <C>USER_ID-V2 FIELD</C> olur.
          </Item>
          <Item>
            <strong>Başlık biçimi</strong> metni küçük harfe çevirir, ardından boşlukla ayrılmış her
            kelimenin ilk harfini büyük yapar ve boşlukları olduğu gibi bırakır. &quot;of&quot; ve
            &quot;the&quot; gibi kısa kelimeler de dahil her kelimeyi büyük harfle başlatır ve alt
            çizgilerden ya da tirelerden bölmez: <C>user_id-v2 field</C>,{" "}
            <C>User_id-v2 Field</C> olur.
          </Item>
        </List>
        <P>
          Diğer beşi tanımlayıcı (identifier) biçimleridir. Önce metni kelimelere böler, ardından
          kelimeleri biçimin kendi kuralıyla birleştirir. Kelime sınırları boşluklarda, alt
          çizgilerde (<C>_</C>), tirelerde (<C>-</C>), küçük bir harfin ya da bir rakamın ardından
          büyük bir harf geldiği her yerde ve ardından büyük harfle başlayan bir kelime gelen büyük
          harf dizisinin sonunda bulunur. Böylece <C>user_id-v2 field</C>; <C>userIdV2Field</C>,{" "}
          <C>user_id_v2_field</C> ve <C>user-id-v2-field</C> olur, <C>HELLO_WORLD</C> ise{" "}
          <C>helloWorld</C> olur. Bu da aracı diller arasında yeniden adlandırma için kullanışlı
          kılar; örneğin bir Solidity <C>balanceOf</C> adını Python tarzı <C>balance_of</C>{" "}
          adına çevirmek için.
        </P>
      </Section>

      <Section title="Kısaltmalar, sayılar ve noktalama">
        <P>
          Kısaltmalar ve sayılar, çoğu adlandırma kütüphanesinin böldüğü şekilde bölünür. Bir
          kısaltma tek bir kelime olur, bu yüzden camelCase ve PascalCase içinde tek bir büyük
          harfle yazılır:
        </P>
        <Table
          caption="Kısaltmalar, sayılar ve noktalama nasıl bölünür"
          head={["Girdi", "camelCase", "snake_case", "Neden"]}
          rows={[
            [<C key="i">getUserID</C>, <C key="c">getUserId</C>, <C key="s">get_user_id</C>, "Sondaki kısaltma tek kelime olur"],
            [<C key="i">tokenURI</C>, <C key="c">tokenUri</C>, <C key="s">token_uri</C>, "Aynısı: kısaltma ilk harfinden sonra küçük harfe çevrilir"],
            [<C key="i">XMLHttpRequest</C>, <C key="c">xmlHttpRequest</C>, <C key="s">xml_http_request</C>, "Büyük harf dizisi, büyük harfle başlayan bir sonraki kelimeden önce biter"],
            [<C key="i">parseHTMLString</C>, <C key="c">parseHtmlString</C>, <C key="s">parse_html_string</C>, "Aynısı, kısaltma ortadayken"],
            [<C key="i">ERC20Token</C>, <C key="c">erc20Token</C>, <C key="s">erc20_token</C>, "Ardından büyük harf gelen bir rakam yeni bir kelime başlatır"],
            [<C key="i">tokenId2</C>, <C key="c">tokenId2</C>, <C key="s">token_id2</C>, "Bir harften sonra gelen rakam aynı kelimede kalır"],
            [<C key="i">first.last name</C>, <C key="c">first.lastName</C>, <C key="s">first.last_name</C>, "Noktalar ayırıcı değildir"],
            [<C key="i">don&apos;t stop</C>, <C key="c">don&apos;tStop</C>, <C key="s">don&apos;t_stop</C>, "Kesme işaretleri korunur"],
          ]}
        />
        <P>
          Noktalar ve kesme işaretleri ayırıcı değildir. Kelimeleri bölmeleri gerekiyorsa önce
          onları boşlukla değiştirin. Başlık biçimi her kelimenin geri kalanını küçük harfe çevirir;
          bu yüzden <C>getUserID</C>, <C>Getuserid</C> olur ve <C>iPhone 15 pro</C>,{" "}
          <C>Iphone 15 Pro</C> olur.
        </P>
        <P>
          Aksanlı harfler çalışır, çünkü araç JavaScript&apos;in Unicode farkındalıklı harf
          büyüklüğü fonksiyonlarını kullanır: <C>café au lait</C>, <C>caféAuLait</C> ve{" "}
          <C>CAFÉ_AU_LAIT</C> olur. Harf büyüklüğü sınırları her alfabenin harfleriyle çalışır, bu
          yüzden <C>étatCivil</C>, <C>état_civil</C> olur.
        </P>
        <P>
          Çok satırlı girdi satır satır dönüştürülür ve sonuçlar satır sonlarını korur; böylece
          bir ad listesi yapıştırıp hepsini tek seferde dönüştürebilirsiniz. Boş satırlar boş
          kalır. <C>user id</C>, <C>XMLHttpRequest</C> ve <C>balanceOf</C> şeklindeki üç satır,
          snake_case biçiminde yine her satırda bir tane olmak üzere <C>user_id</C>,{" "}
          <C>xml_http_request</C> ve <C>balance_of</C> olur.
        </P>
      </Section>

      <Section title="Dillere göre adlandırma kuralları">
        <P>
          Çoğu stil rehberi, yazım biçimini projeye göre değil ad türüne göre belirler. Bilmeye
          değer iki tanesi:{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/style-guide.html#naming-conventions">
            Solidity stil rehberi
          </Ext>{" "}
          kontratlar, event&apos;ler ve struct&apos;lar için CapWords (PascalCase), fonksiyonlar ve
          değişkenler için mixedCase (camelCase), sabitler için UPPER_CASE_WITH_UNDERSCORES
          kullanır.{" "}
          <Ext href="https://peps.python.org/pep-0008/#naming-conventions">PEP 8</Ext>, Python
          fonksiyonları ve değişkenleri için snake_case, sınıflar için CapWords kullanır.
        </P>
      </Section>

      <Section title="Varsayılan olarak gizli">
        <P>
          Tüm dönüşümler tarayıcınızda yapılan metin işlemleridir. Araç metninizle hiçbir ağ
          isteği yapmaz ve onu saklamaz.
        </P>
      </Section>

      <Section title="İlgili araçlar">
        <List>
          <Item>
            Bir başlıktan URL için güvenli bir slug oluşturmak için{" "}
            <ToolLink id="slug-generator" locale="tr">slug oluşturucuyu</ToolLink> kullanın.
          </Item>
          <Item>
            Kelimeleri ve karakterleri{" "}
            <ToolLink id="text-analyzer" locale="tr">metin analizcisi</ToolLink> ile sayın.
          </Item>
          <Item>
            Yeniden adlandırılmış bir Solidity fonksiyonunun selector&apos;ünü{" "}
            <ToolLink id="function-selector" locale="tr">function selector</ToolLink> aracıyla
            alın. Bir fonksiyon adının harf büyüklüğünü değiştirmek selector&apos;ünü de değiştirir.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "camelCase'i snake_case'e nasıl dönüştürürüm?",
      answer:
        "Adı Giriş metni alanına yapıştırın ve snake_case sonucunu kopyalayın. Araç, küçük bir harfin ardından büyük bir harf geldiği yerde kelimeleri böler; böylece balanceOf, balance_of olur.",
    },
    {
      question: "camelCase ile PascalCase arasındaki fark nedir?",
      answer:
        "İkisi de kelimeleri ayırıcı olmadan birleştirir ve her kelimeyi büyük harfle başlatır. camelCase ilk kelimeyi küçük harfle bırakır (userProfileData), PascalCase onu da büyük harfle başlatır (UserProfileData).",
    },
    {
      question: "XMLHttpRequest gibi kısaltmalar nasıl bölünür?",
      answer:
        "Bir büyük harf dizisi tek bir kelimedir ve son büyük harf küçük harfli bir kelimeyi başlatıyorsa o harften önce biter. XMLHttpRequest, snake_case biçiminde xml_http_request, camelCase biçiminde xmlHttpRequest olur; getUserID ise get_user_id olur.",
    },
    {
      question: "Başlık biçimi AP ya da Chicago kurallarına uyuyor mu?",
      answer:
        "Hayır. Kısa kelimeler de dahil, boşlukla ayrılmış her kelimenin ilk harfini büyük yapar ve her kelimenin geri kalanını küçük harfe çevirir.",
    },
  ],
};
