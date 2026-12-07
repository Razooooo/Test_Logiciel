import { describe, expect, it, beforeEach } from "@jest/globals";
import request from "supertest";
import { bearer, bob, DAY, db, loadApp, registerAndLogin, resetDb, roomId, validUser } from "./helpers.js";

const app = await loadApp();
beforeEach(resetDb);

const ms = async (fn: () => Promise<unknown>) => {
	const t = performance.now();
	await fn();
	return performance.now() - t;
};
const p95 = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length * 0.95) - 1];
const hh = (h: number) => String(h).padStart(2, "0");

// Mesures de la couche applicative (Express + contrôleurs) ; la latence réseau de MongoDB n'est pas incluse.
describe("Tests de performance", () => {
	it("PERF-01 GET /api/health répond en moins de 50 ms", async () => {
		await request(app).get("/api/health");
		expect(await ms(() => request(app).get("/api/health"))).toBeLessThan(50);
	});

	it("PERF-02 liste des chambres : p95 < 50 ms sur 200 appels", async () => {
		const token = await registerAndLogin(app);
		const times: number[] = [];
		for (let i = 0; i < 200; i++) times.push(await ms(() => request(app).get("/api/rooms").set(bearer(token))));
		expect(p95(times)).toBeLessThan(50);
	});

	it("PERF-03 création d'une réservation en moins de 100 ms", async () => {
		const token = await registerAndLogin(app);
		const d = await ms(() => request(app).post("/api/bookings").set(bearer(token)).send({ roomId: roomId(0), date: DAY, start: "10:00", end: "11:00" }));
		expect(d).toBeLessThan(100);
	});

	it("PERF-04 100 requêtes concurrentes sur /api/rooms en moins de 3 s, toutes en 200", async () => {
		const token = await registerAndLogin(app);
		const start = performance.now();
		const rs = await Promise.all(Array.from({ length: 100 }, () => request(app).get("/api/rooms").set(bearer(token))));
		expect(performance.now() - start).toBeLessThan(3000);
		expect(rs.every((r) => r.status === 200)).toBe(true);
	});

	it("PERF-05 charge : 300 réservations séquentielles en moins de 10 s", async () => {
		const token = await registerAndLogin(app);
		const start = performance.now();
		let n = 0;
		for (let day = 11; day <= 30 && n < 300; day++)
			for (let room = 0; room < 6 && n < 300; room++)
				for (let h = 8; h < 20 && n < 300; h++, n++)
					await request(app).post("/api/bookings").set(bearer(token)).send({ roomId: roomId(room), date: `2030-07-${hh(day)}`, start: `${hh(h)}:00`, end: `${hh(h)}:30` });
		expect(performance.now() - start).toBeLessThan(10000);
		expect(db.bookings).toHaveLength(300);
	});

	it("PERF-06 historique de 300 réservations chargé en moins de 200 ms", async () => {
		const token = await registerAndLogin(app);
		const userId = String(db.users[0]._id);
		for (let i = 0; i < 300; i++)
			db.bookings.push({ _id: `b${i}`, user: userId, room: db.rooms[i % 6]._id, date: `2031-01-${hh((i % 28) + 1)}`, start: `${hh(8 + (i % 10))}:00`, end: `${hh(9 + (i % 10))}:00`, status: "active" });
		expect(await ms(() => request(app).get("/api/bookings").set(bearer(token)))).toBeLessThan(200);
	});

	it("PERF-07 50 réservations simultanées sur des créneaux distincts : toutes acceptées", async () => {
		const token = await registerAndLogin(app);
		const rs = await Promise.all(
			Array.from({ length: 50 }, (_, i) =>
				request(app).post("/api/bookings").set(bearer(token)).send({ roomId: roomId(i % 6), date: `2030-08-${hh(1 + Math.floor(i / 6))}`, start: "09:00", end: "10:00" }),
			),
		);
		expect(rs.every((r) => r.status === 201)).toBe(true);
		expect(db.bookings).toHaveLength(50);
	});

	it("PERF-08 disponibilité par créneau avec 300 réservations en moins de 100 ms", async () => {
		const token = await registerAndLogin(app);
		for (let i = 0; i < 300; i++)
			db.bookings.push({ _id: `b${i}`, user: "u", room: db.rooms[i % 6]._id, date: DAY, start: `${hh(8 + (i % 10))}:00`, end: `${hh(9 + (i % 10))}:00`, status: "active" });
		expect(await ms(() => request(app).get(`/api/rooms?date=${DAY}&start=10:00&end=11:00`).set(bearer(token)))).toBeLessThan(100);
	});

	it("PERF-09 inscription (bcrypt coût 10) en moins de 1 s", async () => {
		expect(await ms(() => request(app).post("/api/auth/register").send(validUser))).toBeLessThan(1000);
	});

	it("PERF-10 connexion (bcrypt coût 10) en moins de 1 s", async () => {
		await request(app).post("/api/auth/register").send(bob);
		expect(await ms(() => request(app).post("/api/auth/login").send({ email: bob.email, password: bob.password }))).toBeLessThan(1000);
	});

	it("PERF-11 pas de fuite mémoire notable : 1000 requêtes < 50 Mo de heap", async () => {
		const token = await registerAndLogin(app);
		global.gc?.();
		const before = process.memoryUsage().heapUsed;
		for (let i = 0; i < 1000; i++) await request(app).get("/api/rooms").set(bearer(token));
		global.gc?.();
		expect((process.memoryUsage().heapUsed - before) / 1e6).toBeLessThan(50);
	});
});
