import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every address, hash and message below is asserted in
// src/tools/__tests__/address-checksum-guide.test.tsx against the tool itself and
// viem. The test vectors come from EIP-55, https://eips.ethereum.org/EIPS/eip-55
const vectors = [
  ["Toàn chữ hoa", "0x52908400098527886E0F7030069857D2E4169EE7"],
  ["Toàn chữ hoa", "0x8617E340B3D01FA5F11F306F4090FD50E238070D"],
  ["Toàn chữ thường", "0xde709f2102306220921060314715629080e2fb77"],
  ["Toàn chữ thường", "0x27b1fdb04752bbc536007a920d24acb045561c26"],
  ["Hoa thường lẫn lộn", "0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed"],
  ["Hoa thường lẫn lộn", "0xfB6916095ca1df60bB79Ce92cE3Ea74c37c5d359"],
  ["Hoa thường lẫn lộn", "0xdbF03B407c01E7cD3CBea99509d93f8DDDC8C6FB"],
  ["Hoa thường lẫn lộn", "0xD1220A0cf47c7B9Be7A2E6BA89F429762e7b9aDb"],
].map(([kind, address]) => [kind, <C key="a">{address}</C>]);

export const guide: ToolGuide = {
  heading: "Công cụ chuyển đổi checksum địa chỉ EIP-55",
  features: [
    "Chuyển bất kỳ địa chỉ Ethereum hợp lệ nào sang dạng checksum EIP-55 viết hoa thường lẫn lộn",
    "Cho bạn biết địa chỉ vừa dán đã có checksum đúng hay chưa",
    "Cảnh báo địa chỉ viết hoa thường lẫn lộn có checksum sai, dấu hiệu của lỗi gõ",
    "Chấp nhận đầu vào toàn chữ thường, toàn chữ hoa và hoa thường lẫn lộn, tự cắt khoảng trắng xung quanh",
    "Từ chối đầu vào không phải 0x cộng 40 ký tự hex",
    "Nút sao chép cho kết quả có checksum",
    "Chạy trong trình duyệt bằng getAddress của viem, không gửi yêu cầu mạng",
  ],
  body: (
    <>
      <Section title="Tính checksum cho một địa chỉ Ethereum">
        <P>
          Dán một địa chỉ vào <strong>Địa chỉ Ethereum</strong> rồi nhấn{" "}
          <strong>Chuyển sang checksum</strong>. Công cụ trả lời bằng một trong bốn thông báo:
        </P>
        <List>
          <Item>
            <strong>Đã ở đúng định dạng checksum (EIP-55)</strong>: thứ bạn dán chính xác là dạng
            có checksum, đúng từng ký tự.
          </Item>
          <Item>
            <strong>Đã chuyển sang định dạng checksum (EIP-55)</strong>: bạn đã dán một địa chỉ
            toàn chữ thường hoặc toàn chữ hoa, vốn không mang checksum. Dạng có checksum xuất hiện
            trong <strong>Địa chỉ checksum (EIP-55)</strong> kèm nút sao chép.
          </Item>
          <Item>
            <strong>Checksum không hợp lệ: chữ hoa chữ thường không khớp với EIP-55</strong>: bạn
            đã dán một địa chỉ viết hoa thường lẫn lộn, nhưng cách viết hoa của nó không phải dạng
            EIP-55. Công cụ vẫn hiển thị dạng EIP-55 của các ký tự bạn đã nhập, kèm cảnh báo hãy
            xác nhận địa chỉ trước khi sử dụng.
          </Item>
          <Item>
            <strong>Địa chỉ Ethereum không hợp lệ</strong>: đầu vào không phải <C>0x</C> theo sau
            là đúng 40 ký tự hex.
          </Item>
        </List>
        <P>
          Khoảng trắng và ngắt dòng quanh địa chỉ được cắt bỏ. Ngoài ra, đầu vào phải là <C>0x</C>{" "}
          viết thường theo sau là 40 ký tự hex: thiếu tiền tố, <C>0X</C> viết hoa, địa chỉ bị cắt
          ngắn hay một tên ENS như <C>vitalik.eth</C> đều cho ra{" "}
          <strong>Địa chỉ Ethereum không hợp lệ</strong>. Sửa trường nhập sẽ xóa kết quả trước đó,
          còn <strong>Đặt lại</strong> làm trống mọi thứ.
        </P>
      </Section>

      <Section title="Đọc kết quả: chưa có checksum và checksum sai">
        <P>
          Cả ba đầu vào dưới đây đều là cùng 20 byte, và mỗi cái đều hiển thị{" "}
          <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C> là dạng EIP-55. Thông báo mới là thứ
          phân biệt chúng:
        </P>
        <Table
          head={["Đầu vào", "Thông báo"]}
          rows={[
            [<C key="i">0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed</C>, "Đã chuyển sang định dạng checksum (EIP-55)"],
            [<C key="i">0x5AAEB6053F3E94C9B9A09F33669435E7EF1BEAED</C>, "Đã chuyển sang định dạng checksum (EIP-55)"],
            [<C key="i">0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAeD</C>, "Checksum không hợp lệ: chữ hoa chữ thường không khớp với EIP-55"],
          ]}
        />
        <P>
          Hai đầu vào đầu tiên hoàn toàn không mang checksum, nên chuyển đổi chúng là trường hợp
          bình thường. Theo EIP-55 chúng hợp lệ, chỉ là không được bảo vệ. Đầu vào thứ ba viết hoa
          thường lẫn lộn và bị đảo chữ cái cuối cùng, đúng là thứ mà checksum được thiết kế để
          phát hiện: địa chỉ có thể bị gõ sai, hoặc đã bị sửa bằng tay. Đừng gửi tiền tới nó cho
          đến khi bạn đã xác nhận lại từ nguồn gốc, và đừng sao chép dạng EIP-55 hiển thị dưới
          cảnh báo như một cách sửa lỗi, vì nó chỉ viết hoa thường lại các ký tự bạn đã nhập.
        </P>
      </Section>

      <Section title="EIP-55 hoạt động như thế nào">
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-55">EIP-55</Ext> giấu một checksum trong
          cách viết hoa thường của địa chỉ hex, nên địa chỉ giữ nguyên độ dài và vẫn tương thích
          với phần mềm bỏ qua chữ hoa chữ thường:
        </P>
        <List ordered>
          <Item>Viết 40 ký tự hex bằng chữ thường, không có <C>0x</C>.</Item>
          <Item>Hash đoạn văn bản đó (các ký tự ASCII, không phải 20 byte) bằng Keccak-256.</Item>
          <Item>
            Với mỗi vị trí, nếu ký tự của địa chỉ là chữ cái từ <C>a</C> đến <C>f</C> và nibble
            của hash ở cùng vị trí là 8 trở lên, hãy viết hoa chữ cái đó. Chữ số không bao giờ
            thay đổi.
          </Item>
        </List>
        <P>Với vector thử nghiệm của EIP <C>0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed</C>:</P>
        <Pre label="10 ký tự đầu tiên">{`
lowercase   5 a a e b 6 0 5 3 f ...
hash nibble d 3 8 5 6 5 0 c e 8 ...   keccak256 = 0xd385650ce8fd...
result      5 a A e b 6 0 5 3 F ...
`}</Pre>
        <P>
          Trung bình một địa chỉ có 15 chữ cái, tức 15 bit kiểm tra. EIP ước tính xác suất một địa
          chỉ gõ sai vẫn vượt qua kiểm tra là 0,0247%. Vì chỉ có chữ cái mang phần kiểm tra, một
          địa chỉ mà hash của nó tình cờ cho ra toàn chữ thường hoặc toàn chữ hoa vẫn có checksum
          đúng; chính các vector của EIP có những trường hợp như vậy, và công cụ báo tất cả chúng
          là đã có checksum:
        </P>
        <Table head={["Loại", "Vector thử nghiệm EIP-55"]} rows={vectors} />
      </Section>

      <Section title="Những lỗi thường gặp">
        <List>
          <Item>
            <strong>Coi chữ thường là sai.</strong> Một địa chỉ toàn chữ thường là hợp lệ; nó chỉ
            không có checksum để bảo vệ. Chuyển đổi nó sẽ thêm lớp bảo vệ cho người sao chép tiếp
            theo.
          </Item>
          <Item>
            <strong>Cho rằng chữ hoa thường là một phần của địa chỉ.</strong> Checksum không thay
            đổi gì on-chain. <C>0x5aaeb6...</C> và <C>0x5aAeb6...</C> là cùng một tài khoản.
          </Item>
          <Item>
            <strong>Dán một địa chỉ hard-code vào Solidity.</strong> Trình biên dịch từ chối một
            address literal không ở dạng checksum, nên hãy chuyển đổi nó ở đây trước.
          </Item>
          <Item>
            <strong>Dùng sai hàm thư viện để kiểm tra hợp lệ.</strong> Trong viem,{" "}
            <C>isAddress</C> mặc định ở chế độ nghiêm ngặt và trả về false cho checksum hoa thường
            lẫn lộn bị hỏng, trong khi <C>getAddress</C> âm thầm trả về dạng đã sửa. Công cụ này so
            sánh đầu vào của bạn với <C>getAddress</C> và cảnh báo sự không khớp thay vì vậy.{" "}
            <C>getAddress</C> của ethers v6 ném lỗi với đầu vào hoa thường lẫn lộn có checksum sai.
          </Item>
          <Item>
            <strong>Checksum riêng theo chain.</strong> Một vài mạng dùng{" "}
            <Ext href="https://eips.ethereum.org/EIPS/eip-1191">EIP-1191</Ext>, trộn chain id vào
            hash. Công cụ này chỉ tính EIP-55 thuần.
          </Item>
        </List>
        <Pre label="TypeScript (viem)">{`
import { getAddress, isAddress } from "viem";

isAddress("0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAeD"); // false: bad checksum
getAddress("0x5aaeb6053f3e94c9b9a09f33669435e7ef1beaed");
// "0x5aAeb6053F3E94C9b9A09f33669435E7Ef1BeAed"
`}</Pre>
      </Section>

      <Section title="Quyền riêng tư và công cụ liên quan">
        <P>
          Việc chuyển đổi chạy trong trình duyệt của bạn bằng <C>getAddress</C> của viem. Công cụ
          không gửi yêu cầu mạng nào và không lưu những gì bạn dán, nên nó không bao giờ kiểm tra
          một địa chỉ có tồn tại hay đang giữ tiền hay không.
        </P>
        <P>
          Để tự tính hash Keccak-256, hãy dùng công cụ{" "}
          <ToolLink id="keccak-hash" locale="vi">
            hash Keccak-256
          </ToolLink>
          . Để lấy địa chỉ thuộc về một khóa, hãy dùng{" "}
          <ToolLink id="private-key-to-address" locale="vi">
            private key sang địa chỉ
          </ToolLink>
          ; để chuyển một tên ENS thành địa chỉ, hãy dùng{" "}
          <ToolLink id="ens-resolver" locale="vi">
            trình phân giải ENS
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Địa chỉ checksum EIP-55 là gì?",
      answer:
        "Đó là một địa chỉ Ethereum viết hoa thường lẫn lộn, trong đó cách viết hoa của từng chữ cái mã hóa một checksum. Một chữ cái được viết hoa khi nibble tương ứng của hash Keccak-256 của địa chỉ viết thường là 8 trở lên. Các ví dùng nó để phát hiện lỗi gõ trước khi chuyển tiền.",
    },
    {
      question: "Làm thế nào để kiểm tra một địa chỉ Ethereum có checksum hợp lệ không?",
      answer:
        "Dán nó vào công cụ và nhấn Chuyển sang checksum. Đã ở đúng định dạng checksum nghĩa là cách viết hoa đã đúng. Checksum không hợp lệ nghĩa là một địa chỉ hoa thường lẫn lộn có cách viết hoa sai, nên hãy xác nhận lại từ nguồn gốc. Đã chuyển sang định dạng checksum nghĩa là đầu vào toàn chữ thường hoặc toàn chữ hoa và không có checksum nào để kiểm tra.",
    },
    {
      question: "Địa chỉ Ethereum viết thường có hợp lệ không?",
      answer:
        "Có. Dạng chữ thường và dạng có checksum trỏ tới cùng một tài khoản. Dạng chữ thường đơn giản là không mang checksum, nên lỗi gõ trong đó không thể bị phát hiện. Công cụ chuyển nó sang dạng có checksum.",
    },
    {
      question: "Tại sao địa chỉ của tôi hiển thị là không hợp lệ?",
      answer:
        "Công cụ cần tiền tố 0x viết thường theo sau là đúng 40 ký tự hex. Khoảng trắng quanh địa chỉ được cắt bỏ, nhưng thiếu tiền tố hoặc tiền tố 0X viết hoa, địa chỉ bị rút ngắn hay một tên ENS đều bị từ chối.",
    },
  ],
};
