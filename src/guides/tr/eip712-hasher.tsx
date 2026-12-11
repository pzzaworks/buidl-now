import type { ToolGuide } from "@/guides/types";
import {
  C,
  Ext,
  Item,
  List,
  P,
  PageLink,
  Pre,
  Section,
  SubSection,
  Table,
  ToolLink,
} from "@/guides/blocks";

// Every hash below is asserted in src/lib/__tests__/eip712-guide.test.ts: the Mail
// values against the EIP-712 reference implementation (assets/eip-712/Example.js),
// the USDC domain separator against DOMAIN_SEPARATOR() read from mainnet.

export const guide: ToolGuide = {
  heading: "EIP-712 Typed Data hash hesaplayıcı",
  features: [
    "EIP-712 domain separator'ı, struct hash'i ve nihai 0x1901 digest'i",
    "Domain tür dizesini, birincil tür dizesini ve onun tür hash'ini gösterir",
    "Türlerde yer almadığında EIP712Domain'i domain alanlarından türetir",
    "İç içe struct'lar, diziler, string, bytes, bytesN, tamsayılar, address ve bool",
    "Eksik veya yanlış türdeki alanı adıyla belirten hata mesajları",
    "Spesifikasyondaki EIP-712 Mail örneği tek tıkla",
  ],
  body: (
    <>
      <Section title="EIP-712 typed data'yı hash'leyin">
        <P>
          Bir <C>signTypedData</C> payload&apos;unun dört parçasını yapıştırın:{" "}
          <strong>Domain</strong> JSON&apos;u, <strong>Türler</strong> JSON&apos;u,{" "}
          <strong>Mesaj</strong> JSON&apos;u ve <strong>Birincil tür</strong> (imzalanan struct,
          örneğin <C>Permit</C> veya <C>Mail</C>). <strong>Hash hesapla</strong> düğmesine
          bastığınızda domain separator&apos;ı (adım 1), mesajın struct hash&apos;ini (adım 2) ve
          cüzdanın imzaladığı nihai digest&apos;i (adım 3) alırsınız; bunlara ek olarak domain tür
          dizesi, birincil tür dizesi ve onun tür hash&apos;i de gösterilir. İmzanın nerede
          bozulduğunu bulmak için her değeri kontratınızın hesapladığıyla karşılaştırın.
        </P>
        <P>
          <C>EIP712Domain</C>&apos;i türlerin dışında bırakabilirsiniz; bu durumda araç onu
          doldurduğunuz domain alanlarından oluşturur. Tamsayılar JSON sayısı, ondalık dize veya
          0x hex dizesi olabilir (2^53&apos;ün üzerindeki değerler için dize kullanın). Hash&apos;leme
          tarayıcınızda <Ext href="https://viem.sh/docs/utilities/hashTypedData">viem</Ext> ile,
          hiçbir ağ çağrısı yapılmadan gerçekleşir; araç verilerinizi göndermez veya saklamaz.
          Yalnızca hash&apos;ler: imzalamaz ve imzalayanı geri elde etmez.
        </P>
      </Section>

      <Section title="EIP-712 digest'i nasıl oluşturulur">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-712">EIP-712 spesifikasyonu</Ext> iç içe
          geçmiş üç adım tanımlar:
        </P>
        <Pre label="EIP-712">{`
digest          = keccak256("\\x19\\x01" ‖ domainSeparator ‖ hashStruct(message))
domainSeparator = hashStruct(eip712Domain)
hashStruct(s)   = keccak256(typeHash ‖ encodeData(s))
typeHash        = keccak256(encodeType(typeOf(s)))
`}</Pre>
        <SubSection title="Adım 1: domain separator">
          <P>
            Domain&apos;in kendisi de bir struct&apos;tır, <C>EIP712Domain</C>, ve{" "}
            <C>hashStruct</C> ile hash&apos;lenir. Bir imzayı tek bir uygulamaya, sürüme, zincire ve
            kontrata bağlar; böylece bir testnet için ya da başka bir kontrat için atılmış bir imza
            tekrar oynatılamaz (replay).
          </P>
        </SubSection>
        <SubSection title="Adım 2: typeHash ve encodeData">
          <P>
            Tür hash&apos;i, tür dizesinin keccak256 değeridir; örneğin{" "}
            <C>Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)</C>.
            Ardından encodeData her alanı, türde listelendikleri sırayla 32 baytlık birer word
            olarak yazar; tür hash&apos;i ile bu word&apos;lerin keccak256 değeri struct
            hash&apos;idir.
          </P>
        </SubSection>
        <SubSection title="Adım 3: 0x1901 öneki ve nihai digest">
          <P>
            EIP-712,{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-191">ERC-191</Ext> imzalı veri
            standardının bir sürümüdür: <C>0x19</C>, geçerli bir RLP işlemi olamayacak imzalı
            veriyi işaretler; <C>0x01</C> sürüm baytı ise sonraki 32 baytın bir domain separator
            olduğunu belirtir. Digest, bu 66 baytın ve 32 baytlık struct hash&apos;in keccak256
            değeridir.
          </P>
        </SubSection>
      </Section>

      <Section title="EIP712Domain alanları (ve hangilerini atlayabileceğiniz)">
        <Table
          head={["Alan", "Tür", "Anlamı"]}
          rows={[
            [<C key="c">name</C>, "string", "Uygulamanın veya protokolün adı"],
            [<C key="c">version</C>, "string", "İmzalama domain'inin geçerli ana sürümü"],
            [<C key="c">chainId</C>, "uint256", "EIP-155 zincir kimliği"],
            [<C key="c">verifyingContract</C>, "address", "İmzayı doğrulayan kontrat"],
            [<C key="c">salt</C>, "bytes32", "Son çare olarak, ayırt etmeye yarayan bir salt"],
          ]}
        />
        <P>
          Beşi de isteğe bağlıdır: spesifikasyon, protokol tasarımcılarının yalnızca kendi
          domain&apos;leri için anlamlı olan alanları eklemesinin yeterli olduğunu söyler. Domain
          türü, kontratın hash&apos;lediği alanları birebir listelemelidir, çünkü{" "}
          <C>EIP712Domain(string name,string version,uint256 chainId)</C> ile dört alanlı sürüm
          aynı değerler için farklı separator&apos;lar verir. Araç domain türünü türettiğinde,
          domain JSON&apos;unuzda bulunan alanları yukarıdaki sırayla kullanır; kontratınız başka
          bir sıra kullanıyorsa türler JSON&apos;una açık bir <C>EIP712Domain</C> ekleyin. Araç,
          karşılaştırabilmeniz için kullandığı domain türünü gösterir.
        </P>
        <P>
          Kontratın ne kullandığını görmek için <C>DOMAIN_SEPARATOR()</C> view fonksiyonunu
          çağırıp sonucu adım 1 ile karşılaştırın ya da kontrat{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-5267">ERC-5267</Ext>&apos;yi uyguluyorsa
          alanları <C>eip712Domain()</C> üzerinden okuyun. Her kontratta bu yoktur: mainnet
          USDC, <C>eip712Domain()</C> çağrısında revert eder ama <C>DOMAIN_SEPARATOR()</C>&apos;ı
          sunar.
        </P>
      </Section>

      <Section title="İmzaları bozan kodlama kuralları">
        <SubSection title="İç içe struct'lar ve tür dizesi">
          <P>
            Başka struct&apos;lara başvuran bir struct, onların tanımlarını ada göre sıralanmış
            şekilde kendi tür dizesinin sonuna ekler. Spesifikasyondaki Mail örneğini yüklemek için{" "}
            <strong>EIP-712 örneğini yükle</strong> düğmesine tıklayın; bu örnekte <C>Mail</C>{" "}
            iki <C>Person</C> alanına sahiptir. Araç şunu gösterir:
          </P>
          <Pre label="Mail örneği (EIP-712)">{`
Type string       Mail(Person from,Person to,string contents)Person(string name,address wallet)
Type hash         0xa0cedeb2dc280ba39b857546d74f5549c3a1d7bdc2dd96bf881f76108e23dac2
Domain separator  0xf2cee375fa42b42143804025fc449deafd50cc031ca257e0b194a650a912090f
Struct hash       0xc52c0ee5d84264471806290a3f2c4cecfc5490626bf912d01f240d7a274b371e
Digest            0xbe609aee343fb3c4b28e1df9e632fca64fcfaede20f02e86244efddf30957bd2
`}</Pre>
          <P>
            Bunlar EIP ile birlikte gelen referans implementasyonla eşleşir. İç içe bir struct
            değeri kendi <C>hashStruct</C> değeri olarak kodlanır; bu yüzden derinlerdeki tek bir
            yanlış alan, üstündeki tüm hash&apos;leri değiştirir.
          </P>
        </SubSection>
        <SubSection title="string, bytes ve diziler">
          <P>
            <C>string</C> ve <C>bytes</C> değerleri ABI ile kodlanmış veri olarak değil,
            içeriklerinin keccak256 değeri olarak kodlanır. Bir dizi, elemanlarının birleştirilmiş
            encodeData çıktısının keccak256 değeri olarak kodlanır; struct dizilerinde bu,
            elemanların struct hash&apos;leri anlamına gelir. <C>uint256[3]</C> gibi sabit boyutlu
            diziler tam olarak o kadar eleman içermelidir.
          </P>
        </SubSection>
        <SubSection title="Tamsayılar, adresler ve boolean'lar">
          <P>
            Tamsayılar işaret genişletmesiyle 256 bite tamamlanır, adresler <C>uint160</C>, boolean
            değerler ise 0 veya 1 olarak kodlanır; her biri 32 baytlık tek bir word&apos;e yazılır.
            JSON&apos;daki türü <C>uint256</C> olan ama Solidity struct&apos;ında <C>uint64</C>{" "}
            olarak tanımlanan bir alan, değer aynı olsa bile tür dizesini ve dolayısıyla tür
            hash&apos;ini değiştirir.
          </P>
        </SubSection>
      </Section>

      <Section title="Uygulamalı örnek: ERC-2612 permit">
        <P>
          Aşağıdaki domain, kontrattan okunduğu haliyle mainnet USDC&apos;dir (
          <C>0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48</C>): <C>name()</C> <C>USD Coin</C>,{" "}
          <C>version()</C> ise <C>2</C> döndürür. Owner, spender, value, nonce ve deadline
          değerleri örnek amaçlıdır: 1 USDC (6 ondalık), nonce 0 ve 2027-01-01 00:00 UTC
          deadline&apos;ı.
        </P>
        <Pre label="Girdiler">{`
Domain   {"name": "USD Coin", "version": "2", "chainId": 1,
          "verifyingContract": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48"}
Types    {"Permit": [{"name": "owner", "type": "address"},
                     {"name": "spender", "type": "address"},
                     {"name": "value", "type": "uint256"},
                     {"name": "nonce", "type": "uint256"},
                     {"name": "deadline", "type": "uint256"}]}
Message  {"owner": "0x1111111111111111111111111111111111111111",
          "spender": "0x2222222222222222222222222222222222222222",
          "value": "1000000", "nonce": 0, "deadline": 1798761600}
Primary type  Permit
`}</Pre>
        <Pre label="Çıktı">{`
Domain separator  0x06c37168a7db5138defc7866392bb87a741f9b3d104deb5094588ce041cae335
Type hash         0x6e71edae12b1b97f4d1f60370fef10105fa2faae0126114a169c64845d6126c9
Struct hash       0x20e1c7850a9e91d327ad5dc58748f4f67480e873f3e4f227d024a2c3ac8b884a
Digest            0xa63a97a7ede854c8fe9a0ab478abcb2f60c3ed8517b2991ee3712f3864d39b62
`}</Pre>
        <P>
          Domain separator, kontratın <C>DOMAIN_SEPARATOR()</C>&apos;dan döndürdüğü değere, tür
          hash&apos;i de <C>PERMIT_TYPEHASH()</C> değerine eşittir; yani domain doğrudur.{" "}
          <C>version</C> <C>1</C> yapıldığında ya da <C>chainId</C> bir testnet&apos;e
          ayarlandığında struct hash aynı kalır ama domain separator ve digest değişir ve token
          imzayı reddeder. Gerçek bir permit için owner&apos;ın güncel nonce değerini{" "}
          <C>nonces(owner)</C>&apos;dan okuyun. Permit alanlarını hazırlamak için{" "}
          <ToolLink id="erc20-permit-generator" locale="tr">ERC-20 permit (EIP-2612)
          oluşturucusuna</ToolLink> bakın, ardından hash&apos;leri kontrol etmek için domain ve
          mesajı buraya yapıştırın.
        </P>
      </Section>

      <Section title="Doğrulanmayan bir imzada hata ayıklama">
        <P>Hash&apos;leri dıştan içe doğru inceleyin: domain separator farklıysa sorun domain&apos;dedir; yalnızca struct hash farklıysa sorun türlerde veya mesajdadır.</P>
        <List>
          <Item>
            <strong>Yanlış chainId.</strong> Testnet&apos;te atılan bir imza mainnet&apos;te
            doğrulanmaz; yanlış ağa bağlı bir cüzdan da yanlış domain&apos;i imzalar.
          </Item>
          <Item>
            <strong>Yanlış verifyingContract.</strong> Bir proxy&apos;nin arkasındaysanız
            implementation&apos;ın değil, proxy&apos;nin adresini (kullanıcıların çağırdığı adresi)
            kullanın.
          </Item>
          <Item>
            <strong>Version veya name uyuşmazlığı.</strong> Kontratın hash&apos;lediği dizeleri
            birebir kullanın; mainnet&apos;teki USDC için bunlar <C>USDC</C> ve <C>1</C> değil,{" "}
            <C>USD Coin</C> ve <C>2</C>&apos;dir.
          </Item>
          <Item>
            <strong>Eksik veya fazla domain alanları.</strong> <C>salt</C> içeren ya da{" "}
            <C>verifyingContract</C> içermeyen bir domain&apos;in domain tür dizesi farklıdır.
          </Item>
          <Item>
            <strong>Alan sırası veya türleri Solidity struct&apos;ından farklı.</strong> Tür dizesi
            kontratın tür hash&apos;iyle karakteri karakterine eşleşmelidir.
          </Item>
          <Item>
            <strong>Nonce zaten kullanılmış ya da deadline geçmiş.</strong> Hash&apos;ler doğru
            olabilir ve çağrı yine de revert edebilir.
          </Item>
        </List>
        <P>
          Digest eşleştiğinde, imza sorunu imzanın kendisindedir. Parçalarını kontrol etmek için{" "}
          <ToolLink id="ecdsa-signature" locale="tr">bir imzayı r, s, v olarak ayırabilir</ToolLink>{" "}
          ya da bir tür hash&apos;ini tek başına{" "}
          <ToolLink id="keccak-hash" locale="tr">Keccak-256 hash</ToolLink> aracıyla
          hesaplayabilirsiniz.
        </P>
      </Section>

      <Section title="Kodda hesaplayın">
        <P>viem, araçla aynı dört parçayı alır:</P>
        <Pre label="TypeScript (viem)">{`
import { hashTypedData } from "viem";

const digest = hashTypedData({ domain, types, primaryType: "Permit", message });
`}</Pre>
        <P>
          ethers v6&apos;da <C>TypedDataEncoder.hash(domain, types, value)</C> digest&apos;i
          döndürür. Türleri <C>EIP712Domain</C> olmadan verin: ethers domain türünü domain
          nesnesinden oluşturur ve birincil türü kendisi belirler.
        </P>
        <Pre label="TypeScript (ethers v6)">{`
import { TypedDataEncoder } from "ethers";

const digest = TypedDataEncoder.hash(domain, { Permit: types.Permit }, message);
`}</Pre>
        <P>
          Zincir üzerinde, OpenZeppelin&apos;in <C>EIP712</C> kontratı domain&apos;i{" "}
          <C>name</C>, <C>version</C>, geçerli zincir kimliği ve <C>address(this)</C>{" "}
          değerlerinden oluşturur; <C>_hashTypedDataV4(structHash)</C> ise digest&apos;i döndürür:
        </P>
        <Pre label="Solidity (OpenZeppelin)">{`
bytes32 digest = _hashTypedDataV4(keccak256(abi.encode(
    keccak256("Mail(address to,string contents)"),
    mailTo,
    keccak256(bytes(mailContents))
)));
address signer = ECDSA.recover(digest, signature);
`}</Pre>
        <P>
          İmzalama ve kontrat çalışmaları için daha fazla araç{" "}
          <PageLink href="/?category=web3" locale="tr">Web3 geliştirici araçları</PageLink>{" "}
          bölümünde.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "signTypedData için EIP-712 digest'ini nasıl hesaplarım?",
      answer:
        "signTypedData payload'unun domain, types, message ve primary type değerlerini yukarıdaki hesaplayıcıya yapıştırın ve Hash hesapla düğmesine basın. Digest; 0x1901, domain separator ve mesajın struct hash'inin keccak256 değeridir. Kodda viem'in hashTypedData fonksiyonu ya da ethers'ın TypedDataEncoder.hash fonksiyonu aynı değeri döndürür.",
    },
    {
      question: "EIP-712 domain separator nedir?",
      answer:
        "EIP712Domain struct'ının hashStruct değeridir: uygulama adı, sürüm, zincir kimliği, doğrulayan kontrat ve isteğe bağlı salt. Bir imzayı tek bir zincirdeki tek bir kontrata bağlar, böylece imza başka bir yerde tekrar oynatılamaz. Kontratlar bunu genellikle DOMAIN_SEPARATOR() olarak sunar.",
    },
    {
      question: "EIP-712 imzam neden zincir üzerinde doğrulanmıyor?",
      answer:
        "Genellikle domain kontratınkinden farklıdır: yanlış bir chainId, proxy yerine implementation adresi, farklı bir name veya version dizesi ya da fazladan veya eksik bir domain alanı. Domain separator eşleşiyorsa tür dizesini ve struct hash'i karşılaştırın, ardından nonce ve deadline değerlerini kontrol edin.",
    },
    {
      question: "0x1901 öneki ne anlama gelir?",
      answer:
        "0x19, imzalı verinin geçerli bir Ethereum işlemi olmasını engelleyen ERC-191 önekidir; 0x01 ise yapılandırılmış veri için sürüm baytıdır ve sonraki 32 baytın domain separator olduğunu belirtir. Ardından mesajın struct hash'i gelir.",
    },
    {
      question: "Hangi EIP712Domain alanları zorunludur?",
      answer:
        "Tek tek hiçbiri: spesifikasyon her protokolün name, version, chainId, verifyingContract ve salt arasından yalnızca kendisi için anlamlı olan alanları eklemesine izin verir. Önemli olan, imzalayanın ve kontratın tam olarak aynı alan kümesini aynı sırayla kullanmasıdır.",
    },
    {
      question: "EIP-712'de iç içe struct'lar ve diziler nasıl hash'lenir?",
      answer:
        "İç içe bir struct alanı o struct'ın hashStruct değeri olarak kodlanır ve tanımı, ada göre sıralanarak üst struct'ın tür dizesine eklenir. Bir dizi, elemanlarının birleştirilmiş kodlamalarının keccak256 değeri olarak; string ve bytes değerleri ise içeriklerinin keccak256 değeri olarak kodlanır.",
    },
  ],
};
