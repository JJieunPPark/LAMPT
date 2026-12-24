import {defineConfig} from 'vite'

export default defineConfig(({command,isPreview})=>{
  const url=(command==='build'||isPreview) && process.env.PAGES_URL
    ? new URL(process.env.PAGES_URL) : undefined
  const base=(url?.pathname ?? '/').replace(/\/*$/, '/')
  return {
    base,
    build:{outDir:'dist'},
    plugins:[{
      name:'lampt-pages',
      apply:'build',
      transformIndexHtml(){
        if(!url)return []
        const href=url.origin+base
        return [
          {tag:'link',attrs:{rel:'canonical',href}},
          {tag:'meta',attrs:{property:'og:url',content:href}}
        ]
      },
      generateBundle(){
        // The SPA has one public URL. Recover unknown paths without adding history.
        this.emitFile({type:'asset',fileName:'404.html',source:
          `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="robots" content="noindex"><title>LAMPT Studio</title><script>location.replace(${JSON.stringify(base)}+location.search+location.hash)</script><a href="${base}">LAMPT Studio</a></html>`})
      }
    }]
  }
})

