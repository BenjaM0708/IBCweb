import { useEffect, useState } from 'react'
import { BsArrowDown, BsArrowUpRight, BsPeople } from 'react-icons/bs'
import { Link } from 'react-router-dom'
import communityPhoto from '../assets/fotos/55160680351_854f7ca4d5_b.jpg'
import { client, urlFor } from '../sanity/sanityClient'

const ministriesQuery = `*[_type == "ministry" && defined(title) && defined(description)]
    | order(coalesce(displayOrder, 100) asc, title asc, _id asc) {
        _id, title, description,
        "coverImage": select(defined(coverImage.asset._ref) => coverImage),
        "gallery": gallery[defined(asset._ref)]
    }`

type MinistryImage = {
    alt: string
    asset: { _type: 'reference'; _ref: string }
}

type Ministry = {
    _id: string
    title: string
    description: string
    coverImage: MinistryImage | null
    gallery: (MinistryImage & { _key: string })[] | null
}

type MinistriesState = { status: 'loading' | 'error' } | { status: 'ready'; ministries: Ministry[] }

function MinistryPhoto({ image, cover = false }: { image: MinistryImage; cover?: boolean }) {
    const widths = cover ? [400, 800, 1200] : [240, 480, 720]
    const imageUrl = (width: number) => urlFor(image).width(width).height(width * 0.75).fit('crop').auto('format').url()

    return (
        <img
            src={imageUrl(widths[1])}
            srcSet={widths.map((width) => `${imageUrl(width)} ${width}w`).join(', ')}
            sizes={cover ? '(min-width: 74rem) 570px, (min-width: 48rem) 48vw, 92vw' : '(min-width: 48rem) 260px, 45vw'}
            width={widths[1]}
            height={widths[1] * 0.75}
            alt={image.alt ?? ''}
            className="aspect-[4/3] h-auto w-full object-cover"
            loading="lazy"
            decoding="async"
        />
    )
}

function MinistryEntry({ ministry, index }: { ministry: Ministry; index: number }) {
    const [firstPhoto, ...otherPhotos] = ministry.gallery ?? []
    const cover = ministry.coverImage ?? firstPhoto
    const gallery = ministry.coverImage ? ministry.gallery : otherPhotos

    return (
        <li>
            <article className={`grid items-start gap-[clamp(1.4rem,5vw,4.5rem)] border-t border-ibc-rose py-[clamp(1.6rem,4.5vw,3.5rem)] md:grid-cols-2 md:items-center ${index % 2 === 1 ? 'md:[&>div:last-child]:order-first' : ''}`} aria-labelledby={`ministry-${ministry._id}`}>
                <div>
                    <p className="mb-3 w-fit border-b border-current pb-1 font-ibc-text text-xs font-bold tracking-widest text-ibc-red-medium" aria-hidden="true">{String(index + 1).padStart(2, '0')}</p>
                    <h3 id={`ministry-${ministry._id}`} className="mb-3 font-ibc-formal text-[clamp(2rem,4vw,3.5rem)] leading-[1.04] font-medium tracking-[-.045em] wrap-anywhere">{ministry.title}</h3>
                    <p className="max-w-[55ch] whitespace-pre-line leading-relaxed text-ibc-gray wrap-anywhere">{ministry.description}</p>
                </div>
                <div className="min-w-0">
                    {cover ? <MinistryPhoto image={cover} cover /> : (
                        <div className="grid aspect-[4/3] place-items-center bg-[repeating-linear-gradient(135deg,#efe7dc,#efe7dc_16px,#f3ebe1_16px,#f3ebe1_32px)] text-4xl text-ibc-red-medium" aria-hidden="true"><BsPeople /></div>
                    )}
                    {gallery && gallery.length > 0 && (
                        <ul className="mt-2 grid grid-cols-2 gap-2" aria-label={`Más fotos de ${ministry.title}`}>
                            {gallery.map((image) => <li key={image._key}><MinistryPhoto image={image} /></li>)}
                        </ul>
                    )}
                </div>
            </article>
        </li>
    )
}

