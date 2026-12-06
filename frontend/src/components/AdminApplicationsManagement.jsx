import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  RefreshCw,
  Store,
  Truck,
  Building2,
  Briefcase,
  FileText,
  Eye,
  CheckCircle2,
  XCircle,
  Plus,
  Trash2,
  X
} from 'lucide-react';
import api from '../services/api';

const STATUS_LABELS = {
  pending: { label: 'Në pritje', bg: '#fffbeb', color: '#b45309' },
  approved: { label: 'Aprovuar', bg: '#ecfdf5', color: '#047857' },
  rejected: { label: 'Refuzuar', bg: '#fef2f2', color: '#b91c1c' },
  contacted: { label: 'Kontaktuar', bg: '#eff6ff', color: '#0066ff' },
  reviewing: { label: 'Në shqyrtim', bg: '#eff6ff', color: '#0066ff' },
  shortlisted: { label: 'Listë e ngushtë', bg: '#eef2ff', color: '#4338ca' },
  hired: { label: 'Punësuar', bg: '#ecfdf5', color: '#047857' },
};

export default function AdminApplicationsManagement() {
  const [subTab, setSubTab] = useState('partner'); // partner | courier | business | jobs | openings
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState({
    partner_applications: [],
    courier_applications: [],
    business_inquiries: [],
    job_applications: [],
    job_openings: [],
  });

  const [detailModal, setDetailModal] = useState(null); // { type, item }
  const [adminNotes, setAdminNotes] = useState('');
  const [busyId, setBusyId] = useState(null);

  const [showNewJobModal, setShowNewJobModal] = useState(false);
  const [newJob, setNewJob] = useState({
    title: '',
    department: '',
    location: 'Prishtinë',
    employment_type: 'Orar i plotë',
    description: '',
    requirementsText: '',
  });

  const loadApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get('/admin/applications', {
        params: {
          search: search.trim() || undefined,
          status: statusFilter !== 'all' ? statusFilter : undefined,
        },
      });
      if (res.data?.data) {
        setData(res.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Nuk mund të ngarkoheshin aplikimet.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const openDetails = (type, item) => {
    setDetailModal({ type, item });
    setAdminNotes(item.admin_notes || '');
  };

  const handleStatusUpdate = async (type, id, status) => {
    try {
      setBusyId(`${type}-${id}`);
      const endpointMap = {
        partner: `/admin/applications/partner/${id}`,
        courier: `/admin/applications/courier/${id}`,
        business: `/admin/applications/business/${id}`,
        jobs: `/admin/applications/job/${id}`,
      };
      await api.patch(endpointMap[type], {
        status,
        admin_notes: adminNotes.trim() || undefined,
      });
      setDetailModal(null);
      await loadApplications();
    } catch (err) {
      alert(err.response?.data?.message || 'Gabim gjatë përditësimit të statusit.');
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    try {
      setBusyId('new-job');
      const requirements = newJob.requirementsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
      await api.post('/admin/careers', {
        title: newJob.title,
        department: newJob.department,
        location: newJob.location,
        employment_type: newJob.employment_type,
        description: newJob.description,
        requirements,
        is_active: true,
      });
      setShowNewJobModal(false);
      setNewJob({ title: '', department: '', location: 'Prishtinë', employment_type: 'Orar i plotë', description: '', requirementsText: '' });
      await loadApplications();
    } catch (err) {
      alert(err.response?.data?.message || 'Gabim gjatë shtimit të pozitës.');
    } finally {
      setBusyId(null);
    }
  };

  const toggleJobActive = async (job) => {
    try {
      setBusyId(`opening-${job.id}`);
      await api.put(`/admin/careers/${job.id}`, { is_active: !job.is_active });
      await loadApplications();
    } catch (err) {
      alert(err.response?.data?.message || 'Gabim gjatë përditësimit.');
    } finally {
      setBusyId(null);
    }
  };

  const deleteJob = async (job) => {
    if (!window.confirm(`A jeni i sigurt që doni të fshini pozitën "${job.title}"?`)) return;
    try {
      setBusyId(`opening-del-${job.id}`);
      await api.delete(`/admin/careers/${job.id}`);
      await loadApplications();
    } catch (err) {
      alert(err.response?.data?.message || 'Gabim gjatë fshirjes.');
    } finally {
      setBusyId(null);
    }
  };

  const renderBadge = (status) => {
    const info = STATUS_LABELS[status] || { label: status, bg: '#f4f4f5', color: '#18181b' };
    return (
      <span style={{
        display: 'inline-block',
        padding: '4px 10px',
        borderRadius: '999px',
        fontSize: '12px',
        fontWeight: 700,
        backgroundColor: info.bg,
        color: info.color,
      }}>
        {info.label}
      </span>
    );
  };

  const subTabs = [
    { id: 'partner', label: 'Partner Restoranti', count: data.partner_applications.length, icon: Store },
    { id: 'courier', label: 'Korrierët', count: data.courier_applications.length, icon: Truck },
    { id: 'business', label: 'Biznese', count: data.business_inquiries.length, icon: Building2 },
    { id: 'jobs', label: 'Aplikimet Punë', count: data.job_applications.length, icon: FileText },
    { id: 'openings', label: 'Pozitat e Punës', count: data.job_openings.length, icon: Briefcase },
  ];

  const rows = subTab === 'partner'
    ? data.partner_applications
    : subTab === 'courier'
      ? data.courier_applications
      : subTab === 'business'
        ? data.business_inquiries
        : subTab === 'jobs'
          ? data.job_applications
          : data.job_openings;

  return (
    <div>
      {/* Sub-navigation */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
        {subTabs.map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              style={{
                padding: '9px 14px',
                borderRadius: '10px',
                border: active ? '1.5px solid #0066ff' : '1px solid #e5e7eb',
                background: active ? '#eff6ff' : '#ffffff',
                color: active ? '#0066ff' : '#18181b',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
              }}
            >
              <Icon size={15} />
              <span>{t.label}</span>
              <span style={{
                padding: '1px 7px',
                borderRadius: '999px',
                fontSize: '11.5px',
                background: active ? '#0066ff' : '#f4f4f5',
                color: active ? '#ffffff' : '#52525b',
              }}>
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filters Toolbar */}
      <div style={{
        background: '#ffffff',
        border: '1px solid #e5e7eb',
        borderRadius: '14px',
        padding: '16px',
        marginBottom: '20px',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '12px',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', flex: 1 }}>
          <div style={{ position: 'relative', minWidth: '240px', flex: 1, maxWidth: '380px' }}>
            <Search size={15} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#71717a' }} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Kërko sipas emrit, emailit ose qytetit..."
              style={{
                width: '100%',
                padding: '9px 12px 9px 36px',
                borderRadius: '10px',
                border: '1px solid #e5e7eb',
                fontSize: '13.5px',
              }}
            />
          </div>

          {subTab !== 'openings' && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{ padding: '9px 12px', borderRadius: '10px', border: '1px solid #e5e7eb', fontSize: '13.5px' }}
            >
              <option value="all">Të gjitha statuset</option>
              <option value="pending">Në pritje</option>
              <option value="approved">Aprovuar</option>
              <option value="rejected">Refuzuar</option>
              <option value="contacted">Kontaktuar</option>
              <option value="reviewing">Në shqyrtim</option>
              <option value="shortlisted">Listë e ngushtë</option>
              <option value="hired">Punësuar</option>
            </select>
          )}
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          {subTab === 'openings' && (
            <button
              type="button"
              onClick={() => setShowNewJobModal(true)}
              className="btn btn-primary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '9px 14px', borderRadius: '10px', fontSize: '13px' }}
            >
              <Plus size={15} /> Shto Pozitë
            </button>
          )}
          <button
            type="button"
            onClick={loadApplications}
            className="btn btn-secondary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '9px 14px', borderRadius: '10px', fontSize: '13px' }}
          >
            <RefreshCw size={14} /> Rifresko
          </button>
        </div>
      </div>

      {error && (
        <div style={{ padding: '14px', borderRadius: '12px', background: '#fef2f2', color: '#b91c1c', marginBottom: '16px', fontSize: '13.5px', fontWeight: 600 }}>
          {error}
        </div>
      )}

      {/* Table */}
      <div style={{ background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: '14px', overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#71717a' }}>Duke ngarkuar të dhënat...</div>
        ) : rows.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#71717a' }}>Nuk ka rekorde për këtë filtër.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13.5px' }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e5e7eb', textAlign: 'left', color: '#52525b' }}>
                  {subTab === 'openings' ? (
                    <>
                      <th style={{ padding: '12px 16px' }}>Pozita</th>
                      <th style={{ padding: '12px 16px' }}>Departamenti</th>
                      <th style={{ padding: '12px 16px' }}>Lokacioni</th>
                      <th style={{ padding: '12px 16px' }}>Statusi</th>
                      <th style={{ padding: '12px 16px', textAlign: 'right' }}>Veprime</th>
                    </>
                  ) : (
                    <>
                      <th style={{ padding: '12px 16px' }}>Aplikuesi / Subjekti</th>
                      <th style={{ padding: '12px 16px' }}>Email & Tel</th>
                      <th style={{ padding: '12px 16px' }}>Detaje</th>
                      <th style={{ padding: '12px 16px' }}>Data</th>
                      <th style={{ padding: '12px 16px' }}>Statusi</th>
                      <th style={{ padding: '12px 16px', textAlign: 'right' }}>Veprime</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {subTab === 'openings' ? rows.map((job) => (
                  <tr key={job.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '12px 16px', fontWeight: 700, color: '#18181b' }}>
                      {job.title}
                      {job.is_demo && (
                        <span style={{ marginLeft: '8px', fontSize: '11px', padding: '2px 6px', borderRadius: '6px', background: '#f4f4f5', color: '#71717a' }}>
                          Fillestare
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '12px 16px', color: '#52525b' }}>{job.department}</td>
                    <td style={{ padding: '12px 16px', color: '#52525b' }}>{job.location}</td>
                    <td style={{ padding: '12px 16px' }}>
                      {renderBadge(job.is_active ? 'approved' : 'rejected')}
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={() => toggleJobActive(job)}
                        disabled={busyId === `opening-${job.id}`}
                        className="btn btn-secondary"
                        style={{ padding: '6px 10px', fontSize: '12px', borderRadius: '8px' }}
                      >
                        {job.is_active ? 'Çaktivizo' : 'Aktivizo'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteJob(job)}
                        disabled={busyId === `opening-del-${job.id}`}
                        style={{ padding: '6px 10px', fontSize: '12px', borderRadius: '8px', border: '1px solid #fecaca', background: '#fef2f2', color: '#b91c1c', cursor: 'pointer' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                )) : rows.map((item) => {
                  const primaryTitle = subTab === 'partner'
                    ? `${item.restaurant_name} (${item.owner_name})`
                    : subTab === 'courier'
                      ? item.full_name
                      : subTab === 'business'
                        ? `${item.company_name} (${item.contact_name})`
                        : item.full_name;
                  const emailVal = item.email || item.work_email;
                  const detailSummary = subTab === 'partner'
                    ? `${item.city} • ${item.cuisine}`
                    : subTab === 'courier'
                      ? `${item.city} • ${item.vehicle}`
                      : subTab === 'business'
                        ? `${item.service_type} (${item.employee_count})`
                        : item.position_title;

                  return (
                    <tr key={item.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '12px 16px', fontWeight: 700, color: '#18181b' }}>{primaryTitle}</td>
                      <td style={{ padding: '12px 16px', color: '#52525b' }}>
                        <div>{emailVal}</div>
                        <div style={{ fontSize: '12px', color: '#71717a' }}>{item.phone}</div>
                      </td>
                      <td style={{ padding: '12px 16px', color: '#3f3f46' }}>{detailSummary}</td>
                      <td style={{ padding: '12px 16px', color: '#71717a', fontSize: '12.5px' }}>
                        {item.created_at ? new Date(item.created_at).toLocaleDateString('sq-AL') : '—'}
                      </td>
                      <td style={{ padding: '12px 16px' }}>{renderBadge(item.status)}</td>
                      <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                        <button
                          type="button"
                          onClick={() => openDetails(subTab, item)}
                          className="btn btn-secondary"
                          style={{ padding: '6px 12px', fontSize: '12.5px', borderRadius: '8px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                        >
                          <Eye size={14} /> Shqyrto
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal: Detajet dhe Vendimi */}
      {detailModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '20px'
        }}>
          <div style={{ background: '#ffffff', borderRadius: '16px', maxWidth: '580px', width: '100%', padding: '26px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>Detajet e Aplikimit #{detailModal.item.id}</h3>
              <button type="button" onClick={() => setDetailModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ background: '#f8fafc', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '14px', fontSize: '13.5px', marginBottom: '16px', display: 'grid', gap: '8px' }}>
              {Object.entries(detailModal.item)
                .filter(([k]) => !['reviewed_by', 'created_user', 'created_courier', 'job_opening', 'reviewed_by_user_id', 'updated_at'].includes(k))
                .map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', borderBottom: '1px solid #e5e7eb', paddingBottom: '6px' }}>
                    <strong style={{ color: '#52525b' }}>{k}</strong>
                    <span style={{ color: '#18181b', textAlign: 'right', wordBreak: 'break-word' }}>{v === null || v === '' ? '—' : String(v)}</span>
                  </div>
                ))}
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '6px' }}>Shënime të Adminit (opsionale)</label>
              <textarea
                rows={3}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Arsyeja ose komenti i shqyrtimit..."
                style={{ width: '100%', padding: '10px', borderRadius: '10px', border: '1px solid #e5e7eb', fontSize: '13.5px' }}
              />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'flex-end' }}>
              {detailModal.type === 'partner' && (
                <>
                  <button type="button" onClick={() => handleStatusUpdate('partner', detailModal.item.id, 'rejected')} disabled={!!busyId} style={{ padding: '9px 14px', borderRadius: '8px', border: '1px solid #fecaca', background: '#fef2f2', color: '#b91c1c', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <XCircle size={15} /> Refuzo
                  </button>
                  <button type="button" onClick={() => handleStatusUpdate('partner', detailModal.item.id, 'approved')} disabled={!!busyId} className="btn btn-primary" style={{ padding: '9px 14px', borderRadius: '8px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <CheckCircle2 size={15} /> Aprovo
                  </button>
                </>
              )}

              {detailModal.type === 'courier' && (
                <>
                  <button type="button" onClick={() => handleStatusUpdate('courier', detailModal.item.id, 'rejected')} disabled={!!busyId} style={{ padding: '9px 14px', borderRadius: '8px', border: '1px solid #fecaca', background: '#fef2f2', color: '#b91c1c', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <XCircle size={15} /> Refuzo
                  </button>
                  <button type="button" onClick={() => handleStatusUpdate('courier', detailModal.item.id, 'approved')} disabled={!!busyId} className="btn btn-primary" style={{ padding: '9px 14px', borderRadius: '8px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <CheckCircle2 size={15} /> Aprovo &amp; Krijo Llogarinë
                  </button>
                </>
              )}

              {detailModal.type === 'business' && (
                <>
                  <button type="button" onClick={() => handleStatusUpdate('business', detailModal.item.id, 'contacted')} disabled={!!busyId} className="btn btn-secondary" style={{ padding: '9px 14px', borderRadius: '8px' }}>
                    Shëno Kontaktuar
                  </button>
                  <button type="button" onClick={() => handleStatusUpdate('business', detailModal.item.id, 'rejected')} disabled={!!busyId} style={{ padding: '9px 14px', borderRadius: '8px', border: '1px solid #fecaca', background: '#fef2f2', color: '#b91c1c', fontWeight: 700, cursor: 'pointer' }}>
                    Refuzo
                  </button>
                  <button type="button" onClick={() => handleStatusUpdate('business', detailModal.item.id, 'approved')} disabled={!!busyId} className="btn btn-primary" style={{ padding: '9px 14px', borderRadius: '8px' }}>
                    Aprovo
                  </button>
                </>
              )}

              {detailModal.type === 'jobs' && (
                <>
                  <button type="button" onClick={() => handleStatusUpdate('jobs', detailModal.item.id, 'reviewing')} disabled={!!busyId} className="btn btn-secondary" style={{ padding: '9px 14px', borderRadius: '8px' }}>
                    Në shqyrtim
                  </button>
                  <button type="button" onClick={() => handleStatusUpdate('jobs', detailModal.item.id, 'shortlisted')} disabled={!!busyId} className="btn btn-secondary" style={{ padding: '9px 14px', borderRadius: '8px' }}>
                    Listë e ngushtë
                  </button>
                  <button type="button" onClick={() => handleStatusUpdate('jobs', detailModal.item.id, 'rejected')} disabled={!!busyId} style={{ padding: '9px 14px', borderRadius: '8px', border: '1px solid #fecaca', background: '#fef2f2', color: '#b91c1c', fontWeight: 700, cursor: 'pointer' }}>
                    Refuzo
                  </button>
                  <button type="button" onClick={() => handleStatusUpdate('jobs', detailModal.item.id, 'hired')} disabled={!!busyId} className="btn btn-primary" style={{ padding: '9px 14px', borderRadius: '8px' }}>
                    Punëso
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Shto Pozitë të Re Pune */}
      {showNewJobModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '20px'
        }}>
          <div style={{ background: '#ffffff', borderRadius: '16px', maxWidth: '540px', width: '100%', padding: '26px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>Shto Pozitë të Re Pune</h3>
              <button type="button" onClick={() => setShowNewJobModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateJob} style={{ display: 'grid', gap: '12px' }}>
              <input type="text" required placeholder="Titulli i pozitës *" value={newJob.title} onChange={(e) => setNewJob({ ...newJob, title: e.target.value })} style={{ padding: '10px', borderRadius: '10px', border: '1px solid #e5e7eb' }} />
              <input type="text" required placeholder="Departamenti *" value={newJob.department} onChange={(e) => setNewJob({ ...newJob, department: e.target.value })} style={{ padding: '10px', borderRadius: '10px', border: '1px solid #e5e7eb' }} />
              <input type="text" required placeholder="Lokacioni *" value={newJob.location} onChange={(e) => setNewJob({ ...newJob, location: e.target.value })} style={{ padding: '10px', borderRadius: '10px', border: '1px solid #e5e7eb' }} />
              <input type="text" required placeholder="Orari (psh. Orar i plotë) *" value={newJob.employment_type} onChange={(e) => setNewJob({ ...newJob, employment_type: e.target.value })} style={{ padding: '10px', borderRadius: '10px', border: '1px solid #e5e7eb' }} />
              <textarea required rows={3} placeholder="Përshkrimi i pozitës *" value={newJob.description} onChange={(e) => setNewJob({ ...newJob, description: e.target.value })} style={{ padding: '10px', borderRadius: '10px', border: '1px solid #e5e7eb' }} />
              <textarea rows={3} placeholder="Kërkesat (një për rresht, opsionale)" value={newJob.requirementsText} onChange={(e) => setNewJob({ ...newJob, requirementsText: e.target.value })} style={{ padding: '10px', borderRadius: '10px', border: '1px solid #e5e7eb' }} />
              <button type="submit" disabled={busyId === 'new-job'} className="btn btn-primary" style={{ padding: '11px', borderRadius: '10px', fontWeight: 700 }}>
                {busyId === 'new-job' ? 'Duke ruajtur...' : 'Publiko Pozitën'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
