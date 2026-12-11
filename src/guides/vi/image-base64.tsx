import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The data URLs, sizes and the size note below are asserted in
// src/tools/__tests__/image-base64-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Ảnh sang Base64: chuyển hình ảnh thành data URL",
  features: [
    "Chuyển tệp PNG, JPG, GIF, SVG, WebP và các tệp hình ảnh khác thành data URL Base64",
    "Xem trước hình ảnh",
    "Kích thước gốc và kích thước sau mã hóa đặt cạnh nhau",
    "Sao chép data URL chỉ với một cú nhấp",
    "Tệp tối đa 5MB",
    "Tệp được đọc trong trình duyệt của bạn, không bao giờ bị tải lên",
  ],
  body: (
    <>
      <Section title="Chuyển một hình ảnh sang Base64">
        <P>
          Trong <strong>Chọn hình ảnh</strong>, chọn một tệp từ thiết bị của bạn. Công cụ đọc nó
          ngay lập tức và hiển thị <strong>Xem trước hình ảnh</strong>,{" "}
          <strong>Kích thước gốc</strong> của tệp, <strong>Kích thước sau mã hóa</strong> của kết
          quả và toàn bộ <strong>Base64 Data URL</strong> kèm nút sao chép.{" "}
          <strong>Đặt lại</strong> xóa mọi thứ để bạn có thể chọn tệp khác.
        </P>
        <P>
          Bộ chọn tệp chấp nhận mọi loại hình ảnh mà trình duyệt của bạn nhận diện được, bao gồm
          PNG, JPEG, GIF, SVG và WebP, tối đa 5MB. Một tệp không phải hình ảnh sẽ hiển thị{" "}
          <strong>Vui lòng chọn một tệp hình ảnh hợp lệ</strong>, còn tệp lớn hơn sẽ hiển thị{" "}
          <strong>Kích thước hình ảnh phải nhỏ hơn 5MB</strong>.
        </P>
        <P>Một tệp PNG 1×1 pixel nặng 70 byte cho ra data URL này, dài 118 ký tự:</P>
        <Pre label="Base64 Data URL">{`
data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==
`}</Pre>
      </Section>

      <Section title="Data URL là gì">
        <P>
          Data URL mang cả tệp bên trong chính URL thay vì trỏ tới nó. Định dạng này được định
          nghĩa trong <Ext href="https://www.rfc-editor.org/rfc/rfc2397">RFC 2397</Ext>:
        </P>
        <Pre label="Cấu trúc data URL">{`
data:<media type>;base64,<data>
data:image/png;base64,iVBORw0KGgo...
`}</Pre>
        <P>
          Media type lấy từ tệp mà trình duyệt đã đọc, như <C>image/png</C>, <C>image/jpeg</C>{" "}
          hoặc <C>image/svg+xml</C>. Phần dữ liệu là các byte của tệp ở dạng Base64 chuẩn theo{" "}
          <Ext href="https://www.rfc-editor.org/rfc/rfc4648">RFC 4648</Ext>: cứ 3 byte trở thành 4
          ký tự trong <C>A-Z</C>, <C>a-z</C>, <C>0-9</C>, <C>+</C> và <C>/</C>, với phần đệm{" "}
          <C>=</C> ở cuối. Đầu ra đến từ{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/API/FileReader/readAsDataURL">
            FileReader.readAsDataURL
          </Ext>{" "}
          của trình duyệt, nên các byte được mã hóa đúng y như chúng vốn có; hình ảnh không bị đổi
          kích thước hay nén lại.
        </P>
      </Section>

      <Section title="Hình ảnh sau mã hóa lớn hơn bao nhiêu">
        <P>
          Base64 làm dữ liệu lớn thêm khoảng một phần ba, vì 3 byte trở thành 4 ký tự.{" "}
          <strong>Kích thước sau mã hóa</strong> đếm số ký tự của toàn bộ data URL, bao gồm cả tiền
          tố <C>data:image/png;base64,</C>. Kích thước tính theo 1024 byte cho mỗi KB.
        </P>
        <Table
          caption="Kích thước gốc và kích thước sau mã hóa"
          head={["Tệp", "Kích thước gốc", "Kích thước sau mã hóa", "Mức tăng trong ghi chú"]}
          rows={[
            ["PNG 1×1", "70 byte", "118 byte", "69%"],
            ["Biểu tượng SVG nhỏ", "110 byte", "174 byte", "58%"],
            ["PNG 30.000 byte", "29.3 KB", "39.08 KB", "33%"],
          ]}
        />
        <P>
          Bên dưới data URL, một ghi chú cho biết mức tăng với tệp của bạn, ví dụ{" "}
          <strong>
            Lưu ý: data URL lớn hơn tệp gốc 33%. Base64 làm mọi tệp lớn thêm khoảng 33%, vì vậy với
            ảnh lớn, hãy cân nhắc tham chiếu trực tiếp đến tệp.
          </strong>{" "}
          Với các tệp rất nhỏ, con số này cao hơn, vì tiền tố <C>data:image/png;base64,</C> và phần
          đệm chiếm một tỷ lệ lớn trong kết quả.
        </P>
      </Section>

      <Section title="Khi nào nên nhúng trực tiếp hình ảnh">
        <P>
          Nhúng trực tiếp giúp tiết kiệm một yêu cầu HTTP và giữ cho tệp tự chứa đủ mọi thứ. Hãy
          dán URL vào bất cứ chỗ nào cần một URL:
        </P>
        <Pre label="HTML">{`<img src="data:image/png;base64,iVBORw0KGgo..." alt="Logo" width="32" height="32">`}</Pre>
        <Pre label="CSS">{`.icon {
  background-image: url("data:image/png;base64,iVBORw0KGgo...");
}`}</Pre>
        <List>
          <Item>
            <strong>Phù hợp:</strong> biểu tượng và ảnh giữ chỗ nhỏ, hình ảnh trong email HTML hoặc
            báo cáo một tệp, fixture cho test và metadata NFT on-chain, nơi trường <C>image</C>{" "}
            thường chứa một URL <C>data:image/svg+xml;base64,</C>.
          </Item>
          <Item>
            <strong>Không phù hợp:</strong> ảnh chụp lớn và hình ảnh dùng trên nhiều trang. Hình ảnh
            nhúng trực tiếp không thể được cache riêng, bị tải lại cùng mỗi trang hoặc stylesheet
            chứa nó, và làm HTML hay CSS lớn hơn khi phân tích.
          </Item>
          <Item>
            <strong>SVG:</strong> công cụ mã hóa Base64 cho SVG như mọi tệp khác. SVG là văn bản,
            nên với CSS bạn cũng có thể mã hóa URL (URL-encode) nó thay vào đó, cách này thường cho
            kết quả nhỏ hơn.
          </Item>
        </List>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Tệp được đọc bằng FileReader API của trình duyệt và không bao giờ rời khỏi thiết bị của
          bạn: công cụ không tải lên, không gửi yêu cầu mạng và không lưu trữ gì. Vì vậy nó phù
          hợp cho ảnh chụp màn hình và thiết kế chưa công bố, miễn là bạn tin tưởng thiết bị đang
          dùng.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            Mã hóa hoặc giải mã văn bản Base64 bằng{" "}
            <ToolLink id="base64-text" locale="vi">
              Base64 sang văn bản
            </ToolLink>
            .
          </Item>
          <Item>
            Xem trước và kiểm tra markup SVG bằng{" "}
            <ToolLink id="svg-viewer" locale="vi">
              trình xem SVG
            </ToolLink>
            , hoặc tạo các kích thước biểu tượng bằng{" "}
            <ToolLink id="favicon-generator" locale="vi">
              trình tạo favicon
            </ToolLink>
            .
          </Item>
          <Item>
            Đặt data URL vào trường <C>image</C> trong metadata NFT, biến metadata thành token URI
            bằng{" "}
            <ToolLink id="token-uri-generator" locale="vi">
              trình tạo token URI
            </ToolLink>
            , và kiểm tra nó bằng{" "}
            <ToolLink id="nft-metadata-validator" locale="vi">
              trình kiểm tra metadata NFT
            </ToolLink>
            , vốn chấp nhận URL hình ảnh <C>data:</C>.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm sao chuyển một hình ảnh sang Base64?",
      answer:
        "Chọn tệp trong Chọn hình ảnh. Công cụ đọc nó trong trình duyệt của bạn và hiển thị Base64 Data URL sẵn sàng để sao chép, cùng với ảnh xem trước, kích thước gốc và kích thước sau mã hóa.",
    },
    {
      question: "Hình ảnh của tôi có bị tải lên máy chủ không?",
      answer:
        "Không. Hình ảnh được đọc bằng FileReader API của trình duyệt và được mã hóa ngay trên thiết bị của bạn. Công cụ không gửi yêu cầu mạng nào và không lưu trữ tệp.",
    },
    {
      question: "Tại sao bản Base64 lại lớn hơn hình ảnh?",
      answer:
        "Base64 biến mỗi 3 byte thành 4 ký tự văn bản, nên dữ liệu tăng thêm khoảng một phần ba, cộng thêm tiền tố data:image/...;base64,. Một tệp 30.000 byte trở thành data URL dài 40.022 ký tự.",
    },
    {
      question: "Làm sao dùng hình ảnh Base64 trong HTML hoặc CSS?",
      answer:
        "Dùng toàn bộ data URL ở bất cứ chỗ nào cần URL: làm src của thẻ img, hoặc bên trong url(\"...\") của background-image trong CSS. Chỉ nên dùng cho hình ảnh nhỏ, vì hình ảnh nhúng trực tiếp không thể được cache riêng.",
    },
  ],
};
