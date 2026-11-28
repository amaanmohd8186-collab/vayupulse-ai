// HTTPS JSON fetch helper for outbound API calls (Open-Meteo et al.).
//
// The sandbox sometimes blackholes IPv6 TLS: hosts that publish AAAA records
// (air-quality-api / geocoding-api.open-meteo.com) time out under Node's
// default "happy eyeballs" behaviour. Forcing IPv4 (family: 4) fixes it while
// plain `fetch` keeps failing. curl works because it falls back quickly.
import https from 'node:https'
import http from 'node:http'
import type { URL } from 'node:url'

export async function httpsGetJson<T>(url: string, timeoutMs = 10000): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    let parsed: URL
    try {
      parsed = new URL(url)
    } catch {
      reject(new Error(`Invalid URL: ${url}`))
      return
    }
    const isHttps = parsed.protocol === 'https:'
    const lib = isHttps ? https : http
    const req = lib.get(
      url,
      {
        family: 4, // avoid the IPv6 blackhole; see note above
        ...(isHttps ? { ALPNProtocols: ['http/1.1'] } : {}),
      },
      (res) => {
        const status = res.statusCode ?? 0
        if (status < 200 || status >= 300) {
          res.resume()
          reject(new Error(`Upstream ${status}`))
          return
        }
        const chunks: Buffer[] = []
        let size = 0
        res.on('data', (c: Buffer) => {
          size += c.length
          if (size > 5 * 1024 * 1024) {
            req.destroy()
            reject(new Error('Response too large'))
            return
          }
          chunks.push(c)
        })
        res.on('end', () => {
          try {
            resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')) as T)
          } catch {
            reject(new Error('Invalid JSON from upstream'))
          }
        })
        res.on('error', (err: Error) => reject(err))
      },
    )
    req.setTimeout(timeoutMs, () => {
      req.destroy()
      reject(new Error(`Upstream timeout after ${timeoutMs}ms`))
    })
    req.on('error', (err: Error) => reject(err))
  })
}
