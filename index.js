import { useState, useRef } from 'react';

const SAMPLE = `เดอะ ไลน์ อโศก-รัชดา เลขที่ 585/241 ชั้น 16 ถนนดินแดง แขวงดินแดง เขตดินแดง กรุงเทพมหานคร 10400
ลิเบอร์ตี้ พาร์ค 2 เลขที่ 55/25 ชั้น 7 ซอยสุขุมวิท 11 แขวงคลองตันเหนือ เขตวัฒนา กรุงเทพมหานคร 10110
โนเบิล แอมเบียนส์ สุขุมวิท 42 เลขที่ 55/217 ชั้น 6 ซอยสุขใจ แขวงพระโขนง เขตคลองเตย กรุงเทพมหานคร 10110
ไลฟ์ สุขุมวิท 62 เลขที่ 54/129 ชั้น 10 ซอยสุขุมวิท 62 แขวงบางจาก เขตพระโขนง กรุงเทพมหานคร 10260`;

function parseAddress(raw, idx) {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const condoMatch = trimmed.match(/^(.+?)\s+เลขที่\s+(\S+)/);
  const floorMatch = trimmed.match(/ชั้น\s+(\S+)/);
  const districtMatch = trimmed.match(/เขต(\S+)/);
  return {
    id: idx,
    condo_name: condoMatch ? condoMatch[1].trim() : trimmed.split(/\s+/).slice(0, 4).join(' '),
    unit_no: condoMatch ? condoMatch[2] : '',
    floor: floorMatch ? floorMatch[1] : '',
    district: districtMatch ? districtMatch[1] : '',
    status: 'pending',
    phones: [],
    line_ids: [],
    summary: '',
  };
}

