import React, { useEffect, useState } from 'react';
import { getTranslation, SUPPORTED_LANGUAGES } from '../data/i18n';
import BrandLogo from './BrandLogo';
import { SafetyNoticeBanner } from './SafetyNoticeBanner';

export default function AuthScreen({
  language = 'en',
  languageChosen,
  sessionExpired = '',
  onChangeLanguage,
  onConfirmLanguage,
  onAuthenticate,
  onRequestPasswordReset,
  onResetPassword,
}) {
  const [mode, setMode] = useState('login');
  const [role, setRole] = useState('patient');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const t = getTranslation(language);
  const p = t.portal;

  useEffect(() => {
    const match = window.location.hash.match(/^#reset=(.+)$/);
    if (match) {
      setResetToken(decodeURIComponent(match[1]));
      setMode('reset');
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }, []);

  const showError = (reason) => {
    if (reason?.status === 401) return language === 'ta' ? 'மின்னஞ்சல் அல்லது கடவுச்சொல் சரியல்ல.' : language === 'hi' ? 'ईमेल या पासवर्ड सही नहीं है।' : language === 'kn' ? 'ಇಮೇಲ್ ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ಸರಿಯಾಗಿಲ್ಲ.' : language === 'es' ? 'El correo o la contraseña no son correctos.' : 'Email or password is incorrect.';
    if (reason?.status === 409) return language === 'ta' ? 'இந்த மின்னஞ்சலில் ஏற்கனவே கணக்கு உள்ளது.' : language === 'hi' ? 'इस ईमेल से खाता पहले से मौजूद है।' : language === 'kn' ? 'ಈ ಇಮೇಲ್‌ನಲ್ಲಿ ಖಾತೆ ಈಗಾಗಲೇ ಇದೆ.' : language === 'es' ? 'Ya existe una cuenta con ese correo.' : 'An account with that email already exists.';
    if (reason?.status === 429) return language === 'ta' ? 'பல முயற்சிகள் செய்யப்பட்டன. சிறிது நேரம் கழித்து முயற்சிக்கவும்.' : language === 'hi' ? 'बहुत अधिक प्रयास हुए। कुछ देर बाद कोशिश करें।' : language === 'kn' ? 'ಹಲವು ಪ್ರಯತ್ನಗಳಾಗಿವೆ. ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಪ್ರಯತ್ನಿಸಿ.' : language === 'es' ? 'Demasiados intentos. Prueba más tarde.' : 'Too many attempts. Try again later.';
    if (!navigator.onLine) return language === 'ta' ? 'சேவையகத்துடன் இணைக்க முடியவில்லை.' : language === 'hi' ? 'सर्वर से कनेक्ट नहीं हो सका।' : language === 'kn' ? 'ಸರ್ವರ್‌ಗೆ ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.' : language === 'es' ? 'No se pudo conectar con el servidor.' : 'Unable to connect to the server.';
    return language === 'ta' ? 'கோரிக்கையை நிறைவேற்ற முடியவில்லை. மீண்டும் முயற்சிக்கவும்.' : language === 'hi' ? 'अनुरोध पूरा नहीं हो सका। फिर से कोशिश करें।' : language === 'kn' ? 'ವಿನಂತಿಯನ್ನು ಪೂರ್ಣಗೊಳಿಸಲಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.' : language === 'es' ? 'No se pudo completar la solicitud. Inténtalo de nuevo.' : 'The request could not be completed. Please try again.';
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');
    setBusy(true);
    try {
      if (mode === 'reset') {
        await onResetPassword({ token: resetToken, password });
        setMode('login');
        setPassword('');
        setResetToken('');
        setMessage(language === 'ta' ? 'கடவுச்சொல் மாற்றப்பட்டது. இப்போது உள்நுழையவும்.' : language === 'hi' ? 'पासवर्ड बदल गया है। अब साइन इन करें।' : language === 'kn' ? 'ಪಾಸ್‌ವರ್ಡ್ ಬದಲಾಗಿದೆ. ಈಗ ಸೈನ್ ಇನ್ ಮಾಡಿ.' : language === 'es' ? 'Contraseña actualizada. Inicia sesión.' : 'Password updated. Please sign in.');
      } else if (mode === 'forgot') {
        await onRequestPasswordReset({ email });
        setMessage(p.resetSent);
      } else {
        await onAuthenticate({
          path: mode === 'register' ? '/api/auth/register' : '/api/auth/login',
          payload: { email, password, role, name },
        });
      }
    } catch (reason) {
      setError(mode === 'reset' && reason.status === 400 ? p.resetTokenInvalid : showError(reason));
    } finally {
      setBusy(false);
    }
  };

  const useDemo = async (demoRole) => {
    setMode('login');
    setRole(demoRole);
    setError('');
    setBusy(true);
    try {
      await onAuthenticate({ path: '/api/auth/demo', payload: { role: demoRole } });
    } catch (reason) {
      setError(showError(reason));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen medical-bg flex flex-col">
      <SafetyNoticeBanner language={language} />
      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-3xl bg-white/95 rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-lg">
          <div className="flex items-center gap-3 mb-5">
            <BrandLogo size="lg" />
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900">MediTwinX AI</h1>
              <p className="text-xs text-slate-600">{t.auth.heroSubtitle}</p>
            </div>
          </div>
          {sessionExpired && <p role="alert" className="mb-5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-950">{sessionExpired}</p>}

          {!languageChosen ? (
            <section aria-labelledby="language-heading" className="max-w-xl mx-auto py-6">
              <h2 id="language-heading" className="text-xl font-bold text-slate-900">{p.chooseLanguage}</h2>
              <label htmlFor="auth-language" className="block text-sm font-semibold text-slate-700 mt-5 mb-1">{p.languageSelection}</label>
              <select id="auth-language" value={language} onChange={(event) => onChangeLanguage(event.target.value)} className="w-full px-3 py-3 rounded-xl border border-slate-300 bg-white text-slate-900">
                {SUPPORTED_LANGUAGES.map((item) => <option key={item.code} value={item.code}>{item.label}</option>)}
              </select>
              <button type="button" onClick={onConfirmLanguage} className="mt-5 w-full py-3 rounded-xl bg-sky-700 text-white font-semibold">{p.submit}</button>
            </section>
          ) : (
            <div className="grid md:grid-cols-2 gap-8">
              <section>
                <h2 className="text-xl font-bold text-slate-900">
                  {mode === 'register' ? p.createAccount : mode === 'forgot' || mode === 'reset' ? p.resetPassword : p.signIn}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">{p.dataNotice}</p>
                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                  {mode === 'register' && (
                    <>
                      <div>
                        <label htmlFor="auth-name" className="block text-sm font-semibold text-slate-800 mb-1">{p.fullName}</label>
                        <input id="auth-name" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required maxLength={100} className="w-full px-3 py-2.5 rounded-xl border border-slate-300" />
                      </div>
                      <div>
                        <label htmlFor="auth-role" className="block text-sm font-semibold text-slate-800 mb-1">{p.role}</label>
                        <select id="auth-role" value={role} onChange={(event) => setRole(event.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-slate-300">
                          <option value="patient">{p.patient}</option>
                          <option value="doctor">{p.doctor}</option>
                        </select>
                      </div>
                    </>
                  )}
                  {mode !== 'reset' && (
                    <div>
                      <label htmlFor="auth-email" className="block text-sm font-semibold text-slate-800 mb-1">{p.email}</label>
                      <input id="auth-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required maxLength={254} className="w-full px-3 py-2.5 rounded-xl border border-slate-300" />
                    </div>
                  )}
                  {(mode === 'login' || mode === 'register' || mode === 'reset') && (
                    <div>
                      <label htmlFor="auth-password" className="block text-sm font-semibold text-slate-800 mb-1">{mode === 'reset' ? p.newPassword : p.password}</label>
                      <input id="auth-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={mode === 'login' ? 1 : 12} maxLength={200} required className="w-full px-3 py-2.5 rounded-xl border border-slate-300" />
                      {mode !== 'login' && <p className="text-xs text-slate-500 mt-1">{p.passwordHint}</p>}
                    </div>
                  )}
                  {message && <p role="status" className="p-3 rounded-xl bg-emerald-50 text-emerald-900 text-sm">{message}</p>}
                  {error && <p role="alert" className="p-3 rounded-xl bg-rose-50 text-rose-900 text-sm">{error}</p>}
                  <button disabled={busy} type="submit" className="w-full py-2.5 rounded-xl bg-sky-700 text-white font-semibold disabled:opacity-60">
                    {busy ? '…' : mode === 'register' ? p.create : mode === 'forgot' ? p.sendReset : mode === 'reset' ? p.finishReset : p.signIn}
                  </button>
                </form>
                <div className="flex flex-wrap gap-3 mt-4 text-sm">
                  {mode === 'login' && <button type="button" onClick={() => setMode('forgot')} className="text-sky-800 underline">{p.forgotPassword}</button>}
                  {mode !== 'reset' && mode !== 'forgot' && (
                    <button type="button" onClick={() => { setError(''); setMode(mode === 'register' ? 'login' : 'register'); }} className="text-sky-800 underline">
                      {mode === 'register' ? p.signIn : p.createAccount}
                    </button>
                  )}
                  {(mode === 'forgot' || mode === 'reset') && <button type="button" onClick={() => { setError(''); setMode('login'); }} className="text-sky-800 underline">{p.backToSignIn}</button>}
                </div>
              </section>

              <aside className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
                <h2 className="font-bold text-amber-950">{p.demoTitle}</h2>
                <p className="text-xs text-amber-900 mt-1">{p.demoPasswordHint}</p>
                <div className="grid gap-3 mt-4">
                  <button type="button" disabled={busy} onClick={() => useDemo('patient')} className="px-4 py-3 rounded-xl bg-white border border-amber-300 text-left text-sm font-semibold text-slate-900 disabled:opacity-60">{p.demoPatient}</button>
                  <button type="button" disabled={busy} onClick={() => useDemo('doctor')} className="px-4 py-3 rounded-xl bg-white border border-amber-300 text-left text-sm font-semibold text-slate-900 disabled:opacity-60">{p.demoDoctor}</button>
                </div>
                <p className="text-xs text-amber-950 mt-4">{p.demoSafety}</p>
              </aside>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
