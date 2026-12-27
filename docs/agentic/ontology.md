# Ontology của LMS

Một bộ từ cho đặc tả, code và trang. Giao diện dùng cột Thuật ngữ, code dùng cột Định danh. Từ chưa có ở đây thì chưa phải khái niệm: đề xuất trước (xem `CONTRIBUTING.md`).

## Khái niệm

| Thuật ngữ (giao diện) | Định danh (code) | Định nghĩa |
|---|---|---|
| LMS | — | Sản phẩm: nền tảng học tự host, mỗi môn là một module. |
| Ôn thi bằng lái | — | Tên trang người học thấy (logo, tiêu đề tab) cho bản phát hành luyện thi bằng lái. |
| Danh mục | `catalog`, `#/` | Mọi hạng bằng, theo loại xe; hạng có module thì học được. |
| Module | `Module`, `modules/<id>/` | Một môn học: bộ câu hỏi, luật thi, hình, và có thể phần sa hình. |
| Hạng B | `b` | Module đầu tiên: thi sát hạch bằng lái xe hạng B; phần lý thuyết dùng chung cho xe số sàn và số tự động. |
| Hạng A1 (xe máy) | `a1` | Thi sát hạch bằng lái xe máy hạng A1 (≤125 cm³); bộ 250 câu và cấu trúc đề dùng chung cho hạng A (module `a` đọc bộ câu của `a1`), chỉ khác điểm đạt tới 28/02/2027. |
| Hạng A, B1, C1, C, D1, D2, D, BE, C1E, CE, D1E, D2E, DE | `a`, `b1`, `c1`, `c`, `d1`, `d2`, `d`, `be`, `c1e`, `ce`, `d1e`, `d2e`, `de` | Module lý thuyết của các hạng còn lại; đọc **bộ câu gốc** `b` (A đọc `a1`), có luật thi riêng. |
| Chương | `Chapter` | Một nhóm câu hỏi trong bộ, theo cách bộ chính thức chia. |
| Giới thiệu chương | `Chapter.intro`, `Group.intro` | Một đoạn do trang viết nói chương hay nhóm hỏi về gì và học sao cho nhanh, hiện trên trang chương cho Google. |
| Bộ câu hỏi | `questions.json` | Mọi câu hỏi của module; với `b` là bộ 600 câu chính thức. |
| Rủ bạn ôn cùng | `share-link`, `classLink()` | Gửi link trang hạng cho bạn qua bảng chia sẻ của máy (có Zalo), hay chép link. |
| Học chung, chơi chung | `features/friends/business/challenge.js`, `features/friends/friend-page.js`, [0026](decisions/0026-link-mang-trang-thai.md) | Chép link câu, Thi cùng đề, Đua cùng lượt và thách bạn ở Thử thách hằng ngày: mọi việc làm cùng bạn bè đi qua một link người học tự gửi, mang trạng thái cần để làm cùng; không máy chủ. |
| Chép link câu | `[data-ask-friend]`, `askFriendButton()`, `askLink()` | Nút (icon mắt xích, chữ *Chép link*) ở một câu: chép link trang cho Google của câu đó (đáp án sau **Hiện đáp án**), bộ câu không có trang đó thì link **Câu bạn gửi**. |
| Câu bạn gửi | `askView()`, `#/m/<id>/q/<câu>` | Trang bạn bè mở từ **Chép link câu**: chọn đáp án trước rồi mới thấy đúng sai, giải thích và lời mời ôn tiếp. |
| Thách bạn | `[data-challenge]`, `challengeDialog()` | Nút (icon cờ, chữ *Thách bạn*) ở **Kết quả**, màn hình hết lượt và **Thử thách hằng ngày**: mở hộp thoại gõ **tên**, rồi gửi link Thi cùng đề, Đua cùng lượt hay điểm thử thách hôm nay. |
| Tên | `lms:nick`, `cleanNick()` | Tên người học tự gõ để bạn bè biết ai thách; không bắt buộc, tối đa 20 ký tự, chỉ lưu trong trình duyệt này, không vào bản sao lưu. |
| Thi cùng đề | `duelQuery()`, `readDuel()`, `#/m/<id>/duel?…`, `Exam.rival` | Thi đúng đề (bộ luật, câu, thứ tự) của người thách; kết quả so điểm hai người. |
| Nhận lời thách | `#challenge-start`, `#game-start` | Nút bắt đầu đề Thi cùng đề hay lượt Đua cùng lượt từ link thách. |
| So điểm | `versus()`, `.duel-compare` | Khung ở kết quả (Thi cùng đề) và dòng ở màn hình hết lượt (Đua cùng lượt, Thử thách hằng ngày): điểm hai người và ai hơn. |
| Đua cùng lượt | `raceQuery()`, `readRace()`, `#/m/<id>/race?…` | Chạy đúng lượt Chạy Bằng Lái của người thách: cùng câu biển báo, cùng đường. |
| Hạt giống | `Run.seed`, `startRun({ seed })` | Số quyết định câu biển báo và kế hoạch lái của một lượt chạy; cùng hạt giống và cùng câu là cùng lượt. |
| Cài lên màn hình chính | `manifest.webmanifest`, `sw.js` | Trang cài như app và dùng được khi mất mạng sau lần mở đầu. |
| Từ lúc học tới ngày thi | `journey.timeline`, `timelineHtml()` | Dòng thời gian ở đầu **Lộ trình lấy bằng**: các mốc từ khai giảng tới ngày thi, mỗi mốc kèm thời hạn luật cho. |
| Trang cho Google | `src/site/`, `sitePages()` | HTML tĩnh dựng lúc build cho từng câu, chương, hạng và hướng dẫn của hạng (lộ trình, ngày thi, sa hình và từng bài), từng biển báo, bài hướng dẫn và trang **Giới thiệu** (`aboutPage()`, `/gioi-thieu/`), để Google tìm thấy (trang câu `noindex`, chỉ mở từ link); dẫn vào trang học. |
| Trang biển báo | `signPages()`, `/bien-bao/`, `/bien-bao/<nhóm>/`, `/bien-bao/<id>/` | Trang cho Google của Bộ câu biển báo: danh sách nhóm, từng nhóm, từng biển. |
| Nhóm biển | `sign-groups.json`, `Sign.group` | Một trong sáu nhóm của Bộ câu biển báo, có tên và giới thiệu. |
| Bài hướng dẫn | `guides.json`, `guidePages()`, `/huong-dan/<id>/` | Bài do trang tự viết, có căn cứ và ngày kiểm chứng, dẫn tới câu hỏi, biển báo và bài sa hình theo số. |
| Cùng bài thi | `simGroups()`, `simPath()` | Các hạng thi sa hình cùng loại sân, cùng bộ luật và quy định xe số tự động, cùng số bài và cùng bài 1; chung trang sa hình cho Google. |
| Học bằng hình | `Module.visual`, `#/m/<id>/visual` | Các bài học có hình kéo thử được, xếp theo chương; mỗi câu của các chương đó thuộc đúng một bài. Hạng dùng trọn bộ câu của hạng khác thì dùng chung bài. |
| Bài học hình | `VisualLesson`, `#/m/<id>/visual/<n>` | Một bài của Học bằng hình: hình, Đoán thử, các bước, Nhớ để thi, Câu trong đề. Trên trang ghi *Bài {n}*. |
| Đoán thử | `VisualLesson.guess` | Câu đoán trước khi xem hình chạy; không tính điểm, không lưu. |
| Nhớ để thi | `VisualLesson.remember` | Một hai câu tóm ý của bài, đủ để trả lời câu trong đề. |
| Câu trong đề | `VisualLesson.questions` | Các câu chính thức thuộc bài; trả lời đúng là **Đã học** như ở Học từ đầu. |
| Trang chuyển | `movedPage()`, `moved` | Trang để lại ở đường dẫn đã gộp, chuyển ngay tới trang chung. |
| Hướng dẫn lấy bằng | `guides()`, `/hang/<id>/{lo-trinh,ngay-thi,sa-hinh}/` | Khối link trên trang hạng cho Google tới các trang lộ trình, ngày thi, sa hình mà module có. |
| Sân xe mô tô | `course.kind: "motorbike"`, `courseKind()` | Sân sa hình hạng A1, A: hình số 8, vạch đường thẳng, đường có vạch cản, đường gồ ghề, vẽ theo kích thước QCVN 15:2026, có đường đi mẫu cho xe máy thi; không khẩu lệnh. |
| Sân hình | `course.kind: "figure"`, `courseKind()`, `marksSvg()` | Sân sa hình hạng B1, BE, C1E, CE, D1E, D2E, DE: một hay hai hình (hình chữ chi; hình 05 cọc chuẩn; ghép xe dọc) vẽ từ nét như sân xe mô tô, có đường đi mẫu cho xe ba bánh thi hay đoàn xe thi; không khẩu lệnh, không chọn hộp số. |
| Loại sân | `courseKind()` (`car`, `motorbike`, `figure`) | Sân ô tô, sân xe mô tô hay sân hình; quyết định cách vẽ sơ đồ và xe trên hình. Ai chấm thì không theo loại sân mà theo **Người chấm** của bộ luật. |
| Người chấm | `SimRuleSet.scoring`, `scorer()` | Ai chấm sa hình theo văn bản của bộ luật: sát hạch viên cùng thiết bị chấm điểm tự động (`device`), sát hạch viên chấm trực tiếp không ngồi trên xe (`examiner`), hay chưa kiểm được (`null`); quyết định câu về người chấm và lời phán của câu diễn tập ở sân xe mô tô và sân hình. |
| Bộ câu gốc | `Module.bank`, `ownQuestions()` | Module có bộ câu và hình mà hạng khác đọc chung; hạng lấy cả bộ hay một phần (`pool`), với câu điểm liệt riêng (`critical`). |
| Câu hỏi | `Question` | Nội dung, 2–4 đáp án, đáp án đúng, có thể kèm hình. |
| Đáp án | `Question.options[i]` | Một lựa chọn của câu hỏi, đánh số từ 1. |
| Đáp án đúng | `Question.answer` | Số thứ tự (từ 1) của đáp án đúng. |
| Câu điểm liệt | `Question.critical` | Câu mà sai thì trượt cả bài, dù đúng bao nhiêu câu. |
| Bộ luật thi | `RuleSet`, `Module.rules[]` | Số câu mỗi đề, thời gian, điểm đạt, cấu trúc đề, kèm văn bản ban hành và ngày hiệu lực. |
| Ngày hiệu lực | `RuleSet.effective` | Ngày bộ luật bắt đầu áp dụng. |
| Đang áp dụng | `currentRuleSet(rules, today)` | Bộ có ngày hiệu lực gần nhất không sau hôm nay; mặc định khi thi. |
| Sắp áp dụng | `upcomingRuleSets(rules, today)`, `selectableRuleSets(rules, today)` | Bộ có ngày hiệu lực sau hôm nay; được báo trước và luyện trước được. |
| Hết hiệu lực | — | Bộ cũ hơn bộ đang áp dụng; chỉ để đọc lại lịch sử. |
| Luyện theo | `selectedRule(m)`, `lms:<id>:pick` | **Luật hiện tại** hay **Luật mới** người học chọn để học và thi thử, nhớ theo module. |
| Cấu trúc đề | `RuleSet.draw` | Các lượt rút: bao nhiêu câu từ chương nào, bao nhiêu câu điểm liệt. |
| Điểm đạt | `RuleSet.passMark` | Số câu đúng tối thiểu để đạt. |
| Thi thử | `#/m/<id>/exam` | Làm một đề có giờ, như thi thật. |
| Đề | `Exam` (`rule`, `ids`, `criticalIds`, `answers`, `flagged`, `current`, `startedAt`, `submitted`) | Một bộ câu rút theo cấu trúc đề của một bộ luật, kèm id bộ luật, câu điểm liệt của đề, đáp án đã chọn, đánh dấu, câu đang xem, giờ bắt đầu, đã nộp chưa. |
| Thi đề mới | `startExam` | Rút một đề mới, ưu tiên **Câu hay sai** rồi câu ít làm, và bắt đầu tính giờ. |
| Tạm tính | `RuleSet.provisional` | Cấu trúc đề trang tự chia theo tỉ lệ đề hiện nay, khi cơ quan chưa công bố. |
| Đánh dấu | `Exam.flagged` | Câu người học muốn quay lại; không ảnh hưởng điểm. |
| Danh sách câu | `navGrid` | Lưới mọi câu trong đề, trạng thái từng câu, bấm để nhảy. |
| Nộp bài | `submitExam` | Kết thúc đề và chấm điểm; không sửa được nữa. |
| Hết giờ | `secondsLeft(exam, rule, nowMs) == 0` | Bài tự nộp. |
| Lần thi | `history[i].exam`, `#/m/<id>/h/<startedAt>` | Một bài đã nộp, lưu đủ đề và đáp án để mở lại kết quả và xem lại bài. |
| Thời gian đã làm | `timeTaken(rule, startedAt, at)` | Giây từ lúc bắt đầu tới lúc nộp một lần thi, không quá thời gian của bộ luật; hiện là *Làm trong mm:ss*. |
| Kết quả | `Result`, `#/m/<id>/h/<startedAt>` | Đạt hay không đạt, số câu đúng, lý do, các câu sai. |
| Đạt | `Result.passed` | Đúng ≥ điểm đạt và, nếu bộ luật có `criticalFails`, không sai câu điểm liệt nào của đề. |
| Không đạt | `!Result.passed`, `failReason(result)` (`critical`, `score`) | Sai câu điểm liệt, hoặc đúng dưới điểm đạt. |
| Mời cà phê | `config.json` › `donate`, `#donate-open` | Khu cuối khung phán quyết khi đạt: *Trang giúp được bạn?* và nút **Mời mình ly cà phê** trên điện thoại mở Link nhận tiền MoMo (`donate.link`), còn lại mở ngay bên dưới nút mã VietQR (`donate.qr`) và **Tải ảnh mã**, không hộp thoại. |
| Xem lại bài | `#/m/<id>/h/<startedAt>/review` | Từng câu của đề đã nộp với đáp án chọn và đáp án đúng. |
| Hỏi Google | `askGoogleUrl()`, `#ask-google` | Link ở một câu sai khi xem lại bài, mở Google với câu hỏi, hình và lời nhắc điền sẵn để hỏi vì sao sai. |
| Góp ý | `feedbackUrl()`, `config.json` › `feedback`, `#feedback` | Link ở chân trang mở Google Form của chủ trang, không điền sẵn gì. |
| Link nhận tiền | `config.json` › `donate.link` | Link MoMo cá nhân của chủ trang (`https://me.momo.vn/…`); trên điện thoại **Mời mình ly cà phê** mở nó để chuyển tiền trong app MoMo. |
| Báo lỗi câu hỏi | `feedbackUrl()`, `#report-question` | Link ở mỗi câu khi xem lại bài, mở cùng Google Form với module và số câu điền sẵn. |
| Ôn tập | `#/m/<id>/study/<chapter>` | Đọc câu hỏi theo chương hoặc theo câu điểm liệt, hiện đáp án khi muốn. |
| Lịch sử thi | `lms:<id>:history` | Các lần thi đã nộp của module trên trình duyệt này, mới nhất trước. |
| Xem thêm lần thi | `#history-more`, `HISTORY_PAGE` | Nút dưới **Lịch sử thi** hiện thêm 10 lần thi cũ hơn; chỉ trong lúc ở trang lý thuyết. |
| Câu hay sai | `weakReport()`, `#/m/<id>/weak` | Câu người học từng sai (chọn sai hoặc bỏ trống) khi thi thử, học chặng hay luyện lại mà chưa thuộc, xếp theo số lần sai. |
| Thuộc | `mastered` | Một câu có 2 lần trả lời gần nhất (thi hay luyện) đều đúng; rời khỏi **Câu hay sai**. |
| Luyện lại | `practise()`, `lms:<id>:drill` | Bấm đáp án cho một câu ở **Câu hay sai**; lần trả lời được lưu và tính vào **Thuộc**. |
| Lộ trình lấy bằng | `journeyView()`, `#/m/<id>/journey`, `Module.journey` | Các bước từ chọn trường, học, đăng ký thi tới từng phần thi và nhận bằng. |
| Hạng bằng | `LicenceClass` (`id`, `name`, `group`, `covers`, `age`, `old`, `keywords`), `classes.json` | Một trong 15 hạng giấy phép lái xe; có module cùng `id` thì học được. |
| Sắp có | hạng không có module | Hạng bằng hiện ở danh mục nhưng chưa có dữ liệu để học. |
| Ghim | `lms:pins` | Đưa một hạng lên đầu danh mục. |
| Cá nhân | `#/me`, `mePage()` | Trang của người học: phân tích từng hạng đang học và sao lưu tiến độ. |
| Sao lưu | `makeBackup()` | Tệp JSON chứa tiến độ trong trình duyệt, để mang sang máy hay trình duyệt khác. |
| Khôi phục | `mergeBackup()` | Gộp một bản sao lưu vào tiến độ đang có, không ghi đè. |
| Phân tích | `#/m/<id>/stats` | Trang kết quả ôn thi lý thuyết của một module: mức sẵn sàng, điểm các lần thi, theo chương, thời gian. |
| Mức sẵn sàng | `readiness()` | Ba điều kiện (đạt 4/5 đề gần nhất, đã làm 90% bộ câu, không sai câu điểm liệt) cho biết đã nên đi thi lý thuyết chưa. |
| Đang học | `progress.learning()` | Nhóm đầu danh mục gồm các hạng chưa ghim mà người học đã trả lời câu nào. |
| Chỗ đang đọc | `lms:<id>:study` | Câu ở đầu màn hình lần trước của một trang ôn tập; mở lại trang thì đọc tiếp từ đó. |
| Menu | `menu()`, `nav.menu` | Hai mục ở đầu mọi trang: **Danh mục** và **Tin tức**; chỉ có khi `config.json` có `news`. |
| Tin tức | `newsPage()`, `#/news` | Tin về học và thi bằng lái hôm nay và hôm qua (không có thì 3 tin mới nhất): tiêu đề, ảnh nhỏ, đoạn mô tả, link về trang gốc. |
| Từ khóa | `keywords` (`src/worker/sources.js`) | Chữ một tin RSS phải có, ở tiêu đề hay mô tả, để vào **Tin tức**; phân biệt dấu. |
| Nguồn tin | `src/worker/sources.js` | Một RSS của một báo mà máy chủ tin được phép đọc, lọc theo từ khóa. |
| Máy chủ tin | `src/worker/`, `config.json` › `news` | Cloudflare Worker đọc RSS hộ trang, vì báo không cho trình duyệt đọc thẳng. |
| Học từ đầu | `learnView()`, `#/m/<id>/learn` | Đi hết bộ câu theo từng chặng, biết đúng sai ngay, không tính giờ. |
| Chặng | `Stage` (`no`, `name`, `part`, `parts`, `opening`, `ids`), `stagesOf()` | Khoảng 20 câu học liền nhau trong **Học từ đầu**. |
| Phần mở đầu | `Stage.opening` | Các chặng câu điểm liệt và chương đầu tiên, học xong thì nên thi thử đề đầu tiên. |
| Đã làm (độ bao phủ) | `coverage()` | Số câu khác nhau của một chương đã trả lời ít nhất một lần (`seen`), và số câu trong đó **Đã học** (`right`). |
| Đã học (câu) | `learned` | Câu đã trả lời đúng ít nhất một lần, ở bất kỳ đâu. |
| Giải thích | `Question.explain` (`why`, `tip`, `source`) | Vì sao đáp án đúng, mẹo nhớ và căn cứ luật; trang soạn, không thuộc bản chính thức. |
| Nhóm | `Question.group`, `Chapter.groups` | Phần nhỏ của một chương, như biển cấm hay biển chỉ dẫn. |
| Sai theo chương | `chapters` | Bảng lần làm, lần sai, tỉ lệ sai của mỗi chương và câu điểm liệt, từ lịch sử thi và lần luyện. |
| Trang module | `hubView()`, `#/m/<id>` | Tổng quan một module: **Nên làm tiếp**, thẻ Lý thuyết và Sa hình có tiến độ, hướng dẫn, bộ luật thi. |
| Lý thuyết (trang) | `theoryView()`, `#/m/<id>/theory` | Học từ đầu, thi thử, câu hay sai, lịch sử thi và ôn tập theo chương; không có hướng dẫn. |
| Nên làm tiếp | `nextStep()` (`core/business/progress.js`), `.next-step` | Một gợi ý duy nhất trên trang module theo tiến độ: làm tiếp đề, học chặng, vào lý thuyết, luyện câu hay sai, học bài sa hình, diễn tập, chuẩn bị ngày thi. |
| Sa hình | `Module.simulator`, `#/m/<id>/sim` | Học từng bài và diễn tập bài thi sa hình; người học không lái trên trang. |
| Dòng nguồn | `proofLine()`, `.proof` | Dòng đầu **Danh mục** nói câu hỏi và đề lấy từ đâu, kèm link Nguồn và người làm. |
| Đầu dê | `goat-head.svg` | Logo cho chỗ nhỏ: đầu dê trắng trên ô xanh. |
| Học từng bài | `.path-card[href*="/sim/"]` | Thẻ trên trang Sa hình dẫn tới bài nhỏ nhất chưa xem, có thanh *Đã học n/{số bài} bài*. |
| Thẻ bài | `exerciseView()`, `#/m/<id>/sim/<no>`, `Exercise.lesson` | Trang của một bài: các bước trên hình 2D (xe ô tô, xe máy, xe ba bánh hay đoàn xe chạy theo đường đi mẫu, vòng mốc ở chỗ của bước), mốc căn hay cách đi tham khảo, hay sai và cách tránh, bảng lỗi. |
| Bước | `Lesson.steps[]` (`text`, `auto`, `at`, `view`, `mark`, `sound`, `say`, `light`, `manual`, `rule`), `#step-next`, `[data-step]` | Một việc người học làm ở bài, theo thứ tự, với vị trí xe (hay vòng mốc) trên hình; `view` (khi có): khung riêng của bước, thay khung của bài; bước có `rule` chỉ thuộc bộ luật đó. |
| Xem từng bước | `#step-fig`, `#step-play` | Hình 2D thu vào bài, xe chạy dọc đường đi mẫu từ bước này sang bước khác; **Tự chạy** / **Tạm dừng**. |
| Mốc căn | `Step.mark`, `Lesson.look`, `Course.lookNote` | Chỗ người lái căn để dừng hay đánh lái (vòng vàng trên hình) và các dòng mốc tham khảo theo cách trường dạy (sân mẫu C1, C, D1, D2, D: mốc trang gợi ý, dòng dưới khối theo `lookNote`); ở sân xe mô tô và sân hình, vòng vàng là chỗ của bước và khối tên *Cách đi tham khảo*. |
| Hay sai và cách tránh | `Lesson.traps` | Các lỗi người học hay mắc ở bài kèm cách tránh. |
| Diễn tập | `rehearsalView()`, `#/m/<id>/sim/rehearse[/<no>]`, `startRehearsal()` / `answerRehearsal()` / `nextQuestion()` / `rehearsalPassed()` (`features/sim/business/rehearsal.js`) | Đọc tình huống (hay nghe khẩu lệnh) rồi chọn việc phải làm; chọn sai bị trừ đúng lỗi của bộ luật sa hình; kết quả đạt hay không. |
| Câu diễn tập | `Course.rehearsal[]` (`no`, `at`, `view`, `hear`, `scene`, `options`, `why`, `rule`) | Một tình huống và 2–3 lựa chọn, đúng một lựa chọn không có lỗi; `view` (khi có): khung riêng của câu, thay khung của bài; câu có `rule` chỉ hỏi dưới bộ luật đó. |
| Ngày thi | `dayView()`, `#/m/<id>/day`, `Module.day` | Trang chuẩn bị cho buổi thi: thứ tự các phần, mang theo, lên xe, giữ bình tĩnh, lỗi đình chỉ. |
| Tiến độ sa hình | `lms:<id>:sim` (`seen`, `rehearsal`, `checks`) | Bài đã xem, lần diễn tập trọn bài gần nhất, ô đã đánh dấu ở ngày thi. |
| Sơ đồ sân | `courseMap`, `courseSvg()` (`features/sim/course-map.js`), `services.sim.roads()`, `.ex-pin` | Hình 2D toàn sân, số bài trên sơ đồ, chiều đi. |
| Âm thanh máy chấm | `createSound()` (`features/sim/sound.js`), `createVoiceQueue()` (`features/sim/business/voice-queue.js`) | Khẩu lệnh, chuông, tiếng tút và còi hú như máy chấm thật, phát khi người học bấm. |
| Giọng đọc thu sẵn, Danh mục tệp khẩu lệnh | `voice/<mục>.mp3`, `voiceCatalogue()`, `services.sim.voice()` | Tệp MP3 cho từng câu (tổng hợp bằng Piper, giọng vi_VN vais1000): welcome, start, next-2…{bài cuối} (11 với hạng B, 10 với C1, C, D1, D2, D), fault-<khóa câu>, pass, fail. |
| Khóa câu | `voice.clips`, `voice.single` | Tên một câu lỗi máy đọc; nhiều lỗi có thể dùng chung một khóa câu. |
| Khẩu lệnh | `simulator.voice` | Câu máy chấm đọc: chào, *Bắt đầu thi.*, *Bài thi tiếp theo, bài thi …*, tên lỗi, kết quả. |
| Chuông | `chime` | Hai nốt *tính tong*: bánh trước qua vạch vàng vào bài, 5 m sau vạch xuất phát, biển tăng số (bài 10 hạng B, bài 9 sân 10 bài). |
| Tiếng tút | `tut` | Dừng hay ghép xe được chấp nhận; hết tình huống nguy hiểm. |
| Còi hú | `siren` | Báo tình huống nguy hiểm; kêu 5 giây. |
| Khẩu lệnh máy chấm (danh sách) | `voiceCard()` (`features/sim/sim-page.js`), `[data-play]` | Khung **Nghe khẩu lệnh máy chấm** trên trang Sa hình để nghe thử mọi câu và tiếng của máy. |
| Côn | `clutch` (0–1) | Bàn đạp côn số sàn có độ sâu; **Nửa côn** là vùng xe bắt đầu bò. |
| Nửa côn | `clutch` ≈ 0,2–0,75 | Vùng côn bắt dần, nhả qua đó từ từ thì xe bò không chết máy. |
| Bó vỉa | (ngay ngoài vạch giới hạn của `Course.route` và quanh `Exercise.bays`, `Exercise.pockets`) | Mép đường cao sơn đỏ trắng; bánh xe vượt qua là *Lên vỉa hè* (đình chỉ). |
| Sân sát hạch | `course.json`, `Course`, `Module.courses[]`, `features/sim/business/course.js` | Hình học của sân (mét): làn, bó vỉa, vùng và vạch của từng bài, vị trí tình huống nguy hiểm, xe sát hạch. |
| Sân (chọn sân) | `simulator.courses` (`{ id, file }`), `progress.course()`, `progress.pickCourse()`, `lms:<id>:course`, `name="course"` | Một sân sát hạch của module, chọn ở nhóm **Sân** trên trang Sa hình khi module có từ hai sân; **sân đang chọn** là sân của mọi trang sa hình, nhớ theo module. |
| Sân mặc định | `simulator.courses[0]` | Sân đầu của `courses`: sân khi chưa chọn hay sân đã chọn không còn, và sân của trang cho Google. |
| Sân miền Đông | `mien-dong` (`b/mien-dong.json`) | Sân hạng B phỏng theo Trung tâm sát hạch lái xe miền Đông (TP.HCM): thứ tự bài theo video hướng dẫn, vị trí và kích thước là phỏng đoán. |
| Chuồng, Chuồng thi | `Exercise.bays`, `Exercise.examBay` | Một ô đỗ của bài ghép xe; chuồng thi là ô có cảm biến được chấm. |
| Nơi đỗ | `Exercise.bays`; sân hình: `texts[].text: "Nơi đỗ"`, `parkings()` `D` × `Wb` (`docs/mockup/tools/course-b1e/gen.mjs`) | Chỗ xe ghép vào. Sân ô tô: các chuồng của bài 7, 8, bên phải làn theo chiều xe chạy; chuồng thi là `examBay`. Sân hình: khu ghép xe dọc của C1E, CE, `aE + 1` × `b + 1,0`, vẽ bằng nét `line` (bó vỉa); cuối đoạn lùi, cả đầu xe và rơ moóc nằm trọn trong đó (rồi tiến ra qua vạch kết thúc). |
| Khu ghép xe | `Exercise.zone` | Vùng của bài ghép xe (khu ghép dọc cùng các chuồng của nó, hay cả hốc ghép ngang) để xét *cả thân xe trong khu ghép*. |
| Khu ghép dọc | `Exercise.backup` (bài 7, hạng B và C1) | Khu đầu tiên trên đường gom: khoảng sân rộng có bó vỉa, các chuồng ghép dọc mở ra bên phải; xe vào qua vạch vàng, ra qua vạch kết thúc bài. |
| Khu ghép ngang | `Exercise.pockets` (bài 8 hạng B, bài 7 hạng C, D1, D2, D) | Khu trên đường gom, các hốc ghép ngang bên phải làn; xe vào qua vạch vàng. |
| Đường gom | `Course.route` (đoạn bài 7–8) | Đường một làn tách khỏi đường chính bằng dải cỏ, chạy sát chuồng, chứa khu ghép dọc và khu ghép ngang. |
| Vạch vàng | `Exercise.lines.start`, `Exercise.yellow` | Vạch vàng ngang đường ở chỗ vào bài (2, 3, 5 tới 9 với hạng B; 2, 3, 5 tới 8 với sân 10 bài); bánh trước qua vạch là vào bài, có tiếng *tính tong*. Theo các sân miền Nam, không có trong QCVN. |
| Vạch vàng trong chuồng | `Exercise.lines.park` | Vạch vàng ngang trong chuồng ghép; bánh sau lùi qua vạch, xe song song và cả thân trong chuồng thì có tiếng tút. |
| Ống hơi | `Exercise.tubes` | Ống cao su đen sát mép trong chuồng và hốc ghép, là ranh giới bị chấm; cán ống hơi là *Đè vạch*. |
| Đường hai làn | `Course.lanes.twoLane` | Đường nối các bài: hai làn cùng chiều, vạch phân làn đứt nét; xe thi đi làn phải. |
| Đường chính | `Course.branches` | Đoạn đường hai làn không nằm trên tuyến thi, như đoạn chạy ngoài đường gom; đi theo nó là bỏ bài. |
| Góc cua | cung trong `Course.route`, `path.fillet` | Cung nối các bài; Thông tư 108 đòi xi nhan khi rẽ ở đây. |
| Giới hạn thời gian của bài | `limitSeconds`, `exerciseLimit()` | Hạng B: 2 phút ở bài 4, 6, 7, 8, 10 (đếm trong vùng bài), 20 giây ở bài 1 và 5, 30 giây ở bài 3. Sân hình chỉ có một bài (B1, BE, D1E, D2E, DE): thời gian của bài là `minutes` của bộ luật (BE 5 phút theo Thông tư 12, 3 phút theo Thông tư 108). C1E, CE: mỗi bài 5 phút theo Thông tư 12; bài 1 3 phút, bài 2 4 phút theo Thông tư 108. |
| Vạch cuối ngã tư | `Exercise.lines.exit` (bài 5) | Vạch phía bên kia ngã tư; bài 5 tính 20 và 30 giây từ đèn xanh tới lúc mũi xe qua vạch này. |
| Đèn khẩn cấp | `hazardOn` | Nút bật tín hiệu nguy hiểm trên xe (văn bản gọi *tín hiệu nguy hiểm*). |
| Lỗi chung riêng của Thông tư 108 | `SimRuleSet.extra` | Xi nhan khi rẽ, chuyển làn ngoài khu vực bài; dừng xe sai chỗ ngoài khu vực bài. |
| Khoảng lùi | `Exercise.backup`; sân hình: `parkings()` `Fd` | Khoảng `Ed` trước miệng nơi đỗ để quay đầu xe khi ghép dọc. Sân hình: sâu `Ed = 1,5·aE` (QCVN 2.1.15.14.2); đoàn xe tiến vào đây, qua nơi đỗ, rồi lùi ghép. |
| Biển báo | `Course.signs` (`{ no, kind, x, y }`) | Biển theo bài đặt bên phải đường, theo QCVN 15:2026 2.1.15.x. |
| Biển đổi số | `gearUp`, `gearDown`, `gearEnd` (`GEAR_SIGNS`, course-map.js) | Ba biển phụ của bài có `straight`: «Bắt đầu tăng số», «Bắt đầu giảm số», «Kết thúc giảm số»; ô vuông xanh với mũi tên lên, mũi tên xuống, gạch chéo. |
| Tim đường | `Course.route` | Đường giữa làn phải của tuyến thi, một path SVG khép thành vòng theo chiều đi. |
| Vùng mở | `Course.open` | Khu ghép dọc, chuồng, hốc ghép ngang, lòng ngã tư: nơi bánh xe không có vạch giới hạn để đo. |
| Vạch vào bài | `Exercise.lines.start` | Vạch ngang đường ở đầu bài; bánh trước qua là vào bài. Sơn vàng ở bài 2, 3, 5 tới 9; vạch cảm biến ẩn ở bài 4, 10. |
| Vạch dừng | `Exercise.lines.stop` | Vạch trắng 0,2 m mà mũi xe phải dừng trước, cách không quá khoảng dừng của bộ luật. |
| Vệt bánh xe | `Exercise.lines.track` | Hai vạch dọc bên phải làn ở bài 4; bánh trước và bánh sau bên phải lăn giữa chúng. |
| Đường đi mẫu | `buildPath()` (`features/sim/business/path.js`), `Course.path.segments` | Các tư thế xe cách nhau 0,2 m qua sân: theo tim đường, đường thẳng, quỹ đạo tìm trước, hoặc path SVG (`d`); để đặt xe trên hình. |
| Quỹ đạo tìm trước | `Course.path.trajectories` | Tư thế và góc lái tìm trước trên mô hình xe cho các đoạn khó (bài 4, 6, vào và ra chuồng thi). |
| Sân mẫu | `Course.note` | Sân dựng theo công thức QCVN 15:2026 cho xe sát hạch của hạng (hạng C, D: xe nhỏ nhất của hạng), không phải sơ đồ của một trung tâm cụ thể. |
| Xe sát hạch | `Course.car` | Kích thước xe mà sân được tính theo: dài, rộng, chiều dài cơ sở, vết bánh, lốp, bán kính quay vòng, và số xe (`number`) sơn trên capo và đọc trong câu chào. |
| Xe máy thi | `bikeGlyph()` | Hình xe máy nhìn từ trên trên hình của sân xe mô tô: thân, hai bánh, ghi đông, mũ người lái. |
| Xe ba bánh thi | `trikeGlyph()`, `vehicle.type: "trike"` | Hình mô tô ba bánh nhìn từ trên trên hình của sân B1: thân, một bánh trước, hai bánh sau, mũ người lái. |
| Đoàn xe thi | `trailerGlyph()`, `vehicle.type: "trailer"` | Hình đầu xe kéo rơ moóc (CE: sơ mi rơ moóc) nhìn từ trên: đầu xe, móc kéo, rơ moóc kéo theo. |
| Kích thước minh họa | `vehicle.illustrative` | Kích thước xe trên hình do trang chọn, chưa kiểm với xe thi thật; trang ghi rõ dưới sơ đồ và ở chú thích hình. |
| Rơ moóc kéo theo | `trailerPoses()`, `Pose.trailer` | Tư thế rơ moóc suy từ đường của đầu xe: trục rơ moóc bị kéo về phía móc kéo; đoạn lùi tính ngược từ cuối đoạn, nơi hai xe thẳng hàng. |
| Móc kéo | `vehicle.trailer.hitch` | Chỗ rơ moóc nối đầu xe, cách tâm đầu xe về phía sau: ở đuôi với rơ moóc thường, trước đuôi (chốt kéo trên mâm kéo) với sơ mi rơ moóc. |
| Cọc chuẩn | `marks.kind: "pole"`, `numberPoles()` | Cọc của hình 05 cọc chuẩn (BE…DE, C1E, CE), đánh số *1* tới *5* theo thứ tự đi (chữ cạnh cọc; bước và câu gọi *cọc 1*…*cọc 5*); chạm cọc bị trừ điểm, đổ cọc trừ điểm hay đình chỉ theo bộ luật. |
| Vạch đi qua | `marks.kind: "gate"` | Vạch trắng 0,2 m nét đứt (bắt đầu và kết thúc bằng nét) của sân hình mà xe đi qua có chủ ý: xuất phát, kết thúc, vị trí đỗ; chú thích hình thẻ bài ghi *vạch đi qua*. |
| Hình chữ chi | `exercises[].id: "zigzag"` | Bài sát hạch B1: bốn hình bình hành nối tiếp, tiến qua rồi lùi lại. |
| Ghép xe dọc (đoàn xe) | `exercises[].id: "park"` (C1E, CE) | Lùi đoàn xe vào nơi đỗ `aE + 1` × `b + 1,0` từ khoảng lùi `1,5·aE`, dừng khi bánh xe sau trên vị trí đỗ, rồi tiến ra qua vạch kết thúc. |
| Hình 05 cọc chuẩn | `exercises[].id: "poles"` | Bài sát hạch BE, D1E, D2E, DE (bài 1 của C1E, CE): *Tiến qua hình có 05 cọc chuẩn và vòng trở lại*; lượn so le qua 5 cọc chuẩn thẳng hàng cách nhau `1,4·aE`, vòng quanh cọc cuối, lượn về tới khi qua hết vạch kết thúc. |
| Vị trí đỗ | `marks.kind: "gate"` trong nơi đỗ, `parkings()` `yPark` | Vạch ngang trong nơi đỗ; lùi tới khi bánh xe sau (bánh rơ moóc) nằm trên vạch này thì dừng. |
| Bộ luật sa hình | `SimRuleSet`, `Module.simulator.rules[]` | Thời gian, điểm khởi đầu, điểm đạt, giới hạn tốc độ, bài và lỗi theo một văn bản, có ngày hiệu lực; cùng `id` với bộ luật thi cùng văn bản. |
| Bài sát hạch | `Exercise` | Một bài của sân, theo số thứ tự chính thức (`no`): 11 bài với hạng B, 10 bài với C1, C, D1, D2, D, 4 bài với A1, A, 1 bài với B1, BE, D1E, D2E, DE, 2 bài với C1E, CE. |
| Loại bài | `REQUIRED_SIGNS` (core/business/catalog.js) | Kiểu của một bài, suy từ trường của bài chứ không từ số (`crosswalk` mà không có `box`, `slope`, `box`, `bays`, `rails`, `straight`), quyết định các biển bắt buộc; sân ô tô có đủ sáu loại. |
| Lỗi | `Fault` (`id`, `text`, `points`, `every`, `limit`, `exempt`) | Điều thiết bị chấm (định nghĩa trong bộ luật): bao nhiêu điểm bị trừ, mỗi lần hay mỗi khoảng thời gian, hoặc đình chỉ. |
| Lỗi chung | `SimRuleSet.general` | Lỗi chấm ở mọi nơi trên sân: chết máy, vòng tua, quá tốc độ, quá thời gian, lên vỉa hè, không đúng trình tự bài, tình huống nguy hiểm (và từ Thông tư 108: xi nhan, dừng sai vị trí). |
| Trừ điểm | `Fault.points` | Số điểm lỗi lấy đi khỏi điểm còn lại. |
| Đình chỉ | `Fault.points === null`; đường trường: `RoadFault.points === "stop"`, `Drive.end === 'stopped'` | Lỗi dừng bài thi ngay và không đạt (văn bản: *đình chỉ sát hạch*). |
| Không chấm | `SimRuleSet.automatic` | Bài chạy qua mà không chấm, với lý do; hiện có bài 10 với xe số tự động. `null`: hạng chỉ thi xe số sàn. |
| Tình huống nguy hiểm | `Course.hazards`, `hazard` | Còi hú và đèn trên xe bật ngẫu nhiên ngoài vùng các bài: phanh dừng trong 3 giây, bật đèn khẩn cấp trong 5 giây, nghe tút thì tắt rồi mới đi tiếp. |
| Hộp số | `gearbox`, `progress.gearbox()`, `services.sim.gearbox()` (số sàn khi `automatic: null`), `lms:<id>:gearbox` | **Số sàn** (`manual`: côn, 1–5, N, R) hoặc **Số tự động** (`automatic`: P, R, N, D); đổi các bước, câu diễn tập và bài 10 ở mọi trang sa hình; hạng chỉ thi xe số sàn (`automatic: null`) không có lựa chọn này. Ở **đường trường** của trò chơi thêm `none` (xe máy: năm mức tốc độ, không số). |
| Quảng cáo | `config.ads`, `adSlot(page, ads, consent)`, `SLOT_PAGES` | Ô quảng cáo Google AdSense có nhãn *Quảng cáo*, chỉ ở trang module, ôn tập, trang Sa hình, thẻ bài, ngày thi. |
| Hộp hỏi ý | `consentDialog()`, `dialog#consent` | Hộp thoại chặn, làm tối trang, hỏi người học đồng ý thống kê và quảng cáo trước khi tải gì của Google; không hiện ở trang thi, xem lại bài, diễn tập và mọi trang **Trò chơi**. |
| Chấp nhận | `consent.accept()` | Bật mọi mục của **Hộp hỏi ý** (thống kê, quảng cáo phù hợp). |
| Từ chối | `consent.reject()` | Tắt mọi mục: không tải gì của Google. |
| Quản lý cài đặt | `#consent-manage` | Mở danh sách ô đánh dấu từng mục trong **Hộp hỏi ý**, rồi **Lưu lựa chọn** (`consent.save()`). |
| Thống kê lượt truy cập | `config.analytics`, `lms:consent` › `analytics` | Google Analytics 4 đếm lượt mở trang (`page_view`), chỉ sau khi người học đồng ý. |
| Quảng cáo của Google | `lms:consent` › `ads` ≠ `"none"` | Cho phép ô quảng cáo AdSense. |
| Quảng cáo phù hợp với tôi | `lms:consent` › `ads` = `"personalized"` | Quảng cáo cá nhân hóa; bỏ tích thì `"standard"`, không cá nhân hóa. |
| Lưu lựa chọn | `#consent-save`, `consent.save({ analytics, ads })` | Lưu các ô của **Quản lý cài đặt** và đóng hộp. |
| Cài đặt quyền riêng tư | `button[data-consent-settings]` | Mở lại **Hộp hỏi ý** với **Quản lý cài đặt** đã mở. |
| Quyền riêng tư | `#/privacy` | Trang nói rõ dữ liệu nào ở đâu và ai nhận. |
| Chia sẻ ảnh kết quả | `shareCard()`, `#share-result`; **Tải ảnh** `#share-download`; **Chia sẻ ảnh** `#share-native` | Ảnh vuông kết quả thi lý thuyết (in địa chỉ trang, không câu hỏi) để tải về hay chia sẻ qua bảng chia sẻ của máy. |
| Trò chơi | `playHubView()` (`features/play/play-hub.js`), `#/m/<id>/play` | Trang cửa vào mọi trò chơi của module: Chạy Bằng Lái, Thử thách hằng ngày, Gara; cũng là {phần} của đường dẫn các trang đó. |
| Chạy Bằng Lái | `features/game/game-page.js`, `#/m/<id>/game` | Trò chơi luyện phản xạ: con dê lái xe của hạng trên đường trường, qua cổng ✓ Đúng hay ✕ Sai cho một **câu biển báo**. |
| Bản đồ | `MAPS`, `mapsOf()` (`features/game/business/game-maps.js`), `#/m/<id>/game/<map>` | Một chặng đường của Chạy Bằng Lái với cảnh riêng, chạy trên một nhóm biển (Phố cổ: mọi nhóm; Cao tốc đêm: biển dễ nhầm). |
| Bộ câu biển báo | `lms-data/signs.json`, `module.signs`, `signProblems()`, `signOf()` (`core/business/signs.js`) | Các biển báo cắt từ hình của bộ 600 câu, mỗi biển có tên, số hiệu, các câu biển báo, giải thích và căn cứ; mọi module dùng chung cho trò chơi. |
| Câu biển báo | `statements[]`, `Run.shown`, `.game-shown` | Một câu nói về một biển, do trang tự soạn và đối chiếu quy chuẩn, đúng hay sai; không phải câu của bộ 600. Lúc bắt đầu lượt, mỗi biển rút một câu: đúng một nửa số lần. |
| Biển dễ nhầm | `sign.tricky` | Biển hay bị nhầm với biển khác; chạy trên Cao tốc đêm. |
| Hành trình | `JOURNEY` (`pho-co`) | Bản đồ Phố cổ, chạy trên mọi biển của Bộ câu biển báo; là `#/m/<id>/game`. |
| Phố cổ | `pho-co`, `JOURNEY` | Tên bản đồ **Hành trình**: phố có vỉa hè, dãy nhà, cây; gồm biển của mọi nhóm. Cảnh của mọi lượt Thử thách hằng ngày. |
| Về đích | `clearTarget()`, `recordMapRun()`, `lms:<id>:game` › `maps` › `cleared` | Một lượt trên bản đồ đúng ít nhất 10 câu (bản đồ nhỏ: 80% số biển); giữ mãi. |
| Cao tốc đêm | `cao-toc`, `isOpen()` | Bản đồ biển dễ nhầm, mở khi đã về đích 3 bản đồ khác. |
| Lượt chạy | `Run`, `startRun()` / `steer()` / `choose()` / `go()` / `drive()` / `tick()` / `stopRun()` (`features/game/business/game.js`) | Một lần chơi từ **Bắt đầu chạy** tới **Hết lượt**: một **lượt lái** (`Run.drive`) với các cổng Đúng/Sai giữa các lệnh, thứ tự câu (tối đa `GATES` = 12; Thử thách hằng ngày 20), câu biển báo của mỗi biển, làn cổng, mức, điểm, chuỗi, các câu sai. `choose()` chọn cổng, `drive()` là một thao tác trong xe. |
| Bảng câu hỏi | `.game-board` | Khung HTML trên đường (điện thoại và cửa sổ thấp: phủ cả vùng chơi, bảng đồng hồ và thanh điều khiển ẩn đi) với hình biển báo và một **câu biển báo**, rồi hai nút **Đúng** và **Sai** luôn ở đáy bảng; trả lời sai thì thêm *Vì sao*. |
| Cổng Đúng/Sai | `Run.lanes`, `Run.owed`, `GATE_ROOM`, `SAID_TRUE`, `.game-option` | Vạch ngang đường mở sau mỗi lệnh hay tình huống xong (xe đứng chờ): nửa trái ✓ (**Đúng**), nửa phải ✕ (**Sai**); qua cổng là phán **câu biển báo** trên bảng. |
| Thời gian đọc | `readSeconds(text, level)` | Số giây từ lúc bảng câu hỏi hiện tới lúc vạch cổng tới xe: 5 giây nhìn biển cộng độ dài câu biển báo, ngắn dần theo mức. |
| Đi ngay | `go()`, `#game-go` | Cho xe qua vạch cổng ngay ở làn cổng đang chọn (nút, `Space`, bấm lại **Đúng** hay **Sai** vừa bấm, hay chạm mặt đường trên màn hình cảm ứng khi bảng không phủ vùng chơi và cổng đã chọn ở câu này là làn cổng); lần đầu bấm chỉ chọn; chưa chọn làn cổng nào thì không làm gì. |
| Đi tiếp | `go()`, `#game-on` | Nút sau một câu trả lời sai: bỏ qua phần chờ còn lại của dòng *Vì sao* và lái tiếp. |
| Cổng đã chọn | `Run.picked`, `.game-option.picked` | Nút **Đúng** hay **Sai** vừa bấm ở câu đang đọc, làn cổng là nó (`steer()` bỏ nó): viền nổi nhấp nháy và *Chạm lần nữa để đi* / *Chọn lại hoặc Space để đi*; đọc *Đã chọn Đúng. Chọn lại để đi.* |
| Chờ tôi đọc xong | `lms:<id>:game` › `untimed` | Công tắc bỏ thời gian đọc ở Chạy Bằng Lái: cổng chờ tới khi người học **Đi ngay** (xe đứng chờ ở mọi cổng, bật hay tắt). Không có ở Thử thách hằng ngày. |
| Mức | `levelOf(answered)` | Độ khó của một trò chơi. Chạy Bằng Lái: 1 tới 10, lên một mức sau mỗi 5 câu của lượt; mức cao thì cổng tới sớm hơn sau mỗi lệnh, thời gian đọc ngắn hơn chút (tới 85%), nhạc nhanh hơn; tốc độ xe không đổi. |
| Chuỗi đúng | `Run.streak`, `multiplier(streak)` | Số câu đúng liền nhau; từ 3 câu nhân điểm ×2, từ 6 câu ×3; hệ số vừa tăng thì dòng nổi *Chuỗi {n}! ×{hệ số}* (`.game-flash`) hiện 1 giây. |
| Đích | `#game-goal`, `setup.target` | Ô ở hàng trên lúc chạy: lá cờ với *Đích {đúng}/{mốc}* tới khi đủ mốc **về đích**, rồi *Đích ✓* (đọc lên *Đích ✓ · đường thưởng*). Thử thách hằng ngày thay bằng *Câu {k}/20* (`#game-count`). |
| Thưởng về đích | `FINISH_BONUS`, `Run.last.finish` | 200 điểm cộng một lần ở câu đúng làm lượt vừa đủ mốc **về đích**; dòng nổi *Về đích! ✓ +200*. |
| Vạch đích | `gate.finish`, `banner()` | Băng cờ ca rô vẽ ngang hàng cổng của câu vừa đủ mốc **về đích**, rộng hơn mặt đường; xe chạy qua băng. |
| Đường thưởng | `scene.bonus`, `bonusRoad()`, `--g-bonus`, `run.bonusAt`, `BONUS_METRES` | Mặt đường phủ vàng ấm, dải ô ca rô dọc mỗi mép đường, sau **vạch đích**: 300 m không trừ gì, chỉ cộng điểm, rồi hết lượt. |
| Điểm thi chốt | `lock()`, `Drive.locked` | Từ câu về đích, kết quả bài thi của lượt là cuối cùng: không lỗi nào bị trừ nữa. |
| Dòng nổi | `.game-flash` | Dòng ngắn giữa vùng chơi: chuỗi tăng hệ số, lên mức, về đích, lệnh xong sạch (*✓ {tên} +50*), lỗi (*−{điểm} {nguyên nhân}*, *Đình chỉ: {nguyên nhân}*); kết quả đúng, sai thường của câu chỉ ở đầu **bảng câu hỏi**. |
| Xe cùng chiều | `stepTraffic()`, `newTraffic()` (`features/game/game-traffic.js`), `drawPassing()` | Ô tô, xe máy cùng chiều chạy qua trên đường của Chạy Bằng Lái: chỉ để đường có sự sống, không phải luật, không bao giờ là lỗi; luôn ở làn trống, dừng trước vạch chưa xong. |
| Hết lượt | `Run.end` (`passed`, `failed`, `stopped`, `quit`) | Lượt chạy dừng khi lượt lái hết (đạt, trượt, đình chỉ) hay người học **Dừng chạy** (`quit`). |
| Vì sao sai? | `#game-missed` | Danh sách biển phán sai ở màn hình hết lượt: hình, tên, câu biển báo, đúng hay sai, giải thích và căn cứ. |
| Kỷ lục | `lms:<id>:game` › `best`, `maps` › `best` | Kết quả tốt nhất ở module trên trình duyệt này: điểm cao nhất của một lượt Chạy Bằng Lái (cả module và từng bản đồ). |
| Thử thách hằng ngày | `dailySetup()` (`features/daily/game-daily.js`), `dailySigns()` (`features/daily/business/game-daily.js`), `#/m/<id>/daily` | 20 câu biển báo mỗi ngày, giống nhau cho mọi người ôn cùng module, chạy bằng lượt chạy; mỗi ngày tính điểm một lần. |
| Lượt tính điểm | `scoreDaily()`, `lms:<id>:game` › `daily` | Lượt Thử thách hằng ngày đầu tiên trong ngày có câu trả lời: ghi ngay từ câu trả lời đầu tiên, mỗi câu sau cập nhật điểm; chưa trả lời câu nào thì hôm nay vẫn chưa chạy; các lượt sau trong ngày không tính. |
| Chuỗi ngày | `dailyStatus()`, `daily.streak`, `daily.longest` | Số ngày liền nhau có lượt tính điểm; bỏ một ngày là về 0; giữ chuỗi dài nhất. |
| Ảnh thử thách | `dailyPicture()` (`features/daily/game-share.js`) | Ảnh 1080×1080 của lượt tính điểm hôm nay (điểm, ngày, chuỗi, địa chỉ trang), không có câu hỏi; để chia sẻ hay tải về. |
| Gara | `garageView()` (`features/garage/game-garage.js`), `#/m/<id>/garage` | Nơi chọn xe (hay mẫu xe của loại xe của hạng), trang phục (chỉ xe máy) và vệt đường cho con dê; món mở bằng thành tích trong trò chơi. |
| Món | `UNLOCKS`, `KINDS` (`bike`, `outfit`, `trail`) | Một xe, trang phục hay vệt đường ở Gara; mỗi loại có một món dùng sẵn, món khác có điều kiện mở. |
| Món tiếp ở Gara | `nextLocked()` (`features/garage/business/game-unlocks.js`), `.game-next` | Trên màn hình hết lượt: món khóa của loại xe của hạng còn thiếu ít nhất, với cách mở và thanh tiến độ *{có}/{cần}*. |
| Khung kết quả | `.game-result` (`ok`, `bad`) | Khung quanh tiêu đề và dòng lý do của màn hình hết lượt: xanh khi về đích hay đạt, đỏ khi trượt, đình chỉ, trung tính khi dừng. |
| Xe | `bike` | Loại món Gara: chiếc xe con dê lái; xe máy (sẵn: *Xe số*) hay **mẫu xe** của **loại xe** của hạng. |
| Trang phục | `outfit` | Loại món Gara của xe máy: mũ, áo, kính, khăn của con dê (sẵn: *Mũ bảo hiểm đỏ*); loại xe khác không có. |
| Vệt đường | `trail` | Loại món Gara: vệt vẽ sau xe lúc chạy (sẵn: *Không vệt*). |
| Mở khóa | `newlyUnlocked()`, `.game-unlocked` | Một món Gara vừa đạt điều kiện mở trong lượt chạy; màn hình hết lượt ghi mỗi món một dòng *Mở khóa: {tên món}*, rồi một link **Gara**. |
| Điều kiện mở | `rule` `{ stat, at }`, `ruleText()`, `remaining()` | Thành tích phải đạt để mở một món: câu đúng trong trò chơi, kỷ lục, chuỗi ngày dài nhất, số bản đồ về đích. |
| Đang dùng | `selection()`, `pick()`, `lms:<id>:game` › `unlocks` | Món của mỗi loại vẽ con dê ở mọi lượt chạy; món lưu đang khóa hay hỏng thì dùng món sẵn. |
| Mới | `newlyUnlocked()`, `unlocks.seen` | Nhãn của món đã mở mà chưa xem ở Gara. |
| Chọn bản đồ | `mapPickHtml()` (`features/game/game-map-pick.js`) | Danh sách bản đồ của module, mỗi bản đồ kèm hình xem trước và trạng thái; bản đồ khóa ghi điều kiện mở. |
| Thưởng đi sớm | `go()`, `EARLY_BONUS` | Điểm cộng thêm khi **Đi ngay** còn thời gian đọc, tới 50, theo phần thời gian còn lại. |
| Tạm dừng | `#game-pause`, `visibilitychange` | Dừng lượt chạy (nút, `Escape`, `P`, hay tab bị ẩn); chỉ chạy tiếp khi người học bấm **Chạy tiếp**. |
| Dừng chạy | `stopRun()` (`end: 'quit'`) | Kết thúc lượt chạy giữa chừng; là một lý do **Hết lượt**. |
| Màn hình hết lượt | `Run.end` khác `null` | Màn hình sau lượt chạy: tiêu đề *Về đích!* (đủ mốc; Thử thách hằng ngày: *Xong 20 câu*, pháo giấy từ 16 câu đúng, `DAILY_CHEER`), *Đạt*, *Trượt*, *Đình chỉ* hay *Đã dừng*; lý do, Điểm thi, điểm, kỷ lục, câu đúng, chuỗi dài nhất, **Vì sao trừ điểm?**, **Vì sao sai?**, món vừa mở. |
| Bản đồ tiếp | link `#/m/<id>/game/<bản đồ sau>` | Nút chính *Bản đồ tiếp: {tên}* ở màn hình hết lượt khi lượt vừa đủ mốc về đích: mở bản đồ sau (khi có và đang mở). |
| Giảm chuyển động | `prefers-reduced-motion` | Lựa chọn của máy: trò chơi bỏ hạt, rung, nhấp nháy (cả xi nhan), hiệu ứng lật, người và xe cắt ngang đứng yên; luật chấm không đổi. |
| Tiếng hiệu ứng | `createGameMusic().effect()` (`features/game/game-music.js`) | Tiếng ngắn tổng hợp bằng Web Audio khi đúng, sai, lỗi, lệnh xong sạch, lệnh tới (không có giọng đọc), còi, pha, lên mức, chuỗi, về đích, hết lượt. |
| Về trò chơi | link `#/m/<id>/play` | Link quay lại trang **Trò chơi** từ mọi trò chơi. |
| Nhạc nền | `createGameMusic()` (`features/game/game-music.js`), `bpmOf()` | Vòng nhạc 8-bit tự soạn, tổng hợp bằng Web Audio; nhanh dần theo mức. |
| Âm thanh | `lms:<id>:game` › `muted`, phím `M` | Công tắc nhạc và tiếng của mọi trò chơi ở module. |
| Lưu trò chơi | `lms:<id>:game`, `progress.game()` | Một khóa mỗi module giữ kỷ lục, bản đồ, thử thách, Gara và công tắc của mọi trò chơi; mỗi phần một khóa con; đi theo bản sao lưu ở **Cá nhân**. |
| Đường trường | `RuleSet.road`, `roadOf()`, `features/game/business/road-test.js` | Bài thi lái trên đường giao thông của một bộ luật (hạng B tới DE); trong Chạy Bằng Lái là phần lái giữa các cổng Đúng/Sai: lệnh của sát hạch viên, tình huống trên đường, lỗi, Điểm thi. |
| Điểm thi | `road.start`, `Drive.score` | Điểm của lượt lái đường trường: bắt đầu ở thang điểm (100; hạng E theo Thông tư 12: 20), trừ theo lỗi; dưới điểm đạt là trượt. Khác **Điểm** của trò chơi. |
| Lệnh của sát hạch viên | `road.commands`, `kind: 'command'` | Việc sát hạch viên bảo làm trên đường (xuất phát, tăng số, giảm số, vượt xe, chuyển làn, rẽ, dừng khi nguy hiểm, kết thúc), trong một khoảng mét. |
| Tình huống trên đường | `road.situations`, `kind: 'situation'` | Điều gặp trên đường phải xử lý: đèn tín hiệu, người đi bộ, đường nhánh ra đường chính, xe ngược chiều. Khác **Tình huống nguy hiểm** của sa hình. |
| Lỗi đường trường | `RoadFault` (`id`, `in`, `check`, `text`, `points`) | Một dòng của bảng lỗi đường trường, nguyên văn, kèm lệnh hay tình huống nó thuộc về và điều trang chấm. |
| Nguyên nhân | `cause`, `causeOf()` | Lời dễ hiểu của trò chơi cho một lỗi đã trừ (*Vượt đèn đỏ*, *Đổi làn không xi nhan*), hiện cạnh chữ nguyên văn của lỗi. |
| Tình huống bất ngờ | `surprise`, `SURPRISE_LEAD` | Người đi bộ, đường nhánh hay xe ngược chiều hiện muộn (45 m trước vạch), không thấy trước. |
| Luật chơi | `.game-rules`, `rulesHtml()` | Khối gập ở màn hình bắt đầu: Điểm thi, khi nào hết lượt, câu Đúng/Sai, phím. |
| Nhật ký lỗi | `Drive.faults` (`id`, `text`, `cause`, `points`, `at`) | Các lỗi đã trừ trong lượt lái, theo thứ tự, kèm mét trên đường; nguồn của **Vì sao trừ điểm?**. |
| Luật trò chơi | `GAME_ROAD`, `gameRoad()`, `THEORY_TEXT`, hằng của `road-test.js` | Điều trò chơi tự đặt khi văn bản không có (khoảng mét, tốc độ, đường của hạng A1, A, B1, lệnh vượt xe và chuyển làn khi bộ luật không có, trừ điểm khi trả lời sai); tới người học luôn kèm *(luật trò chơi)*. |
| Số hợp tốc độ | `gearAdvice()`, `GEAR_SLACK`, `check: 'gearSpeed'` | Số sàn mà tốc độ cách tốc độ của số không quá 10 km/h; lệch thì bảng đồng hồ hiện ↑ hay ↓ và mỗi 3 giây trừ Điểm thi (luật trò chơi). |
| Loại xe | `vehicleOf()` (`motorbike`, `car`, `truck`, `bus`, `trailer`) | Xe của hạng trong trò chơi, theo nhóm ở `classes.json`: xe máy, ô tô con, xe tải, xe khách, xe kéo rơ moóc; mọi loại trừ xe máy có số. |
| Mẫu xe | `MODELS`, `catalogue(vehicle)` | Món **Xe** ở Gara của loại xe không phải xe máy (ô tô con: Sedan, Hatchback, SUV…). |
| Lượt lái | `Run.drive`, `startDrive()` (`practice`, `length`), `Drive.closed` | Phần lái của một lượt chạy: xe, kế hoạch lệnh và tình huống, Điểm thi, nhật ký lỗi; luyện tập (Thử thách hằng ngày) không hết sớm. |
| Lệnh xong sạch | `Drive.closed[].clean`, `EVENT_POINTS` | Một lệnh hay tình huống xong mà không có lỗi nào trong lúc nó diễn ra và đã làm điều bong bóng nhắc (`reacted()`): +50 điểm trò chơi. |
| Bong bóng lệnh | `#game-cmd`, `bubbleHtml()` (`features/game/game-drive.js`) | Bong bóng lời trên vùng chơi: lệnh đang diễn ra (hay tình huống), tên nguyên văn, hướng, số mét còn lại, lần đầu thêm **hướng dẫn**. |
| Hướng dẫn | `tipOf()` | Dòng ngắn trong bong bóng lệnh hai lần đầu (`TIP_TIMES`) một loại lệnh, tình huống tới trong lần mở trang: làm bằng nút nào (*Bấm Số + trong 100 m: xe nhanh thêm.*). |
| Giọng đọc | `speak()`, `speechSynthesis` | Lệnh và tình huống đọc to bằng giọng tiếng Việt của máy; không có giọng thì tiếng chuông. |
| Bảng đồng hồ | `#game-dash` | Hàng dưới vùng chơi: xi nhan hai bên, km/h, số (N, 1–5, P, D), quãng đường (m). |
| Thanh điều khiển | `.game-controls`, `data-act` | Năm nút ghim dưới vùng chơi: xi nhan trái, Số −, Phanh (giữ), Số +, xi nhan phải (xe máy: Chậm, Nhanh). |
| Nút lúc cần | `#game-context`, `contextOf()` | Nút chỉ hiện khi lệnh, tình huống cần: Thắt dây, Phanh tay, Đèn khẩn cấp, Đặt biển cảnh báo, Còi, Pha, Sang làn trái, Sang làn phải. |
| Làn cổng | `Run.lane` (`null` chưa chọn, 0 Đúng, 1 Sai) | Nửa cổng đang chọn ở câu đang đọc, tách với làn của xe; mỗi câu bắt đầu **chưa chọn**; `←` Đúng, `→` Sai. |
| Chưa trả lời | `Run.last.said` `null`, `Run.last.truth` | Câu hết giờ đọc mà chưa chọn làn cổng: tính như câu sai (*✕ Hết giờ, …*), không lưu lần luyện. |
| Lệnh kết thúc báo trước | `FINISH_PREVIEW`, `previewOf()`, `previewHtml()` | Bong bóng *Sát hạch viên · sắp tới* **Kết thúc** 50 m trước lệnh (luật trò chơi), để kịp bật xi nhan phải. |
| Điểm cao nhất | `.game-record` | Chữ của ô kỷ lục khi lượt trượt hay đình chỉ mà vẫn vượt kỷ lục: *✓ Điểm cao nhất* thay *✓ Kỷ lục mới*. |
| Vì sao trừ điểm? | `#game-faults`, `faultsHtml()` | Danh sách lỗi của lượt lái ở màn hình hết lượt: số điểm hay *Đình chỉ*, chữ nguyên văn, mét, nguồn. |
| Kịch bản mockup | `?scenario=` | Trạng thái dựng sẵn của mockup để xem và chụp màn hình. |

