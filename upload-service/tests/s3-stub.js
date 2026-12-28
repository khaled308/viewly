import http from "node:http";

// A stand-in for S3: enough of the multipart API for the upload path to run
// against, so the test exercises the real SDK and the real controller.
export const startS3Stub = async () => {
  const calls = [];

  const server = http.createServer((req, res) => {
    req.on("data", () => {});
    req.on("end", () => {
      const url = new URL(req.url, "http://127.0.0.1");
      const key = url.pathname.split("/").slice(2).join("/");
      calls.push({ method: req.method, path: url.pathname, query: url.search });

      if (req.method === "POST" && url.searchParams.has("uploads")) {
        res.writeHead(200, { "content-type": "application/xml" });
        res.end(
          `<?xml version="1.0" encoding="UTF-8"?>
<InitiateMultipartUploadResult xmlns="http://s3.amazonaws.com/doc/2006-03-01/">
  <Bucket>test-bucket</Bucket><Key>${key}</Key><UploadId>stub-upload-id</UploadId>
</InitiateMultipartUploadResult>`
        );
        return;
      }

      if (req.method === "PUT") {
        res.writeHead(200, { ETag: '"stub-etag"', "content-type": "text/plain" });
        res.end("");
        return;
      }

      if (req.method === "POST" && url.searchParams.has("uploadId")) {
        res.writeHead(200, { "content-type": "application/xml" });
        res.end(
          `<?xml version="1.0" encoding="UTF-8"?>
<CompleteMultipartUploadResult xmlns="http://s3.amazonaws.com/doc/2006-03-01/">
  <Location>http://127.0.0.1/test-bucket/${key}</Location>
  <Bucket>test-bucket</Bucket><Key>${key}</Key>
  <ETag>"stub-etag-1"</ETag>
</CompleteMultipartUploadResult>`
        );
        return;
      }

      res.writeHead(404).end();
    });
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();

  return {
    endpoint: `http://127.0.0.1:${port}`,
    calls,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
};
