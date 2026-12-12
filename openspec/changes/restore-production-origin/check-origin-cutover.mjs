import { execFile } from "node:child_process";
import { promisify } from "node:util";

const run = promisify(execFile);
const apex = "videoblobs.com";
const firebaseAddress = "199.36.158.100";
const checks = [
  { label: "apex-homepage", hostname: apex, path: "/", media: "text/html" },
  { label: "apex-health", hostname: apex, path: "/api/health", media: "application/json" },
  { label: "apex-blog", hostname: apex, path: "/blog", media: "text/html" },
  { label: "www-redirect", hostname: "www.videoblobs.com", path: "/", status: 301, redirect: "https://videoblobs.com/" },
  { label: "apex-privacy", hostname: apex, path: "/privacy", media: "text/html" },
  { label: "apex-icon", hostname: apex, path: "/favicon.ico", media: "image/" },
  { label: "apex-candidate-origin", hostname: apex, path: "/", address: firebaseAddress, media: "text/html" },
  { label: "www-candidate-origin", hostname: "www.videoblobs.com", path: "/", address: firebaseAddress, status: 301, redirect: "https://videoblobs.com/" },
  { label: "firebase-feed", hostname: "video-blobs.web.app", path: "/rss.xml", media: "xml" },
  { label: "firebase-sitemap", hostname: "video-blobs.web.app", path: "/sitemap-index.xml", media: "xml" },
];
const results = await Promise.all(checks.map(async ({ label, hostname, path, address, media, status: expectedStatus = 200, redirect }) => {
  try {
    const { stdout } = await run("curl", [
      "-q", "--silent", "--show-error", "--max-time", "10",
      ...(address ? ["--resolve", `${hostname}:443:${address}`] : []),
      "--proto", "=https", "--output", "/dev/null", "--write-out", "%{http_code}\t%{content_type}\t%{redirect_url}",
      `https://${hostname}${path}`,
    ], { timeout: 12000, maxBuffer: 4096 });
    const [status, contentType, destination] = stdout.split("\t");
    const expectedResponse = Number(status) === expectedStatus;
    const passed = expectedResponse && (redirect ? destination === redirect : contentType.includes(media));
    return { label, status: Number(status), passed };
  } catch (error) {
    return { label, passed: false, reason: error.code === 60 ? "tls_verification_failed" : "transport_failed" };
  }
}));
console.log(JSON.stringify({ ready: results.every(result => result.passed), results }, null, 2));
if (results.some(result => !result.passed)) process.exitCode = 1;
