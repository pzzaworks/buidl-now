import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every key, public key, hash, address and error message below is asserted in
// src/tools/__tests__/private-key-to-address-guide.test.tsx against the tool and viem.
// The only key on this page is the demo private key 1, a trivially guessable key that
// must never hold funds.
const testKey = "0x0000000000000000000000000000000000000000000000000000000000000001";
const testAddress = "0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf";

export const guide: ToolGuide = {
  heading: "Private key sang địa chỉ Ethereum",
  features: [
    "Suy ra địa chỉ Ethereum có checksum từ một private key secp256k1",
    "Chấp nhận 64 ký tự hex, có hoặc không có tiền tố 0x",
    "Trường nhập khóa được che",
    "Tạo một khóa ngẫu nhiên 32 byte bằng crypto.getRandomValues",
    "Giải thích lỗi sai định dạng và khóa nằm ngoài phạm vi",
    "Chạy trong trình duyệt mà không gửi yêu cầu mạng",
  ],
  body: (
    <>
      <Section title="Lấy địa chỉ của một private key">
        <P>
          Dán private key vào <strong>Private key (hex)</strong> và nhấn{" "}
          <strong>Chuyển sang địa chỉ</strong>. Địa chỉ xuất hiện trong{" "}
          <strong>Địa chỉ công khai</strong>, ở dạng checksum EIP-55 và kèm nút sao chép. Trường
          khóa là một trường mật khẩu, nên khóa được che trên màn hình.
        </P>
        <P>
          <strong>Tạo ngẫu nhiên</strong> điền vào trường 32 byte ngẫu nhiên lấy từ{" "}
          <C>crypto.getRandomValues</C> của trình duyệt. Nó không chuyển đổi chúng: hãy nhấn{" "}
          <strong>Chuyển sang địa chỉ</strong> để xem địa chỉ. <strong>Đặt lại</strong> xóa khóa và
          kết quả.
        </P>
        <P>
          Hãy thử với khóa demo 1, private key hợp lệ nhỏ nhất. Đây là một khóa demo cực kỳ dễ
          đoán: ai cũng có thể ký bằng nó và bot sẽ rút sạch mọi khoản tiền gửi tới địa chỉ của nó
          trong vài giây, nên nó không bao giờ được giữ tiền. Chỉ dùng nó để học và thử nghiệm.
        </P>
        <Pre label="Khóa demo 1 (không bao giờ gửi tiền vào)">{`
Private key  ${testKey}
Address      ${testAddress}
`}</Pre>
      </Section>

      <Section title="Địa chỉ được suy ra như thế nào">
        <P>
          Một private key Ethereum là một số 256 bit <C>k</C> với <C>1 ≤ k &lt; n</C>, trong đó{" "}
          <C>n</C> là bậc của đường cong{" "}
          <Ext href="https://www.secg.org/sec2-v2.pdf">secp256k1</Ext> (SEC 2). Địa chỉ được suy
          ra qua ba bước:
        </P>
        <List ordered>
          <Item>
            <strong>Public key.</strong> Nhân điểm sinh của đường cong với <C>k</C>. Kết quả là một
            điểm (x, y), thường được viết ở dạng không nén là <C>0x04</C> theo sau bởi x 32 byte và
            y 32 byte.
          </Item>
          <Item>
            <strong>Hash.</strong> Lấy Keccak-256 của 64 byte gồm x và y, không có tiền tố{" "}
            <C>0x04</C>.
          </Item>
          <Item>
            <strong>Địa chỉ.</strong> Giữ 20 byte cuối của hash và viết chúng với{" "}
            <ToolLink id="address-checksum" locale="vi">
              checksum EIP-55
            </ToolLink>
            .
          </Item>
        </List>
        <Pre label="Khóa 1 từng bước một">{`
public key  0x04 79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798
                 483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8
keccak256   0xc0a6c424ac7157ae408398df 7e5f4552091a69125d5dfcb7b8c2659029395bdf
address     ${testAddress}
`}</Pre>
        <P>
          Với <C>k = 1</C>, public key chính là điểm sinh, đó là lý do tọa độ x của nó,{" "}
          <C>79be667e...</C>, xuất hiện trong đặc tả secp256k1.
        </P>
        <P>
          Mỗi bước đều là một chiều. Bạn có thể đi từ khóa đến địa chỉ, nhưng không thể đi ngược
          lại: một địa chỉ không tiết lộ public key (cho đến khi tài khoản ký một thứ gì đó) lẫn
          private key. Công cụ thực hiện cả ba bước bằng <C>privateKeyToAddress</C> của viem.
        </P>
      </Section>

      <Section title="Công cụ chấp nhận gì và báo những lỗi nào">
        <Table
          head={["Đầu vào", "Kết quả"]}
          rows={[
            ["64 ký tự hex, có hoặc không có 0x, chữ số viết thường hoặc viết hoa", "Địa chỉ"],
            ["Trường trống", <C key="e">Lỗi: Vui lòng nhập private key</C>],
            [
              "Sai độ dài, có ký tự không phải hex, tiền tố 0X viết hoa hoặc dấu cách ở đầu",
              <C key="e">
                Lỗi: Định dạng private key không hợp lệ. Phải là 64 ký tự hex (có hoặc không có
                tiền tố 0x)
              </C>,
            ],
            ["Số 0, hoặc một số bằng hoặc lớn hơn bậc n của đường cong", "Lỗi phạm vi của thư viện, xem bên dưới"],
          ]}
        />
        <P>
          Không phải chuỗi hex 64 ký tự nào cũng là một khóa. Toàn số 0, hoặc bất kỳ giá trị nào
          từ <C>n</C> đến <C>0xff...ff</C>, đều bị từ chối với lỗi từ thư viện secp256k1 bên dưới,
          vốn in n ở dạng thập phân:
        </P>
        <Pre label="Khóa 0x00...00">{`
Error: expected valid private key: 1 <= n < 115792089237316195423570985008687907852837564279074904382605163141518161494337, got 0
`}</Pre>
        <P>
          Ở dạng hex, n là{" "}
          <C>0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141</C>. Một giá trị
          ngẫu nhiên 32 byte rơi ra ngoài phạm vi với xác suất khoảng 1 trên 2<sup>128</sup>, nên
          trên thực tế chỉ những giá trị tự tay tạo ra mới gặp lỗi này.
        </P>
        <SubSection title="Những gì công cụ không chấp nhận">
          <P>
            Công cụ chỉ nhận khóa thô. Một seed phrase phải qua bước dẫn xuất BIP-32 trước; hãy
            dùng{" "}
            <ToolLink id="multi-chain-address-deriver" locale="vi">
              trình dẫn xuất địa chỉ đa chuỗi
            </ToolLink>{" "}
            cho việc đó. Tệp JSON keystore đã mã hóa, khóa WIF của Bitcoin và khóa mở rộng (
            <C>xprv</C>) không được hỗ trợ, và công cụ chỉ hiển thị địa chỉ, không hiển thị public
            key.
          </P>
        </SubSection>
      </Section>

      <Section title="An toàn cho private key">
        <List>
          <Item>
            Ai có khóa thì người đó kiểm soát tài khoản trên mọi chuỗi EVM. Không có nút đặt lại
            và cũng không có đường dây hỗ trợ.
          </Item>
          <Item>
            Không bao giờ dán một khóa đang giữ tiền thật vào trang web mà bạn chưa kiểm tra, kể cả
            trang này. Công cụ chạy trong trình duyệt của bạn và không gửi gì đi, nhưng tiện ích
            mở rộng của trình duyệt, trình quản lý clipboard và phần mềm độc hại có thể đọc những gì
            bạn dán.
          </Item>
          <Item>
            Với khóa thật, hãy suy ra địa chỉ offline: trong mã, bằng một thư viện như viem, trên
            một máy bạn tin tưởng, với khóa được đọc từ biến môi trường thay vì viết trong mã
            nguồn.
          </Item>
          <Item>
            Một khóa đã được gõ vào trang web, đoạn chat, ảnh chụp màn hình hoặc commit git nên được
            coi là đã bị lộ: hãy chuyển tiền sang một tài khoản mới.
          </Item>
          <Item>
            Khóa từ <strong>Tạo ngẫu nhiên</strong> dùng tốt cho tài khoản thử nghiệm, nhưng chúng
            chỉ tồn tại trong trang này; không có gì lưu chúng lại.
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { privateKeyToAddress } from "viem/accounts";

const key = process.env.PRIVATE_KEY as \`0x\${string}\`;
console.log(privateKeyToAddress(key));
`}</Pre>
      </Section>

      <Section title="Quyền riêng tư và công cụ liên quan">
        <P>
          Việc suy ra địa chỉ chạy hoàn toàn trong trình duyệt của bạn. Công cụ không gửi yêu cầu
          mạng nào, không lưu khóa và không tra cứu địa chỉ trên bất kỳ chuỗi nào.
        </P>
        <P>
          Để ký và kiểm tra thông điệp bằng tài khoản thử nghiệm, hãy xem{" "}
          <ToolLink id="signature-verifier" locale="vi">
            trình xác minh chữ ký
          </ToolLink>
          . Để tạo một seed phrase thử nghiệm, hãy dùng{" "}
          <ToolLink id="mnemonic-generator" locale="vi">
            trình tạo mnemonic BIP39
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm sao lấy địa chỉ Ethereum từ một private key?",
      answer:
        "Tính public key secp256k1 của private key, băm 64 byte của nó bằng Keccak-256 và giữ 20 byte cuối. Công cụ làm việc này khi bạn dán một khóa hex 64 ký tự và nhấn Chuyển sang địa chỉ, và nó viết kết quả ở dạng checksum EIP-55.",
    },
    {
      question: "Dán private key của tôi vào công cụ này có an toàn không?",
      answer:
        "Công cụ chạy trong trình duyệt của bạn và không gửi yêu cầu mạng nào, nhưng bạn vẫn không bao giờ nên dán một khóa đang giữ tiền thật vào bất kỳ trang web nào mà bạn chưa kiểm tra. Hãy dùng khóa thử nghiệm ở đây và suy ra địa chỉ thật ở chế độ offline bằng một thư viện trên máy đáng tin cậy.",
    },
    {
      question: "Vì sao private key của tôi bị từ chối?",
      answer:
        "Công cụ cần đúng 64 ký tự hex với tiền tố 0x viết thường tùy chọn và không có dấu cách. Một khóa toàn số 0 hoặc một giá trị bằng hoặc lớn hơn bậc của đường cong secp256k1 cũng bị từ chối, vì đó không phải private key hợp lệ.",
    },
    {
      question: "Tôi có thể lấy lại private key từ một địa chỉ không?",
      answer:
        "Không. Địa chỉ là điểm cuối của một chuỗi các bước một chiều: phép nhân trên đường cong elliptic và một hash Keccak-256. Trên thực tế không bước nào có thể đảo ngược.",
    },
  ],
};
