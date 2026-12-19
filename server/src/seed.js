import bcrypt from "bcryptjs";
import { connectDb } from "./config/db.js";
import { Booking } from "./models/Booking.js";
import { Drive } from "./models/Drive.js";
import { Slot } from "./models/Slot.js";
import { User } from "./models/User.js";

function atHour(baseDate, hour, minute = 0) {
  const date = new Date(baseDate);
  date.setHours(hour, minute, 0, 0);
  return date;
}

async function seed() {
  await connectDb();

  await Promise.all([
    Booking.deleteMany({}),
    Slot.deleteMany({}),
    Drive.deleteMany({}),
    User.deleteMany({}),
  ]);

  await User.create({
    name: "Asha Patel",
    email: "asha@college.edu",
    passwordHash: await bcrypt.hash("campus123", 10),
  });

  const driveDate = new Date();
  driveDate.setDate(driveDate.getDate() + 7);
  driveDate.setHours(9, 0, 0, 0);

  const drive = await Drive.create({
    companyName: "Northwind Labs",
    roleTitle: "Software Engineer Intern",
    driveDate,
    isActive: true,
  });

  const slotDefs = [
    { start: 9, end: 9, endMin: 30, room: "Hall A-1" },
    { start: 9, startMin: 30, end: 10, room: "Hall A-1" },
    { start: 10, end: 10, endMin: 30, room: "Hall A-2" },
    { start: 10, startMin: 30, end: 11, room: "Hall A-2" },
    { start: 11, end: 11, endMin: 30, room: "Hall B-1" },
    { start: 11, startMin: 30, end: 12, room: "Hall B-1" },
    { start: 14, end: 14, endMin: 30, room: "Hall B-2" },
    { start: 14, startMin: 30, end: 15, room: "Hall B-2" },
  ];

  await Slot.insertMany(
    slotDefs.map((def) => ({
      drive: drive._id,
      startsAt: atHour(driveDate, def.start, def.startMin || 0),
      endsAt: atHour(driveDate, def.end, def.endMin || 0),
      room: def.room,
      status: "open",
    })),
  );

  process.stdout.write(
    `Seeded drive "${drive.companyName}" with ${slotDefs.length} open slots\n`,
  );
  process.stdout.write("Demo student: asha@college.edu / campus123\n");
  process.exit(0);
}

seed().catch((err) => {
  process.stderr.write(`${err.message}\n`);
  process.exit(1);
});
