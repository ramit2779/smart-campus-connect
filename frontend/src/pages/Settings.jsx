import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import AppCard from '../components/ui/AppCard';
import AppButton from '../components/ui/AppButton';
import Switch from '../components/ui/Switch';
import Label from '../components/ui/Label';
import Input from '../components/ui/Input';
import FormField from '../components/ui/FormField';
import { useUser } from '../context/UserContext';
import { usePreferences } from '../context/PreferencesContext';
import { Navigate } from 'react-router-dom';

const getRoleDisplay = (role) => {
  switch (role) {
    case 'student': return 'Student';
    case 'teaching-staff': return 'Teaching Staff';
    case 'staff': return 'Campus Staff';
    default: return role ?? '—';
  }
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateProfile = (name, email) => {
  const errors = {};
  const trimmedName = (name ?? '').trim();
  const trimmedEmail = (email ?? '').trim();
  if (!trimmedName) errors.name = 'Name is required';
  if (trimmedEmail && !EMAIL_REGEX.test(trimmedEmail)) errors.email = 'Enter a valid email address';
  return { errors, trimmedName, trimmedEmail };
};

const Settings = () => {
  const { user, updateUser } = useUser();
  const {
    notificationsEnabled,
    activityTrackingEnabled,
    darkMode,
    toggleNotifications,
    toggleActivityTracking,
    toggleDarkMode,
    animationsEnabled,
    compactMode,
    parkingAlerts,
    announcementsAlerts,
    queryUpdatesAlerts,
    toggleAnimations,
    toggleCompactMode,
    toggleParkingAlerts,
    toggleAnnouncementsAlerts,
    toggleQueryUpdatesAlerts,
  } = usePreferences();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [profileErrors, setProfileErrors] = useState({});
  const [profileSuccess, setProfileSuccess] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name ?? '');
      setEmail(user.email ?? '');
    }
  }, [user]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const handleProfileSubmit = (e) => {
    e.preventDefault();
    const { errors, trimmedName, trimmedEmail } = validateProfile(name, email);
    setProfileErrors(errors);
    setProfileSuccess(false);
    if (Object.keys(errors).length > 0) return;
    updateUser({ name: trimmedName, email: trimmedEmail });
    setProfileSuccess(true);
  };

  const isDark = darkMode;
  const titleCls  = isDark ? 'text-slate-100'  : 'text-slate-900';
  const mutedCls  = isDark ? 'text-slate-400'  : 'text-slate-500';
  const cardCls   = isDark ? 'text-slate-100'  : 'text-slate-900';
  const rowBorder = isDark ? 'border-white/8'  : 'border-slate-100';

  const sectionTransition = { duration: 0.3, ease: [0, 0, 0.2, 1] };

  return (
    <>
      <motion.div
        className="mb-6"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={sectionTransition}
      >
        <h2 className={`text-2xl font-semibold tracking-tight ${titleCls}`}>Settings</h2>
        <p className={`${mutedCls} mt-2`}>Manage your profile, UI, and notification preferences.</p>
      </motion.div>

      <div className="space-y-8">
        {/* 1. Profile Settings */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={sectionTransition}
        >
          <AppCard className={cardCls}>
            <h3 className={`text-lg font-semibold tracking-tight mb-5 ${titleCls}`}>Profile Settings</h3>
            <form onSubmit={handleProfileSubmit} noValidate className="space-y-4 max-w-md">
              <FormField label="Name" htmlFor="settings-name" required error={profileErrors.name}>
                <Input
                  id="settings-name"
                  value={name}
                  onChange={(e) => { setName(e.target.value); setProfileErrors((p) => ({ ...p, name: '' })); setProfileSuccess(false); }}
                  placeholder="Your name"
                  error={!!profileErrors.name}
                />
              </FormField>

              <FormField label="Email" htmlFor="settings-email" error={profileErrors.email}>
                <Input
                  id="settings-email"
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setProfileErrors((p) => ({ ...p, email: '' })); setProfileSuccess(false); }}
                  placeholder="you@example.com"
                  error={!!profileErrors.email}
                />
              </FormField>

              <FormField label="Role" htmlFor="settings-role" hint="Role cannot be changed after login.">
                <Input
                  id="settings-role"
                  value={getRoleDisplay(user.role)}
                  readOnly
                />
              </FormField>

              <div className="flex items-center gap-3 pt-1">
                <AppButton type="submit">Update profile</AppButton>
                {profileSuccess && (
                  <span className="text-emerald-400 text-sm font-medium">Saved successfully.</span>
                )}
              </div>
            </form>
          </AppCard>
        </motion.section>

        {/* 2. UI Preferences */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={sectionTransition}
        >
          <AppCard className={cardCls}>
            <h3 className={`text-lg font-semibold tracking-tight mb-5 ${titleCls}`}>UI Preferences</h3>
            <div className={`divide-y ${rowBorder} max-w-md`}>
              {[
                { id: 'settings-animations', label: 'Animations',        checked: animationsEnabled,        onChange: toggleAnimations },
                { id: 'settings-compact',    label: 'Compact mode',       checked: compactMode,              onChange: toggleCompactMode },
                { id: 'settings-dark',       label: 'Dark mode',          checked: darkMode,                 onChange: toggleDarkMode },
                { id: 'settings-activity',   label: 'Activity tracking',  checked: activityTrackingEnabled,  onChange: toggleActivityTracking },
              ].map(({ id, label, checked, onChange }) => (
                <div key={id} className="flex items-center justify-between py-3.5">
                  <Label htmlFor={id} className="mb-0 cursor-pointer">{label}</Label>
                  <Switch id={id} checked={checked} onCheckedChange={onChange} aria-label={`Toggle ${label.toLowerCase()}`} />
                </div>
              ))}
            </div>
          </AppCard>
        </motion.section>

        {/* 3. Notification Preferences */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={sectionTransition}
        >
          <AppCard className={cardCls}>
            <h3 className={`text-lg font-semibold tracking-tight mb-5 ${titleCls}`}>Notification Preferences</h3>
            <div className={`divide-y ${rowBorder} max-w-md`}>
              {[
                { id: 'settings-notifications',  label: 'Enable notifications',  checked: notificationsEnabled,   onChange: toggleNotifications },
                { id: 'settings-parking',        label: 'Parking alerts',         checked: parkingAlerts,          onChange: toggleParkingAlerts },
                { id: 'settings-announcements',  label: 'Announcements',          checked: announcementsAlerts,    onChange: toggleAnnouncementsAlerts },
                { id: 'settings-query',          label: 'Query updates',          checked: queryUpdatesAlerts,     onChange: toggleQueryUpdatesAlerts },
              ].map(({ id, label, checked, onChange }) => (
                <div key={id} className="flex items-center justify-between py-3.5">
                  <Label htmlFor={id} className="mb-0 cursor-pointer">{label}</Label>
                  <Switch id={id} checked={checked} onCheckedChange={onChange} aria-label={`Toggle ${label.toLowerCase()}`} />
                </div>
              ))}
            </div>
          </AppCard>
        </motion.section>
      </div>
    </>
  );
};

export default Settings;
