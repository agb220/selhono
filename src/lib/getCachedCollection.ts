import { unstable_cache } from 'next/cache'
import type { CollectionSlug } from 'payload'
import { Locales } from '@/messages/types'
import { getPayload } from './payload'

type CachedCollectionParams = {
  collection: CollectionSlug
  locale: string
  limit?: number
  depth?: number
  sort?: string
  where?: Record<string, any>
}

export const getCachedCollection = async ({
  collection,
  locale,
  limit = 10,
  depth = 1,
  sort,
  where,
}: CachedCollectionParams) => {
  const whereKey = where ? JSON.stringify(where) : 'all'
  const key = `collection-${collection}-${locale}-${limit}-${depth}-${sort || 'default'}-${whereKey}`

  return unstable_cache(
    async () => {
      try {
        const payload = await getPayload()
        return await payload.find({
          collection,
          locale: locale as Locales,
          fallbackLocale: Locales.EN,
          limit,
          depth,
          ...(sort ? { sort } : {}),
          ...(where ? { where } : {}),
        })
      } catch (error) {
        console.error(`[getCachedCollection] Error fetching '${collection}':`, error)
        return null
      }
    },
    [key],
    {
      revalidate: 3600,
      tags: [`collection_${collection}`],
    },
  )()
}
