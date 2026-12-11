import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Versions, capacities, the error correction level, the PNG sizes, the quiet
// zone and the messages below are asserted in
// src/tools/__tests__/qr-code-generator-guide.test.tsx by running the tool and
// the same qrcode library it uses.

export const guide: ToolGuide = {
  heading: "Trình tạo mã QR: văn bản và URL thành PNG",
  features: [
    "Mã QR từ bất kỳ văn bản, URL hay payload có cấu trúc nào",
    "Kích thước ảnh từ 128 đến 1024 pixel, mặc định là 256",
    "Tải xuống dưới dạng tệp PNG đúng kích thước đã chọn",
    "Vùng yên tĩnh (quiet zone) chuẩn 4 mô-đun (ISO/IEC 18004)",
    "Tự động chọn phiên bản QR nhỏ nhất, mức sửa lỗi M",
    "Chạy ngay trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Tạo một mã QR">
        <P>
          Gõ hoặc dán vào <strong>Văn bản hoặc URL</strong>, đặt{" "}
          <strong>Kích thước mã QR (128-1024)</strong> theo pixel rồi nhấn{" "}
          <strong>Tạo mã QR</strong>. Mã xuất hiện bên dưới dưới dạng ảnh đen trên nền trắng, và{" "}
          <strong>Tải xuống mã QR</strong> lưu nó thành <C>qrcode.png</C>.
        </P>
        <P>
          Kích thước ban đầu là 256 và nhận số nguyên từ 128 đến 1024. Mọi giá trị khác, kể cả 0
          hoặc trường để trống, sẽ hiển thị{" "}
          <strong>Kích thước phải là số pixel nguyên từ 128 đến 1024.</strong> bên dưới trường và
          không tạo gì cả. Đầu vào trống, hoặc chỉ có dấu cách, hiển thị{" "}
          <strong>Vui lòng nhập văn bản hoặc URL</strong>. Đầu vào quá lớn so với mọi mã QR hiển thị{" "}
          <strong>Không thể tạo mã QR</strong>. Ngoài phép kiểm tra đó, văn bản được mã hóa đúng như
          khi gõ, nên một dấu cách hoặc ngắt dòng ở cuối cũng trở thành một phần của dữ liệu.
        </P>
      </Section>

      <Section title="Những gì được đưa vào mã">
        <P>
          Công cụ dùng thư viện{" "}
          <Ext href="https://github.com/soldair/node-qrcode">node-qrcode</Ext>, tuân theo tiêu chuẩn
          QR Code ISO/IEC 18004. Nó chọn phiên bản nhỏ nhất trong 40 phiên bản QR vừa với dữ liệu
          của bạn, từ 21 × 21 mô-đun (phiên bản 1) đến 177 × 177 (phiên bản 40), và chia văn bản
          thành các đoạn số, chữ-số và byte để giữ mã nhỏ gọn. Mức sửa lỗi cố định ở mức M, có thể
          khôi phục khoảng 15% số mô-đun bị hỏng hoặc bị che.
        </P>
        <Table
          caption="Ví dụ đầu vào và phiên bản QR mà chúng cần"
          head={["Đầu vào", "Phiên bản", "Mô-đun"]}
          rows={[
            [<C key="i">HELLO WORLD</C>, "1", "21 × 21"],
            [<C key="i">https://example.com</C>, "2", "25 × 25"],
            [<C key="i">WIFI:T:WPA;S:NetworkName;P:password;;</C>, "3", "29 × 29"],
          ]}
        />
        <P>
          Ít ký tự hơn nghĩa là ít mô-đun hơn và mô-đun lớn hơn, dễ quét hơn từ xa hoặc khi in nhỏ,
          nên hãy rút gọn URL dài khi có thể.
        </P>
      </Section>

      <Section title="Một mã QR chứa được bao nhiêu">
        <Table
          caption="Dữ liệu tối đa ở mức sửa lỗi M (phiên bản 40)"
          head={["Nội dung", "Tối đa"]}
          rows={[
            ["Chỉ chữ số", "5.596 chữ số"],
            ["Chữ hoa A-Z, chữ số, dấu cách và $%*+-./:", "3.391 ký tự"],
            ["Mọi văn bản khác (byte UTF-8)", "2.331 byte"],
          ]}
        />
        <P>
          Mọi thứ nằm ngoài tập chữ-số, kể cả chữ thường, đều dùng chế độ byte, và các ký tự không
          phải ASCII chiếm hơn một byte mỗi ký tự trong UTF-8: <C>é</C> là 2 byte, nên chỉ vừa 1.165
          ký tự như vậy. Các mã gần những giới hạn này rất dày đặc và khó quét bằng điện thoại; hãy
          giữ payload trong vài trăm ký tự cho bất cứ thứ gì mọi người sẽ quét.
        </P>
      </Section>

      <Section title="Định dạng payload cho Wi-Fi, danh bạ và hơn thế nữa">
        <P>
          Mã QR chỉ lưu văn bản. Điện thoại hành động dựa trên văn bản đó khi nó theo một định dạng
          đã biết, còn công cụ mã hóa bất cứ thứ gì bạn gõ, nên bạn tự viết định dạng. Trang{" "}
          <Ext href="https://github.com/zxing/zxing/wiki/Barcode-Contents">
            ZXing barcode contents
          </Ext>{" "}
          ghi lại các định dạng mà phần lớn ứng dụng quét hiểu được:
        </P>
        <Pre label="Các payload thông dụng">{`
https://example.com/page
WIFI:T:WPA;S:NetworkName;P:password;;
MECARD:N:Doe,John;TEL:+1234567890;EMAIL:john@example.com;;
mailto:john@example.com
tel:+1234567890
geo:52.3676,4.9041
`}</Pre>
        <P>
          Trong payload <C>WIFI:</C>, các ký tự <C>\</C>, <C>;</C>, <C>,</C>, <C>:</C> và{" "}
          <C>&quot;</C> bên trong một giá trị phải được escape bằng dấu gạch chéo ngược, nếu không
          tên mạng hoặc mật khẩu chứa chúng sẽ bị cắt cụt. Các tham số query trong URL nên được mã hóa
          phần trăm bằng{" "}
          <ToolLink id="url-encoder" locale="vi">
            bộ mã hóa URL
          </ToolLink>
          , và một tên miền quốc tế hóa có thể được viết ở dạng ASCII bằng{" "}
          <ToolLink id="punycode" locale="vi">
            trình chuyển đổi Punycode
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Kích thước, lề và in ấn">
        <List>
          <Item>
            <strong>Kích thước pixel.</strong> Tệp PNG tải xuống có đúng kích thước bạn đặt. Mỗi
            mô-đun nhận cùng một số pixel nguyên, nên không mô-đun nào bị mờ hay rộng hơn các mô-đun
            bên cạnh, và số pixel dư ra làm rộng viền trắng. Ví dụ, <C>https://example.com</C> ở 256
            pixel có mô-đun 7 pixel với viền 40 pixel ở trên và bên trái, 41 pixel ở dưới và bên
            phải. 5.596 chữ số ở 1024 pixel có mô-đun 5 pixel.
          </Item>
          <Item>
            <strong>Dữ liệu quá dày đặc so với kích thước.</strong> Một mã cần ít nhất một pixel cho
            mỗi mô-đun cộng với viền. Nếu không vừa, công cụ hiển thị một thông báo như{" "}
            <strong>
              Văn bản này cần kích thước tối thiểu 185 pixel để mỗi mô-đun có trọn một pixel. Hãy
              tăng kích thước hoặc rút ngắn văn bản.
            </strong>{" "}
            (5.596 chữ số ở 128 pixel) thay vì tạo một tệp lớn hơn.
          </Item>
          <Item>
            <strong>Vùng yên tĩnh.</strong> Công cụ thêm một viền trắng tối thiểu 4 mô-đun ở mọi
            cạnh, đúng như ISO/IEC 18004 yêu cầu. Hãy giữ viền đó màu trắng khi bạn đặt mã lên nền tối
            hoặc nhiều chi tiết.
          </Item>
          <Item>
            <strong>Độ tương phản.</strong> Hãy giữ mã màu tối trên nền sáng. Màu đảo ngược hoặc độ
            tương phản thấp sẽ thất bại trên một số máy quét.
          </Item>
          <Item>
            <strong>Nội dung tĩnh.</strong> Dữ liệu nằm ngay trong ảnh. Không có chuyển hướng, bộ đếm
            lượt quét hay thời hạn hết hiệu lực, và bạn không thể thay đổi một mã đã in sau này, nên
            hãy thử bằng điện thoại trước khi in.
          </Item>
        </List>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Mã QR được vẽ trong trình duyệt của bạn và tệp PNG được tạo ngay tại đó dưới dạng data URL.
          Văn bản của bạn không được gửi đến máy chủ hay lưu trữ, nên bạn có thể mã hóa mật khẩu Wi-Fi
          mà không để nó đi qua một dịch vụ bên thứ ba. Để nhúng ảnh vào HTML hoặc CSS,{" "}
          <ToolLink id="image-base64" locale="vi">
            trình chuyển đổi ảnh sang Base64
          </ToolLink>{" "}
          biến tệp PNG đã tải xuống thành một data URI.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để tạo mã QR cho một URL?",
      answer:
        "Dán URL đầy đủ, kể cả https://, vào Văn bản hoặc URL, chọn kích thước và nhấn Tạo mã QR. Sau đó nhấn Tải xuống mã QR để lưu nó dưới dạng PNG.",
    },
    {
      question: "Làm thế nào để tạo mã QR cho Wi-Fi?",
      answer:
        "Nhập một payload như WIFI:T:WPA;S:YourNetwork;P:YourPassword;; và tạo mã. Hãy escape mọi dấu gạch chéo ngược, chấm phẩy, dấu phẩy, dấu hai chấm hoặc dấu nháy kép trong tên hoặc mật khẩu bằng một dấu gạch chéo ngược.",
    },
    {
      question: "Mã QR có hết hạn không?",
      answer:
        "Không. Nội dung được lưu ngay trong ảnh, không có dịch vụ chuyển hướng hay theo dõi, nên mã hoạt động miễn là nội dung còn hợp lệ. Nó cũng không thể chỉnh sửa sau khi bạn đã in.",
    },
    {
      question: "Một mã QR chứa được bao nhiêu văn bản?",
      answer:
        "Với mức sửa lỗi mà công cụ này dùng (M), tối đa 5.596 chữ số, 3.391 ký tự chữ-số viết hoa hoặc 2.331 byte văn bản khác. Đầu vào dài hơn sẽ hiển thị Không thể tạo mã QR.",
    },
    {
      question: "Dữ liệu của tôi có bị gửi đi đâu không?",
      answer:
        "Không. Mã QR được tạo trong trình duyệt của bạn và văn bản không bị tải lên hay lưu trữ.",
    },
  ],
};
