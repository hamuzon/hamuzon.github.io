const sitesData = {
  homeHamusata: [
    { href: "https://home.hamusata.f5.si/", text: "Hamusata-Website-List", openInSameTab: true },
    { href: "https://hamusata.f5.si/", text: "Hamusata-home-Page", openInSameTab: true },
    { href: "https://lite.hamusata.f5.si", text: "HAMUSATA – Lite版ホームページ", openInSameTab: true },
    { href: "https://google.hamusata.f5.si/", text: "Hamusata-home-Page^Google-site-VERSION", openInSameTab: true },
    { href: "https://scratch.hamusata.f5.si/", text: "🧩 Scratch User & Project Info", openInSameTab: true },
    { href: "https://time-zone.hamusata.f5.si", text: "🕒 Time Zone", openInSameTab: true },
    { href: "https://Device-info.hamusata.f5.si", text: "📱 Device Info", openInSameTab: true },
    { href: "https://Device-info-old.hamusata.f5.si", text: "📟️ Device Info old", openInSameTab: true },
    { href: "https://expo-countdown.hamusata.f5.si/", text: "🎆 Expo Countdown - Hamusata", openInSameTab: true },
    { href: "https://bin2dec.hamusata.f5.si", text: "🔢 binary-decimal-converter - Hamusata", openInSameTab: true },
    { href: "https://text.hamusata.f5.si", text: "🔤 Text enlargement app - Hamusata", openInSameTab: true },
    { href: "https://text-counter.hamusata.f5.si", text: "📝 文字数カウンター / Text Count Tool ✏ - Hamusata", openInSameTab: true },
    { href: "https://text-legacy.hamusata.f5.si", text: "🔤 Text enlargement app　-　legacy - Hamusata", openInSameTab: true },
    { href: "https://birthday.hamusata.f5.si", text: "🎂 Birthday Counter 🔢　- Hamusata", openInSameTab: true },
    { href: "https://Calculator.hamusata.f5.si", text: "🧮 計算機 / Calculator - Hamusata", openInSameTab: true },
    { href: "https://hamusata.f5.si/microwave/", text: "🍱 電子レンジ時間計算 / Microwave Time Calculator ⏱️ - Hamuzon", openInSameTab: true },
    { href: "https://password-create.hamusata.f5.si", text: "🔑Password Generator Tool🗝️ - Hamusata ", openInSameTab: true },
    { href: "https://calendar.hamusata.f5.si", text: "🗓️カレンダー / calendar📅 - Hamusata ", openInSameTab: true },
    { href: "https://todo.hamusata.f5.si", text: "📝 TODO lists ✏ - Hamusata ", openInSameTab: true },
    { href: "https://link.hamusata.f5.si", text: "🔗Short link creation service🔗 ", openInSameTab: true },
    { href: "https://qr.hamusata.f5.si", text: "🔳QR 🔗- Hamusata ", openInSameTab: true },
    { href: "https://omikuji.hamusata.f5.si", text: "🍀おみくじ🔮- Hamusata ", openInSameTab: true },
    { href: "https://dice.hamusata.f5.si", text: "🎲サイコロ🎯 Hamusata ", openInSameTab: true },
    { href: "https://pixel-art.hamusata.f5.si/", text: "🎨 Pixel Drawing 🖌️ Hamusata ", openInSameTab: true },
    { href: "https://editor.hamusata.f5.si/", text: "📝 ファイルエディター / File Editor Hamusata ", openInSameTab: true },
    { href: "https://discord-tools.hamusata.f5.si/", text: "📱 Discord Tools 🖥️ / Hamusata ", openInSameTab: true },
    { href: "https://video-hub.hamusata.f5.si/", text: "📹️Video　Player Tool HUB　⏯️", openInSameTab: true },
    { href: "https://olympic-countdown.hamusata.f5.si/", text: "🏟️ Olympic Countdown / オリンピック関連カウントダウン 🎖️", openInSameTab: true },
    { href: "https://Clock.hamusata.f5.si/", text: "⌚️ clock-app ⏰️ ", openInSameTab: true },
    { href: "https://world-time.hamusata.f5.si/", text: "🌍 世界中たぶん対応時間対応時計 / World Time Clock (likely supports global time zones)", openInSameTab: true },
    { href: "https://certificate-maker.hamusata.f5.si/", text: "📜 表彰状メーカー / Certificate Maker 🏆", openInSameTab: true },
    { href: "https://hamusata.f5.si/wish", text: "🎋 短冊メーカー / Tanzaku Maker ✨", openInSameTab: true },
    { href: "https://hamusata.f5.si/tsukimi/", text: "お月見🎑 / tsukimi🎑", openInSameTab: true },
    { href: "https://mono.hamusata.f5.si/", text: "コード置き場 / Cord storage", openInSameTab: true },
    { href: "https://mono.hamusata.f5.si/roulette/", text: "🎰 ルーレット / Roulette ⚂", openInSameTab: true },
    { href: "https://time-tools.hamusata.f5.si/", text: "⏱️ TIME tools - @hamusata", openInSameTab: true },
    { href: "https://time-tools.hamusata.f5.si/progress/", text: "⏱️ 時間・何%一覧 / Time Progress | - Time tools @hamusata", openInSameTab: true },
    { href: "https://time-tools.hamusata.f5.si/metronome/", text: "メトロノーム / Metronome | - Time tools @hamusata", openInSameTab: true },
    { href: "https://time-tools.hamusata.f5.si/timer/", text: "⌛️タイマー / Timer ⏲️| - Time tools @hamusata", openInSameTab: true },
    { href: "https://time-tools.hamusata.f5.si/year-progress/", text: "今年は残り何%? / How Much of the Year Is Left? | - Time tools @hamusata", openInSameTab: true },
    { href: "https://time-tools.hamusata.f5.si/stopwatch/", text: "⌚ストップウォッチ / Stopwatch ⏰️ | - Time tools @hamusata", openInSameTab: true },
    { href: "https://time-tools.hamusata.f5.si/countdown/", text: "⏳カウントダウン / Countdown ⏱️  - Time tools @hamusata", openInSameTab: true },
    { href: "https://time-tools.hamusata.f5.si/alarm/", text: "⏰アラーム / Alarm 🔔  - Time tools @hamusata", openInSameTab: true },
    { href: "https://time-tools.hamusata.f5.si/world-clock/", text: "🌍世界時計 / World Clock 🕒  - Time tools @hamusata", openInSameTab: true },
    { href: "https://time-tools.hamusata.f5.si/pomodoro/", text: "🍅ポモドーロ / Pomodoro 🍅  - Time tools @hamusata", openInSameTab: true },
    { href: "https://hamusata.f5.si/countdown", text: "🎍 新年までのカウントダウン / New Year Countdown 🌅", openInSameTab: true }
  ],

  hamuzonGitHubIO: [
    { href: "./", text: "Hamuzon-Website-List", className: "tpww", openInSameTab: true },
    { href: "https://hamuzon.github.io/Time-Zone_app/", text: "🕒 TimeZone - Hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/expo-countdown/", text: "🎆 Expo Countdown - Hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/binary-decimal-converter/", text: "🔢 binary-decimal-converter - Hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/Device-info/", text: "📱 Device-info - Hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/device-info-old/", text: "📟️ Device-info-old - Hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/text/", text: "🔤 Text enlargement app - Hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/text-counter/", text: "📝 文字数カウンター / Text Count Tool ✏ - Hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/text-legacy/", text: "🔤 Text enlargement app　-　legacy - Hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/birthday/", text: "🎂 Birthday Counter 🔢 - Hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/Calculator/", text: "🧮 計算機 / Calculator - Hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/microwave/", text: "🍱 電子レンジ時間計算 / Microwave Time Calculator ⏱️ - Hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/password/", text: "🔑Password Generator Tool🗝️ - Hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/calendar/", text: "🗓️カレンダー / calendar📅 - Hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/todo/", text: "📝 TODO lists ✏ - Hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/QR/", text: "🔳QR 🔗 - Hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/omikuji/", text: "🍀おみくじ🔮 - Hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/dice/", text: "🎲サイコロ🎯 - Hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/Short-Link/", text: "🔗Short link creation service🔗 - Hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/pixel-art/", text: "🎨 Pixel Drawing 🖌️ - Hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/editor/", text: "📝 ファイルエディター / File Editor - Hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/discord-tools/", text: "📱 Discord Tools 🖥️ / - Hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/Video-hub/", text: "📹️Video　Player Tool HUB　⏯️ / - Hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/olympic-countdown/", text: "🏟️ Olympic Countdown / オリンピック関連カウントダウン 🎖️ - Hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/clock-app/", text: "⌚️ clock-app ⏰️ - Hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/certificate-maker/", text: "📜 表彰状メーカー / Certificate Maker 🏆", openInSameTab: true },
    { href: "https://hamuzon.github.io/tsukimi/", text: "お月見🎑 / tsukimi🎑", openInSameTab: true },
    { href: "https://hamuzon.github.io/time-tools/", text: "⏱️ TIME tools - @hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/time-tools/progress/", text: "⏱️ 時間・何%一覧 / Time Progress | - Time tools @hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/time-tools/metronome/", text: "メトロノーム / Metronome | - Time tools @hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/time-tools/year-progress/", text: "今年は残り何%? / How Much of the Year Is Left? | - Time tools @hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/time-tools/stopwatch/", text: "⌚ストップウォッチ / Stopwatch ⏰️ | - Time tools @hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/time-tools/timer/", text: "⌛️タイマー / Timer ⏲️ | - Time tools @hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/time-tools/countdown/", text: "⏳カウントダウン / Countdown ⏱️ | - Time tools @hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/time-tools/alarm/", text: "⏰アラーム / Alarm 🔔 | - Time tools @hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/time-tools/world-clock/", text: "🌍世界時計 / World Clock 🕒 | - Time tools @hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/time-tools/pomodoro/", text: "🍅ポモドーロ / Pomodoro 🍅 | - Time tools @hamuzon", openInSameTab: true },
    { href: "https://hamuzon.github.io/new-year-countdown/", text: "🎍 新年までのカウントダウン / New Year Countdown 🌅", openInSameTab: true },
    { href: "https://hamuzon.github.io/roulette/", text: "🎰 ルーレット / Roulette ⚂", openInSameTab: true }
  ],

  wwwLinkSF5Si: [
    { href: "https://link-s.f5.si/", text: "link-s.f5.si – ショートカットリンクサービス" },
    { href: "https://go.link-s.f5.si/", text: "go.link-s.f5.si – 短縮URL カスタムパス対応版" },
    { href: "https://password-create.link-s.f5.si/", text: "API無しパスワード生成" },
    { href: "https://password.link-s.f5.si/", text: "API版パスワード生成（リダイレクト無し）" },
    { href: "https://pw.link-s.f5.si/", text: "APIパスワード生成（端末リダイレクト）" },
    { href: "https://pw-pc.link-s.f5.si/", text: "APIパスワード生成（PC版リダイレクト先）" },
    { href: "https://pw-sp.link-s.f5.si/", text: "APIパスワード生成（スマホ版リダイレクト先）" },
    { href: "https://qr.link-s.f5.si/", text: "QRコード生成サービス" }
  ],

  publicSites: [
    { href: "https://www.google.com", text: "Google", openInSameTab: true },
    { href: "https://www.youtube.com", text: "YouTube", openInSameTab: true },
    { href: "https://www.twitter.com", text: "Twitter / X", openInSameTab: true },
    { href: "https://www.facebook.com", text: "Facebook", openInSameTab: true },
    { href: "https://www.instagram.com", text: "Instagram", openInSameTab: true },
    { href: "https://www.tiktok.com", text: "TikTok", openInSameTab: true },
    { href: "https://www.discord.com", text: "Discord", openInSameTab: true }
  ]
};

// リンク系関数
function createLinkItem({ href, text, className, openInSameTab }) {
  const li = document.createElement("li");
  const a = document.createElement("a");

  a.href = href;
  a.textContent = text || href;
  a.rel = "noopener noreferrer";

  if (className) {
    a.className = className;
  }

  a.target = openInSameTab ? "_self" : "_blank";

  li.appendChild(a);
  return li;
}

// URLから _gl, _ga パラメータを自動除去
if (typeof window !== "undefined" && window.location && window.location.search) {
  setTimeout(() => {
    try {
      const currentUrl = new URL(window.location.href);
      let changed = false;

      for (const key of Array.from(currentUrl.searchParams.keys())) {
        if (
          key === "_gl" ||
          key.startsWith("_ga") ||
          key.startsWith("utm_") ||
          key === "gclid" ||
          key === "dclid" ||
          key === "gbraid" ||
          key === "wbraid"
        ) {
          currentUrl.searchParams.delete(key);
          changed = true;
        }
      }

      if (changed) {
        const cleanUrl =
          currentUrl.pathname +
          (currentUrl.search ? currentUrl.search : "") +
          currentUrl.hash;

        window.history.replaceState(null, "", cleanUrl);
      }
    } catch (e) { }
  }, 5000);
}
