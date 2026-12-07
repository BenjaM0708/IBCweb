import { client } from "../../sanity/sanityClient";   
import type { Post } from '../../../sanity.types'
import { useState, useEffect } from 'react'

export const PostList = () => {

const [ posts, setPosts ] = useState<Post[]>([])
const [ loading, setLoading ] = useState(true)
const [ hasError, setHasError ] = useState(false)
const [ attempt, setAttempt ] = useState(0)

    useEffect(()=>{
        const controller = new AbortController()

        const fetchPost = async () => {
            try {
                setLoading(true)
                setHasError(false)
                const query = `*[_type == "post"] | order(_createdAt desc)`

                const data = await client.fetch<Post[]>(query, {}, { perspective: 'published', signal: controller.signal })
                if (!controller.signal.aborted) setPosts(data)
            } catch(error) {
                if (!controller.signal.aborted) {
                    console.error('Error loading posts', error)
                    setHasError(true)
                }
            } finally {
                if (!controller.signal.aborted) setLoading(false)
            }
        }
       
        fetchPost()
        return () => controller.abort()
    }, [attempt])

    if(loading){
        return <div className="text-center py-10 text-ibc-gray">Loading...</div>
    }

    if (hasError) {
        return (
            <div className="text-center py-10 text-ibc-gray" role="status">
                <p>No se pudieron cargar los artículos.</p>
                <button type="button" className="mt-4 underline" onClick={() => setAttempt((previous) => previous + 1)}>
                    Volver a intentar
                </button>
            </div>
        )
    }

    return(
        <>
         <div  className="max-w-4xl mx-auto px-4 py-8">
            <h2 className="text-xl font-extrabold text-gray-900 mb-8 pb-4">
                Últimos Artículos
            </h2>

            {posts.length === 0 ? ( <p className="text-gray-600">No hay ningún artículo publicado todavía.</p>
                ) : (
                <div className="grid gap-6 md:grid-cols-2">
                    {posts.map((post) => (
                        <div key={post._id} className="p-6 bg-white rounded-xl shadow-md border border-gray-100 hover:shadow-lg transition-shadow duration-300">
                            <h2 className="text-xl font-bold text-gray-800 mb-2 hover:text-blue-600 transition-colors">
                                {post.title}
                            </h2>
                            <p className="text-gray-600 line-clamp-3 mb-4">
                                {post.content}
                            </p>
                            <span className="text-xs text-gray-400">
                                Fecha: {post._createdAt ? new Date(post._createdAt).toLocaleDateString() : ''}
                            </span>
                        </div>
                    ))}
                </div>
            )}
         </div>
        </>
    )
}