## Thuật ngữ đã bỏ

Từ đã rời bộ từ vựng. `check` giữ chúng khỏi `src/` và `docs/mockup/`.

| Thuật ngữ đã bỏ | Dùng thay |
|---|---|
| Hỏi bạn câu này | Chép link câu |
| Hạng B số sàn | Hạng B (lý thuyết chung cho số sàn và số tự động) |
| Thi sa hình tự động | Thẻ bài, Diễn tập |
| Xem thi sa hình tự động | Diễn tập |
| Bước mẫu | Bước |
| Điểm chuẩn | Mốc căn |
| Thẻ hướng dẫn bài | Thẻ bài |
| Vào hạng B | (cả thẻ module là link) |
| Cổng đáp án | Cổng Đúng/Sai |
| Ghép biển báo | (đã bỏ, [0023](decisions/0023-it-game-ma-chat.md)) Chạy Bằng Lái, bản đồ Đại lộ biển báo |
| Sa hình mini | (đã bỏ, [0023](decisions/0023-it-game-ma-chat.md)) Thẻ bài, Diễn tập |
| Nón giao thông | (đã bỏ cùng ổ gà và can xăng của Chạy Bằng Lái; *ổ gà*, *vật trên đường* vẫn có trong lời vui và câu hỏi nguyên văn nên không cấm) Tình huống trên đường |
| Mất mũ | (đã bỏ) Điểm thi, lỗi biển báo |
| Đáp án trên bảng | (đã bỏ, [0031](decisions/0031-cau-bien-bao-tu-soan.md)) Câu biển báo |
| Đáp án gộp | (đã bỏ, [0031](decisions/0031-cau-bien-bao-tu-soan.md)) Câu biển báo |
| Hết mũ bảo hiểm | (đã bỏ) Trượt, Đình chỉ |
| Cặp biển báo | (đã bỏ cùng Ghép biển báo) |
| Thanh hỏi ý quảng cáo | Hộp hỏi ý ([0029](decisions/0029-google-analytics-co-hoi-y.md)) |
| Đồng ý quảng cáo phù hợp với tôi | Chấp nhận, Quảng cáo phù hợp với tôi |
| Chỉ quảng cáo thông thường | Quản lý cài đặt (bỏ tích Quảng cáo phù hợp với tôi) |
| Không hiện quảng cáo | Từ chối, Quản lý cài đặt (bỏ tích Quảng cáo của Google) |
| Cài đặt quảng cáo | Cài đặt quyền riêng tư |
| Thanh hỏi ý | Hộp hỏi ý (hộp thoại chặn, [0029](decisions/0029-google-analytics-co-hoi-y.md)) |
