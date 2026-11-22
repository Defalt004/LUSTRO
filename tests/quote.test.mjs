import test from 'node:test';
import assert from 'node:assert/strict';
import { buildQuoteSummary, whatsappUrl } from '../src/lib/quote.js';

test('texto com acentos, &, #, emoji e % volta idêntico', () => {
  const text = buildQuoteSummary({ name: 'João & Maria #1 100% 🚗', car: 'Citroën Ç', services: ['Polimento'], date: '' });
  const url = whatsappUrl('5511912345678', text);
  const param = new URL(url).searchParams.get('text');
  assert.equal(param, text);
  assert.equal(decodeURIComponent(url.split('?text=')[1]), text);
});

test('nome de 2000 caracteres gera resumo <= 1500', () => {
  const s = buildQuoteSummary({ name: 'a'.repeat(2000), car: 'b'.repeat(2000), services: ['c'.repeat(2000)], date: 'd'.repeat(2000) });
  assert.ok(s.length <= 1500);
});

test('nome vazio -> cliente não informado', () => {
  assert.ok(buildQuoteSummary({ name: '  ', car: 'x' }).includes('cliente não informado'));
  assert.ok(buildQuoteSummary({}).includes('cliente não informado'));
});

test('services ausente não lança', () => {
  const s = buildQuoteSummary({ name: 'Ana', car: 'Gol', date: '' });
  assert.ok(s.includes('Serviços: a definir'));
  assert.ok(s.includes('Data preferida: a combinar'));
});

test('whatsappUrl só dígitos', () => {
  assert.equal(whatsappUrl('+55 (11) 91234-5678', 'oi'), 'https://wa.me/5511912345678?text=oi');
});

test('<script> no nome não aparece com <', () => {
  const s = buildQuoteSummary({ name: '<script>alert(1)</script>', car: '<b>x</b>', services: ['<i>y</i>'] });
  assert.ok(!s.includes('<'));
  assert.ok(!s.includes('>'));
});
