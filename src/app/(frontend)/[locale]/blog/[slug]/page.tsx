import React from 'react'
import { notFound } from 'next/navigation'
import { getPayload as getCachedPayload } from '@/lib/payload'
import { BlogCategory, Post } from '@/payload-types'
import ComingSoon from '../../_components/ComingSoon'
import HeroSection from '../../_components/HeroSection'
import BlogContent from '../../_components/BlogContent'
import ContactFormInlineSection from '../../_components/ContactFormInlineSection'
import { Locales } from '@/messages/types'
import { getTranslations } from 'next-intl/server'
import Breadcrumbs from '../../_components/Shared/Breadcrumbs'
import { getCachedCollection } from '@/lib/getCachedCollection'

export const revalidate = 3600

interface BlogSinglePageProps {
  params: Promise<{
    locale: string
    slug: string
  }>
}

export async function generateStaticParams() {
  const payload = await getCachedPayload()
  const posts = await payload.find({ collection: 'posts', limit: 100, depth: 0 })
  const locales = [Locales.DE, Locales.EN]

  return posts.docs.flatMap((post: any) =>
    locales.map((locale: string) => ({
      locale: locale as Locales,
      fallbackLocale: Locales.EN,
      slug: post.slug,
    })),
  )
}

export default async function SingleBlogPage({ params }: BlogSinglePageProps) {
  const { slug, locale } = await params
  const t = await getTranslations('breadcrumbs')

  const payload = await getCachedPayload()

  const postData = await getCachedCollection({
    collection: 'posts',
    where: {
      slug: {
        equals: slug,
      },
    },
    locale: locale as Locales,
    depth: 0,
  })

  const rawPost = postData.docs[0]

  if (!rawPost) {
    return notFound()
  }

  const [post, latestPostsData, categoriesData] = await Promise.all([
    payload.findByID({
      collection: 'posts',
      id: rawPost.id,
      locale: locale as Locales,
      fallbackLocale: Locales.EN,
      depth: 3,
    }),
    payload.find({
      collection: 'posts',
      limit: 3,
      sort: '-publishedDate',
      locale: locale as Locales,
      fallbackLocale: Locales.EN,
    }),
    payload.find({
      collection: 'categories',
      limit: 10,
      locale: locale as Locales,
      fallbackLocale: Locales.EN,
    }),
  ])

  const breadcrumbItems = [
    {
      label: t('blog') || 'Blog',
      href: `/blog`,
    },
    {
      label: post.title || slug,
      href: `/blog/${slug}`,
    },
  ]

  const layout = (post as any).layout || []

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
                  <BlogContent
                    post={post as Post}
                    latestPosts={latestPostsData.docs as Post[]}
                    categories={categoriesData.docs as BlogCategory[]}
                  />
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
