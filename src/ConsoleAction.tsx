import type {ReactNode,MouseEventHandler} from 'react'
import './console.css'

type ActionProps={children:ReactNode,className?:string,label?:string}&(
 {href:string,onClick?:never}|{href?:never,onClick:MouseEventHandler<HTMLButtonElement>}
)

export function ConsoleAction({children,className='',label,href,onClick}:ActionProps){
 const style='console-action '+className
 const layers=<><span>{children}</span><span aria-hidden="true">{children}</span></>
 return href
  ? <a className={style} href={href} target="_blank" rel="noopener noreferrer">{layers}</a>
  : <button type="button" className={style} aria-label={label} onClick={onClick}>{layers}</button>
}
