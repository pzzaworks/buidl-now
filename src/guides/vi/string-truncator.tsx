import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every truncated string and length below is asserted in
// src/tools/__tests__/string-truncator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình cắt chuỗi: rút gọn văn bản bằng dấu ba chấm",
  features: [
    "Cắt văn bản theo độ dài tối đa, đã tính cả dấu ba chấm",
    "Dấu ba chấm ở cuối, ở giữa hoặc ở đầu",
    "Tùy chọn tôn trọng ranh giới từ, để từ không bị cắt làm đôi",
    "Ký tự dấu ba chấm tùy chỉnh, chẳng hạn …",
    "Hiển thị trực tiếp độ dài đầu vào và kết quả, mỗi emoji tính là một ký tự",
    "Sao chép kết quả chỉ với một cú nhấp",
  ],
  body: (
    <>
      <Section title="Cắt ngắn một chuỗi">
        <P>
          Dán văn bản vào <strong>Văn bản đầu vào</strong> và đặt <strong>Độ dài tối đa</strong>{" "}
          (mặc định là 50). Kết quả hiện trong <strong>Văn bản đã cắt ngắn</strong> ngay khi bạn
          gõ, và một dòng phía trên các tùy chọn hiển thị độ dài đầu vào và độ dài kết quả tính
          theo ký tự. Văn bản vốn đã vừa giới hạn được trả về nguyên vẹn.
        </P>
        <P>Các cài đặt khác:</P>
        <List>
          <Item>
            <strong>Ký tự dấu ba chấm</strong>: thứ đánh dấu chỗ cắt, mặc định là <C>...</C>. Bạn
            có thể dùng ký tự đơn <C>…</C> (U+2026) để tiết kiệm hai ký tự, hoặc bất kỳ dấu đánh
            dấu nào khác. Ô để trống sẽ quay về <C>...</C>.
          </Item>
          <Item>
            <strong>Vị trí dấu ba chấm</strong>: <strong>Cuối</strong> giữ phần đầu,{" "}
            <strong>Đầu</strong> giữ phần cuối, còn <strong>Giữa</strong> giữ cả hai đầu.
          </Item>
          <Item>
            <strong>Tôn trọng ranh giới từ (tránh cắt giữa từ)</strong>, bật theo mặc định, dời
            chỗ cắt về một dấu cách để không từ nào bị tách đôi.
          </Item>
        </List>
        <P>
          Dấu ba chấm được tính vào giới hạn, nên Độ dài tối đa 20 luôn cho ra tối đa 20 ký tự, kể
          cả dấu đánh dấu. <strong>Đặt lại</strong> xóa văn bản và khôi phục mọi giá trị mặc định.
        </P>
      </Section>

      <Section title="So sánh Cuối, Giữa và Đầu">
        <P>
          Tất cả các hàng dưới đây rút gọn <C>The quick brown fox jumps over the lazy dog</C> (43
          ký tự) về Độ dài tối đa 20 với <C>...</C> mặc định:
        </P>
        <Table
          caption="Kết quả cắt ngắn theo vị trí và cài đặt ranh giới từ"
          head={["Vị trí", "Ranh giới từ", "Kết quả", "Độ dài"]}
          rows={[
            ["Cuối", "Bật", <C key="r">The quick brown...</C>, "18"],
            ["Cuối", "Tắt", <C key="r">The quick brown f...</C>, "20"],
            ["Giữa", "Bật hoặc tắt", <C key="r">The quick...lazy dog</C>, "20"],
            ["Đầu", "Bật", <C key="r">...the lazy dog</C>, "15"],
            ["Đầu", "Tắt", <C key="r">...over the lazy dog</C>, "20"],
          ]}
        />
        <P>
          Khi bật ranh giới từ, kết quả có thể ngắn hơn giới hạn: công cụ chấp nhận bỏ vài ký tự
          thay vì để <C>f...</C> lơ lửng. Nó chỉ dời chỗ cắt khi có một dấu cách ở đủ gần. Ở vị
          trí Cuối, dấu cách cuối cùng phải nằm sau 30% đầu tiên của giới hạn; nếu không, từ sẽ bị
          cắt đúng tại chỗ giới hạn, nên một từ hay URL rất dài vẫn bị cắt ngắn.
        </P>
        <P>
          Với <C>…</C> làm dấu ba chấm, kết quả Cuối trở thành <C>The quick brown…</C>, dài 16 ký
          tự.
        </P>
      </Section>

      <Section title="Khi nào dùng từng vị trí">
        <List>
          <Item>
            <strong>Cuối</strong> cho tiêu đề, bản xem trước, meta description và ô bảng, nơi phần
            đầu mang ý nghĩa.
          </Item>
          <Item>
            <strong>Giữa</strong> cho các định danh mà cả hai đầu đều quan trọng, chẳng hạn đường
            dẫn tệp, hash giao dịch và địa chỉ ví.
          </Item>
          <Item>
            <strong>Đầu</strong> cho các giá trị mà phần cuối quan trọng nhất, chẳng hạn đuôi của
            một đường dẫn dài hay một dòng log.
          </Item>
        </List>
        <P>
          Một địa chỉ Ethereum 42 ký tự được rút gọn ở giữa còn 13 ký tự sẽ giữ tiền tố <C>0x</C>{" "}
          cùng ba ký tự tiếp theo, và năm ký tự cuối:
        </P>
        <Pre label="Địa chỉ, sau đó Giữa với Độ dài tối đa 13">{`
0x71C7656EC7ab88b098defB751B7401B5f6d8976F
0x71C...8976F
`}</Pre>
        <P>
          Khi hiển thị một địa chỉ đã rút gọn, hãy giữ giá trị đầy đủ để có thể sao chép, và so
          sánh nhiều hơn những ký tự nhìn thấy trước khi gửi tiền. Các địa chỉ giả mạo trông giống
          nhau được tạo ra để khớp vài ký tự đầu và cuối.
        </P>
      </Section>

      <Section title="Trường hợp đặc biệt">
        <List>
          <Item>
            <strong>Emoji và chữ có dấu được tính là một ký tự.</strong> Độ dài được tính theo ký
            tự như bạn nhìn thấy (grapheme cluster, được xác định bằng{" "}
            <Ext href="https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter">
              Intl.Segmenter
            </Ext>
            ), không phải theo đơn vị mã UTF-16, nên <C>Hi 😀😀😀 there</C> hiển thị là 12 ký tự,
            và chỗ cắt không bao giờ rơi vào giữa một emoji. Với Độ dài tối đa 7, vị trí Cuối và
            tắt ranh giới từ, nó trở thành <C>Hi 😀...</C>. Một emoji gia đình như <C>👨‍👩‍👧</C>,
            được ghép từ nhiều code point, cũng được tính là một và được giữ hoặc bỏ nguyên khối:{" "}
            <C>👨‍👩‍👧 family photo</C> với Độ dài tối đa 6 cho ra <C>👨‍👩‍👧 f...</C>.
          </Item>
          <Item>
            <strong>Kết quả không bao giờ vượt quá Độ dài tối đa.</strong> Khi giới hạn không dài
            hơn dấu ba chấm, không còn chỗ cho văn bản, nên chính dấu ba chấm bị cắt theo giới
            hạn, giống như CSS <C>text-overflow</C>: Độ dài tối đa 2 cho ra <C>..</C> và 3 cho ra{" "}
            <C>...</C>. Ở chế độ Giữa, ký tự lẻ được dành cho phần đầu, nên Độ dài tối đa 4 cho ra{" "}
            <C>T...</C> và 5 cho ra <C>T...g</C>.
          </Item>
          <Item>
            <strong>0 hoặc Độ dài tối đa để trống nghĩa là 50.</strong> Ô này quay về giá trị mặc
            định thay vì tạo ra một chuỗi rỗng.
          </Item>
          <Item>
            <strong>Giới hạn theo byte thì khác.</strong> Cột cơ sở dữ liệu, đoạn SMS và một số API
            giới hạn theo byte, không phải theo ký tự. Trong UTF-8, chữ có dấu chiếm 2 byte và
            emoji chiếm 4, nên một chuỗi 50 ký tự có thể vượt xa 50 byte.
          </Item>
        </List>
      </Section>

      <Section title="Cắt ngắn trong code và CSS">
        <P>Nếu chỉ để hiển thị, CSS có thể thêm dấu ba chấm mà không thay đổi văn bản:</P>
        <Pre label="CSS (một dòng)">{`
.title {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
`}</Pre>
        <P>
          Xem{" "}
          <Ext href="https://developer.mozilla.org/en-US/docs/Web/CSS/text-overflow">
            text-overflow trên MDN
          </Ext>
          . Hãy cắt ngắn chính chuỗi khi giới hạn là một phần của dữ liệu, ví dụ tiêu đề trang,
          thông báo hay một trường có độ dài tối đa.
        </P>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Việc cắt ngắn chạy trong trình duyệt của bạn ngay khi bạn gõ. Công cụ không gửi đi và
          không lưu trữ văn bản của bạn.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            <ToolLink id="text-analyzer" locale="vi">
              Đếm ký tự, từ và dòng
            </ToolLink>{" "}
            trước khi chọn giới hạn.
          </Item>
          <Item>
            <ToolLink id="slug-generator" locale="vi">
              Tạo slug URL
            </ToolLink>{" "}
            từ một tiêu đề.
          </Item>
          <Item>
            <ToolLink id="whitespace-remover" locale="vi">
              Gộp khoảng trắng thừa
            </ToolLink>{" "}
            trước, để dấu cách không chiếm hết giới hạn.
          </Item>
          <Item>
            <ToolLink id="address-checksum" locale="vi">
              Kiểm tra checksum địa chỉ Ethereum
            </ToolLink>{" "}
            trước khi rút gọn nó để hiển thị.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Dấu ba chấm có được tính vào độ dài tối đa không?",
      answer:
        "Có. Với Độ dài tối đa 20 và dấu ba chấm mặc định gồm ba dấu chấm, tối đa 17 ký tự văn bản được giữ lại, nên kết quả không bao giờ dài hơn 20 ký tự. Nếu giới hạn không lớn hơn dấu ba chấm, chính dấu ba chấm sẽ được rút ngắn cho vừa.",
    },
    {
      question: "Làm thế nào để cắt ngắn mà không cắt đôi từ?",
      answer:
        "Giữ bật Tôn trọng ranh giới từ. Chỗ cắt lùi về dấu cách gần nhất, nên kết quả có thể ngắn hơn giới hạn vài ký tự. The quick brown fox jumps over the lazy dog ở 20 ký tự trở thành The quick brown... thay vì The quick brown f...",
    },
    {
      question: "Làm thế nào để rút gọn địa chỉ ví hoặc hash ở giữa?",
      answer:
        "Chọn Giữa làm vị trí dấu ba chấm và đặt độ dài bạn muốn. Một địa chỉ Ethereum với Độ dài tối đa 13 trở thành năm ký tự đầu và năm ký tự cuối với ... ở giữa, ví dụ 0x71C...8976F.",
    },
    {
      question: "Emoji và chữ có dấu được tính như thế nào?",
      answer:
        "Mỗi cái tính là một ký tự. Công cụ đếm grapheme cluster, tức các ký tự bạn nhìn thấy, nên một emoji, một lá cờ hay một chữ cái có dấu kết hợp được tính một lần và không bao giờ bị cắt đôi. Thuộc tính length của String trong JavaScript thì đếm đơn vị mã UTF-16 và cho ra con số lớn hơn với emoji.",
    },
  ],
};
