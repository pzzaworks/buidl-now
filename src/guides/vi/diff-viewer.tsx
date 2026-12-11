import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every diff, row and counter below is asserted against the tool in
// src/tools/__tests__/diff-viewer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình xem Diff: so sánh hai văn bản theo từng dòng",
  features: [
    "Diff từng dòng có đánh số dòng cho cả hai phiên bản",
    "Diff từng từ với phần tô sáng ngay trong dòng",
    "Bộ đếm phần thêm vào, phần bị xóa và phần không đổi",
    "Hoán đổi văn bản gốc và văn bản đã sửa chỉ với một cú nhấp",
    "Chạy ngay trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="So sánh hai phiên bản của một văn bản">
        <P>
          Dán phiên bản cũ vào <strong>Văn bản gốc</strong> và phiên bản mới vào{" "}
          <strong>Văn bản đã sửa</strong>. Trong <strong>Chế độ diff</strong>, giữ{" "}
          <strong>Từng dòng</strong> (mặc định) hoặc chọn <strong>Từng từ</strong>, rồi nhấn{" "}
          <strong>So sánh</strong>. <strong>Hoán đổi</strong> đổi chỗ hai ô nhập và{" "}
          <strong>Đặt lại</strong> xóa mọi thứ. Khi đã có kết quả trên màn hình,{" "}
          <strong>Hoán đổi</strong> và các nút chế độ sẽ tính lại ngay lập tức, nên kết quả luôn
          khớp với các ô nhập và chế độ đang chọn.
        </P>
        <P>
          Kết quả gồm hai phần. <strong>Thống kê</strong> đếm số phần thêm vào, phần bị xóa và phần
          không đổi (là dòng ở chế độ dòng, là từ ở chế độ từ). <strong>Khác biệt</strong> hiển thị
          chế độ xem gộp: nội dung thêm vào màu xanh lá, nội dung bị xóa màu đỏ, phần còn lại giữ
          nguyên.
        </P>
        <P>
          Ở chế độ dòng, mỗi hàng có bốn cột: số dòng trong bản gốc, số dòng trong văn bản đã sửa,
          dấu <C>+</C> hoặc <C>-</C>, và chính dòng đó. Đây là một tệp cấu hình nhỏ trong đó một
          giá trị đã thay đổi và một dòng được thêm vào cuối:
        </P>
        <Table
          caption="Diff theo dòng của hai tệp cấu hình"
          head={["Bản gốc", "Bản đã sửa", "", "Dòng"]}
          rows={[
            ["1", "1", "", <C key="l">host=localhost</C>],
            ["2", "", "-", <C key="l">port=8080</C>],
            ["", "2", "+", <C key="l">port=9090</C>],
            ["3", "3", "", <C key="l">debug=true</C>],
            ["", "4", "+", <C key="l">log=info</C>],
          ]}
        />
        <P>
          Thống kê cho cặp này là <strong>Thêm vào: 2</strong>, <strong>Xóa bỏ: 1</strong>,{" "}
          <strong>Không đổi: 2</strong>.
        </P>
      </Section>

      <Section title="Cách tính diff">
        <P>
          Công cụ tìm{" "}
          <Ext href="https://en.wikipedia.org/wiki/Longest_common_subsequence">
            dãy con chung dài nhất
          </Ext>{" "}
          (LCS) của hai đầu vào: tập lớn nhất các dòng (hoặc token) xuất hiện ở cả hai, theo cùng
          thứ tự. Mọi thứ trong bản gốc không thuộc tập đó là phần bị xóa, mọi thứ trong văn bản đã
          sửa không thuộc tập đó là phần thêm vào. Đây cũng chính là ý tưởng đằng sau{" "}
          <Ext href="https://www.gnu.org/software/diffutils/manual/diffutils.html">diff</Ext> kinh
          điển của Unix.
        </P>
        <P>Một vài hệ quả nên biết khi đọc kết quả:</P>
        <List>
          <Item>
            Không có loại &quot;dòng bị sửa&quot;. Một dòng đã thay đổi hiện thành một dòng bị xóa
            rồi đến một dòng được thêm vào, như với <C>port=8080</C> và <C>port=9090</C> ở trên.
          </Item>
          <Item>
            Các dòng được so sánh như chuỗi chính xác. Chữ hoa chữ thường, thụt lề và khoảng trắng
            cuối dòng đều được tính, nên <C>x</C> và <C>x</C> theo sau là hai khoảng trắng cho ra
            một phần bị xóa và một phần thêm vào.
          </Item>
          <Item>
            Bảng LCS có một ô cho mỗi cặp dòng, nên khối lượng công việc tăng theo tích số dòng của
            hai văn bản. Tệp vài nghìn dòng thì không sao; tệp rất lớn sẽ làm trang chạy chậm.
          </Item>
        </List>
      </Section>

      <Section title="Từng dòng so với Từng từ">
        <P>
          <strong>Từng dòng</strong> phù hợp với mã, tệp cấu hình, CSV và mọi thứ khác mà dòng là
          đơn vị thay đổi. Bạn có số dòng cho cả hai phía, giúp dễ dàng tìm ra thay đổi trong trình
          soạn thảo.
        </P>
        <P>
          <strong>Từng từ</strong> tách cả hai văn bản theo các chuỗi khoảng trắng rồi diff các
          token thu được, nên phù hợp với văn xuôi, commit message và những dòng đơn dài. Kết quả là
          một khối văn bản: từ bị xóa màu đỏ có gạch ngang, từ được thêm màu xanh lá. So sánh{" "}
          <C>the quick brown fox</C> với <C>the quick red fox</C> sẽ đánh dấu <C>brown</C> là bị
          xóa và <C>red</C> là được thêm.
        </P>
        <P>
          Thống kê chỉ đếm từ. Ví dụ đó báo <strong>Thêm vào: 1</strong>,{" "}
          <strong>Xóa bỏ: 1</strong> và <strong>Không đổi: 3</strong>: <C>the</C>, <C>quick</C>{" "}
          và <C>fox</C>. Khoảng trắng giữa các từ vẫn được so sánh và giữ lại trong kết quả, nên
          một thay đổi chỉ về khoảng cách vẫn được tô sáng nhưng không cộng gì vào bộ đếm: <C>a</C>{" "}
          và <C>b</C> cách nhau một khoảng trắng so với cùng hai từ đó cách nhau hai khoảng trắng
          sẽ báo 0 phần thêm vào, 0 phần bị xóa và 2 phần không đổi. Chế độ từ không hiển thị số
          dòng. Với khác biệt ở cấp ký tự, chẳng hạn một chữ cái sai trong hash hay ID, hãy dùng{" "}
          <ToolLink id="text-comparer" locale="vi">
            Trình so sánh văn bản
          </ToolLink>{" "}
          ở chế độ ký tự.
        </P>
      </Section>

      <Section title="Trường hợp đặc biệt và điều bất ngờ">
        <List>
          <Item>
            <strong>Ký tự xuống dòng ở cuối.</strong> Đầu vào được tách theo ký tự xuống dòng, nên
            văn bản kết thúc bằng ký tự xuống dòng có thêm một dòng cuối trống. So sánh <C>a</C>,{" "}
            <C>b</C> cộng một ký tự xuống dòng ở cuối với cùng hai dòng đó nhưng không có ký tự này
            sẽ báo một phần bị xóa: dòng 3 trống.
          </Item>
          <Item>
            <strong>Một phía trống.</strong> Ô trống không có dòng nào. Với bản gốc trống và{" "}
            <C>hello</C> là văn bản đã sửa, bạn nhận được đúng một phần thêm vào và không gì khác.
          </Item>
          <Item>
            <strong>Ký tự kết thúc dòng.</strong> Trình duyệt chuẩn hóa ngắt dòng trong ô văn bản
            thành LF, nên một tệp có kết thúc dòng CRLF của Windows và cùng tệp đó với kết thúc
            dòng LF của Unix được so sánh là giống hệt nhau. Để kiểm tra kết thúc dòng, hãy dùng{" "}
            <C>git diff</C> hoặc <C>file</C> trên dòng lệnh.
          </Item>
          <Item>
            <strong>Chỉnh sửa sau khi so sánh.</strong> Gõ vào một trong hai ô không cập nhật kết
            quả; hãy nhấn <strong>So sánh</strong> lần nữa. <strong>Hoán đổi</strong> và các nút
            chế độ thì có cập nhật: hoán đổi <C>a</C> so với <C>a</C>, <C>b</C> biến một phần thêm
            vào thành một phần bị xóa.
          </Item>
          <Item>
            <strong>Nhiễu do định dạng.</strong> JSON được định dạng lại hoặc các dòng bị sắp xếp
            lại sẽ hiện thành những thay đổi lớn. Hãy định dạng cả hai phía giống nhau trước bằng{" "}
            <ToolLink id="json-formatter" locale="vi">
              trình định dạng JSON
            </ToolLink>
            , bỏ khoảng trắng thừa bằng{" "}
            <ToolLink id="whitespace-remover" locale="vi">
              Trình loại bỏ khoảng trắng
            </ToolLink>
            , hoặc sắp xếp cả hai danh sách bằng{" "}
            <ToolLink id="line-sorter" locale="vi">
              Trình sắp xếp dòng
            </ToolLink>{" "}
            khi thứ tự không quan trọng.
          </Item>
        </List>
      </Section>

      <Section title="Cùng diff đó trên dòng lệnh">
        <P>
          Chế độ xem theo dòng mang cùng thông tin với một{" "}
          <Ext href="https://www.gnu.org/software/diffutils/manual/html_node/Unified-Format.html">
            unified diff
          </Ext>
          . Với ví dụ cấu hình ở trên, <C>diff -u a.conf b.conf</C> in ra hunk này sau hai dòng
          tiêu đề tệp của nó:
        </P>
        <Pre label="diff -u">{`
@@ -1,3 +1,4 @@
 host=localhost
-port=8080
+port=9090
 debug=true
+log=info
`}</Pre>
        <P>
          Git có thể diff hai tệp bất kỳ, được theo dõi hay không, với <C>--no-index</C>, và{" "}
          <Ext href="https://git-scm.com/docs/git-diff">--word-diff</Ext> cho chế độ xem theo từ
          ngay trong terminal:
        </P>
        <Pre label="git diff --no-index --word-diff a.conf b.conf">{`
host=localhost
[-port=8080-]{+port=9090+}
debug=true
{+log=info+}
`}</Pre>
      </Section>

      <Section title="Quyền riêng tư và công cụ liên quan">
        <P>
          Việc so sánh chạy hoàn toàn trong trình duyệt của bạn. Các văn bản bạn dán không bị tải
          lên hay lưu trữ, nên bạn có thể diff các tệp cấu hình riêng tư hay bản nháp chưa công bố.
        </P>
        <P>
          Để so sánh hai danh sách như các tập hợp (mục chỉ có trong A, chỉ có trong B, hoặc có
          trong cả hai), hãy dùng{" "}
          <ToolLink id="list-comparer" locale="vi">
            Trình so sánh danh sách
          </ToolLink>
          . Với smart contract đã triển khai,{" "}
          <ToolLink id="bytecode-differ" locale="vi">
            Trình so sánh Bytecode
          </ToolLink>{" "}
          so sánh mã đã biên dịch.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để so sánh hai văn bản và xem điều gì đã thay đổi?",
      answer:
        "Dán phiên bản cũ vào Văn bản gốc và phiên bản mới vào Văn bản đã sửa, chọn Từng dòng hoặc Từng từ, rồi nhấn So sánh. Dòng hoặc từ bị xóa hiển thị màu đỏ, phần được thêm hiển thị màu xanh lá, và ô Thống kê đếm số phần thêm vào, phần bị xóa và phần không đổi.",
    },
    {
      question: "Tại sao một dòng bị thay đổi lại hiện thành một phần bị xóa và một phần thêm vào?",
      answer:
        "Diff được xây dựng từ dãy con chung dài nhất của hai văn bản, và hai dòng hoặc khớp chính xác hoặc không. Một dòng đã thay đổi không có mặt ở cả hai văn bản, nên nó được liệt kê là bị xóa khỏi bản gốc và được thêm vào văn bản đã sửa.",
    },
    {
      question: "Tôi nên dùng chế độ dòng hay chế độ từ?",
      answer:
        "Dùng Từng dòng cho mã, tệp cấu hình và dữ liệu, khi bạn muốn có số dòng cho cả hai phiên bản. Dùng Từng từ cho văn xuôi hoặc những dòng đơn dài, khi việc thay đổi một từ nếu không sẽ khiến cả dòng bị đánh dấu là khác.",
    },
    {
      question: "Tại sao diff hiển thị một dòng trống là bị xóa?",
      answer:
        "Văn bản được tách theo ký tự xuống dòng, nên văn bản kết thúc bằng ký tự xuống dòng có một dòng cuối trống mà phiên bản kia có thể không có. Hãy bỏ ký tự xuống dòng ở cuối của một phía, hoặc bỏ qua hàng đó.",
    },
    {
      question: "Văn bản của tôi có bị gửi lên máy chủ không?",
      answer:
        "Không. Diff được tính trong trình duyệt của bạn và các văn bản không bị tải lên hay lưu trữ.",
    },
  ],
};
