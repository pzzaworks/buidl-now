import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every sorted output below is asserted in src/tools/__tests__/line-sorter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình sắp xếp dòng: sắp xếp dòng theo bảng chữ cái và xóa trùng lặp",
  features: [
    "Sắp xếp dòng theo thứ tự tăng dần (A đến Z) hoặc giảm dần (Z đến A)",
    "So sánh không phân biệt hoặc có phân biệt chữ hoa/thường",
    "Xóa các dòng trùng lặp, giữ lại lần xuất hiện đầu tiên",
    "Xóa dòng trống và dòng chỉ chứa khoảng trắng",
    "Sao chép kết quả đã sắp xếp chỉ với một cú nhấp",
    "Chạy ngay trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Sắp xếp một danh sách dòng">
        <P>
          Dán danh sách của bạn vào <strong>Văn bản đầu vào (mỗi mục một dòng)</strong>, chọn{" "}
          <strong>Thứ tự sắp xếp</strong>, đặt ba tùy chọn rồi nhấn <strong>Sắp xếp dòng</strong>.
          Kết quả hiện trong <strong>Kết quả đã sắp xếp</strong> kèm nút sao chép. Không có gì xảy
          ra cho đến khi bạn nhấn nút, nên bạn có thể đổi tùy chọn và sắp xếp lại bao nhiêu lần
          tùy thích. <strong>Đặt lại</strong> xóa cả đầu vào lẫn kết quả.
        </P>
        <List>
          <Item>
            <strong>Tăng dần (A → Z)</strong> hoặc <strong>Giảm dần (Z → A)</strong> đặt chiều sắp
            xếp. Tăng dần được chọn sẵn khi trang mở.
          </Item>
          <Item>
            <strong>Phân biệt chữ hoa/thường</strong> (tắt theo mặc định) quyết định{" "}
            <C>Apple</C> và <C>apple</C> có được coi là cùng một văn bản hay không, cả khi sắp xếp
            lẫn khi xóa trùng lặp.
          </Item>
          <Item>
            <strong>Xóa trùng lặp</strong> (tắt theo mặc định) chỉ giữ lại lần xuất hiện đầu tiên
            của mỗi dòng.
          </Item>
          <Item>
            <strong>Xóa dòng trống</strong> (bật theo mặc định) bỏ các dòng trống và các dòng chỉ
            chứa dấu cách hoặc tab.
          </Item>
        </List>
        <P>
          Các bước luôn chạy theo cùng một thứ tự: dòng trống được xóa trước, sau đó đến các dòng
          trùng lặp, và chỉ khi đó các dòng còn lại mới được sắp xếp.
        </P>
      </Section>

      <Section title="Các tùy chọn thay đổi kết quả như thế nào">
        <P>Cả bốn kết quả dưới đây đều bắt đầu từ cùng sáu dòng, trong đó có một dòng trống:</P>
        <Pre label="Đầu vào">{`banana
Apple
cherry

apple
Banana`}</Pre>
        <Table
          caption="Kết quả đã sắp xếp cho từng tổ hợp tùy chọn"
          head={["Tùy chọn", "Kết quả đã sắp xếp"]}
          rows={[
            [
              "Mặc định (tăng dần, không phân biệt chữ hoa/thường)",
              <C key="o">Apple, apple, banana, Banana, cherry</C>,
            ],
            ["Xóa trùng lặp", <C key="o">Apple, banana, cherry</C>],
            [
              "Xóa trùng lặp + Phân biệt chữ hoa/thường",
              <C key="o">apple, Apple, banana, Banana, cherry</C>,
            ],
            ["Xóa trùng lặp + Giảm dần (Z → A)", <C key="o">cherry, banana, Apple</C>],
          ]}
        />
        <P>
          Kết quả có mỗi mục trên một dòng; bảng nối chúng bằng dấu phẩy chỉ để tiết kiệm chỗ.
          Có vài chi tiết đáng biết:
        </P>
        <List>
          <Item>
            Khi tắt Phân biệt chữ hoa/thường, các dòng chỉ khác nhau về chữ hoa/thường được coi là
            bằng nhau, nên chúng giữ nguyên thứ tự như trong đầu vào: <C>Apple</C> đứng trước{" "}
            <C>apple</C>, và <C>banana</C> trước <C>Banana</C>.
          </Item>
          <Item>
            Việc xóa trùng lặp giữ lại cách viết mà nó gặp đầu tiên. <C>banana</C> xuất hiện trước{" "}
            <C>Banana</C> trong đầu vào, nên bản chữ thường được giữ lại.
          </Item>
          <Item>
            Khi bật Phân biệt chữ hoa/thường, dòng chữ thường đứng trước dòng viết hoa nếu ngoài
            điều đó ra chúng giống nhau. Đây là thứ tự từ điển, không phải thứ tự ASCII của lệnh{" "}
            <C>sort</C> thông thường, nơi mọi chữ hoa đều đứng trước mọi chữ thường.
          </Item>
        </List>
      </Section>

      <Section title="Thứ tự sắp xếp và quy tắc đối chiếu (collation)">
        <P>
          Các dòng được so sánh bằng{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/localeCompare">
            String.prototype.localeCompare
          </Ext>{" "}
          của JavaScript, hàm này tuân theo quy tắc đối chiếu của ngôn ngữ trình duyệt bạn đang
          dùng. Các quy tắc này đến từ{" "}
          <Ext href="https://www.unicode.org/reports/tr10/">Unicode Collation Algorithm</Ext>, nên
          chữ có dấu được xếp cạnh chữ gốc của nó (<C>é</C> gần <C>e</C>) thay vì sau <C>z</C>.
          Một số ngôn ngữ có quy tắc riêng, chẳng hạn tiếng Thụy Điển đặt <C>å</C> sau <C>z</C>,
          nên thứ tự chính xác của văn bản không phải tiếng Anh có thể phụ thuộc vào cài đặt ngôn
          ngữ của trình duyệt.
        </P>
      </Section>

      <Section title="Những điều dễ gây bất ngờ">
        <List>
          <Item>
            <strong>Số được sắp xếp như văn bản.</strong> Việc so sánh diễn ra theo từng ký tự,
            nên <C>10</C>, <C>9</C>, <C>100</C>, <C>2</C> trở thành <C>10</C>, <C>100</C>,{" "}
            <C>2</C>, <C>9</C>. Hãy đệm số bằng các số 0 ở đầu (<C>002</C>, <C>009</C>,{" "}
            <C>010</C>) nếu bạn cần thứ tự theo giá trị số.
          </Item>
          <Item>
            <strong>Dấu cách ở đầu dòng cũng được tính.</strong> Các dòng không được cắt khoảng
            trắng, và dấu cách được xếp trước chữ cái, nên <C>{"  zebra"}</C> nằm trên{" "}
            <C>apple</C>. Hãy xóa thụt lề trước nếu nó không có ý nghĩa.
          </Item>
          <Item>
            <strong>Dấu cách ở cuối dòng làm hỏng việc xóa trùng lặp.</strong> <C>apple</C> và{" "}
            <C>{"apple "}</C> (có một dấu cách ở cuối) là hai dòng khác nhau, nên cả hai đều được
            giữ lại.
          </Item>
          <Item>
            <strong>Dòng trống lên đầu.</strong> Nếu bạn tắt Xóa dòng trống, một dòng trống sẽ
            được xếp trước mọi thứ khác khi sắp xếp tăng dần: <C>b</C>, dòng trống, <C>a</C> cho
            ra một dòng trống đầu tiên, tiếp theo là <C>a</C> và <C>b</C>.
          </Item>
          <Item>
            <strong>Đầu vào trống thì không có kết quả.</strong> Sắp xếp một ô trống không cho ra
            kết quả nào, và đầu vào trở nên trống sau khi xóa dòng trống cũng vậy.
          </Item>
        </List>
      </Section>

      <Section title="Công cụ văn bản liên quan">
        <List>
          <Item>
            Để tìm những dòng có trong danh sách này nhưng không có trong danh sách kia, hãy dùng{" "}
            <ToolLink id="list-comparer" locale="vi">
              trình so sánh danh sách
            </ToolLink>
            .
          </Item>
          <Item>
            Để xem điều gì đã thay đổi giữa hai phiên bản của một tệp, hãy dùng{" "}
            <ToolLink id="text-comparer" locale="vi">
              trình so sánh văn bản
            </ToolLink>{" "}
            hoặc{" "}
            <ToolLink id="diff-viewer" locale="vi">
              trình xem diff
            </ToolLink>
            . Sắp xếp cả hai bên trước sẽ ẩn đi những thay đổi chỉ là đổi thứ tự.
          </Item>
          <Item>
            Để đếm số lần mỗi từ xuất hiện trong một văn bản, hãy dùng{" "}
            <ToolLink id="word-frequency" locale="vi">
              trình đếm tần suất từ
            </ToolLink>
            .
          </Item>
          <Item>
            Để chuẩn hóa chữ hoa/thường trước khi sắp xếp, hãy đưa các dòng qua{" "}
            <ToolLink id="case-converter" locale="vi">
              trình chuyển đổi kiểu chữ
            </ToolLink>
            .
          </Item>
        </List>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Việc sắp xếp, loại bỏ trùng lặp và xóa dòng trống đều diễn ra trong trình duyệt của bạn.
          Công cụ không gửi danh sách của bạn đi đâu và không lưu trữ nó, nên bạn có thể yên tâm
          dùng cho danh sách địa chỉ email, hostname hay địa chỉ ví, miễn là bạn tin tưởng thiết
          bị mình đang dùng.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để sắp xếp các dòng theo bảng chữ cái?",
      answer:
        "Dán văn bản của bạn với mỗi mục một dòng, giữ nguyên lựa chọn Tăng dần (A → Z) rồi nhấn Sắp xếp dòng. Chọn Giảm dần (Z → A) để có thứ tự ngược lại. Kết quả hiện trong Kết quả đã sắp xếp kèm nút sao chép.",
    },
    {
      question: "Làm thế nào để xóa các dòng trùng lặp?",
      answer:
        "Đánh dấu Xóa trùng lặp trước khi nhấn Sắp xếp dòng. Lần xuất hiện đầu tiên của mỗi dòng được giữ lại. Khi tắt Phân biệt chữ hoa/thường, các dòng chỉ khác nhau về chữ hoa và chữ thường được coi là trùng lặp.",
    },
    {
      question: "Tại sao 10 lại đứng trước 2?",
      answer:
        "Trình sắp xếp so sánh các dòng như văn bản, theo từng ký tự, và ký tự 1 đứng trước 2. Để sắp xếp số theo giá trị bằng công cụ này, hãy đệm chúng bằng các số 0 ở đầu để tất cả có cùng độ dài.",
    },
    {
      question: "Tại sao hai dòng trông giống nhau lại đều được giữ lại?",
      answer:
        "Các dòng được so sánh chính xác như khi được viết, nên một dấu cách ở cuối, một tab hay một loại dấu cách khác sẽ khiến chúng khác nhau. Khi bật Phân biệt chữ hoa/thường, khác biệt về cách viết hoa cũng khiến cả hai dòng được giữ lại.",
    },
  ],
};
