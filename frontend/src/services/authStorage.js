const KEY = 'workshop-booking-auth';

export const loadAuth = () => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { user: null, token: null };
    const { user, token } = JSON.parse(raw);
    return user && token ? { user, token } : { user: null, token: null };
  } catch {
    return { user: null, token: null };
  }
};

export const saveAuth = ({ user, token }) => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ user, token }));
  } catch {
    // Storage may be unavailable (private mode); the app still works until refresh.
  }
};

export const clearAuth = () => {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
};