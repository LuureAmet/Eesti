const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../js/form-handler.js'), 'utf8');

test('restores every checkbox and radio and clears stale selections', () => {
    const elements = [
        { name: 'symptoms', type: 'checkbox', value: 'a', checked: false },
        { name: 'symptoms', type: 'checkbox', value: 'b', checked: false },
        { name: 'symptoms', type: 'checkbox', value: 'c', checked: true },
        { name: 'other', type: 'checkbox', value: 'yes', checked: true },
        { name: 'choice', type: 'radio', value: 'one', checked: true },
        { name: 'choice', type: 'radio', value: 'two', checked: false },
        { name: 'note', type: 'text', value: '' }
    ];
    const form = { id: 'draft', elements };
    const context = {
        document: { querySelector: () => form, addEventListener: () => {} },
        localStorage: { getItem: () => JSON.stringify({
            formData: { symptoms: ['a', 'b'], choice: 'two', note: 'saved' }
        }) }
    };
    vm.createContext(context);
    vm.runInContext(source, context);
    context.updateProgress = () => {};
    context.showToast = () => {};
    context.loadForm();
    assert.deepEqual(elements.slice(0, 6).map(input => input.checked),
        [true, true, false, false, false, true]);
    assert.equal(elements[6].value, 'saved');
});

test('restores a single checkbox value from older drafts', () => {
    const elements = [
        { name: 'symptoms', type: 'checkbox', value: 'a', checked: false },
        { name: 'symptoms', type: 'checkbox', value: 'b', checked: true }
    ];
    const context = {
        document: { querySelector: () => ({ id: 'draft', elements }), addEventListener: () => {} },
        localStorage: { getItem: () => JSON.stringify({ symptoms: 'a' }) }
    };
    vm.createContext(context);
    vm.runInContext(source, context);
    context.updateProgress = () => {};
    context.showToast = () => {};
    context.loadForm();
    assert.deepEqual(elements.map(input => input.checked), [true, false]);
});
