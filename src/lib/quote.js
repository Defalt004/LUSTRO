const MAX_TOTAL = 1500;
const MAX_FIELD = 200;

function clean(value, max = MAX_FIELD) {
  const s = String(value ?? '')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return s.length > max ? s.slice(0, max - 1).trimEnd() + '…' : s;
}

export function buildQuoteSummary({ name, car, services, date } = {}) {
  const list = (Array.isArray(services) ? services : [])
    .map((s) => clean(s, 80))
    .filter(Boolean)
    .join(', ');
  const text = [
    'Olá! Quero um orçamento na LUSTRO.',
    `Nome: ${clean(name) || 'cliente não informado'}`,
    `Carro: ${clean(car) || 'não informado'}`,
    `Serviços: ${clean(list, 600) || 'a definir'}`,
    `Data preferida: ${clean(date) || 'a combinar'}`,
  ].join('\n');
  return text.length > MAX_TOTAL ? text.slice(0, MAX_TOTAL - 1) + '…' : text;
}

export function whatsappUrl(number, text) {
  const digits = String(number ?? '').replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(text ?? '')}`;
}
