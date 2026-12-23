# Quy tắc làm việc đêm

Game suy luận kinh dị chạy trên trình duyệt. Người chơi là một anh chàng nhận việc ban đêm qua điện thoại. Mỗi việc có một tờ quy tắc, mỗi việc mười đêm. Phạm một điều là chết, chết đêm nào thì làm lại đêm đó.

- 12 công việc, 120 đêm, khách và tình huống sinh ngẫu nhiên nên chơi lại không trùng.
- Mỗi lượt đều được máy giải trước khi đưa ra, luôn có ít nhất một cách đúng.
- Màn hình nào cũng nằm gọn trong một màn điện thoại, không phải lướt. Thứ cần tra thì bấm nút mở cửa sổ. Riêng trang **Xem hết luật** của chế độ thử là trang dài để đọc.
- Viết bằng HTML, CSS, JavaScript thuần. Không cần build, đẩy lên là chạy.

Địa chỉ: https://ttkhag.github.io/demo-quy-tac/

## Chơi thử cho nhanh

Mở `https://ttkhag.github.io/demo-quy-tac/#/thu`, hoặc vào **Cài đặt** rồi bật **Chế độ thử**. Khi đó:

- Mọi công việc và mọi đêm đều mở.
- Góc trên bên phải có nút hình **bình thí nghiệm**: các điều đang dính, ai là kẻ lạ và vì sao, một cách đúng, nút điền đáp án, nút cho qua đêm, nút chết thử để xem cảnh.
- Trang chủ có thêm mục **Xem hết luật**: đọc trọn tờ quy tắc của từng việc kèm phần nói rõ, danh sách câu hỏi, và vào thẳng một đêm theo **mã đêm**.

Gặp lượt nào thấy sai hoặc vô lý, bấm **Chép mã để báo lỗi** trong cửa sổ đó. Đoạn mã chép ra đủ để dựng lại đúng lượt ấy.

## Trang chủ

Trang chủ là một chiếc điện thoại: trên cùng là tin nhắn của việc đang làm kèm nút vào đêm kế tiếp, giữa là mười hai việc, dưới là cửa hàng, người đi đêm và cài đặt. Bấm vào biểu tượng một việc để chọn đêm hoặc làm lại đêm cũ. Vạch nhỏ dưới biểu tượng là số đêm đã qua.

## Màn hình trong ca

- **Trên cùng**: đồng hồ, đêm mấy, tình hình ca.
- **Khung cảnh**: một gương mặt nhìn gần, hoặc toàn cảnh (cả xe, bảng chìa khóa, cả bàn tiệc, bảng nút thang máy…). Bấm người ở mép màn hình thì quay sang họ, bấm nút góc trái thì lùi ra toàn cảnh.
- **Lời nói và lựa chọn**: câu đã hỏi bấm lại chỉ để xem lại câu trả lời, không tính là hỏi thêm. Nút bong bóng thoại mở mọi điều đã hỏi người đó.
- **Hàng nút dưới cùng**: tờ quy tắc, sổ ca, các cửa sổ riêng của từng việc (thiệp mời, vé xe, bản đồ, lời khai, báo cáo…), và nút chốt.

Trong tờ quy tắc, bấm vào một điều để đọc phần nói rõ và đánh dấu. Khi chết, nút **Mổ xẻ lượt này** cho xem từng lựa chọn phạm điều nào.

## Mười hai công việc

| | Công việc | Kẻ lạ gọi là | Lối chơi |
|---|---|---|---|
| 1 | Phụ xe buýt đêm | khách quá giang | Đếm và giữ chỗ |
| 2 | Lễ tân khách sạn | khách không hẹn | Xếp phòng |
| 3 | Trực tổng đài khẩn cấp | cuộc gọi lạnh | Hỏi đáp và chia xe |
| 4 | Người ngủ thử nhà | người nhà cũ | Đèn, đường đi và chỗ đứng |
| 5 | Khách dự tiệc thuê | khách không mời | Giữ lời nói dối cho nhất quán |
| 6 | Người vận hành thang máy | người lạc tầng | Sắp thứ tự |
| 7 | Bảo vệ bảo tàng sáp | tượng thức | Xếp đặt lại phòng |
| 8 | Giám thị kỳ thi đêm | thí sinh lạ | Ai nói thật, ai nói dối |
| 9 | Thợ chụp ảnh gia đình | người dư | Xếp hàng cho vừa mọi điều |
| 10 | Bán hàng chợ 3 giờ | khách chợ dưới | Đếm hàng trên sạp |
| 11 | Giao hàng đêm | người nhận lạ | Tìm đường |
| 12 | Phục hồi tờ quy tắc cháy | dòng cháy | Suy ngược ra luật |

Xong đủ mười đêm của một việc thì việc kế tiếp mới nhắn tới.

## Muốn sửa thì sửa ở đâu

Mở file ngay trên GitHub, bấm biểu tượng cây bút, sửa, rồi **Commit changes**. Khoảng một phút sau trang tự cập nhật. Trình duyệt có thể còn giữ trang cũ tới mười phút, tải lại trang (Ctrl + F5 trên máy tính) nếu chưa thấy đổi.

