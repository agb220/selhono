import { PropsWithChildren } from 'react'
import Header from './Header'
import Footer from './Footer'
import { getLocale } from 'next-intl/server'

interface LayoutWrapperProps extends PropsWithChildren {}

const LayoutWrapper = async ({ children }: LayoutWrapperProps) => {
  const locale = await getLocale()
  return (
    <>
      <Header locale={locale} />
      {children}
      <Footer locale={locale} />
    </>
  )
}

export default LayoutWrapper
