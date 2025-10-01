import request from "supertest";
import mongoose from "mongoose";
import app from "../server.js";  // Make sure server.js exports app
import { jest } from "@jest/globals";

// Extend Jest timeout for all tests in this file
jest.setTimeout(20000);  // 20 seconds
let  x = Date.now();
const testUser = {
 
  username: "TestUser",
  email: "testuser"+x+"@example.com",
  password: "123456",
};

let token;

beforeAll(async () => {
  // Optionally: clear test database before running
  await mongoose.connection.dropDatabase();
});

afterAll(async () => {
  await mongoose.connection.close();
});

describe("Auth API", () => {
  it("should register a new user", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send(testUser);

    expect(res.statusCode).toBe(201);
    // expect(res.body.message).toBe("User registered successfully");
  });

  it("should login and return a token", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({
        email: testUser.email,
        password: testUser.password,
      });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("token");

    token = res.body.token;
  });

  it("should access protected route with token", async () => {
    const res = await request(app)
      .get("/api/protected")
      .set("Authorization", `Bearer ${token}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.message).toMatch(/authorized/i);
  });

  it("should fail protected route without token", async () => {
    const res = await request(app).get("/api/protected");

    expect(res.statusCode).toBe(403);
    expect(res.body.message).toBe("Access denied, token missing!");
  });
});
