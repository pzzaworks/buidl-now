import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every result below is asserted in src/tools/__tests__/cidr-calculator-guide.test.tsx.

const prefixRows = [
  ["/8", "255.0.0.0", "16,777,216", "16,777,214"],
  ["/16", "255.255.0.0", "65,536", "65,534"],
  ["/20", "255.255.240.0", "4,096", "4,094"],
  ["/22", "255.255.252.0", "1,024", "1,022"],
  ["/24", "255.255.255.0", "256", "254"],
  ["/26", "255.255.255.192", "64", "62"],
  ["/28", "255.255.255.240", "16", "14"],
  ["/29", "255.255.255.248", "8", "6"],
  ["/30", "255.255.255.252", "4", "2"],
  ["/31", "255.255.255.254", "2", "2 (điểm-điểm)"],
  ["/32", "255.255.255.255", "1", "1"],
].map(([prefix, mask, total, usable]) => [<C key="p">{prefix}</C>, <C key="m">{mask}</C>, total, usable]);

export const guide: ToolGuide = {
  heading: "Trình tính CIDR: dải địa chỉ, khối và chia subnet",
  features: [
    "Chuyển một khối CIDR thành địa chỉ đầu và cuối, subnet mask và kích thước",
    "Chuyển một địa chỉ IPv4 bắt đầu và kết thúc thành danh sách khối CIDR ngắn nhất",
    "Chia một khối CIDR thành các subnet bằng nhau với prefix dài hơn, phân trang 256 subnet mỗi lần",
    "Số host khả dụng cho từng subnet, có xử lý /31 và /32",
    "Bảng tham khảo nhanh các kích thước prefix thông dụng",
  ],
  body: (
    <>
      <Section title="Ba phép chuyển đổi CIDR ở cùng một nơi">
        <P>Trình tính có ba khung độc lập. Mỗi khung có nút riêng:</P>
        <List>
          <Item>
            <strong>CIDR sang dải IP</strong>: nhập một khối như <C>10.0.0.0/8</C> và nhấn{" "}
            <strong>Chuyển sang dải</strong> để nhận <strong>IP bắt đầu</strong>,{" "}
            <strong>IP kết thúc</strong>, <strong>Subnet Mask</strong> và{" "}
            <strong>Tổng số địa chỉ</strong>.
          </Item>
          <Item>
            <strong>Dải IP sang CIDR</strong>: nhập địa chỉ bắt đầu và địa chỉ kết thúc rồi nhấn{" "}
            <strong>Chuyển sang CIDR</strong> để nhận danh sách các khối bao phủ chính xác dải đó.
          </Item>
          <Item>
            <strong>Chia CIDR thành các subnet nhỏ hơn</strong>: nhập một khối và một{" "}
            <strong>Tiền tố mới</strong> rồi nhấn <strong>Chia subnet</strong> để liệt kê mọi subnet
            có kích thước đó bên trong khối.
          </Item>
        </List>
        <P>
          Lỗi từ bất kỳ khung nào đều xuất hiện trong một thanh thông báo ở đầu công cụ, và{" "}
          <strong>Đặt lại tất cả</strong> xóa cả ba khung cùng lúc. Mọi thứ được tính trong trình
          duyệt của bạn bằng số học số nguyên 32 bit; không có địa chỉ nào rời khỏi trang.
        </P>
      </Section>

      <Section title="Ký hiệu CIDR tóm tắt">
        <P>
          Một khối CIDR là một địa chỉ IPv4 theo sau là độ dài prefix: <C>192.168.1.0/24</C> nghĩa là
          24 bit đầu cố định và 8 bit cuối có thể nhận giá trị bất kỳ, cho ra 2^8 = 256 địa chỉ. Định
          dạng này được định nghĩa trong{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4632">RFC 4632</Ext>. Mỗi lần giảm độ dài
          prefix một bậc thì khối tăng gấp đôi, và một khối luôn bắt đầu ở một bội số của chính kích
          thước của nó.
        </P>
        <Table
          caption="Các kích thước prefix IPv4 thông dụng"
          head={["Prefix", "Subnet mask", "Số địa chỉ", "Host khả dụng"]}
          rows={prefixRows}
        />
        <P>
          Công cụ hiển thị một phiên bản ngắn hơn của bảng này trong <strong>Tham khảo nhanh</strong>.
          Số host khả dụng bằng tổng số trừ đi địa chỉ mạng và địa chỉ broadcast, ngoại trừ{" "}
          <C>/31</C>, nơi <Ext href="https://www.rfc-editor.org/rfc/rfc3021">RFC 3021</Ext> cho phép
          dùng cả hai địa chỉ trên liên kết điểm-điểm, và <C>/32</C>, một host duy nhất.
        </P>
      </Section>

      <Section title="CIDR sang dải IP">
        <P>
          Phần địa chỉ không nhất thiết phải là điểm bắt đầu của khối. Công cụ che các bit host trước,
          nên một địa chỉ host sẽ hiển thị khối mà nó thuộc về:
        </P>
        <Pre label="Chuyển sang dải">{`
192.168.1.77/26

Start IP         192.168.1.64
End IP           192.168.1.127
Subnet Mask      255.255.255.192
Total Addresses  64
`}</Pre>
        <P>
          Nếu không có dấu gạch chéo và prefix, đầu vào bị từ chối với{" "}
          <C>Ký hiệu CIDR không hợp lệ. Dùng định dạng: x.x.x.x/prefix</C>. Địa chỉ cần bốn octet từ 0
          đến 255 viết bằng chữ số thập phân thuần, nên <C>192.168.1.1abc/24</C> cũng bị từ chối, và
          prefix phải nằm trong khoảng 0 đến 32.
        </P>
      </Section>

      <Section title="Dải IP sang các khối CIDR">
        <P>
          Quy tắc tường lửa, security group trên cloud và danh sách cho phép thường chỉ nhận khối
          CIDR. Khi một dải không khớp với ranh giới lũy thừa của 2, cần nhiều khối để bao phủ nó.
          Công cụ đi từ địa chỉ bắt đầu và mỗi lần chọn khối căn chỉnh lớn nhất vẫn còn vừa trước địa
          chỉ kết thúc:
        </P>
        <Pre label="Chuyển sang CIDR: 10.0.0.5 đến 10.0.0.20">{`
CIDR Blocks (5)
10.0.0.5/32 (1 address)
10.0.0.6/31 (2 addresses)
10.0.0.8/29 (8 addresses)
10.0.0.16/30 (4 addresses)
10.0.0.20/32 (1 address)
`}</Pre>
        <P>
          Năm khối cộng lại thành 16 địa chỉ từ <C>.5</C> đến <C>.20</C>, không có khoảng trống và
          không chồng lấn. Một dải đã căn chỉnh thu gọn thành một khối duy nhất: <C>192.168.0.0</C>{" "}
          đến <C>192.168.3.255</C> cho ra <C>192.168.0.0/22 (1.024 địa chỉ)</C>. Dải có thể vượt qua
          bất kỳ ranh giới nào, kể cả điểm giữa của không gian địa chỉ: <C>127.255.255.254</C> đến{" "}
          <C>128.0.0.1</C> cho ra <C>127.255.255.254/31</C> và <C>128.0.0.0/31</C>, còn toàn bộ không
          gian từ <C>0.0.0.0</C> đến <C>255.255.255.255</C> là <C>0.0.0.0/0</C>. Địa chỉ bắt đầu lớn
          hơn địa chỉ kết thúc cho ra <C>Dải IP không hợp lệ</C>, và để trống một trong hai trường cho
          ra <C>Vui lòng nhập cả IP bắt đầu và kết thúc</C>.
        </P>
      </Section>

      <Section title="Chia một khối thành các subnet">
        <P>
          Chia khối là cách bạn lập kế hoạch địa chỉ: một VPC thành các subnet theo từng zone, một
          khối của site thành các VLAN. Đi từ prefix <C>/p</C> đến <C>/n</C> tạo ra 2^(n - p) subnet,
          mỗi subnet có 2^(32 - n) địa chỉ. Mỗi dòng hiển thị subnet, địa chỉ đầu và cuối của nó cùng
          số host khả dụng:
        </P>
        <Pre label="Chia subnet: 10.0.0.0/16 thành /18">{`
Các subnet kết quả (4)
10.0.0.0/18    10.0.0.0 - 10.0.63.255 (16.382 khả dụng)
10.0.64.0/18   10.0.64.0 - 10.0.127.255 (16.382 khả dụng)
10.0.128.0/18  10.0.128.0 - 10.0.191.255 (16.382 khả dụng)
10.0.192.0/18  10.0.192.0 - 10.0.255.255 (16.382 khả dụng)
`}</Pre>
        <List>
          <Item>
            Prefix mới phải dài hơn prefix hiện tại. Chia một <C>/24</C> thành <C>/24</C> trả về{" "}
            <C>CIDR hoặc tiền tố không hợp lệ. Tiền tố mới phải lớn hơn tiền tố hiện tại.</C>
          </Item>
          <Item>
            Để trống <strong>Tiền tố mới</strong> cho ra <C>Vui lòng nhập độ dài tiền tố hợp lệ</C>.
          </Item>
          <Item>
            Một địa chỉ host trước tiên được đưa về mạng của nó: <C>10.0.0.77/24</C> chia thành{" "}
            <C>/25</C> cho ra <C>10.0.0.0/25</C> và <C>10.0.0.128/25</C>, mỗi subnet 126 host khả
            dụng.
          </Item>
          <Item>
            Chia thành <C>/31</C> tính 2 địa chỉ khả dụng cho mỗi subnet, theo RFC 3021.
          </Item>
          <Item>
            Các phép chia lớn được hiển thị 256 subnet mỗi trang. Chia <C>10.0.0.0/8</C> thành{" "}
            <C>/30</C> cho ra <C>Các subnet kết quả (4.194.304)</C> và bắt đầu bằng{" "}
            <C>Hiển thị 1 đến 256 trong tổng số 4.194.304</C>; dùng <strong>Trước</strong>,{" "}
            <strong>Sau</strong> hoặc trường <strong>Trang</strong> (ở đây từ 1 đến 16.384) để di
            chuyển trong danh sách. Trang 16.384 kết thúc ở <C>10.255.255.252/30</C>.
          </Item>
        </List>
        <P>
          Các nhà cung cấp cloud giữ lại một số địa chỉ trong mỗi subnet, ngoài địa chỉ mạng và địa
          chỉ broadcast. Ví dụ AWS{" "}
          <Ext href="https://docs.aws.amazon.com/vpc/latest/userguide/subnet-sizing.html">
            giữ lại năm địa chỉ mỗi subnet
          </Ext>
          , nên một <C>/24</C> ở đó có 251 địa chỉ khả dụng, không phải 254.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <P>
          Với một địa chỉ đơn lẻ cùng wildcard mask, lớp địa chỉ, loại địa chỉ và dạng nhị phân, hãy
          dùng{" "}
          <ToolLink id="ip-calculator" locale="vi">
            trình tính địa chỉ IP
          </ToolLink>
          . Để kiểm tra một mask hoặc một octet ở dạng nhị phân hay hex, hãy dùng{" "}
          <ToolLink id="number-base" locale="vi">
            trình chuyển đổi hệ cơ số
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Một khối CIDR có bao nhiêu địa chỉ IP?",
      answer:
        "2 mũ (32 trừ độ dài prefix). Một /24 có 256 địa chỉ, một /16 có 65.536 và một /8 có 16.777.216. Số host khả dụng ít hơn hai, ngoại trừ /31 và /32.",
    },
    {
      question: "Làm thế nào để chuyển một dải IP sang CIDR?",
      answer:
        "Nhập địa chỉ bắt đầu và kết thúc vào Dải IP sang CIDR rồi nhấn Chuyển sang CIDR. Công cụ trả về danh sách ngắn nhất các khối đã căn chỉnh bao phủ chính xác dải đó. Với 10.0.0.5 đến 10.0.0.20, đó là 10.0.0.5/32, 10.0.0.6/31, 10.0.0.8/29, 10.0.0.16/30 và 10.0.0.20/32.",
    },
    {
      question: "Làm thế nào để chia một /24 thành các subnet nhỏ hơn?",
      answer:
        "Chọn một prefix dài hơn: /25 cho 2 subnet 128 địa chỉ, /26 cho 4 subnet 64 địa chỉ và /27 cho 8 subnet 32 địa chỉ. Trong công cụ, nhập 192.168.1.0/24 với Tiền tố mới là 26 để nhận 192.168.1.0/26, .64/26, .128/26 và .192/26, mỗi subnet có 62 host khả dụng.",
    },
    {
      question: "IP đầu tiên và cuối cùng của 10.0.0.0/8 là gì?",
      answer:
        "Địa chỉ đầu tiên là 10.0.0.0 và địa chỉ cuối cùng là 10.255.255.255, với subnet mask 255.0.0.0 và tổng cộng 16.777.216 địa chỉ.",
    },
  ],
};
