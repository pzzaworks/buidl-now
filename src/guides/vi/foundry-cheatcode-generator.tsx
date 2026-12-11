import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// Every generated line and message below is asserted in
// src/tools/__tests__/foundry-cheatcode-generator-guide.test.tsx. Signatures are
// checked against forge-std's Vm.sol and StdCheats.sol.

const entryRows = [
  ["Giả mạo", "vm.prank, vm.startPrank, vm.stopPrank, vm.prank with origin", "Đặt msg.sender (và tx.origin) cho lệnh gọi tiếp theo hoặc cho đến khi gọi stopPrank"],
  ["Số dư", "vm.deal, hoax", "Đặt số dư ETH; hoax đồng thời prank"],
  ["Thời gian", "vm.warp, skip, rewind", "Đặt hoặc dịch chuyển block.timestamp"],
  ["Block", "vm.roll, vm.fee, vm.chainId, vm.coinbase", "Đặt block.number, block.basefee, block.chainid, block.coinbase"],
  ["Mock", "vm.mockCall, vm.mockCall with value, vm.clearMockedCalls, vm.expectCall", "Giả lập dữ liệu trả về cho một lệnh gọi, hoặc khẳng định rằng một lệnh gọi sẽ xảy ra"],
].map(([category, entries, purpose]) => [category, <C key="e">{entries}</C>, purpose]);

