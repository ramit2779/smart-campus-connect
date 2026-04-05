import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { validateAdmin } from '../auth/adminAuth';
import { logAction } from '../system/auditLog';
import FormField from '../components/ui/FormField';
import Input from '../components/ui/Input';

const ROLES = [
  { id: 'student',        label: 'Student',        emoji: '🎓' },
  { id: 'teaching-staff', label: 'Teaching Staff',  emoji: '📚' },
  { id: 'staff',          label: 'Campus Staff',    emoji: '🏫' },
  { id: 'admin',          label: 'Admin',           emoji: '🛡️' },
];

const EMPTY_FORM = { name: '', registrationNumber: '', department: '', staffId: '', email: '', password: '' };

const Login = () => {
  const navigate = useNavigate();
  const { login } = useUser();
  const [role, setRole] = useState('student');
  const [loginError, setLoginError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});

  const handleRoleChange = (r) => {
    setRole(r);
    setLoginError('');
    setFieldErrors({});
    setFormData(EMPTY_FORM);
  };

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const validateFields = () => {
    const errs = {};
    if (role !== 'admin' && !formData.name.trim()) errs.name = 'Full name is required.';
    if ((role === 'student' || role === 'teaching-staff') && !formData.registrationNumber.trim())
      errs.registrationNumber = 'Registration number is required.';
    if (role === 'student' && !formData.department.trim()) errs.department = 'Department is required.';
    if (role === 'staff' && !formData.staffId.trim()) errs.staffId = 'Staff ID is required.';
    if (!formData.email.trim()) errs.email = 'Email is required.';
    else if (!EMAIL_RE.test(formData.email.trim())) errs.email = 'Enter a valid email address.';
    if (role === 'admin' && !formData.password) errs.password = 'Password is required.';
    return errs;
  };

  const clearFieldError = (name) => setFieldErrors((prev) => ({ ...prev, [name]: '' }));

  const handleMockData = () => {
    if (role === 'student') {
      setFormData({
        ...EMPTY_FORM,
        name: 'Jashanveer Mandhan',
        registrationNumber: 'RA2311003010204',
        department: 'CTECH',
        email: 'jm5794@srmist.edu.in',
      });
    }
  };

  const handleChange = (e) => setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    const errs = validateFields();
    if (Object.keys(errs).length > 0) { setFieldErrors(errs); return; }
    setFieldErrors({});
    setSubmitting(true);
    try {
      if (role === 'admin') {
        const result = await validateAdmin(formData.email.trim(), formData.password);
        if (!result.valid) {
          setLoginError('Invalid admin email or password.');
          return;
        }
        login(result.user);
        logAction(result.user.name, result.user.role, 'login', { email: result.user.email, role: result.user.role });
        navigate('/dashboard');
        return;
      }

      const userData = {
        role,
        name: formData.name,
        email: formData.email,
        ...(role === 'student' && { registrationNumber: formData.registrationNumber, department: formData.department }),
        ...(role === 'teaching-staff' && { registrationNumber: formData.registrationNumber }),
        ...(role === 'staff' && { staffId: formData.staffId }),
      };
      login(userData);
      logAction(userData.name, userData.role, 'login', { email: userData.email, role: userData.role });
      navigate('/dashboard');
    } finally {
      setSubmitting(false);
    }
  };

  const labelCls = "block text-sm font-medium text-slate-600 mb-1";

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-4">
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden>
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-accent/10 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/80 overflow-hidden">
          {/* Top accent strip */}
          <div className="h-1.5 bg-gradient-to-r from-accent via-accent/80 to-accent/40" aria-hidden />

          <div className="px-7 pt-7 pb-8">
            {/* Header */}
            <div className="text-center mb-7">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-accent/10 mb-4">
                <span className="text-2xl" aria-hidden>🎓</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 font-display">CampusLink</h1>
              <p className="text-sm text-slate-500 mt-1">Sign in to your campus portal</p>
            </div>

            {/* Role selector */}
            <div className="mb-6">
              <p className={labelCls}>Select Role</p>
              <div className="grid grid-cols-2 gap-2">
                {ROLES.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleRoleChange(r.id)}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all duration-200 ${
                      role === r.id
                        ? 'bg-accent text-bg border-accent shadow-sm'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                    }`}
                  >
                    <span className="text-base leading-none" aria-hidden>{r.emoji}</span>
                    <span>{r.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {loginError && (
                <div className="flex items-start gap-2.5 px-3.5 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                  <span aria-hidden className="text-base leading-none mt-0.5">⚠️</span>
                  {loginError}
                </div>
              )}

              {role !== 'admin' && (
                <FormField label="Full Name" htmlFor="login-name" required error={fieldErrors.name}>
                  <Input
                    id="login-name" name="name" value={formData.name}
                    onChange={(e) => { handleChange(e); clearFieldError('name'); }}
                    placeholder="Enter your full name"
                    error={!!fieldErrors.name}
                    autoComplete="name"
                  />
                </FormField>
              )}

              {(role === 'student' || role === 'teaching-staff') && (
                <FormField label="Registration Number" htmlFor="login-regno" required error={fieldErrors.registrationNumber}>
                  <Input
                    id="login-regno" name="registrationNumber" value={formData.registrationNumber}
                    onChange={(e) => { handleChange(e); clearFieldError('registrationNumber'); }}
                    placeholder="e.g. RA2311003010204"
                    error={!!fieldErrors.registrationNumber}
                  />
                </FormField>
              )}

              {role === 'student' && (
                <FormField label="Department" htmlFor="login-dept" required error={fieldErrors.department}>
                  <Input
                    id="login-dept" name="department" value={formData.department}
                    onChange={(e) => { handleChange(e); clearFieldError('department'); }}
                    placeholder="e.g. CTECH"
                    error={!!fieldErrors.department}
                  />
                </FormField>
              )}

              {role === 'staff' && (
                <FormField label="Staff ID" htmlFor="login-staffid" required error={fieldErrors.staffId}>
                  <Input
                    id="login-staffid" name="staffId" value={formData.staffId}
                    onChange={(e) => { handleChange(e); clearFieldError('staffId'); }}
                    placeholder="Enter your staff ID"
                    error={!!fieldErrors.staffId}
                  />
                </FormField>
              )}

              <FormField label="Email Address" htmlFor="login-email" required error={fieldErrors.email}>
                <Input
                  id="login-email" type="email" name="email" value={formData.email}
                  onChange={(e) => { handleChange(e); clearFieldError('email'); }}
                  placeholder="you@srmist.edu.in"
                  error={!!fieldErrors.email}
                  autoComplete="email"
                />
              </FormField>

              {role === 'admin' && (
                <FormField label="Password" htmlFor="login-password" required error={fieldErrors.password}>
                  <Input
                    id="login-password" type="password" name="password" value={formData.password}
                    onChange={(e) => { handleChange(e); clearFieldError('password'); }}
                    placeholder="Enter admin password"
                    error={!!fieldErrors.password}
                    autoComplete="current-password"
                  />
                </FormField>
              )}

              {role === 'student' && (
                <button
                  type="button"
                  onClick={handleMockData}
                  className="w-full px-3.5 py-2.5 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl transition-all duration-200"
                >
                  ✨ Fill demo data
                </button>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full px-4 py-3 bg-accent hover:opacity-90 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed text-bg font-bold rounded-xl shadow-md transition-all duration-200 text-sm mt-2"
              >
                {submitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-bg/40 border-t-bg rounded-full animate-spin" />
                    Signing in…
                  </span>
                ) : (
                  'Sign in'
                )}
              </button>
            </form>
          </div>
        </div>

        <p className="text-center text-xs text-slate-600 mt-5">
          SRMIST Campus Management System · 2026
        </p>
      </div>
    </div>
  );
};

export default Login;
