import { afterEach, describe, expect, test } from '@jest/globals';
import { clearAdminDom, loadAdminApp } from './helpers.js';

afterEach(clearAdminDom);

describe('admin dashboard module', () => {
    test('selecting a month updates selection, count, and cases link', async () => {
        await loadAdminApp('<section data-monthly-chart><button data-month-label="October" data-month-count="1" data-month-url="/admin/cases?month=2026-10" aria-pressed="true"></button><button data-month-label="November" data-month-count="3" data-month-url="/admin/cases?month=2026-11"></button><span data-chart-month></span><span data-chart-count></span><a data-chart-link></a></section>');
        const buttons = document.querySelectorAll('[data-month-label]');
        buttons[1].click();
        expect(buttons[0].getAttribute('aria-pressed')).toBe('false');
        expect(buttons[1].getAttribute('aria-pressed')).toBe('true');
        expect(document.querySelector('[data-chart-month]').textContent).toBe('November');
        expect(document.querySelector('[data-chart-count]').textContent).toBe('3 reports submitted');
        expect(document.querySelector('[data-chart-link]').getAttribute('href')).toBe('/admin/cases?month=2026-11');
    });

    test('chart buttons support Arrow, Home, and End navigation', async () => {
        await loadAdminApp('<section data-monthly-chart><button data-month-label="October" data-month-count="1" data-month-url="/oct"></button><button data-month-label="November" data-month-count="2" data-month-url="/nov"></button><button data-month-label="December" data-month-count="3" data-month-url="/dec"></button><span data-chart-month></span><span data-chart-count></span><a data-chart-link></a></section>');
        const buttons = [...document.querySelectorAll('[data-month-label]')];
        buttons[0].focus();
        buttons[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
        expect(document.activeElement).toBe(buttons[2]);
        expect(buttons[2].getAttribute('aria-pressed')).toBe('true');
        buttons[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true }));
        expect(document.activeElement).toBe(buttons[0]);
        expect(buttons[0].getAttribute('aria-pressed')).toBe('true');
        buttons[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }));
        expect(document.activeElement).toBe(buttons[2]);
        expect(buttons[2].getAttribute('aria-pressed')).toBe('true');
    });

    test.each([
        ['ArrowRight', 0, 1],
        ['ArrowRight', 2, 0],
        ['ArrowLeft', 0, 2],
        ['ArrowLeft', 1, 0],
    ])('%s moves focus from month index %i to index %i', async (key, from, to) => {
        await loadAdminApp('<section data-monthly-chart><button data-month-label="January" data-month-count="1" data-month-url="/jan"></button><button data-month-label="February" data-month-count="2" data-month-url="/feb"></button><button data-month-label="March" data-month-count="3" data-month-url="/mar"></button><span data-chart-month></span><span data-chart-count></span><a data-chart-link></a></section>');
        const buttons = [...document.querySelectorAll('[data-month-label]')];
        buttons[from].focus();
        buttons[from].dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));

        expect(document.activeElement).toBe(buttons[to]);
        expect(buttons[to].getAttribute('aria-pressed')).toBe('true');
    });

    test('one report uses singular count wording', async () => {
        await loadAdminApp('<section data-monthly-chart><button data-month-label="May" data-month-count="1" data-month-url="/may"></button><span data-chart-month></span><span data-chart-count></span><a data-chart-link></a></section>');
        document.querySelector('[data-month-label]').click();

        expect(document.querySelector('[data-chart-count]').textContent).toBe('1 report submitted');
    });

    test('zero reports use plural count wording', async () => {
        await loadAdminApp('<section data-monthly-chart><button data-month-label="June" data-month-count="0" data-month-url="/june"></button><span data-chart-month></span><span data-chart-count></span><a data-chart-link></a></section>');
        document.querySelector('[data-month-label]').click();

        expect(document.querySelector('[data-chart-count]').textContent).toBe('0 reports submitted');
    });

    test('monthly chart selection is scoped to its own chart', async () => {
        await loadAdminApp('<section data-monthly-chart id="first"><button data-month-label="January" data-month-count="1" data-month-url="/jan"></button><span data-chart-month></span><span data-chart-count></span><a data-chart-link></a></section><section data-monthly-chart id="second"><button data-month-label="July" data-month-count="2" data-month-url="/jul"></button><span data-chart-month></span><span data-chart-count></span><a data-chart-link></a></section>');
        document.querySelector('#first [data-month-label]').click();

        expect(document.querySelector('#first [data-chart-month]').textContent).toBe('January');
        expect(document.querySelector('#second [data-chart-month]').textContent).toBe('');
        expect(document.querySelector('#second [data-chart-count]').textContent).toBe('');
    });

    test('chart with no month buttons initializes without throwing', async () => {
        await expect(loadAdminApp('<section data-monthly-chart><span data-chart-month></span><span data-chart-count></span><a data-chart-link></a></section>')).resolves.toBeDefined();
    });

    test('page without a monthly chart initializes without throwing', async () => {
        await expect(loadAdminApp('<main>Admin page without analytics</main>')).resolves.toBeDefined();
    });

    test('selected chart month has selected class and accessible state', async () => {
        await loadAdminApp('<section data-monthly-chart><button data-month-label="August" data-month-count="4" data-month-url="/aug"></button><span data-chart-month></span><span data-chart-count></span><a data-chart-link></a></section>');
        const button = document.querySelector('[data-month-label]');
        button.click();

        expect(button.classList.contains('is-selected')).toBe(true);
        expect(button.getAttribute('aria-pressed')).toBe('true');
    });

    test.each(['Home', 'End'])('%s navigation prevents the browser default', async (key) => {
        await loadAdminApp('<section data-monthly-chart><button data-month-label="August" data-month-count="4" data-month-url="/aug"></button><button data-month-label="September" data-month-count="5" data-month-url="/sep"></button><span data-chart-month></span><span data-chart-count></span><a data-chart-link></a></section>');
        const button = document.querySelector('[data-month-label]');
        const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
        button.dispatchEvent(event);

        expect(event.defaultPrevented).toBe(true);
    });
});
