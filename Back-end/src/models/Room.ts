import mongoose from "mongoose";

const roomSchema = new mongoose.Schema({
	name: { type: String, required: true, unique: true, trim: true },
	capacity: { type: Number, required: true, min: 1 },
	// Ex: ["wifi", "projecteur", "visio"]
	equipments: { type: [String], default: [] },
	description: { type: String, default: "" },
});

const Room = mongoose.model("Room", roomSchema);

export default Room;
