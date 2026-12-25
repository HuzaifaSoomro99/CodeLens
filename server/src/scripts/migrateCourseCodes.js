import "dotenv/config";
import mongoose from "mongoose";
import { randomBytes } from "crypto";
import Course from "../models/Course.js";
Course.schema.set("autoIndex", false);

const generateCode = (title) => {
  const prefix = title
    .replace(/[^a-zA-Z]/g, "")
    .substring(0, 3)
    .toUpperCase()
    .padEnd(3, "X");

  const suffix = randomBytes(3).toString("hex").toUpperCase();

  return `${prefix}-${suffix}`;
};

const migrateCourseCodes = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const courses = await Course.find({}).select("_id title code");

    const usedCodes = new Set();

    for (const course of courses) {
      let newCode;

      do {
        newCode = generateCode(course.title);
      } while (usedCodes.has(newCode));

      usedCodes.add(newCode);

      await Course.updateOne(
        { _id: course._id },
        { $set: { code: newCode } }
      );

      console.log(`${course.title}: ${newCode}`);
    }

    try {
      await Course.collection.dropIndex("code_1_instructor_1");
    } catch (error) {
      if (error.codeName !== "IndexNotFound") {
        throw error;
      }
    }

    await Course.collection.createIndex(
      { code: 1 },
      { unique: true, name: "code_1" }
    );

    console.log("Course code migration completed successfully.");
  } catch (error) {
    console.error("Migration failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

migrateCourseCodes();