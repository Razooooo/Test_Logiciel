// --- RÈGLES DE VALIDATION (fonctions pures, testées unitairement) ---

export const OPENING_HOUR = 8; // ouverture : 08:00
export const CLOSING_HOUR = 20; // fermeture : 20:00
export const MAX_DURATION_MIN = 240; // une réservation dure 4 h maximum

export const PASSWORD_RULES =
	"Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule et un chiffre.";

export const isValidEmail = (email: unknown): email is string =>
	typeof email === "string" &&
	email.length <= 254 &&
	/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export const isValidUsername = (username: unknown): username is string =>
	typeof username === "string" && /^[A-Za-z0-9_-]{3,30}$/.test(username);

export const isStrongPassword = (password: unknown): password is string =>
	typeof password === "string" &&
	password.length >= 8 &&
	password.length <= 72 &&
	/[a-z]/.test(password) &&
	/[A-Z]/.test(password) &&
	/\d/.test(password);

export const toMinutes = (time: string): number => {
	const [hours, minutes] = time.split(":").map(Number);
	return hours * 60 + minutes;
};

export const isRealDate = (date: string): boolean => {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
	const [year, month, day] = date.split("-").map(Number);
	const parsed = new Date(Date.UTC(year, month - 1, day));
	return (
		parsed.getUTCFullYear() === year &&
		parsed.getUTCMonth() === month - 1 &&
		parsed.getUTCDate() === day
	);
};

// Deux créneaux [s1, e1[ et [s2, e2[ se chevauchent-ils ? (créneaux jointifs autorisés)
export const overlaps = (s1: number, e1: number, s2: number, e2: number) =>
	s1 < e2 && e1 > s2;

// Retourne un message d'erreur, ou null si le créneau est valide
export const validateSlot = (
	date: unknown,
	start: unknown,
	end: unknown,
	now: Date = new Date(),
): string | null => {
	const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;
	if (typeof date !== "string" || !isRealDate(date)) return "Date invalide.";
	if (typeof start !== "string" || !timeRegex.test(start))
		return "Heure de début invalide (HH:MM).";
	if (typeof end !== "string" || !timeRegex.test(end))
		return "Heure de fin invalide (HH:MM).";

	const startMin = toMinutes(start);
	const endMin = toMinutes(end);

	if (endMin <= startMin)
		return "L'heure de fin doit être postérieure à l'heure de début.";
	if (startMin < OPENING_HOUR * 60 || endMin > CLOSING_HOUR * 60)
		return `Les réservations sont possibles entre ${OPENING_HOUR}h et ${CLOSING_HOUR}h.`;
	if (startMin % 30 !== 0 || endMin % 30 !== 0)
		return "Les créneaux doivent être alignés sur 30 minutes.";
	if (endMin - startMin > MAX_DURATION_MIN)
		return "Une réservation ne peut pas dépasser 4 heures.";
	if (new Date(`${date}T${start}:00`).getTime() <= now.getTime())
		return "Le créneau doit se situer dans le futur.";

	return null;
};
