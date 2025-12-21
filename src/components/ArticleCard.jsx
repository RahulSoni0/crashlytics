import { Link } from 'react-router-dom'
import { formatDate, calculateReadTime } from '../lib/firebase'

export default function ArticleCard({ article }) {
  const readTime = calculateReadTime(article.content)

  return (
    <Link to={`/article/${article.id}`} className="group">
      <article className="border-t border-gray-800 py-8 hover:bg-gray-800 transition px-4 -mx-4">
        <div className="flex gap-6">
          {/* Content */}
          <div className="flex-1">
            {/* Author & Date */}
            <div className="flex items-center gap-3 mb-3">
              {article.author && (
                <>
                  <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white text-sm font-semibold overflow-hidden">
                    {article.author.profile_image_url ? (
                      <img src={article.author.profile_image_url} alt={article.author.name} className="w-full h-full object-cover" />
                    ) : (
                      article.author.name?.[0]?.toUpperCase()
                    )}
                  </div>
                  <span className="text-sm text-gray-300">{article.author.name}</span>
                </>
              )}
              <span className="text-gray-600">·</span>
              <span className="text-sm text-gray-400">{formatDate(article.created_at)}</span>
              <span className="text-gray-600">·</span>
              <span className="text-sm text-gray-400">{readTime} min read</span>
            </div>

            {/* Title */}
            <h2 className="text-2xl font-bold text-white mb-3 group-hover:text-purple-400 transition">
              {article.title}
            </h2>

            {/* Tags */}
            {article.tags && article.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {article.tags.slice(0, 3).map((tag, index) => (
                  <span
                    key={index}
                    className="bg-gray-800 text-gray-300 px-2 py-1 rounded text-xs border border-gray-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {/* Stats */}
            <div className="flex items-center gap-4 text-sm text-gray-400">
              {article.views > 0 && <span>{article.views} views</span>}
              {article.likes_count > 0 && <span>{article.likes_count} likes</span>}
            </div>
          </div>

          {/* Cover Image */}
          {article.cover_image_url && (
            <div className="w-32 h-32 flex-shrink-0 rounded-lg overflow-hidden">
              <img
                src={article.cover_image_url}
                alt={article.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}
        </div>
      </article>
    </Link>
  )
}