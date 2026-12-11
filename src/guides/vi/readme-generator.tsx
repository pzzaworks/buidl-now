import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The README output, headings and badge URL below are asserted in
// src/tools/__tests__/readme-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình tạo README cho tệp README.md",
  features: [
    "Ba kiểu mẫu: Tối giản, Tiêu chuẩn và Chi tiết",
    "Các trường tên dự án, tác giả, mô tả và danh sách tính năng",
    "Lệnh cài đặt và lệnh sử dụng tùy chỉnh",
    "Chọn giấy phép: MIT, Apache 2.0, GPL 3.0, BSD 3-Clause, ISC hoặc Unlicense",
    "Mục lục và huy hiệu giấy phép trong kiểu Chi tiết",
    "Sao chép Markdown chỉ với một cú nhấp",
  ],
  body: (
    <>
      <Section title="Tạo tệp README.md">
        <P>
          Chọn một <strong>Kiểu mẫu</strong>, điền các trường rồi nhấn <strong>Tạo README</strong>.
          Markdown xuất hiện trong <strong>README.md đã tạo</strong> kèm nút sao chép; hãy lưu nó
          thành <C>README.md</C> ở thư mục gốc của repository. <strong>Tên dự án</strong> là trường
          bắt buộc duy nhất. Nếu nó trống, nhấn Tạo README sẽ xóa đầu ra thay vì tạo tệp.
        </P>
        <P>
          <strong>Lệnh cài đặt</strong> và <strong>Lệnh sử dụng</strong> ban đầu là{" "}
          <C>npm install</C> và <C>npm start</C>, còn <strong>Giấy phép</strong> ban đầu là MIT. Hãy
          ghi mỗi tính năng trên một dòng trong <strong>Tính năng</strong>: mỗi dòng trở thành một
          gạch đầu dòng Markdown, khoảng trắng ở hai đầu được cắt bỏ và dòng trống bị bỏ qua. Đây là
          kiểu Tối giản cho một indexer nhỏ:
        </P>
        <Pre label="Tối giản">{`
# Transfer Indexer

Indexes ERC-20 Transfer events into Postgres.

## Installation

\`\`\`bash
pnpm install
\`\`\`

## Usage

\`\`\`bash
pnpm dev
\`\`\`

## License

MIT
`}</Pre>
        <P>
          Đầu ra là một bản chụp tại thời điểm tạo. Đổi kiểu hoặc sửa một trường sẽ không thay đổi
          nó cho đến khi bạn nhấn Tạo README lần nữa. <strong>Đặt lại</strong> đưa các trường về giá
          trị mặc định và xóa đầu ra, nhưng giữ nguyên kiểu đã chọn.
        </P>
      </Section>

      <Section title="Tối giản, Tiêu chuẩn hay Chi tiết">
        <Table
          caption="Các phần trong mỗi kiểu mẫu"
          head={["Kiểu", "Các phần sau tiêu đề và mô tả", "Dùng tác giả và tính năng"]}
          rows={[
            ["Tối giản", "Installation, Usage, License", "Không"],
            ["Tiêu chuẩn", "Features, Installation, Usage, Contributing, License, Author", "Có"],
            [
              "Chi tiết",
              "Huy hiệu giấy phép, Table of Contents, Features, Prerequisites, Installation, Usage, Configuration, API Reference, Contributing, Testing, License, Author",
              "Có",
            ],
          ]}
        />
        <P>
          Tối giản hợp với script và package nhỏ. Tiêu chuẩn là lựa chọn mặc định hợp lý cho phần lớn
          dự án mã nguồn mở. Chi tiết là một bộ khung đầy đủ: nó thêm các bước clone và <C>cd</C>{" "}
          được dựng từ tên dự án (chuyển thành chữ thường, dấu cách đổi thành dấu gạch nối, nên “Transfer
          Indexer” trở thành <C>transfer-indexer</C>), một mục lục (Table of Contents) liên kết đến
          từng tiêu đề, và một quy trình đóng góp được đánh số.
        </P>
      </Section>

      <Section title="Các nội dung giữ chỗ cần thay thế">
        <P>
          Kiểu Tiêu chuẩn và Chi tiết lấp chỗ trống bằng văn bản mẫu để cấu trúc được đầy đủ. Hãy tìm
          những nội dung sau trong đầu ra trước khi xuất bản:
        </P>
        <List>
          <Item>
            <C>- Feature 1</C>, <C>- Feature 2</C>, <C>- Feature 3</C> khi trường Tính năng trống, và{" "}
            <C>Your Name</C> khi Tác giả trống.
          </Item>
          <Item>
            Trong Chi tiết: <C>github.com/username/...</C> trong URL clone, các handle GitHub và
            Twitter <C>@username</C>, các điều kiện tiên quyết <C>Node.js &gt;= 18.0.0</C> và{" "}
            <C>npm &gt;= 9.0.0</C>, các biến <C>.env</C> mẫu và endpoint ví dụ{" "}
            <C>GET /api/example</C>. Hãy xóa những phần không áp dụng; một thư viện không có HTTP API
            thì không cần phần API Reference.
          </Item>
          <Item>
            Phần Testing luôn ghi <C>npm test</C>, bất kể lệnh cài đặt và lệnh sử dụng của bạn là gì.
          </Item>
        </List>
        <P>
          Giá trị của các trường được chèn nguyên văn, không escape, nên Markdown trong phần mô tả
          (liên kết, <C>**bold**</C>, inline code) sẽ được hiển thị khi xem README. Điều đó hữu ích,
          nhưng một dấu <C>#</C> hay <C>*</C> lạc ở đầu dòng sẽ biến thành tiêu đề hoặc gạch đầu
          dòng.
        </P>
      </Section>

      <Section title="Huy hiệu giấy phép trong kiểu Chi tiết">
        <P>
          Kiểu Chi tiết bắt đầu bằng một{" "}
          <Ext href="https://shields.io/badges/static-badge">huy hiệu tĩnh Shields.io</Ext> được dựng
          từ tên giấy phép:
        </P>
        <Pre label="Đã chọn Apache 2.0">{`
[![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
`}</Pre>
        <P>
          Shields đọc đường dẫn dưới dạng <C>label-message-color</C> phân tách bằng một dấu gạch nối
          đơn, nên dấu gạch nối bên trong tên giấy phép phải được viết là <C>--</C> (và dấu gạch dưới
          là <C>__</C>). Trình tạo làm việc đó giúp bạn: <C>Apache-2.0</C> trở thành{" "}
          <C>Apache--2.0</C> và <C>BSD-3-Clause</C> trở thành <C>BSD--3--Clause</C>, và huy hiệu vẫn
          hiển thị “license: Apache-2.0”. MIT, ISC và Unlicense không có dấu gạch nối và được dùng
          nguyên dạng.
        </P>
      </Section>

      <Section title="Điều gì làm nên một README hữu ích">
        <P>
          GitHub hiển thị README trên trang repository và{" "}
          <Ext href="https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes">
            mô tả những gì một README nên bao gồm
          </Ext>
          : dự án làm gì, vì sao nó hữu ích, cách bắt đầu, nơi tìm trợ giúp và ai duy trì nó. Các
          phần được tạo ra tương ứng với danh sách đó. Một vài điều các mẫu không thể biết và bạn nên
          tự thêm: một ví dụ một dòng về đầu ra thực tế, các phiên bản hoặc chain được hỗ trợ, và
          tình trạng của dự án.
        </P>
        <P>
          Tệp này là <Ext href="https://github.github.com/gfm/">GitHub Flavored Markdown</Ext>, vốn
          bổ sung bảng và khối code có rào vào{" "}
          <Ext href="https://spec.commonmark.org/">CommonMark</Ext>. Để xem nó hiển thị ra sao trước
          khi push, hãy dán nó vào{" "}
          <ToolLink id="markdown-preview" locale="vi">
            trình xem trước Markdown
          </ToolLink>
          , hoặc chuyển nó thành HTML bằng{" "}
          <ToolLink id="markdown-html" locale="vi">
            Markdown sang HTML
          </ToolLink>
          .
        </P>
      </Section>

      <Section title="Kết hợp với LICENSE và .gitignore">
        <P>
          README chỉ nêu tên giấy phép. Văn bản pháp lý thuộc về một tệp <C>LICENSE</C> riêng, mà
          kiểu Chi tiết đã liên kết đến sẵn: hãy tạo nó bằng{" "}
          <ToolLink id="license-generator" locale="vi">
            trình tạo giấy phép
          </ToolLink>
          . Với một repository mới,{" "}
          <ToolLink id="gitignore-generator" locale="vi">
            trình tạo .gitignore
          </ToolLink>{" "}
          lo tệp thứ ba mà phần lớn dự án bắt đầu cùng.
        </P>
        <P>
          Mọi thứ được JavaScript tạo ra ngay trong trình duyệt của bạn. Thông tin dự án bạn nhập
          không được gửi đến máy chủ hay lưu trữ, và đóng tab sẽ xóa chúng.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để tạo tệp README.md?",
      answer:
        "Chọn một kiểu mẫu, nhập ít nhất tên dự án, thêm mô tả, tính năng và các lệnh, rồi nhấn Tạo README. Sao chép Markdown và lưu nó thành README.md ở thư mục gốc của repository.",
    },
    {
      question: "Tôi nên chọn kiểu README nào?",
      answer:
        "Tối giản chỉ có cài đặt, cách dùng và giấy phép. Tiêu chuẩn thêm các phần tính năng, đóng góp và tác giả. Chi tiết thêm huy hiệu, mục lục, điều kiện tiên quyết, cấu hình, tham chiếu API và kiểm thử, với văn bản giữ chỗ mà bạn cần thay thế.",
    },
    {
      question: "Tại sao URL của huy hiệu chứa Apache--2.0?",
      answer:
        "Shields.io phân tách nhãn, thông điệp và màu của huy hiệu bằng các dấu gạch nối đơn, nên dấu gạch nối bên trong tên giấy phép phải được nhân đôi. Trình tạo viết Apache-2.0 thành Apache--2.0, GPL-3.0 thành GPL--3.0 và BSD-3-Clause thành BSD--3--Clause, và huy hiệu hiển thị tên với dấu gạch nối đơn.",
    },
    {
      question: "Trình tạo README có tạo luôn tệp LICENSE không?",
      answer:
        "Không. Nó chỉ nhắc đến giấy phép trong README. Hãy dùng trình tạo giấy phép để tạo chính tệp LICENSE.",
    },
  ],
};
