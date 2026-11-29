/* Русификатор MiniMax Code — перевод текста интерфейса на лету.
   Покрывает строки, приходящие с сервера (подписка, цены, промо),
   которые нельзя перевести через файлы словарей. */
(function () {
  "use strict";

  const EXACT = {
    "Token Plan": "План токенов",
    "Current Plan": "Текущий план",
    "Current plan": "Текущий план",
    "Free": "Бесплатно",
    "Monthly": "Ежемесячно",
    "Yearly": "Ежегодно",
    "Annual": "Годовой",
    "Quarterly": "Ежеквартально",
    "Subscribe": "Подписаться",
    "Subscribed": "Подписка активна",
    "Subscription": "Подписка",
    "Subscriptions": "Подписки",
    "Billing": "Оплата",
    "Billing history": "История платежей",
    "Payment": "Платёж",
    "Payment method": "Способ оплаты",
    "Cancel subscription": "Отменить подписку",
    "Renewal": "Продление",
    "Auto-renewal": "Автопродление",
    "Auto renewal": "Автопродление",
    "Upgrade": "Улучшить",
    "Upgrade plan": "Улучшить план",
    "Upgrade Plan": "Улучшить план",
    "Manage subscription": "Управление подпиской",
    "Credits": "Кредиты",
    "Tokens": "Токены",
    "Usage": "Использование",
    "Usage summary": "Сводка использования",
    "Next billing date": "Дата следующего платежа",
    "Expires": "Истекает",
    "Active": "Активна",
    "Choose your plan": "Выберите план",
    "Most popular": "Самый популярный",
    "Best value": "Выгодно",
    "Get started": "Начать",
    "Unlimited": "Безлимитно",
    "Learn more": "Подробнее",
    "See all plans": "Все планы",
    "Contact us": "Связаться с нами",
    "Connect your phone": "Подключите телефон",
    "Weekend off. Work still on.": "Выходные — отдыху, работа — мне.",
    "Bring Compute Ideas to Life": "Воплощайте идеи в жизнь",
    "One idea. A world of uses.": "Одна идея. Мир возможностей.",
    "Select folder": "Выбрать папку",
    "Local": "Локально",
    "Back": "Назад",
    "Close": "Закрыть",
    "Cancel": "Отмена",
    "Confirm": "Подтвердить",
    "Save": "Сохранить",
    "Success": "Успешно",
    "Failed": "Ошибка",
    "Retry": "Повторить",
    "Continue": "Продолжить",
    "Next": "Далее",
    "Skip": "Пропустить",
    "Done": "Готово",
    "Edit": "Изменить",
    "Delete": "Удалить",
    "Rename": "Переименовать",
    "Share": "Поделиться",
    "Download": "Скачать",
    "Upload": "Загрузить",
    "Search": "Поиск",
    "Settings": "Настройки",
    "General": "Основные",
    "Account": "Аккаунт",
    "Language": "Язык",
    "Theme": "Тема",
    "Light": "Светлая",
    "Dark": "Тёмная",
    "System": "Системная",
    "Sign out": "Выйти",
    "Sign in": "Войти",
    "Help": "Помощь",
    "About": "О программе",
    "Version": "Версия",
    "Copy": "Копировать",
    "Copied": "Скопировано",
    "Open": "Открыть",
    "New task": "Новая задача",
    "New chat": "Новый чат",
    "History": "История",
    "Scheduled": "Запланировано",
    "Plugins": "Плагины",
    "Skills": "Навыки",
    "Remote": "Удалённо",
    "Model": "Модель",
    "Agent": "Агент",
    "Agents": "Агенты",
    "Attach": "Прикрепить",
    "Send": "Отправить",
    "Stop": "Остановить",
    "Thinking": "Думаю",
    "Working": "Работаю",
    "Image Generation": "Генерация изображений",
    "Video Generation": "Генерация видео",
    "Vibe Coding": "Вайб-кодинг",
    "Office": "Офис",
    "Mini App": "Мини-приложение",
    "Mini Apps": "Мини-приложения",
    "Upgrade to Token Plan": "Перейти на план токенов",
    "Free plan": "Бесплатный план",
    "Pro": "Про",
    "Pro plan": "Про-план",
    "Basic": "Базовый",
    "Premium": "Премиум",
    "For light use": "Для лёгкого использования",
    "For everyday use": "Для повседневного использования",
    "For heavy use": "Для интенсивного использования",
    "Purchase": "Купить",
    "More usage": "Больше использования",
    "Text models, e.g., M3.1 Flash": "Текстовые модели, напр. M3.1 Flash",
    "Image and speech generation": "Генерация изображений и речи",
    "Video, image, and speech generation": "Генерация видео, изображений и речи",
    "Web search and multimodal understanding": "Веб-поиск и мультимодальное понимание",
    "MiniMax Code on web, desktop, TUI, iOS, and Android": "MiniMax Code на вебе, ПК, TUI, iOS и Android",
    "API key for AI agents and coding tools": "API-ключ для ИИ-агентов и инструментов кодирования",
    "Priority access during peak hours": "Приоритетный доступ в часы пик",
    "Early access to new features": "Ранний доступ к новым функциям",
  };

  function plural(n, forms) {
    const a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return forms[2];
    if (b > 1 && b < 5) return forms[1];
    if (b === 1) return forms[0];
    return forms[2];
  }

  const RULES = [
    [/(\d+(?:[.,]\d+)?)\s*[×x]\s*Go usage\b/gi, (m, p1) => `${p1}× использования Go`],
    [/\$(\d+(?:[.,]\d+)?)\s*\/\s*(?:month|mo)\b/gi, (m, p1) => `$${p1} / месяц`],
    [/\$(\d+(?:[.,]\d+)?)\s*\/\s*(?:year|yr)\b/gi, (m, p1) => `$${p1} / год`],
    [/\bper month\b/gi, "в месяц"],
    [/\bper year\b/gi, "в год"],
    [/\/month\b/gi, "/месяц"],
    [/\/year\b/gi, "/год"],
    [/\bSave\s+(\d+)%/gi, (m, p1) => `Скидка ${p1}%`],
    [/\b(\d+)\s+tokens?\b/gi, (m, p1) => `${p1} ${plural(p1, ["токен", "токена", "токенов"])}`],
    [/\b(\d+)\s+credits?\b/gi, (m, p1) => `${p1} ${plural(p1, ["кредит", "кредита", "кредитов"])}`],
    [/\b(\d+)\s+days?\b/gi, (m, p1) => `${p1} ${plural(p1, ["день", "дня", "дней"])}`],
    [/\b(\d+)\s+messages?\b/gi, (m, p1) => `${p1} ${plural(p1, ["сообщение", "сообщения", "сообщений"])}`],
    [/\b(\d+)\s+tasks?\b/gi, (m, p1) => `${p1} ${plural(p1, ["задача", "задачи", "задач"])}`],
    [/\b(\d+)\s+minutes?\b/gi, (m, p1) => `${p1} ${plural(p1, ["минута", "минуты", "минут"])}`],
    [/\b(\d+)\s+hours?\b/gi, (m, p1) => `${p1} ${plural(p1, ["час", "часа", "часов"])}`],
  ];

  function translateText(s) {
    const trimmed = s.trim();
    if (!trimmed || !/[A-Za-z]/.test(trimmed)) return s;
    let out = EXACT[trimmed];
    if (out !== undefined) return s.replace(trimmed, out);
    out = trimmed;
    for (const [re, repl] of RULES) {
      out = out.replace(re, repl);
    }
    return out === trimmed ? s : s.replace(trimmed, out);
  }

  const SKIP = new Set(["SCRIPT", "STYLE", "CODE", "PRE", "TEXTAREA", "NOSCRIPT"]);

  function walkAndTranslate(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const p = node.parentElement;
        if (!p || SKIP.has(p.tagName)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    let node;
    while ((node = walker.nextNode())) {
      const t = translateText(node.nodeValue);
      if (t !== node.nodeValue) node.nodeValue = t;
    }
  }

  function translateAttrs(root) {
    for (const el of root.querySelectorAll("[placeholder],[title],[aria-label]")) {
      for (const attr of ["placeholder", "title", "aria-label"]) {
        const v = el.getAttribute(attr);
        if (!v) continue;
        const t = translateText(v);
        if (t !== v) el.setAttribute(attr, t);
      }
    }
  }

  let scheduled = false;
  const pendingRoots = new Set();
  function schedule(root) {
    pendingRoots.add(root);
    if (scheduled) return;
    scheduled = true;
    setTimeout(() => {
      scheduled = false;
      for (const r of pendingRoots) {
        walkAndTranslate(r);
        translateAttrs(r);
      }
      pendingRoots.clear();
    }, 120);
  }

  function boot() {
    walkAndTranslate(document.body);
    translateAttrs(document.body);
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        for (const n of m.addedNodes) {
          if (n.nodeType === 1) schedule(n);
        }
        if (m.type === "characterData" && m.target.parentElement) {
          const t = translateText(m.target.nodeValue);
          if (t !== m.target.nodeValue) m.target.nodeValue = t;
        }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
