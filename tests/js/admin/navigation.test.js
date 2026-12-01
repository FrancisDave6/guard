import { afterEach, describe, expect, test } from '@jest/globals';
import { clearAdminDom, loadAdminApp } from './helpers.js';

afterEach(clearAdminDom);

describe('admin navigation module', () => {
    test('mobile menu toggle opens and closes the sidebar', async () => {
        await loadAdminApp('<button class="mobile-nav-toggle" aria-expanded="false"></button><nav id="office-sidebar"></nav>');
        const toggle = document.querySelector('.mobile-nav-toggle');
        const sidebar = document.querySelector('#office-sidebar');

        toggle.click();
        expect(toggle.getAttribute('aria-expanded')).toBe('true');
        expect(sidebar.classList.contains('is-open')).toBe(true);

        toggle.click();
        expect(toggle.getAttribute('aria-expanded')).toBe('false');
        expect(sidebar.classList.contains('is-open')).toBe(false);
    });

    test('mobile menu closes after a sidebar link is selected', async () => {
        await loadAdminApp('<button class="mobile-nav-toggle" aria-expanded="true"></button><nav id="office-sidebar" class="is-open"><a href="/admin/cases">Cases</a></nav>');
        document.querySelector('#office-sidebar a').click();

        expect(document.querySelector('#office-sidebar').classList.contains('is-open')).toBe(false);
        expect(document.querySelector('.mobile-nav-toggle').getAttribute('aria-expanded')).toBe('false');
    });

    test.each([1, 2, 3])('toggle keeps its expanded state correct after %i click(s)', async (clicks) => {
        await loadAdminApp('<button class="mobile-nav-toggle" aria-expanded="false"></button><nav id="office-sidebar"></nav>');
        const toggle = document.querySelector('.mobile-nav-toggle');
        const sidebar = document.querySelector('#office-sidebar');
        for (let click = 0; click < clicks; click++) toggle.click();

        const shouldBeOpen = clicks % 2 === 1;
        expect(toggle.getAttribute('aria-expanded')).toBe(String(shouldBeOpen));
        expect(sidebar.classList.contains('is-open')).toBe(shouldBeOpen);
    });

    test('clicking a nested sidebar link element closes the mobile menu', async () => {
        await loadAdminApp('<button class="mobile-nav-toggle" aria-expanded="true"></button><nav id="office-sidebar" class="is-open"><a href="/admin/cases"><span>Cases</span></a></nav>');
        document.querySelector('#office-sidebar a span').click();

        expect(document.querySelector('#office-sidebar').classList.contains('is-open')).toBe(false);
        expect(document.querySelector('.mobile-nav-toggle').getAttribute('aria-expanded')).toBe('false');
    });
});
