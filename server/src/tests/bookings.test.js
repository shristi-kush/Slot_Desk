import assert from "node:assert/strict";
import { after, afterEach, before, describe, it } from "node:test";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import { createApp } from "../app.js";
import { Booking } from "../models/Booking.js";
import { Drive } from "../models/Drive.js";
import { Slot } from "../models/Slot.js";

describe("booking API", () => {
  let mongo;
  let app;
  let drive;
  let slotA;
  let slotB;

  before(async () => {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());
    app = createApp();
  });

  after(async () => {
    await mongoose.disconnect();
    await mongo.stop();
  });

  afterEach(async () => {
    await Promise.all([
      Booking.deleteMany({}),
      Slot.deleteMany({}),
      Drive.deleteMany({}),
    ]);
  });

  async function seedDrive() {
    drive = await Drive.create({
      companyName: "Northwind Labs",
      roleTitle: "Intern",
      driveDate: new Date("2026-04-01T09:00:00.000Z"),
      isActive: true,
    });

    [slotA, slotB] = await Slot.create([
      {
        drive: drive._id,
        startsAt: new Date("2026-04-01T09:00:00.000Z"),
        endsAt: new Date("2026-04-01T09:30:00.000Z"),
        room: "Hall A-1",
        status: "open",
      },
      {
        drive: drive._id,
        startsAt: new Date("2026-04-01T09:30:00.000Z"),
        endsAt: new Date("2026-04-01T10:00:00.000Z"),
        room: "Hall A-1",
        status: "open",
      },
    ]);
  }

  it("books an open slot and marks it booked", async () => {
    await seedDrive();

    const res = await request(app).post("/api/bookings").send({
      driveId: drive._id.toString(),
      slotId: slotA._id.toString(),
      studentName: "Asha Patel",
      studentEmail: "asha@college.edu",
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.studentEmail, "asha@college.edu");

    const updated = await Slot.findById(slotA._id).lean();
    assert.equal(updated.status, "booked");
  });

  it("rejects a second book on the same slot with 409", async () => {
    await seedDrive();

    await request(app).post("/api/bookings").send({
      driveId: drive._id.toString(),
      slotId: slotA._id.toString(),
      studentName: "Asha Patel",
      studentEmail: "asha@college.edu",
    });

    const res = await request(app).post("/api/bookings").send({
      driveId: drive._id.toString(),
      slotId: slotA._id.toString(),
      studentName: "Rohan Mehta",
      studentEmail: "rohan@college.edu",
    });

    assert.equal(res.status, 409);
    assert.match(res.body.error, /already taken/i);

    const count = await Booking.countDocuments({ slot: slotA._id });
    assert.equal(count, 1);
  });

  it("rejects a second slot for the same student email with 409", async () => {
    await seedDrive();

    await request(app).post("/api/bookings").send({
      driveId: drive._id.toString(),
      slotId: slotA._id.toString(),
      studentName: "Asha Patel",
      studentEmail: "asha@college.edu",
    });

    const res = await request(app).post("/api/bookings").send({
      driveId: drive._id.toString(),
      slotId: slotB._id.toString(),
      studentName: "Asha Patel",
      studentEmail: "asha@college.edu",
    });

    assert.equal(res.status, 409);
    assert.match(res.body.error, /already have a slot/i);

    const slotBState = await Slot.findById(slotB._id).lean();
    assert.equal(slotBState.status, "open");
  });

  it("rejects an invalid email with 400", async () => {
    await seedDrive();

    const res = await request(app).post("/api/bookings").send({
      driveId: drive._id.toString(),
      slotId: slotA._id.toString(),
      studentName: "Asha Patel",
      studentEmail: "not-an-email",
    });

    assert.equal(res.status, 400);
  });

  it("cancels a booking and reopens the slot", async () => {
    await seedDrive();

    const created = await request(app).post("/api/bookings").send({
      driveId: drive._id.toString(),
      slotId: slotA._id.toString(),
      studentName: "Asha Patel",
      studentEmail: "asha@college.edu",
    });

    const cancel = await request(app).delete(
      `/api/bookings/${created.body._id}`,
    );
    assert.equal(cancel.status, 200);

    const slotState = await Slot.findById(slotA._id).lean();
    assert.equal(slotState.status, "open");

    const rebook = await request(app).post("/api/bookings").send({
      driveId: drive._id.toString(),
      slotId: slotA._id.toString(),
      studentName: "Asha Patel",
      studentEmail: "asha@college.edu",
    });
    assert.equal(rebook.status, 201);
  });

  it("returns the active drive summary", async () => {
    await seedDrive();

    const res = await request(app).get("/api/drives/active");
    assert.equal(res.status, 200);
    assert.equal(res.body.companyName, "Northwind Labs");
    assert.equal(res.body.openSlots, 2);
    assert.equal(res.body.bookedSlots, 0);
  });
});
