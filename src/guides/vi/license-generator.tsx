import type { ToolGuide } from "@/guides/types";
import { C, Ext, Item, List, P, Pre, Section, Table, ToolLink } from "@/guides/blocks";

// The output lines, summaries and fallbacks below are asserted in
// src/tools/__tests__/license-generator-guide.test.tsx.

export const guide: ToolGuide = {
  heading: "Trình tạo giấy phép mã nguồn mở",
  features: [
    "Tám giấy phép: MIT, Apache 2.0, GPL 3.0, BSD 3-Clause, BSD 2-Clause, ISC, Unlicense và MPL 2.0",
    "Tóm tắt quyền hạn, điều kiện và giới hạn của từng giấy phép",
    "Văn bản giấy phép đầy đủ, nguyên văn từ gnu.org, mozilla.org, apache.org và các mẫu của GitHub",
    "Năm và chủ sở hữu bản quyền được điền đúng chỗ mà từng giấy phép yêu cầu",
    "Thông báo cho từng tệp với Apache 2.0, GPL 3.0 và MPL 2.0",
    "Sao chép văn bản LICENSE chỉ với một cú nhấp",
    "Chạy ngay trong trình duyệt của bạn",
  ],
  body: (
    <>
      <Section title="Tạo tệp LICENSE">
        <P>
          Chọn một giấy phép trong <strong>Chọn giấy phép</strong>, kiểm tra{" "}
          <strong>Năm</strong> (mặc định là năm hiện tại) và nhập{" "}
          <strong>Tác giả / Chủ sở hữu bản quyền</strong>, rồi nhấn{" "}
          <strong>Tạo giấy phép</strong>. Văn bản xuất hiện trong{" "}
          <strong>LICENSE đã tạo</strong> kèm nút sao chép. Hãy lưu nó thành <C>LICENSE</C> (hoặc{" "}
          <C>LICENSE.md</C>, <C>LICENSE.txt</C>) ở thư mục gốc của repository, nơi GitHub và các
          registry gói tìm đến nó.
        </P>
        <Pre label="MIT License, những dòng đầu">{`
MIT License

Copyright (c) 2024 Example Labs
`}</Pre>
        <P>
          Mỗi giấy phép là văn bản đầy đủ, đúng y như nhà phát hành phân phối, kết thúc bằng một
          ký tự xuống dòng, nên GitHub và các công cụ quét giấy phép nhận diện được nó. Cả hai
          trường được chèn đúng như bạn gõ, nên một khoảng như <C>2019-2024</C> cho ra{" "}
          <C>Copyright (c) 2019-2024 Example Labs</C>. Nếu bạn để trống tác giả, văn bản sẽ ghi{" "}
          <C>[Author Name]</C>, còn năm để trống sẽ được thay bằng năm hiện tại. Việc đổi giấy phép
          hoặc các trường không cập nhật văn bản bạn đã tạo; hãy nhấn Tạo giấy phép lần nữa.{" "}
          <strong>Đặt lại</strong> quay về MIT, năm hiện tại và tác giả để trống.
        </P>
      </Section>

      <Section title="So sánh các giấy phép">
        <P>
          Phía trên các trường, công cụ tóm tắt giấy phép đã chọn thành ba danh sách:{" "}
          <strong>Quyền hạn</strong>, <strong>Điều kiện</strong> và <strong>Giới hạn</strong>.
          Cùng dữ liệu đó đặt cạnh nhau:
        </P>
        <Table
          caption="Các giấy phép được cung cấp và điều khoản chính của chúng"
          head={["Giấy phép", "SPDX ID", "Loại", "Điều kiện", "Cấp quyền sáng chế"]}
          rows={[
            ["MIT License", <C key="s">MIT</C>, "Dễ dãi", "Giữ thông báo giấy phép và bản quyền", "Không"],
            ["ISC License", <C key="s">ISC</C>, "Dễ dãi", "Giữ thông báo giấy phép và bản quyền", "Không"],
            ["BSD 2-Clause", <C key="s">BSD-2-Clause</C>, "Dễ dãi", "Giữ thông báo giấy phép và bản quyền", "Không"],
            ["BSD 3-Clause", <C key="s">BSD-3-Clause</C>, "Dễ dãi", "Như 2-Clause, cộng thêm việc không dùng tên của bạn để quảng bá", "Không"],
            ["Apache License 2.0", <C key="s">Apache-2.0</C>, "Dễ dãi", "Giữ các thông báo, ghi rõ thay đổi", "Có"],
            ["Mozilla Public License 2.0", <C key="s">MPL-2.0</C>, "Copyleft yếu (theo từng tệp)", "Chia sẻ các tệp đã sửa theo MPL", "Có"],
            ["GNU GPL v3.0", <C key="s">GPL-3.0</C>, "Copyleft mạnh", "Chia sẻ toàn bộ mã nguồn theo GPL, ghi rõ thay đổi", "Có"],
            ["The Unlicense", <C key="s">Unlicense</C>, "Hiến tặng cho phạm vi công cộng", "Không có", "Không"],
          ]}
        />
        <P>
          Mọi giấy phép trong danh sách đều từ chối bảo hành và trách nhiệm pháp lý. Apache 2.0 và
          MPL 2.0 còn liệt kê việc sử dụng nhãn hiệu là một giới hạn: giấy phép áp dụng cho mã,
          không áp dụng cho tên hay logo dự án của bạn. Để biết điều khoản chính xác, hãy đọc văn
          bản đầy đủ trên{" "}
          <Ext href="https://spdx.org/licenses/">Danh sách giấy phép SPDX</Ext> hoặc{" "}
          <Ext href="https://opensource.org/licenses">Open Source Initiative</Ext>, còn{" "}
          <Ext href="https://choosealicense.com/">choosealicense.com</Ext> giải thích các đánh
          đổi bằng ngôn ngữ dễ hiểu.
        </P>
      </Section>

      <Section title="Năm và tác giả được đặt ở đâu">
        <P>
          Các văn bản lấy từ chính nhà phát hành:{" "}
          <Ext href="https://www.gnu.org/licenses/gpl-3.0.txt">gnu.org/licenses/gpl-3.0.txt</Ext>,{" "}
          <Ext href="https://www.mozilla.org/en-US/MPL/2.0/">mozilla.org/MPL/2.0</Ext>,{" "}
          <Ext href="https://www.apache.org/licenses/LICENSE-2.0.txt">apache.org/licenses/LICENSE-2.0.txt</Ext>{" "}
          và, với các giấy phép ngắn, những mẫu mà GitHub dùng trên{" "}
          <Ext href="https://choosealicense.com/">choosealicense.com</Ext>. Chỉ những trường được
          các mẫu đó đánh dấu mới được điền; không có gì khác bị thay đổi.
        </P>
        <List>
          <Item>
            <strong>MIT, ISC, BSD 2-Clause và BSD 3-Clause</strong> có một dòng bản quyền gần đầu
            văn bản, nơi năm và tác giả được điền vào.
          </Item>
          <Item>
            <strong>Apache 2.0</strong> là văn bản đầy đủ bao gồm cả phụ lục &quot;How to apply the
            Apache License to your work&quot;. Phụ lục yêu cầu bạn thay các trường <C>[yyyy]</C> và{" "}
            <C>[name of copyright owner]</C> của nó, nên chúng được điền năm và tác giả, giống như
            GitHub làm.
          </Item>
          <Item>
            <strong>GPL 3.0 và MPL 2.0</strong> phải được phân phối nguyên vẹn, nên năm và tác giả
            không được ghi vào chúng. Thông tin này nằm trong thông báo bên dưới văn bản giấy phép.
          </Item>
          <Item>
            <strong>The Unlicense</strong> hoàn toàn không có dòng bản quyền.
          </Item>
        </List>
        <P>
          Với Apache 2.0, GPL 3.0 và MPL 2.0, một ô thứ hai,{" "}
          <strong>Thông báo đặt ở đầu mỗi tệp mã nguồn</strong>, chứa thông báo mà chính giấy phép
          yêu cầu bạn đặt trong một chú thích ở đầu mỗi tệp mã nguồn. Nó được sao chép từ phụ lục
          của chính giấy phép (Exhibit A với MPL) với năm và tên của bạn đã được điền. Với GPL 3.0,
          dòng đầu tiên vẫn là lời nhắc của giấy phép về tên và mô tả một dòng cho chương trình
          của bạn; hãy thay nó bằng nội dung của bạn.
        </P>
        <Pre label="Thông báo GPL 3.0, những dòng đầu">{`
<one line to give the program's name and a brief idea of what it does.>
Copyright (C) 2024  Example Labs

This program is free software: you can redistribute it and/or modify
`}</Pre>
        <Pre label="Thông báo MPL 2.0">{`
Copyright 2024 Example Labs

This Source Code Form is subject to the terms of the Mozilla Public
License, v. 2.0. If a copy of the MPL was not distributed with this
file, You can obtain one at https://mozilla.org/MPL/2.0/.
`}</Pre>
        <P>
          Exhibit A của MPL không có dòng bản quyền riêng nhưng cho phép &quot;additional accurate
          notices of copyright ownership&quot; (các thông báo chính xác bổ sung về quyền sở hữu
          bản quyền), và dòng đầu tiên xuất phát từ đó.
        </P>
      </Section>

      <Section title="Những chi tiết hay gây nhầm lẫn">
        <List>
          <Item>
            <strong>Dòng bản quyền khác nhau tùy giấy phép.</strong> MIT và ISC viết{" "}
            <C>Copyright (c) 2024 Example Labs</C>; cả hai biến thể BSD thêm một dấu phẩy,{" "}
            <C>Copyright (c) 2024, Example Labs</C>; Apache viết{" "}
            <C>Copyright 2024 Example Labs</C>, còn thông báo GPL viết{" "}
            <C>Copyright (C) 2024  Example Labs</C> với hai khoảng trắng. Hãy giữ nguyên dạng mà
            giấy phép sử dụng.
          </Item>
          <Item>
            <strong>The Unlicense bỏ qua năm và tác giả.</strong> Nó hiến tặng tác phẩm cho phạm vi
            công cộng, nên không có dòng bản quyền nào để điền. Một số khu vực pháp lý không công
            nhận việc hiến tặng cho phạm vi công cộng; nếu điều đó quan trọng, MIT hoặc{" "}
            <Ext href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</Ext> là những lựa
            chọn thay thế phổ biến.
          </Item>
          <Item>
            <strong>Ai là chủ sở hữu bản quyền?</strong> Hãy dùng cá nhân hoặc tổ chức sở hữu mã.
            Công việc làm cho chủ lao động thường thuộc về chủ lao động.
          </Item>
          <Item>
            <strong>Đổi giấy phép về sau</strong> cần sự đồng ý của tất cả những ai nắm bản quyền
            trong mã, và việc này càng khó khi có thêm người đóng góp. Hãy chọn trước khi nhận đóng
            góp từ bên ngoài.
          </Item>
        </List>
        <P>
          Trang này tạo văn bản giấy phép; nó không phải là tư vấn pháp lý. Với mã thương mại hoặc
          mã thuộc sở hữu công ty, hãy hỏi người phụ trách các vấn đề pháp lý của bạn.
        </P>
      </Section>

      <Section title="Khai báo giấy phép trong dự án">
        <P>
          Ngoài tệp LICENSE, các trình quản lý gói và công cụ quét còn đọc một{" "}
          <Ext href="https://spdx.dev/learn/handling-license-info/">mã định danh SPDX</Ext>. Hãy
          dùng các ID trong bảng ở trên:
        </P>
        <Pre label="package.json">{`
{
  "license": "MIT"
}
`}</Pre>
        <Pre label="Phần đầu tệp mã nguồn (Solidity, JavaScript, Rust...)">{`
// SPDX-License-Identifier: MIT
`}</Pre>
        <P>
          Trình biên dịch Solidity cảnh báo khi một tệp mã nguồn không có chú thích{" "}
          <C>SPDX-License-Identifier</C>, nên các repository smart contract thường đặt nó ở dòng
          đầu tiên của mọi tệp <C>.sol</C>. Hãy nhắc đến giấy phép trong README nữa;{" "}
          <ToolLink id="readme-generator" locale="vi">
            trình tạo README
          </ToolLink>{" "}
          thêm một mục License, và{" "}
          <ToolLink id="gitignore-generator" locale="vi">
            trình tạo .gitignore
          </ToolLink>{" "}
          lo tệp còn lại mà hầu hết repository mới đều cần.
        </P>
      </Section>

      <Section title="Chạy ngay trong trình duyệt của bạn">
        <P>
          Mọi văn bản giấy phép được đóng gói cùng trang và được JavaScript điền vào ngay trong
          trình duyệt của bạn. Tên và năm bạn nhập không được gửi lên máy chủ hay lưu trữ.
        </P>
      </Section>
    </>
  ),
  faqs: [
    {
      question: "Làm sao thêm giấy phép vào dự án của tôi?",
      answer:
        "Chọn một giấy phép, nhập năm và chủ sở hữu bản quyền, nhấn Tạo giấy phép và lưu văn bản thành LICENSE ở thư mục gốc của repository. Với Apache 2.0, GPL 3.0 và MPL 2.0, hãy sao chép thêm thông báo đã tạo vào một chú thích ở đầu mỗi tệp mã nguồn.",
    },
    {
      question: "MIT và Apache 2.0 khác nhau thế nào?",
      answer:
        "Cả hai đều là giấy phép dễ dãi. MIT ngắn gọn và chỉ yêu cầu giữ lại thông báo bản quyền và giấy phép. Apache 2.0 bổ sung việc cấp quyền sáng chế rõ ràng từ những người đóng góp, yêu cầu các tệp đã sửa phải ghi rõ là đã được thay đổi, và nói rằng giấy phép không cấp quyền nhãn hiệu.",
    },
    {
      question: "Giấy phép nào buộc người khác chia sẻ thay đổi của họ?",
      answer:
        "GPL 3.0 yêu cầu bất kỳ ai phân phối phần mềm hoặc sản phẩm phái sinh phải phát hành toàn bộ mã nguồn theo GPL 3.0. MPL 2.0 yếu hơn: chỉ những tệp đã sửa vốn được cấp phép MPL mới phải giữ theo MPL. MIT, BSD, ISC, Apache 2.0 và Unlicense không yêu cầu chia sẻ thay đổi.",
    },
    {
      question: "Tại sao Unlicense không có tên tôi?",
      answer:
        "Unlicense hiến tặng tác phẩm cho phạm vi công cộng, nên nó không có dòng bản quyền. Công cụ bỏ qua các trường năm và tác giả đối với giấy phép này.",
    },
  ],
};
