import {asset} from './asset'
export default function Logo(){
 return <>
  <svg width="30" height="38" viewBox="20 7 100 126" aria-hidden="true">
   <use href={asset('lampt.svg#bulb')}/>
  </svg>
  LAMPT
 </>
}
