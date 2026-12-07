import { createClient } from '@sanity/client'
import { createImageUrlBuilder } from '@sanity/image-url'
import type { SanityImageSource } from '@sanity/image-url'

export const client = createClient({
    projectId: 'idytbnwx',
    dataset: 'production',
    useCdn: import.meta.env.PROD,
    apiVersion: '2026-09-09',
    perspective: 'published',
})

const builder = createImageUrlBuilder(client)

export function urlFor(source: SanityImageSource) {
    return builder.image(source)
}