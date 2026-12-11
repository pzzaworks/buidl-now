import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The outputs and counts below are asserted in
// src/tools/__tests__/gitignore-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình tạo .gitignore",
  features: [
    "16 mẫu cho ngôn ngữ, framework, hệ điều hành, trình soạn thảo và công cụ",
    "Kết hợp bao nhiêu mẫu tùy ý thành một tệp .gitignore",
    "Các quy tắc lặp lại giữa các mẫu được loại bỏ",
    "Lối tắt Chọn tất cả và Xóa tất cả",
    "Mỗi mẫu giữ một dòng chú thích tiêu đề ghi rõ nguồn của nó",
    "Sao chép kết quả chỉ với một cú nhấp",
    "Chạy ngay trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Tạo tệp .gitignore">
        <P>
          Đánh dấu các mẫu phù hợp với dự án của bạn trong <strong>Chọn mẫu</strong> rồi nhấn{" "}
          <strong>Tạo .gitignore</strong>. Kết quả xuất hiện trong{" "}
          <strong>.gitignore đã tạo</strong> kèm nút sao chép; hãy lưu nó thành tệp có tên{" "}
          <C>.gitignore</C> ở thư mục gốc của repository. Node.js, macOS và VS Code được đánh dấu sẵn
          khi trang mở ra, đủ cho một dự án JavaScript điển hình trên máy Mac.
        </P>
        <P>
          Mỗi mẫu bắt đầu bằng một chú thích như <C># Node.js</C> và các mẫu được ngăn cách bằng một
          dòng trống, nên bạn vẫn thấy được mỗi quy tắc đến từ đâu. Chúng xuất hiện theo thứ tự bạn
          đánh dấu, không phải thứ tự trên màn hình. Xóa tất cả, rồi chọn VS Code, rồi Linux sẽ cho
          ra:
        </P>
        <Pre label=".gitignore đã tạo">{`
# VS Code
.vscode/*
!.vscode/settings.json
!.vscode/tasks.json
!.vscode/launch.json
!.vscode/extensions.json
*.code-workspace
.history/

# Linux
*~
.fuse_hidden*
.directory
.Trash-*
.nfs*
`}</Pre>
        <P>
          Đầu ra không tự cập nhật theo các ô đánh dấu. Sau khi thay đổi lựa chọn, hãy nhấn Tạo
          .gitignore lần nữa. Khi không có mẫu nào được đánh dấu, đầu ra sẽ bị xóa.
        </P>
      </Section>

      <Section title="Các mẫu có sẵn">
        <Table
          caption="Các mẫu theo danh mục"
          head={["Danh mục", "Mẫu"]}
          rows={[
            ["Ngôn ngữ", "Node.js, Python, Java, Go, Rust"],
            ["Framework", "React, Vue, Next.js"],
            ["Hệ điều hành", "macOS, Windows, Linux"],
            ["IDE", "VS Code, JetBrains, Vim"],
            ["Công cụ", "Docker, Terraform"],
          ]}
        />
        <P>
          Các mẫu là những danh sách ngắn được chọn lọc theo tinh thần của bộ sưu tập{" "}
          <Ext href="https://github.com/github/gitignore">github/gitignore</Ext> của GitHub, chứ không
          phải bản sao của nó, và chúng tuân theo các lựa chọn của bộ sưu tập đó về những gì vẫn được
          theo dõi: Rust không bỏ qua <C>Cargo.lock</C> và Go không bỏ qua <C>vendor/</C>. Một tổ hợp
          tốt là một ngôn ngữ, framework nếu có, các hệ điều hành mà nhóm của bạn dùng và trình soạn
          thảo của họ. Các tệp của hệ điều hành và trình soạn thảo cũng rất hợp để đưa vào một tệp
          ignore toàn cục (xem bên dưới), nên chúng không cần nằm trong mọi repository.
        </P>
      </Section>

      <Section title="Xem lại kết quả trước khi commit">
        <P>
          Tệp được tạo ra chỉ là điểm khởi đầu. Hãy đọc qua một lần, vì vài quy tắc có thể không phù
          hợp với dự án của bạn:
        </P>
        <List>
          <Item>
            <strong>Rust chỉ bỏ qua đầu ra build.</strong> <C>/target/</C> và <C>/debug/</C> được neo
            vào thư mục gốc của repository, đúng như <C>cargo new</C> viết, nên một thư mục module{" "}
            <C>src/debug</C> không bị bắt. <C>Cargo.lock</C> vẫn được theo dõi:{" "}
            <Ext href="https://doc.rust-lang.org/cargo/faq.html#why-have-cargolock-in-version-control">
              Cargo FAQ
            </Ext>{" "}
            khuyên commit nó theo mặc định, cho cả thư viện lẫn ứng dụng. Một crate nằm ngoài
            workspace có thư mục <C>target</C> riêng cần một quy tắc riêng.
          </Item>
          <Item>
            <strong>Docker chỉ bỏ qua các tệp override Compose cục bộ</strong>:{" "}
            <C>compose.override.yaml</C>, <C>docker-compose.override.yml</C> và các bản song sinh{" "}
            <C>.yml</C>/<C>.yaml</C> của chúng. Compose tự động gộp tệp override vào{" "}
            <C>compose.yaml</C>, khiến nó trở thành nơi thường dùng cho cổng và mount riêng của từng
            nhà phát triển. <C>compose.yaml</C> hoặc <C>docker-compose.yml</C> của bạn vẫn được theo
            dõi. Nếu nhóm của bạn commit một tệp override dùng chung, hãy xóa những dòng đó.
          </Item>
          <Item>
            <strong>
              Python bỏ qua <C>lib/</C>, <C>build/</C> và <C>dist/</C>.
            </strong>{" "}
            Nếu mã nguồn của bạn nằm trong một thư mục tên <C>lib</C>, các tệp đó sẽ âm thầm nằm ngoài
            Git.
          </Item>
          <Item>
            <strong>Java bỏ qua các tệp nén</strong> như <C>*.jar</C>, <C>*.zip</C> và{" "}
            <C>*.tar.gz</C>, nhưng đưa lại <C>gradle-wrapper.jar</C>, thứ mà Gradle wrapper cần.
          </Item>
          <Item>
            <strong>Các mẫu chồng chéo được loại trùng.</strong> Một quy tắc mà mẫu trước đó đã thêm
            sẽ bị bỏ ra, một khối chú thích có toàn bộ quy tắc bị lặp lại cũng vậy; mỗi mẫu vẫn giữ
            tiêu đề <C># Name</C> của nó. Với Chọn tất cả, <C>.idea/</C>, <C>/build</C>,{" "}
            <C>.DS_Store</C> và <C>*~</C> mỗi thứ chỉ xuất hiện một lần. Vì Git áp dụng quy tắc khớp
            cuối cùng, một dòng lặp lại vẫn được giữ khi có một quy tắc <C>!</C> nằm giữa hai bản có
            thể khớp cùng các tệp: với Vue rồi đến VS Code, <C>.vscode/*</C> và{" "}
            <C>!.vscode/extensions.json</C> đều xuất hiện hai lần, và kết quả giống hệt như khi giữ
            lại mọi dòng.
          </Item>
        </List>
        <P>
          Các mẫu Node.js và Python bỏ qua tệp <C>.env</C>, và Node.js còn bỏ qua <C>.env.local</C>{" "}
          cùng các biến thể <C>.local</C> theo từng môi trường. Hãy giữ những dòng đó: chúng ngăn
          thông tin xác thực lọt vào lịch sử của bạn. Nếu bạn chia sẻ một tệp mẫu như{" "}
          <C>.env.example</C>, nó không khớp với các pattern này và sẽ được commit.
        </P>
      </Section>

      <Section title="Cách các pattern .gitignore hoạt động">
        <P>
          Các quy tắc được định nghĩa trong{" "}
          <Ext href="https://git-scm.com/docs/gitignore">tài liệu gitignore</Ext>. Những quy tắc bạn
          sẽ gặp trong tệp được tạo:
        </P>
        <Table
          caption="Cú pháp pattern của gitignore"
          head={["Pattern", "Ý nghĩa", "Ví dụ từ các mẫu"]}
          rows={[
            [<C key="p">*</C>, "Bất kỳ ký tự nào trừ /", <C key="e">*.log</C>],
            [<C key="p">**</C>, "Bất kỳ số lượng thư mục nào", <C key="e">**/.terraform/*</C>],
            [<C key="p">?</C>, "Đúng một ký tự bất kỳ trừ /", "Không có; hữu ích cho tên như log?.txt"],
            [<C key="p">[abc]</C>, "Một ký tự trong tập hợp hoặc khoảng", <C key="e">*.py[cod]</C>],
            ["Dấu / ở cuối", "Chỉ khớp với thư mục", <C key="e">node_modules/</C>],
            ["Dấu / ở đầu", "Neo vào thư mục chứa tệp .gitignore", <C key="e">/build</C>],
            [<C key="p">!</C>, "Đưa lại một tệp mà quy tắc trước đó đã loại trừ", <C key="e">!.vscode/settings.json</C>],
            [<C key="p">#</C>, "Dòng chú thích", <C key="e"># Node.js</C>],
          ]}
        />
        <P>
          Một quy tắc <C>!</C> không thể đưa lại một tệp có thư mục cha bị bỏ qua, vì Git không bao
          giờ nhìn vào bên trong một thư mục đã bị loại trừ. Đó là lý do mẫu VS Code bỏ qua{" "}
          <C>.vscode/*</C> (nội dung) thay vì <C>.vscode/</C> (thư mục): nhờ vậy các tệp cài đặt dùng
          chung có thể được đưa lại.
        </P>
      </Section>

      <Section title="Các tệp đã được theo dõi">
        <P>
          <C>.gitignore</C> chỉ ảnh hưởng đến các tệp chưa được theo dõi. Nếu một tệp đã được commit
          trước khi bạn thêm quy tắc, Git vẫn tiếp tục theo dõi nó. Hãy gỡ nó khỏi index nhưng vẫn
          giữ trên ổ đĩa, rồi commit:
        </P>
        <Pre label="Shell">{`
git rm --cached .env
git rm -r --cached node_modules
git check-ignore -v path/to/file   # shows which rule matches
`}</Pre>
        <P>
          Nếu tệp đó chứa bí mật, gỡ nó bây giờ không xóa nó khỏi lịch sử: hãy thay mới (rotate) bí
          mật đó. Với các tệp cá nhân không bao giờ nên có trong bất kỳ repository nào, hãy đặt một
          tệp ignore toàn cục bằng <C>git config --global core.excludesFile ~/.gitignore_global</C>,
          còn với các quy tắc chỉ mình bạn cần trong một repository, hãy dùng{" "}
          <C>.git/info/exclude</C>.
        </P>
      </Section>

      <Section title="Riêng tư và ngoại tuyến">
        <P>
          Các mẫu được đóng gói sẵn cùng trang và được JavaScript kết hợp ngay trong trình duyệt của
          bạn. Không có thông tin nào về lựa chọn của bạn được gửi đến máy chủ. Khi thiết lập một
          repository mới, có thể bạn cũng cần{" "}
          <ToolLink id="readme-generator" locale="vi">
            trình tạo README
          </ToolLink>{" "}
          và{" "}
          <ToolLink id="license-generator" locale="vi">
            trình tạo tệp LICENSE
          </ToolLink>
          .
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để tạo tệp .gitignore?",
      answer:
        "Đánh dấu các mẫu cho ngôn ngữ, framework, hệ điều hành và trình soạn thảo của bạn, nhấn Tạo .gitignore, sao chép kết quả và lưu nó thành .gitignore ở thư mục gốc của repository.",
    },
    {
      question: "Tại sao một tệp vẫn được theo dõi sau khi tôi đã thêm nó vào .gitignore?",
      answer:
        "Tệp .gitignore chỉ áp dụng cho các tệp chưa được theo dõi. Hãy chạy git rm --cached cho tệp đó (hoặc git rm -r --cached cho một thư mục) rồi commit; tệp vẫn nằm trên ổ đĩa nhưng Git ngừng theo dõi nó.",
    },
    {
      question: "Tôi có nên commit các tệp .env không?",
      answer:
        "Không. Chúng thường chứa thông tin xác thực. Các mẫu Node.js và Python bỏ qua .env, và Node.js còn bỏ qua .env.local cùng các biến thể của nó. Thay vào đó, hãy commit một tệp .env.example với các giá trị giả.",
    },
    {
      question: "Tôi có thể kết hợp nhiều mẫu không?",
      answer:
        "Có. Hãy đánh dấu bao nhiêu mẫu tùy bạn cần. Chúng được nối theo thứ tự bạn đánh dấu, mỗi mẫu có tiêu đề chú thích riêng, và một quy tắc mà mẫu trước đó đã thêm sẽ bị bỏ ra, trừ khi có một quy tắc phủ định ở giữa khiến dòng lặp lại đó có ý nghĩa.",
    },
  ],
};
