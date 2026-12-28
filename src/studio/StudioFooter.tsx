import {useTranslation} from 'react-i18next'
import {studioContact} from './contact'
import './footer.css'

export default function StudioFooter(){
 const {t}=useTranslation()
 const {founder,email}=studioContact
 return <footer className="studio-footer">
  <h2>LAMPT Studio</h2>
  <div>{t('founder')} &nbsp;{founder || '—'}</div>
  <div>{t('contact')} &nbsp;{email ? <a href={'mailto:'+email}>{email}</a> : '—'}</div>
  <div>{t('location')}</div>
  <div className="copyright">{t('copyright')}</div>
 </footer>
}
