import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every digest below is asserted in src/tools/__tests__/hash-generator-guide.test.tsx
// against the tool itself; the shell outputs match the same values.

export const guide: ToolGuide = {
  heading: "Trình tạo hash: MD5, SHA-1, SHA-256 và SHA-512 trực tuyến",
  features: [
    "MD5, SHA-1, SHA-256 và SHA-512 của cùng một văn bản cùng lúc",
    "Digest cập nhật ngay khi bạn gõ",
    "Văn bản được mã hóa UTF-8 trước khi băm",
    "Kết quả hex chữ thường, mỗi thuật toán có một nút sao chép",
    "Chạy ngay trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Băm văn bản bằng bốn thuật toán cùng lúc">
        <P>
          Gõ hoặc dán vào <strong>Văn bản nhập</strong> và bốn ô trong <strong>Các hash</strong>{" "}
          sẽ được điền ngay khi bạn gõ: MD5, SHA-1, SHA-256 và SHA-512, mỗi ô ở dạng thập lục phân
          chữ thường kèm nút sao chép riêng. <strong>Tạo</strong> tính lại các digest cho văn bản
          hiện tại và <strong>Đặt lại</strong> xóa mọi thứ. Đầu vào trống sẽ không hiển thị digest
          nào cả.
        </P>
        <P>
          Văn bản được mã hóa UTF-8 trước khi băm, đúng như cách hầu hết công cụ dòng lệnh và ngôn
          ngữ lập trình xử lý một chuỗi. Công cụ chỉ băm văn bản; nó không có chức năng tải tệp
          lên, nên để lấy checksum của một tệp đã tải về, hãy dùng các lệnh ở phía dưới.
        </P>
        <Pre label="Đầu vào: Hello, World!">{`
MD5      65a8e27d8879283831b664bd8b7f0ad4
SHA-1    0a0a9f2a6772942557ab5355d76af442f8f65e01
SHA-256  dffd6021bb2bd5b0af676290809ec3a53191dd81c7f70a4b28688a362182986f
SHA-512  374d794a95cdcfd8b35993185fef9ba368f160d8daf432d08ba9f1ed1e5abe6cc69291e0fa2fe0006a52570ef18c19def4e617c33ce52ef0a6e5fbe318cb0387
`}</Pre>
      </Section>

      <Section title="So sánh bốn thuật toán">
        <Table
          caption="Các thuật toán hash mà công cụ cung cấp"
          head={["Thuật toán", "Kích thước digest", "Số ký tự hex", "Định nghĩa trong", "Khả năng chống va chạm"]}
          rows={[
            [
              "MD5",
              "128 bit",
              "32",
              <Ext key="s" href="https://www.rfc-editor.org/rfc/rfc1321">RFC 1321</Ext>,
              "Đã bị phá: có thể tạo va chạm trên phần cứng thông thường",
            ],
            [
              "SHA-1",
              "160 bit",
              "40",
              <Ext key="s" href="https://csrc.nist.gov/pubs/fips/180-4/upd1/final">FIPS 180-4</Ext>,
              "Đã bị phá: các va chạm thực tế đã được công bố",
            ],
            ["SHA-256", "256 bit", "64", "FIPS 180-4 (SHA-2)", "Chưa có tấn công thực tế nào được biết đến"],
            ["SHA-512", "512 bit", "128", "FIPS 180-4 (SHA-2)", "Chưa có tấn công thực tế nào được biết đến"],
          ]}
        />
        <P>
          MD5 và SHA-1 vẫn ổn khi dùng làm checksum để phát hiện hỏng dữ liệu ngẫu nhiên, và rất
          nhiều trang tải xuống cùng các hệ thống cũ vẫn công bố chúng. Chúng không an toàn ở những
          nơi ai đó có thể tạo ra hai đầu vào khác nhau có cùng hash, chẳng hạn chữ ký hay chứng
          chỉ. <Ext href="https://www.rfc-editor.org/rfc/rfc6151">RFC 6151</Ext> trình bày các
          điểm yếu của MD5, và NIST đang{" "}
          <Ext href="https://csrc.nist.gov/news/2022/nist-transitioning-away-from-sha-1-for-all-apps">
            loại bỏ SHA-1
          </Ext>{" "}
          khỏi mọi ứng dụng. Hãy chọn SHA-256 cho mọi thứ mới, hoặc SHA-512 khi một định dạng hay
          giao thức yêu cầu digest dài hơn.
        </P>
      </Section>

      <Section title="Tại sao hash của bạn không khớp">
        <P>
          Hash thay đổi hoàn toàn khi chỉ một byte đầu vào thay đổi, nên khi không khớp thì gần
          như luôn có nghĩa là đầu vào không giống nhau đến từng byte. Chỉ cần đổi một chữ cái là
          đủ: SHA-256 của <C>Hello, world!</C> là <C>315f5bdb76d0…</C>, chẳng giống chút nào với{" "}
          <C>dffd6021bb2b…</C> của <C>Hello, World!</C> ở trên. Những thủ phạm thường gặp:
        </P>
        <List>
          <Item>
            <strong>Ký tự xuống dòng ở cuối.</strong> <C>echo</C> thêm một ngắt dòng, nên nó băm{" "}
            <C>hello\n</C>, không phải <C>hello</C>. Hãy dùng <C>printf</C> hoặc <C>echo -n</C>{" "}
            trên dòng lệnh, và kiểm tra rằng trình soạn thảo của bạn không thêm ngắt dòng ở cuối.
          </Item>
          <Item>
            <strong>Khoảng trắng và chữ hoa chữ thường.</strong> Một khoảng trắng ở đầu hoặc cuối,
            một tab thay cho dấu cách, hay cách viết hoa khác đều được tính là đầu vào khác.
          </Item>
          <Item>
            <strong>Bảng mã ký tự.</strong> Công cụ này băm UTF-8, nên <C>é</C> là hai byte{" "}
            <C>c3 a9</C>. Một chương trình mã hóa cùng văn bản đó bằng Latin-1 hoặc UTF-16 sẽ băm
            các byte khác và nhận được digest khác.
          </Item>
          <Item>
            <strong>Chữ hoa chữ thường của hex.</strong> Một số công cụ in hex chữ hoa.{" "}
            <C>2CF24D…</C> và <C>2cf24d…</C> là cùng một digest, nên hãy so sánh mà không phân biệt
            chữ hoa chữ thường.
          </Item>
        </List>
        <Pre label="Shell (macOS, Linux)">{`
$ printf 'hello' | shasum -a 256
2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824  -

$ echo 'hello' | shasum -a 256
5891b5b522d5df086d0ff0b110fbd9d21bb4fc7163af34d08286a2e846f6be03  -
`}</Pre>
        <P>
          Dòng đầu tiên khớp với những gì công cụ hiển thị cho <C>hello</C>. Dòng thứ hai là hash
          của <C>hello</C> cộng thêm một ký tự xuống dòng.
        </P>
      </Section>

      <Section title="Kiểm tra một tệp đã tải về">
        <P>
          Để kiểm tra một tệp tải về với checksum đã công bố, hãy băm tệp ngay trên máy rồi so
          sánh. Trên macOS và Linux, chạy <C>shasum -a 256 file.zip</C> (hoặc{" "}
          <C>sha256sum file.zip</C>), còn trên Windows PowerShell, chạy{" "}
          <C>Get-FileHash file.zip -Algorithm SHA256</C>. Checksum lấy từ cùng máy chủ với tệp chỉ
          phát hiện được bản tải về bị hỏng; checksum có chữ ký hoặc hash được công bố ở nơi khác
          còn bảo vệ bạn trước máy chủ đã bị can thiệp.
        </P>
      </Section>

      <Section title="Đừng dùng công cụ này để băm mật khẩu">
        <P>
          MD5, SHA-1 và các hàm SHA-2 được thiết kế để chạy nhanh, đó chính xác là điều bạn không
          muốn với mật khẩu được lưu trữ: kẻ tấn công có trong tay một bảng bị rò rỉ có thể thử
          hàng tỷ lần đoán mỗi giây, và hash không có salt của một mật khẩu phổ biến có thể được
          tra cứu trực tiếp. Hãy lưu mật khẩu bằng một hàm băm mật khẩu chậm, có salt như
          Argon2id, scrypt hoặc bcrypt, như{" "}
          <Ext href="https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html">
            OWASP Password Storage Cheat Sheet
          </Ext>{" "}
          khuyến nghị. Để tạo chính mật khẩu đó, hãy dùng{" "}
          <ToolLink id="password-generator" locale="vi">
            trình tạo mật khẩu
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Băm trong Web3: Keccak-256 không phải là SHA-256">
        <P>
          Ethereum băm bằng Keccak-256, bản đệ trình Keccak gốc. Nó khác cả SHA-256 lẫn SHA3-256
          đã được chuẩn hóa, nên không digest nào trên trang này khớp với hash của Ethereum. Hãy
          dùng{" "}
          <ToolLink id="keccak-hash" locale="vi">
            công cụ hash Keccak-256
          </ToolLink>{" "}
          cho việc đó, hoặc{" "}
          <ToolLink id="function-selector" locale="vi">
            công cụ tính function selector
          </ToolLink>{" "}
          và{" "}
          <ToolLink id="event-topic" locale="vi">
            công cụ event topic
          </ToolLink>{" "}
          để lấy 4 byte đầu và toàn bộ hash của một chữ ký hàm Solidity.
        </P>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Các hash được tính trong trình duyệt của bạn bằng thư viện crypto-js. Văn bản của bạn
          không bị gửi lên máy chủ hay lưu trữ. Nếu bạn cần giá trị ngẫu nhiên thay vì dấu vân tay
          của một đầu vào đã biết,{" "}
          <ToolLink id="random-string-generator" locale="vi">
            trình tạo chuỗi ngẫu nhiên
          </ToolLink>{" "}
          tạo ra các token hex hoặc chữ và số.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để tạo hash SHA-256 trực tuyến?",
      answer:
        "Gõ hoặc dán văn bản của bạn vào Văn bản nhập. Digest SHA-256 xuất hiện ngay khi bạn gõ, cùng với MD5, SHA-1 và SHA-512, và mỗi digest đều có nút sao chép.",
    },
    {
      question: "Tại sao hash của tôi khác với hash mà terminal in ra?",
      answer:
        "Thường là vì đầu vào không hoàn toàn giống nhau. echo thêm một ký tự xuống dòng ở cuối, nên hãy dùng printf hoặc echo -n. Khoảng trắng thừa, chữ hoa chữ thường khác nhau và bảng mã văn bản khác cũng làm thay đổi hash. Công cụ này băm văn bản dưới dạng UTF-8.",
    },
    {
      question: "MD5 hay SHA-1 còn an toàn không?",
      answer:
        "Cả hai đều ổn để phát hiện hỏng dữ liệu ngẫu nhiên, nhưng cả hai đều có tấn công va chạm thực tế, nên đừng dùng chúng cho chữ ký, chứng chỉ hay bất cứ thứ gì kẻ tấn công có thể can thiệp. Hãy dùng SHA-256 hoặc SHA-512 thay thế.",
    },
    {
      question: "Tôi có thể băm một tệp bằng công cụ này không?",
      answer:
        "Không, công cụ chỉ băm văn bản. Với một tệp, hãy chạy shasum -a 256 hoặc sha256sum trên macOS và Linux, hoặc Get-FileHash trong Windows PowerShell.",
    },
    {
      question: "Có thể đảo ngược một hash không?",
      answer:
        "Không trực tiếp: hàm băm là hàm một chiều. Nhưng các đầu vào ngắn hoặc phổ biến, như mật khẩu đơn giản, có thể bị tìm ra bằng cách đoán rồi so sánh, đó là lý do hash thuần không phải là cách an toàn để lưu mật khẩu.",
    },
  ],
};
