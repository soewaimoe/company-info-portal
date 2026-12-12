import { createRecord, deleteRecord, listRecords, updateRecord, watchCollection } from '../firestore'

export const announcementService = {
  list: (options) => listRecords('announcements', { orderBy: ['createdAt', 'desc'], ...options }),
  watch: (onData, onError, options) => watchCollection('announcements', onData, onError, { orderBy: ['createdAt', 'desc'], ...options }),
  create: (data) => createRecord('announcements', data),
  update: (id, data) => updateRecord('announcements', id, data),
  remove: (id) => deleteRecord('announcements', id),
}
