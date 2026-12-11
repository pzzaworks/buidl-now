import type { ToolGuide } from "@/guides/types";
import {
  C,
  Ext,
  Item,
  List,
  P,
  PageLink,
  Pre,
  Section,
  SubSection,
  Table,
  ToolLink,
} from "@/guides/blocks";

// Every output below is asserted in
// src/tools/__tests__/timelock-transaction-builder-guide.test.tsx, with the clock
// fixed at Unix time 1767225600. The Timelock rules are those of Compound's
// Timelock.sol and OpenZeppelin's TimelockController.sol.

export const guide: ToolGuide = {
  heading: "Trình xây dựng giao dịch Timelock",
  features: [
    "Compound Timelock (queueTransaction) và OpenZeppelin TimelockController (schedule)",
    "Mã hóa ABI lời gọi tới hợp đồng đích từ chữ ký hàm và các tham số cách nhau bằng dấu phẩy",
    "Calldata queue/schedule và execute sẵn sàng gửi tới hợp đồng timelock",
    "ETA với biên an toàn tùy chỉnh, ở dạng Unix timestamp và theo giờ địa phương",
    "Giá trị ETH được đổi sang wei; mọi đầu vào đều được kiểm tra kèm thông báo lỗi rõ ràng",
  ],
  body: (
    <>
      <Section title="Tạo calldata queue và execute cho timelock">
        <P>
          Chọn <strong>Loại timelock</strong>, rồi điền <strong>Địa chỉ hợp đồng đích</strong>{" "}
          (hợp đồng mà timelock sẽ gọi), <strong>Chữ ký hàm</strong> (ví dụ{" "}
          <C>transfer(address,uint256)</C>), <strong>Tham số (phân tách bằng dấu phẩy)</strong>,{" "}
          <strong>Giá trị (ETH)</strong> và độ trễ trong <strong>Độ trễ (Ngày)</strong> và{" "}
          <strong>Độ trễ (Giờ)</strong>, sau đó nhấn <strong>Tạo dữ liệu Timelock</strong>. Công
          cụ hiển thị:
        </P>
        <List>
          <Item>
            <strong>Calldata của hàm</strong>: selector cộng các tham số đã mã hóa ABI, tức lời
            gọi mà timelock sẽ gửi tới hợp đồng đích.
          </Item>
          <Item>
            Các tham số của hàm queue (hoặc schedule) và execute ở dạng JSON, cùng chính các lời
            gọi đó đã mã hóa ABI dưới dạng <strong>Calldata của queueTransaction</strong> và{" "}
            <strong>Calldata của executeTransaction</strong> (hoặc <strong>Calldata của schedule</strong>{" "}
            và <strong>Calldata của execute</strong>). Hãy gửi chúng tới địa chỉ timelock, ví dụ
            từ một Safe hoặc một đề xuất governor.
          </Item>
          <Item>
            Thời điểm thực thi sớm nhất ở dạng Unix timestamp và theo ngôn ngữ cũng như múi giờ
            của trình duyệt.
          </Item>
        </List>
        <P>
          Mọi phép tính đều chạy trong trình duyệt bằng viem và công cụ không gửi yêu cầu mạng
          nào. Nó không kết nối ví và không gửi gì lên chuỗi. Đầu vào không hợp lệ sẽ hiển thị
          một thông báo phía trên kết quả thay cho đầu ra.
        </P>
      </Section>

      <Section title="Cú pháp tham số">
        <P>
          Chữ ký có thể chứa tên tham số và từ khóa <C>function</C> ở đầu;{" "}
          <C>function transfer(address to, uint256 amount)</C> được chuẩn hóa thành{" "}
          <C>transfer(address,uint256)</C> trước khi tính selector. Các tham số cách nhau bằng
          dấu phẩy, theo đúng thứ tự trong chữ ký:
        </P>
        <Table
          head={["Kiểu", "Cách viết", "Ví dụ"]}
          rows={[
            [<C key="t">address</C>, "0x cộng 40 ký tự hex; nếu viết hoa thường lẫn lộn thì phải là checksum hợp lệ", <C key="e">0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC</C>],
            [<C key="t">uint / int</C>, "Thập phân hoặc hex 0x, không có số mũ hay dấu phân cách; được giữ chính xác dưới dạng bigint", <C key="e">1000000</C>],
            [<C key="t">bool</C>, <><C>true</C> hoặc <C>false</C></>, <C key="e">true</C>],
            [<C key="t">bytes / bytesN</C>, "Hex 0x, độ dài chẵn; bytesN phải đúng N byte", <C key="e">0xa9059cbb</C>],
            [<C key="t">string</C>, "Văn bản thường, hoặc đặt trong dấu ngoặc kép khi có chứa dấu phẩy", <C key="e">&quot;a, b&quot;</C>],
            [<C key="t">T[]</C>, "Ngoặc vuông", <C key="e">[1, 2, 3]</C>],
            [<C key="t">tuple</C>, "Ngoặc tròn", <C key="e">(255, true)</C>],
          ]}
        />
        <P>
          <strong>Giá trị (ETH)</strong> là một số thập phân thường như <C>0.5</C>, được đổi sang
          wei (<C>500000000000000000</C>); <C>1,5</C>, <C>1e3</C>, số âm và số có hơn 18 chữ số
          thập phân đều bị từ chối. Các ô độ trễ nhận số ngày và số giờ nguyên.
        </P>
      </Section>

      <Section title="Timelock kiểu Compound hoạt động như thế nào">
        <P>
          <Ext href="https://github.com/compound-finance/compound-protocol/blob/master/contracts/Timelock.sol">Compound Timelock</Ext>{" "}
          (cũng được nhiều bản fork Governor Alpha và Governor Bravo sử dụng) chỉ cho phép{" "}
          <C>admin</C> của nó, thường là một hợp đồng governor, đưa một lời gọi vào hàng đợi và
          chạy nó sau đó:
        </P>
        <Pre label="Solidity (Compound Timelock)">{`
function queueTransaction(address target, uint value, string signature, bytes data, uint eta)
function executeTransaction(address target, uint value, string signature, bytes data, uint eta)
function cancelTransaction(address target, uint value, string signature, bytes data, uint eta)

txHash = keccak256(abi.encode(target, value, signature, data, eta))
`}</Pre>
        <Table
          head={["Quy tắc", "Giá trị trong Timelock của Compound"]}
          rows={[
            ["Queue: eta phải ít nhất bằng", <C key="v">block.timestamp + delay</C>],
            ["Execute: không sớm hơn", <C key="v">eta</C>],
            ["Execute: không muộn hơn", <><C>eta + GRACE_PERIOD</C> (14 ngày), nếu không lời gọi sẽ hết hạn</>],
            ["Độ trễ cho phép", "Từ MINIMUM_DELAY 2 ngày đến MAXIMUM_DELAY 30 ngày"],
          ]}
        />
        <P>
          Khi thực thi phải dùng đúng năm tham số đã đưa vào hàng đợi, vì timelock tra cứu chúng
          theo <C>txHash</C>. Đó là lý do JSON của queue và execute giống hệt nhau. Lời gọi
          execute cũng phải kèm <C>value</C> wei, vì timelock chuyển tiếp số wei đó.
        </P>
        <SubSection title="Chữ ký và data">
          <P>
            Khi chữ ký không rỗng, timelock dựng lời gọi bằng{" "}
            <C>abi.encodePacked(bytes4(keccak256(bytes(signature))), data)</C>. Vì vậy{" "}
            <C>data</C> chỉ được chứa các tham số đã mã hóa ABI; nếu có selector trong{" "}
            <C>data</C> thì selector sẽ xuất hiện hai lần. Công cụ điền <C>data</C> bằng{" "}
            <strong>Tham số data (các tham số đã mã hóa)</strong> và <C>signature</C> bằng chữ ký
            dạng chuẩn.
          </P>
        </SubSection>
        <SubSection title="Biên an toàn của ETA">
          <P>
            ETA bằng thời điểm hiện tại cộng độ trễ cộng{" "}
            <strong>Biên an toàn của ETA (phút)</strong>, mặc định là 10 phút. Nếu không có biên,
            giao dịch queue được đào vài giây sau khi ETA được tính và bị revert với{" "}
            <C>Estimated execution block must satisfy delay.</C> Hãy tăng biên khi giao dịch queue
            trước tiên cần chữ ký multisig hoặc một cuộc bỏ phiếu quản trị; đặt nó thành{" "}
            <C>0</C> để có đúng bây giờ cộng độ trễ.
          </P>
        </SubSection>
      </Section>

      <Section title="Ví dụ thực tế: đưa một lệnh chuyển token vào hàng đợi">
        <P>
          Loại timelock <strong>Compound Timelock</strong>, đích là USDC trên mainnet (
          <C>0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48</C>), chữ ký{" "}
          <C>transfer(address,uint256)</C>, tham số{" "}
          <C>0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC, 1000000</C> (1 USDC tới một địa chỉ thử
          nghiệm công khai), giá trị <C>0</C>, độ trễ 2 ngày và biên mặc định 10 phút. Khi tạo ở
          Unix time <C>1767225600</C>, ETA là <C>1767399000</C> (172.800 giây cộng 600) và công cụ
          cho ra:
        </P>
        <Pre label="Calldata của hàm">{`
0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240
`}</Pre>
        <Pre label="Dữ liệu queueTransaction">{`
{
  "target": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  "value": "0",
  "signature": "transfer(address,uint256)",
  "data": "0x0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
  "eta": "1767399000"
}
`}</Pre>
        <P>
          <C>data</C> là function calldata đã bỏ selector <C>0xa9059cbb</C>. Công cụ cũng mã hóa
          lời gọi tới timelock, bắt đầu bằng selector của <C>queueTransaction</C> là{" "}
          <C>0x3a66f901</C>:
        </P>
        <Pre label="Calldata của queueTransaction">{`
0x3a66f901000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000a000000000000000000000000000000000000000000000000000000000000000e00000000000000000000000000000000000000000000000000000000069585e5800000000000000000000000000000000000000000000000000000000000000197472616e7366657228616464726573732c75696e74323536290000000000000000000000000000000000000000000000000000000000000000000000000000400000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240
`}</Pre>
      </Section>

      <Section title="OpenZeppelin TimelockController">
        <P>
          <Ext href="https://docs.openzeppelin.com/contracts/5.x/api/governance#TimelockController">TimelockController của OpenZeppelin</Ext>{" "}
          hoạt động khác: <C>schedule(target, value, data, predecessor, salt, delay)</C> nhận toàn
          bộ calldata (kể cả selector) và một <C>delay</C> tương đối tính bằng giây, còn hợp đồng
          tự tính thời điểm sẵn sàng từ block của giao dịch schedule, nên không cần biên an toàn.{" "}
          <C>execute(target, value, payload, predecessor, salt)</C> lặp lại đúng các giá trị đó.{" "}
          <strong>Predecessor (bytes32)</strong> và <strong>Salt (bytes32)</strong> mặc định bằng 0.
          Không có thời gian ân hạn: một thao tác đã sẵn sàng vẫn thực thi được cho đến khi được
          thực thi hoặc bị hủy.
        </P>
        <P>
          Cùng lệnh chuyển đó với loại <strong>OpenZeppelin TimelockController</strong> cho{" "}
          <strong>Mốc thời gian sẵn sàng (Unix)</strong> là <C>1767398400</C> và:
        </P>
        <Pre label="Dữ liệu giao dịch schedule">{`
{
  "target": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  "value": "0",
  "data": "0xa9059cbb0000000000000000000000003c44cdddb6a900fa2b585dd299e03d12fa4293bc00000000000000000000000000000000000000000000000000000000000f4240",
  "predecessor": "0x0000000000000000000000000000000000000000000000000000000000000000",
  "salt": "0x0000000000000000000000000000000000000000000000000000000000000000",
  "delay": "172800"
}
`}</Pre>
        <P>
          <strong>Calldata của schedule</strong> bắt đầu bằng <C>0x01d5062a</C> và{" "}
          <strong>Calldata của execute</strong> bắt đầu bằng <C>0x134008d3</C>.
        </P>
      </Section>

      <Section title="Thông báo kiểm tra">
        <Table
          head={["Thông báo", "Nguyên nhân"]}
          rows={[
            ["Địa chỉ đích không hợp lệ", "Đích không phải là địa chỉ hợp lệ (hoặc có checksum sai)."],
            [<C key="m">Chữ ký nhận 2 tham số nhưng đã nhập 1</C>, "Số lượng tham số không khớp với chữ ký."],
            [<C key="m">Tham số 2 (uint256) không hợp lệ: 1e6</C>, "Một giá trị không phù hợp với kiểu của nó; hãy viết số nguyên đầy đủ."],
            [<C key="m">Giá trị (ETH) phải là số thập phân không âm, tối đa 18 chữ số thập phân, ví dụ 0.5</C>, <>Ví dụ <C>1,5</C> hoặc <C>1e3</C>.</>],
            ["Số ngày và giờ trễ phải là số nguyên không âm", <>Ví dụ <C>1.5</C> ngày; hãy đưa 12 giờ dư vào ô giờ.</>],
            ["Độ trễ phải lớn hơn 0", "Cả hai ô độ trễ đều trống hoặc bằng 0."],
          ]}
        />
      </Section>

      <Section title="Lỗi thường gặp">
        <List>
          <Item>
            <strong>Chọn sai loại timelock.</strong> <C>data</C> của Compound không có selector
            và <C>eta</C> của nó là thời điểm tuyệt đối; <C>data</C> của TimelockController là
            toàn bộ calldata và <C>delay</C> của nó là tương đối. Nhầm lẫn hai loại sẽ khiến lời
            gọi thất bại hoặc làm một việc khác.
          </Item>
          <Item>
            <strong>Độ trễ thấp hơn mức tối thiểu của hợp đồng.</strong> Hãy đọc <C>delay()</C>{" "}
            (Compound) hoặc <C>getMinDelay()</C> (TimelockController) trước; độ trễ ngắn hơn sẽ bị
            revert.
          </Item>
          <Item>
            <strong>Biên quá nhỏ.</strong> Nếu giao dịch queue phải chờ chữ ký multisig cả tiếng
            đồng hồ, biên 10 phút là không đủ. ETA được cố định khi bạn nhấn{" "}
            <strong>Tạo dữ liệu Timelock</strong>.
          </Item>
          <Item>
            <strong>Đọc giờ địa phương như thể là UTC.</strong> Thời gian dễ đọc dùng múi giờ của
            trình duyệt; Unix timestamp mới là giá trị được đưa lên chuỗi.{" "}
            <ToolLink id="epoch-converter" locale="vi">Bộ chuyển đổi epoch</ToolLink> hiển thị nó
            theo UTC.
          </Item>
          <Item>
            <strong>Thực thi quá muộn (Compound).</strong> Sau <C>eta</C> cộng thời gian ân hạn 14
            ngày, lời gọi không thể chạy nữa và phải được đưa vào hàng đợi lại.
          </Item>
        </List>
        <P>
          Để kiểm tra calldata, hãy giải mã nó bằng{" "}
          <ToolLink id="abi-encoder" locale="vi">bộ mã hóa ABI</ToolLink> hoặc tra một selector
          bằng{" "}
          <ToolLink id="function-selector" locale="vi">công cụ tính function selector</ToolLink>.
          Nếu một Safe multisig là admin hoặc proposer của timelock,{" "}
          <ToolLink id="safe-batch-builder" locale="vi">trình tạo batch cho Safe</ToolLink> sẽ biến
          calldata queue thành một tệp Transaction Builder. Bạn có thể tìm thêm công cụ trong{" "}
          <PageLink href="/?category=web3" locale="vi">công cụ dành cho lập trình viên Web3</PageLink>.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "ETA của timelock được tính như thế nào?",
      answer:
        "Với Timelock kiểu Compound, ETA là một Unix timestamp: thời điểm hiện tại cộng độ trễ của timelock cộng một biên an toàn (mặc định 10 phút trong công cụ này). Hợp đồng từ chối lời gọi queue có eta sớm hơn block.timestamp cộng delay, và lời gọi có thể chạy từ eta cho đến eta cộng thời gian ân hạn 14 ngày. TimelockController của OpenZeppelin thì nhận một độ trễ tương đối, nên không có tham số ETA.",
    },
    {
      question: "Trường data của queueTransaction chứa gì?",
      answer:
        "Khi đã đặt chữ ký, chỉ chứa các tham số đã mã hóa ABI: Timelock tự thêm bytes4(keccak256(signature)) vào đầu, nên nếu có selector trong data thì nó sẽ xuất hiện hai lần. Công cụ hiển thị phần này là Tham số data (các tham số đã mã hóa) và dùng nó trong calldata queue và execute.",
    },
    {
      question: "Tại sao queueTransaction bị revert với 'Estimated execution block must satisfy delay'?",
      answer:
        "eta nhỏ hơn block timestamp hiện tại cộng độ trễ của timelock, thường là vì giao dịch queue được đào muộn hơn dự kiến. Hãy tạo lại với biên an toàn của ETA lớn hơn.",
    },
    {
      question: "Công cụ này có dùng được với OpenZeppelin TimelockController không?",
      answer:
        "Có. Hãy chọn OpenZeppelin TimelockController: data trở thành toàn bộ calldata, độ trễ được truyền bằng giây, predecessor và salt mặc định bằng 0, và công cụ mã hóa các lời gọi schedule và execute.",
    },
  ],
};
