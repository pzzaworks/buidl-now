import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every phrase, path, address and message below is asserted in
// src/tools/__tests__/multi-chain-address-deriver-guide.test.tsx against the tool
// and viem. The phrase is the public Hardhat/Anvil test mnemonic.
const testPhrase = "test test test test test test test test test test test junk";

const pathRows = [
  ["m/44'/60'/0'/0/0", "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266", "Mặc định; địa chỉ đầu tiên (tài khoản Hardhat #0)"],
  ["m/44'/60'/0'/0/1", "0x70997970C51812dc3A010C7d01b50e0d17dc79C8", "Địa chỉ thứ hai (tài khoản #1)"],
  ["m/44'/60'/0'/0/2", "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC", "Địa chỉ thứ ba (tài khoản #2)"],
  ["m/44'/60'/1'/0/0", "0x8C8d35429F74ec245F8Ef2f4Fd1e551cFF97d650", "Tài khoản thứ hai, địa chỉ đầu tiên"],
  ["m/44'/60'/0'/0", "0x1e59ce931B4CFea3fe4B875411e280e173cB7A9C", "Bố cục cũ bốn cấp"],
].map(([path, address, note]) => [<C key="p">{path}</C>, <C key="a">{address}</C>, note]);

export const guide: ToolGuide = {
  heading: "Trình dẫn xuất địa chỉ EVM đa chuỗi",
  features: [
    "Suy ra địa chỉ EVM từ mnemonic 12, 15, 18, 21 hoặc 24 từ hoặc từ private key",
    "Kiểm tra cụm từ với danh sách từ tiếng Anh BIP-39 và checksum trước khi suy ra",
    "Bỏ qua chữ hoa chữ thường cùng khoảng trắng hay ngắt dòng thừa trong cụm từ",
    "Derivation path BIP-32 tùy chỉnh, mặc định m/44'/60'/0'/0/0",
    "Các path Ethereum phổ biến chỉ với một cú nhấp",
    "Hiển thị địa chỉ cho Ethereum, BSC, Polygon, Arbitrum, Optimism, Avalanche và Base kèm liên kết explorer",
    "Ô private key được che ký tự",
    "Chạy trong trình duyệt mà không gửi yêu cầu mạng nào",
  ],
  body: (
    <>
      <Section title="Suy ra địa chỉ EVM từ seed phrase hoặc khóa">
        <P>
          Chọn <strong>Loại đầu vào</strong>: <strong>Cụm từ mnemonic</strong> (mặc định) hoặc{" "}
          <strong>Private key</strong>. Với cụm từ, hãy gõ các từ và, nếu cần, đổi{" "}
          <strong>Đường dẫn dẫn xuất</strong>; với khóa, hãy dán 64 ký tự hex có hoặc không có{" "}
          <C>0x</C> vào ô được che ký tự. Nhấn <strong>Suy ra địa chỉ</strong>.
        </P>
        <P>
          Dưới <strong>Địa chỉ trên các chuỗi</strong>, công cụ liệt kê Ethereum (chain ID 1), BSC
          (56), Polygon (137), Arbitrum (42161), Optimism (10), Avalanche C-Chain (43114) và Base
          (8453). Mỗi thẻ có một nút sao chép và một liên kết <strong>Xem trên explorer</strong>.
          Bên dưới, <strong>Đường dẫn suy ra phổ biến</strong> đưa ra bốn path kèm nút{" "}
          <strong>Dùng</strong>; nút này chỉ điền vào ô path, nên hãy nhấn{" "}
          <strong>Suy ra địa chỉ</strong> lần nữa để xem địa chỉ mới.{" "}
          <strong>Đặt lại &amp; Xóa dữ liệu</strong> xóa các ô nhập và kết quả.
        </P>
        <P>
          Cả bảy thẻ luôn hiển thị cùng một địa chỉ. Công cụ suy ra một địa chỉ kiểu Ethereum và
          liệt kê các chuỗi dùng địa chỉ đó; nó không tạo địa chỉ Bitcoin, Solana, Cosmos hay các
          địa chỉ không phải EVM khác. Tài khoản là một trên mọi chuỗi, nhưng số dư, nonce và
          trạng thái hợp đồng là riêng biệt.
        </P>
      </Section>

      <Section title="Ví dụ với cụm từ test công khai">
        <P>
          Cụm từ bên dưới là mặc định của Hardhat và Anvil. Nó được công bố khắp nơi và mọi thứ
          gửi tới các địa chỉ của nó trên mạng công khai sẽ bị lấy mất chỉ trong vài giây, nên chỉ
          dùng nó để học và thử nghiệm.
        </P>
        <Pre label="Mnemonic test công khai">{testPhrase}</Pre>
        <Table head={["Path", "Địa chỉ", "Ghi chú"]} rows={pathRows} />
        <P>
          Cụm từ này vượt qua kiểm tra danh sách từ và checksum. Chuyển sang{" "}
          <strong>Private key</strong> và dán private key của tài khoản #0, khóa đầu tiên mà
          Hardhat và Anvil in ra khi khởi động, sẽ cho ra cùng địa chỉ{" "}
          <C>0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266</C> như path mặc định, vì path đó chính là
          cách khóa được suy ra từ cụm từ.
        </P>
      </Section>

      <Section title="Cụm từ trở thành địa chỉ như thế nào">
        <List ordered>
          <Item>
            <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0039.mediawiki">BIP-39</Ext>{" "}
            kéo giãn cụm từ thành một seed 64 byte bằng PBKDF2-HMAC-SHA512, 2048 vòng, salt là{" "}
            <C>mnemonic</C> cộng thêm passphrase tùy chọn.
          </Item>
          <Item>
            <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0032.mediawiki">BIP-32</Ext>{" "}
            biến seed thành master key và đi theo path từng cấp một. Dấu nháy đơn đánh dấu một cấp
            hardened.
          </Item>
          <Item>
            Khóa ở cuối path cho ra địa chỉ: public key secp256k1, Keccak-256, 20 byte cuối.
          </Item>
        </List>
        <P>
          <Ext href="https://github.com/bitcoin/bips/blob/master/bip-0044.mediawiki">BIP-44</Ext>{" "}
          cố định ý nghĩa của từng cấp: <C>m / purpose&apos; / coin_type&apos; / account&apos; / change / address_index</C>.
          Purpose là 44, và coin type 60 là Ether trong sổ đăng ký{" "}
          <Ext href="https://github.com/satoshilabs/slips/blob/master/slip-0044.md">SLIP-44</Ext>.
          Các mạng EVM như BSC và Polygon dùng lại coin type 60, đó là lý do một cụm từ cho ra cùng
          một địa chỉ trên tất cả các mạng đó.
        </P>
        <SubSection title="Ví của tôi dùng path nào?">
          <P>
            Hầu hết các ví, bao gồm MetaMask và các tài khoản test của Hardhat và Anvil, đếm địa
            chỉ ở cấp cuối cùng: <C>m/44&apos;/60&apos;/0&apos;/0/i</C>. Ledger Live thì đếm tài
            khoản ở cấp thứ ba: <C>m/44&apos;/60&apos;/i&apos;/0/0</C>. Các thiết lập Ledger và
            MyEtherWallet cũ hơn dùng bốn cấp, <C>m/44&apos;/60&apos;/0&apos;/i</C>. Nếu một ví
            được khôi phục hiện tài khoản trống, hãy thử các bố cục này trước khi kết luận cụm từ
            bị sai.
          </P>
          <P>
            Ô này nhận mọi path BIP-32, kể cả các coin type khác. Với{" "}
            <C>m/44&apos;/0&apos;/0&apos;/0/0</C> (coin type của Bitcoin), công cụ vẫn in ra một
            địa chỉ Ethereum, <C>0xE2Bd0016af6738548F37234744532CA93d0aDEa1</C> với cụm từ test,
            chứ không phải địa chỉ Bitcoin.
          </P>
        </SubSection>
      </Section>

      <Section title="Quy tắc nhập và thông báo lỗi">
        <List>
          <Item>
            <strong>12, 15, 18, 21 hoặc 24 từ.</strong> Bất kỳ số lượng nào khác sẽ cho ra, ví
            dụ, <C>Mnemonic phải có 12, 15, 18, 21 hoặc 24 từ (nhận được 3)</C>.
          </Item>
          <Item>
            <strong>Chữ hoa chữ thường và khoảng trắng không quan trọng.</strong> Cụm từ được
            chuẩn hóa Unicode NFKD và chuyển thành chữ thường, và mọi chuỗi khoảng trắng, tab hay
            ngắt dòng đều được tính là một dấu phân cách. <C>Test test test ... junk</C> với chữ T
            viết hoa, cụm từ viết hoa toàn bộ, mỗi từ một dòng hay có khoảng trắng ở cuối đều suy
            ra tài khoản #0, <C>0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266</C>. Bàn phím điện thoại
            tự viết hoa từ đầu tiên cũng không gây hại gì.
          </Item>
          <Item>
            <strong>Mọi từ phải nằm trong danh sách từ tiếng Anh BIP-39.</strong> Các từ không
            xác định được liệt kê trong thông báo lỗi, nên <C>junky</C> thay cho <C>junk</C> sẽ
            cho ra <C>Không có trong danh sách từ tiếng Anh BIP-39: junky</C>.
          </Item>
          <Item>
            <strong>Checksum phải khớp.</strong> Từ cuối cùng mang vài bit checksum SHA-256 tính
            trên các từ còn lại, giúp bắt được phần lớn các từ bị đảo chỗ hoặc sai. Mười hai lần{" "}
            <C>test</C> chỉ dùng các từ hợp lệ nhưng không qua được checksum:{" "}
            <C>Checksum BIP-39 không hợp lệ: mọi từ đều có trong danh sách, nhưng cụm từ không khớp. Hãy tìm từ gõ sai, bị đảo chỗ hoặc bị thiếu.</C>{" "}
            Một lỗi gõ vẫn qua được checksum (khoảng 1 trên 16 với 12 từ) sẽ suy ra một ví khác,
            nên hãy so sánh kết quả với địa chỉ bạn mong đợi.
          </Item>
          <Item>
            <strong>Không có passphrase.</strong> Một ví được bảo vệ bằng passphrase BIP-39
            (&quot;từ thứ 25&quot;) sẽ suy ra các địa chỉ khác, điều mà công cụ này không thể tái
            tạo.
          </Item>
          <Item>
            <strong>Lỗi path.</strong> Một path không bắt đầu bằng <C>m</C> sẽ cho ra{" "}
            <C>Path must start with &quot;m&quot; or &quot;M&quot;</C>. Path bị bỏ qua ở chế độ
            private key.
          </Item>
          <Item>
            <strong>Lỗi private key.</strong> Ô trống cho ra <C>Yêu cầu private key</C>, sai độ
            dài cho ra{" "}
            <C>Độ dài private key không hợp lệ (phải là 64 ký tự hex)</C>, còn ký tự không phải hex
            cho ra thông báo của thư viện{" "}
            <C>invalid private key, expected hex or 32 bytes, got string</C>.
          </Item>
        </List>
      </Section>

      <Section title="An toàn và quyền riêng tư">
        <P>
          Công cụ suy ra mọi thứ trong trình duyệt của bạn bằng <C>mnemonicToAccount</C> và{" "}
          <C>privateKeyToAccount</C> của viem. Nó không gửi yêu cầu mạng nào và không lưu gì cả.
          Liên kết <strong>Xem trên explorer</strong> chỉ mở explorer trong tab mới khi bạn nhấp
          vào, và chỉ gửi cho nó địa chỉ, không bao giờ gửi cụm từ hay khóa.
        </P>
        <P>
          Một seed phrase kiểm soát mọi địa chỉ trên mọi path và mọi chuỗi. Đừng bao giờ gõ một
          cụm từ đang giữ tiền thật vào trang web mà bạn chưa kiểm tra, kể cả trang này: tiện ích
          mở rộng và mã độc có thể đọc được trang. Hãy dùng cụm từ test ở đây, và suy ra địa chỉ
          thật trên ví phần cứng hoặc ngoại tuyến bằng một thư viện. Một cụm từ đã bị dán vào trang
          web nên được coi là đã bị lộ.
        </P>
        <P>
          Công cụ liên quan:{" "}
          <ToolLink id="private-key-to-address" locale="vi">
            private key sang địa chỉ
          </ToolLink>{" "}
          cho một khóa riêng lẻ, và công cụ chuyển đổi{" "}
          <ToolLink id="address-checksum" locale="vi">
            checksum địa chỉ
          </ToolLink>{" "}
          để kiểm tra một địa chỉ bạn đã sao chép.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Địa chỉ của tôi có giống nhau trên mọi chuỗi EVM không?",
      answer:
        "Có. Ethereum, BSC, Polygon, Arbitrum, Optimism, Avalanche C-Chain và Base suy ra địa chỉ từ cùng một khóa theo cùng một cách, nên một khóa hay một cụm từ cho ra một địa chỉ trên tất cả các chuỗi đó. Số dư, nonce và trạng thái hợp đồng vẫn riêng biệt trên từng chuỗi.",
    },
    {
      question: "MetaMask dùng derivation path nào?",
      answer:
        "MetaMask dùng m/44'/60'/0'/0/i, trong đó i là 0 cho địa chỉ đầu tiên, 1 cho địa chỉ thứ hai và cứ thế tiếp tục. Đây cũng là path mặc định của công cụ. Ledger Live thì dùng m/44'/60'/i'/0/0.",
    },
    {
      question: "Tại sao seed phrase của tôi cho ra địa chỉ khác với ví của tôi?",
      answer:
        "Thường là do ví dùng derivation path khác hoặc có passphrase BIP-39. Công cụ từ chối các từ không xác định và các cụm từ không qua được checksum BIP-39, nhưng một lỗi gõ tình cờ vẫn qua được checksum sẽ suy ra một ví khác trông vẫn hợp lệ. Chữ hoa chữ thường và khoảng trắng không tạo ra khác biệt nào.",
    },
    {
      question: "Công cụ này có suy ra được địa chỉ Bitcoin hay Solana không?",
      answer:
        "Không. Nó suy ra một địa chỉ EVM và liệt kê địa chỉ đó cho bảy chuỗi EVM. Đổi coin type trong path vẫn tạo ra một địa chỉ kiểu Ethereum.",
    },
    {
      question: "Nhập mnemonic của tôi vào đây có an toàn không?",
      answer:
        "Công cụ chạy trong trình duyệt của bạn và không gửi yêu cầu mạng nào, nhưng một cụm từ đang giữ tiền thật thì không bao giờ nên được gõ vào trang web. Hãy dùng cụm từ test ở đây và suy ra địa chỉ thật trên ví phần cứng hoặc ngoại tuyến.",
    },
  ],
};
