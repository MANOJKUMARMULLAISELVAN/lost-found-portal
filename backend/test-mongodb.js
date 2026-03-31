const mongoose = require("mongoose");
require("dotenv").config();

async function testConnection() {
  try {
    console.log("Attempting to connect to MongoDB...");
    // Connect to the database
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Success! Connected to MongoDB.\n");

    // Check database statistics
    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    
    console.log("--- Database Info ---");
    console.log(`Database Name: ${db.databaseName}`);
    console.log(`Number of Collections: ${collections.length}`);
    
    if (collections.length > 0) {
      console.log("Collections: ", collections.map(c => c.name).join(", "));
    } else {
      console.log("Collections: None yet (they will be created when you add data)");
    }
    
    console.log("\nMongoDB is fully working and ready to store data!");
    
  } catch (error) {
    console.error("❌ Error connecting to MongoDB:", error.message);
  } finally {
    // Close the connection
    await mongoose.disconnect();
    console.log("\nConnection closed.");
  }
}

testConnection();
