import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {ErrorBoundary} from './components/ErrorBoundary.tsx';
import './index.css';

function renderFatalFallback(title: string, detail: string): void {
  const rootEl = document.getElementById('root');
  if (!rootEl) return;

  // Safe DOM construction without raw HTML injection
  rootEl.textContent = '';

  const wrapper = document.createElement('div');
  wrapper.style.minHeight = '100dvh';
  wrapper.style.backgroundColor = '#060608';
  wrapper.style.color = '#f4f4f5';
  wrapper.style.display = 'flex';
  wrapper.style.flexDirection = 'column';
  wrapper.style.alignItems = 'center';
  wrapper.style.justifyContent = 'center';
  wrapper.style.padding = '24px';
  wrapper.style.fontFamily = 'sans-serif';

  const box = document.createElement('div');
  box.style.maxWidth = '420px';
  box.style.width = '100%';
  box.style.backgroundColor = '#111115';
  box.style.border = '1px solid rgba(220,38,38,0.5)';
  box.style.borderRadius = '16px';
  box.style.padding = '20px';

  const h1 = document.createElement('h1');
  h1.textContent = title;
  h1.style.fontSize = '18px';
  h1.style.fontWeight = '700';
  h1.style.color = '#ef4444';
  h1.style.margin = '0 0 10px 0';

  const p = document.createElement('p');
  p.textContent = detail;
  p.style.fontSize = '13px';
  p.style.color = '#d4d4d8';
  p.style.wordBreak = 'break-word';
  p.style.margin = '0 0 16px 0';

  const btn = document.createElement('button');
  btn.textContent = '再読み込み';
  btn.style.width = '100%';
  btn.style.height = '44px';
  btn.style.borderRadius = '12px';
  btn.style.border = 'none';
  btn.style.backgroundColor = '#dc2626';
  btn.style.color = '#ffffff';
  btn.style.fontWeight = '600';
  btn.style.cursor = 'pointer';
  btn.onclick = () => window.location.reload();

  box.appendChild(h1);
  box.appendChild(p);
  box.appendChild(btn);
  wrapper.appendChild(box);
  rootEl.appendChild(wrapper);
}

window.addEventListener('error', (event) => {
  const msg =
    event.error instanceof Error
      ? `${event.error.message}`
      : event.message || '不明なエラーが発生しました';
  renderFatalFallback('起動エラー', msg);
});

window.addEventListener('unhandledrejection', (event) => {
  const reason =
    event.reason instanceof Error
      ? event.reason.message
      : String(event.reason || '非同期エラーが発生しました');
  renderFatalFallback('非同期エラー', reason);
});

const rootElement = document.getElementById('root');
if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StrictMode>,
  );
}
