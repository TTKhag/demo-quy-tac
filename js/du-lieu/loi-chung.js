// Texts shared by all jobs. Edit freely.

// Printed at the foot of every rule sheet.
export const DIEU_CHUNG = [
  'Điều nào cũng thật, và ngang nhau. Số thứ tự chỉ để gọi tên, không điều nào mạnh hơn điều nào.',
  'Thấy hai điều chỏi nhau là vẫn còn một cách thứ ba, không phạm điều nào.',
  'Chỉ cần dính một dấu hiệu là đủ, dù phần còn lại giống người tới đâu.',
  'Kỳ quặc mà không có trong tờ giấy này thì vẫn là người.',
];

// Between two turns. chuyen = everyday line, suyt = after a turn where a trap was avoided.
export const CHUYEN = {
  'xe-buyt': { chot: 'đóng cửa', chuyen: ['Cửa đóng. Xe chạy.', 'Xe lăn bánh. Đèn trạm lùi lại phía sau.', 'Tài xế không quay lại, chỉ gật đầu.'], suyt: ['Có người trên xe thở dài, như vừa mất một món gì.', 'Trong kính, một bóng người quay sang nhìn bạn. Trên ghế thì không ai quay.', 'Ghế trống kêu cót két. Rồi thôi.'] },
  'khach-san': { chot: 'trả lời khách', chuyen: ['Tiếng chân lên cầu thang, rồi im.', 'Chuông cửa rung nhẹ vì gió.', 'Bảng chìa khóa đung đưa.'], suyt: ['Người khách cười, như thể bạn vừa đoán trúng.', 'Trong gương, có ai đó bỏ tay xuống.', 'Khách đi rồi mà trên quầy còn in năm đầu ngón tay ướt.'] },
  'tong-dai': { chot: 'quyết định', chuyen: ['Đường dây im.', 'Đèn trên tổng đài tắt một ngọn.', 'Bạn gỡ tai nghe ra một lát.'], suyt: ['Trước khi cúp, bên kia gọi đúng tên bạn.', 'Cúp máy rồi mà trong tai nghe vẫn còn tiếng cười nhỏ.', 'Đèn báo cuộc gọi tắt. Dây cắm chưa từng được cắm.'] },
  'ngu-thu': { chot: 'đợi chuông', chuyen: ['Chuông điểm. Từng tiếng một.', 'Hồi chuông tắt. Nhà lại im.'], suyt: ['Chuông tắt. Có ai đó trong phòng bên cũng thở phào.', 'Sàn nhà kêu lên ở chỗ bạn vừa đứng.', 'Một cánh cửa khép lại, rất nhẹ, như không muốn làm phiền.'] },
  'du-tiec': { chot: 'làm vậy', chuyen: ['Tiếng chén đũa lại rộn lên.', 'Ban nhạc đổi bài.', 'Ai đó rót thêm trà cho bạn.'], suyt: ['Cô dâu ngồi quay lưng, khẽ nghiêng đầu về phía bàn bạn.', 'Cả bàn ngừng nhai một nhịp, rồi nhai tiếp.', 'Người vừa hỏi vẫn cười, nhưng đũa đã gãy đôi trong tay.'] },
  'thang-may': { chot: 'đóng cửa', chuyen: ['Cửa khép. Thang chạy.', 'Dây cáp rít lên một tiếng dài.', 'Đèn cabin chớp một cái.'], suyt: ['Trong mặt thép, có người đứng sau bạn vừa lùi lại một bước.', 'Thang rùng mình như vừa bớt đi một người.', 'Có tiếng cào nhẹ dưới sàn cabin. Rồi thôi.'] },
  'bao-tang': { chot: 'xong vòng', chuyen: ['Bạn về ghế trực, đợi vòng sau.', 'Tiếng chân của chính bạn vọng lại từ ba căn phòng.'], suyt: ['Sau lưng bạn, có tiếng khăn khẽ động.', 'Khi bạn quay đi, có ai đó vừa thở ra trong phòng tối.', 'Đếm lại lần nữa. Vẫn đủ. Nhưng có một tượng đang nhìn đồng hồ.'] },
  'giam-thi': { chot: 'chốt', chuyen: ['Tiếng bút lại sột soạt.', 'Quạt trần kêu cót két.', 'Ngoài hành lang có tiếng trống trường.'], suyt: ['Ở cuối lớp, có tiếng tặc lưỡi tiếc rẻ.', 'Trên bảng, viên phấn lăn xuống, tự gãy làm hai.', 'Một thí sinh ngước lên nhìn bạn, rồi cúi xuống gạch bỏ một dòng.'] },
  'chup-anh': { chot: 'bấm máy', chuyen: ['Máy kêu tách một cái.', 'Cả nhà thở ra cùng lúc.', 'Tấm ảnh trôi vào khay thuốc.'], suyt: ['Trong ảnh, có một người đang nhìn lệch sang phía bạn.', 'Cả nhà ra về. Bạn đếm tiếng chân, dư một đôi.', 'Tấm ảnh hiện lên, có một khoảng trống vừa đúng một người.'] },
  'cho-dem': { chot: 'để khách đi', chuyen: ['Khách quay đi, không ngoái lại.', 'Sạp bên cạnh hạ bạt xuống.', 'Gió lùa qua dãy sạp trống.'], suyt: ['Khách cười, chỉ vào sạp: “Bán khéo quá.”', 'Đi được mấy bước, khách dừng lại, đếm trên đầu ngón tay, rồi lắc đầu bỏ đi.', 'Từ gầm sạp, có bàn tay vừa rụt vào.'] },
  'giao-hang': { chot: 'làm vậy', chuyen: ['Bạn sửa lại quai túi, đi tiếp.', 'Đèn đường kêu rè rè.', 'Hẻm phía sau tối dần.'], suyt: ['Cửa đóng lại. Bên trong không có tiếng chân đi vào.', 'Ai đó vừa gọi bạn từ con hẻm mà bạn không chọn.', 'Bóng của bạn bước chậm hơn bạn nửa nhịp, rồi đuổi kịp.'] },
  'phuc-hoi': { chot: 'đóng dấu', chuyen: ['Con dấu hạ xuống. Mực thấm vào giấy cháy.', 'Bạn xếp hồ sơ sang một bên.'], suyt: ['Tro trên mép giấy tự rơi xuống, xếp thành một dấu chấm hết.', 'Trong chồng hồ sơ, có tờ vừa tự lật sang trang.', 'Mùi khét tan đi. Có ai đó vừa thổi tắt một que diêm.'] },
};

