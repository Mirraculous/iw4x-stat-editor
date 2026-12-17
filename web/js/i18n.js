/* IW4X .stat editor — localization (i18n).
 * Languages: English (default) and Russian. The choice is stored in
 * localStorage (key «iw4x.lang»). The module assigns globalThis.IW4X_I18N.
 *
 * This file is the SINGLE SOURCE of every human-readable string shown by
 * the UI (both languages): interface labels (DICT), localized descriptions
 * of defmeta.js data (DM_EN / DM_RU), category names (CATS) and challenge
 * group names (CH_GROUPS). All other sources stay language-neutral.
 *
 * API:
 *   IW4X_I18N.t(key, params)   — string in the current language; {x} filled
 *                                from params
 *   IW4X_I18N.lang()           — current language code ("en" | "ru")
 *   IW4X_I18N.setLang(l)       — switch language (persists, notifies)
 *   IW4X_I18N.onChange(cb)     — subscribe to language changes
 *   IW4X_I18N.cat(cat)         — defmeta category name in the current language
 *   IW4X_I18N.grp(id)          — challenge group name by id
 *   IW4X_I18N.dmText(kind, key) — { text, note } localized description/note
 *                                 of a defmeta entry
 *                                 (kind: "fields"|"structs"|"enums"|"iarrays"|"ears")
 *
 * Static markup (index.html) is tagged with attributes:
 *   data-i18n="key"        — textContent
 *   data-i18n-html="key"   — innerHTML (value may contain <code>/<span>)
 *   data-i18n-ph="key"     — placeholder
 *   data-i18n-title="key"  — title (tooltip)
 */
"use strict";

