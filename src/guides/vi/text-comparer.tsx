import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";

// Every diff shown below is asserted against computeWordDiff / computeCharDiff
// in src/tools/__tests__/text-comparer.test.tsx.

export const guide: ToolGuide = {
  heading: "So sánh văn bản: tìm điểm khác nhau giữa hai đoạn văn bản",
  features: [
    "Diff theo từ cho văn xuôi, email và hợp đồng",
    "Diff theo ký tự cho ID, hash và lỗi gõ sai một chữ",
    "Phần thêm vào tô xanh lá, phần bị xóa tô đỏ và gạch ngang",
    "Bộ đếm phần thêm vào, phần bị xóa và phần không đổi",
    "Chạy ngay trong trình duyệt, không cần tài khoản",
  ],
  body: (
    <>
      <Section title="So sánh hai văn bản trực tuyến">
        <P>
          Dán văn bản gốc vào ô thứ nhất (<strong>Văn bản gốc</strong>) và phiên bản đã thay đổi
          vào ô thứ hai (<strong>Văn bản đã sửa</strong>), chọn <strong>Cấp độ từ</strong> hoặc{" "}
          <strong>Cấp độ ký tự</strong>, rồi nhấn <strong>So sánh văn bản</strong>. Kết quả gộp cả
          hai phiên bản làm một: phần thêm vào màu xanh lá, phần bị xóa màu đỏ và gạch ngang, phần
          còn lại giữ nguyên. Phía trên kết quả, ba bộ đếm cho biết số phần thêm vào, phần bị xóa
          và phần không đổi.
        </P>
        <P>
          Công cụ miễn phí, không cần tài khoản, và việc so sánh chạy ngay trong trình duyệt của
          bạn: công cụ không gửi đi hay lưu trữ các văn bản bạn dán vào.
        </P>
      </Section>

      <Section title="Cách so sánh hai văn bản">
        <List ordered>
          <Item>Dán văn bản gốc vào <strong>Văn bản gốc</strong>.</Item>
          <Item>Dán văn bản đã thay đổi vào <strong>Văn bản đã sửa</strong>.</Item>
          <Item>
            Chọn <strong>Cấp độ từ</strong> (mặc định) hoặc <strong>Cấp độ ký tự</strong>.
          </Item>
          <Item>
            Nhấn <strong>So sánh văn bản</strong>. Nếu sau đó bạn đổi chế độ, hãy nhấn lại để tính
            toán lại.
          </Item>
          <Item>
            Đọc ô <strong>Khác biệt</strong> (xanh lá là phần thêm vào, đỏ gạch ngang là phần bị
            xóa) và các bộ đếm <strong>Thêm vào</strong>, <strong>Xóa đi</strong> và{" "}
            <strong>Không đổi</strong>.
          </Item>
        </List>
      </Section>

      <Section title="Diff theo từ, theo ký tự hay theo dòng: nên dùng loại nào">
        <P>
          Chế độ quyết định thế nào được tính là một đơn vị thay đổi. Hãy chọn chế độ phù hợp với
          cấu trúc văn bản của bạn:
        </P>
        <Table
          caption="Các chế độ diff và trường hợp phù hợp nhất"
          head={["Chế độ", "Phù hợp nhất cho", "Ví dụ"]}
          rows={[
            ["Từ (công cụ này)", "Văn xuôi, email, hợp đồng, ghi chú phát hành", <C key="w">brown fox</C>],
            ["Ký tự (công cụ này)", "ID, hash, lỗi gõ sai một chữ, chính tả", <C key="c">0042 vs 0043</C>],
            [
              <ToolLink key="l" id="diff-viewer" locale="vi">
                Dòng (Trình xem Diff)
              </ToolLink>,
              "Mã nguồn, tệp cấu hình, CSV, JSON đã định dạng",
              <C key="l2">một dòng thay đổi</C>,
            ],
          ]}
        />
        <SubSection title="Chế độ theo từ">
          <P>
            Chế độ theo từ tách văn bản thành các từ và các chuỗi khoảng trắng rồi so sánh những
            token đó. Một từ bị thay đổi được hiển thị thành từ cũ bị xóa và từ mới được thêm vào,
            đúng như cách người ta đọc các chỉnh sửa trong câu. Dấu câu dính liền với từ của nó,
            nên <C>grey.</C> và <C>gray.</C> là hai từ khác nhau.
          </P>
        </SubSection>
        <SubSection title="Chế độ theo ký tự">
          <P>
            Chế độ theo ký tự so sánh từng ký tự một. Hãy dùng nó khi thay đổi nằm bên trong một
            từ: một lỗi gõ, một chữ số trong số hóa đơn, một chữ cái trong hash hay địa chỉ. Với cả
            câu dài, kết quả có thể rối mắt, vì nó cũng khớp những chữ cái đơn lẻ mà hai từ khác
            nhau tình cờ có chung.
          </P>
        </SubSection>
        <SubSection title="Chế độ theo dòng (Trình xem Diff)">
          <P>
            Công cụ này không có chế độ theo dòng. Với mã và tệp cấu hình, hãy dùng{" "}
            <ToolLink id="diff-viewer" locale="vi">
              diff từng dòng có đánh số dòng
            </ToolLink>
            : nó đánh dấu mỗi dòng là được thêm (+) hoặc bị xóa (-) và đánh số các dòng của cả hai
            phiên bản, đúng thứ bạn cần khi một tệp có hàng trăm dòng mà chỉ vài dòng thay đổi.
          </P>
        </SubSection>
      </Section>

      <Section title="Đọc kết quả">
        <P>
          Văn bản xanh lá chỉ có trong phiên bản đã sửa (phần thêm vào). Văn bản đỏ gạch ngang chỉ
          có trong bản gốc (phần bị xóa). Mọi thứ khác không đổi và chỉ xuất hiện một lần. Khi một
          từ bị thay thế, từ bị xóa được hiển thị trước, rồi đến từ được thêm vào.
        </P>
        <P>
          Đây là một ví dụ cụ thể ở chế độ theo từ. Bên dưới, <C>[-x-]</C> tượng trưng cho văn bản
          đỏ gạch ngang và <C>{"{+x+}"}</C> cho văn bản xanh lá:
        </P>
        <Pre label="Chế độ theo từ">{`
Original: The quick brown fox jumps over the lazy dog.
Modified: The quick red fox jumped over the lazy dog.

Result:   The quick [-brown-]{+red+} fox [-jumps-]{+jumped+} over the lazy dog.
Counters: Additions: 2  Deletions: 2  Unchanged: 15
`}</Pre>
        <P>
          Các bộ đếm đếm số phần, không phải số dòng hay số ký tự. Ở chế độ theo từ, một phần là
          một từ hoặc một chuỗi khoảng trắng, nên 15 phần không đổi là 7 từ cộng 8 khoảng trắng
          giữa chúng. Ở chế độ theo ký tự, mỗi ký tự là một phần. Cùng một cặp ngắn sẽ cho thấy sự
          khác nhau giữa hai chế độ:
        </P>
        <Pre label="Theo từ so với theo ký tự">{`
Original: The colour is grey.
Modified: The color is gray.

Word:      The [-colour-]{+color+} is [-grey.-]{+gray.+}
Character: The colo[-u-]r is gr[-e-]{+a+}y.
`}</Pre>
        <P>
          Chế độ theo từ báo hai từ bị thay thế (2 phần thêm vào, 2 phần bị xóa). Chế độ theo ký
          tự chỉ ra chính xác từng chữ cái: một chữ <C>u</C> bị xóa, một chữ <C>e</C> được thay
          bằng <C>a</C> (1 phần thêm vào, 2 phần bị xóa). Với một ID như <C>INV-2024-0042</C> so
          với <C>INV-2024-0043</C>, chế độ theo ký tự hiển thị{" "}
          <C>INV-2024-004[-2-]{"{+3+}"}</C>.
        </P>
      </Section>

      <Section title="So sánh tệp, danh sách, mã và trang web">
        <SubSection title="Hai tệp văn bản">
          <P>
            Công cụ không mở tệp. Hãy mở từng tệp trong một trình soạn thảo, sao chép nội dung rồi
            dán vào hai ô. Cách này dùng được với mọi định dạng văn bản thuần: .txt, .md, .csv,
            log, phụ đề. Tài liệu Word hoặc PDF cần được sao chép phần văn bản ra trước.
          </P>
        </SubSection>
        <SubSection title="Hai danh sách (thứ tự không quan trọng)">
          <P>
            Diff văn bản có quan tâm đến thứ tự: cùng các mục nhưng theo thứ tự khác sẽ hiện thành
            thay đổi. Để tìm email, SKU hay địa chỉ nào bị thiếu trong một danh sách, hãy dùng{" "}
            <ToolLink id="list-comparer" locale="vi">
              so sánh hai danh sách
            </ToolLink>{" "}
            thay thế. Nó trả về các mục chỉ có trong danh sách 1, chỉ có trong danh sách 2 và có
            trong cả hai.
          </P>
        </SubSection>
        <SubSection title="Mã và tệp cấu hình">
          <P>
            Mã được tổ chức theo dòng, nên diff theo dòng dễ review hơn. Hãy dùng{" "}
            <ToolLink id="diff-viewer" locale="vi">
              Trình xem Diff
            </ToolLink>
            . Với smart contract đã biên dịch,{" "}
            <ToolLink id="bytecode-differ" locale="vi">
              Trình so sánh Bytecode
            </ToolLink>{" "}
            so sánh bytecode EVM và tách riêng phần metadata của trình biên dịch ở cuối, vốn
            thường khác nhau ngay cả khi logic giống hệt.
          </P>
        </SubSection>
        <SubSection title="Hai trang web">
          <P>
            Công cụ không tải URL. Hãy sao chép phần văn bản hiển thị của mỗi trang (hoặc mã nguồn
            trang, nếu bạn quan tâm đến markup) rồi dán cả hai phiên bản. Sao chép mã nguồn của hai
            bản triển khai là cách nhanh để phát hiện một thẻ meta hay một script bị thay đổi.
          </P>
        </SubSection>
        <SubSection title="JSON và XML">
          <P>
            Hai tài liệu JSON hoặc XML có cùng dữ liệu có thể chỉ khác nhau ở khoảng trắng và ngắt
            dòng. Hãy chạy cả hai qua{" "}
            <ToolLink id="json-formatter" locale="vi">
              trình định dạng JSON
            </ToolLink>{" "}
            hoặc{" "}
            <ToolLink id="xml-formatter" locale="vi">
              trình định dạng XML
            </ToolLink>{" "}
            trước để chúng có chung một bố cục, rồi so sánh kết quả đã định dạng, tốt nhất là theo
            từng dòng trong Trình xem Diff.
          </P>
        </SubSection>
      </Section>

      <Section title="Riêng tư ngay từ thiết kế: xử lý trong trình duyệt của bạn">
        <P>
          Việc so sánh chỉ là JavaScript thuần chạy trong trang. Công cụ không gửi yêu cầu mạng nào
          chứa văn bản của bạn, không lưu nó và không tạo liên kết chia sẻ, nên bản nháp, hợp đồng
          hay dữ liệu khách hàng bạn dán vào không bị gửi đi hay bị công cụ lưu trữ. Không cần đăng
          nhập và không phải cài đặt gì. Đóng hoặc tải lại tab sẽ xóa cả hai ô.
        </P>
      </Section>

      <Section title="Cách so sánh hoạt động">
        <P>
          Công cụ tính{" "}
          <Ext href="https://en.wikipedia.org/wiki/Longest_common_subsequence_problem">
            dãy con chung dài nhất
          </Ext>{" "}
          (LCS) của hai danh sách token: từ và chuỗi khoảng trắng ở chế độ theo từ, ký tự ở chế độ
          theo ký tự. Các token nằm trong dãy con chung đó là không đổi. Các token của bản gốc
          không nằm trong đó là phần bị xóa, còn các token của văn bản đã sửa không nằm trong đó là
          phần thêm vào. Đây cũng chính là ý tưởng đằng sau tiện ích{" "}
          <Ext href="https://en.wikipedia.org/wiki/Diff">diff</Ext> kinh điển, chỉ khác là áp dụng
          cho từ hoặc ký tự thay vì dòng. Việc khớp là chính xác tuyệt đối, nên chữ hoa chữ thường
          và khoảng trắng đều được tính.
        </P>
      </Section>

      <Section title="Những giới hạn nên biết">
        <List>
          <Item>
            <strong>Kích thước.</strong> LCS điền một bảng với mỗi ô cho một cặp token, nên khối
            lượng công việc tăng theo tích độ dài của hai văn bản. Hai văn bản 5000 ký tự ở chế độ
            theo ký tự nghĩa là khoảng 25 triệu ô. Vài trang văn bản thì không sao; đầu vào rất lớn
            sẽ chậm và có thể làm treo tab. Chế độ theo từ xử lý được văn bản dài hơn chế độ theo
            ký tự.
          </Item>
          <Item>
            <strong>Không có tùy chọn bỏ qua.</strong> Không có công tắc bỏ qua chữ hoa chữ thường
            hay bỏ qua khoảng trắng: <C>Hello</C> và <C>hello</C> khác nhau, một và hai khoảng
            trắng cũng vậy. Hãy chuẩn hóa cả hai văn bản trước bằng{" "}
            <ToolLink id="case-converter" locale="vi">
              trình chuyển đổi kiểu chữ
            </ToolLink>{" "}
            hoặc{" "}
            <ToolLink id="whitespace-remover" locale="vi">
              trình loại bỏ khoảng trắng
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Không gộp, không lưu.</strong> Công cụ hiển thị điểm khác nhau; nó không gộp
            các phiên bản, không giữ lịch sử và không tạo liên kết đến một lần so sánh.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để so sánh hai văn bản trực tuyến?",
      answer:
        "Dán bản gốc vào Văn bản gốc và phiên bản đã thay đổi vào Văn bản đã sửa, chọn Cấp độ từ hoặc Cấp độ ký tự, rồi nhấn So sánh văn bản. Phần thêm vào hiển thị màu xanh lá, phần bị xóa màu đỏ gạch ngang, và các bộ đếm cho biết số phần thêm vào, phần bị xóa và phần không đổi.",
    },
    {
      question: "Văn bản của tôi có bị tải lên hay lưu trữ khi so sánh không?",
      answer:
        "Không. Việc so sánh chạy bằng JavaScript trong trình duyệt của bạn. Công cụ không gửi văn bản của bạn lên máy chủ, không lưu nó và không tạo liên kết chia sẻ nào.",
    },
    {
      question: "So sánh theo từ và theo ký tự khác nhau thế nào?",
      answer:
        "Chế độ theo từ so sánh nguyên từ, nên một từ bị thay đổi hiện thành một từ bị xóa và một từ được thêm vào. Chế độ theo ký tự so sánh từng ký tự và chỉ ra chính xác chữ cái hay chữ số bị thay đổi, phù hợp với ID, hash và lỗi gõ nhưng rối mắt hơn với văn xuôi.",
    },
    {
      question: "Tôi có thể so sánh hai tệp trực tuyến không?",
      answer:
        "Có, bằng cách dán nội dung của chúng: mở từng tệp, sao chép văn bản và dán vào hai ô. Bản thân công cụ không tải lên hay mở tệp. Với mã hoặc tệp cấu hình, Trình xem Diff hiển thị diff từng dòng có đánh số dòng.",
    },
    {
      question: "Làm sao để so sánh hai danh sách và tìm các mục bị thiếu?",
      answer:
        "Hãy dùng Trình so sánh danh sách, công cụ bỏ qua thứ tự và trả về các mục chỉ có trong danh sách 1, chỉ có trong danh sách 2 và có trong cả hai. Diff văn bản phụ thuộc vào thứ tự, nên nó báo các mục bị đổi chỗ là thay đổi.",
    },
    {
      question: "Tôi có thể so sánh hai trang web không?",
      answer:
        "Không thể bằng URL: công cụ không tải trang. Hãy sao chép phần văn bản hiển thị hoặc mã nguồn của mỗi trang rồi dán cả hai phiên bản để xem điều gì đã thay đổi.",
    },
    {
      question: "Có giới hạn kích thước không?",
      answer:
        "Không có giới hạn cố định, nhưng việc so sánh xây dựng trong trình duyệt của bạn một bảng có kích thước bằng tích độ dài của hai đầu vào. Vài trang văn bản được so sánh nhanh; đầu vào rất dài, nhất là ở chế độ theo ký tự, sẽ chậm và có thể làm treo tab.",
    },
    {
      question: "Công cụ có bỏ qua chữ hoa chữ thường hay khoảng trắng thừa không?",
      answer:
        "Không. Việc khớp là chính xác tuyệt đối, nên thay đổi về chữ hoa chữ thường hay về số khoảng trắng đều được tính là khác biệt. Hãy chuẩn hóa cả hai văn bản trước bằng trình chuyển đổi kiểu chữ hoặc trình loại bỏ khoảng trắng nếu những thay đổi đó không quan trọng với bạn.",
    },
  ],
};