export default function Ministries() {
    const [state, setState] = useState<MinistriesState>({ status: 'loading' })
    const [attempt, setAttempt] = useState(0)

    useEffect(() => {
        const previousTitle = document.title
        document.title = 'Ministerios | Iglesia Bautista Calvario'
        return () => { document.title = previousTitle }
    }, [])

    useEffect(() => {
        const controller = new AbortController()

        client.fetch<Ministry[]>(ministriesQuery, {}, { signal: controller.signal })
            .then((ministries) => {
                if (!controller.signal.aborted) setState({ status: 'ready', ministries })
            })
            .catch(() => {
                if (!controller.signal.aborted) setState({ status: 'error' })
            })

        return () => controller.abort()
    }, [attempt])

    function retry() {
        setState({ status: 'loading' })
        setAttempt((previous) => previous + 1)
    }

    return (
        <div className="bg-[#faf8f3] pt-[72px] text-ibc-red-dark">
            <header className="bg-[linear-gradient(125deg,var(--color-ibc-red-dark)_12%,#4d1718_100%)] text-[#faf8f3]">
                <div className="mx-auto grid w-[calc(100%-3rem)] max-w-[74rem] items-center gap-[clamp(1.75rem,5vw,5rem)] py-[clamp(3rem,6vw,6rem)] md:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)]">
                    <div>
                        <p className="font-ibc-text text-xs leading-relaxed font-bold tracking-[.19em] text-ibc-rose uppercase">Iglesia Bautista Calvario · Madrid</p>
                        <h1 className="my-4 font-ibc-formal text-[clamp(2.65rem,5.8vw,5.6rem)] leading-[1.04] font-medium tracking-[-.06em] wrap-balance">Nuestros<br /> <em className="text-ibc-cream">ministerios</em></h1>
                        <p className="max-w-[32ch] text-[clamp(1rem,2vw,1.18rem)] leading-relaxed text-[#eee2db]">Hay muchas maneras de crecer en la fe, cuidar unos de otros y servir a nuestra ciudad.</p>
                        <a href="#nuestros-ministerios" className="mt-7 inline-flex min-h-12 w-fit items-center justify-between gap-3 border border-ibc-rose px-4 py-3 font-ibc-text text-sm leading-snug font-bold text-ibc-cream transition-colors hover:bg-ibc-cream hover:text-ibc-red-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current motion-reduce:transition-none">
                            Explorar ministerios <BsArrowDown aria-hidden="true" />
                        </a>
                    </div>
                    <figure className="grid min-w-0 gap-3 border border-[#c0978d66] p-2 pb-3">
                        <img className="aspect-[1.46] h-auto w-full object-cover" src={communityPhoto} alt="Grupo de personas de la iglesia reunidas para una foto" width="1024" height="682" fetchPriority="high" />
                        <figcaption className="flex items-center gap-2 text-[.68rem] tracking-[.15em] text-ibc-cream uppercase"><span className="h-px w-6 bg-ibc-rose" aria-hidden="true" /> Vida en comunidad</figcaption>
                    </figure>
                </div>
            </header>

            <section id="nuestros-ministerios" className="mx-auto w-[calc(100%-3rem)] max-w-[74rem] scroll-mt-24 py-[clamp(3rem,6vw,5rem)]" aria-labelledby="ministries-heading" tabIndex={-1}>
                <div className="mb-8">
                    <p className="font-ibc-text text-xs leading-relaxed font-bold tracking-[.19em] text-ibc-red-medium uppercase">Sirviendo juntos</p>
                    <h2 id="ministries-heading" className="my-2 font-ibc-formal text-[clamp(2.3rem,5vw,4rem)] leading-[1.04] font-medium tracking-[-.045em] wrap-balance">Encuentra tu lugar</h2>
                    <p className="leading-relaxed text-ibc-gray">Conoce los ministerios de la iglesia y descubre cómo participar.</p>
                </div>

                {state.status === 'loading' && (
                    <div className="grid items-start gap-[clamp(1.4rem,5vw,4.5rem)] border-t border-ibc-rose py-[clamp(1.6rem,4.5vw,3.5rem)] md:grid-cols-2 md:items-center" role="status">
                        <span className="sr-only">Cargando ministerios…</span>
                        <div aria-hidden="true"><span className="my-3 block h-8 w-2/5 bg-[#eee6dc]" /><span className="my-3 block h-3 w-[90%] bg-[#eee6dc]" /><span className="my-3 block h-3 w-[65%] bg-[#eee6dc]" /></div>
                        <div className="aspect-[4/3] bg-[#eee6dc]" aria-hidden="true" />
                    </div>
                )}
                {state.status === 'error' && (
                    <div className="grid justify-items-start gap-3 border border-[#c0978d88] border-l-[3px] border-l-ibc-red-medium bg-[#f5eee5] p-[clamp(1.4rem,4vw,2.5rem)]">
                        <p className="font-ibc-formal text-[clamp(1.35rem,3vw,1.8rem)] leading-tight" role="status">No hemos podido cargar los ministerios.</p>
                        <button type="button" className="inline-flex min-h-12 w-fit items-center justify-between gap-3 border border-ibc-red-medium bg-ibc-red-medium px-4 py-3 font-ibc-text text-sm leading-snug font-bold text-white transition-colors hover:bg-ibc-red-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current motion-reduce:transition-none" onClick={retry}>Volver a intentar</button>
                    </div>
                )}
                {state.status === 'ready' && (state.ministries.length > 0 ? (
                    <ul className="[&>li:last-child>article]:border-b [&>li:last-child>article]:border-ibc-rose">
                        {state.ministries.map((ministry, index) => <MinistryEntry key={ministry._id} ministry={ministry} index={index} />)}
                    </ul>
                ) : (
                    <div className="grid justify-items-start gap-3 border border-[#c0978d88] border-l-[3px] border-l-ibc-red-medium bg-[#f5eee5] p-[clamp(1.4rem,4vw,2.5rem)]" role="status">
                        <BsPeople className="text-2xl text-ibc-red-medium" aria-hidden="true" />
                        <p className="font-ibc-formal text-[clamp(1.35rem,3vw,1.8rem)] leading-tight">Aún no hay ministerios publicados.</p>
                        <span className="leading-relaxed text-ibc-gray">Mientras tanto, puedes acercarte a conocernos en Madrid.</span>
                    </div>
                ))}
            </section>

            <aside className="border-t border-[#c0978d66] bg-ibc-cream" aria-labelledby="ministries-visit-heading">
                <div className="mx-auto flex w-[calc(100%-3rem)] max-w-[74rem] flex-wrap items-center justify-between gap-x-12 gap-y-4 py-[clamp(2.25rem,5vw,4rem)]">
                    <div>
                        <p className="font-ibc-text text-xs leading-relaxed font-bold tracking-[.19em] text-ibc-red-medium uppercase">Calle de Palermo 28 · Madrid</p>
                        <h2 id="ministries-visit-heading" className="mt-2 font-ibc-formal text-[clamp(2.3rem,5vw,4rem)] leading-[1.04] font-medium tracking-[-.045em] wrap-balance">Nos encantará conocerte</h2>
                    </div>
                    <Link to="/#como-llegar" className="inline-flex min-h-12 w-fit items-center justify-between gap-3 border border-ibc-red-medium bg-ibc-red-medium px-4 py-3 font-ibc-text text-sm leading-snug font-bold text-white transition-colors hover:bg-ibc-red-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current motion-reduce:transition-none">
                        Cómo llegar <BsArrowUpRight aria-hidden="true" />
                    </Link>
                </div>
            </aside>
        </div>
    )
}
