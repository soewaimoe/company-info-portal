import { createRecord, deleteRecord, listRecords, updateRecord, watchCollection } from '../firestore'

export const departmentService = {
  list: (options) => listRecords('departments', { orderBy: 'name', ...options }),
  watch: (onData, onError) => watchCollection('departments', onData, onError, { orderBy: 'name' }),
  create: (data) => createRecord('departments', data),
  update: (id, data) => updateRecord('departments', id, data),
  remove: (id) => deleteRecord('departments', id),
}