(function () {
  var LS_KEY = "iw4x.lang";
  var DEFAULT_LANG = "en";

  // ---- UI dictionaries -------------------------------------------------------
  // Each key: { en: "...", ru: "..." }. Placeholders — {name}.
  var DICT = {
    // --- index.html static markup ---
    docTitle: { en: "iw4x.stat editor", ru: "редактор iw4x.stat" },
    appTitle: { en: "iw4x.stat editor", ru: "редактор iw4x.stat" },
    subtitle: {
      en: 'Decrypt, edit and re-encrypt the multiplayer profile <code>iw4x.stat</code>. ' +
        "The file is processed entirely in your browser and never uploaded anywhere.",
      ru: "Дешифровка, редактирование и повторное шифрование мультиплеерного профиля " +
        "<code>iw4x.stat</code>. Файл обрабатывается полностью в браузере и никуда не отправляется."
    },
    dropBig: {
      en: 'Drop <code>iw4x.stat</code> file here',
      ru: "Перетащите файл <code>iw4x.stat</code> сюда"
    },
    dropHint: { en: "or click to choose a file", ru: "или нажмите, чтобы выбрать" },
    langLabel: { en: "Language", ru: "Язык" },

    // --- tabs and blocks ---
    tabMain: { en: "Main", ru: "Основное" },
    tabAdditional: { en: "Additional Stats", ru: "Доп. статистика" },
    tabDict: { en: "Field dictionary", ru: "Словарь полей" },

    intBlockTitle: {
      en: "Main stats — int32[31] @ 2056…2179",
      ru: "Основные статистики — int32[31] @ 2056…2179"
    },
    intBlockNote: {
      en: 'Only int stats with known names from <span class="mono">mp/playerdata.def</span> ' +
        '(v161) are shown; viewing is always as <span class="mono">int32</span>. Unsigned words ' +
        'are hidden — they are not named fields of the root list. Relations: ' +
        '<span class="mono">kdRatio</span> = kills/deaths × 1000, ' +
        '<span class="mono">winLossRatio</span> = wins/losses × 1000, ' +
        '<span class="mono">accuracy</span> = hits/totalShots × 10000.',
      ru: "Показаны только int-статистики с известными именами из " +
        '<span class="mono">mp/playerdata.def</span> (v161), просмотр всегда в ' +
        '<span class="mono">int32</span>. Неподписанные слова скрыты — это не именованные ' +
        "поля корневого списка. Отношения: <span class=\"mono\">kdRatio</span> = " +
        "kills/deaths × 1000, <span class=\"mono\">winLossRatio</span> = wins/losses × 1000, " +
        "<span class=\"mono\">accuracy</span> = hits/totalShots × 10000."
    },

    // --- accolade arrays (awards / bests) — Main tab ---
    awardsBlockTitle: {
      en: "Awards — i32[256] @ 8…1031",
      ru: "Награды (awards) — i32[256] @ 8…1031"
    },
    awardsBlockNote: {
      en: "How many times each accolade was earned — a lifetime counter per «accolades» " +
        'enum entry. Stored as <span class="mono">int32</span> even though the array lies in ' +
        "the byte-stats area. All accolades are shown; the checkbox hides the zero ones; " +
        "the search narrows by name, index or value.",
      ru: "Сколько раз засчитан каждый аколлад за всю карьеру — счётчик наград по элементам " +
        "enum «accolades». Хранится как <span class=\"mono\">int32</span>, хотя массив лежит в " +
        "байтовой области статистик. Показаны все аколлады; чекбокс скрывает нулевые; " +
        "поиск сужает по имени, индексу или значению."
    },
    bestsBlockTitle: {
      en: "Bests — i32[256] @ 1032…2055",
      ru: "Рекорды (bests) — i32[256] @ 1032…2055"
    },
    bestsBlockNote: {
      en: "Best single-match value per accolade: durations in milliseconds, ratios ×100 " +
        '(<span class="mono">25000</span> = 250.00), counts as-is; negative values are allowed ' +
        '(e.g. <span class="mono">leastavgalt</span>). Cells 242…255 (int stats 2000…2013) are ' +
        "unused.",
      ru: "Лучший результат за один матч по аколладу: время в миллисекундах, рейтинги ×100 " +
        "(<span class=\"mono\">25000</span> = 250.00), счётчики как есть; отрицательные значения " +
        "допустимы (например, <span class=\"mono\">leastavgalt</span>). Ячейки 242…255 " +
        "(int-статистики 2000…2013) не используются."
    },
    accSearchPh: {
      en: "Search accolade by name or index…",
      ru: "Поиск аколлада по имени или индексу…"
    },
    accHideZeros: { en: "hide zero values", ru: "скрыть нулевые значения" },
    accUnnamed: { en: "unnamed", ru: "без имени" },
    accCellTitle: {
      en: "#{name} — accolade #{idx}, i32 @ offset {off}",
      ru: "#{name} — аколлад #{idx}, i32 @ смещение {off}"
    },

    saveBtn: { en: "Download IW4x.stat", ru: "Скачать IW4x.stat" },
    resetBtn: { en: "Reset to original", ru: "Сбросить к оригиналу" },

    footer: {
      en: "Format: 8208 bytes = 16-byte header (digest) + 8192-byte payload. " +
        "Cipher — a two-layer XXTEA variant; payload integrity — CRC32, file integrity — a " +
        'custom MD5-like hash. Details in <code>docs/format.md</code>.',
      ru: "Формат: 8208 байт = 16-байтный заголовок (digest) + 8192-байтный payload. " +
        "Шифр — двухслойный вариант XXTEA; целостность payload — CRC32, файла — " +
        "кастомный MD5-подобный хэш. Подробности — <code>docs/format.md</code>."
    },

    // --- summary after file load ---
    sumVersion: { en: "playerdata version", ru: "Версия playerdata" },
    sumChecksum: { en: "Checksum (CRC32)", ru: "Checksum (CRC32)" },
    sumDigest: { en: "File digest", ru: "Digest файла" },
    sumSize: { en: "Size", ru: "Размер" },
    pillOk: { en: "ok", ru: "верен" },
    pillBad: { en: "bad", ru: "бит" },
    pillDigestOk: { en: "matches", ru: "совпадает" },
    pillDigestBad: { en: "mismatch", ru: "не совпадает" },
    sizeBytes: { en: "{n} bytes", ru: "{n} байт" },

    // --- dialogs / status ---
    alertFileSize: {
      en: "Expected a file of {size} bytes, got {got}.",
      ru: "Ожидался файл размером {size} байт, получен {got}."
    },
    alertDecrypt: { en: "Failed to decrypt file: {msg}", ru: "Не удалось дешифровать файл: {msg}" },
    alertRead: { en: "File read error.", ru: "Ошибка чтения файла." },
    alertEncrypt: { en: "Encryption error: {msg}", ru: "Ошибка шифрования: {msg}" },
    confirmIntegrity: {
      en: "Integrity not confirmed (digest={digest}, crc={crc}). Download anyway?",
      ru: "Целостность не подтвердилась (digest={digest}, crc={crc}). Всё равно скачать?"
    },
    statusNone: { en: "No changes.", ru: "Изменений нет." },
    statusChanged: { en: "Changed fields: {n}", ru: "Изменено полей: {n}" },
    statusDownloaded: { en: "File downloaded ({n} bytes).", ru: "Файл скачан ({n} байт)." },
    shownCount: { en: "shown: {n}", ru: "показано: {n}" },
    noMeta: { en: "Field metadata not loaded (defmeta.js).", ru: "Метаданные полей не загружены (defmeta.js)." },

    // --- named int stats ---
    intCellTitle: {
      en: "{name} — {desc} ({size} bytes, offset {off}, stat {idx})",
      ru: "{name} — {desc} ({size} байт, смещение {off}, stat {idx})"
    },

    // --- field dictionary ---
    dictIntro: {
      en: 'Field names and types are extracted from the compiled ' +
        '<span class="mono">mp/playerdata.def</span> (v161, IW4x patch file ' +
        '<span class="mono">zone/iw4x/x86/patch/iw4x_code_post_gfx_mp.ff</span>). ' +
        "Offsets are counted from the start of the structured data " +
        '(<span class="mono">payload[4:]</span>): &lt;2000 — byte area, ' +
        "≥2000 — int32 area. Entry → name matching is positional; verified by the " +
        "experience (2056) and prestige (2064) anchors.",
      ru: "Имена и типы полей извлечены из скомпилированного " +
        '<span class="mono">mp/playerdata.def</span> (v161, патч-файл IW4x ' +
        '<span class="mono">zone/iw4x/x86/patch/iw4x_code_post_gfx_mp.ff</span>). ' +
        "Смещения отсчитываются от начала структурированных данных " +
        "(<span class=\"mono\">payload[4:]</span>): &lt;2000 — байтовая область, " +
        "≥2000 — область int32. Сопоставление «запись → имя» позиционное; " +
        "проверено якорями experience (2056) и prestige (2064)."
    },
    dictThOff: { en: "offset", ru: "смещение" },
    dictThField: { en: "field", ru: "поле" },
    dictThType: { en: "type", ru: "тип" },
    dictThSize: { en: "size", ru: "размер" },
    dictThDesc: { en: "description", ru: "описание" },
    bytesUnit: { en: "B", ru: "Б" },
    dictNoteArrays: {
      en: 'Array size is the actual in-memory "footprint" (distance to the next field ' +
        'of the same area). Relations are stored as scaled integers: ' +
        '<span class="mono">kdRatio</span> = kills/deaths × 1000, ' +
        '<span class="mono">winLossRatio</span> = wins/losses × 1000, ' +
        '<span class="mono">accuracy</span> = hits/totalShots × 10000 (floored).',
      ru: "Размер массивов — фактический «отпечаток» в памяти " +
        "(расстояние до следующего поля той же области). Отношения хранятся как " +
        "масштабные целые: <span class=\"mono\">kdRatio</span> = kills/deaths × 1000, " +
        "<span class=\"mono\">winLossRatio</span> = wins/losses × 1000, " +
        "<span class=\"mono\">accuracy</span> = hits/totalShots × 10000 (вниз)."
    },
    dictIntStatsDesc: {
      en: "{n} named int32 stats — one group in the editor (the «Main stats» " +
        "block): {names}.",
      ru: "{n} именованных int32-статистик — одна группа в редакторе (блок " +
        "«Основные статистики»): {names}."
    },
    typeArrayInt32: { en: "array (int32)", ru: "массив (int32)" },
    dictSecStructs: { en: "Structures ({n})", ru: "Структуры ({n})" },
    dictThProps: { en: "props", ru: "свойств" },
    dictThPurpose: { en: "purpose", ru: "назначение" },
    dictThProperties: { en: "properties", ru: "свойства" },
    dictSecEnums: { en: "Enumerations ({n})", ru: "Перечисления ({n})" },
    dictEnumNote: {
      en: 'Names are in <span class="mono">value → name</span> order (σ⁻¹ permutation ' +
        'from the blob; verified on real profiles). The full list is in the collapsible ' +
        'blocks of the "Main" and "Additional Stats" tabs.',
      ru: "Имена в порядке <span class=\"mono\">значение → имя</span> (σ⁻¹-перестановка из blob; " +
        "проверено на реальных профилях). Полный список — в сворачиваемых блоках вкладок " +
        "«Основное» и «Доп. статистика»."
    },
    dictThEntries: { en: "entries", ru: "записей" },
    dictThValue: { en: "value", ru: "значение" },
    dictThNamesStart: { en: "names (start)", ru: "имена (начало)" },
    dictSecIArrays: { en: "Indexed arrays ({n})", ru: "Indexed-массивы ({n})" },
    dictThElem: { en: "element", ru: "элемент" },
    dictThElemSize: { en: "elem size", ru: "размер эл." },
    dictThUse: { en: "usage", ru: "использование" },
    dictSecEArrays: { en: "Enum arrays ({n})", ru: "Enum-массивы ({n})" },
    dictThEnum: { en: "enum", ru: "enum" },
    dictThElemType: { en: "elem type", ru: "тип эл." },
    dictSecNotes: {
      en: "Technical notes (editor blocks)",
      ru: "Технические примечания (блоки редактора)"
    },
    moreNames: { en: "… (+{n})", ru: "… (+{n})" },
    moreNamesTotal: { en: "… (+{n} total)", ru: "… (+{n} всего)" },
    enumQuoted: { en: 'enum "{name}"', ru: "enum «{name}»" },

    // --- round ---
    secRound: {
      en: "Round summary — D4 @ 2180…2307",
      ru: "Сводка за раунд — D4 @ 2180…2307"
    },
    secRoundNote: {
      en: "Layout verified against record bytes and profile data. byte20: bit 0 — win, bit 1 — loss.",
      ru: "Раскладка проверена байтами записей и данными профилей. byte20: бит 0 — победа, бит 1 — поражение."
    },
    lblKills: { en: "kills", ru: "kills — убийства" },
    lblKillStreak: { en: "killStreak", ru: "killStreak — серия убийств" },
    lblDeaths: { en: "deaths", ru: "deaths — смерти" },
    lblScore: { en: "score", ru: "score — очки" },
    lblTimePlayed: { en: "timePlayed (sec)", ru: "timePlayed — время (сек)" },
    lblTotalXp: { en: "totalXp", ru: "totalXp — всего опыта" },
    hintTotalXpOff: { en: "i32 @ offset 23 (unaligned)", ru: "i32 @ смещении 23 (невыровнено)" },
    lblScoreXp: { en: "scoreXp", ru: "scoreXp — опыт за очки" },
    lblChallengeXp: { en: "challengeXp", ru: "challengeXp — опыт за челленджи" },
    lblMatchXp: { en: "matchXp", ru: "matchXp — опыт за матч" },
    lblMiscXp: { en: "miscXp", ru: "miscXp — прочий опыт" },
    lblWin: { en: "win", ru: "win — победа" },
    lblLoss: { en: "loss", ru: "loss — поражение" },
    lblScoreboardType: { en: "scoreboardType", ru: "scoreboardType — тип табло" },
    lblAwardCount: { en: "awardCount (u8)", ru: "awardCount — счётчик наград (u8)" },
    hintAwardCount: { en: "semantics unclear", ru: "семантика не ясна" },
    secAwards: {
      en: "Round awards — D3[5] @ 2224…2253",
      ru: "Награды за раунд — D3[5] @ 2224…2253"
    },
    secAwardsNote: {
      en: "value — the main value (observations: mvp/punisher = kills), extra — the second field " +
        "(mvp = deaths, punisher = killStreak). Per def, value is i32; data shows 2×u16.",
      ru: "value — основное значение (наблюдения: mvp/punisher = убийства), доп. — второе поле " +
        "(mvp = смерти, punisher = killStreak). По def value — i32; данные показывают 2×u16."
    },
    lblAwardN: { en: "Award {n}", ru: "Награда {n}" },
    lblExtraN: { en: "extra {n}", ru: "доп. {n}" },

    // --- classes ---
    secClasses: {
      en: "Custom classes — D2[15] @ 3003…3962",
      ru: "Пользовательские классы — D2[15] @ 3003…3962"
    },
    secClassesNote: {
      en: "Each class collapses (click the header); the header shows the class name and the " +
        "\"in use\" mark. Layout confirmed by data.",
      ru: "Каждый класс сворачивается (клик по заголовку); в заголовке — имя класса и отметка " +
        "«в использовании». Раскладка подтверждена данными."
    },
    clsTitle: { en: "Class {n}", ru: "Класс {n}" },
    inUseMark: { en: "• in use", ru: "• в использовании" },
    lblClassName: { en: "name", ru: "name — имя класса" },
    hintClassName: { en: "up to 21 chars, Latin/ASCII", ru: "до 21 символа, латиница/ASCII" },
    lblWeaponN: { en: "Weapon {n}", ru: "Оружие {n}" },
    lblAttachmentN: { en: "Attachment {n}", ru: "Обвес {n}" },
    lblCamoN: { en: "Camo {n}", ru: "Camo {n}" },
    lblPerkN: { en: "Perk {n}", ru: "Перк {n}" },
    lblSpecialGrenade: { en: "specialGrenade", ru: "specialGrenade — спец. граната" },

    // --- challenges ---
    secCh: {
      en: "Challenges — u8[512] + i32[512] @ 3963…6522",
      ru: "Челленджи — u8[512] + i32[512] @ 3963…6522"
    },
    secChNote: {
      en: "Names come from the \"challenges\" enum (481 values; slot i ↔ names[i], σ⁻¹ order, " +
        "verified on data: slot 0 «ch_prestige» = prestige, slot 93 «ch_marksman_famas» = 8 tiers " +
        "/ 1000 kills). State: 0 — not started, 1 — in progress (0 tiers), N≥2 — N−1 tiers " +
        "completed (max = tier count + 1). Progress is the accumulated counter. Slots 480..511 " +
        "are unnamed/reserved and are not edited here (their bytes in the file are preserved). " +
        "The list is grouped like the MW2 challenge menu (categories from game files and wiki): " +
        "\"Primary Weapons\" and \"Secondary Weapons\" → weapon categories → specific weapon. " +
        "pr_marksman_* / pr_expert_* challenges (prestige versions of weapon challenges) are " +
        "moved into their weapon's subcategory. Tier thresholds come from the allchallengestable " +
        "csv table (code_post_gfx_mp.ff, cells decoded via Java hashCode): right of the state " +
        "field — the current/max tier pair (gray at state 0 — not started, blue in progress, " +
        "green when completed), right of the progress field — \"/ X\" (threshold to complete the " +
        "current tier); completed challenges are highlighted green.",
      ru: "Имена — из enum «challenges» (481 значение; слот i ↔ names[i], σ⁻¹-порядок, проверено на данных: " +
        "слот 0 «ch_prestige» = престиж, слот 93 «ch_marksman_famas» = 8 тайеров / 1000 убийств). " +
        "Состояние: 0 — не начат, 1 — в процессе (0 тайеров), N≥2 — завершено N−1 тайеров " +
        "(максимум = число тайеров + 1). Прогресс — накопленный счётчик. Слоты 480..511 — " +
        "безымянные/резервные, здесь не редактируются (байты в файле сохраняются без изменений). " +
        "Список разбит на группы как в меню челленджей MW2 (категории — по игровым файлам и wiki): " +
        "«Основное оружие» и «Вторичное оружие» → категории оружия → конкретное оружие. " +
        "Испытания pr_marksman_* / pr_expert_* (престиж-версии испытаний на оружие) " +
        "перенесены в подкатегории своего оружия. Пороги тайеров — из csv-таблицы " +
        "allchallengestable (code_post_gfx_mp.ff, ячейки декодированы по хешу Java " +
        "hashCode): справа от поля состояния — пара «текущее / максимум» тайеров " +
        "(серая при state 0 — испытание не начато, синяя в процессе, зелёная при " +
        "завершении), справа от поля прогресса — «/ X» (порог завершения текущего " +
        "тайера); завершённые челленджи подсвечены зелёным."
    },
    chSearchPh: { en: "Search challenge name…", ru: "Поиск по имени челленджа…" },
    chHide: { en: " hide not started", ru: " скрыть не начатые" },
    chExpand: { en: "expand all", ru: "развернуть все" },
    chCollapse: { en: "collapse all", ru: "свернуть все" },
    chShownOf: { en: "shown: {shown} of {total}", ru: "показано: {shown} из {total}" },
    chProgress: { en: "progress", ru: "прогресс" },
    chNameTitle: { en: '"challenges" enum, value {n}', ru: "enum «challenges», значение {n}" },
    chSlotTitle: {
      en: "slot in challengeState / challengeProgress",
      ru: "слот в challengeState / challengeProgress"
    },
    chStateTitle: {
      en: "tier state: 0 — not started, 1 — in progress, N≥2 — N−1 tiers completed",
      ru: "tier-состояние: 0 — не начат, 1 — в процессе, N≥2 — N−1 тайеров завершено"
    },
    chProgTitle: {
      en: "accumulated challenge progress counter",
      ru: "накопленный счётчик прогресса челленджа"
    },
    chTierTitle: {
      en: "current tier / max challenge tiers (allchallengestable.csv)",
      ru: "текущий tier / максимум тайеров челленджа (allchallengestable.csv)"
    },
    chTierTitleUnknown: { en: "tier thresholds unknown", ru: "пороги тайеров неизвестны" },
    chGoalTitle: {
      en: "\"/ X\" — progress needed to complete the current tier " +
        "(after all tiers are done — the last threshold)",
      ru: "«/ X» — прогресс, нужный для завершения текущего тайера " +
        "(после завершения всех тайеров — последний порог)"
    },
    noName: { en: "{v} — (no name)", ru: "{v} — (нет имени)" },

    // --- player card ---
    secCards: {
      en: "Player card — u16[3] @ 6523…6528",
      ru: "Карточка игрока — u16[3] @ 6523…6528"
    },
    secCardsNote: {
      en: 'Values are indices into the "cardicons" (353 entries + legacy 353), "cardtitles" (693), ' +
        '"cardnameplates" (2) enums. You can type a name or a number.',
      ru: "Значения — индексы enum'ов «cardicons» (353 записи + легаси 353), «cardtitles» (693), " +
        "«cardnameplates» (2). Можно вводить имя или число."
    },
    lblCardIcon: { en: "cardIcon — icon", ru: "cardIcon — значок" },
    lblCardTitle: { en: "cardTitle — title", ru: "cardTitle — заголовок" },
    lblCardNameplate: { en: "cardNameplate — nameplate", ru: "cardNameplate — табличка" },

    // --- killstreaks (Main) / skills (Additional, read-only) ---
    secKs: {
      en: "Killstreaks — u16[3] @ 6529…6534",
      ru: "Killstreaks — u16[3] @ 6529…6534"
    },
    secKsNote: {
      en: 'killstreaks — selected killstreak rewards ("killstreaks" enum).',
      ru: "killstreaks — выбранные killstreak-награды (enum «killstreaks»)."
    },
    secSkills: {
      en: "Skills — u16[16] @ 6535…6566",
      ru: "Навыки (skills) — u16[16] @ 6535…6566"
    },
    secSkillsNote: {
      en: 'skills — u16[16] with the "gametypes" enum; semantics unclear, ' +
        "zeros in all available profiles (likely unused in-game).",
      ru: "skills — u16[16] с enum'ом «gametypes»; семантика не ясна, " +
        "нули во всех доступных профилях (вероятно, не используется в игре)."
    },
    lblKillstreakN: { en: "killstreak {n}", ru: "killstreak {n}" },
    lblSkillN: { en: "skill {n}", ru: "skill {n}" },

    // --- unlocks ---
    secUnlocks: {
      en: "Unlocks — bitmasks @ 6823…7084",
      ru: "Разблокировки — битовые маски @ 6823…7084"
    },
    secUnlocksNote: {
      en: "iconUnlocked @ 6823, titleUnlocked @ 6951 (1024 bits = 128 B each), " +
        "killstreakUnlocked @ 7079 (6 B). Only significant bits are shown; the reserve is not " +
        "editable. The iconNew/titleNew masks are on the «Additional Stats» tab.",
      ru: "iconUnlocked @ 6823, titleUnlocked @ 6951 (выделено по 1024 бита = 128 Б), " +
        "killstreakUnlocked @ 7079 (6 Б). Показаны только значимые биты; резерв не " +
        "редактируется. Маски iconNew/titleNew — на вкладке «Доп. статистика»."
    },
    lblIconUnlocked: {
      en: "iconUnlocked — unlocked icons (354 bits)",
      ru: "iconUnlocked — разблокированные значки (354 бита)"
    },
    noteIconUnlocked: {
      en: "Bit 353 — legacy v155–157 (there were 354 icons then). Bits 354..1023 — reserve.",
      ru: "Бит 353 — легаси v155–157 (там было 354 значка). Биты 354..1023 — резерв."
    },
    lblTitleUnlocked: {
      en: "titleUnlocked — unlocked titles (693 bits)",
      ru: "titleUnlocked — разблокированные титулы (693 бита)"
    },
    lblKsUnlocked: {
      en: "killstreakUnlocked — unlocked killstreaks (26 bits, 6 B)",
      ru: "killstreakUnlocked — разблокированные killstreak'и (26 битов, 6 Б)"
    },

    // --- additional stats (technical / undocumented) ---
    additionalNote: {
      en: "Technical and less-documented statistics — this tab is read-only (viewing only): " +
        "round summary, last-match «new» flags, personal-best records (bests), unused skills. " +
        "camoNew / attachmentNew have unknown semantics.",
      ru: "Технические и документированные-менее статистики — вкладка только для чтения " +
        "(просмотр): сводка за раунд, флаги «new» за последний матч, личные рекорды (bests), " +
        "неиспользуемые skills. Семантика camoNew / attachmentNew неизвестна."
    },
    secNewFlags: {
      en: "Last-match discoveries — «new» flags @ 2308…3002, 6567…6822",
      ru: "Открытия за последний матч — флаги «new» @ 2308…3002, 6567…6822"
    },
    secNewNote: {
      en: "Bits the game sets for content unlocked during the last match (weaponNew @ 2308, " +
        "perkNew @ 2964, featureNew @ 2980, challengeTierNew @ 2984, killstreakNew @ 2997, " +
        "iconNew @ 6567, titleNew @ 6695). Only significant bits are shown; the reserve bytes " +
        "are not edited.",
      ru: "Биты, которые игра выставляет для открытого за последний матч контента (weaponNew @ 2308, " +
        "perkNew @ 2964, featureNew @ 2980, challengeTierNew @ 2984, killstreakNew @ 2997, " +
        "iconNew @ 6567, titleNew @ 6695). Показаны только значимые биты; резервные байты " +
        "не редактируются."
    },
    lblWpnNew: {
      en: "weaponNew — new weapons (84 bits)",
      ru: "weaponNew — новое оружие (84 бита)"
    },
    lblPerkNew: {
      en: "perkNew — new perks (97 bits)",
      ru: "perkNew — новые перки (97 битов)"
    },
    lblFeatNew: {
      en: "featureNew — new features (28 bits)",
      ru: "featureNew — новые возможности (28 битов)"
    },
    lblChTierNew: {
      en: "challengeTierNew — new challenge tiers (100 bools)",
      ru: "challengeTierNew — новые тиры челленджей (100 булевых)"
    },
    noteChTierNew: {
      en: "Semantics not documented: 100 bool elements (13 B), the mapping to challenge slots " +
        "is unknown — shown without names.",
      ru: "Семантика не задокументирована: 100 булевых элементов (13 Б), сопоставление со " +
        "слотами челленджей неизвестно — показаны без имён."
    },
    lblKsNew: {
      en: "killstreakNew — new killstreaks (26 bits)",
      ru: "killstreakNew — новые killstreak'и (26 битов)"
    },
    lblIconNew: {
      en: "iconNew — new icons (354 bits)",
      ru: "iconNew — новые значки (354 бита)"
    },
    lblTitleNew: {
      en: "titleNew — new titles (693 bits)",
      ru: "titleNew — новые титулы (693 бита)"
    },
    lblCamoNew: {
      en: "camoNew — raw 256 B (read-only)",
      ru: "camoNew — raw 256 Б (только чтение)"
    },
    noteCamoNew: {
      en: "Anomalous descriptor {1,7,3,2}: likely 128 × u16; semantics unknown, zeros in all " +
        "test profiles.",
      ru: "Аномальный дескриптор {1,7,3,2}: вероятно 128 × u16; семантика неизвестна, в тестовых " +
        "профилях нули."
    },
    lblAttachNew: {
      en: "attachmentNew — raw 384 B (read-only)",
      ru: "attachmentNew — raw 384 Б (только чтение)"
    },
    noteAttachNew: {
      en: "Anomalous descriptor {1,7,5,3}: likely 128 × 3 B; semantics unknown, zeros in all " +
        "test profiles.",
      ru: "Аномальный дескриптор {1,7,5,3}: вероятно 128 × 3 Б; семантика неизвестна, в тестовых " +
        "профилях нули."
    },
    bitN: { en: "bit {n}", ru: "бит {n}" },
    markAll: { en: "Mark all", ru: "Отметить все" },
    clearAll: { en: "Clear", ru: "Очистить" },
  };

  // ---- English descriptions for defmeta.js data --------------------------------
  // Keys match defmeta: fields by name, structs/enums/iarrays/ears by idx.
  // Pair format: [description, note] (note may be "").
  var DM_EN = {
    fields: {
      version: ["playerdata schema version", "i32 = 161 (IW4x v156..161; base IW4 — 155)"],
      awards: ["how many times each accolade was earned (lifetime award counter)", "i32[256] (\"accolades\" enum, 111 entries / 256 allocated); 1024 B @ 8…1031"],
      bests: ["best single-match value per accolade (personal best)", "i32[256] (\"accolades\" enum); 1024 B @ 1032…2055"],
      experience: ["experience (XP)", "max 2,516,000"],
      restXPGoal: ["rest XP goal", ""],
      prestige: ["prestige", "max 10"],
      level: ["level", ""],
      score: ["score", ""],
      kills: ["kills", ""],
      killStreak: ["kill streak (current)", ""],
      deaths: ["deaths", ""],
      deathStreak: ["death streak", ""],
      assists: ["assists", ""],
      headshots: ["headshots", ""],
      teamkills: ["team kills (friendly fire)", ""],
      suicides: ["suicides", ""],
      timePlayedAllies: ["time played as allies", ""],
      timePlayedOpfor: ["time played as opfor (enemy)", ""],
      timePlayedOther: ["time played on other teams", ""],
      timePlayedTotal: ["total time played", ""],
      kdRatio: ["K/D (kill/death ratio)", "kills/deaths × 1000 (floored) — verified on two profiles"],
      wins: ["wins", ""],
      losses: ["losses", ""],
      ties: ["ties", ""],
      winStreak: ["win streak", ""],
      currentWinStreak: ["current win streak", ""],
      winLossRatio: ["W/L (win/loss ratio)", "wins/losses × 1000 (floored)"],
      hits: ["hits", ""],
      misses: ["misses", ""],
      totalShots: ["total shots", ""],
      accuracy: ["accuracy (hit percentage)", "hits/totalShots × 10000 (floored) — 2701 = 27.01%"],
      money: ["money", ""],
      timeSinceLastLoot: ["time since last loot", ""],
      lastPlayedTime: ["time of last played game", ""],
      round: ["round summary (struct)", "struct №4 (D4): 15 fields — see the \"Main\" / \"Additional Stats\" tabs"],
      weaponNew: ["new weapons (list)", "bitmask: 84 weapons (\"weapons\" enum); 128 bits allocated"],
      camoNew: ["new camos (list)", "anomalous descriptor {1,7,3,2}; likely 128×2 B; semantics unknown"],
      attachmentNew: ["new attachments/perks (list)", "anomalous descriptor {1,7,5,3}; likely 128×3 B; semantics unknown"],
      perkNew: ["new perks (list)", "bitmask: 97 perks (\"perks\" enum); 128 bits allocated"],
      featureNew: ["features", "bitmask: 28 features (\"features\" enum); exactly 4 bytes"],
      challengeTierNew: ["new challenge tiers", "100 boolean entries → ⌈100/8⌉ = 13 bytes"],
      killstreakNew: ["new killstreak rewards", "bitmask: 26 killstreaks (\"killstreaks\" enum); 48 bits allocated"],
      customClasses: ["custom classes", "15 classes × 64 bytes (struct D2)"],
      challengeState: ["challenge states", "u8[512]: challenge tier state (0 — not started, 1 — in progress, N≥2 — N−1 tiers done; \"challenges\" enum)"],
      challengeProgress: ["challenge progress", "i32[512]: accumulated challenge progress (\"challenges\" enum)"],
      cardIcon: ["player card icon", "u16; enum №8 \"cardicons\" (353 entries; bit/index 353 — legacy v155–157)"],
      cardTitle: ["player card title", "u16; enum №9 \"cardtitles\" (693 entries)"],
      cardNameplate: ["card nameplate", "u16; enum №10 \"cardnameplates\" (2 entries)"],
      killstreaks: ["killstreak rewards", "u16[3]; \"killstreaks\" enum"],
      skills: ["skills", "u16[16]; \"gametypes\" enum (game modes)"],
      iconNew: ["new icons", "icon bitmask; 1024 bits allocated (128 B)"],
      titleNew: ["new titles", "title bitmask; 1024 bits allocated (128 B)"],
      iconUnlocked: ["unlocked icons", "icon bitmask; bit 353 — legacy v155–157 (there were 354 icons)"],
      titleUnlocked: ["unlocked titles", "title bitmask; 1024 bits allocated (128 B)"],
      killstreakUnlocked: ["unlocked killstreak rewards", "bitmask: 26 killstreaks (6 bytes)"],
    },
    structs: {
      0: ["root — all 54 profile properties",
        "header [54][−1][7085][0] @ 0xC748; entries @ 0xC798; name pool @ 0xCAF8"],
      1: ["weapon setup (weaponSetups element)",
        "layout: weapon@0..1, attachment@2..5, camo@6..7, pad@8..11"],
      2: ["custom class (customClasses element)",
        "pad@60..63; layout confirmed by three profiles' data"],
      3: ["\"award/value\" pair (awards element)",
        "observations: mvp → value=kills, extra=deaths; punisher → value=kills, extra=killStreak"],
      4: ["round summary (round field)",
        "layout confirmed by record bytes @ 0xCE49 and three profiles' data"],
    },
    enums: {
      0: ["features", "entries 12..23 — token_1..token_12 placeholders in the blob"],
      1: ["weapons", ""],
      2: ["attachments", ""],
      3: ["challenges", ""],
      4: ["camos", ""],
      5: ["perks", ""],
      6: ["killstreak rewards", ""],
      7: ["accolades (awards/medals)", "111 entries; the engine tracks 108 (none/damagedone/damagetaken unused)"],
      8: ["card icons", "v158+ — 353 entries; v155–157 had 354 (index 353 — legacy in iconUnlocked)"],
      9: ["card titles", ""],
      10: ["card nameplates", "only 2"],
      11: ["teams / scoreboard type", ""],
      12: ["game modes", "dsd = \"Deathstalk Domination\" mode; value order ≠ alphabetical (σ permutation)"],
    },
    // indexedArrays/enumedArrays: the table shows only use/note,
    // so pairs are [use, note].
    iarrays: {
      0: ["challengeTierNew: 100 boolean entries → 13 bytes"],
      1: ["customClasses: 15 × D2 (64 B) = 960 B"],
      2: ["killstreaks: u16[3], \"killstreaks\" enum"],
      3: ["D1.attachment: u16[2], \"attachments\" enum"],
      4: ["D2.weaponSetups: D1[2] × 12 B"],
      5: ["D2.perks: u16[5], \"perks\" enum"],
      6: ["D4.awards: D3[5] × 6 B"],
    },
    ears: {
      0: ["awards: i32[256], \"accolades\" enum (1024 B @ 8…1031)"],
      1: ["bests: i32[256], \"accolades\" enum (1024 B @ 1032…2055)"],
      2: ["weapon bitmask (84 bits, 128 allocated)"],
      3: ["camos BOOL — descriptor unused"],
      4: ["anomalous row {1,7,3,2}: likely 128×2 B, semantics unknown", "all test profiles — zeros"],
      5: ["attachments BOOL — descriptor unused"],
      6: ["anomalous row {1,7,5,3}: likely 128×3 B, semantics unknown", "all test profiles — zeros"],
      7: ["perk bitmask (97 bits, 128 allocated)"],
      8: ["feature bitmask (28 bits = exactly 4 B)"],
      9: ["killstreak bitmask (26 bits, 48 allocated)"],
      10: ["u8[512], \"challenges\" enum (values 0…11)"],
      11: ["i32[512], \"challenges\" enum"],
      12: ["u16[16], \"gametypes\" enum"],
      13: ["icon bitmask (1024 bits allocated)"],
      14: ["title bitmask (1024 bits allocated)"],
      15: ["unlocked icons bitmask (1024 bits allocated)"],
      16: ["unlocked titles bitmask (1024 bits allocated)"],
      17: ["killstreak bitmask (26 bits, 6 B)"],
    },
  };

  // ---- Russian descriptions for defmeta (single source of RU text;
  // pairs [description, note] / [usage, note]) ----------------
  var DM_RU = {
    fields: {
      "version": ["версия схемы playerdata","i32 = 161 (IW4x v156..161; базовая IW4 — 155)"],
      "awards": ["сколько раз засчитан каждый аколлад за всё время (счётчик наград)","i32[256] (enum «accolades», 111 записей / 256 выделено); 1024 Б @ 8…1031"],
      "bests": ["лучший результат за один матч по аколладу (личный рекорд)","i32[256] (enum «accolades»); 1024 Б @ 1032…2055"],
      "experience": ["опыт (XP)","макс. 2 516 000"],
      "restXPGoal": ["цель опыта (rest XP goal)",""],
      "prestige": ["престиж","макс. 10"],
      "level": ["уровень",""],
      "score": ["очки (score)",""],
      "kills": ["убийства",""],
      "killStreak": ["серия убийств (текущая)",""],
      "deaths": ["смерти",""],
      "deathStreak": ["серия смертей",""],
      "assists": ["ассисты (помощь)",""],
      "headshots": ["хедшоты",""],
      "teamkills": ["тимкиллы (убийства союзников)",""],
      "suicides": ["суициды",""],
      "timePlayedAllies": ["время за союзников",""],
      "timePlayedOpfor": ["время за опфор (противника)",""],
      "timePlayedOther": ["время за другие команды",""],
      "timePlayedTotal": ["всего времени сыграно",""],
      "kdRatio": ["K/D (отношение убийств к смертям)","kills/deaths × 1000 (вниз) — проверено на двух профилях"],
      "wins": ["победы",""],
      "losses": ["поражения",""],
      "ties": ["ничьи",""],
      "winStreak": ["серия побед",""],
      "currentWinStreak": ["текущая серия побед",""],
      "winLossRatio": ["W/L (отношение побед к поражениям)","wins/losses × 1000 (вниз)"],
      "hits": ["попадания",""],
      "misses": ["промахи",""],
      "totalShots": ["всего выстрелов",""],
      "accuracy": ["точность (процент попаданий)","hits/totalShots × 10000 (вниз) — 2701 = 27.01%"],
      "money": ["деньги",""],
      "timeSinceLastLoot": ["время с последнего лута",""],
      "lastPlayedTime": ["время последней сыгранной игры",""],
      "round": ["сводка за раунд (struct)","структура №4 (D4): 15 полей — см. вкладки «Основное» / «Доп. статистика»"],
      "weaponNew": ["новое оружие (список)","битовая маска: 84 оружия (enum «weapons»); выделено 128 бит"],
      "camoNew": ["новый камуфляж (список)","аномальный дескриптор {1,7,3,2}; вероятно 128×2 Б; семантика не установлена"],
      "attachmentNew": ["новые обвесы/манипулы (список)","аномальный дескриптор {1,7,5,3}; вероятно 128×3 Б; семантика не установлена"],
      "perkNew": ["новые перки (список)","битовая маска: 97 перков (enum «perks»); выделено 128 бит"],
      "featureNew": ["возможности (features)","битовая маска: 28 возможностей (enum «features»); ровно 4 байта"],
      "challengeTierNew": ["новые тиры челленджей","100 булевых элементов → ⌈100/8⌉ = 13 байт"],
      "killstreakNew": ["новые killstreak-награды","битовая маска: 26 killstreak'ов (enum «killstreaks»); выделено 48 бит"],
      "customClasses": ["пользовательские классы","15 классов × 64 байта (структура D2)"],
      "challengeState": ["состояния челленджей","u8[512]: tier-состояние челленджей (0 — не начат, 1 — в процессе, N≥2 — N−1 тайеров завершено; enum «challenges»)"],
      "challengeProgress": ["прогресс челленджей","i32[512]: накопленный прогресс челленджей (enum «challenges»)"],
      "cardIcon": ["значок карточки игрока","u16; enum №8 «cardicons» (353 записи; бит/индекс 353 — легаси v155–157)"],
      "cardTitle": ["заголовок карточки игрока","u16; enum №9 «cardtitles» (693 записи)"],
      "cardNameplate": ["табличка (nameplate) карточки","u16; enum №10 «cardnameplates» (2 записи)"],
      "killstreaks": ["killstreak-награды","u16[3]; enum «killstreaks»"],
      "skills": ["навыки (skills)","u16[16]; enum «gametypes» (режимы игры)"],
      "iconNew": ["новые значки","битовая маска значков; выделено 1024 бита (128 Б)"],
      "titleNew": ["новые титулы","битовая маска титулов; выделено 1024 бита (128 Б)"],
      "iconUnlocked": ["разблокированные значки","битовая маска значков; бит 353 — легаси v155–157 (там было 354 значка)"],
      "titleUnlocked": ["разблокированные титулы","битовая маска титулов; выделено 1024 бита (128 Б)"],
      "killstreakUnlocked": ["разблокированные killstreak-награды","битовая маска: 26 killstreak'ов (6 байт)"],
    },
    structs: {
      0: ["корень — все 54 свойства профиля","заголовок [54][−1][7085][0] @ 0xC748; записи @ 0xC798; пул имён @ 0xCAF8"],
      1: ["настройка оружия (элемент weaponSetups)","раскладка: weapon@0..1, attachment@2..5, camo@6..7, pad@8..11"],
      2: ["пользовательский класс (элемент customClasses)","pad@60..63; раскладка подтверждена данными трёх профилей"],
      3: ["пара «награда/значение» (элемент awards)","наблюдения: mvp → value=убийства, доп.=смерти; punisher → value=убийства, доп.=killStreak"],
      4: ["сводка за раунд (поле round)","раскладка подтверждена байтами записей @ 0xCE49 и данными трёх профилей"],
    },
    enums: {
      0: ["возможности (features)","позиции 12..23 — placeholder'ы token_1..token_12 в blob"],
      1: ["оружие (weapons)",""],
      2: ["обвесы/манипулы (attachments)",""],
      3: ["челленджи (challenges)",""],
      4: ["камуфляжи (camos)",""],
      5: ["перки (perks)",""],
      6: ["killstreak-награды (killstreaks)",""],
      7: ["acolade-награды (accolades)","111 записей; движок отслеживает 108 (none/damagedone/damagetaken не используются)"],
      8: ["значки карточек (cardicons)","v158+ — 353 записи; в v155–157 было 354 (индекс 353 — легаси в iconUnlocked)"],
      9: ["заголовки карточек (cardtitles)",""],
      10: ["таблички карточек (cardnameplates)","всего 2"],
      11: ["команды / тип табло (teams)",""],
      12: ["режимы игры (gametypes)","dsd = «Deathstalk Domination»-режим; порядок значений ≠ алфавиту (σ-перестановка)"],
    },
    iarrays: {
      0: ["challengeTierNew: 100 булевых элементов → 13 байт"],
      1: ["customClasses: 15 × D2 (64 Б) = 960 Б"],
      2: ["killstreaks: u16[3], enum «killstreaks»"],
      3: ["D1.attachment: u16[2], enum «attachments»"],
      4: ["D2.weaponSetups: D1[2] по 12 Б"],
      5: ["D2.perks: u16[5], enum «perks»"],
      6: ["D4.awards: D3[5] по 6 Б"],
    },
    ears: {
      0: ["awards: i32[256], enum «accolades» (1024 Б @ 8…1031)",""],
      1: ["bests: i32[256], enum «accolades» (1024 Б @ 1032…2055)",""],
      2: ["битовая маска оружия (84 бита, выделено 128)",""],
      3: ["камуфляжи BOOL — дескриптор не используется",""],
      4: ["аномальная строка {1,7,3,2}: вероятно 128×2 Б, семантика не установлена","все тестовые профили — нули"],
      5: ["обвесы BOOL — дескриптор не используется",""],
      6: ["аномальная строка {1,7,5,3}: вероятно 128×3 Б, семантика не установлена","все тестовые профили — нули"],
      7: ["битовая маска перков (97 битов, выделено 128)",""],
      8: ["битовая маска возможностей (28 бит = ровно 4 Б)",""],
      9: ["битовая маска killstreak'ов (26 битов, выделено 48)",""],
      10: ["u8[512], enum «challenges» (значения 0…11)",""],
      11: ["i32[512], enum «challenges»",""],
      12: ["u16[16], enum «gametypes»",""],
      13: ["битовая маска значков (выделено 1024 бита)",""],
      14: ["битовая маска титулов (выделено 1024 бита)",""],
      15: ["битовая маска разблокированных значков (выделено 1024 бита)",""],
      16: ["битовая маска разблокированных титулов (выделено 1024 бита)",""],
      17: ["битовая маска killstreak'ов (26 битов, 6 Б)",""],
    },
  };

  // ---- categories and groups (UI names in both languages) ----------------------
  // Categories of defmeta data (StructuredDataTypeCategory). Pairs [en, ru];
  // most names are language-neutral technical terms.
  var CATS = {
    0: ["int32", "int32"], 1: ["byte", "byte"], 2: ["bool", "bool"],
    3: ["string", "string"], 4: ["enum", "enum"], 5: ["struct", "struct"],
    6: ["array (indexed)", "массив (indexed)"],
    7: ["array (enum)", "массив (enum)"],
    8: ["float", "float"], 9: ["short", "short"],
  };

  // Challenge group names (MW2 challenge menu structure). Pairs [en, ru];
  // keys: parent ids, flat category ids and weapon category ids.
  var CH_GROUPS = {
    primary: ["Primary Weapons", "Основное оружие"],
    secondary: ["Secondary Weapons", "Вторичное оружие"],
    perks: ["Perks", "Перки"],
    equip: ["Equipment", "Снаряжение"],
    basic: ["Basic Training", "Базовая подготовка"],
    ops: ["Operations", "Операции"],
    ks: ["Killstreaks", "Киллстрики"],
    prec: ["Precision", "Меткость"],
    fin: ["Finishing Moves", "Добивание"],
    hum: ["Humiliation", "Унижение"],
    pay: ["Payback", "Возмездие"],
    elite: ["Elite", "Элита"],
    int: ["Intimidation", "Запугивание"],
    prestige: ["Prestige", "Престиж"],
    hidden: ["Hidden / Other", "Скрытые и прочее"],
    ar: ["Assault Rifles", "Штурмовые винтовки"],
    smg: ["Sub Machine Guns", "Пистолеты-пулемёты"],
    lmg: ["Light Machine Guns", "Пулемёты"],
    sniper: ["Sniper Rifles", "Снайперские винтовки"],
    shield: ["Riot Shield", "Щит"],
    mpistol: ["Machine Pistols", "Пистолеты-пулемёты"],
    shotgun: ["Shotguns", "Дробовики"],
    handgun: ["Handguns", "Пистолеты"],
    launcher: ["Launchers", "Пусковые установки"],
  };

  // ---- state --------------------------------------------------------------------
  var lang = DEFAULT_LANG;
  try {
    var saved = localStorage.getItem(LS_KEY);
    if (saved === "en" || saved === "ru") lang = saved;
  } catch (e) { /* localStorage may be unavailable (file://) */ }

  var listeners = [];

  function t(key, params) {
    var entry = DICT[key];
    var s = entry ? (entry[lang] || entry.en) : key;
    if (params) {
      s = s.replace(/\{(\w+)\}/g, function (m, name) {
        return params.hasOwnProperty(name) ? String(params[name]) : m;
      });
    }
    return s;
  }

  // defmeta category name in the current language.
  function cat(catIdx) {
    var e = CATS[catIdx];
    if (!e) return "cat" + catIdx;
    return lang === "ru" ? e[1] : e[0];
  }

  // Challenge group name by id (MW2 menu structure).
  function grp(id) {
    var e = CH_GROUPS[id];
    if (!e) return id;
    return lang === "ru" ? e[1] : e[0];
  }

  // Localized description/note of a defmeta entry: { text, note }.
  //   kind "fields"|"structs"|"enums": text = description, note = note;
  //   kind "iarrays": text = usage line, note = "";
  //   kind "ears": text = usage line, note = note.
  // Key: field name (fields) or idx/union (the rest). Pairs are [en, ru]
  // in DM_EN / DM_RU; this file is the single source of RU text.
  function dmText(kind, key) {
    var map = (lang === "ru" ? DM_RU : DM_EN)[kind];
    var e = map ? map[key] : null;
    if (!e) return { text: "", note: "" };
    return { text: e[0], note: e[1] || "" };
  }

  // ---- static markup application ------------------------------------------------
  function applyStatic() {
    if (typeof document === "undefined") return; // node require — no DOM
    document.documentElement.lang = lang;
    document.title = t("docTitle");
    var i, els;
    els = document.querySelectorAll("[data-i18n]");
    for (i = 0; i < els.length; i++) els[i].textContent = t(els[i].getAttribute("data-i18n"));
    els = document.querySelectorAll("[data-i18n-html]");
    for (i = 0; i < els.length; i++) els[i].innerHTML = t(els[i].getAttribute("data-i18n-html"));
    els = document.querySelectorAll("[data-i18n-ph]");
    for (i = 0; i < els.length; i++) els[i].setAttribute("placeholder", t(els[i].getAttribute("data-i18n-ph")));
    els = document.querySelectorAll("[data-i18n-title]");
    for (i = 0; i < els.length; i++) els[i].setAttribute("title", t(els[i].getAttribute("data-i18n-title")));
    // language switcher: active button
    var btns = document.querySelectorAll("#langSel button[data-lang]");
    for (i = 0; i < btns.length; i++) {
      btns[i].classList.toggle("active", btns[i].getAttribute("data-lang") === lang);
    }
  }

  function setLang(l) {
    if (l !== "en" && l !== "ru") return;
    if (l === lang) return;
    lang = l;
    try { localStorage.setItem(LS_KEY, l); } catch (e) { /* ignore */ }
    applyStatic();
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](lang); } catch (e) { /* one listener must not break the others */ }
    }
  }

  // ---- init ----------------------------------------------------------------------
  function wireLangSel() {
    var sel = document.getElementById("langSel");
    if (!sel) return;
    sel.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-lang]");
      if (b) setLang(b.getAttribute("data-lang"));
    });
  }

  globalThis.IW4X_I18N = {
    t: t,
    lang: function () { return lang; },
    setLang: setLang,
    onChange: function (cb) { listeners.push(cb); },
    cat: cat,
    grp: grp,
    dmText: dmText,
    applyStatic: applyStatic,
  };

  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", function () {
      applyStatic();
      wireLangSel();
    });
  }
})();

if (typeof module !== "undefined" && module.exports) module.exports = globalThis.IW4X_I18N;