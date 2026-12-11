import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, PageLink, Pre, Section, SubSection, Table, ToolLink } from "@/guides/blocks";
import { panicCodeHex, panicCodes } from "@/lib/web3/revert-reason";

// Meaning of each panic code as the tool shows it in Vietnamese
// (toolUI.revert-reason-decoder.panicDescriptions in src/i18n/messages/vi.json).
const panicMeanings: Record<number, string> = {
  0x00: "Panic chung do trình biên dịch chèn vào",
  0x01: "assert được gọi với điều kiện sai",
  0x11: "Tràn số học (overflow hoặc underflow) bên ngoài khối unchecked",
  0x12: "Chia hoặc chia lấy dư cho 0",
  0x21: "Chuyển đổi một giá trị quá lớn hoặc âm sang kiểu enum",
  0x22: "Truy cập một mảng byte trong storage được mã hóa sai",
  0x31: ".pop() trên mảng rỗng",
  0x32: "Chỉ số mảng, bytesN hoặc lát cắt mảng nằm ngoài phạm vi hoặc âm",
  0x41: "Cấp phát quá nhiều bộ nhớ hoặc mảng quá lớn",
  0x51: "Gọi một biến kiểu hàm internal được khởi tạo bằng 0",
};

// Usual cause and fix for each panic code. The codes come from the tool's own
// list (panicCodes, copied from the Solidity docs), so the table and the decoder
// cannot drift apart; src/lib/__tests__/revert-reason-guide.test.ts checks that
// list against the docs.
const panicFixes: Record<number, string> = {
  0x00: "Hiếm gặp. Trình biên dịch đã chèn một phép kiểm tra không có mã cụ thể hơn; hãy kiểm tra phiên bản trình biên dịch và danh sách lỗi đã biết của nó.",
  0x01: "Một bất biến bạn đã khẳng định bằng assert bị phá vỡ. Hãy tìm lệnh assert đó và trạng thái hoặc đầu vào làm nó sai; hãy kiểm tra đầu vào của người dùng bằng require hoặc một lỗi tùy chỉnh thay vì assert.",
  0x11: "Một phép trừ xuống dưới 0 hoặc một tổng vượt quá giá trị lớn nhất của kiểu, chẳng hạn số dư trừ đi một khoản lớn hơn hoặc một bộ đếm uint8 vượt quá 255. Hãy kiểm tra các số lượng và revert với một lỗi rõ ràng trước khi tính toán.",
  0x12: "Một số chia như total supply, giá hoặc số lượng cổ phần bằng 0. Hãy kiểm tra mẫu số trước khi chia.",
  0x21: "Một số nguyên nằm ngoài phạm vi của enum đã bị chuyển sang enum. Hãy kiểm tra giá trị trước khi chuyển đổi.",
  0x22: "Storage đã bị ghi từ bên ngoài mã Solidity thông thường, ví dụ bằng inline assembly hoặc do xung đột bố cục storage.",
  0x31: "pop() được gọi trên một mảng rỗng. Hãy kiểm tra độ dài trước.",
  0x32: "Một chỉ số vượt quá cuối mảng, thường do giới hạn vòng lặp lệch một đơn vị hoặc chỉ số lấy từ đầu vào. Hãy kiểm tra i < array.length.",
  0x41: "Một mảng được cấp kích thước theo đầu vào, chẳng hạn new uint256[](n) với n cực lớn. Hãy giới hạn kích thước.",
  0x51: "Một con trỏ hàm internal được gọi trước khi được gán. Hãy gán nó trước khi gọi.",
};

const panicRows = panicCodes.map(({ code, description }) => [
  <C key="code">{panicCodeHex(code)}</C>,
  panicMeanings[code] ?? description,
  panicFixes[code] ?? "",
]);

