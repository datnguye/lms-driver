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

/** Whether a timetable keeps its mover on the spot around `v`. */
const standsAt = (go, v) => along(go, Math.max(0, v - 1)) === along(go, Math.min(100, v + 1));

/** Whether a mover goes backwards at `f`: away from where its nose points. */
function backsUp(way, f) {
  const at = poseOn(way, Math.min(f, 0.99));
  const next = poseOn(way, Math.min(f, 0.99) + 0.01);
  return (next.x - at.x) * Math.cos(at.h * RAD) + (next.y - at.y) * Math.sin(at.h * RAD) < 0;
}

/** The blinker of a vehicle: the scene's own, or the side it turns to through a crossing, until it has turned. */
function signalOf({ kind, signal, from, to }, road, f) {
  if (signal || !from || kind === 'bike' || road === 'ring' || f > 0.45) return signal;
  return { 0: 'left', 90: 'left', 270: 'right' }[(ARMS[to] - ARMS[from] + 360) % 360];
}

/** Every mover with its way, how far along it is (`f`), its pose, its `signal`, whether it still `waits` for its turn, stands with the brake on (`held`), or goes `backwards`. */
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
    const waits = mover.stay || (mover.go ? f === mover.go[0][1] : part === 0);
    return { ...mover, way, f, pose: poseOn(way, f), ...(mover.kind === 'rig' ? { trailer: trailerAt(way, f) } : {}), signal: signalOf(mover, scene.road, f), waits, held: mover.go ? standsAt(mover.go, v) : waits, backwards: backsUp(way, f) };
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
/** Ported from src/web/features/visual/business/visual.js (keep in step; generated, do not edit by hand): sliderText, sliderOf, sliderSay, visualLessons, playStep, glideStep, visualProblems. */
const VISUAL_RULES = (() => {
const { READOUTS } = VISUAL_READ;
const isText = (value) => typeof value === 'string' && value.trim() !== '';
function stageLeft(stage, { learned, lastAt }) {
  return stage.ids.filter((id) => !learned.has(id)).sort((a, b) => (lastAt.get(a) ?? 0) - (lastAt.get(b) ?? 0));
}
const steer = (v) => (Math.round(v) ? `${Math.abs(Math.round(v))}° sang ${v > 0 ? 'phải' : 'trái'}` : 'thẳng');
/** What the slider says, by its `unit`. */
const UNITS = { deg: (v) => `${Math.round(v)}°`, percent: (v) => `${Math.round(v)}%`, kmh: (v) => `${Math.round(v)} km/h`, steer };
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

const PLAY_MS = 7200;
/** The next value while the figure plays, `ms` after `v`: round again when it loops, null once a single run is over. */
function playStep({ slider }, plays, v, ms) {
  const next = v + (slider.max * ms) / PLAY_MS;
  if (plays === 'loop') return next % slider.max;
  return next < slider.max ? next : null;
}

const GLIDE_MS = [350, 900];
/** Where the drawing is `ms` after it set off from `from` to `to`, easing in and out, longer the further it goes; null once it is there. */
function glideStep({ slider }, from, to, ms) {
  const t = ms / (GLIDE_MS[0] + (GLIDE_MS[1] * Math.abs(to - from)) / (slider.max - slider.min));
  return t < 1 ? from + (to - from) * t * t * (3 - 2 * t) : null;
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
return { sliderText, sliderOf, sliderSay, visualLessons, playStep, glideStep, visualProblems };
})();
/** Ported from src/web/features/visual/figures/draw.js (keep in step; generated, do not edit by hand): text, box, dot, oval, line, arrow, RAD, n1, tube, ring, lit, studio, shadow, grade, wheel, sideBody, sideCar, rolled, body, carBody, rider, trike, RIDES, beams. */
const VISUAL_DRAW = (() => {
/** SVG pieces shared by the figures of Học bằng hình; every figure is the inside of a 400×270 drawing. */
const text = (x, y, words, cls = '', anchor = 'start') => `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}">${words}</text>`;
const box = (x, y, w, h, cls, rx = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="${cls}"/>`;
const dot = (x, y, r, cls) => `<circle cx="${x}" cy="${y}" r="${r}" class="${cls}"/>`;
const oval = (x, y, rx, ry, cls) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" class="${cls}"/>`;
const line = (d, cls, extra = '') => `<path d="${d}" class="${cls}" ${extra}/>`;
const arrow = (x, y, angle, cls = 'c-ink') => `<path d="M-6 -5 6 0 -6 5Z" class="${cls}" transform="translate(${x} ${y}) rotate(${angle})"/>`;
const RAD = Math.PI / 180;
const n1 = (value) => Number(value.toFixed(1));
/** A round bar along `d`, lit from above: shaded at the edges, bright along the middle. */
const tube = (d, cls) => `<g class="tube ${cls}"><path d="${d}"/><path d="${d}" class="edge"/><path d="${d}" class="core"/><path d="${d}" class="shine"/></g>`;
const round = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 1 ${r * 2} 0a${r} ${r} 0 1 1 ${-r * 2} 0Z`;
const ring = (x, y, r, cls) => tube(round(x, y, r), cls);
/** The same shape again with light on top of its colour. */
const lit = (d, cls, light = 'sheen') => line(d, cls) + line(d, light);
/** The room behind a cut-away part: light on the wall, a darker floor. */
const studio = `${box(0, 0, 400, 270, 'studio', 0)}${box(0, 200, 400, 70, 'studio-floor', 0)}`;
const shadow = (x, y, rx, ry) => oval(x, y, rx, ry, 'shade');
/** Colour grading over a whole scene: warm in the middle, darker towards the corners. */
const grade = box(0, 0, 400, 270, 'grade', 0);

const SPOKES = [0, 72, 144, 216, 288];
/** A road wheel seen from the side, turned by `angle`; `heat` (0 to 1) is how much its brake disc glows. */
const wheel = (x, y, r, angle = 0, heat = 0) => `<g transform="translate(${n1(x)} ${n1(y)}) scale(${n1(r) / 13})">${dot(0, 0, 13, 'c-tyre')}${dot(0, 0, 9, 'w-well')}${dot(0, 0, 7.5, 'w-disc')}${heat > 0 ? `<circle r="7.5" class="w-heat" opacity="${n1(heat)}"/>` : ''}<g transform="rotate(${n1(angle)})">${SPOKES.map((a) => `<path d="M-1.6 0 -1 -8.6H1L1.6 0Z" class="w-spoke" transform="rotate(${a})"/>`).join('')}</g><circle r="8.8" class="w-lip"/>${dot(0, 0, 2.2, 'w-hub')}</g>`;

const SIDE = 'M-60 -16V-27Q-59 -34 -50 -36L-38 -38Q-28 -52 -16 -54H10Q20 -53 34 -39L52 -35Q61 -32 61 -24V-15Q61 -12 57 -12H52A15 15 0 0 0 22 -12H-20A15 15 0 0 0 -50 -12H-56Q-60 -12 -60 -16Z';
/** The body of a car from the side, nose to the right, 121 long, standing on y 0; `brake` lights its tail lamp, `lamps` its headlamp. */
const sideBody = (cls, { brake = false, lamps = false } = {}) => `${line('M-50 -12A15 15 0 0 1 -20 -12ZM22 -12A15 15 0 0 1 52 -12Z', 'w-arch')}${lit(SIDE, `v ${cls}`, 'gloss')}${line('M-34 -38Q-26 -49 -16 -50.500H-4V-38ZM0 -50.500H9Q17 -49.500 28 -38H0Z', 'v-glass')}${line('M-24 -38 -16 -50.500H-11L-19 -38ZM8 -38 14 -48 18 -46 13 -38Z', 'v-glint')}
  ${line('M-2 -51V-15M30 -38 28 -28M-56 -27H56', 'v-seam')}${box(-17, -33, 7, 1.8, 'v-seam', 1)}${box(6, -33, 7, 1.8, 'v-seam', 1)}${line('M-18 -14H21', 'v-sill')}${line('M54 -33Q60 -31 60.500 -26L52 -27Z', 'v-head')}${line('M-59.500 -31Q-58 -34 -53 -35L-54 -27H-60Z', 'v-tail')}${line('M26 -39Q26 -44 31 -43L32 -38Z', `v ${cls}`)}
  ${brake ? dot(-58, -30, 16, 'glow-red') : ''}${lamps ? `${dot(58, -29, 12, 'glow-white')}${line('M58 -31 150 -44V-2L58 -27Z', 'beam')}` : ''}`;
/** A whole car from the side whose wheels have rolled `angle` degrees. */
const sideCar = (cls, { angle = 0, heat = 0, ...lights } = {}) => `${shadow(0, 0, 66, 5)}${sideBody(cls, lights)}${wheel(-35, -13, 13, angle, heat)}${wheel(37, -13, 13, angle, heat)}`;
/** Degrees a wheel of radius `r` turns over `distance`. */
const rolled = (distance, r) => (distance / r) / RAD;

/** Bodies seen from above, nose to the right, middle at 0 0; their light falls from the top of the drawing. */
const under = (long, wide) => box(-long / 2 - 1, -wide / 2 + 1.5, long + 4, wide + 2.5, 'v-shade', 5);
const lampsOf = (long, wide) => `${box(long / 2 - 3.2, -wide / 2 + 1, 2.6, 3.4, 'v-head', 1.2)}${box(long / 2 - 3.2, wide / 2 - 4.4, 2.6, 3.4, 'v-head', 1.2)}${box(-long / 2 + 0.4, -wide / 2 + 1, 1.8, 3.6, 'v-tail', 0.8)}${box(-long / 2 + 0.4, wide / 2 - 4.6, 1.8, 3.6, 'v-tail', 0.8)}`;
const tyresAt = (xs, wide) => xs.map((x) => box(x - 3, -wide / 2 - 0.7, 6, 2.4, 'v-tyre', 1) + box(x - 3, wide / 2 - 1.7, 6, 2.4, 'v-tyre', 1)).join('');
const body = (long, wide, cls) => `${under(long, wide)}${tyresAt([-long / 2 + 8, long / 2 - 8], wide)}${box(-long / 2, -wide / 2, long, wide, `v ${cls}`, 5)}${box(-long / 2, -wide / 2, long, wide, 'sheen', 5)}`;
function carBody(cls, long = 34, open = false) {
  const [nose, tail] = [long / 2, -long / 2];
  const shell = `M${tail} -5Q${tail} -8.300 ${tail + 4} -8.500H${nose - 7}Q${nose} -8 ${nose} -4V4Q${nose} 8 ${nose - 7} 8.500H${tail + 4}Q${tail} 8.300 ${tail} 5Z`;
  return `${under(long, 17)}${tyresAt([tail + 7, nose - 8], 17)}${lit(shell, `v ${cls}`)}${line(`M${nose - 13} -9.500h2.500v2h-2ZM${nose - 13} 9.500h2.500v-2h-2Z`, `v ${cls}`)}
    ${line(`M${nose - 9} -5.500Q${nose - 7} 0 ${nose - 9} 5.500L${nose - 14} 4.800V-4.800ZM${tail + 4} -5Q${tail + 3} 0 ${tail + 4} 5L${tail + 8} 4.300V-4.300ZM${tail + 9} -6.900H${nose - 13}L${nose - 15} -5.600H${tail + 9}ZM${tail + 9} 6.900H${nose - 13}L${nose - 15} 5.600H${tail + 9}Z`, 'v-glass')}
    ${line(`M${nose - 9.5} -4.500 ${nose - 11.5} 1 ${nose - 13} 1 ${nose - 12} -4.500Z`, 'v-glint')}${open ? '' : box(tail + 9, -4.6, long - 24, 3, 'v-glint', 1.5)}${line(`M${nose - 7} -5 ${nose - 2} -4M${nose - 7} 5 ${nose - 2} 4`, 'v-seam')}${lampsOf(long, 17)}`;
}
const helmet = (x, cls) => `${dot(x, 0, 3.9, `v ${cls}`)}${dot(x, 0, 3.9, 'sheen')}${line(`M${x + 1.4} -2.800Q${x + 4.4} 0 ${x + 1.4} 2.800Z`, 'v-glass')}`;
const rider = (long, cls) => `${box(-long / 2, -3, long + 2, 8, 'v-shade', 4)}${box(-long / 2, -1.5, 8, 3, 'v-tyre', 1.5)}${box(long / 2 - 8, -1.5, 8, 3, 'v-tyre', 1.5)}${lit(`M${-long / 2 + 3} -2.500H4L${long / 2 - 4} -1.500V1.500L4 2.500H${-long / 2 + 3}Z`, `v ${cls}`)}${line('M7 -6.500Q5 -3 7 0T7 6.500', 'v-bar')}${tube('M-3 -5.500 4 -6.500M-3 5.500 4 6.500', 'v-arm')}${lit('M-7 -5Q-8 0 -7 5Q-2 7 1 4.500V-4.500Q-2 -7 -7 -5Z', `v ${cls}`)}${helmet(0.5, 'v-white')}${dot(long / 2 - 0.8, 0, 1.3, 'v-head')}${box(-long / 2 - 0.4, -1.4, 1.6, 2.8, 'v-tail', 0.8)}`;
const trike = (cls) => `${box(-14, -10, 31, 23, 'v-shade', 5)}${box(8, -2, 8, 4, 'v-tyre', 1.5)}${box(-12, -11, 9, 5, 'v-tyre', 1.5)}${box(-12, 6, 9, 5, 'v-tyre', 1.5)}${lit('M-13 -7H-1L9 -3V3L-1 7H-13Z', `v ${cls}`)}${line('M-11 -5H-7V5H-11Z', 'v-seam')}${line('M5 -7V7', 'v-bar')}${tube('M-4 -5 4 -6.500M-4 5 4 6.500', 'v-arm')}${helmet(-3, 'v-white')}${dot(14.5, 0, 1.4, 'v-head')}${box(-13.6, -6, 1.6, 3, 'v-tail', 0.8)}${box(-13.6, 3, 1.6, 3, 'v-tail', 0.8)}`;
/** The learner's own vehicle by the lesson's `ride`: a car unless it says otherwise. */
const RIDES = { car: carBody('v-you'), moto: rider(24, 'v-you'), trike: trike('v-you') };
const beams = (long, across = 5) => [-across, across].map((y) => line(`M${long / 2 - 1} ${y - 1}L${long / 2 + 46} ${y - 11}V${y + 11}L${long / 2 - 1} ${y + 1}Z`, 'beam')).join('');
return { text, box, dot, oval, line, arrow, RAD, n1, tube, ring, lit, studio, shadow, grade, wheel, sideBody, sideCar, rolled, body, carBody, rider, trike, RIDES, beams };
})();
/** Ported from src/web/features/visual/figures/scenery.js (keep in step; generated, do not edit by hand): trees, house, cloudShade, ground, landscape, pine, rain. */
const VISUAL_SCENERY = (() => {
const { box, dot, line, n1, oval } = VISUAL_DRAW;
/** What stands around a road, in the light of the same sun; whatever moves by itself takes its place in time from `--t` (style.css). */
const late = (i) => `style="--i:${i}"`;

const BLOBS = [[0, 0, 1], [-0.52, -0.3, 0.62], [0.5, -0.36, 0.58], [0.42, 0.45, 0.6], [-0.42, 0.48, 0.56], [-0.08, -0.08, 0.5]];
/** A tree from above: its shadow on the grass, and a crown that sways. */
const crown = ([x, y, r], i) => `${oval(x + r * 0.45, y + r * 0.55, r * 1.15, r * 0.95, 'shade')}<g transform="translate(${x} ${y})"><g class="sway" ${late(i)}>${BLOBS.map(([dx, dy, k]) => dot(n1(dx * r), n1(dy * r), n1(k * r), i % 3 === 1 ? 'n-pine' : 'n-leaf')).join('')}</g></g>`;
const trees = (list) => list.map(crown).join('');
/** A tiled roof from above, `w`×`h`, lit on one side. */
const house = (x, y, w, h, cls) => `${box(x + 4, y + 5, w, h, 'v-shade', 2)}${box(x, y, w, h, `n-roof ${cls}`, 1.5)}${box(x, y + h / 2, w, h / 2, 'n-dusk', 1)}${Array.from({ length: Math.floor(h / 4) - 1 }, (_, i) => line(`M${x} ${y + 4 + i * 4}H${x + w}`, 'n-tile')).join('')}${line(`M${x} ${y + h / 2}H${x + w}`, 'n-ridge')}`;
/** The shadow of a cloud passing over the ground. */
const cloudShade = `<g class="pass">${oval(0, 60, 90, 46, 'shade soft')}${oval(70, 92, 70, 34, 'shade soft')}</g>`;
const ground = box(0, 0, 400, 270, 'r-grass', 0);

const cloud = (x, y, k, i) => `<g transform="translate(${x} ${y}) scale(${k})"><g class="drift" ${late(i)}>${oval(0, 0, 34, 12, 'n-cloud')}${oval(-16, 4, 24, 9, 'n-cloud')}${oval(20, 3, 26, 9, 'n-cloud')}${oval(2, -7, 18, 11, 'n-cloud')}</g></g>`;
const RANGE = 'M0 190 34 158 62 172 104 128 140 160 172 142 214 176 256 134 300 164 338 140 372 168 400 150V270H0Z';
/** Sky, sun, clouds and far hills; the hills slide by `shift` as a car passes. */
const landscape = (shift = 0) => `${box(0, 0, 400, 270, 'r-sky', 0)}${dot(322, 52, 60, 'glow-white')}${cloud(90, 60, 1, 0)}${cloud(236, 34, 0.7, 1)}${cloud(352, 92, 0.85, 2)}<g transform="translate(${n1(-20 - shift)} 0) scale(1.25 1)">${line(RANGE, 'n-hills')}</g>`;
/** A tree from the side, standing on `y`. */
const pine = (x, y, k, i = 0) => `<g transform="translate(${n1(x)} ${n1(y)}) scale(${k})">${oval(2, 0, 13, 2.500, 'shade')}${box(-1.6, -9, 3.2, 10, 'n-trunk', 1)}<g class="sway foot" ${late(i)}>${line('M0 -46 9 -28H5L13 -16H7L16 -5H-16L-7 -16H-13L-5 -28H-9Z', 'n-pine')}${line('M0 -46 2 -28 0 -16 4 -5H-16L-7 -16H-13L-5 -28H-9Z', 'n-lit')}</g></g>`;
const rain = `<g class="rain">${Array.from({ length: 46 }, (_, i) => { const [x, y] = [(i * i * 31 + i * 97) % 430, ((i * i * 17 + i * 53) % 290) - 20]; return line(`M${x} ${y}l-5 17`, 'n-rain'); }).join('')}</g>`;
return { trees, house, cloudShade, ground, landscape, pine, rain };
})();
/** Ported from src/web/features/visual/figures/paint.js (keep in step; generated, do not edit by hand): paintIds, layPaints. */
const VISUAL_PAINT = (() => {
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** The light and the surfaces of the figures: gradients, and textures drawn once by a seeded random. style.css refers to them as url(#p-…) with a plain colour to fall back on. */
const stops = (list) => list.map(([at, colour, alpha = 1]) => `<stop offset="${at}" style="stop-color:${colour};stop-opacity:${alpha}"/>`).join('');
const linear = (id, list, to = 'x2="0" y2="1"') => `<linearGradient id="p-${id}" x1="0" y1="0" ${to}>${stops(list)}</linearGradient>`;
const radial = (id, list, at = 'cx=".5" cy=".5" r=".5"') => `<radialGradient id="p-${id}" ${at}>${stops(list)}</radialGradient>`;
/** Light from above on a rounded part whose colours follow the theme. */
const part = (name) => linear(name, [[0, `var(--c-${name}-hi)`], [0.45, `var(--c-${name})`], [1, `var(--c-${name}-lo)`]]);
const glow = (name, colour) => radial(`glow-${name}`, [[0, '#fff', 0.95], [0.18, colour, 0.85], [0.5, colour, 0.28], [1, colour, 0]]);
const ACROSS = 'x2="1" y2="0"';

const GRADIENTS = [
  ...['metal', 'block', 'dark', 'pale', 'mark', 'oil', 'cool', 'mix', 'ash'].map(part),
  radial('tyre', [[0, '#4a4542'], [0.7, '#2b2725'], [0.88, '#171514'], [1, '#3a3633']]),
  radial('rim', [[0, '#f4f6f8'], [0.55, '#b9bfc6'], [0.85, '#7d848c'], [1, '#d5dade']], 'cx=".4" cy=".35" r=".7"'),
  radial('fire', [[0, '#fff8d8'], [0.3, '#ffd257'], [0.65, '#f2762e'], [1, '#b4301c']], 'cx=".5" cy="0" r="1.1"'),
  radial('hot', [[0, '#ffe08a'], [0.4, '#f58a3c'], [1, '#c23a1e']]),
  radial('skin', [[0, '#f6cfa6'], [0.6, '#dda577'], [1, '#a96f48']], 'cx=".38" cy=".32" r=".75"'),
  linear('sky', [[0, '#4f93cd'], [0.55, '#a9d0ea'], [1, '#e8f1ee']]),
  linear('hills', [[0, '#7f9fb4'], [1, '#b5cbc9']]),
  linear('water', [[0, '#3f86ad'], [0.5, '#2c6d95'], [1, '#235a80']]),
  linear('night', [[0, '#0b1020'], [1, '#161d2b']]),
  linear('sheen', [[0, '#fff', 0.42], [0.3, '#fff', 0.1], [0.62, '#000', 0.06], [1, '#000', 0.42]]),
  linear('gloss', [[0, '#fff', 0.55], [0.3, '#fff', 0.12], [0.5, '#fff', 0], [0.52, '#000', 0.12], [1, '#000', 0.45]]),
  linear('side', [[0, '#000', 0.4], [0.3, '#fff', 0.28], [0.5, '#fff', 0], [1, '#000', 0.45]], ACROSS),
  linear('beam', [[0, '#fff6cf', 0.9], [0.35, '#ffe9a3', 0.42], [1, '#ffe9a3', 0]], ACROSS),
  radial('shadow', [[0, '#000', 0.55], [0.6, '#000', 0.3], [1, '#000', 0]]),
  radial('leaf', [[0, '#9ccb62'], [0.5, '#5a9440'], [1, '#2c5a2a']], 'cx=".36" cy=".3" r=".75"'),
  radial('pine', [[0, '#6da75e'], [0.5, '#35714a'], [1, '#173f30']], 'cx=".36" cy=".3" r=".75"'),
  radial('cloud', [[0, '#fff', 0.95], [0.6, '#fff', 0.7], [1, '#fff', 0]]),
  radial('fog', [[0, '#dfe5ea', 0.5], [1, '#dfe5ea', 0]]),
  radial('grade', [[0, '#fff3d6', 0.1], [0.62, '#1b2a3c', 0.02], [1, '#0b1626', 0.4]], 'cx=".5" cy=".42" r=".78"'),
  linear('floor', [[0, '#000', 0], [1, '#000', 0.22]]),
  radial('studio', [[0, '#fff', 0.13], [1, '#fff', 0]], 'cx=".5" cy=".35" r=".7"'),
  ...Object.entries({ red: '#ff3b25', amber: '#ffab1f', white: '#ffeeb8', green: '#4be07c' }).map(([name, colour]) => glow(name, colour)),
].join('');

const TILE = 256;
/** What each surface is made of: its base colour, the spread of its grain, and strokes laid over it `[how many, colours, length, width]`. */
const SURFACES = {
  asphalt: { base: [86, 90, 96], grain: 26, strokes: [420, ['#7d8288', '#3e4247', '#969a9e'], 1.4, 1.6] },
  grass: { base: [104, 146, 72], grain: 22, strokes: [2600, ['#7fae55', '#4f7f39', '#92bb62', '#5f9143', '#a9c56f'], 9, 1.3] },
  gravel: { base: [138, 122, 103], grain: 30, strokes: [900, ['#b7a68e', '#6f604f', '#a08f79', '#d0c2ab'], 4, 4] },
  concrete: { base: [176, 175, 168], grain: 14, strokes: [60, ['#9a988f', '#c8c6bd'], 5, 1] },
};

function texture({ base, grain, strokes: [count, colours, long, wide] }, random) {
  const canvas = document.createElement('canvas');
  canvas.width = TILE;
  canvas.height = TILE;
  const pen = canvas.getContext('2d');
  if (!pen) return null;
  const pixels = pen.createImageData(TILE, TILE);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const light = (random() - 0.5) * grain;
    base.forEach((tone, k) => { pixels.data[i + k] = tone + light; });
    pixels.data[i + 3] = 255;
  }
  pen.putImageData(pixels, 0, 0);
  pen.lineCap = 'round';
  pen.lineWidth = wide;
  for (let i = 0; i < count; i += 1) {
    const [x, y, angle] = [random() * TILE, random() * TILE, random() * Math.PI * 2];
    pen.strokeStyle = colours[Math.floor(random() * colours.length)];
    pen.globalAlpha = 0.25 + random() * 0.5;
    pen.beginPath();
    for (const dx of [-TILE, 0, TILE]) for (const dy of [-TILE, 0, TILE]) { pen.moveTo(x + dx, y + dy); pen.lineTo(x + dx + Math.cos(angle) * long * random(), y + dy + Math.sin(angle) * long * random()); }
    pen.stroke();
  }
  return canvas.toDataURL('image/webp', 0.85);
}
/** The id of every paint, without its `p-`. */
const paintIds = () => [...[...GRADIENTS.matchAll(/ id="p-([\w-]+)"/g)].map(([, id]) => id), ...Object.keys(SURFACES)];
/** A surface over its plain colour, which shows until the texture is decoded; none at all where no canvas can be drawn, so style.css falls back. */
function surface(name, look, i) {
  const href = texture(look, mulberry32(i + 1));
  return href ? `<pattern id="p-${name}" width="110" height="110" patternUnits="userSpaceOnUse"><rect width="110" height="110" style="fill:rgb(${look.base})"/><image width="110" height="110" href="${href}"/></pattern>` : '';
}

/** Put the paints in the page, once. */
function layPaints() {
  if (document.getElementById('visual-paints')) return;
  document.body.insertAdjacentHTML('beforeend', `<svg id="visual-paints" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${GRADIENTS}${Object.entries(SURFACES).map(([name, look], i) => surface(name, look, i)).join('')}</defs></svg>`);
}
return { paintIds, layPaints };
})();
/** Ported from src/web/features/visual/figures/car.js (keep in step; generated, do not edit by hand): CAR_FIGURES. */
const VISUAL_CAR = (() => {
const { arrow, beams, body, box, carBody, dot, grade, line, lit, n1, oval, RAD, rider, RIDES, ring, rolled, shadow, sideBody, sideCar, studio, text, trike, tube, wheel } = VISUAL_DRAW;
const { cloudShade, ground, house, landscape, pine, rain, trees } = VISUAL_SCENERY;
const { GEARS, STROKES, brakeState, clutchState, strokeAt, wheelAngles } = VISUAL_READ;
const STROKE_LOOKS = [['pít tông đi xuống ↓', 'c-cool'], ['pít tông đi lên ↑', 'c-mix'], ['pít tông đi xuống ↓', 'c-hot'], ['pít tông đi lên ↑', 'c-ash']];
function engineFig({ v, opt }) {
  const no = strokeAt(v); const a = v * RAD; const diesel = opt === 'diesel';
  const pinX = 110 + 30 * Math.sin(a); const pinY = 212 - 30 * Math.cos(a);
  const top = 212 - (30 * Math.cos(a) + Math.sqrt(78 ** 2 - (30 * Math.sin(a)) ** 2)) - 20;
  const lift = (k) => (no === k ? 10 * Math.sin((v - k * 180) * RAD) : 0);
  const valve = (x, dy, open) => `<g transform="translate(${x} ${dy.toFixed(1)})">${box(-1.5, 14, 3, 58, 'c-metal', 1)}${line('M-11 74-3 67H3L11 74Z', open ? 'c-on' : 'c-metal')}</g>`;
  const fire = v >= 355 && v <= 400;
  const burn = no === 2 ? Math.max(0, 1 - (v - 360) / 180) : 0;
  const dots = Array.from({ length: 22 }, (_, i) => dot((76 + ((i * 29) % 68)).toFixed(1), (78 + (((i * 37) % 100) / 100) * Math.max(2, top - 82)).toFixed(1), no === 3 ? 2.6 : 1.7, no === 3 ? 'c-soot' : 'c-dot')).join('');
  return `${studio}${shadow(110, 258, 60, 6)}${box(58, 30, 104, 44, 'c-block', 6)}${[36, 48, 60, 84, 96, 108, 120, 132, 144].map((y) => box(y < 74 ? 60 : 52, y, y < 74 ? 100 : 116, 3, 'c-fin', 1.5)).join('')}
    ${line('M22 42H92V70H82V58H22Z', 'c-cool soft')}${line('M198 42H128V70H138V58H198Z', 'c-ash soft')}
    ${no === 0 ? arrow(44, 50, 0) : ''}${no === 3 ? arrow(182, 50, 0) : ''}
    ${box(58, 74, 12, 88, 'c-block', 0)}${box(150, 74, 12, 88, 'c-block', 0)}
    ${box(70, 74, 80, (top - 74).toFixed(1), STROKE_LOOKS[no][1], 0)}${burn ? `<g opacity="${n1(burn)}">${box(70, 74, 80, (top - 74).toFixed(1), 'c-fire', 0)}${dot(110, 80, 70, 'glow-amber')}</g>` : ''}<g class="jitter">${dots}</g>${no === 0 ? line('M24 50H86V72', 'c-draught') : ''}${no === 3 ? line('M134 72V50H196', 'c-draught hot') : ''}
    ${diesel ? line('M106 24H114V68L110 76 106 68Z', fire ? 'c-on' : 'c-metal') : `${box(106, 24, 8, 44, 'c-pale', 2)}${line('M110 68V74M106 77H112', 'c-line')}`}
    ${fire ? (diesel ? line('M110 76 92 84M110 76 102 86M110 76 118 86M110 76 128 84', 'c-spray') : line('M110 72 114 78 109 79 113 86', 'c-bolt')) : ''}
    ${valve(87, lift(0), no === 0)}${valve(133, lift(3), no === 3)}
    ${dot(110, 212, 42, 'c-room')}${ring(110, 212, 42, 'c-case')}
    <g transform="rotate(${v} 110 212)">${line('M100 212 104 176H116L120 212 130 236A32 32 0 0 1 90 236Z', 'c-dark')}</g>
    ${tube(`M${pinX.toFixed(1)} ${pinY.toFixed(1)}L110 ${(top + 20).toFixed(1)}`, 'c-rod')}
    ${box(71, top.toFixed(1), 78, 32, 'c-metal', 4)}${box(71, top.toFixed(1), 78, 32, 'side', 4)}${line(`M71 ${(top + 6).toFixed(1)}H149M71 ${(top + 11).toFixed(1)}H149`, 'c-line thin')}
    ${text(110, (top + 27).toFixed(1), 'pít tông', 'c-onmetal sm', 'middle')}
    ${dot(pinX.toFixed(1), pinY.toFixed(1), 6, 'c-pale')}${dot(110, 212, 6, 'c-pale')}
    ${text(6, 28, 'van nạp')}${text(168, 28, 'van xả')}${text(158, 190, 'thanh')}${text(158, 206, 'truyền')}${text(8, 208, 'trục')}${text(8, 224, 'khuỷu')}
    ${STROKES.map((name, i) => `${box(236, 36 + i * 54, 160, 48, i === no ? 'c-tile now' : 'c-tile', 8)}${text(246, 56 + i * 54, `${i + 1}. ${name}${i === 2 ? ' (sinh công)' : ''}`, 'b')}${text(246, 75 + i * 54, STROKE_LOOKS[i][0], 'sm')}`).join('')}`;
}

function oilFig({ v, opt }) {
  const level = 240 - v * 0.62; const mark = 190 - (v - 30) * 2; const flows = v >= 30; const foam = v >= 84; const wiped = opt === 'wiped';
  return `${studio}${line('M20 24H190V172H176L164 244H46L34 172H20Z', 'c-block')}${line('M32 36H178V166H166L155 236H55L44 166H32Z', 'c-room')}
    ${line(`M${(55 - ((236 - level) / 70) * 11).toFixed(1)} ${level.toFixed(1)}H${(155 + ((236 - level) / 70) * 11).toFixed(1)}L155 236H55Z`, 'c-oil')}${oval(105, level.toFixed(1), n1(50 + ((236 - level) / 70) * 11), 2.6, 'c-gleam')}
    ${dot(105, 150, 38, 'c-dark')}${ring(105, 150, 33, 'c-rim thin')}<g class="whirl" style="transform-origin:105px 150px">${line('M105 150 105 118M105 150 77 166M105 150 133 166', 'c-seam')}${dot(105, 124, 5, 'c-metal')}</g>${dot(105, 150, 9, 'c-pale')}
    ${foam ? [[78, 180], [92, 186], [106, 184], [120, 187], [132, 180], [99, 176], [116, 176]].map(([x, y], i) => dot(x, y, 4 + (i % 3), 'c-foam')).join('') : ''}${flows ? [[84, 80], [118, 80], [150, 80]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="2.600" class="c-oil drip" style="--i:${i}"/>`).join('') : ''}
    ${line('M66 222V120H105V141M66 120V60H150M84 60V74M118 60V74M150 60V74', `c-pipe${flows ? ' flow' : ''}`)}
    ${dot(66, 222, 8, flows ? 'c-on' : 'c-metal')}
    ${text(158, 262, 'các-te', '', 'middle')}${text(24, 262, 'bơm dầu')}
    ${text(105, 16, 'khi máy chạy', 'b', 'middle')}${text(300, 20, 'que thăm (tắt máy)', 'b', 'middle')}${ring(288, 36, 9, 'c-rim thin')}${box(278, 46, 20, 208, 'c-pale', 5)}
    ${wiped ? box(278, mark.toFixed(1), 20, (254 - mark).toFixed(1), 'c-oil', 5) : line('M278 62Q286 54 290 70T298 60V92Q290 84 288 104T278 98ZM278 122Q290 116 298 130V150Q286 142 278 156ZM278 176Q288 168 298 182V249Q298 254 293 254H283Q278 254 278 249Z', 'c-oil')}
    ${box(278, 46, 20, 208, 'side', 5)}${line('M270 110H306M270 190H306', 'c-line')}${text(312, 115, 'tối đa')}${text(312, 195, 'tối thiểu')}
    ${wiped ? arrow(262, mark.toFixed(1), 0, 'c-onfill') : text(312, 155, 'khó đọc', 'sm')}`;
}

function driveFig({ v, opt }) {
  const state = clutchState(v); const joined = state !== 'off'; const drives = joined && opt !== 'N'; const back = opt === 'R' ? ' back' : '';
  const live = (on) => (on ? 'c-on' : 'c-metal'); const gap = state === 'off' ? (v * 0.16).toFixed(1) : '0'; const run = drives ? `style="--run:${12 * Math.round(40 / Math.abs(GEARS[opt].ratio) / (state === 'slip' ? 2 : 1))}px"` : '';
  const wheel = (y) => `${box(284, y, 76, 30, 'c-rubber', 7)}${line(`M288 ${y + 15}H356`, `c-tread${drives ? ` spin${back}` : ''}`, run)}${box(284, y, 76, 30, 'sheen', 7)}`;
  return `${studio}${shadow(200, 226, 190, 12)}${[20, 34, 48, 62].map((x) => box(x, 74, 9, 12, 'c-metal', 2)).join('')}${box(6, 84, 78, 72, 'c-on', 8)}${text(45, 125, 'động cơ', 'c-ononfill', 'middle')}
    ${tube('M84 120H96', 'c-shaft on')}${box(96, 92, 7, 56, 'c-on', 2)}<g transform="translate(${gap} 0)">${box(104, 92, 7, 56, state === 'slip' ? 'c-slip' : live(joined), 2)}${tube(`M111 120H${(136 - gap).toFixed(1)}`, `c-shaft${joined ? ' on' : ''}`)}</g>
    ${text(110, 172, { on: 'ly hợp: nối', slip: 'ly hợp: trượt', off: 'ly hợp: ngắt' }[state], '', 'middle')}
    ${box(136, 88, 68, 64, live(drives), 8)}${text(170, 114, 'hộp số', drives ? 'c-ononfill' : 'c-onmetal', 'middle')}${text(170, 138, GEARS[opt].name, `b ${drives ? 'c-ononfill' : 'c-onmetal'}`, 'middle')}
    ${tube('M204 120H302', `c-shaft${drives ? ' on' : ''}`)}${drives ? line('M206 120H300', `c-tread thin spin${back}`, run) : ''}${text(259, 147, 'trục các đăng', '', 'middle')}
    ${tube('M322 48V192', `c-shaft${drives ? ' on' : ''}`)}${dot(322, 120, 21, live(drives))}${dot(322, 120, 21, 'sheen')}${Array.from({ length: 8 }, (_, i) => dot(n1(322 + 16 * Math.cos(i * 45 * RAD)), n1(120 + 16 * Math.sin(i * 45 * RAD)), 1.6, 'c-pale')).join('')}${text(350, 125, 'vi sai')}
    ${wheel(20)}${wheel(190)}${text(322, 240, 'bánh xe chủ động', '', 'middle')}
    ${drives ? arrow(382, 35, opt === 'R' ? 0 : 180, 'c-onfill') + arrow(382, 205, opt === 'R' ? 0 : 180, 'c-onfill') : ''}
    <g transform="rotate(${(v * 0.24).toFixed(1)} 20 196)">${tube('M20 196 58 222', 'c-rod')}${box(48, 214, 26, 9, 'c-dark', 3)}</g>${dot(20, 196, 5, 'c-pale')}${text(84, 240, 'chân côn')}`;
}

function steerFig({ v, opt }) {
  const { inner, outer } = wheelAngles(v); const right = v > 0; const sign = Math.sign(v);
  const [la, ra] = [sign * (right ? outer : inner), sign * (right ? inner : outer)];
  const tip = (x, deg) => [x - 33 * Math.sin(deg * RAD), 92 + 33 * Math.cos(deg * RAD)];
  const [l, r] = [tip(84, la), tip(316, ra)]; const shift = -33 * Math.sin((v / 15) * RAD);
  const wheel = (x, deg) => `<g transform="rotate(${deg.toFixed(1)} ${x} 92)">${box(x - 14, 58, 28, 68, 'c-rubber', 8)}${line(`M${x} 62V122`, 'c-tread')}${box(x - 14, 58, 28, 68, 'side', 8)}${tube(`M${x} 92V125`, 'c-rod slim')}</g>`;
  return `${studio}${tube('M98 92H302', 'c-rod slim')}${wheel(84, la)}${wheel(316, ra)}
    ${tube(`M${l[0].toFixed(1)} ${l[1].toFixed(1)} ${(136 + shift).toFixed(1)} 134M${r[0].toFixed(1)} ${r[1].toFixed(1)} ${(264 + shift).toFixed(1)} 134`, 'c-rod slim')}
    ${box((136 + shift).toFixed(1), 129, 128, 10, 'c-on', 3)}${line(`M${n1(150 + shift)} 130H${n1(250 + shift)}`, 'c-teeth')}${box(150, 124, 100, 20, 'c-block see', 5)}
    ${tube('M170 140V214', `c-shaft${opt === 'fail' ? '' : ' on'}`)}${dot(170, 134, 9, 'c-pale')}
    <g transform="rotate(${v} 170 218)">${ring(170, 218, 38, 'c-rim grip')}${tube('M134 218H206M170 218V254', 'c-rim')}${dot(170, 183, 4, 'c-onfill')}</g>${dot(170, 218, 11, 'c-dark')}
    <g transform="translate(200 84) rotate(${(v / 15).toFixed(1)})">${line('M0 0V-52', 'c-way')}${arrow(0, -56, -90, 'c-onfill')}</g>
    ${text(222, 232, 'vô lăng')}${text(262, 164, 'thanh răng')}${text(8, 26, 'bánh trái')}${text(392, 26, 'bánh phải', '', 'end')}
    ${box(222, 184, 130, 26, opt === 'fail' ? 'c-tile bad' : 'c-tile now', 6)}${text(287, 202, opt === 'fail' ? 'trợ lực: hỏng' : 'trợ lực: tốt', 'sm', 'middle')}`;
}

function brakeFig({ v, opt }) {
  const state = brakeState({ v, opt }); const on = state !== 'free'; const gap = on ? 0 : 7; const pipe = `c-pipe${on ? ' flow' : ''}${state === 'pulse' ? ' pulse' : ''}`;
  return `${studio}<g transform="rotate(${(-v * 0.16).toFixed(1)} 24 40)">${tube('M24 40 34 116', 'c-rod')}${box(20, 114, 32, 9, 'c-dark', 3)}</g>${dot(24, 40, 5, 'c-pale')}
    ${box(66, 62, 74, 28, 'c-block', 5)}${box((79 + v * 0.22).toFixed(1), 67, (55 - v * 0.22).toFixed(1), 18, 'c-oil', 2)}${box((72 + v * 0.22).toFixed(1), 67, 7, 18, 'c-dark', 1)}${tube(`M34 76H${(72 + v * 0.22).toFixed(1)}`, 'c-rod slim')}
    ${line('M140 76H172V44H212', pipe)}
    ${line('M176 36H252V128H236V52H192V128H176Z', 'c-block')}${box(210, 58, 8, 104, 'c-metal', 2)}${on ? box(210, 72, 8, 50, `c-heat${state === 'slow' ? ' warm' : ''}`, 2) : ''}${box(192 + 10 - gap, 76, 8, 42, on ? 'c-on' : 'c-pale', 1)}${box(218 + gap, 76, 8, 42, on ? 'c-on' : 'c-pale', 1)}
    ${text(56, 52, 'xi lanh chính')}${text(4, 144, 'bàn đạp')}${text(214, 180, 'đĩa phanh', '', 'middle')}${text(214, 26, { free: 'má phanh rời đĩa', slow: 'má phanh ép đĩa', pulse: 'má phanh ép, nhả liên tục', lock: 'má phanh ép chặt' }[state], '', 'middle')}
    <g class="${state === 'lock' ? '' : `c-roll${on ? ' slow' : ''}`}">${wheel(330, 106, 46)}</g>
    ${line('M272 153H396', 'c-line')}${state === 'lock' ? `${line('M276 159H320M282 165H314', 'c-skid')}${[[300, 146, 14], [284, 138, 11], [272, 146, 9]].map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" class="c-smoke puff" style="--i:${i}"/>`).join('')}` : ''}
    ${text(334, 182, { free: 'bánh đang lăn', slow: 'bánh lăn chậm lại', pulse: 'bánh vẫn lăn', lock: '✕ bánh bó cứng' }[state], state === 'lock' ? 'b c-badtext' : '', 'middle')}
    ${shadow(79, 256, 66, 5)}${box(28, 244, 18, 14, 'c-tyre', 3)}${box(112, 244, 18, 14, 'c-tyre', 3)}${lit('M20 250V214Q22 204 34 202L46 184H112L124 202Q136 204 138 214V250Z', 'v v-blue', 'gloss')}${line('M52 188H106L115 203H43Z', 'v-glass')}${box(62, 230, 34, 11, 'c-pale', 2)}${box(26, 214, 24, 12, on ? 'c-hot' : 'v-tail', 3)}${box(108, 214, 24, 12, on ? 'c-hot' : 'v-tail', 3)}${on ? dot(38, 220, 26, 'glow-red') + dot(120, 220, 26, 'glow-red') : ''}${text(150, 224, on ? 'đèn phanh sáng' : 'đèn phanh tắt')}
    ${text(150, 246, opt === 'abs' ? 'ABS: đang hoạt động tốt' : 'ABS: không có hoặc hỏng', 'sm')}`;
}

function powerFig({ opt }) {
  const start = opt === 'start'; const run = opt === 'run';
  const flow = (d, x, y, deg) => `${line(d, 'c-pipe flow')}${arrow(x, y, deg, 'c-onfill')}`;
  const machine = (x, on) => `${shadow(x, 95, 30, 5)}${dot(x, 62, 34, 'c-dark')}${dot(x, 62, 31, on ? 'c-on' : 'c-metal')}<g class="${on ? 'whirl' : ''}" style="transform-origin:${x}px 62px">${Array.from({ length: 12 }, (_, i) => line(`M${x} 34V39`, 'c-seam', `transform="rotate(${i * 30} ${x} 62)"`)).join('')}</g>`;
  return `${studio}${line('M70 160V120H330V160M200 92V120M330 92V120', 'c-pipe')}
    ${run ? flow('M200 92V120H70V160', 130, 120, 180) + flow('M200 92V120H330V160', 270, 120, 0) : flow('M70 160V120H330V160', 150, 120, 0)}${start ? flow('M330 120V92', 330, 106, -90) : ''}
    ${shadow(70, 219, 60, 6)}${shadow(330, 219, 60, 6)}${box(16, 160, 108, 58, 'c-dark', 6)}${box(16, 160, 108, 12, 'c-fin', 6)}${box(32, 152, 16, 9, 'c-metal', 2)}${box(92, 152, 16, 9, 'c-metal', 2)}${text(70, 194, 'ắc quy', 'c-ononfill b', 'middle')}${text(40, 176, '+', 'c-ononfill b', 'middle')}${text(100, 176, '−', 'c-ononfill b', 'middle')}
    ${text(70, 240, run ? 'đang được nạp' : 'đang cấp điện', run ? '' : 'b', 'middle')}
    ${machine(200, run)}${text(200, 58, 'máy', run ? 'c-ononfill' : 'c-onmetal', 'middle')}${text(200, 74, 'phát', run ? 'c-ononfill' : 'c-onmetal', 'middle')}${text(200, 22, run ? 'đang phát điện' : start ? 'chưa cấp điện' : 'đứng yên', run ? 'b' : '', 'middle')}
    ${machine(330, start)}${text(330, 58, 'máy', start ? 'c-ononfill' : 'c-onmetal', 'middle')}${text(330, 74, 'đề', start ? 'c-ononfill' : 'c-onmetal', 'middle')}${text(330, 22, start ? 'đang quay máy' : 'nghỉ', start ? 'b' : '', 'middle')}
    ${box(276, 160, 108, 58, 'c-block', 6)}${line('M302 178A12 12 0 0 1 302 202Q292 190 302 178ZM312 180H324M314 190H326M312 200H324', 'c-lamp')}${box(340, 178, 32, 24, 'c-screen', 3)}${dot(304, 190, 24, 'glow-amber')}${text(330, 240, 'đèn, màn hình, còi', '', 'middle')}`;
}

const crashShift = ({ v }) => Math.min(1, Math.max(0, (v - 20) / 60));
function crashFig({ v, opt }) {
  const k = crashShift({ v }); const free = opt === 'none'; const lean = k * (free ? 30 : 24); const [sin, cos] = [Math.sin(lean * RAD), Math.cos(lean * RAD)]; const bag = opt === 'both' ? Math.min(1, Math.max(0, (v - 15) / 30)) : 0; const crush = Math.min(1, Math.max(0, (v - 15) / 50)) * 34; const shift = Math.min(1, v / 15) * 18 + crush;
  return `${studio}${box(384, 70, 16, 176, 'n-wall', 0)}${shadow(190 + shift, 247, 170, 7)}${line('M4 246H396', 'c-line')}${crush > 8 ? `<g opacity="${n1(Math.min(1, crush / 34))}">${[[372, 128], [362, 112], [376, 104], [356, 140], [368, 156], [350, 104]].map(([x, y], i) => line(`M${x} ${y}l${4 + (i % 3) * 2} -4 1 7Z`, 'c-shard')).join('')}</g>` : ''}<g transform="translate(${shift.toFixed(1)} 0)">${line(`M8 226V120Q10 92 44 84L92 30H214L276 100 ${(366 - crush).toFixed(0)} 116V226Z`, 'c-shell')}${line('M214 34 270 98', `c-windscreen${opt === 'glass' ? ' now' : ''}`)}
    ${line('M44 84 92 30H214L276 100', 'c-roof')}${wheel(66, 226, 20, shift * 3)}${wheel(306, 226, 20, shift * 3)}
    ${line('M62 96Q56 92 54 102L66 188Q68 200 80 200H140V186H88L74 102Q72 96 62 96Z', 'c-dark')}
    ${tube('M276 128 204 118', 'c-rod slim')}${tube('M196 96 208 138', 'c-rim')}
    ${bag ? `<ellipse cx="${(200 - 24 * bag).toFixed(1)}" cy="112" rx="${(26 * bag).toFixed(1)}" ry="${(34 * bag).toFixed(1)}" class="c-pale line"/>` : ''}
    <g transform="translate(${(free ? k * 46 : 0).toFixed(1)} 0)">${tube('M98 180H156L176 214', 'c-limb')}<g transform="rotate(${lean.toFixed(1)} 98 180)">${tube('M98 180 88 112', 'c-body')}${dot(94, 76, 17, 'c-skin')}${line('M78 80Q74 58 94 58Q112 58 111 71Q96 67 88 80Z', 'c-hair')}${tube('M92 122 128 146 156 132', 'c-limb arm')}</g></g>
    ${free ? '' : tube(`M74 104 ${(98 + 12 * cos + 52 * sin).toFixed(1)} ${(180 + 12 * sin - 52 * cos).toFixed(1)} 108 178M78 184 108 178`, 'c-belt')}
    ${text(130, 22, 'kính chắn gió nhiều lớp', opt === 'glass' ? 'b' : '', 'start')}${free ? '' : text(100, 216, 'dây đai', 'halo')}${bag ? text(214, 158, 'túi khí', 'halo') : ''}
    ${v > 0 ? '' : `${line('M320 170H352', 'c-way')}${arrow(356, 170, 0, 'c-onfill')}`}</g>`;
}

function roadFig({ opt }) {
  if (opt === 'tools') {
    return `${studio}${[72, 200, 332].map((x) => shadow(x, 212, 56, 6)).join('')}${tube('M24 200H120M34 200 72 160 110 200M34 120 72 160 110 120M24 116H120', 'c-rod')}${box(20, 200, 104, 10, 'c-dark', 2)}${box(48, 104, 48, 12, 'c-dark', 2)}${line('M8 160H132', 'c-line')}${text(72, 242, 'con đội', 'b', 'middle')}
      ${box(192, 104, 16, 104, 'c-on', 6)}${line('M158 102 180 91H220L242 102 220 113H180Z', 'c-metal')}${text(200, 242, 'búa thoát hiểm', 'b', 'middle')}
      ${box(306, 100, 52, 110, 'v-red', 14)}${box(306, 100, 52, 110, 'side', 14)}${box(313, 108, 6, 90, 'v-glint', 3)}${box(322, 80, 20, 20, 'c-dark', 3)}${line('M342 86H366Q374 88 372 104L364 150M322 84 304 74', 'c-line')}${box(316, 132, 32, 34, 'c-pale', 3)}${text(332, 242, 'bình chữa cháy', 'b', 'middle')}
      ${text(72, 40, 'nâng xe', '', 'middle')}${text(200, 40, 'phá kính', '', 'middle')}${text(332, 40, 'dập lửa', '', 'middle')}`;
  }
  if (opt === 'age') {
    const row = (y, name, years, w) => `${text(12, y, name)}${box(12, y + 10, 376, 22, 'c-dim', 6)}${w ? box(12, y + 10, w, 22, 'c-on', 6) : ''}${text(w ? w + 22 : 24, y + 26, years, 'b')}`;
    return `${row(44, 'xe tải', '25 năm', 280)}${row(116, 'xe chở người trên 8 chỗ (không kể lái xe)', '20 năm', 224)}${row(188, 'xe chở người tới 8 chỗ (không kể lái xe)', 'không áp dụng niên hạn', 0)}`;
  }
  const tyre = (x) => `${wheel(x, 197, 33)}${opt === 'tyres' ? `<circle cx="${x}" cy="197" r="30" class="c-mind"/>` : ''}`;
  return `${studio}${line('M4 230H396', 'c-line')}${shadow(200, 231, 180, 9)}<g transform="translate(203 230) scale(-2.540 2.540)">${sideBody('v-blue', { brake: opt === 'lights', lamps: opt === 'lights' })}</g>
    ${tube('M130 204H262M264 204H388', `c-shaft${opt === 'exhaust' ? ' on' : ''}`)}${box(196, 197, 52, 15, opt === 'exhaust' ? 'c-on' : 'c-metal', 6)}${tyre(112)}${tyre(294)}
    ${opt === 'lights' ? `${text(8, 104, 'đèn tín hiệu,')}${text(8, 122, 'đèn gần, xa')}${text(392, 50, 'đèn báo hãm,', '', 'end')}${text(392, 68, 'đèn soi biển số', '', 'end')}${line('M352 76V146', 'c-line thin')}` : ''}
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
const { arrow, beams, body, box, carBody, dot, grade, line, lit, n1, oval, RAD, rider, RIDES, ring, rolled, shadow, sideBody, sideCar, studio, text, trike, tube, wheel } = VISUAL_DRAW;
const { cloudShade, ground, house, landscape, pine, rain, trees } = VISUAL_SCENERY;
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

/** A dial at rest behind the lamps, its needle trembling as the engine runs. */
const gauge = (x, y, angle) => `${ring(x, y, 34, 'c-rim thin')}${dot(x, y, 32, 'c-face')}${Array.from({ length: 9 }, (_, i) => `<path d="M${x} ${y - 28}V${y - 23}" class="c-tick" transform="rotate(${i * 30 - 120} ${x} ${y})"/>`).join('')}<g transform="rotate(${angle - 90} ${x} ${y})"><path d="M${x} ${y + 6}V${y - 24}" class="c-needle tremble" style="transform-origin:${x}px ${y}px"/></g>${dot(x, y, 4, 'c-dark')}`;
const lampFig = (board) => ({ opt }) => {
  const top = Math.ceil(board.length / 2);
  const seat = board.map((id, i) => { const row = i < top ? top : board.length - top; return [id, 200 + ((i < top ? i : i - top) - (row - 1) / 2) * 92, i < top ? 78 : 164]; });
  return `${studio}${oval(200, 232, 190, 9, 'shade')}${lit('M12 226V96Q14 24 86 22H314Q386 24 388 96V226Z', 'c-dash', 'gloss')}${line('M22 218V98Q26 34 88 32H312Q374 34 378 98V218Z', 'c-cluster')}
    ${seat.map(([id, x, y]) => `<g transform="translate(${x - 34} ${y - 34})" class="c-lampbox ${LAMPS[id][0]} ${id === opt ? 'lit' : ''}">${id === opt ? dot(34, 34, 62, `glow-${LAMPS[id][0].slice(2)} pulse`) : ''}<rect width="68" height="68" rx="12"/><g transform="translate(10 10) scale(1.2)">${LAMPS[id][1]}</g></g>`).join('')}
    ${board.length > 5 ? '' : `${gauge(60, 150, 38)}${gauge(340, 150, 62)}`}
    ${text(200, 254, NOTES[opt] ?? COLOURS[LAMPS[opt][0]], 'b', 'middle')}`;
};
const LAMP_FIGURES = { lamps: lampFig(BOARDS.lamps), dash: lampFig(BOARDS.dash) };
return { LAMP_FIGURES };
})();
/** Ported from src/web/features/visual/figures/drive.js (keep in step; generated, do not edit by hand): DRIVE_FIGURES. */
const VISUAL_DRIVE = (() => {
const { arrow, beams, body, box, carBody, dot, grade, line, lit, n1, oval, RAD, rider, RIDES, ring, rolled, shadow, sideBody, sideCar, studio, text, trike, tube, wheel } = VISUAL_DRAW;
const { cloudShade, ground, house, landscape, pine, rain, trees } = VISUAL_SCENERY;
const { SIGHTS, bendLimit, brakeHeat, doorHits, goesDown, holdsBend, launchAt, motoStop, seatState, sightStop } = VISUAL_READ;
function seatFig({ v, opt }) {
  if (opt === 'hands') {
    const hand = (hour) => { const a = (hour * 30 - 90) * RAD; return dot(n1(200 + 88 * Math.cos(a)), n1(130 + 88 * Math.sin(a)), 15, 'c-on'); };
    const hours = Array.from({ length: 12 }, (_, i) => { const a = ((i + 1) * 30 - 90) * RAD; return text(n1(200 + 116 * Math.cos(a)), n1(135 + 116 * Math.sin(a)), i + 1, [2, 3, 4, 9, 10].includes(i + 1) ? 'b' : 'sm', 'middle'); }).join('');
    return `${studio}${tube('M112 130H288M200 130V218', 'c-rim')}${ring(200, 130, 88, 'c-rim grip wide')}${dot(200, 130, 26, 'c-dark')}${dot(200, 130, 26, 'sheen')}${hand(9.5)}${hand(3)}${hours}${text(6, 238, 'tay trái')}${text(6, 256, '9 đến 10 giờ', 'b')}${text(394, 238, 'tay phải', '', 'end')}${text(394, 256, '2 đến 4 giờ', 'b', 'end')}`;
  }
  if (opt === 'pedals') {
    return `${studio}${box(50, 150, 84, 40, 'c-dim', 10)}${text(92, 175, 'để chân', '', 'middle')}${box(202, 68, 10, 26, 'c-metal', 3)}${box(311, 68, 8, 26, 'c-metal', 3)}${box(170, 90, 74, 46, 'c-on', 8)}${[96, 128].map((y) => box(176, y, 62, 3, 'c-fin', 1.5)).join('')}${text(207, 118, 'phanh', 'c-ononfill b', 'middle')}${box(296, 90, 40, 100, 'c-dark', 8)}${text(316, 210, 'ga', 'b', 'middle')}
      ${tube('M92 260V212', 'c-body foot')}${tube('M262 262 236 170', 'c-body foot')}${line('M262 160Q292 130 296 142', 'c-way')}${arrow(297, 144, 60, 'c-onfill')}${text(92, 40, 'chân trái', 'b', 'middle')}${text(92, 58, 'không dùng', '', 'middle')}${text(262, 40, 'chân phải', 'b', 'middle')}${text(262, 58, 'chuyển qua lại phanh và ga', '', 'middle')}`;
  }
  if (opt === 'handbrake') {
    return `${studio}${shadow(214, 228, 110, 7)}${box(120, 196, 190, 30, 'c-block', 8)}<g transform="rotate(-34 150 200)" class="see">${box(140, 188, 160, 22, 'c-metal', 11)}</g>${box(140, 184, 160, 22, 'c-dark', 11)}${box(140, 184, 160, 22, 'sheen', 11)}${box(292, 188, 18, 14, 'c-on', 5)}${dot(150, 198, 9, 'c-pale')}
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
  return `${studio}${shadow(n1(seat + 40), 227, 70, 6)}${line('M10 226H390', 'c-line')}${box(n1(seat + 4), 208, 56, 7, 'c-metal', 3)}${tube(`M${n1(seat)} 96 ${n1(seat + 8)} 192H${n1(seat + 62)}`, 'c-seat')}${tube('M250 92 270 146', 'c-rim')}${tube('M260 118 340 150', 'c-rod slim')}${tube('M286 176 304 214', 'c-shaft on')}${text(312, 214, 'phanh')}
    ${tube(`M${n1(hipX)} ${hipY}L${n1(kneeX)} ${n1(kneeY)} ${n1(toeX)} ${n1(toeY)}`, 'c-limb')}${tube(`M${n1(hipX)} ${hipY}L${n1(seat + 10)} 112`, 'c-body')}${dot(n1(seat + 14), 72, 17, 'c-skin')}${line(`M${n1(seat - 4)} 76Q${n1(seat - 6)} 52 ${n1(seat + 15)} 53Q${n1(seat + 32)} 54 ${n1(seat + 31)} 66Q${n1(seat + 16)} 62 ${n1(seat + 8)} 76Z`, 'c-hair')}${tube(`M${n1(seat + 16)} 116L${n1(seat + 16 + arm * 0.5)} ${arm < 100 ? 150 : 132} ${n1(seat + 16 + arm)} 118`, 'c-limb arm')}
    ${text(200, 30, { near: '✕ quá sát', good: '✓ vừa tầm', far: '✕ quá xa' }[state], state === 'good' ? 'b' : 'b c-badtext', 'middle')}${text(262, 84, 'vô lăng')}${text(200, 252, 'lưng thẳng, tựa vào ghế', '', 'middle')}`;
}

function launchFig(state) {
  const { clutch, brake, gas, hand, went } = launchAt(state);
  const stalled = state.opt === 'rush' && state.v >= 55;
  const auto = state.opt === 'auto';
  const pedal = (x, name, down, note) => `${box(x, 34, 58, 96, 'c-dim', 8)}${box(x, 34, 58, n1(down * 0.96), down > 0 ? 'c-on' : 'c-dim', 8)}${text(x + 29, 150, name, 'b', 'middle')}${text(x + 29, 168, note ?? `${Math.round(down)}%`, 'sm', 'middle')}`;
  const x = 60 + went * 2.4;
  return `${studio}${text(200, 20, 'mức đạp từng bàn đạp', '', 'middle')}${auto ? `${box(24, 34, 58, 96, 'c-dim see', 8)}${text(53, 78, 'không', 'sm', 'middle')}${text(53, 96, 'có', 'sm', 'middle')}${text(53, 150, 'côn', 'b', 'middle')}` : pedal(24, 'côn', clutch)}${pedal(112, 'phanh', brake)}${pedal(200, 'ga', gas)}
    ${box(290, 34, 90, 40, hand > 0.5 ? 'c-tile now' : 'c-tile', 8)}${text(335, 52, auto ? 'phanh đỗ' : 'phanh tay', 'sm', 'middle')}${text(335, 68, hand > 0.5 ? 'đang kéo' : 'đã nhả', 'b', 'middle')}
    ${box(290, 88, 90, 40, 'c-tile', 8)}${text(335, 106, 'cần số', 'sm', 'middle')}${text(335, 122, auto ? (state.v >= 15 ? 'D' : 'P') : state.v >= 20 ? 'số 1' : 'số 0', 'b', 'middle')}
    <svg x="0" y="176" width="400" height="94" viewBox="0 100 400 94">${landscape(went * 0.3)}${line('M0 172H400V194H0Z', 'r-grass')}</svg>${[14, 120, 236, 342, 392].map((at, i) => pine(at, 234, 0.55, i)).join('')}${box(0, 232, 400, 38, 'r-road', 0)}${line('M0 252H400', 'r-dash')}<g transform="translate(${n1(x)} 246)"><g class="${stalled ? '' : 'purr'}"><g transform="scale(.62)">${sideCar(stalled ? 'v-grey' : 'v-you', { angle: rolled(went * 2.4, 8), brake: brake > 0 })}</g></g>${stalled || went <= 0 ? '' : [0, 1, 2].map((i) => `<circle cx="${-42 - i * 7}" cy="-5" r="${3 + i * 1.5}" class="c-smoke puff" style="--i:${i}"/>`).join('')}</g>${stalled ? text(n1(x + 46), 226, '✕ chết máy', 'halo b c-badtext') : ''}`;
}

const HILL = (x) => 232 - 150 * Math.exp(-(((x - 200) / 92) ** 2));
function hillFig(state) {
  const { v, opt } = state;
  const x = opt === 'neutral' && !goesDown(v) ? 40 + 10 * Math.sin(v / 8) : 30 + v * 3.4;
  const slope = Math.atan2(HILL(x + 4) - HILL(x - 4), 8) / RAD;
  const heat = brakeHeat(state);
  const slopes = Array.from({ length: 41 }, (_, i) => `${i * 10} ${n1(HILL(i * 10))}`).join(' ');
  return `${landscape(v * 0.2)}${line(`M0 270L${slopes} 400 270Z`, 'r-grass')}${[[18, 0.8], [66, 0.6], [112, 0.7], [288, 0.7], [330, 0.62], [384, 0.85]].map(([at, k], i) => pine(at, HILL(at) + 1, k, i)).join('')}${line(`M${slopes}`, 'r-ridge')}${line(`M${slopes}`, 'r-dash')}
    <g transform="translate(${n1(x)} ${n1(HILL(x) - 3)}) rotate(${n1(slope)}) scale(.5)">${sideCar('v-you', { angle: rolled(v * 3.4, 6.5), heat: heat > 0.3 ? heat : 0, brake: opt !== 'low' && goesDown(v) })}${heat > 0.6 ? [[-35, 0], [37, 1], [-44, 2]].map(([cx, i]) => `<circle cx="${cx}" cy="-28" r="${11 + i * 3}" class="c-smoke puff" style="--i:${i}"/>`).join('') : ''}</g>
    ${text(12, 24, { low: 'số thấp', high: 'số cao', neutral: 'số N (số 0)' }[opt], 'on-grass b')}${text(388, 24, 'độ nóng của phanh', 'on-grass', 'end')}${box(294, 32, 94, 16, 'c-dim solid', 6)}${heat > 0 ? box(294, 32, n1(94 * heat), 16, heat > 0.6 ? 'c-hot' : 'c-oil', 6) : ''}${text(341, 66, heat > 0.6 ? '✕ quá nóng' : heat > 0.3 ? 'nóng lên' : 'mát', heat > 0.6 ? 'on-grass b' : 'on-grass', 'middle')}
    ${text(60, 258, 'lên dốc →', 'on-grass', 'middle')}${text(340, 258, 'xuống dốc →', 'on-grass', 'middle')}`;
}

const BEND = 'M200 280V190Q200 98 296 98H410';
const CURVE_TREES = [[40, 78, 17], [92, 86, 13], [126, 142, 15], [22, 150, 20], [74, 176, 14], [118, 28, 14], [364, 20, 14], [262, 236, 17], [318, 200, 14], [372, 226, 20], [354, 172, 12]];
function curveFig(state) {
  const holds = holdsBend(state);
  const over = Math.min(1, Math.max(0, (state.v - bendLimit(state.opt)) / 30));
  const end = holds ? [330, 60] : [n1(300 - 60 * over), 22];
  const path = holds ? 'M182 262V190Q182 78 296 78H392' : `M218 262V190Q218 100 ${end[0]} ${end[1]}`;
  const at = holds ? [262, 84, -14] : [end[0], end[1], n1(Math.atan2(end[1] - 100, end[0] - 218) / RAD)];
  return `${ground}${trees(CURVE_TREES)}${line(BEND, 'r-verge')}${line(BEND, 'r-bend')}${state.opt === 'dry' ? '' : line(BEND, `r-bend film ${state.opt}`)}${line(BEND, 'r-mid')}${state.opt === 'wet' ? `${line('M186 250V190Q190 96 286 84H400', 'r-puddle')}${rain}` : ''}${state.opt === 'mud' ? [[176, 236, 16], [214, 170, 20], [250, 112, 18], [330, 88, 22], [378, 116, 14]].map(([x, y, r]) => oval(x, y, r, r * 0.5, 'r-mudpool')).join('') : ''}${cloudShade}
    ${line('M218 262V190Q218 116 296 116H392', holds ? 'w on' : 'w off')}${holds ? '' : line(path, 'r-skid') + line(path, 'w no')}
    <g transform="${holds ? 'translate(256 122) rotate(-24)' : `translate(${at[0]} ${at[1]}) rotate(${at[2]})`}">${beams(34)}${RIDES[state.ride ?? 'car']}</g>${grade}
    ${holds ? text(290, 160, '✓ bám đường', 'on-grass b', 'middle') : text(80, 40, '✕ văng ra ngoài', 'on-grass b', 'middle')}
    ${text(12, 236, { dry: 'mặt đường khô', wet: 'đường ướt', mud: 'đường lầy, trơn' }[state.opt], 'on-grass b')}${text(12, 256, `đang chạy ${Math.round(state.v)} km/h`, 'on-grass')}`;
}

const GROUNDS = {
  ditch: (x) => 190 + 34 * Math.exp(-(((x - 210) / 17) ** 4)),
  holes: (x) => 190 + 7 * Math.max(0, Math.sin((x - 60) / 13)) * (x > 60 && x < 350 ? 1 : 0),
  water: (x) => 190 + 17 * Math.exp(-(((x - 210) / 105) ** 4)),
};
function roughFig({ v, opt }) {
  const ground = GROUNDS[opt];
  const front = 66 + v * 3.2;
  const back = front - 62;
  const [fy, by] = [ground(front) - 11.5, ground(back) - 11.5];
  const tilt = Math.atan2(fy - by, 62) / RAD;
  const profile = Array.from({ length: 81 }, (_, i) => `${i * 5} ${n1(ground(i * 5))}`).join(' ');
  return `${landscape(v * 0.3)}${line('M0 170H400V270H0Z', 'r-grass')}${[22, 84, 148, 262, 330, 388].map((x, i) => pine(x, 186, 0.75 + (i % 3) * 0.12, i)).join('')}<g transform="translate(${n1((front + back) / 2)} ${n1((fy + by) / 2 + 11.2)}) rotate(${n1(tilt)} 0 -11.200) scale(.861)">${sideBody('v-you')}</g>
    ${wheel(back, by, 11.5, rolled(back, 11.5))}${wheel(front, fy, 11.5, rolled(front, 11.5))}
    ${line(`M0 270L${profile} 400 270Z`, 'r-road')}${line(`M${profile}`, 'r-lip')}${opt === 'water' ? `${line(`M96 196H324L${Array.from({ length: 24 }, (_, i) => { const x = 324 - i * 10; return `${x} ${n1(Math.max(196, ground(x)))}`; }).join(' ')}Z`, 'r-flood')}${line('M100 197H320', 'r-ripple')}${front > 110 && front < 300 ? line(`M${n1(front + 6)} 197q8 -13 15 -4M${n1(front + 10)} 199q13 -9 22 -2`, 'r-splash') : ''}${back > 124 && back < 324 ? line(`M${n1(back - 10)} 197q-8 -11 -16 -3`, 'r-splash') : ''}` : ''}
    ${text(200, 256, { ditch: 'rãnh cắt ngang đường', holes: 'nhiều ổ gà', water: 'đoạn ngập nước' }[opt], 'on-road b', 'middle')}${text(12, 26, { ditch: 'số 1', holes: 'số thấp, đi chậm', water: 'số thấp, đều ga' }[opt], 'on-grass b')}`;
}

const STARS = Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 97) % 400}" cy="${(i * 29) % 64}" r="${i % 4 ? 0.7 : 1.2}" class="n-star" style="--i:${i % 7}"/>`).join('');
/** 3 pixels a metre from the car's nose at x 60. */
const metreAt = (m) => n1(60 + m * 3);
function sightFig(state) {
  const need = sightStop(state);
  const sight = SIGHTS[state.opt];
  const late = need > sight;
  return `${box(0, 0, 400, 270, 'n-dark', 0)}${state.opt === 'far' ? STARS : ''}${box(0, 70, 400, 92, 'n-road', 0)}${line('M0 72H400M0 160H400', 'n-edge')}${line('M0 116H400', 'r-mid')}${line(`M58 134 ${metreAt(sight)} 96V160L58 142Z`, 'beam')}${line(`M58 135 ${metreAt(sight * 0.7)} 112V152L58 141Z`, 'beam')}${dot(60, 138, 16, 'glow-white')}${state.opt === 'fog' ? Array.from({ length: 14 }, (_, i) => `<g class="drift" style="--i:${i % 5}">${oval(120 + ((i * 61) % 280), 66 + ((i * 37) % 100), 52, 30, 'n-fog')}</g>`).join('') + rain : ''}
    <g transform="translate(42 138)">${RIDES[state.ride ?? 'car']}</g>${state.opt === 'near' ? `<g transform="translate(330 94) rotate(180)">${beams(34)}${carBody('v-blue')}${dot(17, 0, 13, 'glow-white')}</g>${line('M56 144Q90 162 128 172', 'c-way')}${arrow(131, 173, 14, 'c-onfill')}${text(140, 180, 'nhìn chếch sang lề phải', 'n-text')}` : ''}
    ${dot(metreAt(sight) + 4, 140, 20, 'glow-amber')}${box(metreAt(sight), 128, 8, 24, 'n-wall', 2)}${sight > 90 ? text(metreAt(sight) - 6, 145, 'vật cản', 'halo', 'end') : text(metreAt(sight) + 14, 145, 'vật cản', 'halo')}${text(Math.min(330, metreAt(sight)), 60, `thấy tới ${sight} m`, 'n-text b', 'middle')}${line(`M${metreAt(sight) + 4} 66V126`, 'n-line')}
    ${text(12, 206, 'cần để dừng', 'n-text')}${box(60, 214, Math.min(338, n1(need * 3)), 16, late ? 'c-bad' : 'c-good', 4)}${text(12, 252, late ? `✕ ${Math.round(need)} m: thấy vật cản thì đã muộn` : `✓ ${Math.round(need)} m: còn kịp dừng`, 'n-text b')}
    ${text(12, 26, { far: 'đèn chiếu xa, đường vắng', near: 'đèn chiếu gần, có xe ngược chiều', fog: 'sương mù, mưa to: đèn gần và đèn sương mù' }[state.opt], 'n-text b')}`;
}

function doorFig(state) {
  const hits = doorHits(state);
  const angle = n1(state.v * 0.68);
  const bikeX = state.v <= 35 ? 40 + state.v * 1.6 : 192 - 56 * Math.cos(angle * RAD);
  return `${ground}${box(0, 218, 400, 12, 'r-walk', 0)}${trees([[36, 252, 14], [92, 258, 11], [330, 254, 15], [384, 246, 13], [40, 10, 15], [150, 6, 13], [280, 8, 16], [372, 12, 13]])}${box(0, 30, 400, 190, 'r-road', 0)}${line('M0 62H400', 'r-mid')}${line('M0 218H400', 'r-edge')}
    <g transform="translate(205 177) scale(5 4.120)">${carBody('v-you', 34, true)}</g>${box(154, 153, 60, 48, 'n-dark', 8)}${box(178, 155, 30, 20, 'c-dark', 6)}${box(178, 179, 30, 20, 'c-dark', 6)}${tube('M212 157V171', 'c-rod slim')}${tube('M197 158 209 160M197 170 209 168', 'v-arm')}${lit('M186 156Q182 164 186 173Q195 176 199 170V159Q195 153 186 156Z', 'v v-blue')}${dot(195, 165, 7.5, 'c-hair')}
    <g transform="rotate(${angle} 214 142)">${box(158, 139, 56, 8, 'v-shade', 3)}${box(158, 137, 56, 7, hits ? 'c-bad' : 'v v-you', 3)}${box(166, 138.5, 34, 3, 'v-glass', 1)}</g>
    ${state.opt === 'bike' ? `<g transform="translate(${n1(bikeX)} ${104}) ${hits ? 'rotate(16)' : ''} scale(1.9)">${beams(24, 0)}${rider(24, 'v-red')}</g>${text(n1(bikeX), 84, 'xe máy', 'on-road', 'middle')}` : ''}
    ${state.v > 0 && state.v <= 35 ? `${line('M190 150Q150 120 92 122', 'c-way')}${arrow(88, 122, 182, 'c-onfill')}${text(290, 122, 'mở hé, nhìn ra sau', 'on-road b', 'middle')}` : ''}${hits ? text(390, 122, '✕ chắn đường xe máy', 'on-road b', 'end') : ''}
    ${text(200, 246, 'lề đường bên phải', 'on-grass', 'middle')}${text(388, 84, 'xe chạy hướng này →', 'on-road sm', 'end')}`;
}

function motoFig(state) {
  const need = motoStop(state);
  const front = state.opt !== 'rear';
  const rear = state.opt !== 'front';
  const bar = n1(Math.min(376, need * 3.6));
  const turn = rolled(state.v * 4, 30);
  const tyre = (x, on) => `${wheel(x, 146, 30, turn)}${on ? `<circle cx="${x}" cy="146" r="17" class="w-heat" opacity=".8"/>${dot(x, 146, 34, 'glow-amber')}` : ''}`;
  return `${studio}${shadow(200, 177, 110, 7)}${line('M10 176H390', 'c-line')}${tyre(140, rear)}${tyre(262, front)}
    ${tube('M262 146 240 74 226 66', 'c-rod')}${tube('M96 150 172 140', 'c-rod')}${lit('M118 118Q120 92 150 92H196L204 128H232L244 88 254 112Q236 146 208 146H168Q168 118 140 116Z', 'v v-red', 'gloss')}${line('M124 112Q136 98 160 98M236 112 246 96', 'v-glint line')}${tube('M230 66 222 44', 'c-rod slim')}${dot(216, 40, 9, 'c-metal')}${line('M240 72Q256 68 257 82L246 90Z', 'v-head')}${line('M110 104 122 100V110L112 112Z', 'v-tail')}${dot(114, 106, 20, 'glow-red')}${tube('M128 90H188', 'c-seat')}${tube('M154 88 196 98 204 126', 'c-limb')}${tube('M150 86 160 46', 'c-body')}${tube('M160 52 196 74 228 68', 'c-limb arm')}${dot(164, 20, 15, 'c-skin')}${lit('M147 22Q146 2 165 3Q183 4 182 20L172 17L170 26H156Q150 28 147 22Z', 'v v-blue', 'gloss')}${line('M172 17 182 20 180 30 170 26Z', 'v-glass')}
    ${text(140, 196, rear ? 'phanh sau' : 'không bóp', rear ? 'b' : '', 'middle')}${text(262, 196, front ? 'phanh trước' : 'không bóp', front ? 'b' : '', 'middle')}${state.opt === 'front' ? text(302, 60, '✕ dễ ngã', 'b c-badtext') : ''}
    ${text(12, 222, `dừng sau ${Math.round(need)} m`, 'b')}${box(12, 230, 376, 18, 'c-dim solid', 5)}${box(12, 230, bar, 18, state.opt === 'both' ? 'c-good' : 'c-bad', 5)}`;
}

/** Kỹ thuật lái, one pure function per lesson: the state in, the drawing out. */
const DRIVE_FIGURES = { seat: seatFig, launch: launchFig, hill: hillFig, curve: curveFig, rough: roughFig, sight: sightFig, door: doorFig, moto: motoFig };
return { DRIVE_FIGURES };
})();
/** Ported from src/web/features/visual/figures/scene.js (keep in step; generated, do not edit by hand): SCENE_FIGURES. */
const VISUAL_SCENE = (() => {
const { arrow, beams, body, box, carBody, dot, grade, line, lit, n1, oval, RAD, rider, RIDES, ring, rolled, shadow, sideBody, sideCar, studio, text, trike, tube, wheel } = VISUAL_DRAW;
const { cloudShade, ground, house, landscape, pine, rain, trees } = VISUAL_SCENERY;
const { CENTRE, LENGTHS, RING, ROADS, frame, trailerAt } = VISUAL_MOTION;
const { SCENES } = VISUAL_SCENES;
const [CX, CY] = CENTRE;
const zebraAcross = (x, y, count, down) => Array.from({ length: count }, (_, i) => (down ? box(x, y + i * 9, 12, 5, 'r-paint', 0) : box(x + i * 9, y, 5, 12, 'r-paint', 0))).join('');

const ARM_AT = { N: 180, E: 270, S: 0, W: 90 };
/** One road into a crossing, drawn as the one from the bottom, then turned. */
function arm(side, half, lanes) {
  const marks = lanes > 1 ? Array.from({ length: lanes - 1 }, (_, i) => line(`M${((i + 1) * half) / lanes} ${half + 20}V260`, 'r-dash')).join('') : '';
  return `<g transform="translate(${CX} ${CY}) rotate(${ARM_AT[side]})">${box(-half, 0, half * 2, 260, 'r-road', 0)}${line(`M${-half * 0.47} ${half + 20}V260M${half * 0.47} ${half + 20}V260`, 'r-worn')}${line(`M0 ${half + 18}V260`, 'r-mid')}${marks}${line(`M2 ${half + 17}H${half - 2}`, 'r-stop')}${zebraAcross(-half + 5, half + 2, Math.floor((half * 2 - 8) / 9), false)}</g>`;
}
function crossRoad({ road, arms = 'NESW', main = [] }) {
  const { half, lanes } = ROADS[road];
  const priority = main.map((side) => `<g transform="translate(${CX} ${CY}) rotate(${ARM_AT[side]})">${line('M0 0V260', 'r-main')}</g>`).join('');
  return `${[...arms].map((side) => `<g transform="translate(${CX} ${CY}) rotate(${ARM_AT[side]})">${box(-half - 7, half - 2, half * 2 + 14, 240, 'r-walk', 0)}</g>`).join('')}${box(CX - half - 7, CY - half - 7, half * 2 + 14, half * 2 + 14, 'r-walk', 9)}${[...arms].map((side) => arm(side, half, road === 'wide' ? lanes.length : 1)).join('')}${box(CX - half, CY - half, half * 2, half * 2, 'r-road', 0)}${priority}`;
}
function ringRoad() {
  const { half } = ROADS.ring;
  const arms = Object.values(ARM_AT).map((a) => `<g transform="translate(${CX} ${CY}) rotate(${a})">${box(-half - 6, 0, half * 2 + 12, 260, 'r-walk', 0)}</g>`).join('') + dot(CX, CY, RING.outer + 6, 'r-walk') + Object.values(ARM_AT).map((a) => `<g transform="translate(${CX} ${CY}) rotate(${a})">${box(-half, 0, half * 2, 260, 'r-road', 0)}${line('M0 104V260', 'r-mid')}</g>`).join('');
  return `${arms}${dot(CX, CY, RING.outer, 'r-road')}${dot(CX, CY, RING.lane, 'r-worn ringed')}${dot(CX, CY, RING.inner, 'r-island')}${trees([[CX - 10, CY - 8, 12], [CX + 12, CY - 2, 10], [CX - 2, CY + 13, 11]])}`;
}
const MIDDLES = { solid: line('M0 135H400', 'r-mid full'), dashed: line('M0 135H400', 'r-mid'), mixed: line('M0 132H400', 'r-mid full') + line('M0 138H400', 'r-mid') };
function straightRoad({ line: middle = 'dashed', zebra }) {
  return `${box(0, 83, 400, 104, 'r-walk', 0)}${box(0, 89, 400, 92, 'r-road', 0)}${line('M0 101H400M0 123H400M0 147H400M0 169H400', 'r-worn')}${MIDDLES[middle]}${zebra ? `${box(zebra - 14, 126, 28, 18, 'r-road', 0)}${Array.from({ length: 9 }, (_, i) => box(zebra - 10, 92 + i * 10, 20, 5, 'r-paint', 0)).join('')}${line(`M${zebra - 22} 138V179`, 'r-stop')}` : ''}`;
}
const ROAD_ART = {
  cross: crossRoad,
  wide: crossRoad,
  ring: ringRoad,
  straight: straightRoad,
  highway: ({ aux }) => `${box(0, 70, 400, 6, 'r-walk', 0)}${line('M0 67H400', 'r-rail guard')}${box(0, 76, 400, 74, 'r-road', 0)}${aux ? line(aux === 'dừng khẩn cấp' ? 'M0 148H400V188H0Z' : aux === 'tăng tốc' ? 'M0 148H330L270 188H0Z' : 'M130 148 180 188H400V148Z', 'r-road') : ''}${line('M0 80H400', 'r-mid full')}${line('M0 113H400', 'r-dash')}${line('M0 149H400', aux ? 'r-dash wide' : 'r-edge')}${aux ? text(12, 214, `làn ${aux}`, 'on-grass b') : ''}${text(12, 46, 'đường cao tốc →', 'on-grass')}`,
  rail: ({ gate, lamp }, v) => `${straightRoad({})}${box(208, 0, 48, 270, 'r-bed', 0)}${Array.from({ length: 18 }, (_, i) => box(212, 4 + i * 15, 40, 5, 'r-sleeper', 0)).join('')}${line('M220 0V270M244 0V270', 'r-rail') + line('M219 0V270M243 0V270', 'r-railtop')}${line('M174 139V179', 'r-stop')}${gate ? `${line(`M196 186V${n1(186 - 50 * Math.min(1, v / 30))}`, 'r-gate')}${dot(196, 188, 6, 'c-dark')}` : ''}${lamp ? `${box(182, 196, 18, 34, 'l-case', 5)}${dot(191, 205, 16, 'glow-red blink')}${dot(191, 220, 16, 'glow-red')}${dot(191, 205, 6, 'l-red')}${dot(191, 220, 6, 'l-red')}${text(174, 218, 'đèn đỏ', 'on-grass b', 'end')}` : ''}${text(262, 30, 'đường sắt', 'on-grass')}`,
  lanes: ({ board }) => `${box(0, 14, 400, 194, 'r-walk', 0)}${box(0, 20, 400, 182, 'r-road', 0)}${line('M0 55H400M0 59H400', 'r-mid full')}${[93, 129, 165].map((y) => line(`M0 ${y}H400`, 'r-dash')).join('')}${text(394, 42, '← chiều ngược lại', 'on-road sm', 'end')}${board ? board.map((kind, i) => (kind ? `${box(332, 63 + i * 36, 62, 24, 's-blue', 4)}${text(363, 80 + i * 36, { car: 'ô tô', moto: 'xe máy', bus: 'buýt' }[kind], 's-word', 'middle')}` : '')).join('') : ''}`,
  bridge: () => `${line('M108 0H290Q280 60 286 135T292 270H110Q120 200 114 135T108 0Z', 'r-bank')}${box(118, 0, 164, 270, 'r-water', 0)}<g class="flow">${Array.from({ length: 16 }, (_, i) => line(`M${126 + ((i * 53) % 132)} ${-24 + i * 20}q7 -4 14 0t14 0`, 'r-ripple')).join('')}</g>${line('M130 170H270L300 189V200H100V189Z', 'v-shade')}${line('M0 89H100L130 108H270L300 89H400V181H300L270 162H130L100 181H0Z', 'r-road')}${line('M128 106H272M128 164H272', 'r-rail thick')}${line('M0 135H100M300 135H400', 'r-mid')}${text(200, 262, 'cầu hẹp', 'halo', 'middle')}`,
  slope: () => `${landscape()}${pine(40, 212, 0.7, 0)}${pine(118, 180, 0.6, 1)}${pine(196, 148, 0.7, 2)}${line('M0 222 300 102H400V270H0Z', 'r-grass')}${line('M286 107 306 82H400V108Z', 'r-lay')}${line('M0 222 300 102H400V132H300L0 252Z', 'r-road')}${text(392, 26, 'chỗ tránh xe', 'on-grass', 'end')}`,
};

const cabin = (long, cab) => `${lit(`M${long / 2 - 13} -8.500H${long / 2 - 3}Q${long / 2} -8 ${long / 2} -5V5Q${long / 2} 8 ${long / 2 - 3} 8.500H${long / 2 - 13}Z`, `v ${cab}`)}${line(`M${long / 2 - 6} -7Q${long / 2 - 4} 0 ${long / 2 - 6} 7H${long / 2 - 3}Q${long / 2 - 1.5} 0 ${long / 2 - 3} -7Z`, 'v-glass')}${box(long / 2 - 8, -11, 2.5, 2.6, `v ${cab}`, 1)}${box(long / 2 - 8, 8.4, 2.5, 2.6, `v ${cab}`, 1)}${box(long / 2 - 1.8, -7.500, 1.8, 3, 'v-head', 0.8)}${box(long / 2 - 1.8, 4.5, 1.8, 3, 'v-head', 0.8)}`;
const tail = (x) => `${box(x, -8.500, 1.6, 4, 'v-tail', 0.6)}${box(x, 4.500, 1.6, 4, 'v-tail', 0.6)}`;
const load = (x, long, cls) => `${box(x, -9.5, long, 19, `v ${cls}`, 1.5)}${box(x, -9.5, long, 19, 'sheen', 1.5)}${Array.from({ length: Math.floor(long / 7) }, (_, i) => line(`M${n1(x + 4 + i * 7)} -9V9`, 'v-seam')).join('')}${tail(x)}`;
const lorry = (cls, long, cab = 'v-teal') => `${box(-long / 2 - 1, -8, long + 4, 21, 'v-shade', 3)}${load(-long / 2, long - 14, cls)}${cabin(long, cab)}`;
const BODIES = {
  you: RIDES.car, youMoto: RIDES.moto, youTrike: RIDES.trike, car: carBody('v-blue'), truck: lorry('v-grey', 46),
  bus: `${body(54, 19, 'v-olive')}${line('M21 -7.500Q24 0 21 7.500H25Q26.500 0 25 -7.500Z', 'v-glass')}${box(-24, -9, 44, 2, 'v-glass', 1)}${box(-24, 7, 44, 2, 'v-glass', 1)}${box(-15, -5, 13, 10, 'v-hatch', 2)}${box(4, -4, 10, 8, 'v-hatch', 2)}${box(24.500, -8, 2, 3, 'v-head', 0.8)}${box(24.500, 5, 2, 3, 'v-head', 0.8)}${tail(-26.500)}`,
  moto: rider(24, 'v-violet'), bike: `${box(-11, -1, 22, 5, 'v-shade', 2)}${box(-11, -1, 8, 2, 'v-tyre', 1)}${box(3, -1, 8, 2, 'v-tyre', 1)}${line('M-6 0H6M5 -5.500V5.500', 'v-bar')}${lit('M-7 -4.500Q-8 0 -7 4.500Q-2 6.500 1 4V-4Q-2 -6.500 -7 -4.500Z', 'v v-green')}${dot(0, 0, 3.6, 'c-hair')}`, trike: trike('v-grey'),
  ambulance: `${carBody('v-white', 40)}${line('M-6 0H4M-1 -5V5', 'v-cross')}`, police: `${carBody('v-white')}${box(-3, -7, 5, 7, 'v-blue', 1)}${box(-3, 0, 5, 7, 'v-red', 1)}`,
  fire: `${lorry('v-red', 52, 'v-red')}${line('M-22 -4H12M-22 4H12M-16 -4V4M-8 -4V4M0 -4V4M8 -4V4', 'v-ladder')}`, army: `${lorry('v-army', 46, 'v-army')}${line('M-9 -5 -7.300 -1.500H-3.500L-6.500 1 -5.300 4.700 -9 2.500 -12.700 4.700 -11.500 1 -14.500 -1.500H-10.700Z', 'v-star')}`,
  side: `<g transform="translate(0 7) scale(.35)">${sideCar('v-blue')}</g>`,
  container: lorry('v-grey', 82, 'v-orange'), rig: `${box(-9, -7, 20, 19, 'v-shade', 3)}${box(-8, -5, 6, 10, 'c-dark', 1)}${cabin(18, 'v-orange')}`, trailer: `${box(-33, -8, 62, 21, 'v-shade', 3)}${load(-33, 58, 'v-grey')}`,
  walker: `${oval(2, 3, 6, 6, 'shade')}<g class="step">${box(-4, -4.500, 8, 3, 'c-dark', 1.5)}${box(-4, 1.500, 8, 3, 'c-dark', 1.5)}</g>${lit('M-3 -6Q0 -7 3 -6V6Q0 7 -3 6Z', 'v v-you')}${dot(0, 0, 3.4, 'c-hair')}`,
  train: `${box(-102, -13, 208, 34, 'v-shade', 5)}${[-100, -33, 34].map((x) => `${box(x, -15, 65, 30, 'v v-blue', 4)}${box(x, -15, 65, 30, 'sheen', 4)}${box(x + 8, -4, 14, 8, 'v-hatch', 2)}${box(x + 34, -4, 22, 8, 'v-hatch', 2)}${line(`M${x + 3} -10H${x + 62}M${x + 3} 10H${x + 62}`, 'v-ladder')}`).join('')}${line('M90 -11Q95 0 90 11H95Q99 0 95 -11Z', 'v-glass')}${dot(98, -9, 2, 'v-head')}${dot(98, 9, 2, 'v-head')}`,
};
/** Trees and a house around each kind of road, `[x, y, size]`; the ones a sign, a lamp or a caption needs clear are left out. */
const CORNERS = [[22, 66, 15], [58, 46, 12], [104, 30, 13], [20, 214, 14], [54, 236, 17], [22, 256, 13], [98, 252, 13], [380, 66, 15], [306, 22, 12], [376, 204, 14], [386, 244, 17], [296, 254, 13]];
const VERGE = [[24, 24, 16], [66, 46, 12], [108, 18, 14], [176, 42, 13], [228, 16, 15], [292, 40, 14], [344, 20, 17], [384, 52, 12], [18, 252, 15], [68, 234, 12], [120, 256, 14], [230, 240, 13], [282, 256, 16], [336, 236, 13], [384, 254, 15]];
const WOODS = { cross: CORNERS, wide: CORNERS, ring: CORNERS, straight: VERGE, rail: VERGE.filter(([x]) => x < 190 || x > 280), highway: VERGE.filter(([x, y]) => y > 200 ? x > 130 : x > 150), lanes: VERGE.filter(([, y]) => y > 200), bridge: [...CORNERS.filter(([x]) => x < 90 || x > 330), [312, 246, 14]], slope: [] };
const CLEARED = { lights: [[30, 40], [66, 30], [104, 40], [66, 72]], police: [[30, 20], [80, 30], [340, 40], [310, 70], [380, 70]], main: [[30, 16], [90, 16]], blind: [[40, 190]] };
function surroundings(scene) {
  const taken = [...Object.entries(CLEARED).flatMap(([key, spots]) => (scene[key] ? spots : [])), ...(scene.signs ?? []).map(signSpot)];
  const free = ([x, y, r]) => taken.every(([a, b]) => Math.hypot(a - x, b - y) > r + 22);
  const roof = ['cross', 'wide', 'ring'].includes(scene.road) && !scene.police ? house(332, 14, 46, 30, 'v-brick') : '';
  return scene.road === 'slope' ? '' : `${ground}${roof}${trees(WOODS[scene.road].filter(free))}`;
}
/** A car seen from the side that drives to the left is mirrored, not upside down. */
const sideFlip = (h) => (Math.abs(h) > 90 ? ' scale(1 -1)' : '');
const placed = (kind, x, y, h) => `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(h)})${kind === 'side' ? sideFlip(h) : ''}">${BODIES[kind]}</g>`;

/** Two small lamps on the side of the blinker. */
const blinker = ({ kind, signal, on = 0, off = 100, pose: { x, y, h } }, v) => (signal && v >= on && v <= off ? `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(h)})">${[-1, 1].flatMap((end) => [['left', -7], ['right', 7]].map(([side, across]) => (signal === side || signal === 'both' ? dot(end * (LENGTHS[kind] / 2 - 3), across, 10, 'glow-amber blink') + dot(end * (LENGTHS[kind] / 2 - 4), across, 2.4, 'v-lamp') : ''))).join('')}</g>` : '');
/** Where the trailer of a turning lorry will pass. */
const sweepArt = ({ way }) => Array.from({ length: 14 }, (_, i) => { const { x, y, h } = trailerAt(way, 0.04 + i * 0.045); return `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(h)})">${box(-33, -9.5, 58, 19, 'sweep', 2)}</g>`; }).join('');
/** Headlamps of whoever is on the move, brake lamps of whoever stands, white lamps at the back of whoever reverses. */
const DARK = ['walker', 'bike', 'train'];
const SINGLE = ['moto', 'youMoto', 'youTrike', 'trike'];
const lampGlow = ({ kind, held, backwards, pose: { x, y, h } }) => {
  if (DARK.includes(kind)) return '';
  if (kind === 'side') return held ? `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(h)})${sideFlip(h)} translate(0 7) scale(.35)">${dot(-58, -30, 26, 'glow-red')}</g>` : '';
  const spread = SINGLE.includes(kind) ? 0 : 5.500;
  return `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(h)})">${held || backwards ? [-spread, spread].map((across) => dot(-LENGTHS[kind] / 2, across, 8, held ? 'glow-red' : 'glow-white')).join('') : beams(LENGTHS[kind], spread)}</g>`;
};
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
const signSpot = ([at, second, third]) => (third ? [at, second, third] : [...SIGN_SPOT[at], second]);
/** Signs without the round top the gloss lies on. */
const POINTED = ['yield', 'main', 'mainLeft', 'mainRight'];
const signArt = (sign) => { const [x, y, kind] = signSpot(sign); return `${oval(x + 5, y + 7, 15, 13, 'shade')}<g transform="translate(${x} ${y})">${SIGNS[kind]}${POINTED.includes(kind) ? '' : '<path d="M-11 -8Q0 -15 11 -8Q0 -4 -11 -8Z" class="v-glint"/>'}</g>`; };

/** The three lamps over the lanes of a road, left to right for those who face them. */
const LAMP_WAYS = [180, -90, 0];
const lampArt = (lamps) => `${box(16, 14, 100, 42, 'l-case', 8)}${lamps.map((colour, i) => `<g transform="translate(${36 + i * 30} 35)">${dot(0, 0, 22, `glow-${colour}`)}${dot(0, 0, 13, `l-${colour}`)}<path d="M-7 0H3M0 -5 6 0 0 5" class="l-arrow" transform="rotate(${LAMP_WAYS[i]})"/></g>`).join('')}${text(66, 74, lamps.map((c) => (c === 'red' ? 'đỏ' : 'xanh')).join(' · '), 'on-grass b', 'middle')}`;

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
  return `${surroundings(scene)}${ROAD_ART[scene.road](scene, v)}${movers.filter((m) => m.trailer).map(sweepArt).join('')}${blind}${scene.blind ? text(12, 186, 'vùng vàng: điểm mù của xe dài', 'on-grass b') : ''}${ways}${(scene.ways ?? []).map(exitArt).join('')}${scene.rope ? line(`M${scene.rope[0]} 158H${scene.rope[1]}`, 'rope') : ''}${(scene.parked ?? []).map(parkedArt).join('')}
    ${movers.map(lampGlow).join('')}${movers.map((m) => (m.trailer ? placed('trailer', m.trailer.x, m.trailer.y, m.trailer.h) : '') + placed(m.kind, m.pose.x, m.pose.y, m.pose.h) + blinker(m, v)).join('')}${scene.road === 'slope' ? '' : cloudShade}${grade}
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

/** The figure in `state`; its alternative text says the state in words, also while the drawing (at `v`) is still on its way there. A thumbnail carries neither words nor meaning. */
function figureHtml(lesson, state, { thumb = false, v = state.v } = {}) {
  const said = `${lesson.title}. ${READOUTS[lesson.id](state).map((pair) => pair.join(': ')).join('. ')}`;
  return `<svg class="visual-fig${thumb ? ' thumb' : ''}" viewBox="0 0 400 270" ${thumb ? 'aria-hidden="true"' : `role="img" aria-label="${esc(said)}"`}>${FIGURES[lesson.id]({ ...state, v, ride: lesson.ride })}</svg>`;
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
  return `<li><a class="panel" href="${lessonHref(m, lesson.no)}">${figureHtml(lesson, { ...lesson.start, ...lesson.steps[0].at }, { thumb: true })}<span class="visual-name"><b>${lesson.no}. ${esc(lesson.title)}</b><span class="muted small">${esc(lesson.goal)}</span><span class="${done === total ? 'tag ok' : 'muted small'}">${done === total ? '✓ Xong' : `${done}/${total} câu`}</span></span></a></li>`;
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
      <div id="visual-fig" class="live">${figureHtml(lesson, state)}</div><dl class="visual-read" id="visual-read">${readoutHtml(lesson, state)}</dl>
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
const { glideStep, playStep, sliderOf, sliderSay, sliderText } = VISUAL_RULES;
const { figureHtml, playLabel, readoutHtml, visualListView, visualView } = VISUAL;
const { layPaints } = VISUAL_PAINT;
const $ = (id) => document.getElementById(id);
const route = () => S.route.slice(2).split('/');
const plainKey = () => false;
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** The longest a frame may count for: a tab that was asleep goes on where it was. */
const FRAME_MS = 100;
/** What moves by itself stops within five seconds of a change, the second the drawing travels included (WCAG 2.2.2). */
const LIVE_MS = 3600;
/** The lesson the address names; a frame already on its way when the address changes finds another, or none, and draws nothing. */
const lessonOf = (app) => app.module()?.visual[Number(route()[3]) - 1];

let resting = 0;
/** Let the figure move by itself for a while, going on from the moment it would have reached had it never stopped. */
function wake() {
  document.documentElement.style.setProperty('--t', `${-performance.now()}ms`);
  clearTimeout(resting);
  resting = setTimeout(() => $('visual-fig')?.classList.remove('live'), LIVE_MS);
}

/** Redraw only the figure and what it says, so a drag on the slider is never cut off; the drawing may still be at `v`. */
function draw(app, v = app.ui.visual.state.v) {
  const lesson = lessonOf(app);
  const { state } = app.ui.visual;
  app.ui.visual.drawn = v;
  const fig = $('visual-fig');
  fig.classList.add('live');
  fig.innerHTML = figureHtml(lesson, state, { v });
  wake();
  $('visual-read').innerHTML = readoutHtml(lesson, state);
  const range = $('visual-v');
  if (!range) return;
  range.value = state.v;
  range.setAttribute('aria-valuetext', sliderSay(lesson, state));
  $('visual-out').textContent = sliderText(lesson.slider, state.v);
}

function stop({ ui }) {
  if (ui.visual) cancelAnimationFrame(ui.visual.glide);
  if (!ui.visual?.timer) return;
  cancelAnimationFrame(ui.visual.timer);
  ui.visual.timer = 0;
  if ($('visual-play')) $('visual-play').innerHTML = playLabel(false);
}

function play(app) {
  const { visual } = app.ui;
  if (visual.timer) { stop(app); return; }
  stop(app);
  const lesson = lessonOf(app);
  if (visual.state.v >= lesson.slider.max) visual.state.v = lesson.slider.min;
  let last = performance.now();
  const frame = (now) => {
    if (lessonOf(app) !== lesson) return;
    const next = playStep(lesson, PLAYS[lesson.id], visual.state.v, Math.min(FRAME_MS, Math.max(0, now - last)));
    last = now;
    visual.state.v = next ?? lesson.slider.max;
    draw(app);
    if (next === null) { stop(app); announce(sliderSay(lesson, visual.state)); } else visual.timer = requestAnimationFrame(frame);
  };
  visual.timer = requestAnimationFrame(frame);
  $('visual-play').innerHTML = playLabel(true);
}

/** Let the drawing travel from `from` to the state the page already tells. */
function glide(app, from) {
  const { visual } = app.ui;
  const lesson = lessonOf(app);
  const since = performance.now();
  const frame = (now) => {
    if (lessonOf(app) !== lesson) return;
    const v = glideStep(lesson, from, visual.state.v, Math.max(0, now - since));
    draw(app, v ?? visual.state.v);
    visual.glide = v === null ? 0 : requestAnimationFrame(frame);
  };
  draw(app, from);
  visual.glide = requestAnimationFrame(frame);
}

/** Move the figure to `at` and the focus to what just changed; another situation starts from its beginning. */
function show(app, at, focusId) {
  stop(app);
  const { state } = app.ui.visual;
  const was = { opt: state.opt, v: app.ui.visual.drawn ?? state.v };
  Object.assign(state, at);
  app.render();
  $(focusId).focus();
  const slider = sliderOf(lessonOf(app), state);
  const from = was.opt === state.opt ? was.v : slider?.min;
  if (slider && from !== state.v && !reduceMotion()) glide(app, from);
  else app.ui.visual.drawn = state.v;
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
  view({ ctx }, m, [, , , no]) {
    layPaints();
    wake();
    return no ? visualView(ctx, m, Number(no)) : visualListView(ctx, m);
  },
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
