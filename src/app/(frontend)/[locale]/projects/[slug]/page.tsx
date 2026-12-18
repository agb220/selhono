import React from 'react'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { getPayload as getCachedPayload } from '@/lib/payload'
import ComingSoon from '../../_components/ComingSoon'
import HeroSection from '../../_components/HeroSection'
import ProjectDetailsSection from '../../_components/ProjectDetailsSection'
import ContactFormInlineSection from '../../_components/ContactFormInlineSection'
import Breadcrumbs from '../../_components/Shared/Breadcrumbs'
import { Locales } from '@/messages/types'
import { getCachedCollection } from '@/lib/getCachedCollection'

export const revalidate = 3600

interface ServicePageProps {
  params: Promise<{
    locale: string
    slug: string
  }>
}

export async function generateStaticParams() {
  const payload = await getCachedPayload()
  const services = await payload.find({ collection: 'projects', limit: 100, depth: 0 })
  const locales = ['de', 'en']

  return services.docs.flatMap((service: any) =>
    locales.map((locale: string) => ({
      locale: locale as Locales,
      fallbackLocale: Locales.EN,
      slug: service.slug,
    })),
  )
}

export default async function SingleProjectPage({ params }: ServicePageProps) {
  const { slug, locale } = await params
  const t = await getTranslations('breadcrumbs')

  const payload = await getCachedPayload()

  const projectData = await getCachedCollection({
    collection: 'projects',
    where: {
      slug: {
        equals: slug,
      },
    },
    locale: locale as Locales,
    depth: 0,
  })

  const rawProject = projectData.docs[0]

  if (!rawProject) {
    return notFound()
  }

  const [project] = await Promise.all([
    payload.findByID({
      collection: 'projects',
      id: rawProject.id,
      locale: locale as Locales,
      fallbackLocale: Locales.EN,
      depth: 3,
    }),
  ])

  const breadcrumbItems = [
    {
      label: t('projects') || 'Projects',
      href: `/projects`,
    },
    {
      label: project.title || slug,
      href: `/projects/${slug}`,
    },
  ]

  const layout = (project as any).layout || []

  return (
    <main className="relative">
      <div className="absolute top-10 md:top-16 left-0 right-0 z-50">
        <div className="container mx-auto">
          <Breadcrumbs customItems={breadcrumbItems} />
        </div>
      </div>
      {layout.length === 0 ? (
        <ComingSoon isHome={false} />
      ) : (
        layout.map((section: any, idx: number) => {
          switch (section.blockType) {
            case 'hero-block':
              return (
                <React.Fragment key={idx}>
                  <HeroSection {...section} />
                  <ProjectDetailsSection project={project as any} />
                </React.Fragment>
              )

            case 'contact-form-inline-block':
              return <ContactFormInlineSection key={idx} {...section} />

            default:
              return null
          }
        })
      )}
    </main>
  )
}