export default function Home() {
  const [addresses, setAddresses] = useState('');
  const [leads, setLeads] = useState([]);
  const [enriching, setEnriching] = useState(false);
  const abortRef = useRef(null);

  const count = addresses.split('\n').filter(l => l.trim()).length;

  const stats = {
    done: leads.filter(l => l.status === 'done' || l.status === 'error').length,
    phones: leads.filter(l => l.phones.length > 0).length,
    loading: leads.filter(l => l.status === 'loading').length,
    errors: leads.filter(l => l.status === 'error').length,
  };

  const startEnrich = async () => {
    const parsed = addresses.split('\n').filter(l => l.trim()).map((l, i) => parseAddress(l, i)).filter(Boolean);
    if (!parsed.length) return;

    setLeads(parsed);
    setEnriching(true);
    abortRef.current = new AbortController();

    const queue = [...parsed];

    const worker = async () => {
      while (queue.length > 0) {
        if (abortRef.current.signal.aborted) break;
        const lead = queue.shift();
        if (!lead) break;

        setLeads(prev => prev.map(l => l.id === lead.id ? { ...l, status: 'loading' } : l));

        try {
          const res = await fetch('/api/enrich', {
            method: 'POST',
            signal: abortRef.current.signal,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              condo_name: lead.condo_name,
              unit_no: lead.unit_no,
              floor: lead.floor,
              district: lead.district,
            }),
          });

          const data = await res.json();
          setLeads(prev => prev.map(l => l.id === lead.id ? {
            ...l,
            status: 'done',
            phones: data.phones || [],
            line_ids: data.line_ids || [],
            summary: data.summary || '',
          } : l));
        } catch (e) {
          if (e.name !== 'AbortError') {
            setLeads(prev => prev.map(l => l.id === lead.id ? { ...l, status: 'error', summary: e.message } : l));
          }
        }
      }
    };

    await Promise.all([worker(), worker(), worker()]);
    setEnriching(false);
  };

  const stopEnrich = () => {
    abortRef.current?.abort();
    setEnriching(false);
  };

  const exportCSV = () => {
    const headers = ['condo_name', 'unit_no', 'floor', 'district', 'phones', 'line_ids', 'summary'];
    const rows = leads.map(l => [l.condo_name, l.unit_no, l.floor, l.district, l.phones.join(';'), l.line_ids.join(';'), l.summary]
      .map(v => `"${String(v).replace(/"/g, '""')}"`).join(','));
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leads_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  const copyPhones = () => {
    const all = leads.flatMap(l => l.phones).join('\n');
    navigator.clipboard.writeText(all);
    alert(`Copied ${leads.flatMap(l => l.phones).length} phone numbers`);
  };

  const S = {
    page: { background: '#0f172a', color: '#e2e8f0', minHeight: '100vh', padding: '24px', fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif" },
    wrap: { maxWidth: '1000px', margin: '0 auto' },
    header: { marginBottom: '2rem', paddingBottom: '1rem', borderBottom: '1px solid #334155' },
    h1: { fontSize: '22px', display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' },
    icon: { width: '28px', height: '28px', background: 'linear-gradient(135deg,#06b6d4,#10b981)', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0f172a', fontSize: '14px' },
    sub: { fontSize: '13px', color: '#94a3b8' },
    row: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' },
    label: { fontSize: '12px', fontWeight: 500, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' },
    sample: { fontSize: '12px', color: '#06b6d4', background: 'none', border: 'none', cursor: 'pointer', padding: 0 },
    textarea: { width: '100%', minHeight: '120px', background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', padding: '12px', color: '#e2e8f0', fontFamily: 'monospace', fontSize: '13px', resize: 'vertical', outline: 'none' },
    controlBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px' },
    count: { fontSize: '13px', color: '#94a3b8' },
    btn: { display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', fontSize: '13px', fontWeight: 600, borderRadius: '6px', border: '1px solid #334155', background: 'transparent', color: '#e2e8f0', cursor: 'pointer' },
    btnPrimary: { background: '#06b6d4', color: '#0f172a', border: '1px solid #06b6d4' },
    btnDanger: { background: '#ef4444', color: '#fff', border: '1px solid #ef4444' },
    statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: '12px', margin: '1.5rem 0' },
    stat: { background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', padding: '14px' },
    statLabel: { fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' },
    statVal: { fontSize: '20px', fontWeight: 600, fontFamily: 'monospace' },
    resultBox: { border: '1px solid #334155', borderRadius: '8px', overflow: 'hidden', marginBottom: '2rem' },
    resultHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: '#1e293b', borderBottom: '1px solid #334155' },
    smallBtn: { display: 'flex', alignItems: 'center', gap: '5px', padding: '4px 10px', fontSize: '12px', borderRadius: '4px', border: '1px solid #334155', background: 'transparent', color: '#e2e8f0', cursor: 'pointer' },
    table: { width: '100%', borderCollapse: 'collapse', fontSize: '13px' },
    th: { padding: '9px 12px', textAlign: 'left', color: '#64748b', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #1e293b', background: '#0f172a' },
    td: { padding: '10px 12px', borderBottom: '1px solid #1e293b', verticalAlign: 'top' },
  };

  const statusIcon = (s) => ({ pending: '⏳', loading: '⌛', done: '✓', error: '✗' }[s] || '?');
  const statusColor = (s) => ({ done: '#10b981', error: '#ef4444', loading: '#06b6d4', pending: '#475569' }[s]);

  return (
    <div style={S.page}>
      <div style={S.wrap}>
        <div style={S.header}>
          <h1 style={S.h1}>
            <span style={S.icon}>⚡</span>
            Lead Enricher
          </h1>
          <p style={S.sub}>Paste addresses → Find phones & contacts → Export CSV</p>
        </div>

        <div style={{ marginBottom: '1.5rem' }}>
          <div style={S.row}>
            <span style={S.label}>Paste addresses (1 per line)</span>
            <button style={S.sample} onClick={() => setAddresses(SAMPLE)}>✨ Load 4 samples</button>
          </div>
          <textarea
            style={S.textarea}
            value={addresses}
            onChange={e => setAddresses(e.target.value)}
            disabled={enriching}
            placeholder="เดอะ ไลน์ อโศก-รัชดา เลขที่ 585/241 ชั้น 16..."
          />
          <div style={S.controlBar}>
            <span style={S.count}>{count === 0 ? 'No addresses' : `${count} addresses ready`}</span>
            <button
              style={{ ...S.btn, ...(enriching ? S.btnDanger : S.btnPrimary) }}
              onClick={enriching ? stopEnrich : startEnrich}
              disabled={count === 0 && !enriching}
            >
              {enriching ? '⏹ Stop' : '⚡ Enrich All'}
            </button>
          </div>
        </div>

        {leads.length > 0 && (
          <>
            <div style={S.statsGrid}>
              {[
                { label: 'Done', val: stats.done, color: '#06b6d4' },
                { label: 'With Phone', val: stats.phones, color: '#10b981' },
                { label: 'Loading', val: stats.loading, color: '#e2e8f0' },
                { label: 'Errors', val: stats.errors, color: '#ef4444' },
              ].map(s => (
                <div key={s.label} style={S.stat}>
                  <div style={S.statLabel}>{s.label}</div>
                  <div style={{ ...S.statVal, color: s.color }}>{s.val}</div>
                </div>
              ))}
            </div>

            <div style={S.resultBox}>
              <div style={S.resultHead}>
                <span style={{ fontSize: '13px', fontWeight: 500 }}>Results</span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button style={S.smallBtn} onClick={copyPhones}>📋 Copy phones</button>
                  <button style={S.smallBtn} onClick={exportCSV}>📥 Export CSV</button>
                </div>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table style={S.table}>
                  <thead>
                    <tr>
                      <th style={{ ...S.th, width: '38%' }}>Condo / Unit</th>
                      <th style={{ ...S.th, width: '24%' }}>Phones</th>
                      <th style={{ ...S.th, width: '22%' }}>LINE IDs</th>
                      <th style={{ ...S.th, width: '16%', textAlign: 'center' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leads.map(l => (
                      <tr key={l.id}>
                        <td style={S.td}>
                          <div style={{ fontWeight: 500 }}>{l.condo_name}</div>
                          <div style={{ fontSize: '12px', color: '#64748b', marginTop: '3px', fontFamily: 'monospace' }}>
                            Unit {l.unit_no} · fl.{l.floor} · {l.district}
                          </div>
                        </td>
                        <td style={S.td}>
                          {l.phones.length > 0
                            ? <div style={{ color: '#10b981', fontFamily: 'monospace', fontSize: '12px' }}>{l.phones.join('\n')}</div>
                            : <span style={{ color: '#334155' }}>—</span>}
                        </td>
                        <td style={S.td}>
                          {l.line_ids.length > 0
                            ? <div style={{ color: '#06b6d4', fontFamily: 'monospace', fontSize: '12px' }}>{l.line_ids.map(id => '@' + id).join('\n')}</div>
                            : <span style={{ color: '#334155' }}>—</span>}
                        </td>
                        <td style={{ ...S.td, textAlign: 'center', color: statusColor(l.status), fontWeight: 600 }}>
                          {statusIcon(l.status)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
