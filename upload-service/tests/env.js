// Imported before anything that reads config, so constants.js sees these.
process.env.NODE_ENV = process.env.NODE_ENV || "test";
process.env.AWS_ACCESS_KEY_ID = "test-key";
process.env.AWS_SECRET_ACCESS_KEY = "test-secret";
process.env.AWS_REGION = "us-east-1";
process.env.AWS_BUCKET_NAME = "test-bucket";
process.env.CLIENT_URL = "http://localhost:3000";
// No instance metadata lookups: the tests must not depend on the network.
process.env.AWS_EC2_METADATA_DISABLED = "true";
