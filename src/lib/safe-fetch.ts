import dns from "node:dns";
import http from "node:http";
import https from "node:https";
import { BlockList, isIP, type LookupFunction } from "node:net";
import type { Readable } from "node:stream";
import zlib from "node:zlib";

/**
 * Haalt een door een gebruiker opgegeven webadres op, zonder dat daarmee interne adressen bereikbaar worden:
 * alleen http(s) op de standaardpoort, alleen openbare IP-adressen (gecontroleerd op het moment van verbinden,
 * ook na elke doorverwijzing), met een maximale grootte en tijd.
 */

const blocked4 = new BlockList();
for (const [net, bits] of [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12],
  ["192.0.0.0", 24], ["192.0.2.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["198.51.100.0", 24],
  ["203.0.113.0", 24], ["224.0.0.0", 4], ["240.0.0.0", 4],
] as const) blocked4.addSubnet(net, bits, "ipv4");

export function isPublicAddress(address: string): boolean {
  const family = isIP(address);
  if (family === 4) return !blocked4.check(address, "ipv4");
  if (family !== 6) return false;
  // IPv6: alleen gewone openbare adressen (2000::/3), zonder tunnels die naar IPv4 verwijzen en voorbeeldreeksen.
  const groups = address.toLowerCase().split(":");
  const first = parseInt(groups[0] || "0", 16);
  if (first < 0x2000 || first > 0x3fff || first === 0x2002) return false;
  const second = parseInt(groups[1] || "0", 16);
  return !(first === 0x2001 && (second === 0 || second === 0xdb8));
}

const guardedLookup = ((hostname: string, options: dns.LookupOptions, callback: (...args: unknown[]) => void) => {
  dns.lookup(hostname, { ...options, all: true }, (err, addresses) => {
    if (err) return callback(err);
    if (!addresses.length || addresses.some((a) => !isPublicAddress(a.address))) return callback(new Error("blocked_address"));
    if (options.all) callback(null, addresses);
    else callback(null, addresses[0].address, addresses[0].family);
  });
}) as unknown as LookupFunction;

export type FetchResult = { status: number; contentType: string; body: Buffer; url: string };

type Options = {
  accept: string;
  maxBytes: number;
  /** true: bij een te groot bestand het begin gebruiken (genoeg voor de gegevens van een pagina). */
  truncate?: boolean;
  timeoutMs?: number;
};

function once(url: URL, opts: Options, signal: AbortSignal): Promise<{ redirect: string } | FetchResult> {
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if ((url.protocol !== "http:" && url.protocol !== "https:") || url.port || url.username || url.password) {
    return Promise.reject(new Error("blocked_url"));
  }
  if (isIP(host) && !isPublicAddress(host)) return Promise.reject(new Error("blocked_address"));

  return new Promise((resolve, reject) => {
    const client = url.protocol === "https:" ? https : http;
    const req = client.request(
      url,
      {
        method: "GET",
        agent: false,
        lookup: guardedLookup,
        signal,
        headers: {
          "user-agent": "Mozilla/5.0 (compatible; ProostMeeBot/1.0; +https://www.proostmee.nl)",
          accept: opts.accept,
          "accept-language": "nl-NL,nl;q=0.9,en;q=0.6",
          "accept-encoding": "gzip, deflate, br",
        },
      },
      (res) => {
        const status = res.statusCode ?? 0;
        if (status >= 300 && status < 400 && res.headers.location) {
          res.destroy();
          return resolve({ redirect: res.headers.location });
        }
        const encoding = String(res.headers["content-encoding"] ?? "").toLowerCase();
        const decoder = encoding === "gzip" ? zlib.createGunzip() : encoding === "br" ? zlib.createBrotliDecompress() : encoding === "deflate" ? zlib.createInflate() : null;
        const stream: Readable = decoder ? res.pipe(decoder) : res;
        const chunks: Buffer[] = [];
        let size = 0;
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          resolve({ status, contentType: String(res.headers["content-type"] ?? ""), body: Buffer.concat(chunks), url: url.toString() });
          req.destroy();
        };
        const fail = (e: Error) => {
          if (done) return;
          done = true;
          reject(e);
          req.destroy();
        };
        stream.on("data", (chunk: Buffer) => {
          if (done) return;
          size += chunk.length;
          if (size > opts.maxBytes) {
            if (!opts.truncate) return fail(new Error("too_large"));
            chunks.push(chunk.subarray(0, chunk.length - (size - opts.maxBytes)));
            return finish();
          }
          chunks.push(chunk);
        });
        stream.on("end", finish);
        stream.on("error", fail);
        res.on("error", fail);
        res.on("aborted", () => fail(new Error("aborted")));
      },
    );
    req.on("error", reject);
    req.end();
  });
}

export async function safeFetch(address: string, opts: Options): Promise<FetchResult> {
  const signal = AbortSignal.timeout(opts.timeoutMs ?? 8000);
  let url = new URL(address);
  for (let hop = 0; hop <= 5; hop++) {
    const result = await once(url, opts, signal);
    if (!("redirect" in result)) return result;
    url = new URL(result.redirect, url);
  }
  throw new Error("too_many_redirects");
}
