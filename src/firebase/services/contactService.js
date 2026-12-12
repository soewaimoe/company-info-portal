import { createRecord, deleteRecord, listRecords, updateRecord, watchCollection } from '../firestore'

export const contactService = {
  list: (options) => listRecords('contacts', { orderBy: 'name', ...options }),
  watch: (onData, onError) => watchCollection('contacts', onData, onError, { orderBy: 'name' }),
  create: (data) => createRecord('contacts', data),
  update: (id, data) => updateRecord('contacts', id, data),
  remove: (id) => deleteRecord('contacts', id),
}
