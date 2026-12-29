/**
 * The road situations of Học bằng hình, by figure and option. A scene is a `road` with `signs`, `lights`, an officer (`police`), and either
 * - `movers` in the order they go (`with`: together with the one before; `stay`: must not go; `in`: how far along its way it starts), each with its reason `why`, or
 * - movers with their own `go` (`[at, how far along]` points) and `moments` `[until, what happens, what to keep in mind]`, or
 * - nothing that moves: `ways` out of a junction and `parked` vehicles, each allowed (`ok`) or not, with `reads`.
 * A way through a junction is `from`, `to` (N, E, S, W); any other is a `path` of points on the 400×270 figure, after a stretch driven backwards (`reverse`) when there is one. `signal` is the blinker that is on, from slider value `on` to `off`; `both` is the hazard lights.
 */
const you = (rest) => ({ kind: 'you', name: 'xe bạn', ...rest });
const car = (rest) => ({ kind: 'car', name: 'xe con', ...rest });
const truck = (rest) => ({ kind: 'truck', name: 'xe tải', ...rest });
const bus = (rest) => ({ kind: 'bus', name: 'xe khách', ...rest });
const moto = (rest) => ({ kind: 'moto', name: 'xe máy', ...rest });
const bike = (rest) => ({ kind: 'bike', name: 'xe đạp', ...rest });
const ambulance = (rest) => ({ kind: 'ambulance', name: 'cứu thương', ...rest });
const walker = (rest) => ({ kind: 'walker', name: 'người đi bộ', ...rest });

const lightScene = (lamps, movers) => ({ road: 'wide', lights: { W: lamps }, movers });
const LANES = { bus: { from: 'W', to: 'N', lane: 0 }, truck: { from: 'W', to: 'E', lane: 1 }, car: { from: 'W', to: 'S', lane: 2 } };
const STRAIGHT = { east: 158, west: 112 };
const allWays = (no) => ['W', 'N', 'E', 'S'].map((to) => ({ to, ok: !no.includes(to) }));

