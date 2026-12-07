import { describe, expect, it, beforeEach } from "@jest/globals";
import request from "supertest";
import { bearer, bob, DAY, db, loadApp, registerAndLogin, resetDb, roomId, validUser } from "./helpers.js";

const app = await loadApp();
beforeEach(resetDb);

const book = (token: string, body: object) => request(app).post("/api/bookings").set(bearer(token)).send(body);

describe("Tests d'intégration – routes, contrôleurs, middlewares", () => {
	it("IT-01 inscription réussie (201 + message)", async () => {
		const r = await request(app).post("/api/auth/register").send(validUser);
		expect(r.status).toBe(201);
		expect(r.body.success).toBe(true);
		expect(r.body.message).toMatch(/succès/);
		expect(r.body.data.email).toBe(validUser.email);
	});

	it("IT-02 inscription avec e-mail déjà utilisé (409)", async () => {
		await request(app).post("/api/auth/register").send(validUser);
		const r = await request(app).post("/api/auth/register").send({ ...validUser, username: "autre" });
		expect(r.status).toBe(409);
		expect(r.body.message).toMatch(/déjà utilisée/);
	});

	it("IT-03 inscription avec mot de passe faible (400)", async () => {
		const r = await request(app).post("/api/auth/register").send({ ...validUser, password: "abc" });
		expect(r.status).toBe(400);
		expect(r.body.success).toBe(false);
	});

	it("IT-04 e-mail normalisé (majuscules) : connexion possible en minuscules", async () => {
		await request(app).post("/api/auth/register").send({ ...validUser, email: "  ALICE@Example.com " });
		const r = await request(app).post("/api/auth/login").send({ email: "alice@example.com", password: validUser.password });
		expect(r.status).toBe(200);
	});

	it("IT-05 connexion réussie renvoie un token", async () => {
		await request(app).post("/api/auth/register").send(validUser);
		const r = await request(app).post("/api/auth/login").send({ email: validUser.email, password: validUser.password });
		expect(r.status).toBe(200);
		expect(typeof r.body.token).toBe("string");
	});

	it("IT-06 connexion avec mauvais mot de passe (401)", async () => {
		await request(app).post("/api/auth/register").send(validUser);
		const r = await request(app).post("/api/auth/login").send({ email: validUser.email, password: "Mauvais123" });
		expect(r.status).toBe(401);
	});

	it("IT-07 /auth/me restitue l'utilisateur de la session", async () => {
		const token = await registerAndLogin(app);
		const r = await request(app).get("/api/auth/me").set(bearer(token));
		expect(r.body.data.username).toBe("alice");
	});

	it("IT-08 liste des 6 chambres", async () => {
		const token = await registerAndLogin(app);
		const r = await request(app).get("/api/rooms").set(bearer(token));
		expect(r.status).toBe(200);
		expect(r.body.data).toHaveLength(6);
	});

	it("IT-09 filtre par capacité minimale", async () => {
		const token = await registerAndLogin(app);
		const r = await request(app).get("/api/rooms?minCapacity=12").set(bearer(token));
		expect(r.body.data).toHaveLength(3);
		expect(r.body.data.every((x: { capacity: number }) => x.capacity >= 12)).toBe(true);
	});

	it("IT-10 filtre par équipement", async () => {
		const token = await registerAndLogin(app);
		const r = await request(app).get("/api/rooms?equipment=visio").set(bearer(token));
		expect(r.body.data).toHaveLength(3);
	});

	it("IT-11 réservation confirmée (201) puis visible dans l'historique", async () => {
		const token = await registerAndLogin(app);
		const b = await book(token, { roomId: roomId(0), date: DAY, start: "10:00", end: "11:00" });
		expect(b.status).toBe(201);
		const list = await request(app).get("/api/bookings").set(bearer(token));
		expect(list.body.data).toHaveLength(1);
		expect(list.body.data[0]).toMatchObject({ roomName: "Salle Alpha", date: DAY, start: "10:00", end: "11:00" });
	});

	it("IT-12 double réservation d'un créneau qui se chevauche refusée (409)", async () => {
		const token = await registerAndLogin(app);
		await book(token, { roomId: roomId(0), date: DAY, start: "10:00", end: "11:00" });
		const r = await book(token, { roomId: roomId(0), date: DAY, start: "10:30", end: "11:30" });
		expect(r.status).toBe(409);
	});

	it("IT-13 créneaux jointifs acceptés sur la même chambre", async () => {
		const token = await registerAndLogin(app);
		await book(token, { roomId: roomId(0), date: DAY, start: "10:00", end: "11:00" });
		const r = await book(token, { roomId: roomId(0), date: DAY, start: "11:00", end: "12:00" });
		expect(r.status).toBe(201);
	});

	it("IT-14 la disponibilité est mise à jour après réservation", async () => {
		const token = await registerAndLogin(app);
		const q = `/api/rooms?date=${DAY}&start=10:00&end=11:00`;
		const before = await request(app).get(q).set(bearer(token));
		expect(before.body.data.find((r: { id: string }) => r.id === roomId(0)).available).toBe(true);
		await book(token, { roomId: roomId(0), date: DAY, start: "10:00", end: "11:00" });
		const after = await request(app).get(q).set(bearer(token));
		expect(after.body.data.find((r: { id: string }) => r.id === roomId(0)).available).toBe(false);
	});

	it("IT-15 annulation d'une réservation libère le créneau", async () => {
		const token = await registerAndLogin(app);
		const b = await book(token, { roomId: roomId(1), date: DAY, start: "14:00", end: "15:00" });
		const del = await request(app).delete(`/api/bookings/${b.body.data.id}`).set(bearer(token));
		expect(del.status).toBe(200);
		const again = await book(token, { roomId: roomId(1), date: DAY, start: "14:00", end: "15:00" });
		expect(again.status).toBe(201);
	});

	it("IT-16 chambre inexistante (404)", async () => {
		const token = await registerAndLogin(app);
		const r = await book(token, { roomId: "64b7f0c2a1b2c3d4e5f60718", date: DAY, start: "10:00", end: "11:00" });
		expect(r.status).toBe(404);
	});

	it("IT-17 réservation dans le passé refusée (400)", async () => {
		const token = await registerAndLogin(app);
		const r = await book(token, { roomId: roomId(0), date: "2030-06-09", start: "10:00", end: "11:00" });
		expect(r.status).toBe(400);
	});

	it("IT-18 chaque utilisateur ne voit que ses propres réservations", async () => {
		const t1 = await registerAndLogin(app);
		const t2 = await registerAndLogin(app, bob);
		await book(t1, { roomId: roomId(0), date: DAY, start: "10:00", end: "11:00" });
		const r = await request(app).get("/api/bookings").set(bearer(t2));
		expect(r.body.data).toHaveLength(0);
		expect(db.bookings).toHaveLength(1);
	});

	it("IT-19 route inconnue (404 JSON)", async () => {
		const r = await request(app).get("/api/nimporte");
		expect(r.status).toBe(404);
		expect(r.body.success).toBe(false);
	});
});
