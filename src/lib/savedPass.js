// Remembers, on this device only, that this person has already accepted and what their pass is.
const KEY = "uu-my-pass";

export function loadSavedPass() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY));
    return v?.phone && v?.guest?.id ? v : null;
  } catch { return null; }
}

export function savePass(phone, guest) {
  try {
    localStorage.setItem(KEY, JSON.stringify({
      phone,
      guest: { id: guest.id, name: guest.name, attending: guest.attending, seats: guest.seats },
    }));
  } catch { /* private browsing: the pass can still be found with "Find my pass" */ }
}

export function clearSavedPass() {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
}