export const SCENES = {
  turn: {
    right: { road: 'cross', movers: [you({ from: 'S', to: 'E', back: 34, signal: 'right', off: 60, go: [[0, 0], [30, 0.2], [60, 0.4], [100, 1]] })], moments: [[30, 'bật xi nhan phải từ xa, giảm tốc', 'nhìn trước, sau, bên phải'], [60, 'từ từ rẽ phải', 'bánh sau đi sát lề hơn bánh trước'], [100, 'đã vào đường mới', 'tắt xi nhan']] },
    left: { road: 'cross', movers: [you({ from: 'S', to: 'W', back: 34, signal: 'left', off: 60, go: [[0, 0], [30, 0.18], [60, 0.42], [100, 1]] })], moments: [[30, 'bật xi nhan trái từ xa, giảm tốc', 'nhìn quanh, nhất là bên trái'], [60, 'từ từ rẽ trái', 'tới giữa giao lộ mới bẻ lái, không cắt góc'], [100, 'đã vào đường mới', 'tắt xi nhan']] },
    uturn: { road: 'cross', movers: [you({ from: 'S', to: 'S', back: 34, signal: 'left', off: 68, go: [[0, 0], [30, 0.2], [68, 0.46], [100, 1]] })], moments: [[30, 'xem biển có cho quay đầu không', 'bật xi nhan trái, quan sát kỹ'], [68, 'quay đầu với tốc độ thấp', 'chỗ nguy hiểm: đầu xe quay về phía nguy hiểm'], [100, 'đã quay đầu xong', 'tắt xi nhan']] },
    back: { road: 'straight', movers: [you({ reverse: [[270, 158], [90, 158]], go: [[25, 0], [100, 1]] })], moments: [[25, 'nhìn sau, trái, phải', 'có tín hiệu lùi, thấy an toàn mới lùi'], [100, 'lùi chậm', 'thấy không an toàn thì dừng ngay']] },
    branch: { road: 'cross', arms: 'WES', main: ['W', 'E'], signs: [['S', 'yield']], movers: [truck({ from: 'W', to: 'E', go: [[0, 0], [55, 1]] }), you({ from: 'S', to: 'E', signal: 'right', go: [[50, 0], [100, 1]] })], moments: [[50, 'giảm tốc, chờ ở đường nhánh', 'nhường xe trên đường chính, từ hướng nào cũng nhường'], [100, 'đường trống, từ từ ra đường chính', 'xe lớn hay xe nhỏ đều phải nhường']] },
  },
  highway: {
    in: { road: 'highway', aux: 'tăng tốc', movers: [car({ path: [[20, 130], [420, 130]], go: [[0, 0], [45, 1]] }), you({ signal: 'left', off: 75, path: [[20, 167], [150, 167], [220, 167], [290, 130], [430, 130]], go: [[0, 0], [100, 1]] })], moments: [[45, 'chạy trên làn tăng tốc', 'xi nhan trái, nhường xe đang chạy trên cao tốc'], [75, 'đủ khoảng trống, nhập làn', 'tăng tốc cho kịp dòng xe'], [100, 'đã vào làn cao tốc', 'tắt xi nhan, giữ khoảng cách']] },
    out: { road: 'highway', aux: 'giảm tốc', movers: [you({ signal: 'right', off: 60, path: [[20, 130], [150, 130], [222, 167], [300, 167], [430, 167]], go: [[0, 0], [100, 1]] })], moments: [[25, 'thấy biển báo lối ra', 'nhìn sau và bên phải, bật xi nhan phải'], [60, 'chuyển sang làn giảm tốc', 'vào làn này rồi mới giảm tốc'], [100, 'ra khỏi cao tốc', 'lỡ lối ra thì đi tiếp, không được lùi lại']] },
    stop: { road: 'highway', aux: 'dừng khẩn cấp', movers: [you({ signal: 'both', path: [[20, 130], [110, 130], [180, 167], [250, 167]], go: [[0, 0], [100, 1]] }), car({ path: [[-60, 95], [420, 95]], go: [[20, 0], [90, 1]] })], moments: [[60, 'xe gặp sự cố, vào làn dừng khẩn cấp', 'bật đèn cảnh báo'], [100, 'đã dừng trong làn khẩn cấp', 'chỉ khi có sự cố; nghỉ ngơi, chụp ảnh là sai']] },
    pass: { road: 'highway', aux: '', blind: true, movers: [{ kind: 'container', name: 'xe kéo rơ moóc', path: [[190, 130], [250, 130]], go: [[0, 0], [100, 1]] }, you({ signal: 'left', off: 40, path: [[20, 130], [50, 130], [130, 95], [290, 95], [370, 130], [400, 130]], go: [[0, 0], [100, 1]] })], moments: [[25, 'giữ khoảng cách, xin vượt', 'xi nhan trái kèm đèn, còi; đừng bám trong điểm mù'], [75, 'vượt dứt khoát', 'không chạy song song bên cạnh xe dài'], [100, 'trở về làn', 'nhìn gương phải thấy đủ khoảng trống mới về']] },
  },
  rail: {
    clear: { road: 'rail', movers: [you({ path: [[60, 158], [430, 158]], go: [[0, 0], [35, 0.25], [60, 0.25], [100, 1]] })], moments: [[35, 'giảm tốc, tới vạch dừng', 'dừng lại dù không thấy tàu'], [60, 'dừng, nhìn cả hai phía', 'nghe và nhìn, không có tàu mới đi'], [100, 'số thấp, ga nhẹ, qua một mạch', 'không đổi số trên đường ray, tránh chết máy']] },
    train: { road: 'rail', movers: [{ kind: 'train', name: 'tàu', path: [[232, -110], [232, 400]], go: [[25, 0], [75, 1]] }, you({ path: [[60, 158], [430, 158]], go: [[0, 0], [30, 0.25], [80, 0.25], [100, 1]] })], moments: [[30, 'giảm tốc, tới vạch dừng', 'có tàu tới'], [80, 'dừng trước vạch, chờ tàu qua', 'thấy tàu còn xa cũng không vượt'], [100, 'tàu qua hẳn mới đi', 'nhìn lại hai phía lần nữa']] },
    gate: { road: 'rail', gate: true, movers: [you({ path: [[60, 158], [140, 158]], go: [[0, 0], [50, 1]] })], moments: [[50, 'chuông kêu hoặc rào đang hạ: dừng', 'đứng cách rào một khoảng an toàn'], [100, 'chờ rào mở hẳn', 'chờ lâu hay đứng trên dốc thì giữ phanh cho xe đứng yên']] },
  },
  prior: {
    fire: { road: 'cross', movers: [{ kind: 'fire', name: 'chữa cháy', from: 'E', to: 'W', why: 'xe chữa cháy đi làm nhiệm vụ đứng đầu thứ tự ưu tiên' }, ambulance({ from: 'N', to: 'S', why: 'xe cứu thương đi cấp cứu, sau xe chữa cháy' }), car({ from: 'W', to: 'E', why: 'xe thường đi sau mọi xe ưu tiên' })] },
    army: { road: 'cross', movers: [{ kind: 'army', name: 'quân sự', from: 'S', to: 'N', why: 'cùng nhóm ưu tiên với công an, đến từ bên phải xe công an' }, { kind: 'police', name: 'công an', from: 'W', to: 'E', why: 'xe ưu tiên, nhường xe quân sự ở bên phải' }, car({ from: 'E', to: 'W', why: 'xe thường đi sau' })] },
    main: { road: 'cross', main: ['W', 'E'], signs: [['S', 'yield'], ['W', 'main']], movers: [ambulance({ from: 'S', to: 'N', why: 'xe cứu thương đi cấp cứu được đi trước từ mọi hướng, kể cả có biển nhường đường' }), moto({ from: 'W', to: 'E', why: 'ở đường ưu tiên vẫn phải nhường xe ưu tiên' })] },
    inside: { road: 'cross', movers: [car({ name: 'xe con A', from: 'W', to: 'E', in: 0.2, why: 'đã ở trong giao lộ nên đi tiếp cho trống chỗ' }), ambulance({ from: 'N', to: 'S', why: 'xe ưu tiên đi cấp cứu' }), car({ name: 'xe con B', from: 'S', to: 'N', why: 'xe thường, chưa vào giao lộ' })] },
  },
  main: {
    yield: { road: 'cross', main: ['W', 'E'], signs: [['W', 'main'], ['E', 'main'], ['S', 'yield']], movers: [car({ from: 'W', to: 'E', why: 'trên đường ưu tiên, đi thẳng' }), truck({ from: 'E', to: 'S', why: 'cũng trên đường ưu tiên, nhưng rẽ trái nên nhường xe ngược chiều đi thẳng' }), bus({ from: 'S', to: 'N', why: 'có biển nhường đường nên đi cuối' })] },
    bend: { road: 'cross', main: ['W', 'N'], signs: [['S', 'yield'], ['E', 'yield'], ['W', 'mainLeft'], ['N', 'mainRight']], movers: [moto({ from: 'W', to: 'N', signal: 'left', why: 'đi theo đường ưu tiên, dù đường này bẻ góc' }), car({ from: 'E', to: 'W', why: 'cùng đường không ưu tiên, nhưng ở bên phải xe bạn' }), you({ from: 'S', to: 'N', why: 'nhường xe con đến từ bên phải' })] },
    same: { road: 'cross', main: ['N', 'E'], signs: [['W', 'yield'], ['S', 'yield']], movers: [truck({ from: 'S', to: 'N', why: 'hai xe cùng có biển nhường đường: xe đến từ bên phải đi trước' }), car({ from: 'W', to: 'E', why: 'xe tải ở bên phải nên phải nhường' })] },
    stop: { road: 'cross', main: ['W', 'E'], signs: [['S', 'stop'], ['W', 'main']], movers: [car({ from: 'W', to: 'E', why: 'xe máy gặp biển STOP phải dừng và nhường' }), moto({ from: 'S', to: 'N', why: 'đã dừng, thấy trống mới đi' })] },
  },
  equal: {
    three: { road: 'cross', movers: [moto({ from: 'E', to: 'W', why: 'bên phải không có xe nào' }), car({ from: 'S', to: 'N', why: 'nhường xong xe máy ở bên phải' }), truck({ from: 'W', to: 'E', why: 'nhường xong xe con ở bên phải' })] },
    tee: { road: 'cross', arms: 'WES', movers: [truck({ from: 'S', to: 'E', why: 'ở bên phải xe khách nên đi trước' }), bus({ from: 'W', to: 'E', why: 'đi thẳng' }), car({ from: 'E', to: 'S', why: 'rẽ trái nên nhường xe khách đi ngược chiều' })] },
    pair: { road: 'cross', movers: [moto({ from: 'E', to: 'W', why: 'bên phải không có xe; hai xe không cắt nhau nên đi cùng lúc' }), bike({ from: 'E', to: 'N', lane: 1, back: 56, with: true }), car({ name: 'xe con A', from: 'S', to: 'N', why: 'nhường xong hai xe bên phải' }), car({ name: 'xe con B', from: 'W', to: 'N', why: 'rẽ trái, lại có xe A ở bên phải' })] },
  },
  ring: {
    sign: { road: 'ring', signs: [[274, 218, 'ring']], movers: [truck({ from: 'W', to: 'E', in: 0.2, why: 'đang đi trong vòng xuyến, đến từ bên trái xe con' }), car({ from: 'S', to: 'N', why: 'có biển vòng xuyến: nhường xe đến từ bên trái' })] },
    none: { road: 'ring', movers: [moto({ from: 'S', to: 'E', why: 'không có biển vòng xuyến, bên phải trống' }), truck({ from: 'W', to: 'E', why: 'nhường xong xe máy ở bên phải' }), bus({ from: 'N', to: 'S', why: 'nhường xong xe tải ở bên phải' })] },
  },
  give: {
    left: { road: 'cross', movers: [truck({ from: 'N', to: 'S', why: 'đi thẳng, ngược chiều với xe đang muốn rẽ trái' }), you({ from: 'S', to: 'W', why: 'rẽ trái, đèn xanh cũng phải nhường xe ngược chiều' })] },
    right: { road: 'cross', movers: [bike({ from: 'S', to: 'N', lane: 1, why: 'đi thẳng ở bên phải xe bạn' }), you({ from: 'S', to: 'E', back: 42, why: 'rẽ phải sau khi xe đạp đã qua' })] },
    walk: { road: 'cross', movers: [walker({ path: [[250, 78], [250, 194]], why: 'đang qua đường ở chỗ xe bạn sắp rẽ vào' }), you({ from: 'S', to: 'E', why: 'người đi bộ qua hết mới đi' })] },
    long: { road: 'cross', movers: [{ kind: 'rig', name: 'container', signal: 'right', off: 40, path: [[219, 196], [217, 152], [238, 126], [290, 140], [340, 153], [460, 154], [520, 154]], why: 'xe dài rẽ phải, thân xe quét vào phía trong' }, moto({ path: [[236, 256], [236, 200], [234, -30]], why: 'chờ xe dài rẽ xong rồi mới đi' })] },
  },
  light: {
    left: lightScene(['red', 'green', 'green'], [truck({ ...LANES.truck, why: 'mũi tên đi thẳng và rẽ phải đang xanh' }), car({ ...LANES.car, with: true }), bus({ ...LANES.bus, stay: true })]),
    ahead: lightScene(['green', 'red', 'green'], [bus({ ...LANES.bus, why: 'mũi tên rẽ trái và rẽ phải đang xanh' }), car({ ...LANES.car, with: true }), truck({ ...LANES.truck, stay: true })]),
    only: lightScene(['green', 'red', 'red'], [bus({ ...LANES.bus, why: 'chỉ mũi tên rẽ trái xanh' }), truck({ ...LANES.truck, stay: true }), car({ ...LANES.car, stay: true })]),
    right: lightScene(['red', 'red', 'green'], [car({ ...LANES.car, why: 'chỉ mũi tên rẽ phải xanh' }), bus({ ...LANES.bus, stay: true }), truck({ ...LANES.truck, stay: true })]),
  },
  police: {
    up: { road: 'cross', police: 'up', movers: [truck({ from: 'N', to: 'S', in: 0.24, why: 'đã ở trong ngã tư nên được đi tiếp' }), car({ from: 'E', to: 'W', stay: true }), bus({ from: 'W', to: 'E', stay: true }), moto({ from: 'S', to: 'N', stay: true })] },
    side: { road: 'cross', police: 'side', movers: [moto({ from: 'W', to: 'E', why: 'ở bên tay trái, tay phải của người điều khiển' }), truck({ from: 'E', to: 'W', with: true }), car({ from: 'S', to: 'N', stay: true })] },
  },
  lane: {
    board: { road: 'lanes', board: ['car', 'car', 'moto', 'moto'], parked: [bus({ name: 'A', at: [250, 75, 0], ok: true }), moto({ name: 'C', at: [110, 111, 0], ok: false }), car({ name: 'E', at: [150, 147, 0], ok: false }), moto({ name: 'D', at: [280, 183, 0], ok: true })], reads: [['Đi sai', '✕ C: xe máy ở làn ô tô; E: xe con ở làn xe máy'], ['Đi đúng', '✓ A và D']] },
    bus: { road: 'lanes', board: [null, null, null, 'bus'], parked: [car({ name: 'B', at: [120, 57, 0], ok: false }), car({ name: 'A', at: [250, 75, 0], ok: true }), truck({ name: 'D', at: [130, 183, 0], ok: false }), bus({ name: 'G', at: [290, 183, 0], ok: true })], reads: [['Đi sai', '✕ B: đè vạch vàng liền; D: xe tải trong làn xe buýt'], ['Đi đúng', '✓ A và G']] },
    change: { road: 'lanes', movers: [car({ name: 'A', path: [[110, 147], [440, 147]], why: 'giữ nguyên làn của mình' }), car({ name: 'B', signal: 'right', path: [[120, 111], [190, 111], [270, 147], [440, 147]], why: 'chuyển làn nên phải nhường xe đang ở làn đó' })] },
    solid: { road: 'straight', line: 'solid', parked: [car({ at: [214, 134, -90], ok: false }), bus({ at: [95, 158, 0], ok: true })], reads: [['Xe con', '✕ quay đầu đè vạch vàng liền'], ['Xe khách', '✓ đi đúng phần đường bên phải']] },
  },
  ban: {
    left: { road: 'cross', signs: [['S', 'noLeft']], parked: [car({ from: 'S' })], ways: allWays('W'), reads: [['Xe con được đi', '✓ thẳng, rẽ phải, quay đầu'], ['Không được', '✕ rẽ trái']] },
    car: { road: 'cross', signs: [['Eout', 'noCar']], parked: [car({ from: 'S' })], ways: allWays('E'), reads: [['Xe con được đi', '✓ thẳng, rẽ trái, quay đầu'], ['Không được', '✕ vào đường bên phải: biển cấm ô tô; xe máy hai bánh vẫn vào được']] },
    truck: { road: 'cross', signs: [['S', 'rightTruck']], parked: [truck({ from: 'S' })], ways: allWays('WNS'), reads: [['Xe tải được đi', '✓ chỉ rẽ phải'], ['Xe con', '✓ không bị biển này buộc: biển phụ chỉ vẽ xe tải']] },
    ahead: { road: 'cross', signs: [['S', 'ahead']], parked: [car({ from: 'S' })], ways: allWays('WES'), reads: [['Xe con được đi', '✓ chỉ đi thẳng'], ['Không được', '✕ rẽ trái, rẽ phải, quay đầu']] },
    entry: { road: 'cross', signs: [['Nout', 'noEntry']], parked: [truck({ from: 'S' })], ways: allWays('N'), reads: [['Xe tải được đi', '✓ rẽ trái, rẽ phải, quay đầu'], ['Không được', '✕ đi thẳng: đường đó cấm đi ngược chiều']] },
  },
  park: {
    both: { road: 'straight', signs: [[200, 212, 'noStopBoth']], parked: [truck({ at: [120, 170, 0], ok: false }), moto({ at: [290, 172, 0], ok: false })], reads: [['Hai gạch chéo', 'cấm dừng và cấm đỗ'], ['Ai sai', '✕ mọi xe trong đoạn biển có hiệu lực']] },
    only: { road: 'straight', signs: [[200, 214, 'noStopTruck']], parked: [truck({ at: [290, 170, 0], ok: false }), car({ at: [120, 170, 0], ok: true })], reads: [['Biển phụ vẽ xe tải', 'chỉ cấm xe tải'], ['Ai sai', '✕ xe tải; ✓ xe con, xe máy không bị cấm']] },
    single: { road: 'straight', signs: [[200, 214, 'noPark']], parked: [car({ name: 'B', at: [120, 170, 0], ok: true }), car({ name: 'A', at: [250, 100, 0], ok: false })], reads: [['Một gạch chéo', 'cấm đỗ, vẫn cho dừng'], ['Dừng ở đâu', '✓ B sát lề phải; ✕ A bên trái đường']] },
    zebra: { road: 'straight', zebra: 200, parked: [car({ at: [200, 170, 0], ok: false }), truck({ at: [300, 170, 180], ok: false })], reads: [['Xe con', '✕ đứng trên vạch người đi bộ'], ['Xe tải', '✕ đỗ bên trái theo chiều đi của nó']] },
  },
  pass: {
    line: { road: 'straight', line: 'mixed', movers: [truck({ path: [[170, 158], [250, 158]], go: [[0, 0], [100, 1]] }), you({ signal: 'left', off: 45, path: [[50, 158], [110, 158], [160, 112], [270, 112], [330, 158], [380, 158]], go: [[0, 0], [20, 0.12], [100, 1]] })], moments: [[20, 'nhìn vạch, nhìn trước sau, xin vượt', 'vạch đứt nằm phía mình thì được cắt qua'], [80, 'vượt bên trái', '✓ phía mình là vạch đứt'], [100, 'trở về làn', 'xe ở phía vạch liền mà vượt là sai']] },
    right: { road: 'cross', arms: 'WEN', movers: [truck({ from: 'W', to: 'N', signal: 'left', go: [[0, 0.12], [45, 0.3], [100, 0.42]] }), you({ path: [[60, 154], [140, 157], [200, 166], [300, 158], [440, 154]], go: [[45, 0], [100, 1]] })], moments: [[45, 'xe tải bật xi nhan và đang rẽ trái', 'bên phải nó còn trống'], [100, 'vượt bên phải', '✓ xe trước đang rẽ trái thì được vượt bên phải']] },
    cross: { road: 'cross', movers: [truck({ from: 'W', to: 'E', go: [[0, 0], [100, 1]] }), you({ from: 'W', to: 'E', back: 56, go: [[0, 0], [20, 0], [100, 0.6]] })], moments: [[40, 'xe tải chạy tới ngã tư', '✕ không vượt ở nơi đường giao nhau'], [100, 'đi sau, qua khỏi ngã tư', 'muốn vượt thì chờ hết giao lộ']] },
    busy: { road: 'straight', line: 'dashed', movers: [car({ name: 'xe ngược chiều', path: [[380, 112], [-40, 112]], go: [[0, 0], [60, 1]] }), bike({ path: [[180, 166], [260, 166]], go: [[0, 0], [100, 1]] }), you({ signal: 'left', on: 60, off: 85, path: [[40, 158], [130, 158], [190, 112], [320, 112], [380, 158], [430, 158]], go: [[0, 0], [60, 0.2], [100, 1]] })], moments: [[60, 'có xe ngược chiều: đi chậm phía sau', '✕ chưa được vượt'], [100, 'đường trống, báo hiệu rồi mới vượt', 'xe trước đang vượt xe khác thì cũng không vượt']] },
  },
  narrow: {
    sign: { road: 'bridge', signs: [[104, 214, 'giveWay'], [296, 56, 'goFirst']], movers: [truck({ path: [[350, 112], [306, 112], [274, 135], [120, 135], [60, 112], [-60, 112]], why: 'phía xe tải có biển được ưu tiên qua đường hẹp' }), bus({ path: [[50, 158], [94, 158], [126, 135], [280, 135], [340, 158], [460, 158]], why: 'biển tròn viền đỏ: nhường xe ngược chiều' })] },
    hill: { road: 'slope', movers: [{ kind: 'side', name: 'B lên dốc', path: [[60, 210], [290, 118], [310, 113], [440, 113]], why: 'xe đang lên dốc được đi trước: dừng giữa dốc khó đi lại' }, { kind: 'side', name: 'A xuống dốc', path: [[366, 92], [340, 92], [318, 95], [282, 113], [-60, 249]], why: 'xe xuống dốc phải nhường xe lên dốc' }] },
    block: { road: 'straight', line: 'dashed', parked: [{ kind: 'truck', name: 'xe đỗ', at: [220, 162, 0] }], movers: [car({ name: 'xe ngược chiều', path: [[350, 112], [-60, 112]], why: 'làn của xe này không bị vật cản' }), you({ path: [[70, 158], [130, 158], [180, 112], [260, 112], [320, 158], [440, 158]], why: 'phía mình có vật cản nên phải nhường' })] },
  },
  tow: {
    one: { road: 'straight', parked: [truck({ name: 'xe kéo', at: [270, 158, 0], ok: true }), car({ name: 'xe hỏng', at: [150, 158, 0], ok: true })], rope: [168, 245], reads: [['Kéo một ô tô hỏng', '✓ đúng'], ['Điều kiện', 'mỗi xe chỉ kéo một xe, khi xe đó không tự chạy được']] },
    moto: { road: 'straight', parked: [truck({ name: 'xe kéo', at: [270, 158, 0], ok: true }), { kind: 'trike', name: 'mô tô ba bánh', at: [150, 158, 0], ok: false }], rope: [164, 245], reads: [['Kéo mô tô ba bánh', '✕ sai'], ['Vì sao', 'chỉ được kéo ô tô hoặc xe máy chuyên dùng']] },
    two: { road: 'straight', parked: [{ kind: 'container', name: 'đầu kéo, rơ moóc', at: [270, 158, 0], ok: true }, truck({ name: 'kéo thêm', at: [120, 158, 0], ok: false })], rope: [145, 229], reads: [['Kéo thêm một xe nữa', '✕ sai'], ['Vì sao', 'đã kéo sơ mi rơ moóc thì không kéo thêm gì']] },
  },
  care: {
    walk: { road: 'straight', zebra: 250, movers: [walker({ path: [[250, 206], [250, 66]], why: 'người đi bộ đang chờ sang đường: nhường đi trước' }), you({ path: [[130, 158], [440, 158]], why: 'người đi bộ qua hết rồi mới qua vạch' })] },
    rail: { road: 'rail', lamp: true, parked: [car({ at: [140, 158, 0], ok: true }), moto({ at: [196, 166, 0], ok: false, above: true })], reads: [['Xe con', '✓ dừng trước vạch'], ['Xe máy', '✕ quá vạch dừng, sát đường ray']] },
    back: { road: 'straight', movers: [car({ name: 'xe đang lùi', reverse: [[250, 214], [250, 180], [222, 158]], path: [[222, 158], [440, 158]], go: [[0, 0], [38, 0.24], [50, 1]], why: 'đang lùi ra, người lái khó thấy xe bạn' }), you({ path: [[90, 158], [440, 158]], why: 'giảm tốc, dừng lại, chờ xe kia ra hẳn' })] },
  },
};
