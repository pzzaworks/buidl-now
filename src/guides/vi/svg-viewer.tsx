import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, ToolLink } from "@/guides/blocks";

// The sample's size figures and the error messages are asserted in
// src/tools/__tests__/svg-viewer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình xem SVG: xem trước mã SVG trực tuyến",
  features: [
    "Xem trước trực tiếp mã SVG đã dán",
    "Chiều rộng và chiều cao khung xem trước có thể điều chỉnh",
    "Hiển thị mã có tô sáng cú pháp và số dòng",
    "Độ dài mã tính bằng ký tự và kích thước tệp tính bằng KB",
    "Xem trước an toàn: SVG được hiển thị như một hình ảnh, nên script không chạy",
    "SVG mẫu để bắt đầu",
  ],
  body: (
    <>
      <Section title="Xem trước mã SVG">
        <P>
          Dán mã SVG vào <strong>Mã SVG</strong>. Ngay khi văn bản chứa thẻ <C>{"<svg"}</C>, công
          cụ sẽ hiển thị:
        </P>
        <List>
          <Item>
            <strong>Xem trước SVG</strong>: hình vẽ, được thu phóng để vừa khung đặt bởi{" "}
            <strong>Chiều rộng xem trước (px)</strong> và <strong>Chiều cao xem trước (px)</strong>{" "}
            (mặc định 300 x 300) mà vẫn giữ tỷ lệ khung hình;
          </Item>
          <Item>một bản sao của mã có tô sáng cú pháp, kèm số dòng và nút sao chép;</Item>
          <Item>
            <strong>Độ dài mã</strong> tính bằng ký tự và <strong>Kích thước tệp</strong> tính bằng
            KB, đo theo số byte UTF-8.
          </Item>
        </List>
        <P>
          <strong>Tải SVG mẫu</strong> điền vào một khuôn mặt cười nhỏ để bạn thử công cụ: 351 ký
          tự, hiển thị là 0,34 KB. <strong>Đặt lại</strong> xóa mã và đưa kích thước xem trước về
          300 x 300.
        </P>
        <P>
          Nếu trường chỉ chứa dấu cách, công cụ sẽ yêu cầu bạn nhập mã SVG. Nếu không có thẻ{" "}
          <C>{"<svg>"}</C>, nó hiển thị{" "}
          <strong>SVG không hợp lệ: phải chứa thẻ &lt;svg&gt;</strong> thay cho bản xem trước. SVG
          là XML, nơi tên thẻ phân biệt chữ hoa chữ thường, nên <C>{"<SVG>"}</C> hoặc{" "}
          <C>{"<Svg>"}</C> viết hoa sẽ không được vẽ: với những trường hợp đó công cụ báo{" "}
          <strong>
            SVG không hợp lệ: tên thẻ phân biệt chữ hoa chữ thường, vì vậy hãy viết &lt;svg&gt;
            bằng chữ thường
          </strong>
          .
        </P>
      </Section>

      <Section title="Vì sao bản xem trước là một hình ảnh">
        <P>
          Bản xem trước được vẽ theo cách một thẻ <C>{"<img>"}</C> vẽ tệp SVG, chứ không phải bằng
          cách chèn mã vào trang. Trình duyệt áp dụng các quy tắc nghiêm ngặt cho SVG được dùng như
          hình ảnh:
        </P>
        <List>
          <Item>
            Các phần tử <C>{"<script>"}</C> và trình xử lý sự kiện như <C>onload</C> không chạy,
            nên một tệp được dán vào không thể hành động bên trong trang này.
          </Item>
          <Item>
            Tài nguyên bên ngoài không được tải: hình ảnh, phông chữ và style sheet được tham chiếu
            bằng URL sẽ để trống. Hãy nhúng chúng dưới dạng data URL nếu chúng phải hiển thị.
          </Item>
          <Item>Các hoạt ảnh viết bằng SMIL hoặc CSS bên trong tệp vẫn chạy.</Item>
        </List>
        <P>
          Nhờ vậy có thể mở an toàn ở đây các tệp SVG từ nguồn không rõ. Điều đó cũng có nghĩa bản
          xem trước khớp với cách tệp hiển thị trên trang web qua <C>{"<img>"}</C> hoặc{" "}
          <C>background-image</C> của CSS. Nếu SVG không có thuộc tính <C>xmlns</C>, thứ mà SVG
          nội tuyến trong HTML không cần, công cụ sẽ thêm{" "}
          <C>xmlns=&quot;http://www.w3.org/2000/svg&quot;</C> cho bản xem trước để trình duyệt vẫn
          đọc được nó là SVG. Mã của bạn không bị thay đổi.
        </P>
      </Section>

      <Section title="Khi bản xem trước trống hoặc trông sai">
        <List>
          <Item>
            <strong>XML bị lỗi.</strong> Công cụ chỉ kiểm tra thẻ <C>{"<svg"}</C>; nó không phân
            tích mã. Một thẻ chưa đóng, một <C>&amp;</C> chưa escape hoặc một dấu nháy thừa sẽ
            khiến toàn bộ hình ảnh không vẽ được.
          </Item>
          <Item>
            <strong>Không có viewBox.</strong> Không có <C>viewBox</C>, một SVG không thể thu phóng
            nội dung của nó cho vừa khung xem trước, nên hình vẽ xuất hiện ở kích thước riêng của
            nó hoặc bị cắt. Hãy thêm một <C>viewBox</C> khớp với hệ tọa độ, ví dụ{" "}
            <C>viewBox=&quot;0 0 24 24&quot;</C> cho một biểu tượng 24 pixel.
          </Item>
          <Item>
            <strong>Vẽ ra ngoài viewBox.</strong> Các hình có tọa độ nằm ngoài <C>viewBox</C> sẽ bị
            cắt bỏ.
          </Item>
          <Item>
            <strong>Tô màu bằng currentColor.</strong> Các biểu tượng dùng{" "}
            <C>fill=&quot;currentColor&quot;</C> lấy màu từ văn bản xung quanh, mà một hình ảnh thì
            không có, nên chúng được hiển thị màu đen.
          </Item>
        </List>
        <Pre label="Một SVG tối giản, hợp lệ">{`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
  <circle cx="12" cy="12" r="10" fill="#4F46E5" />
</svg>
`}</Pre>
        <P>
          Các phần tử và thuộc tính được định nghĩa trong{" "}
          <Ext href="https://www.w3.org/TR/SVG2/">đặc tả SVG 2</Ext>;{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/viewBox">
            tài liệu tham khảo viewBox trên MDN
          </Ext>{" "}
          giải thích hệ tọa độ.
        </P>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Bản xem trước được dựng trong trình duyệt của bạn từ một data URL. SVG không được tải
          lên, không được lưu trữ và không có liên kết chia sẻ, nên các biểu tượng nội bộ và tác
          phẩm chưa phát hành vẫn ở lại trên máy của bạn.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            <ToolLink id="image-base64" locale="vi">
              Ảnh sang Base64
            </ToolLink>{" "}
            để biến một tệp ảnh thành data URL.
          </Item>
          <Item>
            <ToolLink id="favicon-generator" locale="vi">
              Trình tạo Favicon
            </ToolLink>{" "}
            để tạo biểu tượng cho trang web.
          </Item>
          <Item>
            <ToolLink id="xml-formatter" locale="vi">
              Trình định dạng XML
            </ToolLink>{" "}
            để thụt lề mã SVG và kiểm tra xem nó có đúng cấu trúc (well-formed) không.
          </Item>
          <Item>
            <ToolLink id="color-converter" locale="vi">
              Trình chuyển đổi màu
            </ToolLink>{" "}
            cho màu tô (fill) và màu viền (stroke).
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm sao xem trước mã SVG?",
      answer:
        "Dán mã SVG vào trường Mã SVG. Bản xem trước xuất hiện ngay khi văn bản chứa thẻ <svg>, cùng một bản sao của mã có tô sáng cú pháp và kích thước của nó.",
    },
    {
      question: "Mở một SVG từ nguồn không rõ ở đây có an toàn không?",
      answer:
        "Có. Bản xem trước được kết xuất như một hình ảnh, và trình duyệt không chạy script hay trình xử lý sự kiện cũng như không tải tài nguyên bên ngoài trong hình ảnh SVG. Tệp cũng không được tải lên đâu cả.",
    },
    {
      question: "Vì sao SVG của tôi không hiển thị?",
      answer:
        "Các nguyên nhân phổ biến là XML sai định dạng, như một thẻ chưa đóng hoặc một dấu & chưa escape, thiếu thẻ <svg>, hoặc thiếu viewBox, khiến hình vẽ không thu phóng được cho vừa khung xem trước.",
    },
    {
      question: "Vì sao biểu tượng của tôi hiển thị màu đen?",
      answer:
        "Có lẽ nó dùng fill=\"currentColor\", vốn lấy màu từ văn bản xung quanh. Một SVG được hiển thị như hình ảnh không có màu văn bản xung quanh, nên nó quay về màu đen.",
    },
  ],
};
