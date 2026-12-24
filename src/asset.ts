/** Local media are relative to public/. Keep embedded and remote assets intact. */
export function asset(path:string){
  if(!path || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(path))return path
  return import.meta.env.BASE_URL+path.replace(/^\.?\//,'')
}
