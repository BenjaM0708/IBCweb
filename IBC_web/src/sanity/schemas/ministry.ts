import { defineArrayMember, defineField, defineType } from 'sanity'

const imageOptions = { hotspot: { previews: [{ title: 'Recorte en la web', aspectRatio: 4 / 3 }] } }

const altText = defineField({
    name: 'alt',
    title: 'Texto alternativo',
    type: 'string',
    description: 'Describe lo que se ve en la foto para quienes no pueden verla.',
    validation: (rule) => rule.required().min(3).max(160),
})

export default defineType({
    name: 'ministry',
    title: 'Ministerio',
    type: 'document',
    fields: [
        defineField({
            name: 'title',
            title: 'Título',
            type: 'string',
            validation: (rule) => rule.required().max(100),
        }),
        defineField({
            name: 'description',
            title: 'Descripción',
            type: 'text',
            rows: 5,
            description: 'Explica qué hace el ministerio, a quién va dirigido y cómo participar.',
            validation: (rule) => rule.required(),
        }),
        defineField({
            name: 'coverImage',
            title: 'Imagen principal',
            type: 'image',
            options: imageOptions,
            fields: [altText],
            validation: (rule) => rule.assetRequired(),
        }),
        defineField({
            name: 'gallery',
            title: 'Galería opcional',
            type: 'array',
            description: 'Añade hasta cuatro fotos complementarias. Puedes arrastrarlas para cambiar su orden.',
            options: { layout: 'grid' },
            of: [defineArrayMember({
                type: 'image',
                options: imageOptions,
                fields: [altText],
                validation: (rule) => rule.required().assetRequired(),
            })],
            validation: (rule) => rule.max(4),
        }),
        defineField({
            name: 'displayOrder',
            title: 'Orden en la web',
            type: 'number',
            description: 'Los números más bajos aparecen primero. A igualdad de orden, se ordena por título.',
            initialValue: 100,
            validation: (rule) => rule.integer().min(0),
        }),
    ],
    orderings: [{
        title: 'Orden en la web',
        name: 'displayOrder',
        by: [{ field: 'displayOrder', direction: 'asc' }, { field: 'title', direction: 'asc' }],
    }],
    preview: {
        select: { title: 'title', media: 'coverImage' },
    },
})
