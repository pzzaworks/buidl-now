import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The outputs and counts below are asserted in
// src/tools/__tests__/gitignore-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: ".gitignore üretici",
  features: [
    "Diller, framework'ler, işletim sistemleri, editörler ve araçlar için 16 şablon",
    "İstediğiniz kadar şablonu tek bir .gitignore dosyasında birleştirme",
    "Şablonlar arasında tekrarlanan kurallar kaldırılır",
    "Tümünü seç ve Tümünü temizle kısayolları",
    "Her şablon, kaynağını belirten bir yorum başlığını korur",
    "Sonucu tek tıkla kopyalama",
    "Tarayıcınızda çalışır",
  ],
  body: (
    <>
      <Section title="Bir .gitignore dosyası oluşturun">
        <P>
          <strong>Şablon seç</strong> altında projenize uyan şablonları işaretleyin ve{" "}
          <strong>.gitignore oluştur</strong> düğmesine basın. Sonuç, bir kopyalama düğmesiyle
          birlikte <strong>Oluşturulan .gitignore</strong> alanında görünür; bunu deponuzun kök
          dizininde <C>.gitignore</C> adlı bir dosya olarak kaydedin. Sayfa açıldığında Node.js,
          macOS ve VS Code işaretlidir; bu, Mac üzerindeki tipik bir JavaScript projesini kapsar.
        </P>
        <P>
          Her şablon <C># Node.js</C> gibi bir yorumla başlar ve şablonlar boş bir satırla
          ayrılır; böylece her kuralın nereden geldiğini görmeye devam edersiniz. Şablonlar
          ekrandaki sırayla değil, onları işaretlediğiniz sırayla görünür. Önce Tümünü temizle,
          sonra VS Code, ardından Linux şunu verir:
        </P>
        <Pre label="Oluşturulan .gitignore">{`
# VS Code
.vscode/*
!.vscode/settings.json
!.vscode/tasks.json
!.vscode/launch.json
!.vscode/extensions.json
*.code-workspace
.history/

# Linux
*~
.fuse_hidden*
.directory
.Trash-*
.nfs*
`}</Pre>
        <P>
          Çıktı onay kutularını canlı olarak izlemez. Seçimi değiştirdikten sonra .gitignore
          oluştur&apos;a yeniden basın. Hiçbir şey işaretli değilse çıktı temizlenir.
        </P>
      </Section>

      <Section title="Mevcut şablonlar">
        <Table
          caption="Kategoriye göre şablonlar"
          head={["Kategori", "Şablonlar"]}
          rows={[
            ["Diller", "Node.js, Python, Java, Go, Rust"],
            ["Framework'ler", "React, Vue, Next.js"],
            ["İşletim sistemi", "macOS, Windows, Linux"],
            ["IDE", "VS Code, JetBrains, Vim"],
            ["Araçlar", "Docker, Terraform"],
          ]}
        />
        <P>
          Şablonlar, GitHub&apos;ın{" "}
          <Ext href="https://github.com/github/gitignore">github/gitignore</Ext> koleksiyonunun
          ruhuna uygun kısa ve özenle seçilmiş listelerdir, onun kopyaları değildir; neyin takipte
          kalacağı konusunda da onun tercihlerini izler: Rust <C>Cargo.lock</C> dosyasını, Go ise{" "}
          <C>vendor/</C> klasörünü yok saymaz. İyi bir kombinasyon; bir dil, varsa framework,
          ekibinizin kullandığı işletim sistemleri ve editörlerinden oluşur. İşletim sistemi ve
          editör dosyaları genel (global) bir ignore dosyası için de uygundur (aşağıya bakın);
          böylece her depoda bulunmaları gerekmez.
        </P>
      </Section>

      <Section title="Commit etmeden önce sonucu gözden geçirin">
        <P>
          Üretilen dosya bir başlangıç noktasıdır. Bir kez okuyun, çünkü bazı kurallar projenize
          uymayabilir:
        </P>
        <List>
          <Item>
            <strong>Rust yalnızca derleme çıktısını yok sayar.</strong> <C>/target/</C> ve{" "}
            <C>/debug/</C>, <C>cargo new</C> komutunun yazdığı gibi depo köküne sabitlenmiştir;
            bu yüzden <C>src/debug</C> modül klasörü yakalanmaz. <C>Cargo.lock</C> takipte
            bırakılır:{" "}
            <Ext href="https://doc.rust-lang.org/cargo/faq.html#why-have-cargolock-in-version-control">
              Cargo SSS
            </Ext>{" "}
            sayfası, uygulamalar kadar kütüphaneler için de varsayılan olarak bu dosyanın commit
            edilmesini önerir. Bir workspace dışında kendi <C>target</C> klasörü olan bir crate
            kendi kuralına ihtiyaç duyar.
          </Item>
          <Item>
            <strong>Docker yalnızca yerel Compose override dosyalarını yok sayar</strong>:{" "}
            <C>compose.override.yaml</C>, <C>docker-compose.override.yml</C> ve bunların{" "}
            <C>.yml</C>/<C>.yaml</C> ikizleri. Compose, bir override dosyasını{" "}
            <C>compose.yaml</C> ile otomatik olarak birleştirir; bu da onu geliştiriciye özel port
            ve mount ayarlarının olağan yeri yapar. <C>compose.yaml</C> ya da{" "}
            <C>docker-compose.yml</C> dosyanız takipte kalır. Ekibiniz ortak bir override dosyasını
            commit ediyorsa bu satırları silin.
          </Item>
          <Item>
            <strong>
              Python <C>lib/</C>, <C>build/</C> ve <C>dist/</C> klasörlerini yok sayar.
            </strong>{" "}
            Kaynak kodunuz <C>lib</C> adlı bir klasördeyse bu dosyalar sessizce Git dışında kalır.
          </Item>
          <Item>
            <strong>Java arşivleri yok sayar</strong>: <C>*.jar</C>, <C>*.zip</C> ve{" "}
            <C>*.tar.gz</C> gibi. Ancak Gradle wrapper&apos;ın ihtiyaç duyduğu{" "}
            <C>gradle-wrapper.jar</C> dosyasını yeniden dahil eder.
          </Item>
          <Item>
            <strong>Örtüşen şablonlardaki tekrarlar ayıklanır.</strong> Önceki bir şablonun zaten
            eklediği bir kural dışarıda bırakılır; tüm kuralları tekrar eden bir yorum bloğu da
            öyle. Her şablon kendi <C># Name</C> başlığını korur. Tümünü seç ile <C>.idea/</C>,{" "}
            <C>/build</C>, <C>.DS_Store</C> ve <C>*~</C> birer kez görünür. Git eşleşen son kuralı
            uyguladığı için, iki kopya arasındaki bir <C>!</C> kuralı aynı dosyalarla
            eşleşebiliyorsa tekrar korunur: önce Vue sonra VS Code seçildiğinde <C>.vscode/*</C>{" "}
            ve <C>!.vscode/extensions.json</C> ikişer kez görünür ve sonuç, her satır korunmuş
            gibi aynı olur.
          </Item>
        </List>
        <P>
          Node.js ve Python şablonları <C>.env</C> dosyalarını yok sayar; Node.js ayrıca{" "}
          <C>.env.local</C> dosyasını ve ortama özel <C>.local</C> varyantlarını da yok sayar. Bu
          satırları koruyun: kimlik bilgilerinin geçmişinize girmesini engellerler.{" "}
          <C>.env.example</C> gibi bir şablon paylaşırsanız bu kalıplarla eşleşmez ve commit
          edilir.
        </P>
      </Section>

      <Section title=".gitignore kalıpları nasıl çalışır?">
        <P>
          Kurallar{" "}
          <Ext href="https://git-scm.com/docs/gitignore">gitignore belgelerinde</Ext>{" "}
          tanımlanmıştır. Üretilen dosyada karşılaşacağınız kurallar:
        </P>
        <Table
          caption="gitignore kalıp sözdizimi"
          head={["Kalıp", "Anlamı", "Şablonlardan örnek"]}
          rows={[
            [<C key="p">*</C>, "/ dışında herhangi bir karakter dizisi", <C key="e">*.log</C>],
            [<C key="p">**</C>, "Herhangi sayıda dizin", <C key="e">**/.terraform/*</C>],
            [<C key="p">?</C>, "/ dışında tam olarak bir karakter", "Yok; log?.txt gibi adlar için kullanışlıdır"],
            [<C key="p">[abc]</C>, "Kümeden ya da aralıktan bir karakter", <C key="e">*.py[cod]</C>],
            ["Sondaki /", "Yalnızca dizinlerle eşleşir", <C key="e">node_modules/</C>],
            ["Baştaki /", ".gitignore dosyasının bulunduğu klasöre sabitlenir", <C key="e">/build</C>],
            [<C key="p">!</C>, "Önceki bir kuralın hariç tuttuğu bir dosyayı yeniden dahil eder", <C key="e">!.vscode/settings.json</C>],
            [<C key="p">#</C>, "Yorum satırı", <C key="e"># Node.js</C>],
          ]}
        />
        <P>
          Bir <C>!</C> kuralı, üst dizini yok sayılan bir dosyayı geri getiremez, çünkü Git hariç
          tutulan bir dizinin içine hiç bakmaz. VS Code şablonunun <C>.vscode/</C> (klasör) yerine{" "}
          <C>.vscode/*</C> (içerik) kalıbını yok saymasının nedeni budur: ortak ayar dosyaları
          böylece yeniden dahil edilebilir.
        </P>
      </Section>

      <Section title="Zaten takip edilen dosyalar">
        <P>
          <C>.gitignore</C> yalnızca takip edilmeyen dosyaları etkiler. Bir dosya kuralı
          eklemenizden önce commit edildiyse Git onu takip etmeye devam eder. Dosyayı diskte
          tutarak index&apos;ten kaldırın, ardından commit edin:
        </P>
        <Pre label="Shell">{`
git rm --cached .env
git rm -r --cached node_modules
git check-ignore -v path/to/file   # shows which rule matches
`}</Pre>
        <P>
          Dosya bir gizli bilgi (secret) içeriyorsa onu şimdi kaldırmak geçmişten kaldırmaz: o
          bilgiyi değiştirin (rotate edin). Hiçbir depoda bulunmaması gereken kişisel dosyalar
          için <C>git config --global core.excludesFile ~/.gitignore_global</C> ile genel bir
          ignore dosyası ayarlayın; tek bir depoda yalnızca sizin ihtiyaç duyduğunuz kurallar
          için <C>.git/info/exclude</C> dosyasını kullanın.
        </P>
      </Section>

      <Section title="Gizli ve çevrimdışı">
        <P>
          Şablonlar sayfayla birlikte gelir ve tarayıcınızda JavaScript ile birleştirilir.
          Seçiminizle ilgili hiçbir şey sunucuya gönderilmez. Yeni bir depo kurarken bir{" "}
          <ToolLink id="readme-generator" locale="tr">
            README üreticisine
          </ToolLink>{" "}
          ve bir{" "}
          <ToolLink id="license-generator" locale="tr">
            LICENSE dosyası üreticisine
          </ToolLink>{" "}
          de ihtiyaç duyabilirsiniz.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Bir .gitignore dosyası nasıl oluştururum?",
      answer:
        "Diliniz, framework'ünüz, işletim sisteminiz ve editörünüz için şablonları işaretleyin, .gitignore oluştur düğmesine basın, sonucu kopyalayın ve deponuzun kök dizinine .gitignore olarak kaydedin.",
    },
    {
      question: "Bir dosyayı .gitignore'a ekledikten sonra neden hâlâ takip ediliyor?",
      answer:
        ".gitignore yalnızca takip edilmeyen dosyalara uygulanır. Dosya üzerinde git rm --cached (bir klasör için git rm -r --cached) çalıştırın ve commit edin; dosya diskte kalır ama Git onu takip etmeyi bırakır.",
    },
    {
      question: ".env dosyalarını commit etmeli miyim?",
      answer:
        "Hayır. Genellikle kimlik bilgileri içerirler. Node.js ve Python şablonları .env dosyasını yok sayar; Node.js ayrıca .env.local ve varyantlarını da yok sayar. Bunun yerine sahte değerler içeren bir .env.example commit edin.",
    },
    {
      question: "Birkaç şablonu birleştirebilir miyim?",
      answer:
        "Evet. İhtiyacınız olduğu kadarını işaretleyin. Şablonlar, her biri kendi yorum başlığıyla, işaretlediğiniz sırayla birleştirilir; önceki bir şablonun zaten eklediği bir kural, aradaki bir olumsuzlama (negation) tekrarı önemli kılmadıkça dışarıda bırakılır.",
    },
  ],
};
