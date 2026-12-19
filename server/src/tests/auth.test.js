import assert from "node:assert/strict";
import { after, afterEach, before, describe, it } from "node:test";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import { createApp } from "../app.js";
import { User } from "../models/User.js";

process.env.JWT_SECRET = "test-jwt-secret-slotdesk";

describe("auth API", () => {
  let mongo;
  let app;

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
    await User.deleteMany({});
  });

  it("registers a student and returns a token without the password", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: "Asha Patel",
      email: "Asha@College.edu",
      password: "campus123",
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.user.email, "asha@college.edu");
    assert.equal(res.body.user.name, "Asha Patel");
    assert.equal(typeof res.body.token, "string");
    assert.equal(res.body.user.passwordHash, undefined);
  });

  it("rejects a short password with 400", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: "Rohan Mehta",
      email: "rohan@college.edu",
      password: "short",
    });

    assert.equal(res.status, 400);
  });

  it("rejects a duplicate email with 409", async () => {
    await request(app).post("/api/auth/register").send({
      name: "Asha Patel",
      email: "asha@college.edu",
      password: "campus123",
    });

    const res = await request(app).post("/api/auth/register").send({
      name: "Asha Again",
      email: "asha@college.edu",
      password: "campus123",
    });

    assert.equal(res.status, 409);
  });

  it("logs in and returns the current student", async () => {
    await request(app).post("/api/auth/register").send({
      name: "Asha Patel",
      email: "asha@college.edu",
      password: "campus123",
    });

    const res = await request(app).post("/api/auth/login").send({
      email: "asha@college.edu",
      password: "campus123",
    });

    assert.equal(res.status, 200);
    assert.equal(res.body.user.email, "asha@college.edu");

    const me = await request(app)
      .get("/api/auth/me")
      .set({ Authorization: `Bearer ${res.body.token}` });

    assert.equal(me.status, 200);
    assert.equal(me.body.user.email, "asha@college.edu");
  });

  it("rejects a wrong password with 401", async () => {
    await request(app).post("/api/auth/register").send({
      name: "Asha Patel",
      email: "asha@college.edu",
      password: "campus123",
    });

    const res = await request(app).post("/api/auth/login").send({
      email: "asha@college.edu",
      password: "wrong-pass",
    });

    assert.equal(res.status, 401);
  });

  it("rejects /me without a token with 401", async () => {
    const res = await request(app).get("/api/auth/me");
    assert.equal(res.status, 401);
  });
});
