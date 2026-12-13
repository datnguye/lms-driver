/** Thẻ bài and diễn tập for the 10-exercise C/D course, positioned on the generated geometry; texts for trucks and buses. */
const r2 = (v) => Math.round(v * 100) / 100;
const pt = (x, y) => [r2(x), r2(y)];
const vn = (v, d = 1) => String(Number(v.toFixed(d))).replace('.', ',');

export function lessons(course, g) {
  const { startX, k, a, half, x1, yellow2, stop2, foot, stop3, yellow3, Xr, Xj, sensor4, trackTop, c1y, exit4, yellow5, stop5, box, x0, yellow6, Yt, Y2, Rcl, Rn, yellow7, ex7meta, yellow8, stop8, xr2, Xl, Ya, finishY, Yb, Rc, track } = { ...g, xr2: g.xr1 - 1.4 };
  const wb = course.car.wheelbase;
  const fillet = course.path.fillet;
  const veh = k.veh;
  const E = (x) => pt(x, Yb);
  const ex = (no) => course.exercises.find((e) => e.no === no);
  const stopBefore = (line) => line - 0.35 - a / 2;
  const reverse = k.park === 'reverse';

  ex(1).lesson = {
    goal: 'Có lệnh xuất phát thì bật xi nhan trái và cho xe qua vạch xuất phát trong 20 giây.',
    steps: [
      { text: 'Chỉnh ghế, chỉnh gương, thắt dây an toàn', at: E(startX) },
      { text: 'Đạp hết côn và phanh, nổ máy (cần số ở số 0, phanh tay đang kéo)', auto: 'Đạp phanh, nổ máy (cần số ở N hoặc P tùy xe, phanh tay đang kéo)', at: E(startX) },
      { text: 'Đạp côn, vào số 1, giữ côn và phanh, chờ lệnh', auto: 'Giữ phanh, chuyển cần số sang D, chờ lệnh', at: E(startX) },
      { text: 'Nghe «Bắt đầu thi»: bật xi nhan trái, nhả phanh tay', at: E(startX), say: 'start' },
      { text: 'Nhả côn từ từ tới khi xe rung nhẹ (nửa côn), xe bò qua vạch xuất phát', auto: 'Nhả phanh từ từ, xe tự bò qua vạch xuất phát', at: E(x1 + 2.8), mark: E(x1) },
      { text: 'Qua vạch xuất phát khoảng 5 m nghe «tính tong» thứ nhất: tắt xi nhan', at: E(x1 + 5), sound: 'chime' },
    ],
    look: ['Không cần căn vạch: chỉ cần xe đi thẳng giữa làn.', `${cap(veh)} nặng hơn xe con: nhả côn chậm hơn, thêm chút ga khi xe bắt đầu rung để khỏi chết máy (tham khảo).`],
    traps: [
      ['Hồi hộp ngồi chờ, quá 20 giây chưa qua vạch', 'Chỉnh ghế, gương, vào số trước khi máy đọc «Bắt đầu thi». Sau câu đó chỉ còn bật xi nhan, nhả phanh tay và nhả côn.'],
      ['Quên tắt xi nhan sau tiếng «tính tong»', 'Đặt sẵn tay trái lên cần xi nhan, nghe «tính tong» là gạt về.'],
    ],
  };

  ex(2).lesson = {
    goal: 'Dừng trước vạch người đi bộ, mũi xe cách vạch dừng không quá 50 cm, rồi đi tiếp.',
    steps: [
      { text: 'Bánh trước qua vạch vàng nghe «tính tong» thứ hai: đã vào bài 2, chuẩn bị dừng', at: E(yellow2 - wb / 2 + 0.1), mark: E(yellow2), sound: 'chime' },
      { text: 'Đạp côn, phanh từ từ; dừng hẳn khi bánh sau vừa qua vạch vàng', auto: 'Phanh từ từ; dừng hẳn khi bánh sau vừa qua vạch vàng', at: E(stopBefore(stop2)), mark: E(yellow2) },
      { text: 'Nghe «tút»: nhả phanh, nhả côn từ từ, đi tiếp', auto: 'Nghe «tút»: nhả phanh, đi tiếp', at: E(stop2 + 6), sound: 'tut' },
    ],
    look: [
      `Trên sân mẫu này vạch vàng cách vạch dừng ${vn(g.gap)} m, vừa bằng khoảng từ bánh sau tới đầu xe thi mẫu: bánh sau vừa qua vạch vàng thì mũi xe sát vạch dừng.`,
      `Ngồi cao trên ${veh}, bạn không thấy vạch sát đầu xe: căn theo gương và mốc thầy dạy cho đúng xe bạn thi (tham khảo).`,
    ],
    traps: [
      ['Nghe «tính tong» là dừng ngay', '«Tính tong» chỉ báo đã vào bài. Dừng ngay lúc đó thì mũi xe còn xa vạch, bị trừ 5 điểm.'],
      ['Đạp phanh mà quên côn, xe chết máy', 'Xe đang bò số 1: đạp côn và phanh cùng lúc để dừng hẳn.'],
    ],
  };

  ex(3).lesson = {
    goal: 'Dừng trên dốc đúng vạch, giữ xe không tụt, khởi hành trong 30 giây kể từ lúc dừng.',
    steps: [
      { text: 'Lên dốc bằng số 1, chậm đều', at: E(foot + 1) },
      { text: 'Bánh sau vừa qua vạch vàng: đạp côn, phanh dừng hẳn, giữ chân phanh', auto: 'Bánh sau vừa qua vạch vàng: phanh dừng hẳn, giữ chân phanh', at: E(stopBefore(stop3)), mark: E(yellow3) },
      { text: 'Nghe «tút»: máy đã nhận xe dừng. Từ lúc dừng bạn có 30 giây để qua vạch, tụt quá 50 cm là bị đình chỉ', at: E(stopBefore(stop3)), sound: 'tut' },
      { text: 'Kéo phanh tay, nhả phanh chân, nhả côn tới khi xe rung nhẹ, thêm ga (tham khảo, nhiều trường dạy)', auto: 'Kéo phanh tay, chuyển chân sang ga đạp nhẹ (tham khảo)', at: E(stopBefore(stop3)) },
      { text: 'Nhả phanh tay; xe nhích lên thì nhả côn thêm, giữ ga đều', auto: 'Nhả phanh tay, xe nhích lên dốc, giữ ga đều', at: E(stop3 + 4) },
      { text: 'Qua đỉnh dốc, xuống dốc chậm, chân sẵn trên phanh', at: E(foot + 30) },
    ],
    look: ['Mốc dừng giống bài 2: bánh sau vừa qua vạch vàng.', `${cap(veh)} nặng, nhả phanh khi chưa đủ ga là tụt ngay: chờ xe rung nhẹ rồi mới nhả phanh tay.`],
    traps: [
      ['Nhả phanh tay khi chưa có nửa côn, xe tụt dốc', 'Tụt quá 50 cm là bị đình chỉ. Chưa thấy xe rung thì chưa nhả phanh tay.'],
      ['Nhả côn quá nhanh, chết máy', 'Bị trừ 5 điểm, 30 giây vẫn đang tính: đạp côn, phanh, kéo phanh tay, nổ máy lại rồi làm lại từ bước nửa côn.'],
    ],
  };

  const k45 = Math.SQRT1_2 * Rc;
  ex(4).lesson = {
    goal: 'Cho bánh xe bên phải (cả bánh sau) lăn trên vệt bánh xe, rồi qua hai góc vuông không đè vạch.',
    steps: [
      { text: 'Bật xi nhan trái, cua trái vào đường bài', at: pt(Xr - Rc + k45, Yb - Rc + k45) },
      { text: 'Tắt xi nhan. Bánh trước qua vạch cảm biến (không sơn): đã vào bài; đi số 1, thật chậm', at: pt(Xr, sensor4 + 1) },
      { text: 'Căn cho bánh trước bên phải lăn lên vệt, giữ lái thẳng để bánh sau bên phải lăn theo', at: pt(Xr, trackTop + a / 2 + wb / 2 - 0.3), mark: pt(Xr + track / 2, trackTop + a / 2) },
      { text: 'Đi sát mép phải; gương trái ngang góc vuông thứ nhất: đánh hết lái trái', at: pt(Xr, c1y + fillet + 0.3), mark: pt(Xr - half, c1y - half) },
      { text: 'Xe thẳng làn: trả lái. Gương phải ngang góc vuông thứ hai: đánh hết lái phải', at: pt(Xj + fillet + 0.3, c1y), mark: pt(Xj + half, c1y - half) },
      { text: 'Trả lái thẳng, ra khỏi bài (trong 2 phút)', at: pt(Xj, exit4) },
    ],
    look: [
      `Vệt bánh xe dài ${vn(a)} m, bằng chiều dài xe thi; bánh sau lên vệt khi bánh trước đã vào khoảng ${vn(wb)} m: giữ lái thẳng tới khi bánh sau qua hết vệt.`,
      `${cap(veh)} dài, bánh sau đi phía trong bánh trước nhiều hơn xe con: ở góc vuông chờ gương ngang góc mới đánh lái (tham khảo).`,
      'Đi chậm, có thể dừng lại chỉnh lái, miễn xong trong 2 phút (từ 01/03/2027 dừng sai chỗ có thể bị trừ 5 điểm).',
    ],
    traps: [
      ['Không lên vệt bánh xe', 'Bị đình chỉ. Vào bài thật chậm, căn từ xa, đừng chỉnh lái gấp sát vệt.'],
      ['Đánh lái sớm ở góc vuông', 'Bánh sau cắt góc, đè vạch: chờ gương ngang góc.'],
    ],
  };

  ex(5).lesson = {
    goal: 'Dừng đúng vạch khi đèn đỏ, đi khi đèn xanh và qua hết ngã tư trong 20 giây.',
    steps: [
      { text: 'Bánh trước qua vạch vàng: vào bài. Nhìn đèn sớm; đèn xanh thì đi luôn', at: pt(Xj, yellow5 + wb / 2 - 0.1), mark: pt(Xj, yellow5), sound: 'chime' },
      { text: 'Đèn đỏ: đạp côn, phanh dừng, mũi xe cách vạch dừng dưới {tol} cm', auto: 'Đèn đỏ: phanh dừng, mũi xe cách vạch dừng dưới {tol} cm', at: pt(Xj, stop5 + 0.35 + a / 2), mark: pt(Xj, yellow5) },
      { text: 'Nghe «tút», chờ đèn xanh', at: pt(Xj, stop5 + 0.35 + a / 2), sound: 'tut' },
      { text: 'Đèn xanh: nhả côn đi thẳng, qua vạch cuối ngã tư trong 20 giây', auto: 'Đèn xanh: nhả phanh đi thẳng, qua vạch cuối ngã tư trong 20 giây', at: pt(Xj, box[1] - a / 2 - 1), light: 'green' },
    ],
    look: ['Mốc dừng như bài 2: bánh sau vừa qua vạch vàng.', 'Đèn xanh khi bạn tới vạch: đi luôn, không cần dừng. Từ 01/03/2027: đèn vàng mà chưa tới vạch dừng cũng phải dừng.', `${cap(veh)} dài: qua hết ngã tư là cả đuôi xe qua vạch cuối, nên đừng chần chừ khi đèn xanh.`],
    traps: [
      ['Đèn đỏ mà vẫn đi', 'Trừ 10 điểm. Đèn đỏ thì dừng, không vội.'],
      ['Đèn xanh rồi mà còn ngập ngừng', 'Quá 20 giây trừ 5 điểm, quá 30 giây bị đình chỉ. Xanh là đi.'],
    ],
  };

  ex(6).lesson = {
    goal: 'Qua đường vòng quanh co chữ S không để bánh xe đè vạch.',
    steps: [
      { text: 'Bánh trước qua vạch vàng: vào bài; đi số 1, chậm đều, không đạp ga', at: pt(yellow6 - wb / 2 + 0.1, Yt), sound: 'chime' },
      { text: 'Cung thứ nhất (vòng trái): bám sát vạch bên phải, đánh lái theo cung', at: pt(x0 - Rcl, Yt + Rcl) },
      { text: 'Tới chỗ đổi chiều: trả lái từ từ rồi đánh sang phải', at: pt(x0, Yt + 2 * Rcl) },
      { text: 'Cung thứ hai (vòng phải): bám sát vạch bên trái, đánh lái theo cung', at: pt(x0 + Rcl, Yt + 3 * Rcl) },
      { text: 'Ra khỏi cung: trả lái thẳng (trong 2 phút)', at: pt(x0 - 6, Y2) },
    ],
    look: [
      `Mỗi cung là nửa vòng tròn, mép ngoài bán kính ${vn(Rn)} m: bằng bán kính quay vòng nhỏ nhất của xe thi (${vn(k.R)} m) cộng 1,2 m (QCVN 15:2026), nên phải đánh gần hết lái.`,
      'Bánh sau đi phía trong bánh trước: bám lưng cua (phía ngoài) để bánh sau không cán vạch phía trong.',
    ],
    traps: [['Đi nhanh, đánh lái không kịp', 'Đè vạch trừ 5 điểm, còn đè thêm 5 giây lại trừ 5 điểm.']],
  };

  const inYellow = pt(yellow7 - wb / 2 + 0.1, Y2);
  if (reverse) {
    const bay = ex(7).bays[ex(7).examBay];
    ex(7).lesson = {
      goal: 'Lùi xe vào chuồng dọc bên phải, cả xe nằm trong chuồng, nghe «tút» rồi tiến ra qua vạch kết thúc bài.',
      steps: [
        { text: 'Bánh trước qua vạch vàng: vào bài. Chạy sát chuồng, cách khoảng 1 m', at: inYellow, sound: 'chime' },
        { text: 'Vai ngang vạch cuối chuồng thi: đánh hết lái trái, tiến cho đầu xe chếch ra', at: { segment: 1 }, mark: pt(bay[0], bay[3]) },
        { text: 'Đạp côn, phanh dừng, vào số lùi', auto: 'Phanh dừng, chuyển cần số sang R', at: { segment: 1 } },
        { text: 'Đánh hết lái phải, lùi thật chậm; nhìn gương phải canh đuôi xe vào giữa chuồng', at: { segment: 1, frac: 0.4 }, mark: pt(bay[2], bay[3]) },
        { text: 'Xe thẳng chuồng: trả lái, lùi tới khi nghe «tút» (bánh sau qua vạch vàng trong chuồng)', at: { segment: 2, back: 1 }, mark: pt((bay[0] + bay[2]) / 2, ex(7).lines.park[1][1]), sound: 'tut' },
        { text: 'Vào số 1, tiến ra, đánh lái phải về làn, qua vạch kết thúc bài', auto: 'Chuyển cần số sang D, tiến ra, đánh lái phải về làn, qua vạch kết thúc bài', at: { segment: 3, back: 1 } },
      ],
      look: ['Mốc đánh lái: vai bạn ngang vạch cuối chuồng thi.', 'Lùi: hai gương thấy hai vạch chuồng cách đều thân xe là xe đã thẳng.', `Xe tải không nhìn được qua kính sau: chỉ lùi theo gương, đi thật chậm.`],
      traps: [
        ['Lùi tiếp khi đã nghe «tút»', 'Đuôi xe cán ống hơi cuối chuồng: đè vạch, trừ 5 điểm.'],
        ['Tiến ra khi chưa nghe «tút»', 'Trừ 5 điểm, hoặc bị đình chỉ nếu chưa lần nào cả xe nằm trong khu ghép.'],
      ],
    };
  } else {
    const bay = ex(7).bays[ex(7).examBay];
    const deg = Math.round(((ex7meta.theta * 180) / Math.PI) / 5) * 5;
    ex(7).lesson = {
      goal: 'Lùi xe vào chuồng ngang bên phải, xe song song lề, nghe «tút» rồi tiến ra.',
      steps: [
        { text: 'Bánh trước qua vạch vàng: vào bài. Chạy sát hốc, cách khoảng 1 m', at: inYellow, sound: 'chime' },
        { text: tailText(-ex7meta.stopGap), at: { segment: 1 }, mark: pt(bay[0], bay[3]) },
        { text: `Vào số lùi, đánh hết lái phải, lùi chậm; xe chếch khoảng ${deg}° thì đánh hết lái trái`, auto: `Chuyển cần số sang R, đánh hết lái phải, lùi chậm; xe chếch khoảng ${deg}° thì đánh hết lái trái`, at: { segment: 1, frac: 0.5 }, mark: pt(bay[2], bay[3]) },
        { text: 'Xe song song chuồng, bánh sau qua vạch vàng trong chuồng: nghe «tút» thì dừng', at: { segment: 2, back: 1 }, mark: pt(ex(7).lines.park[1][0], (bay[1] + bay[3]) / 2), sound: 'tut' },
        { text: 'Vào số 1, tiến ra, đánh lái trái về làn rồi trả lái', auto: 'Chuyển cần số sang D, tiến ra, đánh lái trái về làn rồi trả lái', at: { segment: 3, back: 1 } },
      ],
      look: [
        `Chuồng thi dài ${vn((5 * a) / 3)} m (5/3 chiều dài xe), rộng ${vn(1.25 * k.b, 2)} m (QCVN 15:2026 Hình 15): chỉ dư khoảng 2/3 thân xe, nên dừng đúng mốc trước khi lùi.`,
        `Xe chếch khoảng ${deg}°: nhìn gương phải thấy góc chuồng phía sau, gương trái thấy làn đường.`,
      ],
      traps: [
        ['Đánh lái trái quá sớm', 'Đuôi xe chưa vào sâu, thân xe chéo ngoài chuồng: không có «tút».'],
        ['Quá 2 phút', 'Trừ 5 điểm mỗi 2 phút. Sai một nhịp thì tiến lên một chút, làm lại bình tĩnh.'],
      ],
    };
  }

  ex(8).lesson = {
    goal: 'Dừng trước đường sắt đúng vạch, rồi đi qua.',
    steps: [
      { text: 'Bánh trước qua vạch vàng: vào bài', at: pt(yellow8 - wb / 2 + 0.1, Y2), mark: pt(yellow8, Y2), sound: 'chime' },
      { text: 'Bánh sau vừa qua vạch vàng: đạp côn, phanh dừng', auto: 'Bánh sau vừa qua vạch vàng: phanh dừng', at: pt(stop8 + 0.35 + a / 2, Y2), mark: pt(yellow8, Y2) },
      { text: 'Nghe «tút», nhìn hai phía rồi đi qua đường sắt', at: pt(xr2 - 6, Y2), sound: 'tut' },
    ],
    look: ['Mốc dừng như bài 2.'],
    traps: [['Không dừng vì không thấy tàu', 'Bài này luôn phải dừng: không dừng trừ 5 điểm.']],
  };

  const atSign = (kind) => pt(Xl, course.signs.find((s) => s.no === 9 && s.kind === kind).y - a / 2);
  ex(9).lesson = {
    goal: `Trong 25 m đầu: lên số 3 và trên {speed} km/h; 25 m sau: về số 2 và dưới {speed} km/h.${k.name === 'D' ? ' Tốc độ 20 hay 24 km/h? Thông tư 12/2025 có chỗ ghi hạng D phải trên 24 km/h, chỗ ghi 20 km/h; trang theo 20 km/h như Thông tư 108/2026 (cách hiểu của trang, chưa kiểm được ở sân thật).' : ''}`,
    steps: [
      { text: 'Vào bài đang đi số 2 (bài này đổi từ số 2 lên số 3)', at: pt(Xl, Ya + 2), manual: true },
      { text: 'Tới biển «Bắt đầu tăng số» nghe «tính tong»: đạp côn, lên số 3, tăng tốc trên {speed} km/h', auto: 'Tới biển «Bắt đầu tăng số»: tăng tốc trên {speed} km/h', at: atSign('gearUp'), sound: 'chime' },
      { text: 'Tới biển «Bắt đầu giảm số»: nhả ga, phanh cho xe dưới {speed} km/h, rồi đạp côn về số 2', auto: 'Tới biển «Bắt đầu giảm số»: nhả ga, phanh cho xe dưới {speed} km/h', at: atSign('gearDown') },
      { text: 'Giữ số 2 tới biển «Kết thúc giảm số»', auto: 'Giữ dưới {speed} km/h tới biển «Kết thúc giảm số»', at: atSign('gearEnd') },
    ],
    look: [`${cap(veh)} tăng tốc chậm: vào bài đã ở số 2, lên số 3 xong đạp ga đều; nhìn đồng hồ vượt vạch {speed} km/h.`],
    traps: [
      ['Tăng ga mà quên lên số', 'Không thay đổi số đúng quy định: trừ 5 điểm; vòng tua quá 4000 lại trừ thêm 5.'],
      ['Về số 2 khi xe còn nhanh', 'Xe giật, dễ chết máy. Nhả ga, phanh nhẹ cho xe chậm rồi mới về số 2.'],
    ],
  };

  ex(10).lesson = {
    goal: 'Bật xi nhan phải, qua vạch kết thúc.',
    steps: [
      { text: 'Bật xi nhan phải trước vạch kết thúc', at: pt(Xl, finishY - 7) },
      { text: 'Qua vạch kết thúc, dừng, kéo phanh tay', at: 'end' },
      { text: 'Nghe máy đọc kết quả', at: 'end', say: 'pass' },
    ],
    look: ['Đừng thả lỏng khi gần xong: quên xi nhan vẫn bị trừ 5 điểm.'],
    traps: [['Quên xi nhan phải', 'Trừ 5 điểm; nếu đang 80 điểm là trượt ngay ở bài cuối.']],
  };

  const H = pt(course.hazards[2].at[0] + a / 2 + 1.6, course.hazards[2].at[1]);
  course.rehearsal = [
    { no: 1, at: E(startX), hear: 'start', scene: 'Bạn đã thắt dây, nổ máy, vào số. Loa đọc «Bắt đầu thi.»', options: [{ text: 'Chỉnh lại ghế và gương cho chắc rồi mới đi', fault: 'startTimeout' }, { text: 'Bật xi nhan trái, nhả phanh tay, nhả côn từ từ tới nửa côn cho xe bò qua vạch', auto: 'Bật xi nhan trái, nhả phanh tay, nhả phanh chân từ từ cho xe bò qua vạch', fault: null }, { text: 'Nhả phanh tay đi luôn, quên xi nhan', fault: 'signalOn' }], why: 'Sau «Bắt đầu thi» bạn có 20 giây để qua vạch: quá 20 giây trừ 5 điểm, quá 30 giây bị đình chỉ. Ghế, gương chỉnh trước khi máy đọc.' },
    { no: 1, at: E(x1 + 5), hear: 'chime', scene: 'Xe vừa qua vạch xuất phát khoảng 5 m, nghe «tính tong» thứ nhất.', options: [{ text: 'Giữ xi nhan trái tới bài sau', fault: 'signalOff' }, { text: 'Tắt xi nhan trái', fault: null }], why: '«Tính tong» lúc này nhắc tắt xi nhan. Gạt về ngay.' },
    { no: 2, at: E(yellow2 - wb / 2 + 0.1), hear: 'chime', scene: 'Bài 2. Bánh trước qua vạch vàng, nghe «tính tong» thứ hai.', options: [{ text: 'Phanh dừng ngay', fault: 'stopShort' }, { text: 'Không thấy người đi bộ nên đi qua luôn', fault: 'noStop' }, { text: 'Đi tiếp chậm, đạp côn và phanh để dừng khi bánh sau vừa qua vạch vàng', auto: 'Đi tiếp chậm, phanh để dừng khi bánh sau vừa qua vạch vàng', fault: null }], why: `«Tính tong» chỉ báo đã vào bài. Mốc dừng là bánh sau qua vạch vàng, khi đó mũi ${veh} sát vạch dừng.` },
    { no: 3, at: E(stopBefore(stop3)), hear: 'tut', scene: 'Bài 3. Xe đã dừng đúng vạch trên dốc, nghe «tút».', options: [{ text: 'Giữ xe bằng phanh tay, nhả côn tới khi xe rung nhẹ, thêm ga rồi mới nhả phanh tay', auto: 'Giữ xe bằng phanh, đặt chân lên ga rồi mới nhả phanh', fault: null }, { text: 'Nhả hết phanh trước, rồi mới tìm nửa côn', auto: 'Nhả hết phanh khi chân chưa đặt lên ga', fault: 'rollback' }, { text: 'Ngồi chờ máy báo được đi', fault: 'slopeTimeout' }], why: `Xe phải được giữ bằng phanh trong lúc bạn tìm nửa côn; ${veh} nặng, nhả hết phanh trước là tụt dốc, quá 50 cm là đình chỉ.`, whyAuto: 'Giữ xe bằng phanh cho tới khi chân đã đặt lên ga, rồi mới nhả.' },
    { no: 4, at: pt(Xr, sensor4 - 1), hear: null, scene: 'Bài 4. Xe vừa vào bài, vệt bánh xe ở phía trước bên phải.', options: [{ text: 'Đi giữa làn như bình thường', fault: 'offTrack' }, { text: 'Đi thật chậm, căn cho bánh trước bên phải lên vệt rồi giữ lái thẳng', fault: null }, { text: 'Tăng ga cho qua nhanh', fault: 'offTrack' }], why: 'Bánh trước và sau bên phải phải lăn trên vệt. Căn từ xa, đi chậm, giữ lái thẳng cho bánh sau theo.' },
    { no: 4, at: pt(Xr, c1y + fillet + 2), hear: null, scene: 'Đầu xe vừa tới ngang góc vuông thứ nhất.', options: [{ text: 'Đánh hết lái trái ngay', fault: 'line' }, { text: 'Đi thêm tới khi gương trái ngang góc vuông, rồi đánh hết lái trái', fault: null }], why: `Bánh sau ${veh} đi phía trong bánh trước khá nhiều. Đánh lái sớm thì bánh sau cắt góc, đè vạch.` },
    { no: 5, at: pt(Xj, yellow5 + wb / 2 - 0.1), hear: 'chime', scene: 'Bài 5. Bánh trước qua vạch vàng, đèn đang đỏ.', options: [{ text: 'Dừng khi bánh sau qua vạch vàng, mũi xe cách vạch dừng dưới {tol} cm, chờ xanh', fault: null }, { text: 'Đã vào bài rồi nên đi qua luôn', fault: 'redLight' }, { text: 'Phanh muộn, mũi xe qua vạch dừng một chút', fault: 'stopOver' }], why: 'Đèn đỏ: dừng trước vạch. Vượt đèn đỏ trừ 10 điểm.' },
    { no: 5, at: pt(Xj, stop5 + 0.35 + a / 2), light: 'green', hear: null, scene: 'Đèn vừa chuyển xanh.', options: [{ text: 'Chờ thêm cho chắc, tới gần hết đèn xanh mới đi', fault: 'lightTimeout' }, { text: 'Nhả côn đi thẳng, qua vạch cuối ngã tư', auto: 'Nhả phanh đi thẳng, qua vạch cuối ngã tư', fault: null }], why: 'Từ lúc đèn xanh bạn có 20 giây để qua hết ngã tư.' },
    { no: 6, at: pt(yellow6 - wb / 2 + 0.1, Yt), hear: 'chime', scene: 'Bài 6. Xe vào đường vòng quanh co.', options: [{ text: 'Lên số cho xe đi nhanh hơn', auto: 'Tăng ga cho xe đi nhanh hơn', fault: 'line' }, { text: 'Đi số 1 thật chậm, bám lưng cua, tới chỗ đổi chiều thì trả lái từ từ', auto: 'Đi thật chậm, bám lưng cua, tới chỗ đổi chiều thì trả lái từ từ', fault: null }], why: 'Xe nhanh thì đánh lái không kịp, dễ đè vạch (trừ 5 điểm, còn đè 5 giây lại trừ thêm).' },
    { no: 0, at: H, hear: 'siren', scene: 'Đang đi, loa báo tín hiệu nguy hiểm và đèn đỏ trên xe bật sáng: tình huống nguy hiểm.', options: [{ text: 'Đi chậm lại, quan sát', fault: 'hazardBrake' }, { text: 'Phanh dừng ngay, bật đèn khẩn cấp; hết còi nghe «tút» thì tắt đèn khẩn cấp rồi đi', fault: null }, { text: 'Phanh dừng, bật đèn khẩn cấp; hết còi đi tiếp luôn', fault: 'hazardOff' }], why: 'Phanh trong 3 giây, bật đèn khẩn cấp trong 5 giây, chờ «tút», tắt rồi mới đi. Thiếu mỗi việc trừ 10 điểm.' },
    ...(reverse
      ? [
          { no: 7, at: { segment: 1 }, hear: null, scene: 'Bài 7. Vai bạn đã ngang vạch cuối chuồng thi, đầu xe chếch ra.', options: [{ text: 'Vào số lùi, đánh hết lái phải, lùi chậm canh gương', auto: 'Chuyển cần số sang R, đánh hết lái phải, lùi chậm canh gương', fault: null }, { text: 'Lùi thẳng rồi mới đánh lái', fault: 'line' }], why: 'Đánh hết lái về phía chuồng ngay từ đầu, xe thẳng chuồng mới trả lái.' },
          { no: 7, at: { segment: 2, back: 1 }, hear: 'tut', scene: 'Xe đang lùi trong chuồng, nghe «tút».', options: [{ text: 'Lùi thêm cho chắc', fault: 'line' }, { text: 'Dừng, vào số 1 rồi tiến ra', auto: 'Dừng, chuyển D rồi tiến ra', fault: null }], why: '«Tút» là máy đã nhận xe vào chuồng. Lùi thêm là cán ống hơi cuối chuồng.' },
        ]
      : [
          { no: 7, at: { segment: 1 }, hear: null, scene: 'Bài 7. Xe đã dừng ở mốc trước chuồng thi.', options: [{ text: 'Vào số lùi, đánh hết lái phải, lùi; xe chếch đủ thì đánh hết lái trái', auto: 'Chuyển R, đánh hết lái phải, lùi; xe chếch đủ thì đánh hết lái trái', fault: null }, { text: 'Đánh hết lái trái rồi lùi', fault: 'line' }], why: 'Lái trái thì đuôi xe văng ra ngoài, không vào được chuồng. Ghép ngang: lái phải đưa đuôi vào hốc, rồi lái trái cho xe song song.' },
          { no: 7, at: { segment: 2, back: 1 }, hear: 'tut', scene: 'Xe đã song song trong chuồng, nghe «tút».', options: [{ text: 'Lùi thêm cho sát đầu chuồng', fault: 'line' }, { text: 'Dừng, vào số 1 rồi tiến ra', auto: 'Dừng, chuyển D rồi tiến ra', fault: null }], why: '«Tút» là máy đã nhận xe vào chuồng. Lùi thêm dễ cán ống hơi đầu hốc.' },
        ]),
    { no: 8, at: pt(stop8 + 0.35 + a / 2, Y2), hear: 'tut', scene: 'Bài 8. Xe dừng đúng vạch trước đường sắt, nghe «tút».', options: [{ text: 'Nhìn hai phía rồi đi qua', fault: null }, { text: 'Nhích thêm cho sát đường ray rồi mới nhìn', fault: 'stopOver' }], why: 'Nghe «tút» là dừng đã được chấp nhận, đi tiếp.' },
    { no: 9, manual: true, at: atSign('gearUp'), hear: 'chime', scene: 'Bài 9. Tới biển «Bắt đầu tăng số», nghe «tính tong».', options: [{ text: 'Giữ số 2, đạp ga cho nhanh', fault: 'gear' }, { text: 'Đạp côn, lên số 3, tăng tốc trên {speed} km/h', fault: null }], why: 'Phải đủ cả hai: lên số 3 và trên {speed} km/h trong đoạn tăng số.' },
    { no: 10, at: pt(Xl, finishY - 7), hear: null, scene: 'Bài 10. Vạch kết thúc ở phía trước.', options: [{ text: 'Bật xi nhan phải rồi qua vạch kết thúc', fault: null }, { text: 'Qua vạch luôn cho nhanh', fault: 'finishSignal' }], why: 'Bài cuối vẫn chấm xi nhan. Đang 80 điểm mà mất 5 là trượt.' },
  ];
}

/** Where the tail stops against the far edge of the exam bay, `past` metres beyond it (negative: still inside), as the drawn car shows. */
function tailText(past) {
  if (Math.abs(past) < 0.5) return 'Đuôi xe ngang mép cuối chuồng thi: dừng';
  return past > 0 ? `Đuôi xe qua chuồng thi khoảng ${vn(past, 0)} m: dừng` : `Đuôi xe còn trong chuồng thi, cách mép cuối chuồng khoảng ${vn(-past, 0)} m: dừng`;
}

function cap(s) {
  return s[0].toUpperCase() + s.slice(1);
}
