import React, { useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import { ArrowLeftRight, Check, ChevronDown, CircleHelp, FileSpreadsheet, Files, ListFilter, Minus, Plus, Sparkles, Upload, X } from 'lucide-react';
import { readSplitFile, splitRows, createSplitFiles } from './split';
import { commonRows, delimit, excludeRows, parseCsvData, supported, undelimit } from './core';

const emptySheet = { name: '', headers: [], rows: [], fileName: '' };

async function readFile(file) {
  const ext = file.name.toLowerCase().slice(file.name.lastIndexOf('.'));
  if (!supported.includes(ext)) throw new Error(`فرمت ${ext} پشتیبانی نمی‌شود.`);
  if (ext === '.csv') {
    const text = await file.text();
    const { headers, rows } = parseCsvData(text);
    return { name: 'CSV', headers, rows, fileName: file.name };
  }
  const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array' });
  const name = workbook.SheetNames[0];
  if (!name) throw new Error('در این فایل برگه‌ای پیدا نشد.');
  const sheet = workbook.Sheets[name];
  const rows = XLSX.utils.sheet_to_json(sheet, { defval: '', raw: false });
  const headers = rows.length ? Object.keys(rows[0]) : (XLSX.utils.sheet_to_json(sheet, { header: 1 })[0] || []);
  return { name, headers, rows, fileName: file.name };
}

function FileDrop({ label, hint, multiple, files, onFiles, compact = false }) {
  return <label className={`dropzone ${compact ? 'compact' : ''}`}>
    <input type="file" accept=".csv,.xlsx,.xls" multiple={multiple} onChange={e => { onFiles(Array.from(e.target.files || [])); e.target.value = ''; }} />
    <span className="upload-icon"><Upload size={19} /></span><span className="drop-copy"><b>{label}</b><small>{hint}</small></span>
    {files?.length > 0 && <span className="file-count">{files.length} فایل</span>}
  </label>;
}

function Select({ value, onChange, options, placeholder }) {
  return <div className="select-wrap"><select value={value} onChange={e => onChange(e.target.value)}><option value="">{placeholder}</option>{options.map(x => <option key={x} value={x}>{x}</option>)}</select><ChevronDown size={15} /></div>;
}

export default function App() {
  const [splitSheet, setSplitSheet] = useState(null);
  const [splitMode, setSplitMode] = useState('parts');
  const [splitAmount, setSplitAmount] = useState('');
  const [splitError, setSplitError] = useState('');
  const [savingParts, setSavingParts] = useState(false);
  const [mode, setMode] = useState('exclude');
  const [masterFile, setMasterFile] = useState(null);
  const [childFiles, setChildFiles] = useState([]);
  const [master, setMaster] = useState(emptySheet);
  const [children, setChildren] = useState([]);
  const [column, setColumn] = useState('');
  const [childColumns, setChildColumns] = useState([]);
  const [trim, setTrim] = useState(true);
  const [caseSensitive, setCaseSensitive] = useState(true);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [delimiterMode, setDelimiterMode] = useState('delimit');
  const [input, setInput] = useState('');
  const [separator, setSeparator] = useState(',');
  const [prefix, setPrefix] = useState('');
  const [suffix, setSuffix] = useState('');
  const [notice, setNotice] = useState('');

  const ready = master.rows.length > 0 && column && children.length > 0 && childColumns.every(Boolean);
  const outputText = useMemo(() => {
    try { return delimiterMode === 'delimit' ? delimit(input, separator, prefix, suffix) : undelimit(input, separator, prefix, suffix); }
    catch { return ''; }
  }, [input, separator, prefix, suffix, delimiterMode]);

  async function loadMaster(files) {
    setError(''); setResult(null); setMasterFile(files[0] || null); setMaster(emptySheet); setColumn('');
    if (!files[0]) return;
    try { const parsed = await readFile(files[0]); setMaster(parsed); setColumn(parsed.headers[0] || ''); }
    catch (e) { setError(e.message); }
  }
  async function loadChildren(files) {
    setError(''); setResult(null); setChildFiles(files);
    try {
      const parsed = await Promise.all(files.map(readFile));
      setChildren(parsed); setChildColumns(parsed.map(s => s.headers.includes(column) ? column : s.headers[0] || ''));
    } catch (e) { setError(e.message); setChildren([]); }
  }
  function updateColumn(value) {
    setColumn(value); setChildColumns(children.map(s => s.headers.includes(value) ? value : s.headers[0] || '')); setResult(null);
  }
  function runMatch() {
    setError('');
    if (!ready) return;
    try {
      const rows = mode === 'exclude'
        ? excludeRows(master.rows, column, children.map((s, i) => s.rows.map(row => ({ [column]: row[childColumns[i]] }))), { trim, caseSensitive })
        : commonRows(master.rows, column, children.map((s, i) => s.rows.map(row => ({ [column]: row[childColumns[i]] }))), { trim, caseSensitive });
      setResult(rows); setNotice(`${rows.length.toLocaleString('fa-IR')} ردیف آماده ذخیره است.`);
    } catch (e) { setError(e.message); }
  }
  async function saveResult(format) {
    if (!result) return;
    let blob, filename;
    if (format === 'csv') {
      blob = new Blob(['\uFEFF', Papa.unparse(result, { columns: master.headers })], { type: 'text/csv;charset=utf-8' });
      filename = 'exclude-tool-result.csv';
    } else {
      const ws = XLSX.utils.json_to_sheet(result, { header: master.headers });
      const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'نتیجه');
      const bytes = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      blob = new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      filename = 'exclude-tool-result.xlsx';
    }
    const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = filename; link.click(); URL.revokeObjectURL(link.href);
  }

  async function loadSplit(files) {
    setSplitSheet(null); setSplitError('');
    if (!files[0]) return;
    try { setSplitSheet(await readSplitFile(files[0])); } catch (e) { setSplitError(e.message); }
  }
  async function saveParts() {
    setSplitError('');
    try {
      if (!window.desktop?.saveParts) throw new Error('ذخیره گروهی فقط در برنامه دسکتاپ در دسترس است.');
      setSavingParts(true);
      const files = createSplitFiles(splitSheet, splitMode, Number(splitAmount));
      const saved = await window.desktop.saveParts(files);
      if (!saved.canceled) setNotice(`${saved.count.toLocaleString('fa-IR')} فایل ذخیره شد.`);
    } catch (e) { setSplitError(e.message); } finally { setSavingParts(false); }
  }
  let splitPreview = '';
  if (splitSheet && splitAmount) {
    try { const parts = splitRows(splitSheet.rows, splitMode, Number(splitAmount)); splitPreview = `${parts.length.toLocaleString('fa-IR')} فایل ساخته می‌شود؛ تعداد ردیف‌ها: ${parts.map(p => p.length.toLocaleString('fa-IR')).join('، ')}`; } catch {}
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark"><ListFilter size={20} /></span><span><b>اکسکلود تول</b><small>ابزار هوشمند داده</small></span></div>
      <div className="nav-caption">ابزارها</div>
      <button className={`nav-item ${['exclude', 'common'].includes(mode) ? 'active' : ''}`} onClick={() => setMode('exclude')}><Files size={18} />تطبیق فایل‌ها</button>
      <button className={`nav-item ${mode === 'delimiter' ? 'active' : ''}`} onClick={() => setMode('delimiter')}><ArrowLeftRight size={18} />تبدیل جداکننده</button>
      <button className={`nav-item ${mode === 'split' ? 'active' : ''}`} onClick={() => setMode('split')}><Files size={18} />تقسیم فایل</button>
      <div className="sidebar-bottom"><div className="privacy-card"><span className="privacy-dot"/><div><b>پردازش محلی</b><small>فایل‌های شما از دستگاه خارج نمی‌شوند.</small></div></div><span className="version">نسخه ۱.۲</span></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div className="breadcrumb">ابزارها <span>/</span> {mode === 'delimiter' ? 'تبدیل جداکننده' : mode === 'split' ? 'تقسیم فایل' : 'تطبیق فایل‌ها'}</div><button className="help-button" title="راهنما"><CircleHelp size={18} /></button></header>
      <div className="content">
        {mode === 'split' ? <>
          <div className="page-heading"><div><div className="eyebrow">کار با فایل‌های داده</div><h1>تقسیم فایل</h1><p>فایل را بر اساس تعداد قسمت‌ها یا تعداد ردیف هر قسمت تقسیم کنید.</p></div><span className="heading-icon"><Files size={22}/></span></div>
          <section className="panel"><div className="section-title"><span className="step-number">۱</span><div><h2>انتخاب فایل</h2><p>برگهٔ اول فایل Excel یا فایل CSV پردازش می‌شود.</p></div></div><FileDrop label={splitSheet?.fileName || 'انتخاب فایل'} hint="CSV، XLS یا XLSX" files={splitSheet ? [splitSheet] : []} onFiles={loadSplit}/>{splitSheet && <div className="loaded-meta"><FileSpreadsheet size={15}/>{splitSheet.rows.length.toLocaleString('fa-IR')} ردیف داده</div>}</section>
          <section className="panel"><div className="section-title"><span className="step-number">۲</span><div><h2>روش تقسیم</h2><p>عنوان ستون‌ها در همهٔ فایل‌ها تکرار می‌شود.</p></div></div><div className="segmented"><button className={splitMode === 'parts' ? 'selected' : ''} onClick={() => setSplitMode('parts')}>تعداد فایل‌ها</button><button className={splitMode === 'rows' ? 'selected' : ''} onClick={() => setSplitMode('rows')}>تعداد ردیف هر فایل</button></div><label className="field"><span>{splitMode === 'parts' ? 'تعداد فایل‌های خروجی' : 'تعداد ردیف در هر فایل'}</span><input type="number" min="1" step="1" value={splitAmount} onChange={e => setSplitAmount(e.target.value)} placeholder="مثلاً ۵" /></label><div className="loaded-meta">{splitPreview || (splitMode === 'parts' ? 'ردیف‌های باقی‌مانده به فایل آخر اضافه می‌شوند.' : 'فایل آخر ممکن است ردیف کمتری داشته باشد.')}</div></section>
          {splitError && <div className="alert error"><X size={16}/>{splitError}</div>}
          <div className="run-row"><span>نام فایل‌ها به‌صورت نام اصلی و شمارهٔ قسمت ساخته می‌شود.</span><button className="primary-button run-button" disabled={!splitSheet || !splitAmount || savingParts} onClick={saveParts}>انتخاب پوشه و ذخیره</button></div>
        </> : mode === 'delimiter' ? <>
          <div className="page-heading"><div><div className="eyebrow">ابزار تبدیل متن</div><h1>تبدیل جداکننده</h1><p>مقادیر ستونی را به یک خط تبدیل کنید یا دوباره به ستون برگردانید.</p></div><span className="heading-icon"><ArrowLeftRight size={22}/></span></div>
          <section className="panel delimiter-panel">
            <div className="segmented"><button className={delimiterMode === 'delimit' ? 'selected' : ''} onClick={() => setDelimiterMode('delimit')}>ستون به متن</button><button className={delimiterMode === 'undelimit' ? 'selected' : ''} onClick={() => setDelimiterMode('undelimit')}>متن به ستون</button></div>
            <div className="field-grid"><label className="field"><span>جداکننده</span><input value={separator} onChange={e => setSeparator(e.target.value)} placeholder="," /></label><label className="field"><span>پیشوند هر مقدار <em>اختیاری</em></span><input value={prefix} onChange={e => setPrefix(e.target.value)} placeholder="مثلاً '" /></label><label className="field"><span>پسوند هر مقدار <em>اختیاری</em></span><input value={suffix} onChange={e => setSuffix(e.target.value)} placeholder="مثلاً '" /></label></div>
            <div className="text-columns"><label className="field"><span>ورودی <small>{delimiterMode === 'delimit' ? 'هر مقدار در یک خط' : 'مقادیر جداشده با delimiter'}</small></span><textarea dir="auto" value={input} onChange={e => setInput(e.target.value)} placeholder={delimiterMode === 'delimit' ? 'هر مقدار را در یک خط وارد کنید…' : "'مقدار۱','مقدار۲','مقدار۳'"}/></label><div className="convert-arrow"><ArrowLeftRight size={18}/></div><label className="field"><span>نتیجه <small>به‌روزرسانی خودکار</small></span><textarea dir="auto" readOnly value={outputText} placeholder="نتیجه اینجا نمایش داده می‌شود…"/></label></div>
            <div className="panel-footer"><span>{outputText ? `${(delimiterMode === 'delimit' ? input.split(/\r?\n/).filter(x => x.trim()).length : outputText.split(/\r?\n/).filter(x => x.trim()).length).toLocaleString('fa-IR')} مقدار` : 'برای شروع، مقادیر را در کادر ورودی وارد کنید.'}</span><button className="primary-button" disabled={!outputText} onClick={async () => { await navigator.clipboard?.writeText(outputText); setNotice('نتیجه کپی شد.'); }}><Check size={16}/>کپی نتیجه</button></div>
          </section>
        </> : <>
          <div className="page-heading"><div><div className="eyebrow">کار با فایل‌های داده</div><h1>تطبیق و پاک‌سازی فایل‌ها</h1><p>فایل مستر و فایل‌های فرعی را انتخاب کنید و نتیجه را ذخیره کنید.</p></div><span className="heading-icon"><Sparkles size={22}/></span></div>
          <div className="mode-cards"><button className={`mode-card ${mode === 'exclude' ? 'chosen' : ''}`} onClick={() => { setMode('exclude'); setResult(null); }}><span className="mode-icon exclude"><Minus size={18}/></span><span><b>حذف موارد تکراری</b><small>موارد موجود در فایل‌های فرعی از مستر حذف می‌شوند.</small></span><span className="radio-dot"/></button><button className={`mode-card ${mode === 'common' ? 'chosen' : ''}`} onClick={() => { setMode('common'); setResult(null); }}><span className="mode-icon common"><Check size={18}/></span><span><b>یافتن موارد مشترک</b><small>فقط ردیف‌هایی می‌مانند که در تمام فایل‌ها هستند.</small></span><span className="radio-dot"/></button></div>
          <section className="panel files-panel"><div className="section-title"><span className="step-number">۱</span><div><h2>انتخاب فایل‌ها</h2><p>فایل‌های CSV یا Excel را بارگذاری کنید.</p></div></div>
            <div className="upload-grid"><div><div className="label-row"><b>فایل مستر</b><span>فایل اصلی</span></div><FileDrop label={masterFile?.name || 'انتخاب فایل مستر'} hint="CSV، XLS یا XLSX" files={masterFile ? [masterFile] : []} onFiles={loadMaster}/>{master.rows.length > 0 && <div className="loaded-meta"><FileSpreadsheet size={15}/>{master.rows.length.toLocaleString('fa-IR')} ردیف <span>·</span>{master.name}</div>}</div><div><div className="label-row"><b>فایل‌های فرعی</b><span>یک یا چند فایل</span></div><FileDrop label="افزودن فایل‌های فرعی" hint="CSV، XLS یا XLSX · چندانتخابی" multiple files={childFiles} onFiles={loadChildren}/>{children.length > 0 && <div className="loaded-meta"><Check size={15}/>{children.length.toLocaleString('fa-IR')} فایل بارگذاری شد</div>}</div></div>
          </section>
          <section className="panel columns-panel"><div className="section-title"><span className="step-number">۲</span><div><h2>انتخاب ستون‌های مقایسه</h2><p>ستونی که مقادیر مشترک را در فایل‌ها دارد انتخاب کنید.</p></div></div>
            <div className="column-row"><div className="column-select"><label>ستون در فایل مستر</label><Select value={column} onChange={updateColumn} options={master.headers} placeholder="یک ستون انتخاب کنید"/></div>{children.map((sheet, i) => <div className="column-select" key={sheet.fileName}><label>ستون در {sheet.fileName}</label><Select value={childColumns[i] || ''} onChange={v => setChildColumns(childColumns.map((x, n) => n === i ? v : x))} options={sheet.headers} placeholder="ستون متناظر را انتخاب کنید"/></div>)}</div>
            <div className="options-row"><label className="check-option"><input type="checkbox" checked={trim} onChange={e => setTrim(e.target.checked)}/><span>نادیده گرفتن فاصله‌های ابتدا و انتها</span></label><label className="check-option"><input type="checkbox" checked={caseSensitive} onChange={e => setCaseSensitive(e.target.checked)}/><span>حساس به حروف بزرگ و کوچک</span></label></div>
          </section>
          {error && <div className="alert error"><X size={16}/>{error}</div>}
          {result && <section className="result-panel"><div className="result-summary"><span className="result-check"><Check size={18}/></span><div><b>نتیجه آماده است</b><small>{result.length.toLocaleString('fa-IR')} ردیف از {master.rows.length.toLocaleString('fa-IR')} ردیف مستر</small></div></div><div className="save-actions"><button className="secondary-button" onClick={() => saveResult('csv')}>ذخیره CSV</button><button className="primary-button" onClick={() => saveResult('xlsx')}>ذخیره Excel</button></div></section>}
          <div className="run-row"><span><Sparkles size={15}/>پردازش امن و محلی روی دستگاه شما</span><button className="primary-button run-button" disabled={!ready} onClick={runMatch}>{mode === 'exclude' ? 'حذف و نمایش نتیجه' : 'پیدا کردن موارد مشترک'}<ArrowLeftRight size={16}/></button></div>
        </>}
      </div>
      {notice && <button className="toast" onClick={() => setNotice('')}><Check size={16}/>{notice}<X size={14}/></button>}
    </main>
  </div>;
}
