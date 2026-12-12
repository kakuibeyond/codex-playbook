import { snapshotPlaces, toCsv } from './csv.mjs';
import { downloadCsv } from './download.mjs';

export function createExportController({ getResults, generate = toCsv, download = downloadCsv, onChange = () => {} }) {
  let busy = false;
  let error = '';
  const getState = () => ({ busy, error });
  const finish = () => { busy = false; onChange(getState()); };
  const fail = () => { error = '导出失败，请重试'; };

  function run() {
    if (busy) return;
    try {
      const rows = getResults();
      if (!rows.length) return;
      busy = true;
      error = '';
      const snapshot = snapshotPlaces(rows);
      onChange(getState());
      const result = generate(snapshot);
      if (result && typeof result.then === 'function') {
        return Promise.resolve(result).then(download).catch(fail).finally(finish);
      }
      download(result);
    } catch {
      fail();
    }
    finish();
  }
  return { run, getState };
}
