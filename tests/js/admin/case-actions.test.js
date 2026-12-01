import { afterEach, describe, expect, test } from '@jest/globals';
import { clearAdminDom, loadAdminApp } from './helpers.js';

afterEach(clearAdminDom);

describe('case action module', () => {
    test('meeting date is enabled only when scheduling a notice', async () => {
        await loadAdminApp('<select data-review-action><option value="review">Review</option><option value="notice">Schedule notice</option></select><input data-meeting-date>');
        const action = document.querySelector('[data-review-action]');
        const date = document.querySelector('[data-meeting-date]');

        expect(date.disabled).toBe(true);
        expect(date.required).toBe(false);
        action.value = 'notice';
        action.dispatchEvent(new Event('change'));
        expect(date.disabled).toBe(false);
        expect(date.required).toBe(true);
        action.value = 'review';
        action.dispatchEvent(new Event('change'));
        expect(date.disabled).toBe(true);
        expect(date.required).toBe(false);
    });

    test.each(['review', 'return', 'confirm', 'dismiss'])('%s action does not require a meeting date', async (value) => {
        await loadAdminApp(`<select data-review-action><option value="${value}" selected>${value}</option><option value="notice">Schedule notice</option></select><input data-meeting-date>`);

        const date = document.querySelector('[data-meeting-date]');
        expect(date.disabled).toBe(true);
        expect(date.required).toBe(false);
    });

    test('a preselected notice action enables the meeting date on page load', async () => {
        await loadAdminApp('<select data-review-action><option value="review">Review</option><option value="notice" selected>Schedule notice</option></select><input data-meeting-date>');

        expect(document.querySelector('[data-meeting-date]').disabled).toBe(false);
        expect(document.querySelector('[data-meeting-date]').required).toBe(true);
    });

    test('changing away from notice disables but preserves the selected meeting date', async () => {
        await loadAdminApp('<select data-review-action><option value="notice" selected>Schedule notice</option><option value="review">Review</option></select><input data-meeting-date value="2026-12-12T10:30">');
        const action = document.querySelector('[data-review-action]');
        const date = document.querySelector('[data-meeting-date]');
        action.value = 'review';
        action.dispatchEvent(new Event('change'));

        expect(date.disabled).toBe(true);
        expect(date.required).toBe(false);
        expect(date.value).toBe('2026-12-12T10:30');
    });
});