export const SANG = [
  'Trời hửng. Bạn đi bộ về nhà, giày dính bùn không biết từ đâu.',
  'Sáu giờ sáng. Tiền đã vào tài khoản. Người chuyển không để tên.',
  'Bạn về tới nhà, khóa cửa hai lần, nằm xuống mà chưa cởi áo khoác.',
  'Xe rác chạy ngang. Bạn mừng vì lần đầu nghe một tiếng ồn bình thường.',
  'Bạn đếm lại những người đã gặp đêm nay. Đếm hai lần, ra hai số khác nhau.',
  'Trong gương nhà tắm chỉ có bạn. Bạn vẫn nhìn thêm một lúc.',
];

export const PHU_KIEN = [
  { id: 'but', ten: 'Bút dạ quang', gia: 150, ta: 'Tô thêm hai màu lên tờ quy tắc, để gom những điều hay đi chung với nhau.' },
  { id: 'xu', ten: 'Đồng xu cũ', gia: 250, ta: 'Chết rồi làm lại thì gặp đúng những người vừa gặp, đúng thứ tự cũ.' },
  { id: 'kinh', ten: 'Kính lúp', gia: 350, ta: 'Mỗi đêm một lần, khoanh giùm bạn một điều đang dính tới lượt này. Không nói vì sao.' },
  { id: 'bua', ten: 'Bùa giấy', gia: 200, ta: 'Dùng một lần rồi cháy. Lần phạm luật kế tiếp, bùa chết thay bạn và cho biết điều vừa phạm.', tieu: true },
];
