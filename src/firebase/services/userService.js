import { createRecord, deleteRecord, listRecords, updateRecord, watchCollection } from '../firestore'

export const userService = {
  list: (options) => listRecords('users', { orderBy: 'fullName', ...options }),
  watch: (onData, onError) => watchCollection('users', onData, onError, { orderBy: 'fullName' }),
  create: (data) => createRecord('users', data),
  update: (id, data) => updateRecord('users', id, data),
  remove: (id) => deleteRecord('users', id),
}