| Muốn đổi | File |
|---|---|
| Chữ trong tờ quy tắc, lời thoại, câu hỏi, cách làm việc, cảnh chết của một việc | `js/cong-viec/<số>-<tên>/luat.js` |
| Phần nói rõ của một điều | chữ sau `ro:` của điều đó trong `luat.js`, tối đa 230 chữ cái |
| Nhãn ngắn trên nút hỏi | chữ sau `ngan:` của câu hỏi đó trong `luat.js`, tối đa 16 chữ cái |
| Biểu tượng và tên ngắn của từng việc ở trang chủ | bảng `O_VIEC` trong `js/man-hinh/nha.js` |
| Đêm mà một điều bắt đầu có hiệu lực | số `tu` của điều đó trong `luat.js` |
| Nhân vật: tên, tuổi, tiểu sử, nét riêng, mặt mũi | `js/du-lieu/nhan-vat.js` |
| Điều chung cuối tờ giấy, câu chuyển lượt, phụ kiện và giá | `js/du-lieu/loi-chung.js` |
| Số lượt mỗi đêm, độ khó, tỉ lệ kẻ lạ | các hằng số ở đầu `js/cong-viec/<số>-<tên>/may.js` |
| Tiền công mỗi đêm | hàm `quaDem` trong `js/man-hinh/ca.js` |
| Màu và kiểu chữ | `assets/css/` |

Lưu ý:

- Đổi **ý nghĩa** của một điều (không chỉ đổi cách viết) thì phải sửa cả phần tính đúng sai, là hàm `xet` trong `may.js` cùng thư mục.
- Sửa chữ hay số của một việc thì ca đang dở của việc đó tự bỏ, người chơi vào lại từ đầu đêm. Các đêm đã qua vẫn còn.
- Sửa cách sinh lượt trong `may.js` thì tăng `PHIEN_BAN` ở `js/loi/luu.js` lên một, để ca đang dở cũ không bị dựng lại sai.

Sửa xong nên chạy các lệnh kiểm tra (cần Node 18 trở lên):

```
node cong-cu/kiem-chu.mjs            # chữ thiếu, số điều sai thứ tự, chỗ trống chưa điền
node cong-cu/doi-chieu.mjs all 20    # chỉ đọc chữ trên màn hình rồi tự xét ai là kẻ lạ, so với phần chấm
node cong-cu/mo-phong.mjs all 20     # máy tự chơi 20 lần mỗi đêm, báo nếu có đêm bị kẹt
node cong-cu/mo-phong.mjs thang-may 500 9  # chỉ một việc, một đêm; chạy nhiều lần thì bắt được cả lỗi hiếm
```

Muốn thử cả giao diện thì cài Playwright (`npm i playwright`), chạy trang ở máy như phần dưới, rồi:

```
node cong-cu/choi-thu.mjs all "1 5 10" 390x664 ky dong phukien
```

Lệnh này mở trình duyệt thật, bấm từng nút để chơi hết đêm, và báo nếu có nút bấm không ăn, có chỗ phải lướt, hay chọn đúng mà vẫn chết. `ky` là mở thêm mọi cửa sổ và mọi phần nói rõ, `dong` là bật chuyển động, `phukien` là thử với người đã mua phụ kiện. Thay `all` bằng `nha` thì chỉ kiểm tra trang chủ và các trang phụ.

## Cấu trúc thư mục

```
index.html
assets/css, assets/font
js/main.js                 khởi động, đổi màn hình theo địa chỉ #/...
js/loi/                    phần lõi: máy sinh đêm, số ngẫu nhiên theo mã, giờ giấc, lưu, âm thanh
js/du-lieu/                nhân vật, chữ dùng chung, danh sách công việc
js/cong-viec/01-xe-buyt/   mỗi việc một thư mục
    luat.js                chữ: điều luật, lời thoại, câu hỏi, cảnh chết
    may.js                 máy tính: sinh lượt, xét đúng sai, tìm lời giải
    giao-dien.js           màn hình chơi: góc máy, lựa chọn, cửa sổ riêng của việc đó
js/man-hinh/               trang chủ, khung một ca (ca.js), cửa sổ, tờ quy tắc, cửa hàng, cài đặt
js/ve/                     mặt nhân vật, cảnh nền, biểu tượng, tượng, 12 cảnh chết (vẽ bằng SVG, không dùng ảnh)
assets/css/khung.css       tờ giấy, cửa sổ, khung màn hình trong ca
assets/css/cong-viec.css   toàn cảnh của từng việc
cong-cu/                   các lệnh kiểm tra ở trên, và gan-so-ban.sh dùng lúc đưa lên
.github/workflows/pages.yml   tự đưa bản mới lên GitHub Pages
```

## Chạy trên máy

Cần một máy chủ nhỏ, không mở thẳng `index.html` được vì trình duyệt chặn module:

```
python3 -m http.server 8000
```

rồi mở http://localhost:8000.

## Đưa lên GitHub Pages

Kho có sẵn tệp `.github/workflows/pages.yml`. Mỗi lần nhánh **main** có thay đổi, kể cả sửa thẳng một tệp trên GitHub, bản mới tự được đưa lên.

- **Settings → Pages → Source** phải để là **GitHub Actions**.
- Xem đang chạy tới đâu, hoặc bấm chạy lại bằng tay, ở tab **Actions** của kho.
- Lúc đưa lên, mỗi tệp được gắn số bản vào đường dẫn, nên người chơi không bao giờ chạy lẫn tệp cũ với tệp mới.

## Dữ liệu người chơi

Tiến trình, xu, ghi chú và ca đang dở lưu trong trình duyệt của từng người (localStorage), không gửi đi đâu. Xóa dữ liệu trình duyệt là mất. Trong **Cài đặt** có nút xóa hết để chơi lại từ đầu.

Nút "Xem quảng cáo" hiện chỉ là chỗ giữ chỗ, chưa gắn quảng cáo thật.

## Phông chữ

Be Vietnam Pro, Patrick Hand, Saira Extra Condensed, giấy phép SIL Open Font License, kèm trong `assets/font`.
