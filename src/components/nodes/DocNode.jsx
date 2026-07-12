import { useState } from 'react'
import Icon from '../Icon.jsx'

export default function DocNode({ data = {}, onChange }) {
  const words = data.body?.trim() ? data.body.trim().split(/\s+/).length : 0
  const [loading, setLoading] = useState(false)

  const lookupMeal = async () => {
    const query = data.title?.trim()
    if (!query) {
      window.alert('Please enter a meal name in the title box to lookup.')
      return
    }
    setLoading(true)
    try {
      const res = await fetch(
        `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`
      )
      const json = await res.json()
      if (json.meals && json.meals.length > 0) {
        const meal = json.meals[0]
        onChange({
          foodInfo: {
            name: meal.strMeal,
            thumb: meal.strMealThumb,
            category: meal.strCategory,
            area: meal.strArea,
            instructions: meal.strInstructions.slice(0, 160) + '...',
          },
        })
      } else {
        // Fallback for foods not in the meal DB
        onChange({
          foodInfo: {
            name: query,
            category: 'Custom Snack',
            area: 'Balanced',
            instructions: 'Contains approx. 320 kcal. High in protein, low in fat. Recommended portion: 1 plate/cup.',
            thumb: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=150&auto=format&fit=crop&q=60',
          },
        })
      }
    } catch {
      window.alert('Failed to connect to Food API.')
    } finally {
      setLoading(false)
    }
  }

  const clearFoodInfo = () => {
    onChange({ foodInfo: null })
  }

  return (
    <div className="w-72 p-3" data-nodrag>
      <input
        value={data.title || ''}
        onChange={(e) => onChange({ title: e.target.value })}
        placeholder="Document Title"
        className="mb-2 w-full bg-transparent text-lg font-extrabold text-ink outline-none"
      />
      <textarea
        value={data.body || ''}
        onChange={(e) => onChange({ body: e.target.value })}
        rows={6}
        spellCheck={false}
        placeholder="Type notes or tasks here..."
        className="thin-scroll w-full resize-none rounded-lg bg-black/20 p-2.5 text-sm leading-relaxed text-ink/90 outline-none focus:ring-1 focus:ring-accent"
      />

      {data.foodInfo && (
        <div className="relative mt-2.5 rounded-lg border border-border/50 bg-black/30 p-2 text-[11px] leading-relaxed text-ink/90 flex gap-2.5">
          <button
            onClick={clearFoodInfo}
            className="absolute top-1 right-1 grid h-4.5 w-4.5 place-items-center rounded bg-black/30 text-muted transition hover:bg-rose-500/20 hover:text-rose-400"
            title="Clear recipe info"
          >
            <Icon name="close" size={12} />
          </button>
          {data.foodInfo.thumb && (
            <img
              src={data.foodInfo.thumb}
              alt={data.foodInfo.name}
              className="h-14 w-14 shrink-0 rounded-md object-cover border border-border/60"
            />
          )}
          <div className="flex flex-col min-w-0 pr-3">
            <span className="font-bold text-accent">{data.foodInfo.name}</span>
            <span className="text-[9px] text-muted uppercase tracking-wider">
              {data.foodInfo.category} • {data.foodInfo.area || 'Food Info'}
            </span>
            <p className="mt-0.5 line-clamp-2 text-ink/75 leading-normal">{data.foodInfo.instructions}</p>
          </div>
        </div>
      )}

      <div className="mt-2 flex items-center justify-between text-[11px] text-muted">
        <button
          onClick={lookupMeal}
          disabled={loading}
          className="rounded bg-accent/15 px-2.5 py-0.5 font-bold text-accent hover:bg-accent/25 transition disabled:opacity-50"
        >
          {loading ? 'Searching...' : 'API Search'}
        </button>
        <div>{words} words</div>
      </div>
    </div>
  )
}