export const guide: ToolGuide = {
  heading: "Trình giải mã lý do revert",
  features: [
    "Giải mã thông điệp revert Error(string), kể cả văn bản không phải ASCII",
    "Gọi tên các mã Solidity Panic(uint256) như 0x11 (tràn số)",
    "Giải mã lỗi tùy chỉnh và các đối số của nó từ chữ ký được dán vào hoặc từ ABI dạng JSON",
    "Báo cáo khi dữ liệu revert rỗng",
    "Chạy lại một transaction hash thất bại bằng eth_call qua RPC URL của riêng bạn",
    "Hiển thị selector và dữ liệu revert thô",
  ],
  body: (
    <>
      <Section title="Giải mã dữ liệu revert hoặc một giao dịch thất bại">
        <P>Trình giải mã có hai chế độ:</P>
        <List ordered>
          <Item>
            <strong>Dữ liệu revert (hex)</strong>: dán chuỗi hex bạn nhận được từ một lệnh{" "}
            <C>eth_call</C> thất bại, một lỗi ví hoặc một lần chạy test, rồi nhấn{" "}
            <strong>Giải mã dữ liệu revert</strong>. Khoảng trắng và ngắt dòng được bỏ qua. Việc
            giải mã diễn ra trong trình duyệt của bạn, không có yêu cầu mạng nào.
          </Item>
          <Item>
            <strong>Hash giao dịch</strong>: dán hash của một giao dịch thất bại và một RPC URL
            cho chain của nó, rồi nhấn <strong>Lấy &amp; Giải mã</strong>. Trình duyệt của bạn gọi{" "}
            <C>eth_getTransactionReceipt</C>, rồi <C>eth_getTransactionByHash</C>, và chạy lại giao
            dịch bằng <C>eth_call</C> để lấy dữ liệu revert. Các yêu cầu này đi thẳng từ trình duyệt
            của bạn đến RPC URL bạn đã nhập, nên nhà cung cấp đó sẽ thấy hash.
          </Item>
        </List>
        <P>
          Kết quả cho biết tên lỗi và selector của nó: thông điệp của một <C>Error(string)</C>, mã
          và ý nghĩa của một <C>Panic(uint256)</C>, hoặc một lỗi tùy chỉnh. Trường tùy chọn{" "}
          <strong>Chữ ký lỗi hoặc ABI</strong> nhận các chữ ký lỗi tùy chỉnh, mỗi dòng một chữ ký
          (<C>error InsufficientBalance(uint256 available, uint256 required)</C>), hoặc một ABI dạng
          JSON hay một build artifact của Foundry/Hardhat, và giải mã lỗi tùy chỉnh cùng các đối số
          của nó. Dữ liệu revert rỗng được báo là một lần revert không có lý do. Các công cụ hợp đồng
          khác nằm trong danh mục{" "}
          <PageLink href="/?category=web3" locale="vi">
            công cụ Web3
          </PageLink>
          .
        </P>
      </Section>

      <Section title="Cấu trúc của dữ liệu revert">
        <P>
          Dữ liệu revert có cùng bố cục với calldata: 4 byte đầu là selector, tức 4 byte đầu tiên
          của hash keccak256 của chữ ký lỗi, phần còn lại là các đối số được mã hóa ABI. Đây là{" "}
          <C>revert(&quot;Not enough Ether provided.&quot;)</C>, ví dụ lấy từ{" "}
          <Ext href="https://docs.soliditylang.org/en/latest/control-structures.html#panic-via-assert-and-error-via-require">
            tài liệu Solidity
          </Ext>
          , được tách thành từng phần:
        </P>
        <Pre label="Dữ liệu revert Error(string)">{`
0x08c379a0                                                         selector of Error(string)
0000000000000000000000000000000000000000000000000000000000000020   offset of the string: 32 bytes
000000000000000000000000000000000000000000000000000000000000001a   length: 26 bytes
4e6f7420656e6f7567682045746865722070726f76696465642e000000000000   the UTF-8 bytes, padded to 32
`}</Pre>
        <P>
          Dán nó vào công cụ và thông điệp trả về là <C>Not enough Ether provided.</C>. Trình giải
          mã đọc trường độ dài, nên các thông điệp không phải ASCII vẫn được giữ nguyên vẹn.
        </P>
        <SubSection title={'0x08c379a0: Error(string) từ require và revert("...")'}>
          <P>
            <C>0x08c379a0</C> là <C>bytes4(keccak256(&quot;Error(string)&quot;))</C>. Solidity trả
            về nó cho <C>require(condition, &quot;message&quot;)</C> và{" "}
            <C>revert(&quot;message&quot;)</C>. Nếu bạn thấy selector này, lý do là một chuỗi văn
            bản thông thường do tác giả hợp đồng viết.
          </P>
        </SubSection>
        <SubSection title="0x4e487b71: Panic(uint256) từ assert và phép tính số học có kiểm tra">
          <P>
            <C>0x4e487b71</C> là <C>bytes4(keccak256(&quot;Panic(uint256)&quot;))</C>. Trình biên
            dịch chèn nó vào cho các lệnh <C>assert</C> thất bại và các phép kiểm tra lúc chạy như
            tràn số, chia cho 0 và chỉ số vượt giới hạn. Đối số duy nhất là một mã. Một lỗi tràn số
            trông như sau và giải mã ra mã <C>0x11</C>:
          </P>
          <Pre label="Dữ liệu revert Panic(uint256)">{`
0x4e487b710000000000000000000000000000000000000000000000000000000000000011
`}</Pre>
        </SubSection>
        <SubSection title="Mọi selector khác: một lỗi tùy chỉnh">
          <P>
            Từ Solidity 0.8.4, hợp đồng có thể khai báo lỗi như{" "}
            <C>error InsufficientBalance(uint256 available, uint256 required)</C> và{" "}
            <C>revert InsufficientBalance(100, 250)</C>. Dữ liệu bắt đầu bằng selector riêng của
            lỗi đó. Dữ liệu rỗng (<C>0x</C>) nghĩa là một lệnh <C>revert()</C> trơn, một{" "}
            <C>require(condition)</C> không có thông điệp, hoặc một lỗi hoàn toàn không trả về dữ
            liệu.
          </P>
        </SubSection>
      </Section>

      <Section title="Các mã panic của Solidity">
        <P>
          Danh sách đầy đủ từ tài liệu Solidity, cũng là danh sách mà trình giải mã sử dụng, kèm
          nguyên nhân thường gặp và cách khắc phục:
        </P>
        <Table
          caption="Các mã Panic(uint256) của Solidity"
          head={["Mã", "Ý nghĩa", "Nguyên nhân thường gặp và cách khắc phục"]}
          rows={panicRows}
        />
        <P>
          Từ Solidity 0.8.0, các phép tính số học được kiểm tra theo mặc định, nên <C>0x11</C> là
          panic bạn sẽ gặp nhiều nhất. Trước 0.8.0, một lệnh <C>assert</C> thất bại dùng opcode
          invalid thay thế, opcode này đốt toàn bộ gas còn lại và không trả về dữ liệu nào.
        </P>
      </Section>

      <Section title="Giải mã lỗi tùy chỉnh">
        <P>
          Selector của một lỗi tùy chỉnh là 4 byte đầu tiên của hash keccak256 của chữ ký chuẩn của
          nó: tên và các kiểu tham số, không có tên tham số hay khoảng trắng. Với{" "}
          <C>InsufficientBalance(uint256,uint256)</C> đó là <C>0xcf479181</C>, và dữ liệu revert
          cho <C>InsufficientBalance(100, 250)</C> là:
        </P>
        <Pre label="Dữ liệu revert của lỗi tùy chỉnh">{`
0xcf479181
0000000000000000000000000000000000000000000000000000000000000064   available = 100
00000000000000000000000000000000000000000000000000000000000000fa   required = 250
`}</Pre>
        <P>
          Không có chữ ký, công cụ chỉ có thể báo “lỗi tùy chỉnh” và selector <C>0xcf479181</C>;
          nó không truy vấn cơ sở dữ liệu chữ ký nào. Hãy dán{" "}
          <C>error InsufficientBalance(uint256 available, uint256 required)</C> vào trường tùy chọn,
          hoặc ABI của hợp đồng, và cùng dữ liệu đó sẽ giải mã thành <C>InsufficientBalance</C> với{" "}
          <C>available: 100</C> và <C>required: 250</C>.
        </P>
        <P>Nếu bạn không có ABI:</P>
        <List>
          <Item>
            Xem mã nguồn đã xác minh của hợp đồng trên một block explorer và sao chép các khai báo
            lỗi.
          </Item>
          <Item>
            Đoán một chữ ký và{" "}
            <ToolLink id="function-selector" locale="vi">
              tính selector của lỗi tùy chỉnh
            </ToolLink>{" "}
            để xác nhận nó khớp. Công thức selector giống hệt như với hàm.
          </Item>
          <Item>
            <ToolLink id="method-id-finder" locale="vi">
              Tra cứu selector 4 byte
            </ToolLink>{" "}
            trong một cơ sở dữ liệu chữ ký công khai. Không có gì đảm bảo sẽ tìm thấy, và 4 byte có
            thể trùng nhau, nên hãy xác nhận kết quả.
          </Item>
          <Item>
            Khi đã biết các kiểu tham số, bạn cũng có thể{" "}
            <ToolLink id="abi-encoder" locale="vi">
              giải mã ABI các đối số của lỗi
            </ToolLink>
            : bỏ 4 byte đầu và giải mã phần còn lại.
          </Item>
        </List>
      </Section>

      <Section title="Lấy lý do revert từ một transaction hash">
        <P>
          Một giao dịch đã được đưa vào khối không lưu lại dữ liệu revert của nó: receipt chỉ ghi{" "}
          <C>status: 0x0</C>. Để khôi phục lý do, công cụ chạy lại giao dịch bằng <C>eth_call</C>,
          dùng <C>from</C>, <C>to</C>, input, value và gas của nó, trên trạng thái của khối ngay
          trước khối chứa giao dịch, rồi giải mã lỗi mà node trả về. Kết quả cho biết trạng thái của
          khối nào đã được dùng. Một giao dịch đã thành công sẽ được báo đúng như vậy.
        </P>
        <P>Chạy lại là một phép mô phỏng, nên nó có thể khác với những gì đã thực sự xảy ra:</P>
        <List>
          <Item>
            Nó chạy trước mọi giao dịch của cùng khối. Nếu một giao dịch trước đó trong khối gây ra
            lỗi (giá đã thay đổi, nonce đã được dùng, số dư đã bị tiêu), lần chạy lại có thể thành
            công. Khi đó công cụ báo rằng lần chạy lại không revert.
          </Item>
          <Item>
            Một số nhà cung cấp không trả về dữ liệu lỗi từ <C>eth_call</C>, chỉ có “execution
            reverted”. Công cụ hiển thị thông báo của nhà cung cấp.
          </Item>
          <Item>
            Các khối cũ cần một archive node. Nhiều RPC endpoint chỉ giữ trạng thái gần đây và từ
            chối các lệnh gọi ở số khối cũ hơn.
          </Item>
          <Item>
            Một giao dịch hết gas sẽ thất bại mà không có dữ liệu revert, nên không có gì để giải
            mã.
          </Item>
        </List>
        <P>
          Khi lần chạy lại không tái hiện được lỗi, một trace của lần thực thi thật đáng tin cậy
          hơn:{" "}
          <ToolLink id="trace-visualizer" locale="vi">
            trace giao dịch thất bại
          </ToolLink>{" "}
          bằng <C>debug_traceTransaction</C> để xem lệnh gọi nội bộ nào đã revert. Nếu bạn có giao
          dịch thô đã ký, bạn cũng có thể{" "}
          <ToolLink id="transaction-decoder" locale="vi">
            giải mã giao dịch thô
          </ToolLink>{" "}
          để kiểm tra các trường của nó.
        </P>
      </Section>

      <Section title="Lấy dữ liệu revert trong code">
        <P>
          Trong <Ext href="https://viem.sh/docs/contract/simulateContract">viem</Ext>, hãy mô phỏng
          lệnh gọi và duyệt chuỗi lỗi đến <C>ContractFunctionRevertedError</C>. Đưa các lỗi tùy
          chỉnh của bạn vào ABI và viem sẽ giải mã chúng; <C>Error(string)</C> và{" "}
          <C>Panic(uint256)</C> được hiểu mà không cần liệt kê.
        </P>
        <Pre label="TypeScript (viem)">{`
import { BaseError, ContractFunctionRevertedError, decodeErrorResult, parseAbi } from 'viem';

const abi = parseAbi([
  'function withdraw(uint256 amount)',
  'error InsufficientBalance(uint256 available, uint256 required)',
]);

try {
  await client.simulateContract({ address, abi, functionName: 'withdraw', args: [250n], account });
} catch (err) {
  if (err instanceof BaseError) {
    const revert = err.walk((e) => e instanceof ContractFunctionRevertedError);
    if (revert instanceof ContractFunctionRevertedError) {
      console.log(revert.data?.errorName, revert.data?.args, revert.raw);
    }
  }
}

// Raw revert data you already have:
decodeErrorResult({
  abi,
  data: '0x4e487b710000000000000000000000000000000000000000000000000000000000000011',
});
// { errorName: 'Panic', args: [17n], ... }
`}</Pre>
        <P>
          Trong <Ext href="https://docs.ethers.org/v6/api/utils/errors/">ethers v6</Ext>, một lệnh
          gọi thất bại sẽ ném ra <C>CallExceptionError</C>: kiểm tra nó bằng{" "}
          <C>isCallException(err)</C>, rồi đọc <C>err.data</C> (dữ liệu revert thô),{" "}
          <C>err.reason</C> và <C>err.revert</C> (tên, chữ ký và đối số khi ethers giải mã được).
          Với các lỗi của riêng bạn, <C>contract.interface.parseError(err.data)</C> trả về một{" "}
          <C>ErrorDescription</C>, hoặc <C>null</C> khi không có lỗi nào trong ABI khớp.
        </P>
        <P>
          Với <Ext href="https://getfoundry.sh/cast/overview">Foundry</Ext>,{" "}
          <C>cast decode-error</C> giải mã dữ liệu lỗi; truyền chữ ký bằng <C>--sig</C>, nếu không
          nó sẽ thử một bộ nhớ đệm cục bộ và một cơ sở dữ liệu chữ ký công khai. <C>cast run</C>{" "}
          chạy lại một giao dịch đã được đưa vào khối ngay trên máy và in ra trace của nó:
        </P>
        <Pre label="Shell (Foundry)">{`
cast decode-error --sig "InsufficientBalance(uint256,uint256)" \\
  0xcf479181000000000000000000000000000000000000000000000000000000000000006400000000000000000000000000000000000000000000000000000000000000fa

cast run $TX_HASH --rpc-url $RPC_URL
`}</Pre>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm thế nào để giải mã lý do revert từ dữ liệu lỗi?",
      answer:
        "Hãy nhìn 4 byte đầu tiên. 0x08c379a0 là Error(string) và phần còn lại là một thông điệp được mã hóa ABI; 0x4e487b71 là Panic(uint256) kèm một mã; mọi giá trị khác là một lỗi tùy chỉnh cần chữ ký hoặc ABI của nó. Dán chuỗi hex vào trình giải mã ở trên để nhận thông điệp, ý nghĩa của panic hoặc lỗi tùy chỉnh đã giải mã.",
    },
    {
      question: "0x08c379a0 có nghĩa là gì?",
      answer:
        "Đó là selector của Error(string), tức 4 byte đầu tiên của keccak256(\"Error(string)\"). Solidity trả về nó cho require(condition, \"message\") và revert(\"message\"), theo sau là thông điệp được mã hóa ABI: một offset, một độ dài và các byte UTF-8.",
    },
    {
      question: "Mã panic 0x11 trong Solidity là gì?",
      answer:
        "Panic(0x11) nghĩa là một phép tính số học bị tràn (overflow hoặc underflow) bên ngoài khối unchecked, ví dụ trừ một khoản lớn hơn khỏi số dư. Từ Solidity 0.8.0, phép tính số học được kiểm tra theo mặc định, nên giao dịch sẽ revert thay vì quay vòng giá trị. Hãy kiểm tra các giá trị liên quan và revert với một lỗi rõ ràng trước khi tính toán.",
    },
    {
      question: "Làm sao để lấy lý do revert của một giao dịch thất bại?",
      answer:
        "Receipt không lưu dữ liệu revert, nên giao dịch phải được chạy lại. Dán hash và một RPC URL vào chế độ giao dịch của trình giải mã: nó chạy lại lệnh gọi bằng eth_call trên trạng thái của khối trước đó và giải mã kết quả. Nếu lỗi phụ thuộc vào các giao dịch trước đó trong cùng khối, hãy dùng trace (debug_traceTransaction hoặc cast run) thay thế.",
    },
    {
      question: "Làm sao để giải mã một lỗi tùy chỉnh của Solidity?",
      answer:
        "Bạn cần chữ ký của lỗi. Dán nó, ví dụ error InsufficientBalance(uint256 available, uint256 required), hoặc ABI của hợp đồng vào trường tùy chọn và trình giải mã sẽ hiển thị tên lỗi cùng các đối số. Nếu không có, bạn chỉ nhận được selector 4 byte, có thể tra cứu trong một cơ sở dữ liệu chữ ký hoặc đối chiếu với mã nguồn đã xác minh.",
    },
    {
      question: "Tại sao 'execution reverted' không hiển thị lý do?",
      answer:
        "Hợp đồng có thể đã revert mà không có dữ liệu: revert(), require(condition) không có thông điệp, lỗi hết gas, hoặc opcode invalid ở các trình biên dịch cũ. Một số nhà cung cấp RPC cũng loại bỏ dữ liệu lỗi khỏi phản hồi eth_call. Hãy thử nhà cung cấp khác, hoặc trace giao dịch để xem lệnh gọi nào đã thất bại.",
    },
  ],
};
