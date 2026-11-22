import { useRef, useState } from 'react';
import { buildQuoteSummary, whatsappUrl } from '../lib/quote';

function brDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '';
}

export default function Quote({ whatsappNumber, serviceOptions = [] }) {
  const formRef = useRef(null);
  const nameRef = useRef(null);
  const [errors, setErrors] = useState({});
  const [summary, setSummary] = useState('');
  const [copyMsg, setCopyMsg] = useState('');

  const onSubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(formRef.current);
    const name = String(fd.get('name') || '').trim();
    const car = String(fd.get('car') || '').trim();
    const services = fd.getAll('services').map(String);
    const date = brDate(String(fd.get('date') || ''));

    const next = {};
    if (!name) next.name = 'Digite seu nome.';
    if (!car) next.car = 'Digite o modelo do carro.';
    if (!services.length) next.services = 'Escolha pelo menos um serviço.';
    setErrors(next);
    if (Object.keys(next).length) {
      // O foco vai para o primeiro campo inválido DESTA tentativa; o DOM só muda depois do setErrors.
      const firstId = next.name ? 'q-name' : next.car ? 'q-car' : 'q-svc-err';
      requestAnimationFrame(() => document.getElementById(firstId)?.focus());
      return;
    }
    setCopyMsg('');
    setSummary(buildQuoteSummary({ name, car, services, date }));
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summary);
      setCopyMsg('Resumo copiado.');
    } catch {
      setCopyMsg('Não deu para copiar. Selecione o texto e copie à mão.');
    }
  };

  const edit = () => {
    setSummary('');
    setCopyMsg('');
    requestAnimationFrame(() => nameRef.current && nameRef.current.focus());
  };

  const today = new Date();
  const min = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const done = Boolean(summary);

  return (
    <section className="quote" id="orcamento" aria-labelledby="quote-title">
      <div className="quote__inner">
        <header className="quote__head">
          <h2 id="quote-title" className="quote__title">
            Peça o orçamento
          </h2>
          <p className="quote__lead">Conte o carro e o que ele precisa. O resumo sai pronto para o WhatsApp.</p>
        </header>

        <form
          ref={formRef}
          className="quote__form"
          method="post"
          action="#orcamento"
          noValidate
          hidden={done}
          onSubmit={onSubmit}
        >
          <div className="quote__field">
            <label htmlFor="q-name">Seu nome</label>
            <input
              ref={nameRef}
              id="q-name"
              name="name"
              type="text"
              autoComplete="name"
              maxLength={80}
              aria-invalid={errors.name ? 'true' : undefined}
              aria-describedby={errors.name ? 'q-name-err' : undefined}
            />
            {errors.name && (
              <p className="quote__error" id="q-name-err">
                {errors.name}
              </p>
            )}
          </div>

          <div className="quote__field">
            <label htmlFor="q-car">Carro (marca e modelo)</label>
            <input
              id="q-car"
              name="car"
              type="text"
              inputMode="text"
              autoComplete="off"
              maxLength={80}
              placeholder="Ex.: Civic 2019 preto"
              aria-invalid={errors.car ? 'true' : undefined}
              aria-describedby={errors.car ? 'q-car-err' : undefined}
            />
            {errors.car && (
              <p className="quote__error" id="q-car-err">
                {errors.car}
              </p>
            )}
          </div>

          <fieldset className="quote__field quote__services" aria-describedby={errors.services ? 'q-svc-err' : undefined}>
            <legend>Serviços</legend>
            <div className="quote__checks">
              {serviceOptions.map((s, i) => (
                <label className="quote__check" key={s}>
                  <input type="checkbox" name="services" value={s} id={`q-svc-${i}`} />
                  <span className="quote__box" aria-hidden="true">
                    <svg viewBox="0 0 16 16" width="14" height="14">
                      <path d="M3 8.5l3.2 3L13 4.8" pathLength="1" />
                    </svg>
                  </span>
                  <span>{s}</span>
                </label>
              ))}
            </div>
            {errors.services && (
              <p className="quote__error" id="q-svc-err" tabIndex={-1} data-group-error>
                {errors.services}
              </p>
            )}
          </fieldset>

          <div className="quote__field">
            <label htmlFor="q-date">Data preferida (opcional)</label>
            <input id="q-date" name="date" type="date" min={min} autoComplete="off" />
          </div>

          <button type="submit" className="quote__submit" data-magnetic>
            Gerar resumo
          </button>
        </form>

        <div className="quote__result" aria-live="polite" data-state={done ? 'done' : 'idle'}>
          {done && (
            <div className="quote__card">
              <svg className="quote__ok" viewBox="0 0 52 52" width="52" height="52" aria-hidden="true">
                <circle cx="26" cy="26" r="24" pathLength="1" />
                <path d="M15 27l8 8 14-16" pathLength="1" />
              </svg>
              <p className="quote__done">Resumo pronto. Confira antes de enviar.</p>
              <pre className="quote__summary" id="quote-summary">
                {summary}
              </pre>
              <div className="quote__actions">
                <a
                  className="quote__wa"
                  data-whatsapp
                  href={whatsappUrl(whatsappNumber, summary)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Enviar pelo WhatsApp
                </a>
                <button type="button" className="quote__ghost" onClick={copy}>
                  Copiar resumo
                </button>
                <button type="button" className="quote__ghost" onClick={edit}>
                  Editar
                </button>
              </div>
              <p className="quote__copy-msg" role="status">
                {copyMsg}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
