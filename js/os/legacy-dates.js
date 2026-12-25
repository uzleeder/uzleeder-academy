/* ==========================================================================
   OS.legacyDates — eski sana manbalarini OS.CFG ga bog'laydi
   Re-bases the legacy date sources onto the central calendar
   --------------------------------------------------------------------------
   Audit §9 A6: sanalar to'rtta faylda takrorlangan edi — data/mission.js,
   data/english.js, data/phases.js, data/habit.js. Yangi sahifalar OS.CFG dan
   o'qiydi, eski sahifalar esa o'z nusxasidan. Missiya 2026-12-25 da qayta
   boshlangach, ikkisi bir-biriga zid bo'lib qoldi: Boshqaruv markazi "1-kun"
   deydi, eski boshqaruv paneli esa "62-kun".

   Shu fayl shu ziddiyatni yopadi. U MA'LUMOTNI o'zgartirmaydi — darslar,
   mashqlar, savollar tegilmaydi. Faqat SANALAR va ulardan kelib chiqadigan
   kun hisobi OS.CFG dan qayta yoziladi.

   Yuklanish tartibi muhim: js/data/*.js → js/os/config.js → SHU FAYL.
   Shuning uchun u global obyektlar tayyor bo'lgandan keyin ishlaydi.

   HALOL CHEGARA: ingliz tili kursida 144 kunlik material bor va avvalgi
   kalendarda 108 kuni rejalashtirilgan edi. Qayta boshlangan missiya 56 kun.
   Bu yerda material QISQARTIRILMAYDI va kun soni O'YLAB TOPILMAYDI — reja
   oynasi qancha bo'lsa, shuncha ko'rsatiladi. Qaysi darslar tashlab
   ketilishini o'quvchi o'zi hal qiladi (Missiya rejasi > Bosqichlar).
   ========================================================================== */
(function () {
  'use strict';

  var OS = window.OS = window.OS || {};
  if (!OS.CFG || !OS.cal) return;

  var C = OS.CFG, cal = OS.cal;
  var START = C.mission.start;
  var END = C.mission.end;
  var EXAM = C.mission.exam;
  var DAYS = cal.totalDays();

  var applied = [];

  /* --- 1. Kunlik jadval oynasi (HABIT) --------------------------------
     Shablon hafta kuniga bog'langan, sanaga emas — shuning uchun oynani
     surish jadvalni buzmaydi, faqat qaysi kunlar tekshirilishini aytadi. */
  if (window.HABIT && HABIT.meta) {
    HABIT.meta.from = START;
    HABIT.meta.official = START;
    HABIT.meta.to = END;
    applied.push('HABIT');
  }

  /* --- 2. IELTS Mission dvigateli -------------------------------------- */
  if (window.MISSION_CFG) {
    MISSION_CFG.start = START;
    MISSION_CFG.finalReview = END;
    MISSION_CFG.days = DAYS;
    MISSION_CFG.exam = EXAM;
    MISSION_CFG.weeks = Math.ceil(DAYS / 7);
    /* Maqsad ham markazdan: avval bu yerda 8.0 turardi, brief esa 7.5 */
    MISSION_CFG.target = C.target.overall;
    /* Mock kunlari oyna ichida qolgani: tashqaridagilari tushib qoladi */
    if (Array.isArray(MISSION_CFG.mockDays)) {
      MISSION_CFG.mockDays = MISSION_CFG.mockDays.filter(function (d) {
        return d >= START && d <= END;
      });
    }
    applied.push('MISSION_CFG');
  }

  /* --- 3. Ingliz tili kursi -------------------------------------------- */
  if (window.ENGLISH && ENGLISH.meta) {
    var m = ENGLISH.meta;
    m.start = START;
    /* 1-kun — boshlanish kunining ertasi bo'lgan dushanba yoki boshlanish
       kunining o'zi: oyna qisqa bo'lgani uchun kun yo'qotmaymiz.        */
    m.week1 = START;
    m.days = DAYS;
    m.weeks = Math.ceil(DAYS / 7);
    m.bufferTo = END;
    m.exam = EXAM;
    m.target = C.target.overall;
    applied.push('ENGLISH');
  }

  /* --- 4. Bosqichlar (eski yo'l xaritasi) ------------------------------ */
  if (window.PHASES && PHASES.meta) {
    PHASES.meta.from = START;
    PHASES.meta.to = END;
    PHASES.meta.exam = EXAM;
    if (PHASES.meta.sprint) {
      PHASES.meta.sprint.from = cal.addDays(END, 1);
      PHASES.meta.sprint.to = EXAM;
    }
    /* Bosqich oraliqlarini yangi oynaga teng bo'lib taqsimlaymiz. Nomlari
       va mazmuni tegilmaydi — faqat sanalari.                            */
    if (Array.isArray(PHASES.list) && PHASES.list.length) {
      var n = PHASES.list.length;
      var per = Math.floor(DAYS / n);
      var cur = START;
      PHASES.list.forEach(function (p, i) {
        p.from = cur;
        p.to = (i === n - 1) ? END : cal.addDays(cur, per - 1);
        cur = cal.addDays(p.to, 1);
      });
      applied.push('PHASES.list(' + n + ')');
    }
    applied.push('PHASES');
  }

  OS.legacyDates = {
    start: START, end: END, exam: EXAM, days: DAYS,
    applied: applied,
    /* Material oynaga sig'adimi — halol hisob, taxmin emas */
    englishFit: (function () {
      var entries = 0;
      ['ENG_DAYS_1', 'ENG_DAYS_2', 'ENG_DAYS_3', 'ENG_DAYS_4', 'ENG_DAYS_5', 'ENG_DAYS_6']
        .forEach(function (k) { if (Array.isArray(window[k])) entries += window[k].length; });
      return { material: entries, window: DAYS, fits: entries <= DAYS };
    })()
  };
})();
