import { execFile } from "node:child_process";
import { promisify } from "node:util";

const run = promisify(execFile);
const apex = "videoblobs.com";
const firebaseAddress = "199.36.158.100";
const checks = [
  { label: "apex-homepage", hostname: apex, path: "/", media: "text/html" },
  { label: "apex-privacy", hostname: apex, path: "/privacy", media: "text/html" },
  { label: "apex-icon", hostname: apex, path: "/favicon.ico", media: "image/" },
  { label: "apex-candidate-origin", hostname: apex, path: "/", address: firebaseAddress, media: "text/html" },
  { label: "firebase-feed", hostname: "video-blobs.web.app", path: "/rss.xml", media: "xml" },
  { label: "firebase-sitemap", hostname: "video-blobs.web.app", path: "/sitemap-index.xml", media: "xml" },
];
const results = await Promise.all(checks.map(async ({ label, hostname, path, address, media }) => {
  try {
    const { stdout } = await run("curl", [
      "-q", "--silent", "--show-error", "--max-time", "10",
      ...(address ? ["--resolve", `${hostname}:443:${address}`] : []),
      "--proto", "=https", "--output", "/dev/null", "--write-out", "%{http_code}\t%{content_type}",
      `https://${hostname}${path}`,
    ], { timeout: 12000, maxBuffer: 4096 });
    const [status, contentType] = stdout.split("\t");
    return { label, status: Number(status), passed: status === "200" && contentType.includes(media) };
  } catch (error) {
    return { label, passed: false, reason: error.code === 60 ? "tls_verification_failed" : "transport_failed" };
  }
}));
console.log(JSON.stringify({ ready: results.every(result => result.passed), results }, null, 2));
if (results.some(result => !result.passed)) process.exitCode = 1;
