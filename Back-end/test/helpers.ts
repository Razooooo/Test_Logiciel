import { jest } from "@jest/globals";
import mongoose from "mongoose";
import request from "supertest";

// --- Faux modèles Mongoose en mémoire : même API que les vrais modèles, sans serveur MongoDB ---
export const NOW = new Date("2030-06-10T09:00:00");
export const DAY = "2030-06-11";

const newId = () => new mongoose.Types.ObjectId().toString();

type Doc = Record<string, any>;

const matches = (doc: Doc, filter: Doc): boolean =>
	Object.entries(filter).every(([key, cond]) => {
		const value = doc[key];
		if (cond && typeof cond === "object" && !Array.isArray(cond)) {
			if ("$gte" in cond && !(value >= cond.$gte)) return false;
			if ("$gt" in cond && !(value > cond.$gt)) return false;
			if ("$lt" in cond && !(value < cond.$lt)) return false;
			if ("$all" in cond && !cond.$all.every((x: string) => value.includes(x))) return false;
			return true;
		}
		return String(value) === String(cond);
	});

export const db = {
	users: [] as Doc[],
	rooms: [] as Doc[],
	bookings: [] as Doc[],
};

// Requête chaînable et "await-able" comme une Query Mongoose
class FakeQuery {
	private populated = false;
	constructor(private rows: Doc[], private populateFn?: (d: Doc) => Doc) {}
	sort(spec: Record<string, 1 | -1>) {
		const keys = Object.entries(spec);
		this.rows = [...this.rows].sort((a, b) => {
			for (const [k, dir] of keys) {
				if (a[k] < b[k]) return -dir;
				if (a[k] > b[k]) return dir;
			}
			return 0;
		});
		return this;
	}
	populate() {
		this.populated = true;
		return this;
	}
	then(resolve: (v: Doc[]) => unknown, reject?: (e: unknown) => unknown) {
		const out = this.populated && this.populateFn ? this.rows.map(this.populateFn) : this.rows;
		return Promise.resolve(out).then(resolve, reject);
	}
}

export class FakeUser {
	[key: string]: any;
	constructor(data: Doc) {
		Object.assign(this, data);
		this._id = newId();
	}
	async save() {
		db.users.push(this);
		return this;
	}
	static findOne = jest.fn(async (filter: Doc) => db.users.find((u) => matches(u, filter)) ?? null);
	static findById = jest.fn(async (id: string) => db.users.find((u) => String(u._id) === String(id)) ?? null);
}

export class FakeRoom {
	static find = jest.fn((filter: Doc = {}) => new FakeQuery(db.rooms.filter((r) => matches(r, filter))));
	static findById = jest.fn(async (id: string) => db.rooms.find((r) => String(r._id) === String(id)) ?? null);
	static countDocuments = jest.fn(async () => db.rooms.length);
}

export class FakeBooking {
	[key: string]: any;
	constructor(data: Doc) {
		Object.assign(this, { status: "active", ...data });
		this._id = newId();
	}
	async save() {
		if (!db.bookings.includes(this)) db.bookings.push(this);
		return this;
	}
	static find = jest.fn(
		(filter: Doc = {}) =>
			new FakeQuery(
				db.bookings.filter((b) => matches(b, filter)),
				(b) => ({ ...b, _id: b._id, room: db.rooms.find((r) => String(r._id) === String(b.room)) }),
			),
	);
	static exists = jest.fn(async (filter: Doc) => {
		const found = db.bookings.find((b) => matches(b, filter));
		return found ? { _id: found._id } : null;
	});
	static findById = jest.fn(async (id: string) => db.bookings.find((b) => String(b._id) === String(id)) ?? null);
}

const ROOMS = [
	{ name: "Salle Alpha", capacity: 4, equipments: ["wifi", "ecran"] },
	{ name: "Salle Bêta", capacity: 8, equipments: ["wifi", "ecran", "visio"] },
	{ name: "Salle Gamma", capacity: 12, equipments: ["wifi", "projecteur", "tableau"] },
	{ name: "Salle Delta", capacity: 20, equipments: ["wifi", "projecteur", "visio", "tableau"] },
	{ name: "Bureau Zen", capacity: 2, equipments: ["wifi"] },
	{ name: "Salle Omega", capacity: 30, equipments: ["wifi", "projecteur", "visio", "sono"] },
];

// Remet la "base" à zéro avec les 6 chambres de démonstration
export const resetDb = () => {
	db.users.length = 0;
	db.bookings.length = 0;
	db.rooms.length = 0;
	for (const r of ROOMS) db.rooms.push({ _id: newId(), description: "", ...r });
	jest.clearAllMocks();
};

export const roomId = (index = 0) => String(db.rooms[index]._id);

// Fige uniquement Date (les timers réels restent actifs pour supertest)
export const freezeDate = () =>
	jest.useFakeTimers({
		now: NOW,
		doNotFake: [
			"hrtime", "nextTick", "performance", "queueMicrotask", "requestAnimationFrame",
			"cancelAnimationFrame", "requestIdleCallback", "cancelIdleCallback", "setImmediate",
			"clearImmediate", "setInterval", "clearInterval", "setTimeout", "clearTimeout",
		],
	});

// Charge l'application avec les faux modèles
export async function loadApp() {
	process.env.JWT_SECRET = "test-secret";
	process.env.LOGIN_RATE_LIMIT = "0";
	jest.unstable_mockModule("../src/models/User.js", () => ({ default: FakeUser }));
	jest.unstable_mockModule("../src/models/Room.js", () => ({ default: FakeRoom }));
	jest.unstable_mockModule("../src/models/Booking.js", () => ({ default: FakeBooking }));
	freezeDate();
	resetDb();
	const { default: app } = await import("../src/app.js");
	return app;
}

export const validUser = { username: "alice", email: "alice@example.com", password: "Passw0rdOK" };
export const bob = { username: "bob", email: "bob@example.com", password: "Passw0rdOK" };

export async function registerAndLogin(app: any, user = validUser) {
	await request(app).post("/api/auth/register").send(user);
	const res = await request(app).post("/api/auth/login").send({ email: user.email, password: user.password });
	return res.body.token as string;
}

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });
