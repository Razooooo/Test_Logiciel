import { describe, expect, it } from "@jest/globals";
import {
	isRealDate,
	isStrongPassword,
	isValidEmail,
	isValidUsername,
	overlaps,
	toMinutes,
	validateSlot,
} from "../src/utils/validation.js";

const NOW = new Date("2030-06-10T09:00:00");

describe("Tests unitaires – validation et logique métier", () => {
	it("UT-01 mot de passe valide accepté", () => expect(isStrongPassword("Passw0rdOK")).toBe(true));
	it("UT-02 mot de passe trop court refusé", () => expect(isStrongPassword("Ab1")).toBe(false));
	it("UT-03 mot de passe sans majuscule refusé", () => expect(isStrongPassword("password123")).toBe(false));
	it("UT-04 mot de passe sans chiffre refusé", () => expect(isStrongPassword("PasswordOnly")).toBe(false));
	it("UT-05 mot de passe non textuel (objet) refusé", () => expect(isStrongPassword({ $ne: "" })).toBe(false));
	it("UT-06 e-mail valide accepté", () => expect(isValidEmail("alice@example.com")).toBe(true));
	it("UT-07 e-mail mal formé ou non textuel refusé", () => {
		expect(isValidEmail("pas-un-mail")).toBe(false);
		expect(isValidEmail({ $gt: "" })).toBe(false);
	});
	it("UT-08 nom d'utilisateur avec caractères interdits refusé", () => {
		expect(isValidUsername("bob<script>")).toBe(false);
		expect(isValidUsername("bob_42")).toBe(true);
	});
	it("UT-09 toMinutes convertit HH:MM", () => expect(toMinutes("09:30")).toBe(570));
	it("UT-10 isRealDate refuse le 30 février", () => {
		expect(isRealDate("2030-02-30")).toBe(false);
		expect(isRealDate("2030-02-28")).toBe(true);
	});
	it("UT-11 overlaps détecte un chevauchement partiel", () => expect(overlaps(540, 660, 600, 720)).toBe(true));
	it("UT-12 overlaps tolère des créneaux jointifs", () => expect(overlaps(540, 600, 600, 660)).toBe(false));
	it("UT-13 overlaps détecte l'inclusion", () => expect(overlaps(540, 720, 600, 660)).toBe(true));
	it("UT-14 créneau valide accepté", () => expect(validateSlot("2030-06-11", "10:00", "11:30", NOW)).toBeNull());
	it("UT-15 fin avant début refusée", () => expect(validateSlot("2030-06-11", "11:00", "10:00", NOW)).toMatch(/postérieure/));
	it("UT-16 créneau hors horaires d'ouverture refusé", () => expect(validateSlot("2030-06-11", "06:00", "07:00", NOW)).toMatch(/entre 8h et 20h/));
	it("UT-17 créneau dans le passé refusé", () => expect(validateSlot("2030-06-10", "08:00", "08:30", NOW)).toMatch(/futur/));
	it("UT-18 durée supérieure à 4 h refusée", () => expect(validateSlot("2030-06-11", "08:00", "13:00", NOW)).toMatch(/4 heures/));
	it("UT-19 créneau non aligné sur 30 min refusé", () => expect(validateSlot("2030-06-11", "10:10", "11:00", NOW)).toMatch(/30 minutes/));
	it("UT-20 heure mal formée refusée", () => expect(validateSlot("2030-06-11", "25:00", "26:00", NOW)).toMatch(/invalide/));
});
