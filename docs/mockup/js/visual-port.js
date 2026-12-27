/** What the page's Học bằng hình reads, from the mockup's state. */
const VISUAL_CTX = {
  ui: { get visual() { return S.visual; }, set visual(v) { S.visual = v; }, get learn() { return S.pickNow && { id: S.pickNow.id, chosen: S.pickNow.n }; } },
  progress: { weak: () => ({ learned: S.learned, lastAt: new Map(S.later.map((id, i) => [id, i + 1])) }), selectedRule: (m) => selectedRule(m) },
};
const VISUAL_APP = { ui: VISUAL_CTX.ui, ctx: VISUAL_CTX, module: () => mod(S.route.split('/')[2]), render: () => { custom(); render(); } };
/** Ported from src/web/features/visual/business/scenes.js (keep in step; generated, do not edit by hand): SCENES. */
const VISUAL_SCENES = (() => {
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

const SCENES = {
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
    long: { road: 'cross', movers: [{ kind: 'rig', name: 'container', path: [[219, 196], [217, 152], [238, 126], [290, 140], [340, 153], [460, 154], [520, 154]], why: 'xe dài rẽ phải, thân xe quét vào phía trong' }, moto({ path: [[236, 256], [236, 200], [234, -30]], why: 'chờ xe dài rẽ xong rồi mới đi' })] },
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
    hill: { road: 'slope', movers: [{ kind: 'side', name: 'B lên dốc', path: [[60, 210], [290, 118], [310, 113], [440, 113]], why: 'xe đang lên dốc được đi trước: dừng giữa dốc khó đi lại' }, { kind: 'side', name: 'A xuống dốc', path: [[352, 86], [318, 94], [282, 113], [-60, 249]], why: 'xe xuống dốc phải nhường xe lên dốc' }] },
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
return { SCENES };
})();
/** Ported from src/web/features/visual/business/motion.js (keep in step; generated, do not edit by hand): CENTRE, ROADS, RING, LENGTHS, wayOf, poseOn, turnsOf, turnAt, TRAILER, trailerAt, frame. */
const VISUAL_MOTION = (() => {
/** Where every vehicle of a scene is, the slider at `v` (0 to 100). Angles in degrees, 0 to the right, clockwise. */
const CENTRE = [200, 135];
/** Half the width of a road into a junction, and the lanes on it, from its middle outwards. */
const ROADS = { cross: { half: 40, lanes: [19, 33] }, wide: { half: 57, lanes: [9, 28, 48] }, ring: { half: 32, lanes: [15] } };
const RING = { outer: 88, inner: 38, lane: 63 };
const LENGTHS = { you: 34, youMoto: 24, youTrike: 26, car: 34, side: 40, truck: 46, bus: 54, moto: 24, bike: 22, ambulance: 40, police: 34, fire: 52, army: 46, container: 82, rig: 16, trike: 26, walker: 10, train: 200 };
const ARMS = { S: 0, W: 90, N: 180, E: 270 };
const RAD = Math.PI / 180;
const FAR = 250;
const CURVE_STEPS = 12;
/** Pixels in the longest straight piece of a way, so an arrow can end anywhere along it. */
const PIECE = 12;

const steps = (count, at) => Array.from({ length: count + 1 }, (_, i) => at(i / count));
const bend = ([x0, y0], [x1, y1], [x2, y2]) => steps(CURVE_STEPS, (t) => [(1 - t) ** 2 * x0 + 2 * t * (1 - t) * x1 + t * t * x2, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * y1 + t * t * y2]);

/** Points on a smooth line through `points` (Catmull-Rom). */
function smooth(points) {
  return points.slice(1).flatMap((to, i) => {
    const from = points[i];
    const before = points[i - 1] ?? from;
    const after = points[i + 2] ?? to;
    const mix = (t, k) => 0.5 * (2 * from[k] + (to[k] - before[k]) * t + (2 * before[k] - 5 * from[k] + 4 * to[k] - after[k]) * t * t + (3 * from[k] - before[k] - 3 * to[k] + after[k]) * t ** 3);
    return steps(CURVE_STEPS, (t) => [mix(t, 0), mix(t, 1)]);
  });
}

/** A way through a crossing for someone who comes from the bottom; `turn` is the exit, clockwise from where they came. */
function crossing(turn, x, half, start) {
  const from = [x, start];
  if (turn === 180) return [from, [x, -FAR]];
  if (turn === 270) return [from, ...bend([x, half + 8], [x, x], [half + 8, x]), [FAR, x]];
  if (turn === 90) return [from, ...bend([x, 26], [x, -x], [-26, -x]), [-FAR, -x]];
  return [from, ...bend([x, 14], [x, -12], [0, -12]), ...bend([0, -12], [-x, -12], [-x, 14]), [-x, FAR]];
}

/** The same through a roundabout: round the island anticlockwise. */
function rounding(turn, x, start) {
  const enter = 90 - 20;
  const leave = 90 + 20 - (360 - turn);
  const arc = steps(CURVE_STEPS * 2, (t) => (enter + (leave - enter) * t) * RAD).map((a) => [RING.lane * Math.cos(a), RING.lane * Math.sin(a)]);
  const out = (90 - (360 - turn)) * RAD;
  const side = [x * Math.cos(out + Math.PI / 2), x * Math.sin(out + Math.PI / 2)];
  return [[x, start], [x, RING.outer], ...arc, ...[RING.outer, FAR].map((r) => [r * Math.cos(out) + side[0], r * Math.sin(out) + side[1]])];
}

const rotate = ([x, y], degrees) => [CENTRE[0] + x * Math.cos(degrees * RAD) - y * Math.sin(degrees * RAD), CENTRE[1] + x * Math.sin(degrees * RAD) + y * Math.cos(degrees * RAD)];

function wayPoints(road, { kind, from, to, lane = 0, back = 0 }) {
  const { half, lanes } = ROADS[road];
  const turn = (ARMS[to] - ARMS[from] + 360) % 360;
  const start = (road === 'ring' ? RING.outer + 4 : half + 13) + LENGTHS[kind] / 2 + back;
  return (road === 'ring' ? rounding(turn, lanes[lane], start) : crossing(turn, lanes[lane], half, start)).map((point) => rotate(point, ARMS[from]));
}

/** `points` with the direction faced and the distance covered at each. */
function measured(points, backwards) {
  const fine = points.flatMap((p, i) => (i ? steps(Math.max(1, Math.ceil(Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]) / PIECE)), (t) => [points[i - 1][0] + (p[0] - points[i - 1][0]) * t, points[i - 1][1] + (p[1] - points[i - 1][1]) * t]) : [p]));
  const kept = fine.filter((p, i) => !i || Math.hypot(p[0] - fine[i - 1][0], p[1] - fine[i - 1][1]) > 0.01);
  return kept.slice(1).map((to, i) => ({ from: kept[i], to, long: Math.hypot(to[0] - kept[i][0], to[1] - kept[i][1]), h: Math.atan2(to[1] - kept[i][1], to[0] - kept[i][0]) / RAD + (backwards ? 180 : 0) }));
}

/** The whole way of a mover as straight pieces. */
function wayOf(scene, mover) {
  if (mover.from) return measured(wayPoints(scene.road, mover), false);
  return [...measured(smooth(mover.reverse ?? []), true), ...measured(smooth(mover.path ?? []), false)];
}

/** The pose a part `f` (0 to 1) along `way`. */
function poseOn(way, f) {
  let left = f * way.reduce((sum, piece) => sum + piece.long, 0);
  const piece = way.find((p, i) => { if (left <= p.long || i === way.length - 1) return true; left -= p.long; return false; });
  const t = Math.min(1, left / piece.long);
  return { x: piece.from[0] + (piece.to[0] - piece.from[0]) * t, y: piece.from[1] + (piece.to[1] - piece.from[1]) * t, h: piece.h };
}

/** The turns of a scene whose movers go in order: each the names that go together, and why. */
function turnsOf({ movers = [] }) {
  const turns = [];
  for (const mover of movers.filter((m) => !m.stay)) {
    if (mover.with) turns.at(-1).names.push(mover.name);
    else turns.push({ names: [mover.name], why: mover.why });
  }
  return turns;
}

/** Which turn runs at `v`; -1 before the first. */
const turnAt = (scene, v) => (v > 0 ? Math.min(turnsOf(scene).length - 1, Math.floor((v / 100) * turnsOf(scene).length)) : -1);

/** How far along `way` the last place inside the figure is: whoever goes last stays in the picture. */
function stayIn(way) {
  const total = way.reduce((sum, piece) => sum + piece.long, 0);
  const last = way.findLastIndex(({ to: [x, y] }) => x > 24 && x < 376 && y > 24 && y < 246);
  return way.slice(0, last + 1).reduce((sum, piece) => sum + piece.long, 0) / total;
}

/** The trailer of a lorry whose cab is `f` along `way`: its back wheels are pulled along, so they cut the corner. */
const TRAILER = 62;
function trailerAt(way, f) {
  const [{ from, h }] = way;
  let back = [from[0] - TRAILER * Math.cos(h * RAD), from[1] - TRAILER * Math.sin(h * RAD)];
  let turned = h;
  let cab = { x: from[0], y: from[1] };
  for (const part of steps(60, (t) => t * f)) {
    cab = poseOn(way, part);
    turned = Math.atan2(cab.y - back[1], cab.x - back[0]) / RAD;
    back = [cab.x - TRAILER * Math.cos(turned * RAD), cab.y - TRAILER * Math.sin(turned * RAD)];
  }
  return { x: (cab.x + back[0]) / 2, y: (cab.y + back[1]) / 2, h: turned };
}

function along(go, v) {
  const next = go.findIndex(([at]) => at >= v);
  if (next === 0) return go[0][1];
  if (next < 0) return go.at(-1)[1];
  const [[a, from], [b, to]] = [go[next - 1], go[next]];
  return from + ((v - a) / (b - a)) * (to - from);
}

/** Every mover with its way, how far along it is (`f`), its pose, and whether it still waits. */
function frame(scene, v) {
  const count = turnsOf(scene).length;
  let turn = -1;
  return (scene.movers ?? []).map((mover) => {
    if (!mover.with && !mover.stay) turn += 1;
    const begin = mover.in ?? 0;
    const part = Math.min(1, Math.max(0, (v / 100) * count - turn));
    const way = wayOf(scene, mover);
    const end = mover.kind === 'you' || turn === count - 1 ? stayIn(way) : 1;
    const f = mover.stay ? 0 : Math.min(end, mover.go ? along(mover.go, v) : begin + (1 - begin) * part);
    return { ...mover, way, f, pose: poseOn(way, f), ...(mover.kind === 'rig' ? { trailer: trailerAt(way, f) } : {}), waits: mover.stay || (mover.go ? f === mover.go[0][1] : part === 0) };
  });
}
return { CENTRE, ROADS, RING, LENGTHS, wayOf, poseOn, turnsOf, turnAt, TRAILER, trailerAt, frame };
})();
/** Ported from src/web/features/visual/business/readouts.js (keep in step; generated, do not edit by hand): STROKES, strokeAt, GEARS, clutchState, wheelAngles, brakeState, stopMetres, seatState, launchAt, goesDown, brakeHeat, GRIPS, bendLimit, holdsBend, SIGHTS, sightStop, motoStop, doorHits, READOUTS, PLAYS, DRAWS. */
const VISUAL_READ = (() => {
const { SCENES } = VISUAL_SCENES;
const { turnAt, turnsOf } = VISUAL_MOTION;
const RAD = Math.PI / 180;

/* Cấu tạo, sửa chữa */
const STROKES = ['Nạp', 'Nén', 'Nổ', 'Xả'];
const strokeAt = (v) => Math.min(3, Math.floor(v / 180));
/** Illustrative ratios: the gear times the final drive, at a steady 2000 rpm. */
const GEARS = { R: { name: 'Số lùi', ratio: -14 }, N: { name: 'Số 0', ratio: 0 }, 1: { name: 'Số 1', ratio: 14 }, 3: { name: 'Số 3', ratio: 5.6 }, 5: { name: 'Số 5', ratio: 3.2 } };
const clutchState = (v) => (v < 35 ? 'on' : v > 65 ? 'off' : 'slip');
const wheelRpm = ({ v, opt }) => (clutchState(v) !== 'on' || !GEARS[opt].ratio ? 0 : Math.round(2000 / Math.abs(GEARS[opt].ratio) / 5) * 5);
/** Ackermann: both front wheels roll round one centre, so the inner one turns more. `half` is half the track over the wheelbase. */
function wheelAngles(v) {
  const mean = Math.abs(v) / 15;
  if (!mean) return { inner: 0, outer: 0 };
  const half = 0.29;
  const cot = 1 / Math.tan(mean * RAD);
  return { inner: Math.atan(1 / (cot - half)) / RAD, outer: Math.atan(1 / (cot + half)) / RAD };
}
const brakeState = ({ v, opt }) => (v < 5 ? 'free' : v <= 55 ? 'slow' : opt === 'abs' ? 'pulse' : 'lock');
const LAMP_TEXT = {
  temp: ['Nước làm mát quá nóng', 'Dừng xe chỗ an toàn, để máy nguội. Không mở nắp két nước khi còn nóng.'],
  engine: ['Cần kiểm tra động cơ', 'Đi nhẹ ga, đưa xe đi kiểm tra sớm.'],
  tyre: ['Áp suất lốp không đủ', 'Dừng chỗ an toàn, xem lốp, bơm đúng áp suất.'],
  abs: ['Hệ thống chống bó cứng phanh bị lỗi', 'Phanh thường vẫn dùng được, nhưng phanh gấp dễ bó bánh. Đưa xe đi kiểm tra. Sáng cùng đèn phanh đỏ thì dừng xe ngay chỗ an toàn.'],
  steering: ['Hệ thống lái gặp sự cố', 'Tay lái có thể nặng hẳn. Giảm tốc, dừng chỗ an toàn, gọi thợ.'],
  hazard: ['Xe đang ở tình huống nguy hiểm', 'Nút này do bạn bấm: mọi đèn xi nhan cùng nháy để báo xe khác.'],
  eco: ['Chế độ lái tiết kiệm nhiên liệu đã bật', 'Không phải lỗi, cứ lái bình thường.'],
  handbrake: ['Đang sử dụng phanh đỗ', 'Nhả hết phanh đỗ rồi mới đi.'],
  oil: ['Áp suất dầu ở mức thấp', 'Dừng chỗ an toàn, tắt máy, xem mức dầu, gọi thợ.'],
  door: ['Cửa xe chưa đóng hoặc đóng chưa chặt', 'Dừng lại, đóng chặt từng cửa.'],
  belt: ['Lái xe và người ngồi ghế trước chưa cài dây đai an toàn', 'Cài dây đai rồi mới đi.'],
  fuel: ['Sắp hết nhiên liệu', 'Ghé cây xăng gần nhất.'],
};
const ROAD_TEXT = {
  lights: ['Đèn bắt buộc', 'Đèn chiếu sáng gần và xa, đèn soi biển số, đèn báo hãm (sáng khi phanh, để xe sau biết), đèn tín hiệu. Dàn đèn trên nóc không nằm trong số này.'],
  tyres: ['Bánh và lốp', 'Đủ số lượng, đủ áp suất, không phồng rộp, đúng cỡ. Lốp cùng một trục phải cùng kiểu loại.'],
  exhaust: ['Ống xả và giảm thanh', 'Bắt buộc có bộ phận giảm thanh. Miệng xả không hướng ra trước, không hướng sang phải.'],
  tools: ['Đồ nghề trên xe', 'Con đội nâng xe, búa thoát hiểm phá kính, bình chữa cháy dập lửa.'],
  age: ['Niên hạn sử dụng', 'Tính từ năm sản xuất: xe tải 25 năm, xe chở người trên 8 chỗ 20 năm.'],
};
const lampRead = ({ opt }) => [['Nghĩa', LAMP_TEXT[opt][0]], ['Việc cần làm', LAMP_TEXT[opt][1]]];

/* Kỹ thuật lái */
const G = 9.81;
const metresPerSecond = (kmh) => kmh / 3.6;
/** Metres to stop from `kmh`: `react` seconds before the brakes bite, then at `grip` times gravity. */
const stopMetres = (kmh, grip, react = 1.5) => metresPerSecond(kmh) * react + metresPerSecond(kmh) ** 2 / (2 * grip * G);
/** The seat: how far it is from the pedals, 0 too close, 100 too far. */
const seatState = (v) => (v < 35 ? 'near' : v > 65 ? 'far' : 'good');
/** Moving off, the pedals (0 up, 100 down), the handbrake and how far the car went, by `[v, clutch, brake, gas, handbrake, metres]`. */
const LAUNCH = {
  manual: [[0, 0, 100, 0, 1, 0], [15, 100, 100, 0, 1, 0], [30, 100, 100, 0, 0, 0], [45, 100, 0, 30, 0, 0], [60, 50, 0, 35, 0, 3], [75, 50, 0, 40, 0, 12], [100, 0, 0, 55, 0, 100]],
  rush: [[0, 0, 100, 0, 1, 0], [15, 100, 100, 0, 1, 0], [30, 100, 100, 0, 0, 0], [45, 100, 0, 10, 0, 0], [50, 0, 0, 10, 0, 6], [55, 0, 0, 0, 0, 9], [100, 0, 0, 0, 0, 9]],
  auto: [[0, 0, 100, 0, 1, 0], [30, 0, 100, 0, 1, 0], [45, 0, 100, 0, 0, 0], [60, 0, 0, 0, 0, 5], [100, 0, 0, 45, 0, 100]],
};
function launchAt({ v, opt }) {
  const rows = LAUNCH[opt];
  const next = Math.max(1, rows.findIndex(([at]) => at >= v));
  const [a, b] = [rows[next - 1], rows[next]];
  const [clutch, brake, gas, hand, went] = a.slice(1).map((from, i) => from + ((v - a[0]) / (b[0] - a[0])) * (b[i + 1] - from));
  return { clutch, brake, gas, hand, went };
}
const LAUNCH_TEXT = {
  manual: [[15, 'nhìn quanh xe, đạp hết côn'], [30, 'vào số 1, nhả hết phanh tay'], [45, 'báo hiệu còi, đèn; tăng ga đủ để đi'], [60, 'nhả côn từ từ tới nửa hành trình'], [75, 'giữ nửa côn khoảng 3 giây'], [100, 'vừa tăng ga vừa nhả hết côn']],
  rush: [[19, 'đạp hết côn, phanh chân'], [30, 'vào số 1, nhả phanh tay'], [45, 'mới nhích chút ga'], [55, 'nhả côn cái rụp'], [100, 'đứng im']],
  auto: [[30, 'đạp hết phanh chân, vào số D'], [45, 'nhả phanh đỗ, xem lại có nhầm số không'], [60, 'nhả phanh chân, xe tự lăn'], [100, 'nhẹ chân ga']],
};
const upTo = (rows, v) => rows.find(([until]) => v <= until);
/** On the hill the crest is at 50; going down starts there. */
const goesDown = (v) => v > 50;
const brakeHeat = ({ v, opt }) => (goesDown(v) ? ((v - 50) / 50) * { low: 0.2, high: 0.75, neutral: 1 }[opt] : 0);
/** Radius of the bend, metres, and how well each surface grips. */
const BEND = 45;
const GRIPS = { dry: 0.7, wet: 0.4, mud: 0.2 };
const bendLimit = (opt) => Math.sqrt(GRIPS[opt] * G * BEND) * 3.6;
const holdsBend = ({ v, opt }) => v <= bendLimit(opt);
/** How far ahead a driver sees, metres. */
const SIGHTS = { far: 100, near: 50, fog: 30 };
const WET = { far: 0.7, near: 0.7, fog: 0.4 };
const sightStop = ({ v, opt }) => stopMetres(v, WET[opt], 2);
/** What share of the full grip each way of braking a motorbike uses. */
const MOTO_GRIP = { rear: 0.3, front: 0.5, both: 0.7 };
const motoStop = ({ v, opt }) => stopMetres(v, MOTO_GRIP[opt], 1);
const ROUGH = {
  ditch: [[38, 'số 1, từ từ tới mép rãnh', 'chưa tăng ga'], [46, 'cho hai bánh trước xuống rãnh từ từ', 'vẫn số 1'], [56, 'tăng ga cho bánh trước lên khỏi rãnh', 'rồi nhẹ ga lại'], [66, 'cho bánh sau từ từ xuống rãnh', 'đừng vội tăng số'], [100, 'tăng dần ga cho xe lên hẳn', 'qua rãnh rồi mới tăng số']],
  holes: [[100, 'giảm tốc, số thấp, giữ đều ga', 'chạy nhanh thì xe nảy, khó giữ lái']],
  water: [[8, 'dừng nhìn, ước lượng nước sâu tới đâu', 'sâu quá mức xe qua được thì quay lại'], [90, 'số thấp, giữ đều ga, vững tay lái', 'không dừng, không để máy tắt giữa dòng'], [100, 'lên khỏi nước', 'rà nhẹ phanh cho khô má phanh']],
};
/** The motorbike meets the door when both are where the door opens. */
const doorHits = ({ v, opt }) => opt === 'bike' && v > 35;

const metres = (value) => `${Math.round(value)} m`;
const SEAT_TEXT = { near: ['✕ quá sát', 'tay và gối bị gò, khó đánh lái'], good: ['✓ vừa', 'đạp hết phanh mà gối còn hơi co'], far: ['✕ quá xa', 'phải với chân, đạp phanh không hết'] };

/** A scene: whose turn it is and why, or what happens now, or what holds in it. */
function sceneRead(scene, v) {
  if (scene.reads) return scene.reads;
  if (scene.moments) { const [, now, mind] = upTo(scene.moments, v); return [['Lúc này', now], ['Nhớ', mind]]; }
  const turns = turnsOf(scene);
  const stay = scene.movers.filter((m) => m.stay).map((m) => m.name);
  const waits = stay.length ? [['Phải dừng', `✕ ${stay.join(', ')}`]] : [];
  const no = turnAt(scene, v);
  if (no < 0) return [['Đang đi', 'chưa xe nào'], ['Vì sao', 'kéo thanh để xem ai đi trước'], ...waits];
  return [[turns.length > 1 ? `Đi thứ ${no + 1}/${turns.length}` : 'Được đi', turns[no].names.join(' và ')], ['Vì sao', turns[no].why], ...waits];
}
const sceneReads = Object.fromEntries(Object.entries(SCENES).map(([id, scenes]) => [id, ({ v = 0, opt }) => sceneRead(scenes[opt], v)]));

/** Các ô kết quả: what each figure says in the state `{ v, opt }`, as `[label, text]` pairs. Its keys are the figures the page can draw. */
const READOUTS = {
  engine: ({ v, opt }) => [['Kỳ', `${strokeAt(v) + 1}. ${STROKES[strokeAt(v)]}`], ['Trục khuỷu', v >= 360 ? 'vòng thứ 2' : 'vòng thứ 1'], ['Đốt bằng', opt === 'diesel' ? 'khí nén nóng, dầu tự cháy' : 'tia lửa của bugi']],
  oil({ v, opt }) {
    if (opt === 'first') return [['Mức dầu', 'chưa biết'], ['Vệt dầu', 'lem, chưa đọc được']];
    if (v < 30) return [['Mức dầu', '✕ Thiếu dầu'], ['Vệt dầu', 'dưới vạch tối thiểu']];
    return v > 70 ? [['Mức dầu', '✕ Thừa dầu'], ['Vệt dầu', 'trên vạch tối đa']] : [['Mức dầu', '✓ Đúng mức'], ['Vệt dầu', 'giữa hai vạch']];
  },
  drive(state) {
    const clutch = clutchState(state.v);
    const rpm = wheelRpm(state);
    const wheel = rpm ? `${rpm} vòng/phút${state.opt === 'R' ? ', quay lùi' : ''}` : 'không được kéo';
    return [['Bánh xe', clutch === 'slip' && state.opt !== 'N' ? 'bắt đầu kéo' : wheel], ['Ly hợp', { on: 'nối', slip: 'đang trượt', off: 'ngắt' }[clutch]], ['Động cơ', '2000 vòng/phút']];
  },
  steer({ v, opt }) {
    const { inner, outer } = wheelAngles(v);
    return [['Bánh phía trong cua', v ? `${Math.round(inner)}°` : 'thẳng'], ['Bánh phía ngoài cua', v ? `${Math.round(outer)}°` : 'thẳng'], ['Lực xoay', opt === 'fail' ? 'nặng hẳn, vẫn lái được' : 'nhẹ']];
  },
  brake(state) {
    const now = brakeState(state);
    return [['Bánh xe', { free: 'đang lăn', slow: 'lăn chậm lại', pulse: 'vẫn lăn', lock: '✕ bó cứng, trượt' }[now]], ['Đánh lái tránh', now === 'lock' ? '✕ không ăn lái' : '✓ còn lái được'], ['Đèn phanh', now === 'free' ? 'tắt' : 'sáng']];
  },
  power: ({ opt }) => [['Ắc quy', opt === 'run' ? 'đang được nạp' : 'đang cấp điện'], ['Máy phát', opt === 'run' ? 'nuôi cả xe' : 'chưa làm việc'], ['Để đèn lâu', opt === 'run' ? 'không sao' : 'ắc quy cạn dần']],
  crash({ v, opt }) {
    if (opt === 'glass') return [['Loại kính', 'an toàn, nhiều lớp'], ['Phải đạt', 'nhìn rõ, không rạn, không méo hình']];
    const body = opt === 'none' ? (v > 20 ? '✕ lao về phía trước' : 'chưa bị giữ') : '✓ được giữ trên ghế';
    return [['Thân người', body], ['Đầu', v <= 20 ? 'chưa động' : { none: '✕ hướng vào vô lăng, kính', belt: 'còn lao tới một đoạn', both: '✓ được túi khí đỡ' }[opt]]];
  },
  lamps: lampRead,
  road: ({ opt }) => [ROAD_TEXT[opt]],
  seat({ v, opt }) {
    if (opt === 'hands') return [['Tay trái', 'vị trí 9 đến 10 giờ'], ['Tay phải', 'vị trí 2 đến 4 giờ']];
    if (opt === 'pedals') return [['Chân phải', 'lo cả phanh và ga'], ['Chân trái', 'để yên, không dùng']];
    if (opt === 'handbrake') return [['Nhả', 'bóp khóa hãm, đẩy cần về trước hết hành trình'], ['Bị kẹt', 'kéo cần về sau, đồng thời bóp khóa hãm']];
    return [['Ghế', SEAT_TEXT[seatState(v)][0]], ['Chân và tay', SEAT_TEXT[seatState(v)][1]]];
  },
  launch(state) {
    const stalled = state.opt === 'rush' && state.v >= 55;
    return [['Lúc này', upTo(LAUNCH_TEXT[state.opt], state.v)[1]], ['Xe', stalled ? '✕ giật mạnh rồi chết máy' : launchAt(state).went > 0 ? 'đang lăn bánh' : 'đứng yên']];
  },
  hill(state) {
    const { v, opt } = state;
    if (!goesDown(v)) return [['Xe', { low: '✓ leo đều, đủ sức', high: '✕ yếu dần, dễ chết máy', neutral: '✕ không có sức kéo, tuột lại' }[opt]], ['Gần đỉnh', 'đi chậm, sát bên phải, báo còi đèn']];
    return [['Phanh chân', brakeHeat(state) > 0.6 ? '✕ quá nóng, ăn kém dần' : brakeHeat(state) > 0.3 ? 'đang nóng lên' : '✓ còn mát'], ['Máy ghìm xe', { low: '✓ ghìm nhiều', high: 'ghìm ít', neutral: '✕ không ghìm' }[opt]]];
  },
  curve: (state) => [['Xe', holdsBend(state) ? '✓ bám đường' : '✕ văng ra ngoài cua'], ['Mặt đường này', `giới hạn khoảng ${Math.floor(bendLimit(state.opt) / 5) * 5} km/h, đừng chạy sát mức này`]],
  rough({ v, opt }) { const [, now, mind] = upTo(ROUGH[opt], v); return [['Lúc này', now], ['Nhớ', mind]]; },
  sight(state) {
    const need = sightStop(state);
    return [['Dừng kịp không', need <= SIGHTS[state.opt] ? '✓ kịp' : '✕ không kịp'], ['Nhìn thấy', `khoảng ${SIGHTS[state.opt]} m`], ['Cần để dừng', metres(need)]];
  },
  door: (state) => [['Xe máy phía sau', state.opt === 'clear' ? 'không có' : doorHits(state) ? '✕ đâm vào cửa' : 'đang tới gần'], ['Cánh cửa', state.v === 0 ? 'đóng' : state.v <= 35 ? 'mở hé để nhìn' : 'mở rộng']],
  dash: lampRead,
  moto: (state) => [['Quãng đường dừng', metres(motoStop(state))], ['Nguy cơ', { rear: 'phanh yếu, dừng rất xa', front: '✕ bánh trước dễ bó cứng, ngã xe', both: '✓ dừng ngắn nhất, xe vững' }[state.opt]]],
  ...sceneReads,
};

/** Cho máy chạy: a figure whose slider is time or movement plays by itself, round and round (`loop`) or once. */
const PLAYS = { engine: 'loop', ...Object.fromEntries(['launch', 'hill', 'rough', 'crash', ...Object.keys(SCENES)].map((id) => [id, 'once'])) };

/** What each figure can draw: its options, and how far its slider may go (0 to 100 unless said). */
const DRAWS = Object.fromEntries(Object.entries({
  engine: ['petrol', 'diesel'], oil: ['first', 'wiped'], drive: Object.keys(GEARS), steer: ['ok', 'fail'], brake: ['none', 'abs'], power: ['off', 'start', 'run'], crash: ['none', 'belt', 'both', 'glass'],
  lamps: Object.keys(LAMP_TEXT), dash: Object.keys(LAMP_TEXT), road: Object.keys(ROAD_TEXT), seat: ['seat', 'hands', 'pedals', 'handbrake'], launch: Object.keys(LAUNCH), hill: ['low', 'high', 'neutral'], curve: Object.keys(GRIPS),
  rough: Object.keys(ROUGH), sight: Object.keys(SIGHTS), door: ['clear', 'bike'], moto: Object.keys(MOTO_GRIP), ...Object.fromEntries(Object.entries(SCENES).map(([id, scenes]) => [id, Object.keys(scenes)])),
}).map(([id, options]) => [id, { options, range: { engine: [0, 720], steer: [-450, 450] }[id] ?? [0, 100] }]));
return { STROKES, strokeAt, GEARS, clutchState, wheelAngles, brakeState, stopMetres, seatState, launchAt, goesDown, brakeHeat, GRIPS, bendLimit, holdsBend, SIGHTS, sightStop, motoStop, doorHits, READOUTS, PLAYS, DRAWS };
})();
/** Ported from src/web/features/visual/business/visual.js (keep in step; generated, do not edit by hand): sliderText, sliderOf, sliderSay, visualLessons, playStep, visualProblems. */
const VISUAL_RULES = (() => {
const { READOUTS } = VISUAL_READ;
const isText = (value) => typeof value === 'string' && value.trim() !== '';
function stageLeft(stage, { learned, lastAt }) {
  return stage.ids.filter((id) => !learned.has(id)).sort((a, b) => (lastAt.get(a) ?? 0) - (lastAt.get(b) ?? 0));
}
const steer = (v) => (v ? `${Math.abs(v)}° sang ${v > 0 ? 'phải' : 'trái'}` : 'thẳng');
/** What the slider says, by its `unit`. */
const UNITS = { deg: (v) => `${v}°`, percent: (v) => `${Math.round(v)}%`, kmh: (v) => `${v} km/h`, steer };
const sliderText = ({ unit }, v) => UNITS[unit](v);

/** The slider of a lesson in this state: none when the lesson has none or the option stands still. */
const sliderOf = ({ slider, options }, { opt }) => (slider && !options.items.find((item) => item.id === opt).still ? slider : null);

/** What a screen reader says as the slider moves: the value, then the lesson's main readout. */
const sliderSay = (lesson, state) => `${sliderText(lesson.slider, state.v)}, ${READOUTS[lesson.id](state)[0].join(': ')}`;

/** The lessons of `module`, each with its number, its chapter (its first question's) and the questions still to learn, next one first. */
function visualLessons(module, report) {
  const chapterOf = new Map(module.questions.map((q) => [q.id, q.chapter]));
  return module.visual.map((lesson, i) => ({ ...lesson, no: i + 1, chapter: chapterOf.get(lesson.questions[0]), left: stageLeft({ ids: lesson.questions }, report) }));
}

/** The next value while the figure plays: on from `v`, round again when it loops, null once a single run is over. */
function playStep({ slider }, plays, v) {
  const next = v + slider.max / 144;
  if (plays === 'loop') return next % slider.max;
  return next < slider.max ? next : null;
}

const isList = (value, least, isItem) => Array.isArray(value) && value.length >= least && value.every(isItem);

function lessonProblem(lesson, ids, taken) {
  const { id, ride, slider, options, guess, steps, questions, start } = lesson ?? {};
  if (!Object.hasOwn(DRAWS, id)) return 'không có hình này';
  const { options: known, range: [least, most] } = DRAWS[id];
  if (!['title', 'goal', 'remember', 'simple', 'source'].every((key) => isText(lesson[key]))) return 'thiếu chữ';
  if (![undefined, 'moto', 'trike'].includes(ride)) return 'xe của bạn sai';
  if (slider !== null && !(isText(slider?.label) && [slider.min, slider.max, slider.step].every(Number.isFinite) && slider.min >= least && slider.max <= most && slider.min < slider.max && slider.step > 0 && Object.hasOwn(UNITS, slider.unit))) return 'thanh kéo sai';
  if (!(isText(options?.label) && isList(options.items, 2, (item) => known.includes(item?.id) && isText(item.label)))) return 'lựa chọn sai';
  const isAt = (at) => at !== null && typeof at === 'object' && (at.v === undefined || (slider !== null && Number.isFinite(at.v) && at.v >= slider.min && at.v <= slider.max)) && (at.opt === undefined || options.items.some((item) => item.id === at.opt));
  if (!isAt(start) || start.opt === undefined || (slider !== null && start.v === undefined)) return 'trạng thái đầu sai';
  if (!(isText(guess?.ask) && isText(guess.why) && isList(guess.options, 2, isText) && guess.options.length <= 3 && Number.isInteger(guess.answer) && guess.answer >= 1 && guess.answer <= guess.options.length && isAt(guess.at))) return 'câu đoán sai';
  if (!isList(steps, 1, (step) => isText(step?.title) && isText(step.text) && isAt(step.at))) return 'các bước sai';
  if (!isList(questions, 1, (no) => ids.has(no) && !taken.has(no))) return 'câu hỏi không có trong bộ hoặc đã ở bài khác';
  return '';
}

/** What is wrong with `visual`, the lessons of a module with these `questions`; an empty list when there is nothing. */
function visualProblems(visual, questions) {
  if (visual === undefined) return [];
  if (!isList(visual, 1, () => true)) return ['visual: phải là danh sách bài'];
  const ids = new Set(questions.map((q) => q.id));
  const taken = new Set();
  const figures = new Set();
  return visual.flatMap((lesson, i) => {
    const problem = figures.has(lesson?.id) ? 'hình đã dùng ở bài khác' : lessonProblem(lesson, ids, taken);
    figures.add(lesson?.id);
    if (!problem) lesson.questions.forEach((no) => taken.add(no));
    return problem ? [`visual bài ${i + 1}: ${problem}`] : [];
  });
}
return { sliderText, sliderOf, sliderSay, visualLessons, playStep, visualProblems };
})();
/** Ported from src/web/features/visual/figures/draw.js (keep in step; generated, do not edit by hand): text, box, dot, line, arrow, RAD, n1, body, glass, carBody, rider, trike, RIDES. */
const VISUAL_DRAW = (() => {
/** SVG pieces shared by the figures of Học bằng hình; every figure is the inside of a 400×270 drawing. */
const text = (x, y, words, cls = '', anchor = 'start') => `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}">${words}</text>`;
const box = (x, y, w, h, cls, rx = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="${cls}"/>`;
const dot = (x, y, r, cls) => `<circle cx="${x}" cy="${y}" r="${r}" class="${cls}"/>`;
const line = (d, cls, extra = '') => `<path d="${d}" class="${cls}" ${extra}/>`;
const arrow = (x, y, angle, cls = 'c-ink') => `<path d="M-6 -5 6 0 -6 5Z" class="${cls}" transform="translate(${x} ${y}) rotate(${angle})"/>`;
const RAD = Math.PI / 180;
const n1 = (value) => Number(value.toFixed(1));
/** Bodies seen from above, nose to the right, middle at 0 0. */
const body = (long, wide, cls) => box(-long / 2, -wide / 2, long, wide, `v ${cls}`, 5);
const glass = (long, wide) => box(long / 2 - 13, -wide / 2 + 2.5, 5, wide - 5, 'v-glass', 1.5) + box(-long / 2 + 5, -wide / 2 + 3, 4, wide - 6, 'v-glass', 1.5);
const carBody = (cls, long = 34) => `${body(long, 17, cls)}${glass(long, 17)}`;
const rider = (long, cls) => `${box(-long / 2, -2.5, long, 5, 'v v-tyre', 2.5)}${box(-6, -6, 9, 12, `v ${cls}`, 4)}${dot(1, 0, 4, 'v v-skin')}${line('M7 -7V7', 'v-bar')}`;
const trike = (cls) => `${box(8, -2, 7, 4, 'v v-tyre', 1.5)}${box(-12, -11, 9, 5, 'v v-tyre', 1.5)}${box(-12, 6, 9, 5, 'v v-tyre', 1.5)}${line('M-13 -7H-1L9 -3V3L-1 7H-13Z', `v ${cls}`)}${dot(-3, 0, 4, 'v v-skin')}${line('M5 -7V7', 'v-bar')}`;
/** The learner's own vehicle by the lesson's `ride`: a car unless it says otherwise. */
const RIDES = { car: carBody('v-you'), moto: rider(24, 'v-you'), trike: trike('v-you') };
return { text, box, dot, line, arrow, RAD, n1, body, glass, carBody, rider, trike, RIDES };
})();
/** Ported from src/web/features/visual/figures/car.js (keep in step; generated, do not edit by hand): CAR_FIGURES. */
const VISUAL_CAR = (() => {
const { RAD, RIDES, arrow, body, box, carBody, dot, glass, line, n1, rider, text, trike } = VISUAL_DRAW;
const { GEARS, STROKES, brakeState, clutchState, strokeAt, wheelAngles } = VISUAL_READ;
const STROKE_LOOKS = [['pít tông đi xuống ↓', 'c-cool'], ['pít tông đi lên ↑', 'c-mix'], ['pít tông đi xuống ↓', 'c-hot'], ['pít tông đi lên ↑', 'c-ash']];
function engineFig({ v, opt }) {
  const no = strokeAt(v); const a = v * RAD; const diesel = opt === 'diesel';
  const pinX = 110 + 30 * Math.sin(a); const pinY = 212 - 30 * Math.cos(a);
  const top = 212 - (30 * Math.cos(a) + Math.sqrt(78 ** 2 - (30 * Math.sin(a)) ** 2)) - 20;
  const lift = (k) => (no === k ? 10 * Math.sin((v - k * 180) * RAD) : 0);
  const valve = (x, dy, open) => `<g transform="translate(${x} ${dy.toFixed(1)})">${box(-1.5, 14, 3, 58, 'c-metal', 1)}${line('M-11 74-3 67H3L11 74Z', open ? 'c-on' : 'c-metal')}</g>`;
  const fire = v >= 355 && v <= 400;
  const dots = Array.from({ length: 14 }, (_, i) => dot((76 + ((i * 29) % 68)).toFixed(1), (78 + (((i * 37) % 100) / 100) * Math.max(2, top - 82)).toFixed(1), 1.8, 'c-dot')).join('');
  return `${box(58, 30, 104, 44, 'c-block', 6)}
    ${line('M22 42H92V70H82V58H22Z', 'c-cool soft')}${line('M198 42H128V70H138V58H198Z', 'c-ash soft')}
    ${no === 0 ? arrow(44, 50, 0) : ''}${no === 3 ? arrow(182, 50, 0) : ''}
    ${box(58, 74, 12, 88, 'c-block', 0)}${box(150, 74, 12, 88, 'c-block', 0)}
    ${box(70, 74, 80, (top - 74).toFixed(1), STROKE_LOOKS[no][1], 0)}${dots}
    ${diesel ? line('M106 24H114V68L110 76 106 68Z', fire ? 'c-on' : 'c-metal') : `${box(106, 24, 8, 44, 'c-pale', 2)}${line('M110 68V74M106 77H112', 'c-line')}`}
    ${fire ? (diesel ? line('M110 76 92 84M110 76 102 86M110 76 118 86M110 76 128 84', 'c-spray') : line('M110 72 114 78 109 79 113 86', 'c-bolt')) : ''}
    ${valve(87, lift(0), no === 0)}${valve(133, lift(3), no === 3)}
    ${dot(110, 212, 42, 'c-case')}
    <g transform="rotate(${v} 110 212)">${line('M100 212 104 176H116L120 212 130 236A32 32 0 0 1 90 236Z', 'c-dark')}</g>
    ${line(`M${pinX.toFixed(1)} ${pinY.toFixed(1)}L110 ${(top + 20).toFixed(1)}`, 'c-rod')}
    ${box(71, top.toFixed(1), 78, 32, 'c-metal', 4)}${line(`M71 ${(top + 6).toFixed(1)}H149M71 ${(top + 11).toFixed(1)}H149`, 'c-line thin')}
    ${text(110, (top + 27).toFixed(1), 'pít tông', 'c-onmetal sm', 'middle')}
    ${dot(pinX.toFixed(1), pinY.toFixed(1), 6, 'c-pale')}${dot(110, 212, 6, 'c-pale')}
    ${text(6, 28, 'van nạp')}${text(168, 28, 'van xả')}${text(158, 190, 'thanh')}${text(158, 206, 'truyền')}${text(8, 208, 'trục')}${text(8, 224, 'khuỷu')}
    ${STROKES.map((name, i) => `${box(236, 36 + i * 54, 160, 48, i === no ? 'c-tile now' : 'c-tile', 8)}${text(246, 56 + i * 54, `${i + 1}. ${name}${i === 2 ? ' (sinh công)' : ''}`, 'b')}${text(246, 75 + i * 54, STROKE_LOOKS[i][0], 'sm')}`).join('')}`;
}

function oilFig({ v, opt }) {
  const level = 240 - v * 0.62; const mark = 190 - (v - 30) * 2; const flows = v >= 30; const foam = v >= 84; const wiped = opt === 'wiped';
  return `${line('M20 24H190V172H176L164 244H46L34 172H20Z', 'c-block')}${line('M32 36H178V166H166L155 236H55L44 166H32Z', 'c-room')}
    ${line(`M${(55 - ((236 - level) / 70) * 11).toFixed(1)} ${level.toFixed(1)}H${(155 + ((236 - level) / 70) * 11).toFixed(1)}L155 236H55Z`, 'c-oil')}
    ${dot(105, 150, 38, 'c-dark')}${dot(105, 150, 9, 'c-pale')}
    ${foam ? [[78, 180], [92, 186], [106, 184], [120, 187], [132, 180], [99, 176], [116, 176]].map(([x, y], i) => dot(x, y, 4 + (i % 3), 'c-foam')).join('') : ''}
    ${line('M66 222V120H105V141M66 120V60H150M84 60V74M118 60V74M150 60V74', `c-pipe${flows ? ' flow' : ''}`)}
    ${dot(66, 222, 8, flows ? 'c-on' : 'c-metal')}
    ${text(158, 262, 'các-te', '', 'middle')}${text(24, 262, 'bơm dầu')}
    ${text(105, 16, 'khi máy chạy', 'b', 'middle')}${text(300, 20, 'que thăm (tắt máy)', 'b', 'middle')}${box(278, 30, 20, 224, 'c-pale', 5)}
    ${wiped ? box(278, mark.toFixed(1), 20, (254 - mark).toFixed(1), 'c-oil', 5) : line('M278 62Q286 54 290 70T298 60V92Q290 84 288 104T278 98ZM278 122Q290 116 298 130V150Q286 142 278 156ZM278 176Q288 168 298 182V249Q298 254 293 254H283Q278 254 278 249Z', 'c-oil')}
    ${line('M270 110H306M270 190H306', 'c-line')}${text(312, 115, 'tối đa')}${text(312, 195, 'tối thiểu')}
    ${wiped ? arrow(262, mark.toFixed(1), 0, 'c-onfill') : text(312, 155, 'khó đọc', 'sm')}`;
}

function driveFig({ v, opt }) {
  const state = clutchState(v); const joined = state !== 'off'; const drives = joined && opt !== 'N'; const back = opt === 'R' ? ' back' : '';
  const live = (on) => (on ? 'c-on' : 'c-metal'); const gap = state === 'off' ? (v * 0.16).toFixed(1) : '0'; const run = drives ? `style="--run:${12 * Math.round(40 / Math.abs(GEARS[opt].ratio) / (state === 'slip' ? 2 : 1))}px"` : '';
  const wheel = (y) => `${box(284, y, 76, 30, 'c-tyre', 7)}${line(`M288 ${y + 15}H356`, `c-tread${drives ? ` spin${back}` : ''}`, run)}`;
  return `${box(6, 84, 78, 72, 'c-on', 8)}${text(45, 125, 'động cơ', 'c-ononfill', 'middle')}
    ${line('M84 120H96', 'c-shaft on')}${box(96, 92, 7, 56, 'c-on', 2)}<g transform="translate(${gap} 0)">${box(104, 92, 7, 56, state === 'slip' ? 'c-slip' : live(joined), 2)}${line(`M111 120H${(136 - gap).toFixed(1)}`, `c-shaft${joined ? ' on' : ''}`)}</g>
    ${text(110, 172, { on: 'ly hợp: nối', slip: 'ly hợp: trượt', off: 'ly hợp: ngắt' }[state], '', 'middle')}
    ${box(136, 88, 68, 64, live(drives), 8)}${text(170, 114, 'hộp số', drives ? 'c-ononfill' : 'c-onmetal', 'middle')}${text(170, 138, GEARS[opt].name, `b ${drives ? 'c-ononfill' : 'c-onmetal'}`, 'middle')}
    ${line('M204 120H302', `c-shaft${drives ? ' on' : ''}`)}${drives ? line('M206 120H300', `c-tread thin spin${back}`, run) : ''}${text(259, 147, 'trục các đăng', '', 'middle')}
    ${line('M322 48V192', `c-shaft${drives ? ' on' : ''}`)}${dot(322, 120, 21, live(drives))}${text(350, 125, 'vi sai')}
    ${wheel(20)}${wheel(190)}${text(322, 240, 'bánh xe chủ động', '', 'middle')}
    ${drives ? arrow(382, 35, opt === 'R' ? 0 : 180, 'c-onfill') + arrow(382, 205, opt === 'R' ? 0 : 180, 'c-onfill') : ''}
    <g transform="rotate(${(v * 0.24).toFixed(1)} 20 196)">${line('M20 196 58 222', 'c-rod')}${box(48, 214, 26, 9, 'c-dark', 3)}</g>${dot(20, 196, 5, 'c-pale')}${text(84, 240, 'chân côn')}`;
}

function steerFig({ v, opt }) {
  const { inner, outer } = wheelAngles(v); const right = v > 0; const sign = Math.sign(v);
  const [la, ra] = [sign * (right ? outer : inner), sign * (right ? inner : outer)];
  const tip = (x, deg) => [x - 33 * Math.sin(deg * RAD), 92 + 33 * Math.cos(deg * RAD)];
  const [l, r] = [tip(84, la), tip(316, ra)]; const shift = -33 * Math.sin((v / 15) * RAD);
  const wheel = (x, deg) => `<g transform="rotate(${deg.toFixed(1)} ${x} 92)">${box(x - 14, 58, 28, 68, 'c-tyre', 8)}${line(`M${x} 62V122`, 'c-tread')}${line(`M${x} 92V125`, 'c-rod slim')}</g>`;
  return `${line('M98 92H302', 'c-line thin')}${wheel(84, la)}${wheel(316, ra)}
    ${line(`M${l[0].toFixed(1)} ${l[1].toFixed(1)} ${(136 + shift).toFixed(1)} 134M${r[0].toFixed(1)} ${r[1].toFixed(1)} ${(264 + shift).toFixed(1)} 134`, 'c-rod slim')}
    ${box((136 + shift).toFixed(1), 129, 128, 10, 'c-on', 3)}${box(150, 124, 100, 20, 'c-block see', 5)}
    ${line('M170 140V214', `c-shaft${opt === 'fail' ? '' : ' on'}`)}${dot(170, 134, 9, 'c-pale')}
    <g transform="rotate(${v} 170 218)">${dot(170, 218, 38, 'c-rim')}${line('M134 218H206M170 218V254', 'c-rim')}${dot(170, 183, 4, 'c-onfill')}</g>${dot(170, 218, 9, 'c-dark')}
    <g transform="translate(200 84) rotate(${(v / 15).toFixed(1)})">${line('M0 0V-52', 'c-way')}${arrow(0, -56, -90, 'c-onfill')}</g>
    ${text(222, 232, 'vô lăng')}${text(262, 164, 'thanh răng')}${text(8, 26, 'bánh trái')}${text(392, 26, 'bánh phải', '', 'end')}
    ${box(222, 184, 130, 26, opt === 'fail' ? 'c-tile bad' : 'c-tile now', 6)}${text(287, 202, opt === 'fail' ? 'trợ lực: hỏng' : 'trợ lực: tốt', 'sm', 'middle')}`;
}

function brakeFig({ v, opt }) {
  const state = brakeState({ v, opt }); const on = state !== 'free'; const gap = on ? 0 : 7; const pipe = `c-pipe${on ? ' flow' : ''}${state === 'pulse' ? ' pulse' : ''}`;
  return `<g transform="rotate(${(-v * 0.16).toFixed(1)} 24 40)">${line('M24 40 34 116', 'c-rod')}${box(20, 114, 32, 9, 'c-dark', 3)}</g>${dot(24, 40, 5, 'c-pale')}
    ${box(66, 62, 74, 28, 'c-block', 5)}${box((79 + v * 0.22).toFixed(1), 67, (55 - v * 0.22).toFixed(1), 18, 'c-oil', 2)}${box((72 + v * 0.22).toFixed(1), 67, 7, 18, 'c-dark', 1)}${line(`M34 76H${(72 + v * 0.22).toFixed(1)}`, 'c-rod slim')}
    ${line('M140 76H172V44H212', pipe)}
    ${line('M176 36H252V128H236V52H192V128H176Z', 'c-block')}${box(210, 58, 8, 104, 'c-metal', 2)}${box(192 + 10 - gap, 76, 8, 42, on ? 'c-on' : 'c-pale', 1)}${box(218 + gap, 76, 8, 42, on ? 'c-on' : 'c-pale', 1)}
    ${text(56, 52, 'xi lanh chính')}${text(4, 144, 'bàn đạp')}${text(214, 180, 'đĩa phanh', '', 'middle')}${text(214, 26, { free: 'má phanh rời đĩa', slow: 'má phanh ép đĩa', pulse: 'má phanh ép, nhả liên tục', lock: 'má phanh ép chặt' }[state], '', 'middle')}
    <g class="${state === 'lock' ? '' : `c-roll${on ? ' slow' : ''}`}">${dot(330, 106, 46, 'c-tyre')}${dot(330, 106, 29, 'c-metal')}${line('M330 78V134M302 106H358M310 86 350 126M350 86 310 126', 'c-line')}</g>
    ${line('M272 153H396', 'c-line')}${state === 'lock' ? line('M276 159H320M282 165H314', 'c-skid') : ''}
    ${text(334, 182, { free: 'bánh đang lăn', slow: 'bánh lăn chậm lại', pulse: 'bánh vẫn lăn', lock: '✕ bánh bó cứng' }[state], state === 'lock' ? 'b c-badtext' : '', 'middle')}
    ${line('M20 254V214Q22 204 34 202L46 184H112L124 202Q136 204 138 214V254Z', 'c-block')}${line('M52 190H106L114 204H44Z', 'c-glass')}${box(26, 214, 24, 12, on ? 'c-hot' : 'c-dim', 3)}${box(108, 214, 24, 12, on ? 'c-hot' : 'c-dim', 3)}${text(150, 224, on ? 'đèn phanh sáng' : 'đèn phanh tắt')}
    ${text(150, 246, opt === 'abs' ? 'ABS: đang hoạt động tốt' : 'ABS: không có hoặc hỏng', 'sm')}`;
}

function powerFig({ opt }) {
  const start = opt === 'start'; const run = opt === 'run';
  const flow = (d, x, y, deg) => `${line(d, 'c-pipe flow')}${arrow(x, y, deg, 'c-onfill')}`;
  return `${line('M70 160V120H330V160M200 92V120M330 92V120', 'c-pipe')}
    ${run ? flow('M200 92V120H70V160', 130, 120, 180) + flow('M200 92V120H330V160', 270, 120, 0) : flow('M70 160V120H330V160', 150, 120, 0)}${start ? flow('M330 120V92', 330, 106, -90) : ''}
    ${box(16, 160, 108, 58, 'c-dark', 6)}${box(32, 152, 16, 9, 'c-metal', 2)}${box(92, 152, 16, 9, 'c-metal', 2)}${text(70, 194, 'ắc quy', 'c-ononfill b', 'middle')}${text(40, 176, '+', 'c-ononfill b', 'middle')}${text(100, 176, '−', 'c-ononfill b', 'middle')}
    ${text(70, 240, run ? 'đang được nạp' : 'đang cấp điện', run ? '' : 'b', 'middle')}
    ${dot(200, 62, 31, run ? 'c-on' : 'c-metal')}${text(200, 58, 'máy', run ? 'c-ononfill' : 'c-onmetal', 'middle')}${text(200, 74, 'phát', run ? 'c-ononfill' : 'c-onmetal', 'middle')}${text(200, 22, run ? 'đang phát điện' : start ? 'chưa cấp điện' : 'đứng yên', run ? 'b' : '', 'middle')}
    ${dot(330, 62, 31, start ? 'c-on' : 'c-metal')}${text(330, 58, 'máy', start ? 'c-ononfill' : 'c-onmetal', 'middle')}${text(330, 74, 'đề', start ? 'c-ononfill' : 'c-onmetal', 'middle')}${text(330, 22, start ? 'đang quay máy' : 'nghỉ', start ? 'b' : '', 'middle')}
    ${box(276, 160, 108, 58, 'c-block', 6)}${line('M302 178A12 12 0 0 1 302 202Q292 190 302 178ZM312 180H324M314 190H326M312 200H324', 'c-lamp')}${box(340, 178, 32, 24, 'c-glass', 3)}${text(330, 240, 'đèn, màn hình, còi', '', 'middle')}`;
}

const crashShift = ({ v }) => Math.min(1, Math.max(0, (v - 20) / 60));
function crashFig({ v, opt }) {
  const k = crashShift({ v }); const free = opt === 'none'; const lean = k * (free ? 30 : 24); const [sin, cos] = [Math.sin(lean * RAD), Math.cos(lean * RAD)]; const bag = opt === 'both' ? Math.min(1, Math.max(0, (v - 15) / 30)) : 0; const crush = Math.min(1, Math.max(0, (v - 15) / 50)) * 34; const shift = Math.min(1, v / 15) * 18 + crush;
  return `${box(384, 70, 12, 176, 'c-dark', 0)}${line('M4 246H396', 'c-line')}<g transform="translate(${shift.toFixed(1)} 0)">${line(`M8 226V120Q10 92 44 84L92 30H214L276 100 ${(366 - crush).toFixed(0)} 116V226Z`, 'c-shell')}${line('M214 34 270 98', `c-windscreen${opt === 'glass' ? ' now' : ''}`)}
    ${dot(66, 226, 20, 'c-tyre')}${dot(306, 226, 20, 'c-tyre')}
    ${line('M62 96Q56 92 54 102L66 188Q68 200 80 200H140V186H88L74 102Q72 96 62 96Z', 'c-dark')}
    ${line('M276 128 204 118', 'c-rod slim')}${line('M196 96 208 138', 'c-rim')}
    ${bag ? `<ellipse cx="${(200 - 24 * bag).toFixed(1)}" cy="112" rx="${(26 * bag).toFixed(1)}" ry="${(34 * bag).toFixed(1)}" class="c-pale line"/>` : ''}
    <g transform="translate(${(free ? k * 46 : 0).toFixed(1)} 0)">${line('M98 180H156L176 214', 'c-limb')}<g transform="rotate(${lean.toFixed(1)} 98 180)">${line('M98 180 88 112', 'c-body')}${dot(94, 76, 17, 'c-skin')}${line('M92 122 128 146 156 132', 'c-limb arm')}</g></g>
    ${free ? '' : line(`M74 104 ${(98 + 12 * cos + 52 * sin).toFixed(1)} ${(180 + 12 * sin - 52 * cos).toFixed(1)} 108 178M78 184 108 178`, 'c-belt')}
    ${text(130, 22, 'kính chắn gió nhiều lớp', opt === 'glass' ? 'b' : '', 'start')}${free ? '' : text(100, 216, 'dây đai', 'halo')}${bag ? text(214, 158, 'túi khí', 'halo') : ''}
    ${v > 0 ? '' : `${line('M320 170H352', 'c-way')}${arrow(356, 170, 0, 'c-onfill')}`}</g>`;
}

function roadFig({ opt }) {
  if (opt === 'tools') {
    return `${line('M24 200H120M34 200 72 160 110 200M34 120 72 160 110 120M24 116H120', 'c-rod')}${box(20, 200, 104, 10, 'c-dark', 2)}${box(48, 104, 48, 12, 'c-dark', 2)}${line('M8 160H132', 'c-line')}${text(72, 242, 'con đội', 'b', 'middle')}
      ${box(192, 104, 16, 104, 'c-on', 6)}${line('M158 102 180 91H220L242 102 220 113H180Z', 'c-metal')}${text(200, 242, 'búa thoát hiểm', 'b', 'middle')}
      ${box(306, 100, 52, 110, 'c-red', 14)}${box(322, 80, 20, 20, 'c-dark', 3)}${line('M342 86H366Q374 88 372 104L364 150M322 84 304 74', 'c-line')}${box(316, 132, 32, 34, 'c-pale', 3)}${text(332, 242, 'bình chữa cháy', 'b', 'middle')}
      ${text(72, 40, 'nâng xe', '', 'middle')}${text(200, 40, 'phá kính', '', 'middle')}${text(332, 40, 'dập lửa', '', 'middle')}`;
  }
  if (opt === 'age') {
    const row = (y, name, years, w) => `${text(12, y, name)}${box(12, y + 10, 376, 22, 'c-dim', 6)}${w ? box(12, y + 10, w, 22, 'c-on', 6) : ''}${text(w ? w + 22 : 24, y + 26, years, 'b')}`;
    return `${row(44, 'xe tải', '25 năm', 280)}${row(116, 'xe chở người trên 8 chỗ (không kể lái xe)', '20 năm', 224)}${row(188, 'xe chở người tới 8 chỗ (không kể lái xe)', 'không áp dụng niên hạn', 0)}`;
  }
  const lit = (id, cls) => (opt === id ? 'c-on' : cls);
  const wheel = (x) => `${dot(x, 196, 34, lit('tyres', 'c-tyre'))}${dot(x, 196, 19, 'c-metal')}${dot(x, 196, 5, 'c-dark')}`;
  return `${line('M4 230H396', 'c-line')}${line('M20 196V158Q22 138 52 134L104 126 146 84Q152 78 164 78H268Q282 78 292 88L330 126 368 132Q380 136 380 150V196Z', 'c-block')}
    ${line('M124 126 156 94H206V126ZM218 126V94H266Q274 94 280 100L304 126Z', 'c-glass')}${line('M212 94V190M110 190H290', 'c-line thin')}
    ${box(18, 146, 30, 16, opt === 'lights' ? 'c-lit' : 'c-pale', 6)}${box(362, 144, 18, 18, 'c-hot', 4)}
    ${line('M130 204H262M264 204H388', `c-shaft${opt === 'exhaust' ? ' on' : ''}`)}${box(196, 197, 52, 15, lit('exhaust', 'c-metal'), 6)}${wheel(92)}${wheel(306)}
    ${opt === 'lights' ? `${box(52, 148, 12, 10, 'c-lit', 2)}${text(8, 104, 'đèn tín hiệu,')}${text(8, 122, 'đèn gần, xa')}${text(392, 50, 'đèn báo hãm,', '', 'end')}${text(392, 68, 'đèn soi biển số', '', 'end')}${line('M371 76V138', 'c-line thin')}` : ''}
    ${opt === 'tyres' ? `${text(200, 252, 'cùng một trục: cùng kiểu loại', '', 'middle')}` : ''}
    ${opt === 'exhaust' ? `${text(200, 250, 'bộ giảm thanh', '', 'middle')}${text(392, 250, 'miệng xả ở sau', '', 'end')}` : ''}
    ${text(12, 30, '← xe chạy hướng này')}`;
}
/** Cấu tạo ô tô, one pure function per lesson: the state in, the drawing out. */
const CAR_FIGURES = { engine: engineFig, oil: oilFig, drive: driveFig, steer: steerFig, brake: brakeFig, power: powerFig, crash: crashFig, road: roadFig };
return { CAR_FIGURES };
})();
/** Ported from src/web/features/visual/figures/lamps.js (keep in step; generated, do not edit by hand): LAMP_FIGURES. */
const VISUAL_LAMPS = (() => {
const { RAD, RIDES, arrow, body, box, carBody, dot, glass, line, n1, rider, text, trike } = VISUAL_DRAW;
/** The warning lamps, drawn in a 40×40 box. */
const LAMPS = {
  temp: ['c-red', '<path d="M17 24V8a3 3 0 0 1 6 0v16M23 11h5M23 16h5M23 21h5"/><circle cx="20" cy="27" r="4"/><path d="M5 27q3-3 6 0M29 27q3-3 6 0M5 35q3.7-3 7.5 0t7.5 0 7.5 0 7.500 0"/>'],
  engine: ['c-amber', '<path d="M12 14h5v-3h-4M17 11h6M17 14h8l3 4h3v-3h4v14h-4v-3h-3l-3 5H15l-4-4H8v4M8 27V16M4 21h4M8 18h4v-4"/>'],
  tyre: ['c-amber', '<path d="M11 32Q4 20 12 8M29 32Q36 20 28 8M11 32H29M14 32v3M20 32v3M26 32v3M20 12v10M20 26v1"/>'],
  abs: ['c-amber', '<circle cx="20" cy="20" r="12"/><path d="M6 9Q0 20 6 31M34 9Q40 20 34 31"/><text x="20" y="24" text-anchor="middle" class="glyph">ABS</text>'],
  steering: ['c-red', '<circle cx="16" cy="20" r="12"/><circle cx="16" cy="20" r="3"/><path d="M4 18h9M19 18h9M16 23v9M35 10v13M35 29v1"/>'],
  hazard: ['c-red', '<path d="M20 5 36 33H4Z"/><path d="M20 15 28 28.500H12Z"/>'],
  eco: ['c-green', '<text x="20" y="26" text-anchor="middle" class="glyph big">ECO</text>'],
  handbrake: ['c-red', '<circle cx="20" cy="20" r="11"/><path d="M7 9Q1 20 7 31M33 9Q39 20 33 31"/><text x="20" y="25" text-anchor="middle" class="glyph big">P</text>'],
  oil: ['c-red', '<path d="M8 18h14l12-5-9 15H8ZM8 21H3v-5l5 2M13 18v-4h5v4M12 14h7"/><path d="M36 20q-3 5 0 6q3-1 0-6Z"/>'],
  door: ['c-red', '<path d="M14 6h12l3 9v18H11V15ZM12 16h16M11 22 3 29M29 22l8 7"/>'],
  belt: ['c-red', '<circle cx="20" cy="8" r="4.500"/><path d="M11 34V21q0-6 9-6t9 6v13M13 17 28 33"/>'],
  fuel: ['c-amber', '<path d="M9 34V8q0-2 2-2h11q2 0 2 2v26M6 34h21M13 11h7v7h-7ZM24 17h3v11q0 3 2.500 3t2.500-3V15l-4-5"/>'],
};
/** The lamps of each lesson, as they sit on its dashboard. */
const BOARDS = { lamps: ['temp', 'engine', 'tyre', 'abs', 'steering', 'hazard', 'eco'], dash: ['handbrake', 'oil', 'door', 'belt', 'fuel'] };
const COLOURS = { 'c-red': 'đỏ: nguy hiểm', 'c-amber': 'vàng: cần kiểm tra', 'c-green': 'xanh: đang bật' };
const NOTES = { hazard: 'đỏ: nút do bạn bấm', handbrake: 'đỏ: phanh đỗ đang kéo', belt: 'đỏ: nhắc cài dây đai', door: 'đỏ: đóng cửa rồi mới đi', fuel: 'vàng: sắp hết nhiên liệu' };

const lampFig = (board) => ({ opt }) => {
  const top = Math.ceil(board.length / 2);
  const seat = board.map((id, i) => { const row = i < top ? top : board.length - top; return [id, 200 + ((i < top ? i : i - top) - (row - 1) / 2) * 92, i < top ? 78 : 164]; });
  return `${line('M12 226V96Q14 24 86 22H314Q386 24 388 96V226Z', 'c-dash')}
    ${seat.map(([id, x, y]) => `<g transform="translate(${x - 34} ${y - 34})" class="c-lampbox ${LAMPS[id][0]} ${id === opt ? 'lit' : ''}"><rect width="68" height="68" rx="12"/><g transform="translate(10 10) scale(1.2)">${LAMPS[id][1]}</g></g>`).join('')}
    ${text(200, 254, NOTES[opt] ?? COLOURS[LAMPS[opt][0]], 'b', 'middle')}`;
};
const LAMP_FIGURES = { lamps: lampFig(BOARDS.lamps), dash: lampFig(BOARDS.dash) };
return { LAMP_FIGURES };
})();
/** Ported from src/web/features/visual/figures/drive.js (keep in step; generated, do not edit by hand): DRIVE_FIGURES. */
const VISUAL_DRIVE = (() => {
const { RAD, RIDES, arrow, body, box, carBody, dot, glass, line, n1, rider, text, trike } = VISUAL_DRAW;
const { SIGHTS, bendLimit, brakeHeat, doorHits, goesDown, holdsBend, launchAt, motoStop, seatState, sightStop } = VISUAL_READ;
function seatFig({ v, opt }) {
  if (opt === 'hands') {
    const hand = (hour) => { const a = (hour * 30 - 90) * RAD; return dot(n1(200 + 88 * Math.cos(a)), n1(130 + 88 * Math.sin(a)), 15, 'c-on'); };
    const hours = Array.from({ length: 12 }, (_, i) => { const a = ((i + 1) * 30 - 90) * RAD; return text(n1(200 + 116 * Math.cos(a)), n1(135 + 116 * Math.sin(a)), i + 1, [2, 3, 4, 9, 10].includes(i + 1) ? 'b' : 'sm', 'middle'); }).join('');
    return `${dot(200, 130, 88, 'c-rim')}${line('M112 130H288M200 130V218', 'c-rim')}${dot(200, 130, 24, 'c-dark')}${hand(9.5)}${hand(3)}${hours}${text(6, 238, 'tay trái')}${text(6, 256, '9 đến 10 giờ', 'b')}${text(394, 238, 'tay phải', '', 'end')}${text(394, 256, '2 đến 4 giờ', 'b', 'end')}`;
  }
  if (opt === 'pedals') {
    return `${box(50, 150, 84, 40, 'c-dim', 10)}${text(92, 175, 'để chân', '', 'middle')}${box(170, 90, 74, 46, 'c-on', 8)}${text(207, 118, 'phanh', 'c-ononfill b', 'middle')}${box(296, 90, 40, 100, 'c-dark', 8)}${text(316, 210, 'ga', 'b', 'middle')}
      ${line('M92 260V212', 'c-body foot')}${line('M262 262 236 170', 'c-body foot')}${line('M262 160Q292 130 296 142', 'c-way')}${arrow(297, 144, 60, 'c-onfill')}${text(92, 40, 'chân trái', 'b', 'middle')}${text(92, 58, 'không dùng', '', 'middle')}${text(262, 40, 'chân phải', 'b', 'middle')}${text(262, 58, 'chuyển qua lại phanh và ga', '', 'middle')}`;
  }
  if (opt === 'handbrake') {
    return `${box(120, 196, 190, 30, 'c-block', 8)}<g transform="rotate(-34 150 200)" class="see">${box(140, 188, 160, 22, 'c-metal', 11)}</g>${box(140, 184, 160, 22, 'c-dark', 11)}${box(292, 188, 18, 14, 'c-on', 5)}${dot(150, 198, 9, 'c-pale')}
      ${line('M286 104Q318 134 316 166', 'c-way')}${arrow(316, 172, 90, 'c-onfill')}${text(296, 96, 'đẩy về trước, hết cỡ', 'b', 'middle')}${line('M302 220V206', 'c-line thin')}${text(302, 238, 'bóp khóa hãm', 'b', 'middle')}${text(20, 40, 'đang kéo: hãm bánh xe')}${text(20, 62, 'hạ xuống: đã nhả')}${text(20, 170, '← phía sau xe')}`;
  }
  const seat = 176 - v * 1.1;
  const state = seatState(v);
  const [hipX, hipY, footX, footY] = [seat + 18, 176, 292, 196];
  const reach = Math.min(176, Math.hypot(footX - hipX, footY - hipY));
  const angle = Math.atan2(footY - hipY, footX - hipX);
  const lift = Math.acos(reach / 2 / 90);
  const [kneeX, kneeY] = [hipX + 90 * Math.cos(angle - lift), hipY + 90 * Math.sin(angle - lift)];
  const [toeX, toeY] = [hipX + reach * Math.cos(angle), hipY + reach * Math.sin(angle)];
  const arm = Math.min(142, 252 - seat - 8);
  return `${line('M10 226H390', 'c-line')}${line(`M${n1(seat)} 96 ${n1(seat + 8)} 192H${n1(seat + 62)}`, 'c-seat')}${line('M250 92 270 146', 'c-rim')}${line('M260 118 340 150', 'c-rod slim')}${line('M286 176 304 214', 'c-shaft on')}${text(312, 214, 'phanh')}
    ${line(`M${n1(hipX)} ${hipY}L${n1(kneeX)} ${n1(kneeY)} ${n1(toeX)} ${n1(toeY)}`, 'c-limb')}${line(`M${n1(hipX)} ${hipY}L${n1(seat + 10)} 112`, 'c-body')}${dot(n1(seat + 14), 72, 17, 'c-skin')}${line(`M${n1(seat + 16)} 116L${n1(seat + 16 + arm * 0.5)} ${arm < 100 ? 150 : 132} ${n1(seat + 16 + arm)} 118`, 'c-limb arm')}
    ${text(200, 30, { near: '✕ quá sát', good: '✓ vừa tầm', far: '✕ quá xa' }[state], state === 'good' ? 'b' : 'b c-badtext', 'middle')}${text(262, 84, 'vô lăng')}${text(200, 252, 'lưng thẳng, tựa vào ghế', '', 'middle')}`;
}

function launchFig(state) {
  const { clutch, brake, gas, hand, went } = launchAt(state);
  const stalled = state.opt === 'rush' && state.v >= 55;
  const auto = state.opt === 'auto';
  const pedal = (x, name, down, note) => `${box(x, 34, 58, 96, 'c-dim', 8)}${box(x, 34, 58, n1(down * 0.96), down > 0 ? 'c-on' : 'c-dim', 8)}${text(x + 29, 150, name, 'b', 'middle')}${text(x + 29, 168, note ?? `${Math.round(down)}%`, 'sm', 'middle')}`;
  const x = 60 + went * 2.4;
  return `${text(200, 20, 'mức đạp từng bàn đạp', '', 'middle')}${auto ? `${box(24, 34, 58, 96, 'c-dim see', 8)}${text(53, 78, 'không', 'sm', 'middle')}${text(53, 96, 'có', 'sm', 'middle')}${text(53, 150, 'côn', 'b', 'middle')}` : pedal(24, 'côn', clutch)}${pedal(112, 'phanh', brake)}${pedal(200, 'ga', gas)}
    ${box(290, 34, 90, 40, hand > 0.5 ? 'c-tile now' : 'c-tile', 8)}${text(335, 52, auto ? 'phanh đỗ' : 'phanh tay', 'sm', 'middle')}${text(335, 68, hand > 0.5 ? 'đang kéo' : 'đã nhả', 'b', 'middle')}
    ${box(290, 88, 90, 40, 'c-tile', 8)}${text(335, 106, 'cần số', 'sm', 'middle')}${text(335, 122, auto ? (state.v >= 15 ? 'D' : 'P') : state.v >= 20 ? 'số 1' : 'số 0', 'b', 'middle')}
    ${box(0, 214, 400, 34, 'r-road', 0)}${line('M0 231H400', 'r-dash')}<g transform="translate(${n1(x)} 212)">${line('M-28 0V-10Q-26 -16 -18 -17L-10 -28H12L22 -17Q30 -16 30 -8V0Z', stalled ? 'c-dark' : 'c-on')}${line('M-6 -25H9L16 -17H-11Z', 'c-glass')}${dot(-16, 0, 7, 'c-tyre')}${dot(18, 0, 7, 'c-tyre')}</g>${stalled ? text(n1(x + 42), 206, '✕ chết máy', 'b c-badtext') : ''}`;
}

const HILL = (x) => 232 - 150 * Math.exp(-(((x - 200) / 92) ** 2));
function hillFig(state) {
  const { v, opt } = state;
  const x = opt === 'neutral' && !goesDown(v) ? 40 + 10 * Math.sin(v / 8) : 30 + v * 3.4;
  const slope = Math.atan2(HILL(x + 4) - HILL(x - 4), 8) / RAD;
  const heat = brakeHeat(state);
  const ground = Array.from({ length: 41 }, (_, i) => `${i * 10} ${n1(HILL(i * 10))}`).join(' ');
  return `${box(0, 0, 400, 270, 'r-sky', 0)}${line(`M0 270L${ground} 400 270Z`, 'r-grass')}${line(`M${ground}`, 'r-ridge')}
    <g transform="translate(${n1(x)} ${n1(HILL(x) - 7)}) rotate(${n1(slope)})">${line('M-28 0V-10Q-26 -16 -18 -17L-10 -28H12L22 -17Q30 -16 30 -8V0Z', 'v v-you')}${line('M-6 -25H9L16 -17H-11Z', 'c-glass')}${dot(-16, 0, 7, heat > 0.6 ? 'c-hot' : 'c-tyre')}${dot(18, 0, 7, heat > 0.6 ? 'c-hot' : 'c-tyre')}</g>
    ${text(12, 24, { low: 'số thấp', high: 'số cao', neutral: 'số N (số 0)' }[opt], 'on-grass b')}${text(388, 24, 'độ nóng của phanh', 'on-grass', 'end')}${box(294, 32, 94, 16, 'c-dim', 6)}${heat > 0 ? box(294, 32, n1(94 * heat), 16, heat > 0.6 ? 'c-hot' : 'c-oil', 6) : ''}${text(341, 66, heat > 0.6 ? '✕ quá nóng' : heat > 0.3 ? 'nóng lên' : 'mát', heat > 0.6 ? 'on-grass b' : 'on-grass', 'middle')}
    ${text(60, 258, 'lên dốc →', 'on-grass', 'middle')}${text(340, 258, 'xuống dốc →', 'on-grass', 'middle')}`;
}

function curveFig(state) {
  const holds = holdsBend(state);
  const over = Math.min(1, Math.max(0, (state.v - bendLimit(state.opt)) / 30));
  const end = holds ? [330, 60] : [n1(300 - 60 * over), 22];
  const path = holds ? 'M182 262V190Q182 78 296 78H392' : `M218 262V190Q218 100 ${end[0]} ${end[1]}`;
  const at = holds ? [262, 84, -14] : [end[0], end[1], n1(Math.atan2(end[1] - 100, end[0] - 218) / RAD)];
  return `${box(0, 0, 400, 270, 'r-grass', 0)}${line('M200 280V190Q200 98 296 98H410', `r-bend ${state.opt}`)}${line('M200 280V190Q200 98 296 98H410', 'r-mid')}
    ${line('M218 262V190Q218 116 296 116H392', holds ? 'w on' : 'w off')}${holds ? '' : line(path, 'w no')}
    <g transform="${holds ? 'translate(256 122) rotate(-24)' : `translate(${at[0]} ${at[1]}) rotate(${at[2]})`}">${RIDES[state.ride ?? 'car']}</g>
    ${holds ? text(290, 160, '✓ bám đường', 'on-grass b', 'middle') : text(80, 40, '✕ văng ra ngoài', 'on-grass b', 'middle')}
    ${text(12, 236, { dry: 'mặt đường khô', wet: 'đường ướt', mud: 'đường lầy, trơn' }[state.opt], 'on-grass b')}${text(12, 256, `đang chạy ${state.v} km/h`, 'on-grass')}`;
}

const GROUNDS = {
  ditch: (x) => 190 + 34 * Math.exp(-(((x - 210) / 17) ** 4)),
  holes: (x) => 190 + 7 * Math.max(0, Math.sin((x - 60) / 13)) * (x > 60 && x < 350 ? 1 : 0),
  water: (x) => 190 + 34 * Math.exp(-(((x - 210) / 105) ** 4)),
};
function roughFig({ v, opt }) {
  const ground = GROUNDS[opt];
  const front = 66 + v * 3.2;
  const back = front - 62;
  const [fy, by] = [ground(front) - 13, ground(back) - 13];
  const tilt = Math.atan2(fy - by, 62) / RAD;
  const profile = Array.from({ length: 81 }, (_, i) => `${i * 5} ${n1(ground(i * 5))}`).join(' ');
  return `${box(0, 0, 400, 270, 'r-sky', 0)}<g transform="translate(${n1((front + back) / 2)} ${n1((fy + by) / 2)}) rotate(${n1(tilt)})">${line('M-52 4V-18Q-50 -28 -36 -30L-20 -50H20L38 -30Q52 -28 54 -16V4Z', 'v v-you')}${line('M-12 -45H17L29 -30H-24Z', 'c-glass')}</g>
    ${dot(n1(front), n1(fy), 13, 'c-tyre')}${dot(n1(front), n1(fy), 6, 'c-metal')}${dot(n1(back), n1(by), 13, 'c-tyre')}${dot(n1(back), n1(by), 6, 'c-metal')}
    ${line(`M0 270L${profile} 400 270Z`, 'r-road')}${opt === 'water' ? line(`M96 196H324L${Array.from({ length: 24 }, (_, i) => { const x = 324 - i * 10; return `${x} ${n1(Math.max(196, ground(x)))}`; }).join(' ')}Z`, 'r-flood') : ''}
    ${text(200, 256, { ditch: 'rãnh cắt ngang đường', holes: 'nhiều ổ gà', water: 'đoạn ngập nước' }[opt], 'on-road b', 'middle')}${text(12, 26, { ditch: 'số 1', holes: 'số thấp, đi chậm', water: 'số thấp, đều ga' }[opt], 'on-grass b')}`;
}

/** 3 pixels a metre from the car's nose at x 60. */
const metreAt = (m) => n1(60 + m * 3);
function sightFig(state) {
  const need = sightStop(state);
  const sight = SIGHTS[state.opt];
  const late = need > sight;
  return `${box(0, 0, 400, 270, 'n-dark', 0)}${box(0, 70, 400, 92, 'n-road', 0)}${line('M0 116H400', 'r-mid')}${line(`M58 134 ${metreAt(sight)} 96V160L58 142Z`, 'n-beam')}${state.opt === 'fog' ? Array.from({ length: 14 }, (_, i) => dot(120 + ((i * 61) % 280), 66 + ((i * 37) % 100), 26, 'n-fog')).join('') : ''}
    <g transform="translate(42 138)">${RIDES[state.ride ?? 'car']}</g>${state.opt === 'near' ? `<g transform="translate(330 94) rotate(180)">${box(-17, -8.5, 34, 17, 'v v-blue', 5)}${line('M17 -6 60 -20V6L17 6Z', 'n-beam')}</g>${line('M56 144Q90 162 128 172', 'c-way')}${arrow(131, 173, 14, 'c-onfill')}${text(140, 180, 'nhìn chếch sang lề phải', 'n-text')}` : ''}
    ${box(metreAt(sight), 128, 8, 24, 'c-hot', 2)}${sight > 90 ? text(metreAt(sight) - 6, 145, 'vật cản', 'halo', 'end') : text(metreAt(sight) + 14, 145, 'vật cản', 'halo')}${text(Math.min(330, metreAt(sight)), 60, `thấy tới ${sight} m`, 'n-text b', 'middle')}${line(`M${metreAt(sight) + 4} 66V126`, 'n-line')}
    ${text(12, 206, 'cần để dừng', 'n-text')}${box(60, 214, Math.min(338, n1(need * 3)), 16, late ? 'c-bad' : 'c-good', 4)}${text(12, 252, late ? `✕ ${Math.round(need)} m: thấy vật cản thì đã muộn` : `✓ ${Math.round(need)} m: còn kịp dừng`, 'n-text b')}
    ${text(12, 26, { far: 'đèn chiếu xa, đường vắng', near: 'đèn chiếu gần, có xe ngược chiều', fog: 'sương mù, mưa to: đèn gần và đèn sương mù' }[state.opt], 'n-text b')}`;
}

function doorFig(state) {
  const hits = doorHits(state);
  const angle = n1(state.v * 0.68);
  const bikeX = state.v <= 35 ? 40 + state.v * 1.6 : 192 - 56 * Math.cos(angle * RAD);
  return `${box(0, 0, 400, 270, 'r-grass', 0)}${box(0, 30, 400, 190, 'r-road', 0)}${line('M0 62H400', 'r-mid')}${line('M0 218H400', 'r-edge')}
    ${box(120, 142, 170, 70, 'v v-you', 18)}${box(222, 150, 22, 54, 'v-glass', 5)}${box(140, 152, 14, 50, 'v-glass', 5)}${dot(196, 162, 11, 'v v-skin')}
    <g transform="rotate(${angle} 214 142)">${box(158, 137, 56, 7, hits ? 'c-bad' : 'c-on', 3)}</g>
    ${state.opt === 'bike' ? `<g transform="translate(${n1(bikeX)} ${104}) ${hits ? 'rotate(16)' : ''} scale(1.7)">${box(-12, -2.5, 24, 5, 'v v-tyre', 2.5)}${box(-6, -6, 9, 12, 'v v-red', 4)}${dot(1, 0, 4, 'v v-skin')}</g>${text(n1(bikeX), 84, 'xe máy', 'on-road', 'middle')}` : ''}
    ${state.v > 0 && state.v <= 35 ? `${line('M190 150Q150 120 92 122', 'c-way')}${arrow(88, 122, 182, 'c-onfill')}${text(290, 122, 'mở hé, nhìn ra sau', 'on-road b', 'middle')}` : ''}${hits ? text(390, 122, '✕ chắn đường xe máy', 'on-road b', 'end') : ''}
    ${text(200, 246, 'lề đường bên phải', 'on-grass', 'middle')}${text(388, 84, 'xe chạy hướng này →', 'on-road sm', 'end')}`;
}

function motoFig(state) {
  const need = motoStop(state);
  const front = state.opt !== 'rear';
  const rear = state.opt !== 'front';
  const bar = n1(Math.min(376, need * 3.6));
  return `${line('M10 176H390', 'c-line')}${dot(140, 146, 30, 'c-tyre')}${dot(262, 146, 30, 'c-tyre')}${dot(140, 146, 13, rear ? 'c-on' : 'c-metal')}${dot(262, 146, 13, front ? 'c-on' : 'c-metal')}
    ${line('M262 146 240 74 226 66', 'c-rod')}${line('M118 118Q120 92 150 92H196L204 128H232L244 88 254 112Q236 146 208 146H168Q168 118 140 116Z', 'v v-red')}${line('M230 66 222 44', 'c-rod slim')}${box(212, 34, 16, 12, 'c-metal', 4)}${line('M128 90H188', 'c-seat')}${line('M150 86 160 46', 'c-body')}${dot(164, 20, 15, 'c-skin')}${line('M160 52 196 74 228 68', 'c-limb arm')}${line('M154 88 196 98 204 126', 'c-limb')}
    ${text(140, 196, rear ? 'phanh sau' : 'không bóp', rear ? 'b' : '', 'middle')}${text(262, 196, front ? 'phanh trước' : 'không bóp', front ? 'b' : '', 'middle')}${state.opt === 'front' ? text(302, 60, '✕ dễ ngã', 'b c-badtext') : ''}
    ${text(12, 222, `dừng sau ${Math.round(need)} m`, 'b')}${box(12, 230, 376, 18, 'c-dim', 5)}${box(12, 230, bar, 18, state.opt === 'both' ? 'c-good' : 'c-bad', 5)}`;
}

/** Kỹ thuật lái, one pure function per lesson: the state in, the drawing out. */
const DRIVE_FIGURES = { seat: seatFig, launch: launchFig, hill: hillFig, curve: curveFig, rough: roughFig, sight: sightFig, door: doorFig, moto: motoFig };
return { DRIVE_FIGURES };
})();
/** Ported from src/web/features/visual/figures/scene.js (keep in step; generated, do not edit by hand): SCENE_FIGURES. */
const VISUAL_SCENE = (() => {
const { RAD, RIDES, arrow, body, box, carBody, dot, glass, line, n1, rider, text, trike } = VISUAL_DRAW;
const { CENTRE, LENGTHS, RING, ROADS, frame, trailerAt } = VISUAL_MOTION;
const { SCENES } = VISUAL_SCENES;
const [CX, CY] = CENTRE;
const field = box(0, 0, 400, 270, 'r-grass', 0);
const zebraAcross = (x, y, count, down) => Array.from({ length: count }, (_, i) => (down ? box(x, y + i * 9, 12, 5, 'r-paint', 0) : box(x + i * 9, y, 5, 12, 'r-paint', 0))).join('');

const ARM_AT = { N: 180, E: 270, S: 0, W: 90 };
/** One road into a crossing, drawn as the one from the bottom, then turned. */
function arm(side, half, lanes) {
  const marks = lanes > 1 ? Array.from({ length: lanes - 1 }, (_, i) => line(`M${((i + 1) * half) / lanes} ${half + 20}V260`, 'r-dash')).join('') : '';
  return `<g transform="translate(${CX} ${CY}) rotate(${ARM_AT[side]})">${box(-half, 0, half * 2, 260, 'r-road', 0)}${line(`M0 ${half + 18}V260`, 'r-mid')}${marks}${line(`M2 ${half + 17}H${half - 2}`, 'r-stop')}${zebraAcross(-half + 5, half + 2, Math.floor((half * 2 - 8) / 9), false)}</g>`;
}
function crossRoad({ road, arms = 'NESW', main = [] }) {
  const { half, lanes } = ROADS[road];
  const priority = main.map((side) => `<g transform="translate(${CX} ${CY}) rotate(${ARM_AT[side]})">${line('M0 0V260', 'r-main')}</g>`).join('');
  return `${field}${[...arms].map((side) => arm(side, half, road === 'wide' ? lanes.length : 1)).join('')}${box(CX - half, CY - half, half * 2, half * 2, 'r-road', 0)}${priority}`;
}
function ringRoad() {
  const { half } = ROADS.ring;
  const arms = Object.values(ARM_AT).map((a) => `<g transform="translate(${CX} ${CY}) rotate(${a})">${box(-half, 0, half * 2, 260, 'r-road', 0)}${line('M0 104V260', 'r-mid')}</g>`).join('');
  return `${field}${arms}${dot(CX, CY, RING.outer, 'r-road')}${dot(CX, CY, RING.inner, 'r-island')}`;
}
const MIDDLES = { solid: line('M0 135H400', 'r-mid full'), dashed: line('M0 135H400', 'r-mid'), mixed: line('M0 132H400', 'r-mid full') + line('M0 138H400', 'r-mid') };
function straightRoad({ line: middle = 'dashed', zebra }) {
  return `${field}${box(0, 89, 400, 92, 'r-road', 0)}${MIDDLES[middle]}${zebra ? `${box(zebra - 14, 126, 28, 18, 'r-road', 0)}${Array.from({ length: 9 }, (_, i) => box(zebra - 10, 92 + i * 10, 20, 5, 'r-paint', 0)).join('')}${line(`M${zebra - 22} 138V179`, 'r-stop')}` : ''}`;
}
const ROAD_ART = {
  cross: crossRoad,
  wide: crossRoad,
  ring: ringRoad,
  straight: straightRoad,
  highway: ({ aux }) => `${field}${box(0, 76, 400, 74, 'r-road', 0)}${aux ? line(aux === 'dừng khẩn cấp' ? 'M0 148H400V188H0Z' : aux === 'tăng tốc' ? 'M0 148H330L270 188H0Z' : 'M130 148 180 188H400V148Z', 'r-road') : ''}${line('M0 80H400', 'r-mid full')}${line('M0 113H400', 'r-dash')}${line('M0 149H400', aux ? 'r-dash wide' : 'r-edge')}${aux ? text(12, 214, `làn ${aux}`, 'on-grass b') : ''}${text(12, 46, 'đường cao tốc →', 'on-grass')}`,
  rail: ({ gate, lamp }, v) => `${straightRoad({})}${box(208, 0, 48, 270, 'r-bed', 0)}${Array.from({ length: 18 }, (_, i) => box(212, 4 + i * 15, 40, 5, 'r-sleeper', 0)).join('')}${line('M220 0V270M244 0V270', 'r-rail')}${line('M174 139V179', 'r-stop')}${gate ? `${line(`M196 186V${n1(186 - 50 * Math.min(1, v / 30))}`, 'r-gate')}${dot(196, 188, 6, 'c-dark')}` : ''}${lamp ? `${box(182, 196, 18, 34, 'l-case', 5)}${dot(191, 205, 6, 'l-red')}${dot(191, 220, 6, 'l-red')}${text(174, 218, 'đèn đỏ', 'on-grass b', 'end')}` : ''}${text(262, 30, 'đường sắt', 'on-grass')}`,
  lanes: ({ board }) => `${field}${box(0, 20, 400, 182, 'r-road', 0)}${line('M0 55H400M0 59H400', 'r-mid full')}${[93, 129, 165].map((y) => line(`M0 ${y}H400`, 'r-dash')).join('')}${text(394, 42, '← chiều ngược lại', 'on-road sm', 'end')}${board ? board.map((kind, i) => (kind ? `${box(332, 63 + i * 36, 62, 24, 's-blue', 4)}${text(363, 80 + i * 36, { car: 'ô tô', moto: 'xe máy', bus: 'buýt' }[kind], 's-word', 'middle')}` : '')).join('') : ''}`,
  bridge: () => `${field}${box(118, 0, 164, 270, 'r-water', 0)}${line('M0 89H100L130 108H270L300 89H400V181H300L270 162H130L100 181H0Z', 'r-road')}${line('M128 106H272M128 164H272', 'r-rail thick')}${line('M0 135H100M300 135H400', 'r-mid')}${text(200, 262, 'cầu hẹp', 'halo', 'middle')}`,
  slope: () => `${box(0, 0, 400, 270, 'r-sky', 0)}${line('M0 222 300 102H400V270H0Z', 'r-grass')}${line('M286 107 306 82H400V108Z', 'r-lay')}${line('M0 222 300 102H400V132H300L0 252Z', 'r-road')}${text(392, 26, 'chỗ tránh xe', 'on-grass', 'end')}`,
};

const lorry = (cls, long, cab = 'v-teal') => `${box(-long / 2, -9.5, long - 14, 19, `v ${cls}`, 2)}${box(long / 2 - 13, -8.5, 13, 17, `v ${cab}`, 4)}${box(long / 2 - 6, -6.5, 3.5, 13, 'v-glass', 1)}`;
const BODIES = {
  you: RIDES.car, youMoto: RIDES.moto, youTrike: RIDES.trike, car: carBody('v-blue'), truck: lorry('v-grey', 46), bus: `${body(54, 19, 'v-olive')}${glass(54, 19)}${box(-16, -5, 24, 10, 'v-glass', 2)}`,
  moto: rider(24, 'v-violet'), bike: rider(22, 'v-green'), trike: trike('v-grey'),
  ambulance: `${carBody('v-white', 40)}${line('M-6 0H4M-1 -5V5', 'v-cross')}`, police: `${carBody('v-white')}${box(-3, -7, 5, 7, 'v-blue', 1)}${box(-3, 0, 5, 7, 'v-red', 1)}`,
  fire: `${lorry('v-red', 52, 'v-red')}${line('M-22 -4H12M-22 4H12M-16 -4V4M-8 -4V4M0 -4V4M8 -4V4', 'v-ladder')}`, army: `${lorry('v-army', 46, 'v-army')}${line('M-9 -5 -7.300 -1.500H-3.500L-6.500 1 -5.300 4.700 -9 2.500 -12.700 4.700 -11.500 1 -14.500 -1.500H-10.700Z', 'v-star')}`,
  side: `${line('M-21 1V-6L-13 -8 -7 -15H7L13 -8 20 -6V1Z', 'v v-blue')}${line('M-5 -13H6L10 -8H-9Z', 'v-glass')}${dot(-11, 2, 5, 'v v-tyre')}${dot(11, 2, 5, 'v v-tyre')}`,
  container: lorry('v-grey', 82, 'v-orange'), rig: `${box(-8, -8.5, 16, 17, 'v v-orange', 4)}${box(2, -6.5, 3.5, 13, 'v-glass', 1)}`, trailer: box(-33, -9.5, 58, 19, 'v v-grey', 2), walker: `${box(-3, -6, 6, 12, 'v v-you', 3)}${dot(0, 0, 3.500, 'v v-skin')}`, train: `${box(-100, -15, 200, 30, 'v v-blue', 4)}${line('M-90 0H90', 'v-ladder')}`,
};
const placed = (kind, x, y, h) => `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(h)})${kind === 'side' && Math.abs(h) > 90 ? ' scale(1 -1)' : ''}">${BODIES[kind]}</g>`;

/** Two small lamps on the side of the blinker. */
const blinker = ({ kind, signal, on = 0, off = 100, pose: { x, y, h } }, v) => (signal && v >= on && v <= off ? `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(h)})">${[-1, 1].flatMap((end) => [['left', -7], ['right', 7]].map(([side, across]) => (signal === side || signal === 'both' ? dot(end * (LENGTHS[kind] / 2 - 4), across, 3, 'v-lamp') : ''))).join('')}</g>` : '');
/** Where the trailer of a turning lorry will pass. */
const sweepArt = ({ way }) => Array.from({ length: 14 }, (_, i) => placed('trailer', ...Object.values(trailerAt(way, 0.04 + i * 0.045)))).join('').replaceAll('class="v v-grey"', 'class="sweep"');
const inView = ({ x, y }) => x > 0 && x < 400 && y > 0 && y < 270;
/** The word for a vehicle, clear of its body: beside one that stands upright, under or over one that lies flat. */
function label({ name, kind, lane, above }, { x, y, h }, cls, road) {
  if (road === 'wide' && lane !== undefined && h === 0) return text(n1(x - LENGTHS[kind] / 2 - 4), n1(y + 5), name.replace('xe ', ''), `halo ${cls}`, 'end');
  const upright = Math.abs(Math.sin((h * Math.PI) / 180)) > 0.7;
  if (upright) { const right = x >= CX && x + 20 + name.length * 7.8 < 400; return text(n1(x + (right ? 16 : -16)), n1(Math.min(262, Math.max(14, y + 5))), name, `halo ${cls}`, right ? 'start' : 'end'); }
  const below = y >= CY && !above;
  const half = Math.max(LENGTHS[kind] / 2, name.length * 3.9);
  return text(n1(Math.min(396 - half, Math.max(half + 4, x))), n1(y + (below ? 26 : kind === 'side' ? -24 : -15)), name, `halo ${cls}`, 'middle');
}

const triangle = (cls) => line('M0 -13 14 11H-14Z', cls);
const disc = (cls) => dot(0, 0, 13, cls);
const TURN_LEFT = 'M4 8V-1Q4 -4 0 -4H-5';
const truckGlyph = (dx, dy) => `<g transform="translate(${dx} ${dy})">${box(-8, -4, 10, 7, 's-ink', 0)}${box(3, -2, 5, 5, 's-ink', 0)}${dot(-4, 4, 1.8, 's-ink')}${dot(4, 4, 1.8, 's-ink')}</g>`;
const subSign = `${box(-14, 15, 28, 14, 's-white', 1)}${truckGlyph(0, 21)}`;
const twoSlash = `${disc('s-stop')}${line('M-8 -8 8 8M8 -8 -8 8', 's-slash')}`;
const diamond = `${line('M0 -15 15 0 0 15 -15 0Z', 's-white edge')}${line('M0 -10 10 0 0 10 -10 0Z', 's-gold')}`;
/** The plate under it, as the driver sees it: the thick line is the priority road, coming from below and bending to `side` (-1 left, 1 right). */
const bentPlate = (side) => `${box(-14, 17, 28, 24, 's-white', 1)}${line(`M0 29V20M0 29H${-side * 10}`, 's-thick thin')}${line(`M0 39V29H${side * 11}`, 's-thick fat')}`;
const SIGNS = {
  yield: line('M0 13 14 -11H-14Z', 's-warn'),
  main: triangle('s-warn') + line('M0 9V-3', 's-thick fat') + line('M-6 3H6', 's-thick thin') + line('M0 -9 5 -2H-5Z', 's-ink'),
  stop: line('M-5.500 -13H5.500L13 -5.500V5.500L5.500 13H-5.500L-13 5.500V-5.500Z', 's-red') + text(0, 4, 'STOP', 's-tiny', 'middle'),
  ring: disc('s-blue') + line('M-1 -7A7 7 0 0 1 7 2M5 6A7 7 0 0 1 -6 4M-7 0A7 7 0 0 1 -4 -6', 's-way'),
  ahead: disc('s-blue') + line('M0 8V-4', 's-way fat') + line('M0 -10 5 -3H-5Z', 's-white'),
  rightTruck: disc('s-blue') + line('M-4 8V-1Q-4 -3 -1 -3H3', 's-way fat') + line('M9 -3 3 -8V2Z', 's-white') + subSign,
  noLeft: disc('s-ban') + line(TURN_LEFT, 's-thick') + line('M-10 -4 -4 -9V1Z', 's-ink') + line('M-9 -9 9 9', 's-slash'),
  noCar: disc('s-ban') + box(-7, -2, 14, 6, 's-ink', 2) + box(-4, -6, 8, 5, 's-ink', 2) + line('M-9 -9 9 9', 's-slash'),
  mainLeft: diamond + bentPlate(-1),
  mainRight: diamond + bentPlate(1),
  noEntry: disc('s-red') + box(-9, -3, 18, 6, 's-white', 1),
  noStopBoth: `${twoSlash}${box(-16, 15, 32, 14, 's-white', 1)}${line('M-9 22H9', 's-thick thin')}${line('M-14 22 -7 18V26Z', 's-ink')}${line('M14 22 7 18V26Z', 's-ink')}`,
  noStopTruck: twoSlash + subSign,
  noPark: disc('s-stop') + line('M-8 -8 8 8', 's-slash'),
  giveWay: disc('s-ban') + line('M-4 -8V2', 's-thick') + line('M-4 9 -8 1H0Z', 's-ink') + line('M4 8V-2', 's-slash') + line('M4 -9 0 -1H8Z', 's-red'),
  goFirst: box(-13, -13, 26, 26, 's-blue', 3) + line('M4 9V-2', 's-way') + line('M4 -9 0 -1H8Z', 's-white') + line('M-4 -9V2', 's-slash') + line('M-4 9 -8 1H0Z', 's-red'),
};
/** Where a sign stands for the road it speaks to: right of those who come in; `out`: right of those who leave by it. */
const SIGN_SPOT = { S: [262, 238], N: [138, 56], W: [118, 208], E: [282, 62], Nout: [262, 40], Eout: [322, 208] };
const signArt = ([at, second, third]) => { const [x, y, kind] = third ? [at, second, third] : [...SIGN_SPOT[at], second]; return `<g transform="translate(${x} ${y})">${SIGNS[kind]}</g>`; };

/** The three lamps over the lanes of a road, left to right for those who face them. */
const LAMP_WAYS = [180, -90, 0];
const lampArt = (lamps) => `${box(16, 14, 100, 42, 'l-case', 8)}${lamps.map((colour, i) => `<g transform="translate(${36 + i * 30} 35)">${dot(0, 0, 13, `l-${colour}`)}<path d="M-7 0H3M0 -5 6 0 0 5" class="l-arrow" transform="rotate(${LAMP_WAYS[i]})"/></g>`).join('')}${text(66, 74, lamps.map((c) => (c === 'red' ? 'đỏ' : 'xanh')).join(' · '), 'on-grass b', 'middle')}`;

/** The same officer seen from the front, in the corner: from above a raised arm looks like a pointing one. */
const officerFront = (pose) => `<g transform="translate(340 42)">${line(pose === 'up' ? 'M10 -6V-31M-10 -6 -14 16' : 'M-34 -4H34', 'p-arm')}${box(-11, -8, 22, 34, 'v p-coat', 5)}${dot(0, -17, 8, 'v v-skin')}${box(-9, -27, 18, 7, 'v p-cap', 3)}</g>${text(332, 82, 'nhìn từ phía trước', 'on-grass sm', 'middle')}`;
const officer = (pose) => `<g transform="translate(${CX} ${CY})">${pose === 'up' ? line('M0 0 13 -26', 'p-arm') + dot(13, -28, 4, 'v v-skin') : line('M-30 0H30', 'p-arm') + dot(-31, 0, 4, 'v v-skin') + dot(31, 0, 4, 'v v-skin')}${box(-9, -6, 18, 13, 'v p-coat', 5)}${dot(0, 0, 6, 'v p-cap')}</g>${text(8, 22, pose === 'up' ? 'tay giơ' : 'hai tay', 'on-grass b')}${text(8, 40, pose === 'up' ? 'thẳng đứng' : 'dang ngang', 'on-grass b')}${officerFront(pose)}`;

/** The way a vehicle takes, with its arrowhead inside the drawing. */
function wayArt(way, cls) {
  const inside = way.filter(({ to: [x, y] }) => x > 12 && x < 388 && y > 12 && y < 258);
  if (!inside.length) return '';
  const last = inside.at(-1);
  return `${line(`M${way[0].from.map(n1).join(' ')}L${inside.map(({ to }) => to.map(n1).join(' ')).join(' ')}`, `w ${cls}`)}${arrow(n1(last.to[0]), n1(last.to[1]), n1(last.h), `w-head ${cls}`)}`;
}
/** A way out of the crossing from the bottom, as in the exam's pictures: dashed and crossed where it is not allowed. */
const WAY_ENDS = { W: ['M219 196V150Q219 116 180 116H92', 92, 116, 180], N: ['M219 196V46', 219, 46, -90], E: ['M219 196V178Q219 154 246 154H308', 308, 154, 0], S: ['M219 196V142Q219 122 200 122T181 142V222', 181, 222, 90] };
const exitArt = ({ to, ok }) => { const [d, x, y, h] = WAY_ENDS[to]; return `${line(d, `w ${ok ? 'on' : 'no'}`)}${arrow(x, y, h, `w-head ${ok ? 'on' : 'no'}`)}${text(x + (to === 'N' ? 14 : to === 'S' ? -14 : 0), y + (to === 'E' ? 24 : to === 'W' ? -12 : 6), ok ? '✓' : '✕', `halo b ${ok ? '' : 'c-badtext'}`, 'middle')}`; };

const parkedArt = (vehicle) => { const [x, y, h] = vehicle.at ?? [219, 212, -90]; const mark = vehicle.ok === undefined ? '' : vehicle.ok ? '✓ ' : '✕ '; return placed(vehicle.kind, x, y, h) + label({ ...vehicle, name: mark + vehicle.name }, { x, y, h }, vehicle.ok === false ? 'b c-badtext' : ''); };

const OWN = { moto: 'youMoto', trike: 'youTrike' };
function sceneFig(scene, v, ride) {
  const movers = frame(scene, v).map((m) => (m.kind === 'you' && ride ? { ...m, kind: OWN[ride] } : m));
  const running = movers.filter((m) => !m.waits && m.f < 1);
  const ways = scene.moments ? '' : movers.map((m) => wayArt(m.way, running.includes(m) ? 'on' : 'off')).join('');
  const blind = scene.blind ? movers.filter((m) => m.kind === 'container').map(({ pose: { x, y } }) => `${line(`M${n1(x + 34)} ${y - 10}L${n1(x - 30)} ${y - 46}H${n1(x + 20)}ZM${n1(x - 42)} ${y - 12}h-40v24h40Z`, 'blind')}`).join('') : '';
  return `${ROAD_ART[scene.road](scene, v)}${movers.filter((m) => m.trailer).map(sweepArt).join('')}${blind}${scene.blind ? text(12, 186, 'vùng vàng: điểm mù của xe dài', 'on-grass b') : ''}${ways}${(scene.ways ?? []).map(exitArt).join('')}${scene.rope ? line(`M${scene.rope[0]} 158H${scene.rope[1]}`, 'rope') : ''}${(scene.parked ?? []).map(parkedArt).join('')}
    ${movers.map((m) => (m.trailer ? placed('trailer', m.trailer.x, m.trailer.y, m.trailer.h) : '') + placed(m.kind, m.pose.x, m.pose.y, m.pose.h) + blinker(m, v)).join('')}
    ${(scene.signs ?? []).map(signArt).join('')}${scene.lights ? lampArt(scene.lights.W) : ''}${scene.police ? officer(scene.police) : ''}
    ${movers.filter((m) => (m.waits || scene.moments) && inView(m.pose)).map((m) => label({ ...m, name: (m.stay ? '✕ ' : '') + m.name }, m.pose, m.stay ? 'c-badtext b' : '', scene.road)).join('')}
    ${movers.filter((m) => m.trailer).map(() => text(8, 22, 'vùng vàng:', 'on-grass b') + text(8, 40, 'thùng xe quét qua', 'on-grass b')).join('')}${scene.main ? box(8, 11, 20, 8, 'r-legend', 2) + text(34, 20, 'đường ưu tiên', 'on-grass b') : ''}`;
}

/** The figures drawn from the road situations, one per set of scenes. */
const SCENE_FIGURES = Object.fromEntries(Object.entries(SCENES).map(([id, scenes]) => [id, ({ v = 0, opt, ride }) => sceneFig(scenes[opt], v, ride)]));
return { SCENE_FIGURES };
})();
/** Ported from src/web/features/visual/view.js (keep in step; generated, do not edit by hand): lessonsOf, figureHtml, readoutHtml, visualLink, visualListView, visualView, playLabel. */
const VISUAL = (() => {
const { PLAYS, READOUTS } = VISUAL_READ;
const { sliderOf, sliderSay, sliderText, visualLessons } = VISUAL_RULES;
const FIGURES = { ...VISUAL_CAR.CAR_FIGURES, ...VISUAL_LAMPS.LAMP_FIGURES, ...VISUAL_DRIVE.DRIVE_FIGURES, ...VISUAL_SCENE.SCENE_FIGURES };
const questionOf = qById;
const askFriendButton = askBtn;
const questionHtml = (ctx, m, q, label) => globalThis.questionHtml(m, q, label);
const optionsHtml = (q, chosen, mode) => globalThis.optionsHtml(VISUAL_APP.module(), q, chosen, mode);
const askGoogleLink = (ctx, m, { question, chosen }) => `<a class="btn" href="${esc(askGoogleUrl(m, question, chosen))}" target="_blank" rel="noopener">Hỏi Google</a>`;
function answeredHtml(ctx, m, question, chosen, left, unit = 'chặng') {
  const right = chosen === question.answer;
  const ask = right || question.explain ? '' : `<p>${askGoogleLink(ctx, m, { question, chosen })}</p>`;
  return `${optionsHtml(question, chosen, 'review')}
    <div class="reh-verdict ${right ? '' : 'bad'}"><p><b>${right ? '✓ Đúng' : `✕ Sai, đáp án đúng là ${question.answer}`}</b>${right ? '' : ` · câu này quay lại ở cuối ${unit}`}</p>${explainHtml(question)}${ask}
      <button class="primary" id="learn-next">${left ? 'Câu tiếp theo' : `Xong ${unit}`}${ICON.chev}</button></div>`;
}
const answerForm = (question) => `<fieldset class="options"><legend class="sr-only">Chọn đáp án câu ${question.id}</legend>${question.options.map((text, i) => `<button class="option drill" data-learn="${question.id}" data-n="${i + 1}"><span class="key">${i + 1}.</span><span>${esc(text)}</span></button>`).join('')}</fieldset>`;
const lessonsOf = (ctx, m) => visualLessons(m, ctx.progress.weak(m));
const listHref = (m) => `#/m/${m.id}/visual`;
const lessonHref = (m, no) => `${listHref(m)}/${no}`;
const NONE = (m) => ({ html: `<div class="empty">Module này chưa có Học bằng hình. <a href="#/m/${m.id}">Về ${esc(m.short)}</a></div>`, empty: true });

/** The figure in `state`; its alternative text says the state in words. A thumbnail carries neither words nor meaning. */
function figureHtml(lesson, state, thumb = false) {
  const said = `${lesson.title}. ${READOUTS[lesson.id](state).map((pair) => pair.join(': ')).join('. ')}`;
  return `<svg class="visual-fig${thumb ? ' thumb' : ''}" viewBox="0 0 400 270" ${thumb ? 'aria-hidden="true"' : `role="img" aria-label="${esc(said)}"`}>${FIGURES[lesson.id]({ ...state, ride: lesson.ride })}</svg>`;
}
const readoutHtml = (lesson, state) => READOUTS[lesson.id](state).map(([name, value]) => `<div><dt>${esc(name)}</dt><dd>${esc(value)}</dd></div>`).join('');

/** The way in from Lý thuyết (`chapter` null) and from a chapter's Ôn tập page: nothing when there are no lessons for it. */
function visualLink(m, chapter = null) {
  if (!m.visual.length) return '';
  const chapterOf = (lesson) => questionOf(m, lesson.questions[0]).chapter;
  const count = m.visual.filter((lesson) => chapter === null || chapterOf(lesson) === chapter).length;
  if (!count) return '';
  return `<p class="stats-link game-link"><a href="${listHref(m)}"${chapter === null ? '' : ` data-open="visual-${chapter}"`}>${ICON.car}Học bằng hình</a></p><p class="muted small visual-note">${count} bài có hình kéo thử được${chapter === null ? '' : ' cho chương này'}.</p>`;
}

const card = (m, lesson) => {
  const total = lesson.questions.length;
  const done = total - lesson.left.length;
  return `<li><a class="panel" href="${lessonHref(m, lesson.no)}">${figureHtml(lesson, { ...lesson.start, ...lesson.steps[0].at }, true)}<span class="visual-name"><b>${lesson.no}. ${esc(lesson.title)}</b><span class="muted small">${esc(lesson.goal)}</span><span class="${done === total ? 'tag ok' : 'muted small'}">${done === total ? '✓ Xong' : `${done}/${total} câu`}</span></span></a></li>`;
};

/** Học bằng hình `#/m/<id>/visual`: how far the learner is, and the lessons by chapter; the chapter to go on with is open. */
function visualListView(ctx, m) {
  if (!m.visual.length) return NONE(m);
  const lessons = lessonsOf(ctx, m);
  const count = (list, key) => list.reduce((sum, lesson) => sum + lesson[key].length, 0);
  const total = count(lessons, 'questions');
  const learned = total - count(lessons, 'left');
  const next = lessons.find((lesson) => lesson.left.length);
  const chapters = m.chapters.filter((c) => lessons.some((lesson) => lesson.chapter === c.id));
  return `<h1>Học bằng hình · ${esc(m.short)}</h1>
    <p class="lead">Mỗi bài một hình: đoán trước, kéo thử, rồi trả lời câu trong đề. ${lessons.length} bài đi hết ${total} câu của ${chapters.length} chương ${esc(chapters.map((c) => c.short).join('; '))}.</p>
    <section class="panel learn-top" aria-label="Tiến độ">${meter(learned, total, `Đã học ${learned}/${total} câu`)}<div class="row"><p class="path-state">Đã học <b>${learned}/${total}</b> câu</p>${next ? `<a class="btn primary" href="${lessonHref(m, next.no)}">${ICON.cap}Học bài ${next.no}</a>` : `<a class="btn primary" href="#/m/${m.id}/theory">${ICON.play}Vào thi thử</a>`}</div></section>
    ${chapters.map((c) => {
      const own = lessons.filter((lesson) => lesson.chapter === c.id);
      const all = count(own, 'questions');
      return `<details class="visual-chapter" id="visual-${c.id}" ${c.id === (next ?? lessons[0]).chapter ? 'open' : ''}><summary><h2>${esc(c.short)}</h2><span class="muted">${own.length} bài · ${all - count(own, 'left')}/${all} câu</span>${ICON.down}</summary><ol class="visual-list" start="${own[0].no}">${own.map((lesson) => card(m, lesson)).join('')}</ol></details>`;
    }).join('')}`;
}

function guessHtml({ guess: { ask, options, answer, why } }, picked) {
  const right = picked === answer;
  return `<section class="panel" aria-labelledby="h-guess"><h2 id="h-guess">Đoán thử</h2><p>${esc(ask)}</p>
    ${picked ? `<div class="reh-verdict ${right ? '' : 'bad'}" id="visual-why" tabindex="-1"><p><b>${right ? '✓ Đoán đúng' : `✕ Chưa đúng: ${esc(options[answer - 1])}`}</b></p><p>${esc(why)}</p></div>`
      : `<div class="options">${options.map((option, i) => `<button class="option drill" data-visual-guess="${i + 1}"><span class="key">${i + 1}.</span><span>${esc(option)}</span></button>`).join('')}</div>`}</section>`;
}

const stepHtml = ({ steps }, at) => `<section class="panel" aria-labelledby="h-step"><p class="muted small">Bước ${at + 1}/${steps.length}</p><h2 id="h-step" tabindex="-1">${esc(steps[at].title)}</h2><p>${esc(steps[at].text)}</p>
    <div class="row"><button id="visual-prev" ${at ? '' : 'disabled'}>${ICON.back}Bước trước</button><button id="visual-next" ${at < steps.length - 1 ? '' : 'disabled'}>Bước sau${ICON.chev}</button></div></section>`;

function questionsHtml(ctx, m, lesson, count) {
  const total = lesson.questions.length;
  const done = total - lesson.left.length;
  const now = lesson.questions.includes(ctx.ui.learn?.id) ? ctx.ui.learn : null;
  const finished = !lesson.left.length && !now;
  const head = `<div class="learn-bar"><h2 id="${finished ? 'h-done' : 'h-visual-q'}" tabindex="-1">Câu trong đề</h2><span class="muted">Đã học <b>${done}/${total}</b> câu</span></div>${meter(done, total, `Đã học ${done}/${total} câu của bài`)}`;
  if (finished) {
    return `<section class="panel visual-q" aria-labelledby="h-done">${head}<p class="visual-done"><b>✓ Xong bài ${lesson.no}.</b> Bạn đã trả lời đúng cả ${total} câu.</p><div class="row">${lesson.no < count ? `<a class="btn primary" href="${lessonHref(m, lesson.no + 1)}">Học bài ${lesson.no + 1}${ICON.chev}</a>` : ''}<a class="btn" href="${listHref(m)}">${ICON.back}Xem các bài</a></div></section>`;
  }
  const question = questionOf(m, now?.id ?? lesson.left[0]);
  const crit = question.critical && ctx.progress.selectedRule(m).criticalFails ? '<span class="tag crit">⚠ Điểm liệt</span>' : '';
  return `<section class="panel visual-q" aria-labelledby="h-visual-q">${head}<div class="row q-tags"><span class="tag">Câu ${question.id}</span>${crit}${askFriendButton(question.id)}</div>
    ${questionHtml(ctx, m, question, '')}${now ? answeredHtml(ctx, m, question, now.chosen, lesson.left.length, 'bài') : answerForm(question)}</section>`;
}

/** One lesson `#/m/<id>/visual/<no>`: the figure to drag, Đoán thử, the steps, Nhớ để thi and Câu trong đề. `ui.visual` holds its state. */
function visualView(ctx, m, no) {
  if (!m.visual.length) return NONE(m);
  const lessons = lessonsOf(ctx, m);
  const lesson = lessons[no - 1];
  if (!lesson) return `<div class="empty">Không có bài này. <a href="${listHref(m)}">Xem các bài</a></div>`;
  ctx.ui.visual ??= { state: { ...lesson.start }, step: 0, guess: 0, timer: 0 };
  const { state, step, guess, timer } = ctx.ui.visual;
  const slider = sliderOf(lesson, state);
  return `<div class="learn-bar"><h1>Bài ${no} · ${esc(lesson.title)}</h1><span class="muted">Bài ${no}/${lessons.length}</span></div><p class="lead">${esc(lesson.goal)}</p>
    <div class="visual-grid"><section class="panel visual-stage" aria-label="Hình kéo thử">
      <div id="visual-fig">${figureHtml(lesson, state)}</div><dl class="visual-read" id="visual-read">${readoutHtml(lesson, state)}</dl>
      ${slider ? `<div class="visual-slide"><label for="visual-v">${esc(slider.label)}</label><output id="visual-out" for="visual-v" aria-live="off">${sliderText(slider, state.v)}</output><input type="range" id="visual-v" min="${slider.min}" max="${slider.max}" step="${slider.step}" value="${state.v}" aria-valuetext="${esc(sliderSay(lesson, state))}"></div>` : ''}
      ${slider && PLAYS[lesson.id] ? `<button id="visual-play">${playLabel(timer)}</button>` : ''}
      <fieldset class="seg visual-opts"><legend>${esc(lesson.options.label)}</legend>${lesson.options.items.map(({ id, label }) => `<label class="chip-radio"><input type="radio" name="visual-opt" id="visual-opt-${esc(id)}" value="${esc(id)}" ${id === state.opt ? 'checked' : ''}> ${esc(label)}</label>`).join('')}</fieldset></section>
    <div class="stack-col">${guessHtml(lesson, guess)}${stepHtml(lesson, step)}<section class="panel" aria-labelledby="h-keep"><h2 id="h-keep">Nhớ để thi</h2><p>${esc(lesson.remember)}</p><p class="muted small">Hình đơn giản hóa những gì: ${esc(lesson.simple)}</p><p class="muted small">Căn cứ: ${esc(lesson.source)}</p></section></div></div>
    ${questionsHtml(ctx, m, lesson, lessons.length)}`;
}

const playLabel = (playing) => (playing ? `${ICON.pause}Dừng` : `${ICON.play}Cho chạy`);
return { lessonsOf, figureHtml, readoutHtml, visualLink, visualListView, visualView, playLabel };
})();
/** Ported from src/web/features/visual/index.js (keep in step; generated, do not edit by hand): page. */
const VISUAL_PAGE = (() => {
const { PLAYS, READOUTS } = VISUAL_READ;
const { playStep, sliderOf, sliderSay, sliderText } = VISUAL_RULES;
const { figureHtml, playLabel, readoutHtml, visualListView, visualView } = VISUAL;
const $ = (id) => document.getElementById(id);
const route = () => S.route.slice(2).split('/');
const plainKey = () => false;
const FRAME_MS = 50;
const lessonOf = (app) => app.module()?.visual[Number(route()[3]) - 1];

/** Redraw only the figure and what it says, so a drag on the slider is never cut off. */
function draw(app) {
  const lesson = lessonOf(app);
  const { state } = app.ui.visual;
  $('visual-fig').innerHTML = figureHtml(lesson, state);
  $('visual-read').innerHTML = readoutHtml(lesson, state);
  const range = $('visual-v');
  if (!range) return;
  range.value = state.v;
  range.setAttribute('aria-valuetext', sliderSay(lesson, state));
  $('visual-out').textContent = sliderText(lesson.slider, state.v);
}

function stop({ ui }) {
  if (!ui.visual?.timer) return;
  clearInterval(ui.visual.timer);
  ui.visual.timer = 0;
  if ($('visual-play')) $('visual-play').innerHTML = playLabel(false);
}

function play(app) {
  const { visual } = app.ui;
  if (visual.timer) { stop(app); return; }
  const lesson = lessonOf(app);
  if (visual.state.v >= lesson.slider.max) visual.state.v = lesson.slider.min;
  visual.timer = setInterval(() => {
    const next = playStep(lesson, PLAYS[lesson.id], visual.state.v);
    visual.state.v = next ?? lesson.slider.max;
    draw(app);
    if (next === null) { stop(app); announce(sliderSay(lesson, visual.state)); }
  }, FRAME_MS);
  $('visual-play').innerHTML = playLabel(true);
}

/** Move the figure to `at` and the focus to what just changed. */
function show(app, at, focusId) {
  stop(app);
  Object.assign(app.ui.visual.state, at);
  app.render();
  $(focusId).focus();
}

function guess(app, picked) {
  const lesson = lessonOf(app);
  app.ui.visual.guess = picked;
  show(app, lesson.guess.at, 'visual-why');
  announce(picked === lesson.guess.answer ? 'Đoán đúng' : 'Chưa đúng');
}

function move(app, by) {
  app.ui.visual.step += by;
  show(app, lessonOf(app).steps[app.ui.visual.step].at, 'h-step');
}

function pick(app, opt) {
  const lesson = lessonOf(app);
  const { state } = app.ui.visual;
  const had = sliderOf(lesson, state);
  stop(app);
  state.opt = opt;
  if (had === sliderOf(lesson, state)) draw(app);
  else { app.render(); $(`visual-opt-${opt}`).focus(); }
  announce(READOUTS[lesson.id](state).map((pair) => pair.join(': ')).join('. '));
}

/** On a phone the figure is pinned: what takes the focus behind it scrolls out from under it; never mid-press, or the click would miss. */
let pressing = false;
function clearFigure({ target }) {
  const fig = $('visual-fig');
  if (pressing || !fig || fig.contains(target) || !target.closest('.visual-grid, .visual-q') || getComputedStyle(fig).position !== 'sticky') return;
  const hidden = fig.getBoundingClientRect().bottom - target.getBoundingClientRect().top;
  if (hidden > 0) scrollBy(0, -hidden - 12);
}

/** Học bằng hình `#/m/<id>/visual` and a lesson `…/visual/<n>`; its questions are answered through Học từ đầu's own buttons. */
const page = {
  routes: ['m/visual'],
  ui: () => ({ visual: null }),
  boot() {
    document.addEventListener('pointerdown', () => { pressing = true; }, true);
    for (const type of ['pointerup', 'pointercancel']) document.addEventListener(type, () => { pressing = false; }, true);
    document.addEventListener('focusin', clearFigure);
  },
  crumbs: (ctx, m, [, , , no]) => (no ? trail(m, `Bài ${esc(no)}`, [`#/m/${m.id}/visual`, 'Học bằng hình']) : theoryTrail(m, 'Học bằng hình')),
  view: ({ ctx }, m, [, , , no]) => (no ? visualView(ctx, m, Number(no)) : visualListView(ctx, m)),
  leave: stop,
  onClick(app, t) {
    if (t.dataset.visualGuess) guess(app, Number(t.dataset.visualGuess));
    else if (t.id === 'visual-play') play(app);
    else if (t.id === 'visual-prev') move(app, -1);
    else if (t.id === 'visual-next') move(app, 1);
    else return false;
    return true;
  },
  onInput(app, t) {
    if (t.id === 'visual-v') { stop(app); app.ui.visual.state.v = Number(t.value); draw(app); } else if (t.name === 'visual-opt') pick(app, t.value);
    else return false;
    return true;
  },
  onKey(app, event) {
    if (!plainKey(event) || event.target.tagName === 'INPUT') return;
    const key = CSS.escape(event.key);
    document.querySelector(document.querySelector('[data-visual-guess]') ? `[data-visual-guess="${key}"]` : `[data-learn][data-n="${key}"]`)?.click();
  },
};
return { page };
})();
