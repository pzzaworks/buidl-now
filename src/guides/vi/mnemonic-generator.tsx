import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Mnemonics, seeds, valid-last-word counts and addresses on this page are asserted
// in src/lib/__tests__/bip39.test.ts against the BIP39 reference test vectors.
const allZeroPhrase =
  "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";

export const guide: ToolGuide = {
  heading: "Trình tạo và xác thực mnemonic BIP39",
  features: [
    "Tạo mnemonic BIP39 gồm 12, 15, 18, 21 hoặc 24 từ",
    "Entropy lấy từ crypto.getRandomValues",
    "Danh sách từ tiếng Anh BIP39 đầy đủ 2048 từ",
    "Xác thực số từ, các từ không xác định và checksum SHA-256",
  ],
  body: (
    <>
      <Section title="Tạo hoặc xác thực một mnemonic BIP39">
        <P>
          Công cụ có hai chế độ. <strong>Tạo</strong> lấy entropy ngẫu nhiên mới bằng{" "}
          <C>crypto.getRandomValues</C> của trình duyệt và mã hóa nó thành cụm từ 12, 15, 18, 21
          hoặc 24 từ trong danh sách tiếng Anh chính thức gồm 2048 từ. <strong>Xác thực</strong>{" "}
          kiểm tra cụm từ bạn dán vào và cho biết chính xác nó sai ở đâu:
        </P>
        <List>
          <Item>
            <strong>Số từ</strong>: BIP39 chỉ định nghĩa 12, 15, 18, 21 và 24 từ, nên một cụm 13
            từ bị từ chối trước mọi bước khác.
          </Item>
          <Item>
            <strong>Từ không xác định</strong>: mọi từ đều phải nằm trong danh sách tiếng Anh. Một
            lỗi gõ như <C>yelow</C> được báo đúng tên.
          </Item>
          <Item>
            <strong>Checksum</strong>: khi mọi từ đều tồn tại, công cụ tính lại checksum SHA-256.
            Đổi chỗ hai từ cuối của{" "}
            <C>legal winner thank year wave sausage worth useful legal winner thank yellow</C>{" "}
            vẫn chỉ gồm những từ có thật nhưng không qua được bước kiểm tra này.
          </Item>
        </List>
        <P>
          Chữ hoa chữ thường, khoảng trắng thừa hay ngắt dòng đều được bỏ qua. Cụm từ được xử lý
          trong trình duyệt của bạn; công cụ không gửi đi hay lưu trữ nó. Dù vậy, hãy coi mọi thứ
          bạn gõ vào một trang web là đã bị lộ: dùng trang này cho ví test, fixture phát triển và
          việc học, và đừng bao giờ dùng cho seed phrase đang giữ tiền thật.
        </P>
      </Section>

      <Section title="BIP39 hoạt động như thế nào">
        <P>
          <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki">BIP-39</Ext>{" "}
          biến các byte ngẫu nhiên thành những từ mà con người có thể chép ra giấy:
        </P>
        <List ordered>
          <Item>Tạo ENT bit entropy, là bội số của 32 trong khoảng từ 128 đến 256.</Item>
          <Item>
            Băm entropy bằng SHA-256 và lấy ENT / 32 bit đầu tiên làm checksum (4 bit với entropy
            128 bit, 8 bit với entropy 256 bit).
          </Item>
          <Item>Nối checksum vào sau entropy và cắt kết quả thành các nhóm 11 bit.</Item>
          <Item>
            Mỗi nhóm là một số từ 0 đến 2047, là chỉ số trong danh sách từ: 0 là <C>abandon</C>,
            2047 là <C>zoo</C>.
          </Item>
        </List>
        <Table
          head={["Số từ", "Entropy (ENT)", "Checksum (CS)", "Tổng số bit"]}
          rows={[
            ["12", "128 bit", "4 bit", "132"],
            ["15", "160 bit", "5 bit", "165"],
            ["18", "192 bit", "6 bit", "198"],
            ["21", "224 bit", "7 bit", "231"],
            ["24", "256 bit", "8 bit", "264"],
          ]}
        />
        <P>
          Checksum nằm ở từ cuối cùng. Trong cụm 12 từ, từ đó mang 7 bit entropy và 4 bit
          checksum, nên khi 11 từ đầu đã cố định thì chỉ 2<sup>7</sup> = 128 trong số 2048 từ tạo
          ra cụm từ hợp lệ. Trong cụm 24 từ, từ cuối có 3 bit entropy và 8 bit checksum, còn lại 8
          lựa chọn hợp lệ. Đó là lý do một cụm 12 từ chọn bằng tay gần như luôn không hợp lệ, và
          vì sao test vector toàn số 0 kết thúc bằng <C>about</C> chứ không phải một từ{" "}
          <C>abandon</C> thứ mười hai:
        </P>
        <Pre label="Test vector BIP39">{`
entropy:  00000000000000000000000000000000
mnemonic: ${allZeroPhrase}
`}</Pre>
        <P>
          Sau đó ví kéo giãn cụm từ thành seed bằng PBKDF2-HMAC-SHA512: mật khẩu là mnemonic, salt
          là chuỗi <C>mnemonic</C> theo sau là passphrase tùy chọn, và hàm chạy 2048 vòng lặp để
          tạo ra seed 512 bit (64 byte). Trang này dừng lại ở mnemonic; nó không tính seed và không
          nhận passphrase. Kết quả của trình tạo khớp với 24 vector tiếng Anh của bản cài đặt tham
          chiếu (
          <Ext href="https://github.com/trezor/python-mnemonic/blob/master/vectors.json">
            vectors.json
          </Ext>
          ), được các test của công cụ kiểm tra từng cái một.
        </P>
      </Section>

      <Section title="Từ mnemonic đến địa chỉ">
        <P>
          Mnemonic trở thành địa chỉ thông qua seed và một đường dẫn dẫn xuất (derivation path).
          Với Ethereum, đường dẫn thường dùng là <C>m/44&apos;/60&apos;/0&apos;/0/0</C>: purpose 44
          (BIP44), coin type 60 (Ether), account 0, chuỗi external 0 và address index 0. Dấu nháy
          đơn đánh dấu một bước hardened. Tăng số cuối cùng để lấy địa chỉ tiếp theo của cùng một
          ví.
        </P>
        <Table
          head={["Đường dẫn", "Địa chỉ cho cụm từ test toàn số 0"]}
          rows={[
            [<C key="p">m/44&apos;/60&apos;/0&apos;/0/0</C>, <C key="a">0x9858EfFD232B4033E47d90003D41EC34EcaEda94</C>],
            [<C key="p">m/44&apos;/60&apos;/0&apos;/0/1</C>, <C key="a">0x6Fac4D18c912343BF86fa7049364Dd4E424Ab9C0</C>],
          ]}
        />
        <P>
          Để{" "}
          <ToolLink id="multi-chain-address-deriver" locale="vi">
            dẫn xuất địa chỉ từ mnemonic
          </ToolLink>
          , hãy dùng trình dẫn xuất địa chỉ đa chuỗi: nó nhận cụm 12 hoặc 24 từ cùng một đường dẫn
          và hiển thị địa chỉ EVM, vốn giống nhau trên Ethereum, BSC, Polygon, Arbitrum, Optimism,
          Avalanche và Base. Nó không kiểm tra checksum, nên hãy xác thực cụm từ ở đây trước; một
          từ gõ sai nhưng vẫn tồn tại trong danh sách vẫn cho bạn một địa chỉ, chỉ là của một ví
          khác. Nếu bạn đã có sẵn khóa riêng thô, công cụ{" "}
          <ToolLink id="private-key-to-address" locale="vi">
            khóa riêng sang địa chỉ
          </ToolLink>{" "}
          bỏ qua bước mnemonic.
        </P>
        <Pre label="JavaScript (viem)">{`
import { english, generateMnemonic, mnemonicToAccount } from "viem/accounts";

const phrase = generateMnemonic(english);           // 12 words, 128-bit entropy
const account = mnemonicToAccount(phrase, {
  path: "m/44'/60'/0'/0/0",
});
console.log(account.address);
`}</Pre>
      </Section>

      <Section title="Quy tắc an toàn cho seed phrase">
        <List>
          <Item>
            Seed phrase chính là ví. Bất kỳ ai nhìn thấy nó đều có thể chuyển đi mọi tài sản trên
            mọi địa chỉ mà nó dẫn xuất ra, trên mọi chain.
          </Item>
          <Item>
            Chỉ gõ cụm từ test vào các trang web, kể cả trang này. Hãy tạo cụm từ cho ví thật trên
            ví phần cứng hoặc một máy offline, và chép nó ra giấy hoặc kim loại, không phải vào ứng
            dụng ghi chú hay tài liệu trên đám mây.
          </Item>
          <Item>
            Đừng bao giờ chia sẻ cụm từ với nhân viên hỗ trợ, trang airdrop hay cửa sổ bật lên của
            trình duyệt. Không dịch vụ hợp pháp nào yêu cầu nó.
          </Item>
          <Item>
            Đừng tự nghĩ ra cụm từ bằng cách tự chọn từ. Lựa chọn của con người có rất ít entropy,
            và từ cuối cùng gần như sẽ không bao giờ qua được checksum.
          </Item>
          <Item>
            Một cụm từ đã từng được dán vào trang web, cuộc trò chuyện hay ảnh chụp màn hình nên được
            coi là đã bị lộ: hãy chuyển tiền sang một ví mới.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm sao kiểm tra một seed phrase có hợp lệ không?",
      answer:
        "Chuyển công cụ sang Xác thực, dán cụm từ và nhấn Xác thực mnemonic. Nó kiểm tra có đúng 12, 15, 18, 21 hoặc 24 từ, mỗi từ đều nằm trong danh sách tiếng Anh BIP39, và checksum SHA-256 khớp. Chỉ làm việc này với cụm từ test, đừng bao giờ dùng cụm từ đang giữ tiền thật.",
    },
    {
      question: "Checksum BIP39 là gì?",
      answer:
        "Đó là ENT/32 bit đầu tiên của hash SHA-256 của entropy, được nối vào trước khi các bit được chia thành từ: 4 bit với cụm 12 từ và 8 bit với cụm 24 từ. Ví sẽ tính lại nó khi nhập, nên hầu hết lỗi gõ và từ bị đổi chỗ đều bị phát hiện trước khi bạn khôi phục nhầm ví.",
    },
    {
      question: "Tại sao chỉ một số từ cuối là hợp lệ trong cụm 12 từ?",
      answer:
        "Từ cuối mang 7 bit entropy và 4 bit checksum, và checksum phụ thuộc vào toàn bộ entropy đứng trước nó. Khi 11 từ đầu đã cố định, chỉ 128 trong số 2048 từ cho checksum khớp. Trong cụm 24 từ, từ cuối mang 8 bit checksum, nên chỉ 8 từ phù hợp.",
    },
    {
      question: "12 từ và 24 từ khác nhau thế nào?",
      answer:
        "Cụm 12 từ mã hóa 128 bit entropy cộng checksum 4 bit, còn cụm 24 từ mã hóa 256 bit cộng checksum 8 bit. Cả hai hiện nay đều vượt xa khả năng vét cạn; 24 từ cho biên an toàn lớn hơn nhưng phải sao lưu nhiều từ hơn. BIP39 còn định nghĩa 15, 18 và 21 từ, và công cụ này tạo được cả năm độ dài.",
    },
    {
      question: "Làm sao chuyển mnemonic thành địa chỉ Ethereum?",
      answer:
        "Cụm từ được biến thành seed 512 bit bằng PBKDF2-HMAC-SHA512, rồi một khóa BIP32 được dẫn xuất theo một đường dẫn, thường là m/44'/60'/0'/0/0 cho địa chỉ Ethereum đầu tiên. Trang này không làm bước đó; trình dẫn xuất địa chỉ đa chuỗi trên trang web này làm được, với mnemonicToAccount của viem.",
    },
    {
      question: "Nhập seed phrase của tôi trên mạng có an toàn không?",
      answer:
        "Không. Công cụ này xử lý cụm từ trong trình duyệt của bạn và không gửi đi hay lưu trữ nó, nhưng bất kỳ trang web, tiện ích trình duyệt hay phần mềm độc hại nào trên máy của bạn vẫn có thể đọc được những gì bạn gõ. Chỉ dùng công cụ trực tuyến với cụm từ test, và giữ seed phrase thật trên ví phần cứng hoặc ngoại tuyến.",
    },
  ],
};
