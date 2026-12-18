// Demo chat: answers built from the agent's real simulated state (task, progress, queue, bugs).
// A real adapter would send the question to a model instead.
import type { OfficeSnapshot } from '../adapter';
import type { AgentId, Lang, Task } from '../types';
import { PROFILES, STATUS_LABEL } from '../agents';

export type ChatAction = { type: 'assign'; title: string } | { type: 'pause' } | { type: 'resume' };
export interface Reply { text: string; action?: ChatAction }

const UZ_HINTS = /\b(salom|assalom|nima|qanday|qachon|qancha|necha|hozir|muammo|xato|yordam|rahmat|qil|kim|bor|yo['‘’]q|men|sen|siz|ish|vazifa|keyin|tayyor|davom|to['‘’]xta)\w*/i;
const TR_HINTS = /[çğıöşü]/i;
// Distinctively Turkish words only: short Latin tokens shared with English ("is", "var", "ben", "sen")
// must not flip an English question to Turkish.
const TR_WORDS = /\b(merhaba|selam|nasıl|nasil|neden|niçin|nicin|ne zaman|ne kadar|şimdi|simdi|sorun|hata|yardım|yardim|teşekkür|tesekkur|sağol|sagol|görev|gorev|tamam|devam|dur|bekle|durum|ilerleme|bitir|takım|takim|yapıyorsun|yapiyorsun|neler|hangi|bitti|değil|degil|mısın|misin|muyum|lütfen|lutfen)\b/i;

