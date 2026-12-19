import { questionOf } from '../../core/business/exam.js';
import { esc } from '../../core/presentation/format.js';
import { $, announce, copyLink, linkQuery, openDialog, plainKey, route, sendLink, toast } from '../../core/presentation/dom.js';
import { theoryTrail, trail } from '../../core/presentation/views.js';
import { startExam } from '../exam/index.js';
import { readDuel, withNick } from './business/challenge.js';
import { askLink, askView, challengeDialog, duelView, pageLink, shareText } from './friend-page.js';

/** Câu bạn gửi: the answer is kept as a luyện lại, then the way on gets the focus. */
function askPick({ ui, progress, render }, m, id, choice) {
  const outcome = progress.practise(m, id, choice);
  if (!outcome) return;
  ui.asked = { id, chosen: choice };
  render();
  $('h-ask-next').focus();
  announce(outcome.right ? 'Đúng' : `Sai, đáp án đúng là ${questionOf(m, id).answer}`);
}

function revealAsked({ ui, render }, m, id) {
  ui.asked = { id, chosen: null };
  render();
  $('h-ask-next').focus();
  announce(`Đáp án đúng là ${questionOf(m, ui.asked.id).answer}`);
}

/** Gửi link of the Thách bạn dialog: keep the name, then send the link with it. */
function sendChallenge({ progress, module }, event) {
  event.preventDefault();
  const m = module();
  const nick = progress.nick($('nick').value);
  const { kind, query } = event.target.dataset;
  const full = withNick(query, nick);
  $('dlg').close();
  sendLink({ title: 'Ôn thi bằng lái', text: shareText(m, kind, full, nick), url: pageLink(`m/${m.id}/${kind}?${full}`) }, toast);
}

/** Học chung, chơi chung: Câu bạn gửi `#/m/<id>/q/<id câu>`, Thi cùng đề `#/m/<id>/duel?…`, and Chép link, Thách bạn on any page. */
export default {
  routes: ['m/q', 'm/duel'],
  css: new URL('style.css', import.meta.url).href,
  ui: () => ({ asked: null }),
  crumbs: (ctx, m, [, , page, arg]) => (page === 'q' ? trail(m, `Câu ${esc(arg ?? '')}`) : theoryTrail(m, 'Thi cùng đề')),
  view: ({ ctx }, m, [, , page, arg]) => (page === 'q' ? askView(ctx, m, arg) : duelView(ctx, m, readDuel(m, linkQuery()))),
  onClick(app, t) {
    const m = app.module();
    if (t.dataset.askFriend) copyLink(askLink(m, t.dataset.askFriend), toast);
    else if (t.dataset.asked) askPick(app, m, Number(t.dataset.asked), Number(t.dataset.n));
    else if (t.dataset.revealAsked) revealAsked(app, m, Number(t.dataset.revealAsked));
    else if (t.dataset.challenge) openDialog(challengeDialog(m, t.dataset.challenge, t.dataset.query, app.progress.nick()), 'nick', 'challenge');
    else if (t.id === 'challenge-start') { const duel = readDuel(m, linkQuery()); if (duel) startExam(app, m, duel); }
    else return false;
    return true;
  },
  onSubmit(app, t, event) {
    if (t.id !== 'challenge-form') return false;
    sendChallenge(app, event);
    return true;
  },
  onKey({ module }, event) {
    if (!module() || !plainKey(event) || route()[2] !== 'q') return;
    document.querySelector(`[data-asked][data-n="${CSS.escape(event.key)}"]`)?.click();
  },
};
