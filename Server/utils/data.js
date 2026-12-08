const mongoose = require("mongoose");
require("dotenv").config({ path: "../config.env" });

const Db = process.env.DATABASE.replace(
  "<db_password>",
  process.env.DATABASE_PASSWORD,
);

async function updateGPUUrls() {
  try {
    await mongoose.connect(Db);

    console.log("Database Connected Successfully");

    // Access test.components
    const collection = mongoose.connection.collection("components");

    // Validate the number of updates
    if (updates.length !== 30) {
      throw new Error(`Expected 30 updates, received ${updates.length}`);
    }

    // Perform bulk updates
    const result = await collection.bulkWrite(
      updates.map(({ unique_id, urls }) => ({
        updateOne: {
          filter: { unique_id },
          update: {
            $set: {
              urls,
            },
          },
          upsert: false,
        },
      })),
      { ordered: false },
    );

    console.log("\nGPU URL Update Results:");
    console.log({
      totalUpdates: updates.length,
      matched: result.matchedCount,
      modified: result.modifiedCount,
      unmatched: updates.length - result.matchedCount,
    });

    // Identify GPUs that were not matched
    if (result.matchedCount !== updates.length) {
      const existing = await collection
        .find({
          unique_id: { $in: updates.map((item) => item.unique_id) },
        })
        .project({ unique_id: 1 })
        .toArray();

      const existingIds = new Set(existing.map((item) => item.unique_id));

      const missingIds = updates
        .filter((item) => !existingIds.has(item.unique_id))
        .map((item) => item.unique_id);

      console.log("\nGPUs not found:");
      console.log(missingIds);
    }
  } catch (error) {
    console.error("Error updating GPU URLs:", error);
  } finally {
    await mongoose.disconnect();
    console.log("\nDatabase connection closed.");
  }
}

updateGPUUrls();
