import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every input, output and count below is asserted in
// src/tools/__tests__/remove-duplicates-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Loại bỏ các dòng trùng lặp khỏi danh sách",
  features: [
    "Xóa các dòng lặp lại và giữ lần xuất hiện đầu tiên",
    "Giữ nguyên thứ tự dòng ban đầu",
    "Mặc định không phân biệt chữ hoa/thường, có tùy chọn Phân biệt chữ hoa/thường",
    "Số dòng gốc, số dòng riêng biệt và số trùng lặp đã xóa",
    "Sao chép kết quả chỉ với một cú nhấp",
    "Chạy trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Xóa các dòng trùng lặp">
        <P>
          Dán danh sách của bạn vào <strong>Văn bản đầu vào (mỗi mục một dòng)</strong> rồi nhấn{" "}
          <strong>Xóa trùng lặp</strong>. Mỗi dòng là một mục. Công cụ đi qua các dòng từ trên
          xuống dưới, giữ một dòng ở lần đầu tiên gặp nó và bỏ mọi bản sao về sau. Không có gì được
          sắp xếp, nên kết quả giữ nguyên thứ tự của danh sách gốc.
        </P>
        <P>
          Phía trên kết quả bạn nhận được ba con số: <strong>Dòng gốc</strong>,{" "}
          <strong>Dòng riêng biệt</strong> và <strong>Số trùng lặp đã xóa</strong>. Danh sách đã
          làm sạch xuất hiện trong <strong>Kết quả (Đã xóa trùng lặp)</strong> kèm nút sao chép.{" "}
          <strong>Đặt lại</strong> xóa cả hai trường.
        </P>
        <Pre label="Đầu vào">{`
apple
banana
Apple
cherry
banana
apple
`}</Pre>
        <Pre label="Kết quả (mặc định, không phân biệt chữ hoa/thường)">{`
apple
banana
cherry
`}</Pre>
        <P>
          Ở đây các con số là 6 dòng gốc, 3 dòng riêng biệt và 3 trùng lặp đã xóa. Lưu ý rằng{" "}
          <C>Apple</C> ở dòng 3 bị bỏ vì <C>apple</C> xuất hiện trước: khi hai dòng chỉ khác nhau
          ở chữ hoa chữ thường, cách viết của dòng đầu tiên sẽ thắng.
        </P>
      </Section>

      <Section title="Phân biệt chữ hoa/thường hay không">
        <P>
          Theo mặc định, phép so sánh bỏ qua chữ hoa chữ thường, nên <C>Apple</C>, <C>apple</C> và{" "}
          <C>APPLE</C> được tính là cùng một mục. Đánh dấu <strong>Phân biệt chữ hoa/thường</strong>{" "}
          để coi chúng là các dòng khác nhau. Thay đổi tùy chọn sẽ xóa kết quả hiện tại, nên hãy
          nhấn nút lại sau đó.
        </P>
        <Table
          caption="Cùng một đầu vào khi có và không có Phân biệt chữ hoa/thường"
          head={["Chế độ", "Kết quả", "Gốc", "Riêng biệt", "Đã xóa"]}
          rows={[
            ["Mặc định", <C key="o">apple, banana, cherry</C>, "6", "3", "3"],
            ["Phân biệt chữ hoa/thường", <C key="o">apple, banana, Apple, cherry</C>, "6", "4", "2"],
          ]}
        />
        <P>
          Việc bỏ qua chữ hoa chữ thường dùng{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/toLowerCase">
            toLowerCase()
          </Ext>{" "}
          của JavaScript trên mỗi dòng trước khi so sánh. Đó là một ánh xạ chữ thường đơn giản,
          không phải case folding Unicode đầy đủ, nên một vài cặp mà người đọc coi là như nhau vẫn
          được tách riêng: <C>Straße</C> và <C>STRASSE</C> là hai dòng khác nhau, và chữ Thổ Nhĩ Kỳ{" "}
          <C>İstanbul</C> với <C>istanbul</C> cũng vậy.
        </P>
      </Section>

      <Section title="Thế nào được tính là trùng lặp">
        <P>
          Ngoài tùy chọn chữ hoa/thường, hai dòng phải khớp nhau từng ký tự. Điều gây bất ngờ
          thường gặp nhất là khoảng trắng:
        </P>
        <List>
          <Item>
            <strong>Khoảng trắng ở đầu và cuối đều được tính.</strong> <C>apple</C>,{" "}
            <C>{"apple "}</C> (có khoảng trắng ở cuối) và <C>{" apple"}</C> (có khoảng trắng ở đầu)
            là ba dòng khác nhau, nên không có gì bị xóa. Hãy làm sạch danh sách bằng{" "}
            <ToolLink id="whitespace-remover" locale="vi">
              trình loại bỏ khoảng trắng
            </ToolLink>{" "}
            trước và nhấn Cắt bỏ dòng, rồi mới xóa trùng lặp.
          </Item>
          <Item>
            <strong>Dòng trống cũng là dòng.</strong> Dòng trống đầu tiên được giữ lại và các dòng
            trống về sau bị xóa như mọi lần lặp khác. Đầu vào <C>a</C>, trống, <C>b</C>, trống,{" "}
            <C>c</C> cho ra <C>a</C>, trống, <C>b</C>, <C>c</C>: 5 dòng gốc, 4 dòng riêng biệt, 1
            dòng bị xóa.
          </Item>
          <Item>
            <strong>Chỉ so sánh nguyên cả dòng.</strong> Dấu phẩy, tab và các dấu phân cách khác
            bên trong một dòng là một phần của dòng đó. Để loại trùng lặp trong một danh sách phân
            tách bằng dấu phẩy, trước tiên hãy đặt mỗi mục trên một dòng.
          </Item>
        </List>
      </Section>

      <Section title="Làm điều tương tự trong code">
        <P>
          Khi danh sách nằm trong một file hoặc một script, các cách sau giữ lần xuất hiện đầu tiên
          và thứ tự ban đầu, giống như công cụ này:
        </P>
        <Pre label="JavaScript / TypeScript">{`
const unique = [...new Set(text.split("\\n"))].join("\\n");
`}</Pre>
        <Pre label="Shell (awk)">{`
awk '!seen[$0]++' list.txt            # case-sensitive
awk '!seen[tolower($0)]++' list.txt   # ignore case
`}</Pre>
        <P>
          <C>sort -u</C> cũng xóa trùng lặp, nhưng nó đồng thời sắp xếp các dòng, còn <C>uniq</C>{" "}
          khi dùng riêng chỉ xóa những lần lặp nằm liền kề nhau.
        </P>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Các dòng được so sánh trong trình duyệt của bạn. Công cụ không gửi yêu cầu mạng nào chứa
          văn bản của bạn và không lưu trữ nó, nên rất phù hợp với danh sách email, danh sách địa
          chỉ ví hay các dòng log mà bạn không muốn tải lên.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            <ToolLink id="line-sorter" locale="vi">
              Sắp xếp các dòng
            </ToolLink>{" "}
            từ A đến Z hoặc từ Z đến A sau khi danh sách đã không còn trùng lặp.
          </Item>
          <Item>
            <ToolLink id="list-comparer" locale="vi">
              So sánh hai danh sách
            </ToolLink>{" "}
            để tìm các mục có trong danh sách này nhưng không có trong danh sách kia.
          </Item>
          <Item>
            <ToolLink id="word-frequency" locale="vi">
              Đếm tần suất từ
            </ToolLink>{" "}
            khi bạn muốn biết mỗi mục lặp lại bao nhiêu lần, chứ không chỉ xóa các lần lặp.
          </Item>
          <Item>
            <ToolLink id="text-comparer" locale="vi">
              So sánh hai văn bản
            </ToolLink>{" "}
            theo từng dòng để xem những gì đã thay đổi.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để xóa các dòng trùng lặp khỏi một danh sách?",
      answer:
        "Dán danh sách với mỗi mục một dòng rồi nhấn Xóa trùng lặp. Công cụ giữ lần xuất hiện đầu tiên của mỗi dòng, xóa các bản sao về sau và giữ nguyên thứ tự ban đầu.",
    },
    {
      question: "Phép so sánh có phân biệt chữ hoa/thường không?",
      answer:
        "Mặc định thì không: Apple và apple được tính là cùng một dòng, và cách viết đầu tiên được giữ lại. Đánh dấu Phân biệt chữ hoa/thường để coi các dòng chỉ khác nhau ở chữ hoa chữ thường là các mục khác nhau.",
    },
    {
      question: "Tại sao một số dòng trùng lặp không bị xóa?",
      answer:
        "Các dòng phải khớp nhau từng ký tự, nên một khoảng trắng ở cuối hoặc ở đầu sẽ khiến hai dòng khác nhau. Hãy cắt bỏ khoảng trắng của các dòng bằng trình loại bỏ khoảng trắng trước, rồi xóa trùng lặp lại.",
    },
    {
      question: "Việc xóa trùng lặp có làm thay đổi thứ tự các dòng không?",
      answer:
        "Không. Các dòng giữ nguyên thứ tự ban đầu và chỉ những lần lặp về sau bị xóa. Hãy sắp xếp kết quả riêng nếu bạn cần nó được sắp xếp.",
    },
  ],
};
