import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Section, Table, ToolLink } from "@/guides/blocks";

// Every conversion below is asserted in src/tools/__tests__/case-converter-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình chuyển đổi kiểu chữ: camelCase, snake_case, kebab-case và hơn thế nữa",
  features: [
    "Tám kiểu chữ cùng lúc: CHỮ HOA, chữ thường, Viết Hoa Đầu Từ, camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE",
    "Tách từ theo khoảng trắng, dấu gạch dưới, dấu gạch nối, ranh giới camelCase và từ viết tắt",
    "Chuyển đổi đầu vào nhiều dòng theo từng dòng",
    "Chuyển đổi trực tiếp ngay khi bạn gõ",
    "Sao chép từng kết quả chỉ với một cú nhấp",
    "Chạy trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Chuyển văn bản sang bất kỳ kiểu chữ nào">
        <P>
          Gõ hoặc dán vào <strong>Văn bản nhập</strong> và cả tám kết quả dưới{" "}
          <strong>Các dạng chuyển đổi</strong> sẽ cập nhật ngay khi bạn gõ. Mỗi kết quả có nút sao
          chép riêng, nên bạn có thể lấy đúng cái mình cần mà không phải chọn chế độ trước.
        </P>
        <Table
          caption="Tất cả các dạng chuyển đổi của user profile data"
          head={["Kiểu", "Kết quả cho user profile data", "Thường dùng cho"]}
          rows={[
            ["CHỮ HOA", <C key="r">USER PROFILE DATA</C>, "Tiêu đề, nhãn"],
            ["chữ thường", <C key="r">user profile data</C>, "Chuẩn hóa văn bản trước khi so sánh"],
            ["Viết Hoa Đầu Từ", <C key="r">User Profile Data</C>, "Tiêu đề, mục menu"],
            ["camelCase", <C key="r">userProfileData</C>, "Biến và hàm trong JavaScript và Solidity"],
            ["PascalCase", <C key="r">UserProfileData</C>, "Class, type, component React, contract Solidity"],
            ["snake_case", <C key="r">user_profile_data</C>, "Python, Rust, cột SQL"],
            ["kebab-case", <C key="r">user-profile-data</C>, "URL, class CSS, tên file, cờ CLI"],
            ["CONSTANT_CASE", <C key="r">USER_PROFILE_DATA</C>, "Hằng số, biến môi trường"],
          ]}
        />
      </Section>

      <Section title="Hai kiểu chuyển đổi">
        <P>
          Ba kết quả đầu tiên chỉ thay đổi chữ hoa chữ thường và giữ nguyên phần còn lại của văn
          bản:
        </P>
        <List>
          <Item>
            <strong>CHỮ HOA</strong> và <strong>chữ thường</strong> thay đổi mọi chữ cái và giữ
            nguyên khoảng trắng, dấu câu và dấu phân cách, nên <C>user_id-v2 field</C> trở thành{" "}
            <C>USER_ID-V2 FIELD</C>.
          </Item>
          <Item>
            <strong>Viết Hoa Đầu Từ</strong> chuyển văn bản thành chữ thường, rồi viết hoa chữ cái
            đầu của mỗi từ được phân tách bằng khoảng trắng, giữ nguyên khoảng cách như cũ. Nó viết
            hoa mọi từ, kể cả những từ ngắn như “of” và “the”, và không tách theo dấu gạch dưới hay
            dấu gạch nối: <C>user_id-v2 field</C> trở thành <C>User_id-v2 Field</C>.
          </Item>
        </List>
        <P>
          Năm kiểu còn lại là kiểu đặt tên định danh. Trước tiên chúng tách văn bản thành các từ,
          rồi nối các từ lại theo quy tắc riêng của từng kiểu. Ranh giới từ được tìm thấy ở khoảng
          trắng, dấu gạch dưới (<C>_</C>), dấu gạch nối (<C>-</C>), ở bất cứ chỗ nào một chữ
          thường hoặc một chữ số đứng trước một chữ hoa, và ở cuối một chuỗi chữ hoa đứng trước một
          từ viết hoa chữ cái đầu. Vì vậy <C>user_id-v2 field</C> trở thành <C>userIdV2Field</C>,{" "}
          <C>user_id_v2_field</C> và <C>user-id-v2-field</C>, còn <C>HELLO_WORLD</C> trở thành{" "}
          <C>helloWorld</C>. Điều đó khiến công cụ rất tiện để đổi tên giữa các ngôn ngữ, ví dụ{" "}
          <C>balanceOf</C> của Solidity sang <C>balance_of</C> theo phong cách Python.
        </P>
      </Section>

      <Section title="Từ viết tắt, số và dấu câu">
        <P>
          Từ viết tắt và số được tách theo cách mà phần lớn các thư viện đặt tên vẫn làm. Một từ
          viết tắt trở thành một từ, nên nó được viết với một chữ hoa duy nhất trong camelCase và
          PascalCase:
        </P>
        <Table
          caption="Cách tách từ viết tắt, số và dấu câu"
          head={["Đầu vào", "camelCase", "snake_case", "Lý do"]}
          rows={[
            [<C key="i">getUserID</C>, <C key="c">getUserId</C>, <C key="s">get_user_id</C>, "Từ viết tắt ở cuối trở thành một từ"],
            [<C key="i">tokenURI</C>, <C key="c">tokenUri</C>, <C key="s">token_uri</C>, "Tương tự: từ viết tắt được viết thường sau chữ cái đầu tiên"],
            [<C key="i">XMLHttpRequest</C>, <C key="c">xmlHttpRequest</C>, <C key="s">xml_http_request</C>, "Một chuỗi chữ hoa kết thúc trước từ viết hoa chữ cái đầu tiếp theo"],
            [<C key="i">parseHTMLString</C>, <C key="c">parseHtmlString</C>, <C key="s">parse_html_string</C>, "Tương tự, với từ viết tắt ở giữa"],
            [<C key="i">ERC20Token</C>, <C key="c">erc20Token</C>, <C key="s">erc20_token</C>, "Một chữ số đứng trước chữ hoa sẽ bắt đầu một từ mới"],
            [<C key="i">tokenId2</C>, <C key="c">tokenId2</C>, <C key="s">token_id2</C>, "Một chữ số sau chữ cái vẫn thuộc cùng một từ"],
            [<C key="i">first.last name</C>, <C key="c">first.lastName</C>, <C key="s">first.last_name</C>, "Dấu chấm không phải dấu phân cách"],
            [<C key="i">don&apos;t stop</C>, <C key="c">don&apos;tStop</C>, <C key="s">don&apos;t_stop</C>, "Dấu nháy đơn được giữ lại"],
          ]}
        />
        <P>
          Dấu chấm và dấu nháy đơn không phải dấu phân cách. Hãy thay chúng bằng khoảng trắng trước
          nếu chúng cần ngắt từ. Viết Hoa Đầu Từ chuyển phần còn lại của mỗi từ thành chữ thường,
          nên <C>getUserID</C> trở thành <C>Getuserid</C> và <C>iPhone 15 pro</C> trở thành{" "}
          <C>Iphone 15 Pro</C>.
        </P>
        <P>
          Chữ cái có dấu vẫn hoạt động, vì công cụ dùng các hàm chuyển đổi kiểu chữ hỗ trợ Unicode
          của JavaScript: <C>café au lait</C> trở thành <C>caféAuLait</C> và <C>CAFÉ_AU_LAIT</C>.
          Ranh giới chữ hoa chữ thường hoạt động với chữ cái thuộc mọi hệ chữ viết, nên{" "}
          <C>étatCivil</C> trở thành <C>état_civil</C>.
        </P>
        <P>
          Đầu vào nhiều dòng được chuyển đổi theo từng dòng, và kết quả giữ nguyên các ngắt dòng,
          nên bạn có thể dán một danh sách tên và chuyển đổi tất cả cùng lúc. Dòng trống vẫn để
          trống. Ba dòng <C>user id</C>, <C>XMLHttpRequest</C> và <C>balanceOf</C> trở thành{" "}
          <C>user_id</C>, <C>xml_http_request</C> và <C>balance_of</C> trong snake_case, vẫn mỗi
          dòng một tên.
        </P>
      </Section>

      <Section title="Quy ước đặt tên theo ngôn ngữ">
        <P>
          Phần lớn các hướng dẫn phong cách quy định kiểu chữ theo loại tên thay vì theo dự án. Hai
          hướng dẫn đáng biết:{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/style-guide.html#naming-conventions">
            hướng dẫn phong cách Solidity
          </Ext>{" "}
          dùng CapWords (PascalCase) cho contract, event và struct, mixedCase (camelCase) cho hàm
          và biến, và UPPER_CASE_WITH_UNDERSCORES cho hằng số.{" "}
          <Ext href="https://peps.python.org/pep-0008/#naming-conventions">PEP 8</Ext> dùng
          snake_case cho hàm và biến Python, và CapWords cho class.
        </P>
      </Section>

      <Section title="Riêng tư theo mặc định">
        <P>
          Mọi phép chuyển đổi đều là thao tác chuỗi trong trình duyệt của bạn. Công cụ không gửi
          yêu cầu mạng nào chứa văn bản của bạn và không lưu trữ nó.
        </P>
      </Section>

      <Section title="Công cụ liên quan">
        <List>
          <Item>
            Tạo một slug an toàn cho URL từ một tiêu đề bằng{" "}
            <ToolLink id="slug-generator" locale="vi">
              trình tạo slug
            </ToolLink>
            .
          </Item>
          <Item>
            Đếm từ và ký tự bằng{" "}
            <ToolLink id="text-analyzer" locale="vi">
              trình phân tích văn bản
            </ToolLink>
            .
          </Item>
          <Item>
            Lấy selector của một hàm Solidity đã đổi tên bằng công cụ{" "}
            <ToolLink id="function-selector" locale="vi">
              function selector
            </ToolLink>
            . Thay đổi kiểu chữ của tên hàm sẽ thay đổi selector của nó.
          </Item>
        </List>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để chuyển camelCase sang snake_case?",
      answer:
        "Dán tên vào Văn bản nhập và sao chép kết quả snake_case. Công cụ ngắt từ ở chỗ một chữ thường đứng trước một chữ hoa, nên balanceOf trở thành balance_of.",
    },
    {
      question: "camelCase và PascalCase khác nhau thế nào?",
      answer:
        "Cả hai đều nối các từ mà không có dấu phân cách và viết hoa chữ cái đầu mỗi từ. camelCase giữ từ đầu tiên viết thường (userProfileData), còn PascalCase viết hoa cả từ đầu (UserProfileData).",
    },
    {
      question: "Các từ viết tắt như XMLHttpRequest được tách thế nào?",
      answer:
        "Một chuỗi chữ hoa là một từ, và nó kết thúc trước chữ hoa cuối cùng khi chữ hoa đó mở đầu một từ viết thường. XMLHttpRequest trở thành xml_http_request trong snake_case và xmlHttpRequest trong camelCase, còn getUserID trở thành get_user_id.",
    },
    {
      question: "Viết Hoa Đầu Từ có theo quy tắc AP hay Chicago không?",
      answer:
        "Không. Nó viết hoa chữ cái đầu của mọi từ được phân tách bằng khoảng trắng, kể cả từ ngắn, và chuyển phần còn lại của mỗi từ thành chữ thường.",
    },
  ],
};
