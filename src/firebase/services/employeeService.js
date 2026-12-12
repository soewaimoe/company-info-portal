import { createRecord, deleteRecord, listRecords, updateRecord, watchCollection } from '../firestore'

export const employeeService = {
  list: (options) => listRecords('employees', { orderBy: 'fullName', ...options }),
  watch: (onData, onError, options) => watchCollection('employees', onData, onError, { orderBy: 'fullName', ...options }),
  create: (data) => createRecord('employees', data),
  update: (id, data) => updateRecord('employees', id, data),
  remove: (id) => deleteRecord('employees', id),
}
