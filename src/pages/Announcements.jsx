import { useState } from 'react'
import { CalendarDays, Clock3, Megaphone } from 'lucide-react'
import { useOutletContext } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import StatePanel from '../components/StatePanel'
import AdminRecordManager from '../components/AdminRecordManager'
import { announcementService } from '../firebase/services/announcementService'
import { useAuth } from '../auth/useAuth'

export default function Announcements() {
  const { announcements } = useOutletContext()
  const { profile } = useAuth()
  const [activeCategory, setActiveCategory] = useState('All updates')
  const categories = ['All updates', ...new Set(announcements.map((item) => item.category))]
  const filteredAnnouncements = activeCategory === 'All updates' ? announcements : announcements.filter((item) => item.category === activeCategory)
  const canManage = ['ADMIN', 'HR'].includes(profile?.role)
  const announcementRecords = announcements.map((item) => ({
    id: item.id,
    title: item.title,
    content: item.excerpt,
    excerpt: item.excerpt,
    category: item.category,
    author: item.author,
    published: true,
    featured: item.featured,
  }))
  return (
    <>
      <PageHeader eyebrow="THE LATEST" title="Announcements" description="The news, notes, and moments worth sharing across Northstar." />
      <div className="announcement-filters" aria-label="Filter announcements">
        {categories.map((category) => <button key={category} className={`filter-pill${activeCategory === category ? ' selected' : ''}`} onClick={() => setActiveCategory(category)} aria-pressed={activeCategory === category}>{category}</button>)}
      </div>
      {filteredAnnouncements.length ? (
        <div className="announcement-list">
          {filteredAnnouncements.map((item) => (
            <article className={`content-card announcement-card${item.featured ? ' featured-announcement' : ''}`} key={item.id}>
              <div className="announcement-symbol"><Megaphone size={19} /></div>
              <div className="announcement-main">
                <div className="announcement-meta"><span className="announcement-category">{item.category}</span><span className="meta-dot" /><span><CalendarDays size={13} />{item.date}</span></div>
                <h2>{item.title}</h2><p>{item.excerpt}</p>
                <div className="announcement-author"><span className="author-avatar">{item.author.split(' ').map((part) => part[0]).join('').slice(0, 2)}</span><span>Posted by <strong>{item.author}</strong></span></div>
              </div>
              {item.featured && <span className="featured-label"><Clock3 size={13} />Featured</span>}
            </article>
          ))}
        </div>
      ) : <StatePanel title="No updates in this category" message="Choose another category to see more company news." />}
      {canManage && (
        <AdminRecordManager
          title="Announcement administration"
          records={announcementRecords}
          fields={[
            { name: 'title', label: 'Title', required: true },
            { name: 'category', label: 'Category', required: true },
            { name: 'content', label: 'Content', type: 'textarea', required: true },
            { name: 'author', label: 'Author' },
            { name: 'published', label: 'Published', type: 'checkbox', defaultValue: true },
            { name: 'featured', label: 'Featured', type: 'checkbox', defaultValue: false },
          ]}
          onCreate={(data) => announcementService.create({ ...data, excerpt: data.content })}
          onUpdate={(id, data) => announcementService.update(id, { ...data, excerpt: data.content })}
          onDelete={(id) => announcementService.remove(id)}
          label={(record) => record.title}
        />
      )}
    </>
  )
}
