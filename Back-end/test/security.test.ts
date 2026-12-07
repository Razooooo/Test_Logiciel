import { describe, expect, it, beforeEach } from "@jest/globals";
import jwt from "jsonwebtoken";
import request from "supertest";
import { bearer, bob, DAY, db, FakeRoom, FakeUser, loadApp, registerAndLogin, resetDb, roomId, validUser } from "./helpers.js";

const app = await loadApp();
beforeEach(resetDb);

describe("Tests de sécurité", () => {
	it("SEC-01 injection NoSQL dans l'e-mail ({\"$gt\":\"\"}) rejetée avant toute requête en base", async () => {
		await request(app).post("/api/auth/register").send(validUser);
		FakeUser.findOne.mockClear();
		const r = await request(app).post("/api/auth/login").send({ email: { $gt: "" }, password: "x" });
		expect(r.status).toBe(400);
		expect(r.body.token).toBeUndefined();
		expect(FakeUser.findOne).not.toHaveBeenCalled();
	});

	it("SEC-02 injection NoSQL dans le mot de passe ({\"$ne\":\"\"}) rejetée", async () => {
		await request(app).post("/api/auth/register").send(validUser);
		const r = await request(app).post("/api/auth/login").send({ email: validUser.email, password: { $ne: "" } });
		expect(r.status).toBe(400);
		expect(r.body.token).toBeUndefined();
	});

	it("SEC-03 opérateurs Mongo dans la query string ignorés (aucun filtre injecté)", async () => {
		const token = await registerAndLogin(app);
		const r = await request(app).get("/api/rooms?equipment[$ne]=wifi&minCapacity[$gt]=99").set(bearer(token));
		expect(r.status).toBe(200);
		expect(r.body.data).toHaveLength(6);
		expect(FakeRoom.find).toHaveBeenLastCalledWith({});
	});

	it("SEC-04 injection de type SQL/texte dans les filtres rejetée ou sans effet", async () => {
		const token = await registerAndLogin(app);
		const r = await request(app).get("/api/rooms").query({ minCapacity: "1; DROP TABLE rooms" }).set(bearer(token));
		expect(r.status).toBe(400);
		expect(db.rooms).toHaveLength(6);
	});

	it("SEC-05 le mot de passe est stocké haché (bcrypt), jamais en clair", async () => {
		await request(app).post("/api/auth/register").send(validUser);
		const stored = db.users[0].password as string;
		expect(stored).not.toContain(validUser.password);
		expect(stored).toMatch(/^\$2[aby]\$/);
	});

	it("SEC-06 aucune réponse API n'expose le mot de passe ou son hash", async () => {
		const reg = await request(app).post("/api/auth/register").send(validUser);
		const token = await registerAndLogin(app, bob);
		const me = await request(app).get("/api/auth/me").set(bearer(token));
		expect(JSON.stringify(reg.body)).not.toMatch(/hash|password/i);
		expect(JSON.stringify(me.body)).not.toMatch(/hash|password/i);
	});

	it("SEC-07 accès sans token refusé (401) sur toutes les routes protégées", async () => {
		const calls = [
			request(app).get("/api/rooms"),
			request(app).get("/api/rooms/abc"),
			request(app).get("/api/bookings"),
			request(app).post("/api/bookings").send({}),
			request(app).delete("/api/bookings/abc"),
			request(app).get("/api/auth/me"),
		];
		for (const c of calls) expect((await c).status).toBe(401);
	});

	it("SEC-08 token falsifié (mauvaise signature) refusé", async () => {
		const forged = jwt.sign({ userId: "1", email: "a@b.fr" }, "autre-secret");
		expect((await request(app).get("/api/bookings").set(bearer(forged))).status).toBe(401);
	});

	it("SEC-09 token avec algorithme 'none' refusé", async () => {
		const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
		const none = `${b64({ alg: "none", typ: "JWT" })}.${b64({ userId: "1" })}.`;
		expect((await request(app).get("/api/bookings").set(bearer(none))).status).toBe(401);
	});

	it("SEC-10 token expiré refusé", async () => {
		const expired = jwt.sign({ userId: "1", email: "a@b.fr" }, "test-secret", { expiresIn: -10 });
		expect((await request(app).get("/api/bookings").set(bearer(expired))).status).toBe(401);
	});

	it("SEC-11 un utilisateur ne peut pas annuler la réservation d'un autre (IDOR)", async () => {
		const t1 = await registerAndLogin(app);
		const t2 = await registerAndLogin(app, bob);
		const b = await request(app).post("/api/bookings").set(bearer(t1)).send({ roomId: roomId(0), date: DAY, start: "10:00", end: "11:00" });
		const del = await request(app).delete(`/api/bookings/${b.body.data.id}`).set(bearer(t2));
		expect(del.status).toBe(404);
		expect(db.bookings[0].status).toBe("active");
	});

	it("SEC-12 mass assignment : un champ user fourni dans le corps est ignoré", async () => {
		const t1 = await registerAndLogin(app);
		const t2 = await registerAndLogin(app, bob);
		const bobId = String(db.users[1]._id);
		await request(app).post("/api/bookings").set(bearer(t1)).send({ roomId: roomId(0), date: DAY, start: "10:00", end: "11:00", user: bobId, status: "cancelled" });
		expect((await request(app).get("/api/bookings").set(bearer(t2))).body.data).toHaveLength(0);
		expect(db.bookings[0].status).toBe("active");
	});

	it("SEC-13 message de connexion identique pour e-mail inconnu / mauvais mot de passe", async () => {
		await request(app).post("/api/auth/register").send(validUser);
		const a = await request(app).post("/api/auth/login").send({ email: "inconnu@example.com", password: "Passw0rdOK" });
		const b = await request(app).post("/api/auth/login").send({ email: validUser.email, password: "Mauvais123" });
		expect(a.status).toBe(b.status);
		expect(a.body.message).toBe(b.body.message);
	});

	it("SEC-14 en-têtes Helmet présents, X-Powered-By absent", async () => {
		const r = await request(app).get("/api/health");
		expect(r.headers["x-powered-by"]).toBeUndefined();
		expect(r.headers["x-content-type-options"]).toBe("nosniff");
		expect(r.headers["content-security-policy"]).toBeDefined();
		expect(r.headers["strict-transport-security"]).toBeDefined();
	});

	it("SEC-15 limitation des tentatives de connexion (429)", async () => {
		process.env.LOGIN_RATE_LIMIT = "5";
		const codes: number[] = [];
		for (let i = 0; i < 8; i++)
			codes.push((await request(app).post("/api/auth/login").send({ email: "a@b.fr", password: "x" })).status);
		process.env.LOGIN_RATE_LIMIT = "0";
		expect(codes.slice(0, 5).every((c) => c === 401)).toBe(true);
		expect(codes.slice(5).every((c) => c === 429)).toBe(true);
	});

	it("SEC-16 corps de requête trop volumineux rejeté (413)", async () => {
		const r = await request(app).post("/api/auth/register").send({ ...validUser, username: "a".repeat(20000) });
		expect(r.status).toBe(413);
	});

	it("SEC-17 JSON malformé rejeté proprement (400, sans trace de pile)", async () => {
		const r = await request(app).post("/api/auth/login").set("Content-Type", "application/json").send("{bad json");
		expect(r.status).toBe(400);
		expect(JSON.stringify(r.body)).not.toMatch(/at .*\.(ts|js)/);
	});

	it("SEC-18 payload XSS dans le nom d'utilisateur refusé", async () => {
		const r = await request(app).post("/api/auth/register").send({ ...validUser, username: "<img src=x onerror=alert(1)>" });
		expect(r.status).toBe(400);
	});

	it("SEC-19 identifiant mal formé (non ObjectId) rejeté en 400 sans erreur serveur", async () => {
		const token = await registerAndLogin(app);
		const r = await request(app).delete("/api/bookings/not-an-id").set(bearer(token));
		expect(r.status).toBe(400);
	});
});
