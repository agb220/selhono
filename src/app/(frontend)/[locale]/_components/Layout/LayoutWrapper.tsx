import { PropsWithChildren } from 'react'
import Header from './Header'
import Footer from './Footer'

interface LayoutWrapperProps extends PropsWithChildren {
  locale: string
}

const LayoutWrapper = async ({ children, locale }: LayoutWrapperProps) => {
  return (
    <>
      <Header locale={locale} />
      {children}
      <Footer locale={locale} />
    </>
  )
}

export default LayoutWrapper
