import dotenv from "dotenv";

dotenv.config();

export const PORT = process.env.PORT || 8000;
export const CLIENT_URL = process.env.CLIENT_URL;
export const AWS_ACCESS_KEY_ID = process.env.AWS_ACCESS_KEY_ID;
export const AWS_SECRET_ACCESS_KEY = process.env.AWS_SECRET_ACCESS_KEY;
export const AWS_REGION = process.env.AWS_REGION;
export const AWS_BUCKET_NAME = process.env.AWS_BUCKET_NAME;
// Optional: point the S3 client at something other than AWS (MinIO, LocalStack,
// the test stub). Path-style addressing, because a custom endpoint has no
// wildcard DNS for bucket subdomains.
export const AWS_ENDPOINT = process.env.AWS_ENDPOINT;
export const KAFKA_BROKERS = process.env.KAFKA_BROKERS?.split(",");
export const FILE_PART_SIZE = process.env.FILE_PART_SIZE || 50 * 1024 * 1024;
export const DATABASE_URL =
  process.env.DATABASE_URL ||
  "postgres://postgres:postgres@localhost:5432/viewly";
