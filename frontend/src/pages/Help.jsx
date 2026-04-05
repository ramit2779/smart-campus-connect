import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Search, Mail, Phone, BookOpen, X } from "lucide-react";
import { Navigate } from "react-router-dom";
import { useUser } from "../context/UserContext";
import { getBackendApiUrl } from "../config/env";

// ─── Static info sections ──────────────────────────────────────────────────

const SECTIONS = [
  { id: "structure", title: "College Guided Structure", content: "Navigate the academic hierarchy: departments, schools, and administrative units. Find your program, course coordinators, and academic calendar." },
  { id: "maps",      title: "Maps",          content: "Interactive campus maps help you locate buildings, parking areas, and routes. Use the Parking page for live availability and directions." },
  { id: "hotspots",  title: "Hotspots",      content: "Wi‑Fi and study hotspots across campus. Check coverage in libraries, cafés, and common areas for the best connectivity." },
  { id: "canteens",  title: "Canteens",       content: "Campus dining options, timings, and locations. Find the nearest canteen or food court and their operating hours." },
  { id: "classes",   title: "Classes",        content: "Timetables, room allocations, and class schedules. Access your section's schedule and room numbers from the academic portal." },
  { id: "buildings", title: "Buildings",      content: "Building directory with block names, floors, and key facilities. Locate labs, offices, and department spaces quickly." },
  { id: "infrastructure", title: "Infrastructure", content: "Overview of campus infrastructure: transport, medical, security, and emergency contacts. Know where to go when you need support." },
  { id: "about",     title: "About",          content: "CampusLink is the student dashboard for campus navigation, parking, queries, teams, and announcements. © 2026 CampusLink." },
];

// ─── Collapsible (plain text sections) ─────────────────────────────────────

