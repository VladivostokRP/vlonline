// js/input_guard.js — блокирует ВСЕ хоткеи когда фокус на input/textarea/select
(function() {
    'use strict';

    // Все коды клавиш которые могут быть хоткеями
    const HOTKEY_CODES = new Set([
        'KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP',
        'KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL',
        'KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM',
        'Space', 'Escape', 'Tab', 'Enter', 'Backspace', 'Delete',
        'Slash', 'NumpadDivide', 'Backquote',
        'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0',
        'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
        'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12'
    ]);

    // Глобальный перехватчик на capture phase (срабатывает ДО всех остальных)
    window.addEventListener('keydown', (e) => {
        const el = document.activeElement;
        if (!el) return;

        const tag = el.tagName;
        const isInput = (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable);

        if (!isInput) return;

        // Блокируем ВСЕ хоткеи в полях ввода
        if (HOTKEY_CODES.has(e.code) || e.key.length === 1) {
            e.stopImmediatePropagation();
            e.preventDefault();
        }
    }, true); // capture phase = true (срабатывает первым)

    // Также блокируем keyup для тех же клавиш
    window.addEventListener('keyup', (e) => {
        const el = document.activeElement;
        if (!el) return;

        const tag = el.tagName;
        const isInput = (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable);

        if (!isInput) return;

        if (HOTKEY_CODES.has(e.code)) {
            e.stopImmediatePropagation();
            e.preventDefault();
        }
    }, true);

    console.log('[InputGuard] Инициализирован. Все хоткеи заблокированы в полях ввода.');
})();
