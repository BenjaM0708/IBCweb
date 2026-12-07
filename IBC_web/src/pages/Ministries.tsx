import { useEffect, useState } from 'react'
import { BsArrowDown, BsArrowUpRight, BsPeople } from 'react-icons/bs'
import { Link } from 'react-router-dom'
import communityPhoto from '../assets/fotos/55160680351_854f7ca4d5_b.jpg'
import { client, urlFor } from '../sanity/sanityClient'
import './Ministries.css'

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
            <article className="ministries-entry" aria-labelledby={`ministry-${ministry._id}`}>
                <div className="ministries-entry-copy">
                    <p className="ministries-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</p>
                    <h3 id={`ministry-${ministry._id}`}>{ministry.title}</h3>
                    <p className="ministries-description">{ministry.description}</p>
                </div>
                <div className="ministries-entry-media">
                    {cover ? <MinistryPhoto image={cover} cover /> : (
                        <div className="ministries-photo-placeholder" aria-hidden="true"><BsPeople /></div>
                    )}
                    {gallery && gallery.length > 0 && (
                        <ul className="ministries-gallery" aria-label={`Más fotos de ${ministry.title}`}>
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

        client.fetch<Ministry[]>(ministriesQuery, {}, { perspective: 'published', signal: controller.signal })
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
        <div className="ministries-page">
            <header className="ministries-hero">
                <div className="ministries-shell ministries-hero-inner">
                    <div className="ministries-hero-copy">
                        <p className="ministries-kicker">Iglesia Bautista Calvario · Madrid</p>
                        <h1>Nuestros<br /> <em>ministerios</em></h1>
                        <p className="ministries-intro">Hay muchas maneras de crecer en la fe, cuidar unos de otros y servir a nuestra ciudad.</p>
                        <a href="#nuestros-ministerios" className="ministries-button ministries-button-light">
                            Explorar ministerios <BsArrowDown aria-hidden="true" />
                        </a>
                    </div>
                    <figure className="ministries-hero-figure">
                        <img src={communityPhoto} alt="Grupo de personas de la iglesia reunidas para una foto" width="1024" height="682" fetchPriority="high" />
                        <figcaption><span aria-hidden="true" /> Vida en comunidad</figcaption>
                    </figure>
                </div>
            </header>

            <section id="nuestros-ministerios" className="ministries-shell ministries-directory" aria-labelledby="ministries-heading" tabIndex={-1}>
                <div className="ministries-directory-header">
                    <p className="ministries-kicker">Sirviendo juntos</p>
                    <h2 id="ministries-heading">Encuentra tu lugar</h2>
                    <p>Conoce los ministerios de la iglesia y descubre cómo participar.</p>
                </div>

                {state.status === 'loading' && (
                    <div className="ministries-skeleton" role="status">
                        <span className="sr-only">Cargando ministerios…</span>
                        <div aria-hidden="true"><span /><span /><span /></div>
                        <div aria-hidden="true" />
                    </div>
                )}
                {state.status === 'error' && (
                    <div className="ministries-notice">
                        <p role="status">No hemos podido cargar los ministerios.</p>
                        <button type="button" className="ministries-button ministries-button-dark" onClick={retry}>Volver a intentar</button>
                    </div>
                )}
                {state.status === 'ready' && (state.ministries.length > 0 ? (
                    <ul className="ministries-list">
                        {state.ministries.map((ministry, index) => <MinistryEntry key={ministry._id} ministry={ministry} index={index} />)}
                    </ul>
                ) : (
                    <div className="ministries-notice" role="status">
                        <BsPeople aria-hidden="true" />
                        <p>Aún no hay ministerios publicados.</p>
                        <span>Mientras tanto, puedes acercarte a conocernos en Madrid.</span>
                    </div>
                ))}
            </section>

            <aside className="ministries-visit" aria-labelledby="ministries-visit-heading">
                <div className="ministries-shell ministries-visit-inner">
                    <div>
                        <p className="ministries-kicker">Calle de Palermo 28 · Madrid</p>
                        <h2 id="ministries-visit-heading">Nos encantará conocerte</h2>
                    </div>
                    <Link to="/#como-llegar" className="ministries-button ministries-button-dark">
                        Cómo llegar <BsArrowUpRight aria-hidden="true" />
                    </Link>
                </div>
            </aside>
        </div>
    )
}
