import '@fontsource-variable/inter'
import '@fontsource-variable/playfair-display'
import './style.css'
import c from '../../content/site.json'
export const metadata={icons:{icon:'/tertulia-by-balde/4.webp'},title:c.title,description:c.description,robots:{index:false,follow:false}}
export default function Root({children}:{children:React.ReactNode}){return <html lang="pt-BR"><body>{children}</body></html>}
