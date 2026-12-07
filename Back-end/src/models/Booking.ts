import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
	{
		user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
		room: { type: mongoose.Schema.Types.ObjectId, ref: "Room", required: true },
		date: { type: String, required: true }, // Ex: "2030-06-11"
		// "HH:MM" avec zéro devant : l'ordre alphabétique = l'ordre chronologique
		start: { type: String, required: true }, // Ex: "10:00"
		end: { type: String, required: true }, // Ex: "11:30"
		status: { type: String, enum: ["active", "cancelled"], default: "active" },
	},
	{
		timestamps: true,
	},
);

bookingSchema.index({ room: 1, date: 1, status: 1 });

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;