export const detectLang = (text: string, fallback: Lang): Lang => {
  if (TR_HINTS.test(text) || TR_WORDS.test(text)) return 'tr';
  if (UZ_HINTS.test(text) || /[og]['‘’]/i.test(text)) return 'uz';
  return /[a-z]/i.test(text) ? 'en' : fallback;
};

const INTENTS: [string, RegExp][] = [
  ['assign', /^(task|vazifa|new task|yangi vazifa|görev|gorev)\s*[:\-]\s*(.+)$/i],
  ['pause', /\b(pause|stop|to['‘’]xta|dur|bekle)\b/i],
  ['resume', /\b(resume|continue|davom|devam)\w*/i],
  ['problem', /\b(problem|issue|bug|error|blocker|stuck|muammo|xato|xatolik|qiyin|to['‘’]siq|sorun|hata)\w*/i],
  ['progress', /\b(progress|percent|how far|how much|done yet|qancha|necha|foiz|tayyor|ilerleme|yüzde|yuzde)\w*/i],
  ['eta', /\b(when|eta|how long|finish|qachon|vaqt|tugat|ne zaman|ne kadar sürer|sure)\w*/i],
  ['next', /\b(next|after that|keyin|navbat|sıradaki|siradaki|sonraki)\w*/i],
  ['team', /\b(team|who|colleague|jamoa|kim|takım|takim|ekip)\w*/i],
  ['done', /\b(finished|completed|results?|did you do|bajar|natija|qilding|bitti|tamamlandı|tamamlandi|sonuç|sonuc)\w*/i],
  ['doing', /\b(doing|working on|status|up to|nima qil|nima ish|hozir|holat|band|ne yapıyorsun|ne yapiyorsun|durum|üzerinde|uzerinde)\w*/i],
  ['help', /\b(help|what can you|yordam|nima qila olasan|yardım|yardim|ne yapabilir)\w*/i],
  ['thanks', /\b(thanks|thank you|rahmat|raxmat|tashakkur|teşekkür|tesekkur|sağol|sagol)\w*/i],
  ['greet', /\b(hi|hello|hey|salom|assalom|merhaba|selam)\w*/i],
];

export function replyTo(id: AgentId, raw: string, lang: Lang, s: OfficeSnapshot, tasks: Task[]): Reply {
  const text = raw.trim();
  const uz = lang === 'uz';
  // Turkish when asked for it; otherwise the demo falls back to plain English.
  const L = (en: string, uzText: string, tr: string) => (lang === 'tr' ? tr : uz ? uzText : en);
  const me = s.agents[id];
  const name = PROFILES[id].name;
  const mine = tasks.filter((t) => t.assignee === id);
  const current = mine.find((t) => t.id === me.currentTaskId);
  const queued = mine.filter((t) => t.status === 'queued');
  const done = mine.filter((t) => t.status === 'completed');
  const openBug = tasks.find((t) => t.source === 'qa' && t.status !== 'completed');
  const pct = current ? Math.round(current.progress) : 0;
  const etaSec = current ? Math.max(5, Math.round(((100 - current.progress) / 100) * current.effort * 1.1)) : 0;
  const intent = INTENTS.find(([, re]) => re.test(text))?.[0] ?? 'default';

  if (intent === 'assign') {
    const title = text.match(INTENTS[0][1])![2].trim();
    return { text: L(`Got it: "${title}". It's in my queue.`, `Qabul qildim: "${title}". Navbatimga qo‘shdim.`, `Anlaşıldı: "${title}". Sırama ekledim.`), action: { type: 'assign', title } };
  }
  if (intent === 'pause') return { text: L('Okay, pausing now.', 'Mayli, to‘xtayman.', 'Tamam, duruyorum.'), action: { type: 'pause' } };
  if (intent === 'resume') return { text: L('Back to work.', 'Ishga qaytdim.', 'İşe döndüm.'), action: { type: 'resume' } };

  if (me.status === 'paused' && intent !== 'thanks' && intent !== 'greet') {
    return {
      text: L(
        "I'm paused right now. Say \"resume\" and I'll continue.",
        'Hozir pauzadaman. "Davom et" desangiz, ishni davom ettiraman.',
        'Şu an durduruldum. "Devam" dersen işi sürdürürüm.',
      ),
    };
  }

  switch (intent) {
    case 'greet':
      return {
        text: L(
          `Hi! I'm ${name}, the ${PROFILES[id].role}. ${current ? `I'm working on "${current.title}".` : "I'm free right now."}`,
          `Salom! Men ${name}, ${PROFILES[id].role}. ${current ? `Hozir "${current.title}" ustida ishlayapman.` : 'Hozir bo‘shman.'}`,
          `Merhaba! Ben ${name}, ${PROFILES[id].role}. ${current ? `Şu an "${current.title}" üzerinde çalışıyorum.` : 'Şu an boştayım.'}`,
        ),
      };
    case 'doing':
      if (me.place === 'meeting') {
        return { text: L("We're in the meeting room, going through the plan.", 'Hozir meeting room’damiz, rejani muhokama qilyapmiz.', 'Toplantı odasındayız, planı gözden geçiriyoruz.') };
      }
      if (me.place === 'coffee') {
        return { text: L("I'm on a coffee break, back at my desk in a minute.", 'Kofe-breykdaman, bir daqiqada stolimga qaytaman.', 'Kahve molasındayım, bir dakikaya masama dönerim.') };
      }
      if (me.place === 'security') {
        return {
          text: L(
            "I'm in Cyber Security, looking at the threat map. Back at my desk soon.",
            'Kiberxavfsizlik bo‘limidaman, tahdidlar xaritasini ko‘ryapman. Tez orada stolimga qaytaman.',
            'Siber güvenlikteyim, tehdit haritasına bakıyorum. Birazdan masama dönerim.',
          ),
        };
      }
      if (current) {
        return {
          text: L(
            `I'm working on "${current.title}". About ${pct}% done.`,
            `Men hozir "${current.title}" ustida ishlayapman. Taxminan ${pct}% tayyor.`,
            `"${current.title}" üzerinde çalışıyorum. Yaklaşık %${pct} bitti.`,
          ),
        };
      }
      return {
        text: L(
          `No active task (${STATUS_LABEL[me.status]}). ${queued.length ? `${queued.length} task(s) queued, waiting for the previous step.` : 'Give me a task and I start right away.'}`,
          `Hozir vazifam yo‘q (${STATUS_LABEL[me.status]}). ${queued.length ? `Navbatda ${queued.length} ta vazifa bor, oldingi bosqich tugashini kutyapman.` : 'Yangi vazifa bersangiz, darrov boshlayman.'}`,
          `Aktif görevim yok (${STATUS_LABEL[me.status]}). ${queued.length ? `Sırada ${queued.length} görev var, önceki adımın bitmesini bekliyorum.` : 'Görev verirsen hemen başlarım.'}`,
        ),
      };
    case 'progress':
      if (current) {
        return {
          text: L(
            `"${current.title}" is ${pct}% done. Finished so far: ${done.length}.`,
            `"${current.title}" — ${pct}% tayyor. Jami bajarganlarim: ${done.length} ta.`,
            `"${current.title}" %${pct} tamam. Şu ana kadar bitirdiklerim: ${done.length}.`,
          ),
        };
      }
      return {
        text: L(
          `No active task. Finished so far: ${done.length}.`,
          `Hozir faol vazifa yo‘q. Bajarganlarim: ${done.length} ta.`,
          `Aktif görev yok. Şu ana kadar bitirdiklerim: ${done.length}.`,
        ),
      };
    case 'problem':
      if (id === 'developer' && openBug) {
        return {
          text: L(
            `Yes, QA found a bug: ${openBug.title.replace(/^Fix: /, '')}. ${openBug.status === 'running' ? "I'm fixing it now." : "It's next in my queue."}`,
            `Ha, QA xatolik topdi: ${openBug.title.replace(/^Tuzatish: /, '')}. ${openBug.status === 'running' ? 'Hozir tuzatyapman.' : 'Navbatdagi ish shu.'}`,
            `Evet, test bir hata buldu: ${openBug.title.replace(/^(Fix|Düzeltme): /, '')}. ${openBug.status === 'running' ? 'Şimdi düzeltiyorum.' : 'Sıradaki işim bu.'}`,
          ),
        };
      }
      if (id === 'qa' && openBug) {
        return { text: L('One open bug, the developer is fixing it. I\'ll re-test after.', 'Bitta ochiq xatolik bor, Developer tuzatyapti. Keyin qayta test qilaman.', 'Açık bir hata var, geliştirici düzeltiyor. Sonra tekrar test edeceğim.') };
      }
      if (me.status === 'error') {
        return { text: L("Yes, I'm on an error right now, fixing it shortly.", 'Ha, hozir xatolik ustidaman, tez orada tuzataman.', 'Evet, şu an bir hatayla uğraşıyorum, hemen düzelteceğim.') };
      }
      if (!current && queued.length) {
        return { text: L('No real problem, just waiting for the previous step.', 'Katta muammo yo‘q, faqat oldingi bosqichni kutyapman.', 'Ciddi bir sorun yok, sadece önceki adımı bekliyorum.') };
      }
      return { text: L('No problems so far, everything is on track.', 'Hozircha muammo yo‘q, hammasi rejadagidek.', 'Şimdilik sorun yok, her şey plandaki gibi.') };
    case 'eta':
      if (current) {
        return {
          text: L(
            `I'm ${pct}% in, ${etaSec < 25 ? 'wrapping up shortly' : 'should be done in a bit'}.`,
            `${pct}% bo‘ldi, ${etaSec < 25 ? 'tez orada' : 'birozdan keyin'} tugataman.`,
            `%${pct} bitti, ${etaSec < 25 ? 'az sonra bitiriyorum' : 'kısa süre içinde biter'}.`,
          ),
        };
      }
      return { text: L('No active task right now.', 'Hozir faol vazifa yo‘q.', 'Şu an aktif görev yok.') };
    case 'next':
      if (queued.length) {
        return { text: L(`Next up: "${queued[0].title}".`, `Keyingisi: "${queued[0].title}".`, `Sıradaki: "${queued[0].title}".`) };
      }
      return { text: L('Nothing else in my queue.', 'Navbatimda boshqa vazifa yo‘q.', 'Sıramda başka görev yok.') };
    case 'done':
      if (done.length) {
        return {
          text: L('Done so far: ', 'Bajarganlarim: ', 'Bitirdiklerim: ') + done.slice(-3).map((t) => `"${t.title}"`).join(', ') + '.',
        };
      }
      return { text: L("I haven't finished a task yet.", 'Hali yakunlangan vazifam yo‘q.', 'Henüz bitirdiğim bir görev yok.') };
    case 'team':
      return {
        text: L('Team: ', 'Jamoa: ', 'Ekip: ') + Object.values(PROFILES).map((p) => `${p.name} (${p.role.replace(' Agent', '')})`).join(', ') + '.',
      };
    case 'help':
      return {
        text: L(
          'Ask me about status, progress, problems or my next task. Give a task with "task: ...". "Pause" and "resume" work too.',
          'Mendan holat, progress, muammolar yoki keyingi vazifa haqida so‘rang. Vazifa berish: "vazifa: ...". "To‘xta" / "davom et" ham ishlaydi.',
          'Bana durumu, ilerlemeyi, sorunları veya sıradaki görevi sorabilirsin. Görev vermek için "görev: ...". "Dur" ve "devam" da çalışır.',
        ),
      };
    case 'thanks':
      return { text: L("Anytime! I'm right here if you need me.", 'Arzimaydi! Yana savol bo‘lsa, shu yerdaman.', 'Ne demek! Bir şey olursa buradayım.') };
    default:
      return {
        text: L(
          `Understood. ${current ? `I'm on "${current.title}" (${pct}%).` : "I'm free right now."} Ask me about status, problems or my next task for details.`,
          `Tushunarli. ${current ? `Hozir "${current.title}" ustida ishlayapman (${pct}%).` : 'Hozir bo‘shman.'} Aniqroq so‘rasangiz — holat, muammo yoki keyingi vazifa — batafsil aytaman.`,
          `Anlaşıldı. ${current ? `"${current.title}" üzerindeyim (%${pct}).` : 'Şu an boştayım.'} Durum, sorun veya sıradaki görev için sorarsan ayrıntı veririm.`,
        ),
      };
  }
}