function CollapsibleSection({ title, content, children, isOpen, onToggle }) {
  return (
    <div className="rounded-xl2 overflow-hidden border border-slate-200" style={{ backgroundColor: '#ffffff' }}>
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-3 px-4 py-4 sm:px-6 sm:py-5 text-left focus:outline-none focus:ring-2 focus:ring-accent/50 focus:ring-inset"
        style={{ backgroundColor: 'transparent' }}
        onMouseEnter={e => { e.currentTarget.style.backgroundColor = '#f8fafc'; }}
        onMouseLeave={e => { e.currentTarget.style.backgroundColor = 'transparent'; }}
        aria-expanded={isOpen}
      >
        <span className="font-semibold text-base sm:text-lg" style={{ color: '#0f172a' }}>{title}</span>
        <ChevronDown
          className={`w-5 h-5 flex-shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
          style={{ color: '#64748b' }}
          aria-hidden
        />
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-5 pt-3 sm:px-6 sm:pb-6" style={{ borderTop: '1px solid #e2e8f0' }}>
              {children ?? (
                <p className="text-sm sm:text-base leading-relaxed" style={{ color: '#334155' }}>{content}</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Staff Finder ───────────────────────────────────────────────────────────

const EMPTY_FILTERS = { campuses: [], colleges: [], departments: [], faculty_types: [], designations: [] };

function FilterSelect({ label, value, options, onChange, disabled }) {
  return (
    <div className="flex flex-col gap-1 min-w-0">
      <label className="text-xs font-semibold uppercase tracking-wide" style={{ color: '#64748b' }}>{label}</label>
      <select
        value={value}
        onChange={e => onChange(e.target.value)}
        disabled={disabled}
        className="w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
        style={{ backgroundColor: '#f8fafc', borderColor: '#cbd5e1', color: '#0f172a' }}
      >
        <option value="">All</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}

function DesignationBadge({ designation }) {
  const prof = designation.toLowerCase().includes('professor');
  const head = designation.toLowerCase().includes('head');
  const lec  = designation.toLowerCase().includes('lecturer');
  const bg   = head  ? '#fef3c7' : prof ? '#eff6ff' : lec ? '#f0fdf4' : '#f1f5f9';
  const fg   = head  ? '#92400e' : prof ? '#1d4ed8' : lec ? '#166534' : '#475569';
  return (
    <span className="inline-block px-2 py-0.5 rounded-full text-xs font-medium" style={{ backgroundColor: bg, color: fg }}>
      {designation}
    </span>
  );
}

function FacultyCard({ faculty }) {
  return (
    <div
      className="rounded-xl border p-4 flex flex-col gap-2 hover:shadow-md transition-shadow"
      style={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0' }}
    >
      {/* Avatar + name row */}
      <div className="flex items-start gap-3">
        <div
          className="w-12 h-12 rounded-full flex-shrink-0 flex items-center justify-center text-lg font-bold"
          style={{ backgroundColor: '#1e40af', color: '#ffffff' }}
          aria-hidden
        >
          {faculty.name.split(' ').filter(w => /^[A-Z]/.test(w)).slice(0, 2).map(w => w[0]).join('')}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm leading-tight" style={{ color: '#0f172a' }}>{faculty.name}</p>
          <p className="text-xs mt-0.5" style={{ color: '#64748b' }}>{faculty.department}</p>
          <div className="mt-1.5">
            <DesignationBadge designation={faculty.designation} />
          </div>
        </div>
      </div>

      {/* Details */}
      <div className="space-y-1 text-xs pt-1" style={{ borderTop: '1px solid #f1f5f9' }}>
        {faculty.email && (
          <div className="flex items-center gap-2">
            <Mail className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#94a3b8' }} />
            <a href={`mailto:${faculty.email}`} className="truncate hover:underline" style={{ color: '#2563eb' }}>
              {faculty.email}
            </a>
          </div>
        )}
        {faculty.phone && (
          <div className="flex items-center gap-2">
            <Phone className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#94a3b8' }} />
            <span style={{ color: '#475569' }}>{faculty.phone}</span>
          </div>
        )}
        {faculty.specialization && (
          <div className="flex items-start gap-2">
            <BookOpen className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" style={{ color: '#94a3b8' }} />
            <span style={{ color: '#64748b' }}>{faculty.specialization}</span>
          </div>
        )}
      </div>

      {/* Footer tags */}
      <div className="flex flex-wrap gap-1.5 pt-1">
        <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: '#f0f9ff', color: '#0369a1' }}>{faculty.campus}</span>
        <span
          className="text-xs px-2 py-0.5 rounded-full"
          style={{
            backgroundColor: faculty.faculty_type === 'Teaching' ? '#f0fdf4' : '#faf5ff',
            color: faculty.faculty_type === 'Teaching' ? '#15803d' : '#7e22ce',
          }}
        >
          {faculty.faculty_type}
        </span>
      </div>
    </div>
  );
}

function StaffFinder() {
  const [filterIndex, setFilterIndex] = useState(EMPTY_FILTERS);
  const [filtersLoaded, setFiltersLoaded] = useState(false);

  const [campus,       setCampus]       = useState('');
  const [college,      setCollege]      = useState('');
  const [department,   setDepartment]   = useState('');
  const [facultyType,  setFacultyType]  = useState('');
  const [designation,  setDesignation]  = useState('');
  const [search,       setSearch]       = useState('');

  const [results,  setResults]  = useState([]);
  const [total,    setTotal]    = useState(0);
  const [pages,    setPages]    = useState(0);
  const [page,     setPage]     = useState(1);
  const [loading,  setLoading]  = useState(false);
  const [searched, setSearched] = useState(false);
  const [error,    setError]    = useState(false);

  // Load filter dropdowns once
  useEffect(() => {
    fetch(getBackendApiUrl('/faculty/filters'))
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(data => { setFilterIndex(data); setFiltersLoaded(true); })
      .catch(() => { setFiltersLoaded(true); }); // still show UI if filters fail
  }, []);

  const fetchPage = useCallback(async (pg = 1) => {
    setLoading(true);
    setError(false);
    try {
      const params = new URLSearchParams();
      if (campus)      params.set('campus',       campus);
      if (college)     params.set('college',      college);
      if (department)  params.set('department',   department);
      if (facultyType) params.set('faculty_type', facultyType);
      if (designation) params.set('designation',  designation);
      if (search.trim()) params.set('search',     search.trim());
      params.set('page',  String(pg));
      params.set('limit', '20');

      const res = await fetch(`${getBackendApiUrl('/faculty')}?${params}`);
      if (!res.ok) throw new Error();
      const json = await res.json();
      setResults(json.data);
      setTotal(json.total);
      setPages(json.pages);
      setPage(json.page);
      setSearched(true);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [campus, college, department, facultyType, designation, search]);

  const handleSearch = () => fetchPage(1);
  const handleKeyDown = e => { if (e.key === 'Enter') handleSearch(); };

  const clearAll = () => {
    setCampus(''); setCollege(''); setDepartment('');
    setFacultyType(''); setDesignation(''); setSearch('');
    setResults([]); setSearched(false);
  };

  const hasActiveFilters = campus || college || department || facultyType || designation || search.trim();

  return (
    <div className="rounded-xl2 border border-slate-200 overflow-hidden" style={{ backgroundColor: '#ffffff' }}>
      {/* Header bar — mimics SRM Staff Finder header */}
      <div className="px-4 py-3 sm:px-6 sm:py-4 flex items-center justify-between" style={{ backgroundColor: '#1e3a8a', color: '#ffffff' }}>
        <div>
          <h3 className="font-bold text-base sm:text-lg">Staff Finder</h3>
          <p className="text-xs opacity-80 mt-0.5">SRM Institute of Science and Technology</p>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearAll}
            className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg transition-colors"
            style={{ backgroundColor: 'rgba(255,255,255,0.15)', color: '#ffffff' }}
          >
            <X className="w-3.5 h-3.5" /> Clear filters
          </button>
        )}
      </div>

      {/* Filter panel */}
      <div className="px-4 py-4 sm:px-6" style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-3">
          <FilterSelect label="Campus"       value={campus}      options={filterIndex.campuses}      onChange={setCampus}      disabled={!filtersLoaded} />
          <FilterSelect label="College"      value={college}     options={filterIndex.colleges}      onChange={setCollege}     disabled={!filtersLoaded} />
          <FilterSelect label="Department"   value={department}  options={filterIndex.departments}   onChange={setDepartment}  disabled={!filtersLoaded} />
          <FilterSelect label="Faculty Type" value={facultyType} options={filterIndex.faculty_types} onChange={setFacultyType} disabled={!filtersLoaded} />
          <FilterSelect label="Designation"  value={designation} options={filterIndex.designations}  onChange={setDesignation} disabled={!filtersLoaded} />
        </div>
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: '#94a3b8' }} aria-hidden />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search by name, email, or specialization…"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border focus:outline-none focus:ring-2 focus:ring-blue-500"
              style={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a' }}
            />
          </div>
          <button
            type="button"
            onClick={handleSearch}
            disabled={loading}
            className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition-opacity disabled:opacity-60"
            style={{ backgroundColor: '#1e3a8a', color: '#ffffff' }}
          >
            <Search className="w-4 h-4" />
            {loading ? 'Searching…' : 'Search'}
          </button>
        </div>
      </div>

      {/* Results */}
      <div className="px-4 py-4 sm:px-6">
        {!searched && !loading && (
          <div className="py-10 text-center">
            <Search className="w-10 h-10 mx-auto mb-3" style={{ color: '#cbd5e1' }} />
            <p className="text-sm font-medium" style={{ color: '#64748b' }}>Use the filters or search box above to find faculty members.</p>
          </div>
        )}

        {loading && (
          <div className="py-10 flex flex-col items-center gap-3">
            <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: '#1e3a8a', borderTopColor: 'transparent' }} />
            <p className="text-sm" style={{ color: '#64748b' }}>Searching faculty…</p>
          </div>
        )}

        {error && !loading && (
          <div className="py-8 text-center rounded-xl border" style={{ borderColor: '#fecaca', backgroundColor: '#fff5f5' }}>
            <p className="text-sm font-medium" style={{ color: '#dc2626' }}>Could not load faculty data. Make sure the backend server is running.</p>
          </div>
        )}

        {searched && !loading && !error && results.length === 0 && (
          <div className="py-10 text-center">
            <p className="text-sm font-medium" style={{ color: '#64748b' }}>No faculty members found for the selected filters.</p>
            <button type="button" onClick={clearAll} className="mt-3 text-xs underline" style={{ color: '#2563eb' }}>Clear filters and try again</button>
          </div>
        )}

        {searched && !loading && !error && results.length > 0 && (
          <>
            <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
              <p className="text-sm" style={{ color: '#64748b' }}>
                Showing <strong style={{ color: '#0f172a' }}>{results.length}</strong> of <strong style={{ color: '#0f172a' }}>{total}</strong> faculty members
              </p>
              {pages > 1 && (
                <p className="text-xs" style={{ color: '#94a3b8' }}>Page {page} of {pages}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {results.map(f => <FacultyCard key={f.id} faculty={f} />)}
            </div>

            {/* Pagination */}
            {pages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-5">
                <button
                  type="button"
                  onClick={() => fetchPage(page - 1)}
                  disabled={page <= 1 || loading}
                  className="px-3 py-1.5 rounded-lg text-sm border disabled:opacity-40 transition-colors"
                  style={{ borderColor: '#cbd5e1', color: '#475569' }}
                >
                  Previous
                </button>
                {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => fetchPage(p)}
                    disabled={loading}
                    className="w-8 h-8 rounded-lg text-sm font-medium transition-colors"
                    style={p === page
                      ? { backgroundColor: '#1e3a8a', color: '#ffffff' }
                      : { backgroundColor: '#f1f5f9', color: '#475569' }
                    }
                  >
                    {p}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => fetchPage(page + 1)}
                  disabled={page >= pages || loading}
                  className="px-3 py-1.5 rounded-lg text-sm border disabled:opacity-40 transition-colors"
                  style={{ borderColor: '#cbd5e1', color: '#475569' }}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────

export default function Help() {
  const { user } = useUser();
  const [openId, setOpenId] = useState(SECTIONS[0].id);

  if (!user) return <Navigate to="/login" replace />;

  const toggle = id => setOpenId(prev => prev === id ? null : id);

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-display mb-2">Help</h1>
        <p className="text-slate-400 text-sm sm:text-base">Quick reference for campus structure, maps, facilities, and staff.</p>
      </div>

      <div className="space-y-3 sm:space-y-4">
        {SECTIONS.map(section => (
          <CollapsibleSection
            key={section.id}
            title={section.title}
            content={section.content}
            isOpen={openId === section.id}
            onToggle={() => toggle(section.id)}
          />
        ))}

        {/* Staff Finder — always visible, not collapsible */}
        <div className="rounded-xl2 border border-slate-200 overflow-hidden" style={{ backgroundColor: '#ffffff' }}>
          <button
            type="button"
            onClick={() => toggle('faculty')}
            className="w-full flex items-center justify-between gap-3 px-4 py-4 sm:px-6 sm:py-5 text-left focus:outline-none focus:ring-2 focus:ring-accent/50 focus:ring-inset"
            style={{ backgroundColor: openId === 'faculty' ? '#f0f9ff' : 'transparent' }}
            onMouseEnter={e => { if (openId !== 'faculty') e.currentTarget.style.backgroundColor = '#f8fafc'; }}
            onMouseLeave={e => { if (openId !== 'faculty') e.currentTarget.style.backgroundColor = 'transparent'; }}
            aria-expanded={openId === 'faculty'}
          >
            <span className="font-semibold text-base sm:text-lg" style={{ color: '#0f172a' }}>
              Faculty Details — Staff Finder (CTECH &amp; CS Departments)
            </span>
            <ChevronDown
              className={`w-5 h-5 flex-shrink-0 transition-transform duration-200 ${openId === 'faculty' ? 'rotate-180' : ''}`}
              style={{ color: '#64748b' }}
              aria-hidden
            />
          </button>
          <AnimatePresence initial={false}>
            {openId === 'faculty' && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="px-4 pb-5 pt-3 sm:px-6 sm:pb-6" style={{ borderTop: '1px solid #e2e8f0' }}>
                  <StaffFinder />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
