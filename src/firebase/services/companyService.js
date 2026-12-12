import { createRecord, deleteRecord, listRecords, updateRecord, watchCollection } from '../firestore'

export const companyService = {
  list: (options) => listRecords('companies', options),
  watch: (onData, onError) => watchCollection('companies', onData, onError, { orderBy: 'createdAt' }),
  create: (data) => createRecord('companies', data),
  update: (id, data) => updateRecord('companies', id, data),
  remove: (id) => deleteRecord('companies', id),
}
