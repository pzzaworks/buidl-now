import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every verdict, slot and message below is asserted in
// src/tools/__tests__/delegatecall-analyzer-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình phân tích xung đột storage của delegatecall",
  features: [
    "Gán slot và offset cho biến trạng thái theo quy tắc đóng gói của Solidity",
    "Tính kích thước của mapping, mảng, struct, enum, string và kiểu contract",
    "Bỏ qua biến constant, immutable và transient, vốn không dùng slot nào",
    "Đánh dấu các biến khác nhau của proxy và implementation dùng chung storage",
    "Đánh dấu kiểu không khớp giữa các biến ở cùng vị trí",
    "Phát hiện mảng __gap và báo số slot nó dành sẵn",
    "Kết luận An toàn, Cảnh báo hoặc Nguy hiểm kèm khuyến nghị",
    "Chạy ngay trong trình duyệt",
  ],
  body: (
    <>
      <Section title="Kiểm tra xung đột slot giữa proxy và implementation">
        <P>
          Dán các biến trạng thái của proxy vào <strong>Mã nguồn hợp đồng proxy (hoặc
          ABI)</strong> và của implementation vào{" "}
          <strong>Mã nguồn hợp đồng implementation (hoặc ABI)</strong>, rồi nhấn{" "}
          <strong>Phân tích bố cục storage</strong>. Kết quả hiển thị{" "}
          <strong>Điểm an toàn</strong>, các xung đột tìm được, phần{" "}
          <strong>So sánh bố cục storage</strong> với slot, offset và kích thước của mọi biến mà
          công cụ nhận diện được, cùng một danh sách khuyến nghị.
        </P>
        <P>
          Phân tích là một trình phân tích cú pháp văn bản chạy trong trình duyệt. Mã nguồn không
          được biên dịch, không bị gửi đi đâu và không được lưu trữ.
        </P>
      </Section>

      <Section title="Vì sao delegatecall dùng chung storage">
        <P>
          <C>delegatecall</C> chạy mã của một hợp đồng khác trên storage của bên gọi, với{" "}
          <C>msg.sender</C> và <C>msg.value</C> của bên gọi. Proxy dùng nó để chạy mã của
          implementation trên chính trạng thái của proxy. Storage được định địa chỉ theo số slot,
          không theo tên biến: biến đầu tiên của implementation nằm ở slot 0 của proxy, bất kể
          proxy tự giữ gì ở đó. Các{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            quy tắc bố cục storage của Solidity
          </Ext>{" "}
          quyết định mỗi biến nhận slot nào.
        </P>
        <P>
          Các proxy đời đầu khai báo địa chỉ implementation như một biến thông thường, nên nó nằm
          ở slot 0 và bị implementation ghi đè. Đây là trường hợp mà công cụ kiểm tra:
        </P>
        <Pre label="Đầu vào">{`
contract Proxy {
    address private _implementation;
    address private _owner;
}

contract Implementation {
    uint256 private _value;
    address private _admin;
}
`}</Pre>
        <Pre label="Kết quả">{`
Safety Score: Dangerous
Storage Conflicts (3)
Slot 0  high    Storage collision at slot 0: _implementation (proxy) conflicts with _value (implementation)
Slot 1  high    Storage collision at slot 1: _owner (proxy) conflicts with _admin (implementation)
Slot 0  medium  Type mismatch at slot 0: _implementation (address) vs _value (uint256)
`}</Pre>
        <P>
          <Ext href="https://eips.ethereum.org/EIPS/eip-1967">EIP-1967</Ext> khắc phục điều này
          bằng cách chuyển dữ liệu riêng của proxy sang các slot giả ngẫu nhiên nằm xa slot 0.
          Một proxy EIP-1967 tiêu chuẩn không khai báo biến trạng thái thông thường nào, nên ô
          proxy có thể là một <C>contract Proxy {"{}"}</C> rỗng. Khi đó một implementation có{" "}
          <C>uint256 public total;</C> và <C>uint256[50] private __gap;</C> sẽ nhận{" "}
          <strong>An toàn</strong> và &quot;Đã phát hiện storage gap: 50 slot được dành cho các
          biến trong tương lai&quot;.
        </P>
      </Section>

      <Section title="Kết luận được đưa ra như thế nào">
        <Table
          caption="Điều kiện ứng với từng Điểm an toàn"
          head={["Điểm an toàn", "Khi nào"]}
          rows={[
            ["Nguy hiểm", "Một biến của proxy và một biến khác của implementation dùng chung các byte storage (cao)"],
            ["Cảnh báo", "Chỉ có kiểu không khớp giữa các biến ở cùng vị trí (trung bình)"],
            ["An toàn", "Không có xung đột"],
          ]}
        />
        <P>
          Cùng một biến được khai báo ở cả hai phía, với cùng tên và kiểu tại cùng slot và
          offset, là storage dùng chung chứ không phải xung đột, nên hai bố cục giống hệt nhau là{" "}
          <strong>An toàn</strong>. Thiếu <C>__gap</C> không làm thay đổi kết luận; nó chỉ thêm
          khuyến nghị nên bổ sung một gap.
        </P>
      </Section>

      <Section title="Slot được gán như thế nào">
        <P>
          Công cụ đọc các biến trạng thái của những hợp đồng bạn dán vào, theo thứ tự, và tuân
          theo các{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/internals/layout_in_storage.html">
            quy tắc bố cục storage của Solidity
          </Ext>
          . Khai báo có hay không có từ khóa visibility đều được tính; biến cục bộ trong hàm,
          comment và nội dung chuỗi thì không.
        </P>
        <List>
          <Item>
            Các kiểu giá trị được đóng gói theo thứ tự khai báo: <C>bool</C> và enum chiếm 1
            byte, <C>address</C> và kiểu contract hoặc interface chiếm 20, <C>uintN</C> chiếm N/8,{" "}
            <C>bytesN</C> chiếm N, còn kiểu giá trị do người dùng định nghĩa chiếm bằng kích thước
            kiểu gốc của nó. Một biến không vừa phần còn lại của slot hiện tại sẽ bắt đầu ở slot
            kế tiếp, nên <C>uint128 a; uint128 b;</C> dùng chung slot 0 ở offset 0 và 16.
          </Item>
          <Item>
            Mapping, mảng động, <C>string</C> và <C>bytes</C> chiếm trọn một slot.
          </Item>
          <Item>
            Struct và mảng kích thước cố định bắt đầu ở slot mới và chiếm nguyên các slot, và biến
            đứng sau chúng cũng bắt đầu ở slot mới. Vì vậy một <C>uint256[49] private __gap</C>{" "}
            đặt sau <C>bool public paused;</C> ở slot 2 sẽ bắt đầu ở slot 3 và báo &quot;Đã phát
            hiện storage gap: 49 slot được dành cho các biến trong tương lai&quot;.
          </Item>
          <Item>
            Biến <C>constant</C>, <C>immutable</C> và <C>transient</C> không chiếm slot storage
            nào và được loại khỏi danh sách.
          </Item>
        </List>
        <P>
          Với những khai báo mà công cụ nhận diện được, slot khớp với bố cục mà solc báo. Hãy dán
          định nghĩa struct, enum và <C>type ... is ...</C> cùng với các biến để biết kích thước
          của chúng; một tên kiểu không được định nghĩa trong phần dán sẽ được coi là kiểu
          contract hoặc interface (20 byte). Hãy dán các hợp đồng cơ sở trước, theo thứ tự kế
          thừa, vì công cụ không đi theo các import.
        </P>
        <P>
          Một khai báo không xác định được kích thước, chẳng hạn struct từ một thư viện như{" "}
          <C>Checkpoints.Trace224 private _history;</C>, biến kiểu hàm hoặc mảng có độ dài không
          phải là số hay hằng số từ phần dán, sẽ được liệt kê dưới bố cục là &quot;Chưa xếp được:
          _history. Kích thước của chúng không xác định ở đây, nên các slot phía sau có thể
          sai.&quot; ABI không chứa thông tin storage, nên dán ABI sẽ cho &quot;Không có biến
          storage&quot; ở phía đó.
        </P>
        <P>
          Để có bố cục chính xác tuyệt đối, hãy hỏi trình biên dịch:{" "}
          <C>forge inspect MyContract storageLayout</C> với Foundry, hoặc output selection{" "}
          <C>storageLayout</C> của solc, sẽ liệt kê mọi biến kèm slot, offset và kiểu.
        </P>
      </Section>

      <Section title="Nâng cấp giữa các phiên bản implementation">
        <P>
          Bạn cũng có thể dán một phiên bản implementation vào ô proxy và phiên bản kế tiếp vào ô
          implementation. Các biến giữ nguyên vị trí là storage dùng chung, nên các bố cục giống
          hệt nhau là <strong>An toàn</strong>. Một biến được chèn trước các biến hiện có sẽ đẩy
          chúng lệch đi: khi thêm <C>uint256 public fee;</C> phía trên{" "}
          <C>address public owner;</C> và <C>uint256 public total;</C>, công cụ báo{" "}
          <strong>Nguy hiểm</strong> với &quot;Xung đột storage tại slot 0: owner (proxy) xung đột
          với fee (implementation)&quot;. Một biến bị đổi tên ở cùng vị trí cũng bị báo là xung
          đột, nên hãy tự kiểm tra những trường hợp đó.
        </P>
        <P>Khi nâng cấp, các quy tắc là:</P>
        <List>
          <Item>giữ mọi biến hiện có theo đúng thứ tự và đúng kiểu;</Item>
          <Item>chỉ thêm biến mới sau các biến hiện có, hoặc lấy chỗ từ gap;</Item>
          <Item>
            khi thêm một biến, hãy thu nhỏ <C>__gap</C> đúng bằng số slot biến đó dùng để các
            biến phía sau giữ nguyên slot.
          </Item>
        </List>
        <P>
          <Ext href="https://docs.openzeppelin.com/upgrades-plugins/writing-upgradeable">
            Hướng dẫn viết hợp đồng có thể nâng cấp
          </Ext>{" "}
          của OpenZeppelin giải thích các quy tắc này, và các upgrades plugin của họ so sánh bố
          cục đã biên dịch giữa các phiên bản. Các hợp đồng mới hơn thường tránh hẳn bố cục theo
          thứ tự bằng namespaced storage theo{" "}
          <Ext href="https://eips.ethereum.org/EIPS/eip-7201">ERC-7201</Ext>. Để tính một biến
          hoặc một phần tử mapping cụ thể nằm ở đâu, hãy dùng{" "}
          <ToolLink id="contract-storage-slot" locale="vi">công cụ tính storage slot</ToolLink>.
          Để xem một proxy đã triển khai đang trỏ tới implementation nào, hãy dùng{" "}
          <ToolLink id="proxy-implementation-checker" locale="vi">
            công cụ kiểm tra implementation của proxy
          </ToolLink>
          , và{" "}
          <ToolLink id="bytecode-differ" locale="vi">so sánh bytecode</ToolLink> của implementation
          cũ và mới sau khi nâng cấp.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Xung đột storage trong hợp đồng proxy là gì?",
      answer:
        "Proxy chạy mã của implementation bằng delegatecall, nên cả hai cùng dùng storage của proxy. Nếu proxy giữ biến riêng ở một slot mà implementation cũng dùng, thao tác ghi của bên này sẽ ghi đè bên kia. EIP-1967 tránh điều này bằng cách giữ dữ liệu proxy ở các slot giả ngẫu nhiên.",
    },
    {
      question: "Trình phân tích delegatecall kiểm tra những gì?",
      answer:
        "Nó đọc các biến trạng thái của cả hai mã nguồn được dán vào, gán slot và offset theo quy tắc bố cục của Solidity, rồi báo các biến khác nhau dùng chung storage, kiểu không khớp ở cùng vị trí, và implementation có mảng __gap hay không.",
    },
    {
      question: "Tôi có thể dùng nó để so sánh hai phiên bản implementation không?",
      answer:
        "Có, như một bước kiểm tra ban đầu. Dán phiên bản cũ vào ô proxy và phiên bản mới vào ô implementation: các biến giữ nguyên tên, kiểu và vị trí là storage dùng chung và không bị đánh dấu, còn biến được chèn thêm hoặc đổi thứ tự sẽ hiện ra là xung đột. Biến bị đổi tên cũng bị đánh dấu, và các hợp đồng được kế thừa phải được dán vào, nên hãy xác nhận lại bằng forge inspect hoặc các upgrades plugin của OpenZeppelin.",
    },
    {
      question: "Tại sao một số biến của tôi không có trong kết quả?",
      answer:
        "Biến constant, immutable và transient không dùng slot storage nào, nên chúng được cố ý loại ra. Các khai báo không rõ kích thước, chẳng hạn struct từ một thư viện, được liệt kê là chưa xếp được. Công cụ không đi theo các hợp đồng được kế thừa, nên hãy dán các hợp đồng cơ sở trước.",
    },
    {
      question: "Storage gap là gì?",
      answer:
        "Là một mảng kích thước cố định như uint256[50] private __gap ở cuối một hợp đồng cơ sở. Nó dành sẵn các slot để phiên bản sau có thể thêm biến mà không làm lệch storage của các hợp đồng kế thừa từ nó; bạn thu nhỏ gap đúng bằng số slot bạn thêm vào.",
    },
  ],
};
