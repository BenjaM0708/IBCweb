import type { EventList } from "../../../sanity.types";
import { useRef, useState, useEffect } from "react";
import { client } from "../../sanity/sanityClient";

export const HomeEventList = () => {

    const [ eventsList, setEventList ] = useState<EventList | null>(null)
    const [ loading, setLoading ] = useState(true)
    const [ hasError, setHasError ] = useState(false)
    const eventsScroller = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const controller = new AbortController()

        const fetchEventList = async () => {
            try {
                setLoading(true)
                setHasError(false)
                const query = `*[_type == "eventList" && title == "Upcoming Events"][0]`
                const data = await client.fetch<EventList | null>(query, {}, { perspective: 'published', signal: controller.signal })

                if (!controller.signal.aborted) setEventList(data)
            } catch (error) {
                if (!controller.signal.aborted) {
                    console.error('Error loading event list', error)
                    setHasError(true)
                }
            } finally {
                if (!controller.signal.aborted) setLoading(false)
            }
        }

        fetchEventList()
        return () => controller.abort()
    }, [])

    const homeEventList = eventsList
    const heroBox = "grid min-h-svh place-items-center bg-ibc-red-dark px-6 text-center text-white"
    const arrowBtn = "flex h-11 w-11 items-center justify-center rounded-md border border-ibc-red-medium text-ibc-red-medium transition-colors duration-300 hover:bg-ibc-red-medium hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ibc-red-medium"

    const scrollEvents = (direction: -1 | 1) => {
        const scroller = eventsScroller.current
        if (!scroller) return

        scroller.scrollBy({
            left: direction * scroller.clientWidth * 0.8,
            behavior: 'smooth',
        })
    }
   
    if (loading) return <div className={heroBox}>Cargando Anuncios...</div>
    if (hasError) return <div className={heroBox}>No se pudieron cargar los anuncios. Inténtalo más tarde.</div>

    return (
        <div className="flex flex-col justify-center px-5 py-16 md:px-10 lg:px-14 lg:py-24">
            <div className="flex items-center justify-between gap-4">
            {/* text-white: el fondo de la sección es ibc-red-medium */}
            <h2 className="font-ibc-text text-lg font-bold tracking-wide text-white sm:text-xl md:text-2xl lg:text-3xl xl:text-4xl">
                Próximos eventos
            </h2>

            <div className="flex shrink-0 gap-2">
                <button type="button" aria-label="Eventos anteriores" className={arrowBtn} onClick={() => scrollEvents(-1)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                    strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
                    <polyline points="15 18 9 12 15 6" />
                </svg>
                </button>
                <button type="button" aria-label="Eventos siguientes" className={arrowBtn} onClick={() => scrollEvents(1)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                    strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
                    <polyline points="9 18 15 12 9 6" />
                </svg>
                </button>
            </div>
            </div>

            <div className="relative mt-8 w-full select-none md:mt-10">
            <div>
                {!homeEventList?.dates?.length ? (
                <p className="py-10 text-center text-white/70">No hay ningún anuncio</p>
                ) : (
                <div ref={eventsScroller} className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth scrollbar-none pb-4 md:gap-6 [&::-webkit-scrollbar]:hidden">
                    {homeEventList?.dates?.map((dateGroup) => (
                    <div key={dateGroup._key} className="w-[85%] shrink-0 bg-black rounded-lg snap-start sm:w-80 lg:w-96">
                        <div className="p-5">
                            <p className="ibc-eyebrow text-white">{dateGroup.date}</p>
                            <span className="my-3 block h-px w-1/2 bg-ibc-rose"></span>

                            <div className="w-[80%] shrink-0 overflow-y-auto">
                            {dateGroup.events?.map((event) => (
                                <div key={event._key} className="mt-5 first:mt-0">
                                <h3 className="font-ibc-text text-base font-bold text-ibc-cream md:text-lg">
                                    {event.title}
                                </h3>
                                <p className="mt-1 text-sm leading-relaxed text-white/80 md:text-base">
                                    {event.description}
                                </p>
                                <p className="ibc-eyebrow mt-2 text-ibc-rose">{event.datetime}</p>
                                </div>
                            ))}
                            </div>
                        </div>
                    </div>
                    ))}
                </div>
                )}
            </div>
            </div>
        </div>
    )
}

