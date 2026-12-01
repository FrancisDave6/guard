import { jest } from '@jest/globals';

export async function loadAdminApp(markup = '') {
    document.body.innerHTML = markup;
    jest.resetModules();
    return import(new URL('../../../resources/js/app.js', import.meta.url).href);
}

export function clearAdminDom() {
    document.body.innerHTML = '';
}
