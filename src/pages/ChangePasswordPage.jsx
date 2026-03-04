import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Navbar from '../components/Navbar';
import { toast } from 'react-toastify';

function Rule({ ok, label }) {
  return (
    <div style={{ color: ok ? '#34d399' : '#64748b' }} className="flex items-center gap-2 text-xs transition-colors">
      <span>{ok ? '✓' : '○'}</span>
      <span>{label}</span>
    </div>
  );
}

export default function ChangePasswordPage() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [loading, setLoading]   = useState(false);
  const [form, setForm]         = useState({ password: '', newPassword: '', rePassword: '' });
  const [errors, setErrors]     = useState({});
  const [showRules, setShowRules] = useState(false);

  const v = form.newPassword;
  const rules = {
    capital: /^[A-Z]/.test(v),
    lower:   /[a-z]/.test(v),
    number:  /[0-9]/.test(v),
    symbol:  /[@#$%&]/.test(v),
    length:  v.length >= 8,
  };
  const newPwdValid = Object.values(rules).every(Boolean);

  const validate = () => {
    const e = {};
    if (!form.password)    e.password    = 'Required';
    if (!form.newPassword) e.newPassword = 'Required';
    else if (!newPwdValid) e.newPassword = 'Password does not meet all requirements';
    if (!form.rePassword)  e.rePassword  = 'Required';
    else if (form.newPassword !== form.rePassword) e.rePassword = "Passwords don't match";
    return e;
  };

  const handleChange = (field) => (e) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
    if (field === 'newPassword') setShowRules(true);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    try {
      const res = await api.patch('/users/change-password', {
        password:    form.password,
        newPassword: form.newPassword,
      });

      console.log('Change password response:', res.data);
      const newToken = res.data.token || res.data.data?.token;
      if (newToken) {
        localStorage.setItem('token', newToken);
      } else {
        localStorage.removeItem('token');
        logout();
        toast.success('Password changed! Please login again.');
        navigate('/login', { replace: true });
        return;
      }

      toast.success('Password changed successfully!');
      setForm({ password: '', newPassword: '', rePassword: '' });
      setShowRules(false);
      navigate('/profile');
    } catch (err) {
      const status = err.response?.status;
      const msg    = err.response?.data?.message || err.response?.data?.error;
      if (status === 401) toast.error('Current password is incorrect');
      else toast.error(msg || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />
      <div className="pt-20 flex items-center justify-center p-4 min-h-screen">
        <div className="w-full max-w-md">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">
            <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 text-sm transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/>
              </svg>
              Back
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-violet-500/20 flex items-center justify-center">
                <svg className="w-5 h-5 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Change Password</h2>
                <p className="text-slate-500 text-sm">Example: <span className="font-mono text-slate-300">Hello@123</span></p>
              </div>
            </div>

            <form onSubmit={onSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Current Password</label>
                <input
                  type="password"
                  value={form.password}
                  onChange={handleChange('password')}
                  placeholder="Your current password"
                  className="w-full bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                />
                {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">New Password</label>
                <input
                  type="password"
                  value={form.newPassword}
                  onChange={handleChange('newPassword')}
                  placeholder="Hello@123"
                  className="w-full bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                />
                {errors.newPassword && <p className="text-red-400 text-xs mt-1">{errors.newPassword}</p>}
                {showRules && (
                  <div className="mt-2 space-y-1 pl-1 p-2 bg-slate-800/50 rounded-xl">
                    <Rule ok={rules.capital} label="Starts with capital letter" />
                    <Rule ok={rules.lower}   label="Contains lowercase" />
                    <Rule ok={rules.number}  label="Contains a number" />
                    <Rule ok={rules.symbol}  label="Contains @ # $ % or &" />
                    <Rule ok={rules.length}  label="At least 8 characters" />
                  </div>
                )}
              </div>

              {/* Confirm */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Confirm New Password</label>
                <input
                  type="password"
                  value={form.rePassword}
                  onChange={handleChange('rePassword')}
                  placeholder="Repeat new password"
                  className="w-full bg-slate-800 border border-slate-700 text-white placeholder-slate-500 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                />
                {errors.rePassword && <p className="text-red-400 text-xs mt-1">{errors.rePassword}</p>}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-semibold py-3 rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 disabled:hover:scale-100 mt-2"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                    </svg>
                    Updating...
                  </span>
                ) : 'Update Password'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
