import { afterEach, describe, expect, test } from '@jest/globals';
import { clearAdminDom, loadAdminApp } from './helpers.js';

afterEach(clearAdminDom);

describe('incident intake module', () => {
    test('Other violation reveals and requires the custom field', async () => {
        await loadAdminApp('<select id="violation-select"><option value="12">Uniform</option><option value="other">Other</option></select><div id="other-violation-field"><input></div>');
        const select = document.querySelector('#violation-select');
        const field = document.querySelector('#other-violation-field');
        const input = field.querySelector('input');

        expect(field.hidden).toBe(true);
        expect(input.disabled).toBe(true);
        select.value = 'other';
        select.dispatchEvent(new Event('change'));
        expect(field.hidden).toBe(false);
        expect(input.required).toBe(true);
        expect(input.disabled).toBe(false);
        select.value = '12';
        select.dispatchEvent(new Event('change'));
        expect(field.hidden).toBe(true);
        expect(input.required).toBe(false);
        expect(input.disabled).toBe(true);
    });

    test('submitting a report locks the button and blocks duplicate submissions', async () => {
        await loadAdminApp('<form data-incident-form><button>Submit report for processing</button></form>');
        const form = document.querySelector('form');
        const button = form.querySelector('button');
        const first = new Event('submit', { bubbles: true, cancelable: true });
        form.dispatchEvent(first);
        expect(first.defaultPrevented).toBe(false);
        expect(form.dataset.submitting).toBe('true');
        expect(button.disabled).toBe(true);
        expect(button.getAttribute('aria-busy')).toBe('true');
        expect(button.textContent).toBe('Submitting report...');

        const duplicate = new Event('submit', { bubbles: true, cancelable: true });
        form.dispatchEvent(duplicate);
        expect(duplicate.defaultPrevented).toBe(true);
    });

    test('pageshow restores the report button and custom violation field', async () => {
        await loadAdminApp('<form data-incident-form data-submitting="true"><button disabled aria-busy="true">Submitting report...</button></form><select id="violation-select"><option value="other" selected>Other</option></select><div id="other-violation-field"><input></div>');
        window.dispatchEvent(new Event('pageshow'));
        const form = document.querySelector('form');
        const button = form.querySelector('button');
        expect(form.dataset.submitting).toBeUndefined();
        expect(button.disabled).toBe(false);
        expect(button.hasAttribute('aria-busy')).toBe(false);
        expect(button.textContent).toBe('Submit report for processing');
        expect(document.querySelector('#other-violation-field').hidden).toBe(false);
    });

    test('a preselected Other option reveals and requires the field on initial load', async () => {
        await loadAdminApp('<select id="violation-select"><option value="other" selected>Other</option></select><div id="other-violation-field"><input></div>');

        expect(document.querySelector('#other-violation-field').hidden).toBe(false);
        expect(document.querySelector('#other-violation-field input').required).toBe(true);
        expect(document.querySelector('#other-violation-field input').disabled).toBe(false);
    });

    test.each(['1', '12', '99'])('standard violation %s keeps custom entry unavailable', async (value) => {
        await loadAdminApp(`<select id="violation-select"><option value="${value}" selected>Standard violation</option><option value="other">Other</option></select><div id="other-violation-field"><input></div>`);

        const field = document.querySelector('#other-violation-field');
        expect(field.hidden).toBe(true);
        expect(field.querySelector('input').required).toBe(false);
        expect(field.querySelector('input').disabled).toBe(true);
    });

    test('pageshow without an incident form does not throw', async () => {
        await loadAdminApp('<main>Dashboard</main>');

        expect(() => window.dispatchEvent(new Event('pageshow'))).not.toThrow();
    });

    test('pageshow clears a stale busy state after browser back navigation', async () => {
        await loadAdminApp('<form data-incident-form data-submitting="true"><button disabled aria-busy="true">Submitting report...</button></form>');
        window.dispatchEvent(new Event('pageshow'));

        const form = document.querySelector('form');
        const button = form.querySelector('button');
        expect(form.dataset.submitting).toBeUndefined();
        expect(button.disabled).toBe(false);
        expect(button.textContent).toBe('Submit report for processing');
    });

    test('selecting Other updates validation without submitting the report', async () => {
        await loadAdminApp('<form data-incident-form><select id="violation-select"><option value="1">Standard</option><option value="other">Other</option></select><div id="other-violation-field"><input></div><button>Submit report for processing</button></form>');
        const form = document.querySelector('form');
        const select = document.querySelector('#violation-select');
        select.value = 'other';
        select.dispatchEvent(new Event('change'));

        expect(form.dataset.submitting).toBeUndefined();
        expect(document.querySelector('#other-violation-field input').required).toBe(true);
    });

    test('submitting a form outside incident intake does not lock its button', async () => {
        await loadAdminApp('<form><button>Search</button></form><form data-incident-form><button>Submit report for processing</button></form>');
        const ordinaryForm = document.querySelector('form');
        const event = new Event('submit', { bubbles: true, cancelable: true });
        ordinaryForm.dispatchEvent(event);

        expect(ordinaryForm.dataset.submitting).toBeUndefined();
        expect(ordinaryForm.querySelector('button').disabled).toBe(false);
    });

    test('pageshow keeps the normal submit label when intake was not in progress', async () => {
        await loadAdminApp('<form data-incident-form><button>Custom label</button></form>');
        window.dispatchEvent(new Event('pageshow'));

        expect(document.querySelector('form button').textContent).toBe('Submit report for processing');
        expect(document.querySelector('form button').disabled).toBe(false);
    });

    test('changing the violation select without a custom field does not throw', async () => {
        await loadAdminApp('<select id="violation-select"><option value="other">Other</option></select>');
        const select = document.querySelector('#violation-select');

        expect(() => select.dispatchEvent(new Event('change'))).not.toThrow();
    });
});
