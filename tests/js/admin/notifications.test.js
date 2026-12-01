import { afterEach, describe, expect, jest, test } from '@jest/globals';
import { clearAdminDom, loadAdminApp } from './helpers.js';

afterEach(clearAdminDom);

describe('notifications and header menus module', () => {
    test('dismiss button removes its notification', async () => {
        await loadAdminApp('<div data-notification><p>Saved successfully</p><button data-dismiss-notification>Dismiss</button></div>');
        document.querySelector('[data-dismiss-notification]').click();
        expect(document.querySelector('[data-notification]')).toBeNull();
    });

    test('opening one header menu closes the other', async () => {
        await loadAdminApp('<details class="insights-menu"><summary>Insights</summary></details><details class="account-menu"><summary>Account</summary></details>');
        const insights = document.querySelector('.insights-menu');
        const account = document.querySelector('.account-menu');
        insights.open = true;
        insights.dispatchEvent(new Event('toggle'));
        account.open = true;
        account.dispatchEvent(new Event('toggle'));
        expect(insights.open).toBe(false);
        expect(account.open).toBe(true);
    });

    test('Escape closes the open menu and returns focus to its summary', async () => {
        await loadAdminApp('<details class="account-menu" open><summary>Account</summary></details>');
        const account = document.querySelector('.account-menu');
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        expect(account.open).toBe(false);
        expect(document.activeElement).toBe(account.querySelector('summary'));
    });

    test('dismissing one notification leaves other notifications visible', async () => {
        await loadAdminApp('<div data-notification id="success"><button data-dismiss-notification>Dismiss</button></div><div data-notification id="error"><p>Still visible</p></div>');
        document.querySelector('#success [data-dismiss-notification]').click();

        expect(document.querySelector('#success')).toBeNull();
        expect(document.querySelector('#error')).not.toBeNull();
    });

    test('clicking outside closes all open header menus', async () => {
        await loadAdminApp('<details class="insights-menu" open><summary>Insights</summary></details><details class="account-menu" open><summary>Account</summary></details><main id="outside">Page</main>');
        document.querySelector('#outside').dispatchEvent(new MouseEvent('click', { bubbles: true }));

        expect(document.querySelector('.insights-menu').open).toBe(false);
        expect(document.querySelector('.account-menu').open).toBe(false);
    });

    test('clicking inside an open menu does not close it', async () => {
        await loadAdminApp('<details class="account-menu" open><summary>Account</summary><a id="inside" href="/admin/settings">Settings</a></details>');
        document.querySelector('#inside').dispatchEvent(new MouseEvent('click', { bubbles: true }));

        expect(document.querySelector('.account-menu').open).toBe(true);
    });

    test('canceling a destructive confirmation prevents form submission', async () => {
        await loadAdminApp('<form><button data-confirm="Apply this case action?">Save</button></form>');
        const confirm = jest.spyOn(window, 'confirm').mockReturnValue(false);
        const event = new Event('submit', { bubbles: true, cancelable: true });
        document.querySelector('form').dispatchEvent(event);

        expect(confirm).toHaveBeenCalledWith('Apply this case action?');
        expect(event.defaultPrevented).toBe(true);
        confirm.mockRestore();
    });

    test('accepting a destructive confirmation allows form submission', async () => {
        await loadAdminApp('<form><button data-confirm="Apply this case action?">Save</button></form>');
        const confirm = jest.spyOn(window, 'confirm').mockReturnValue(true);
        const event = new Event('submit', { bubbles: true, cancelable: true });
        document.querySelector('form').dispatchEvent(event);

        expect(confirm).toHaveBeenCalledWith('Apply this case action?');
        expect(event.defaultPrevented).toBe(false);
        confirm.mockRestore();
    });

    test('Escape with no open header menu leaves focus unchanged', async () => {
        await loadAdminApp('<button id="focus-target">Focus</button><details class="account-menu"><summary>Account</summary></details>');
        const target = document.querySelector('#focus-target');
        target.focus();
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

        expect(document.activeElement).toBe(target);
        expect(document.querySelector('.account-menu').open).toBe(false);
    });

    test('dismiss control outside a notification does not throw', async () => {
        await loadAdminApp('<button data-dismiss-notification>Dismiss</button>');

        expect(() => document.querySelector('[data-dismiss-notification]').click()).not.toThrow();
    });
});
