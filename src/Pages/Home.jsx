import Head from '../components/Head'
import Feat from '../components/Feat'
import { Footer } from '@/components/Footer'


function Home() {
  return (
    <>
    <div className=' overflow-hidden'>
    <div className='w-full'>
    <Head/>
    </div>
    <Feat/>
    <Footer />
    </div>
    </>
  )
}

export default Home
