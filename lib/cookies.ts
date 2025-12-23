export function getCookieDomain(host: string): string | undefined {
  const isProduction = process.env.NODE_ENV === "production"
  
  if (!isProduction) {
    return host === "localhost" ? undefined : host
  }
  
  if (process.env.COOKIE_DOMAIN) {
    return process.env.COOKIE_DOMAIN
  }
  
  const cleanHost = host.replace(/^www\./, "")
  
  const parts = cleanHost.split(".")
  if (parts.length >= 2) {
    const rootDomain = parts.slice(-2).join(".")
    return `.${rootDomain}`
  }
  
  return cleanHost
}