export const guide: ToolGuide = {
  heading: "Trình tạo cheatcode Foundry",
  features: [
    "Duyệt 17 cheatcode Foundry và helper của forge-std trong năm nhóm",
    "Tìm kiếm theo tên hoặc mô tả",
    "Cú pháp, kiểu tham số và một đoạn code ví dụ cho mỗi mục",
    "Tạo lệnh gọi một dòng từ đối số của riêng bạn, có kiểm tra trường bắt buộc và literal",
    "Sao chép dòng đã tạo hoặc ví dụ chỉ với một cú nhấp",
  ],
  body: (
    <>
      <Section title="Tạo một lệnh gọi cheatcode">
        <P>
          Chọn một nhóm (<strong>Tất cả</strong>, <strong>Giả mạo</strong>,{" "}
          <strong>Số dư</strong>, <strong>Thời gian</strong>, <strong>Block</strong> hoặc{" "}
          <strong>Mock</strong>) hoặc gõ vào <strong>Tìm cheatcode...</strong>, ô này khớp cả tên
          lẫn mô tả, nên tìm <C>timestamp</C> sẽ ra <C>vm.warp</C>, <C>skip</C> và <C>rewind</C>.
          Nhấp vào một mục để xem <strong>Cú pháp</strong>, mỗi tham số một ô nhập và một khối{" "}
          <strong>Ví dụ sử dụng</strong>. Điền các tham số rồi nhấn <strong>Tạo mã</strong>.
        </P>
        <P>
          Trình tạo viết ra hàm cần gọi, các giá trị của bạn theo thứ tự và một <C>);</C> đóng
          lại. Các giá trị được dán nguyên như khi gõ, nên biến Solidity, literal có đơn vị và lệnh
          gọi <C>abi.encode</C> đều dùng được. Mọi trường đều bắt buộc; trường để trống sẽ được
          báo lỗi thay vì tự điền:
        </P>
        <Pre label="Mã đã tạo">{`
msgSender = alice                        ->  vm.prank(alice);
account = alice, newBalance = 100 ether  ->  vm.deal(alice, 100 ether);
(both fields empty)                      ->  Fill in every parameter: account, newBalance
(no parameters)                          ->  vm.stopPrank();
`}</Pre>
        <P>Hai loại literal được viết lại để dòng code biên dịch được:</P>
        <List>
          <Item>
            Một địa chỉ hex trong trường <C>address</C> được thêm checksum EIP-55, vì Solidity từ
            chối literal địa chỉ không có checksum: 40 chữ số hex <C>ab</C> trở thành{" "}
            <C>0xABaBaBaBABabABabAbAbABAbABabababaBaBABaB</C>. Một địa chỉ có cả chữ hoa lẫn chữ
            thường mà checksum không khớp sẽ bị từ chối vì nhiều khả năng là lỗi gõ, và một giá trị{" "}
            <C>0x</C> không đủ 40 chữ số hex cũng bị từ chối.
          </Item>
          <Item>
            Hex <C>0x</C> trong trường <C>bytes</C> trở thành literal chuỗi hex, vì một{" "}
            <C>0x70a08231</C> trần là một con số trong Solidity: <C>0x70A08231</C> được viết thành{" "}
            <C>hex&quot;70a08231&quot;</C>. Số chữ số hex lẻ là một lỗi.
          </Item>
        </List>
        <P>
          Những thứ khác không được kiểm tra, nên một biến viết sai chính tả chỉ báo lỗi khi bạn
          chạy <C>forge build</C>. Hãy để khối Ví dụ sử dụng gần đó để tham khảo ngữ cảnh.
        </P>
      </Section>

      <Section title="17 mục bao gồm những gì">
        <P>
          Cheatcode là các hàm trên instance <C>vm</C> mà contract <C>Test</C> của forge-std cung
          cấp. Foundry chặn các lệnh gọi tới địa chỉ cheatcode và thay đổi EVM dùng để test thay vì
          chạy code. Danh sách đầy đủ có trong{" "}
          <Ext href="https://www.getfoundry.sh/reference/cheatcodes/overview">
            tài liệu tham khảo cheatcode của Foundry
          </Ext>{" "}
          và trong{" "}
          <Ext href="https://github.com/foundry-rs/forge-std/blob/master/src/Vm.sol">Vm.sol</Ext>{" "}
          của forge-std.
        </P>
        <Table
          caption="Các nhóm cheatcode trong trình tạo"
          head={["Nhóm", "Mục", "Chúng làm gì"]}
          rows={entryRows}
        />
        <P>
          <C>vm.prank</C> chỉ có hiệu lực cho đúng một lệnh gọi external; <C>vm.startPrank</C> có
          hiệu lực cho đến khi gọi <C>vm.stopPrank</C>. <C>vm.expectCall</C> phải đứng trước đoạn
          code thực hiện lệnh gọi, và <C>vm.mockCall</C> vẫn còn hiệu lực cho đến khi gọi{" "}
          <C>vm.clearMockedCalls</C> hoặc đến cuối bài test.
        </P>
      </Section>

      <Section title="Cheatcode, overload và helper của forge-std">
        <P>
          Hai mục là overload của cheatcode nằm ngay trên chúng và tạo ra lệnh gọi tới cheatcode
          đó: <strong>vm.prank with origin</strong> viết ra <C>vm.prank(alice, bob);</C> dùng{" "}
          <C>prank(address msgSender, address txOrigin)</C>, và{" "}
          <strong>vm.mockCall with value</strong> viết ra{" "}
          <C>vm.mockCall(address(vault), 1 ether, abi.encodeCall(vault.deposit, ()), abi.encode(true));</C>{" "}
          dùng <C>mockCall(address callee, uint256 msgValue, bytes data, bytes returnData)</C>.
        </P>
        <P>
          <C>skip</C>, <C>rewind</C> và <C>hoax</C> không phải cheatcode mà là helper trong{" "}
          <Ext href="https://github.com/foundry-rs/forge-std/blob/master/src/StdCheats.sol">
            StdCheats
          </Ext>{" "}
          của forge-std, được <C>Test</C> kế thừa, nên trình tạo gọi chúng mà không có tiền tố{" "}
          <C>vm.</C>: <C>skip(1 days);</C>, <C>rewind(3600);</C> và <C>hoax(alice, 10 ether);</C>.
          Đừng tự thêm <C>vm.</C>: <C>vm.hoax</C> không tồn tại, còn <C>vm.skip</C> là một
          cheatcode khác, <C>vm.skip(bool)</C>, dùng để đánh dấu bài test hiện tại là bị bỏ qua.
        </P>
      </Section>

      <Section title="Lỗi thường gặp trong test">
        <List>
          <Item>
            <strong>Prank bị dùng hết quá sớm.</strong> <C>vm.prank</C> áp dụng cho lệnh gọi
            external tiếp theo, kể cả một getter bạn gọi để tạo đối số. Hãy tính đối số trước,
            hoặc dùng <C>vm.startPrank</C>.
          </Item>
          <Item>
            <strong>Sai đơn vị.</strong> <C>vm.deal</C> và <C>vm.fee</C> nhận giá trị tính bằng
            wei. Gõ <C>100 ether</C> hoặc <C>20 gwei</C> vào ô nhập rõ ràng hơn là đếm số 0.
          </Item>
          <Item>
            <strong>Dùng warp thay vì skip.</strong> <C>vm.warp(86400)</C> đặt timestamp thành
            86400, tức gần năm 1970. Để tiến về phía trước từ thời điểm hiện tại, hãy dùng{" "}
            <C>skip(1 days)</C> hoặc <C>vm.warp(block.timestamp + 1 days)</C>. Để tìm một
            timestamp thực, hãy dùng{" "}
            <ToolLink id="block-timestamp-converter" locale="vi">
              bộ chuyển đổi timestamp của block
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Dữ liệu mock không khớp.</strong> <C>vm.mockCall</C> so khớp theo calldata,
            nên hãy tạo nó bằng <C>abi.encodeWithSelector</C> hoặc kiểm tra selector bằng{" "}
            <ToolLink id="function-selector" locale="vi">
              công cụ tính function selector
            </ToolLink>
            . Đối số thô có thể được tạo bằng{" "}
            <ToolLink id="abi-encoder" locale="vi">
              bộ mã hóa ABI
            </ToolLink>
            .
          </Item>
          <Item>
            <strong>Dùng deal cho token.</strong> <C>vm.deal(address, uint256)</C> chỉ đặt ETH.
            Với số dư ERC-20, forge-std có một helper riêng <C>deal(token, to, amount)</C>.
          </Item>
        </List>
      </Section>

      <Section title="Quyền riêng tư">
        <P>
          Trình tạo là một danh sách tĩnh và một bộ ghép chuỗi chạy trong trình duyệt của bạn. Dữ
          liệu bạn nhập không được gửi đi đâu và không có gì gọi tới node hay instance Foundry
          nào.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "vm.prank và vm.startPrank khác nhau thế nào?",
      answer:
        "vm.prank chỉ đặt msg.sender cho lệnh gọi external tiếp theo. vm.startPrank đặt nó cho mọi lệnh gọi cho đến khi gọi vm.stopPrank. Cả hai đều có một overload với địa chỉ thứ hai, đồng thời đặt cả tx.origin.",
    },
    {
      question: "Tại sao vm.skip không biên dịch được trong bài test của tôi?",
      answer:
        "skip(uint256) là một helper của forge-std được kế thừa từ Test và được gọi không có tiền tố vm.. vm.skip là một cheatcode khác, nhận một bool và đánh dấu bài test là bị bỏ qua. Điều tương tự áp dụng cho rewind và hoax, vốn không có phiên bản vm.. Trình tạo viết cả ba mà không có vm.",
    },
    {
      question: "Làm thế nào để đặt cả msg.sender và tx.origin trong Foundry?",
      answer:
        "Gọi vm.prank(sender, origin) cho một lệnh gọi hoặc vm.startPrank(sender, origin) cho nhiều lệnh gọi. Mục 'vm.prank with origin' của trình tạo sinh ra phiên bản cho một lệnh gọi.",
    },
    {
      question: "Làm thế nào để mock một lệnh gọi có gửi ETH?",
      answer:
        "Dùng overload bốn đối số vm.mockCall(address callee, uint256 msgValue, bytes data, bytes returnData). Nó chỉ khớp với các lệnh gọi có đúng giá trị đó. Mục 'vm.mockCall with value' của trình tạo sinh ra lệnh này.",
    },
    {
      question: "Trình tạo có kiểm tra đối số của tôi không?",
      answer:
        "Một phần. Mọi trường đều bắt buộc, địa chỉ hex được thêm checksum (và checksum chữ hoa/thường sai sẽ bị từ chối), còn hex 0x cho tham số bytes trở thành literal hex\"...\". Các giá trị khác được dán nguyên như khi gõ, nên trình biên dịch là thứ đầu tiên kiểm tra tên biến và biểu thức.",
    },
  ],
};
