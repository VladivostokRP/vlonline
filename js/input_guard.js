// js/input_guard.js — блокирует хоткеи (Q/P/Z/E/Й/Ц/Ф/Ы/В и т.д.) в полях ввода
(function() {
    'use strict';

    // Список кодов клавиш, которые открывают функции
    const HOTKEY_CODES = new Set([
        'KeyQ', 'KeyP', 'KeyZ', 'KeyE', 'KeyT', 'KeyI', 'KeyF', 'KeyG',
        'KeyY', 'KeyU', 'KeyO', 'KeyJ', 'KeyK', 'KeyL', 'KeyN', 'KeyM',
        'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyR', 'KeyC', 'KeyV', 'KeyB',
        'KeyH', 'KeyX', 'KeySpace', 'Escape', 'Tab', 'Enter',
        'Slash', 'NumpadDivide', 'Backquote', 'Digit1', 'Digit2', 'Digit3',
        'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0'
    ]);

    window.addEventListener('keydown', (e) => {
        const el = document.activeElement;
        if (!el) return;

        const tag = el.tagName;
        const isInput = (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable);

        if (!isInput) return;

        // Если это скрытый инпут чата — пропускаем (чат сам обрабатывает)
        if (el.id === 'vl-hidden-chat-input' || el.style.opacity === '0') return;

        // Блокируем хоткеи
        if (HOTKEY_CODES.has(e.code)) {
            e.stopImmediatePropagation();
            e.preventDefault();
        }
    }, true); // capture phase — перехватываем ДО всех остальных обработчиков

    console.log('[InputGuard] Инициализирован. Хоткеи заблокированы в полях ввода.');
})();
