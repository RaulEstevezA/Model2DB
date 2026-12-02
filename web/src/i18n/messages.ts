import type { EnumChoice, KeyChoice, QueryDesign, Reason, RelationChoice, StorageTarget } from '../core/design/types.ts'
import type { OutputGroup } from '../core/generate/outputs.ts'
import type { Note } from '../core/physical/types.ts'
import type { ModelRole } from '../core/physical/roles.ts'
import type { ProjectError } from '../core/interop/project.ts'
import type { ParseIssue } from '../core/parsers/types.ts'
import type { ExampleId } from '../examples/index.ts'

type Params = Record<string, string | number> | undefined
const p = (params: Params, key: string) => String(params?.[key] ?? '')

/** Number with the language's thousands separator. */
const number = (locale: string) => (value: number) => value.toLocaleString(locale)
const en$ = number('en')
const es$ = number('es')

const plural = (count: number, one: string, many: string) => (count === 1 ? one : many)

/** What a relation option means, which depends on the kind of field. */
export type RelationShape = 'model' | 'models' | 'values' | 'map' | 'free'

const JSON_DETAIL_EN: Record<string, string> = {
  'json.unexpectedEnd': 'The JSON ends too early: something is not closed.',
  'json.unexpectedCharacter': 'Unexpected character.',
  'json.trailingComma': 'Comma before the end of a list or object: remove it.',
  'json.invalidNumber': 'Invalid number: JSON does not allow leading zeros or a dot without decimals.',
  'json.invalidEscape': 'Unknown escape sequence.',
  'json.controlCharacter': 'Line break or tab inside a text: write it as \\n or \\t.',
  'json.trailingContent': 'There is more text after the end of the JSON.',
  'json.tooDeep': 'The JSON is nested too deeply.',
  modelSchema: 'This model schema is not valid.',
}

const JSON_DETAIL_ES: Record<string, string> = {
  'json.unexpectedEnd': 'El JSON termina antes de tiempo: algo no está cerrado.',
  'json.unexpectedCharacter': 'Carácter inesperado.',
  'json.trailingComma': 'Coma antes del final de una lista u objeto: quítala.',
  'json.invalidNumber': 'Número no válido: JSON no admite ceros a la izquierda ni un punto sin decimales.',
  'json.invalidEscape': 'Secuencia de escape desconocida.',
  'json.controlCharacter': 'Salto de línea o tabulador dentro de un texto: escríbelo como \\n o \\t.',
  'json.trailingContent': 'Hay más texto después del final del JSON.',
  'json.tooDeep': 'El JSON tiene demasiados niveles.',
  modelSchema: 'Este esquema de modelos no es válido.',
}

const en = {
  tagline: 'Turn a data model into a database design you review before any code is written',
  introDescription:
    'Paste or open your models and Model2DB will propose a database design. Review the decisions it is unsure about, then copy the schema, migration, scripts or ORM models. Everything happens in your browser: your data is never sent anywhere, and code is analyzed, never run.',
  privacyShort: 'Processed locally',
  examplesLabel: 'Try an example',
  examples: {
    store: 'Online shop',
    jpa: 'JPA entities',
    json: 'JSON response',
    prisma: 'Prisma to MongoDB',
  } satisfies Record<ExampleId, string>,
  exampleDescriptions: {
    store: 'TypeScript interfaces: references, value objects, lists and a many-to-many relation',
    jpa: 'Java entities whose annotations already declare keys and relations',
    json: 'An API response: every key, relation and type is inferred',
    prisma: 'A Prisma schema designed for MongoDB: embedded documents and references',
  } satisfies Record<ExampleId, string>,
  confirmReplace: 'This replaces your model and the decisions you made. Continue?',
  languageLabel: 'Language',
  license: 'MIT License',
  downloadDesktop: 'Download for desktop',
  downloadFor: (platform: string) => `Download for ${platform}`,
  otherPlatforms: 'Other platforms',
  otherArchitecture: (architecture: string) => `${architecture} version`,
  downloadNote: 'Desktop version for Windows, macOS and Linux. It is not signed, so the first time your system will show a warning.',
  howToOpen: 'How to open it',
  howToOpenUrl: 'https://github.com/RaulEstevezA/Model2DB/blob/main/desktop/README_en.md#opening-it-the-first-time',
  sourceCode: 'Source code',
  allTools: 'All tools',
  mapperNote: 'Two models that do not match yet? Relate them with Mapper first.',
  mapperLink: 'Open Mapper',
  api2classNote: 'Starting from a JSON response? Generate its classes with Api2Class.',
  api2classLink: 'Open Api2Class',
  workspaceTabs: 'Workspace',
  tabs: { input: 'Model', design: 'Design', result: 'Result' },

  // Input
  inputTitle: 'Model',
  inputLabel: 'Model to analyze',
  inputPlaceholder: 'Paste classes, DTOs, JSON or a schema here, or drop a file…',
  openFile: 'Open',
  clear: 'Clear',
  formatLabel: 'Format',
  formatAuto: (detected: string | null) => (detected ? `Detect (${detected})` : 'Detect automatically'),
  dropFile: 'Drop the file to open it',
  fileTooLarge: (name: string) => `“${name}” is larger than 10 MB.`,
  fileError: (name: string) => `“${name}” could not be read.`,
  receivedFrom: (tool: string) => `Model received from ${tool}.`,
  inputEmpty: 'Paste or open a model to start.',
  undetected: 'The format could not be detected: choose it in the list.',
  inputSummary: (format: string, models: number, fields: number) =>
    `${format} · ${en$(models)} ${plural(models, 'model', 'models')} · ${en$(fields)} ${plural(fields, 'field', 'fields')}`,
  warningsCount: (count: number) => `${en$(count)} ${plural(count, 'note', 'notes')}`,
  errorPosition: (line: number, column: number) => `Line ${en$(line)}, column ${en$(column)}`,
  parseIssue: (issue: ParseIssue): string => {
    const params = issue.params
    switch (issue.code) {
      case 'empty':
        return 'There is nothing to read.'
      case 'syntax':
        return params?.detail
          ? (JSON_DETAIL_EN[String(params.detail)] ?? String(params.detail)) + (params.path ? ` (${p(params, 'path')})` : '')
          : params?.message
            ? `It cannot be read as this format: ${p(params, 'message')}`
            : 'It cannot be read as this format.'
      case 'unexpectedToken':
        return `Unexpected “${p(params, 'token')}”.`
      case 'unterminatedString':
        return 'A text is not closed.'
      case 'unterminatedComment':
        return 'A comment is not closed.'
      case 'unclosedBlock':
        return 'A block is not closed: a “}” is missing.'
      case 'noModels':
        return 'No model was found. Check the format or paste the declarations.'
      case 'unknownType':
        return `“${p(params, 'type')}” is not declared here: it is treated as a value of any shape.`
      case 'mixedTypes':
        return `“${p(params, 'field')}” has values of different types.`
      case 'duplicateField':
        return `“${p(params, 'field')}” is declared twice.`
      case 'duplicateModel':
        return `“${p(params, 'model')}” is declared twice.`
      case 'emptyModel':
        return `“${p(params, 'model')}” has no fields.`
      case 'truncatedRows':
        return `Only the first ${p(params, 'count')} rows were read.`
    }
  },

  // Design
  designTitle: 'Design',
  designWaiting: 'The proposed design will appear here when the model can be read.',
  designFor: (database: string, kind: StorageTarget) =>
    kind === 'relational'
      ? `Relational design for ${database}`
      : kind === 'document'
        ? `Document design for ${database}`
        : kind === 'keyvalue'
          ? `Key-value design for ${database}`
          : `Wide-column design for ${database}`,
  designSummary: (stored: number, kind: StorageTarget) =>
    kind === 'relational'
      ? `${en$(stored)} ${plural(stored, 'table', 'tables')} from the models`
      : kind === 'document'
        ? `${en$(stored)} ${plural(stored, 'collection', 'collections')}`
        : kind === 'keyvalue'
          ? `${en$(stored)} ${plural(stored, 'model', 'models')} with keys of their own`
          : `${en$(stored)} ${plural(stored, 'table', 'tables')} from the models`,
  pendingCount: (count: number) => `${en$(count)} ${plural(count, 'decision', 'decisions')} to review`,
  allDecided: 'Nothing left to review.',
  reviewSummary: (count: number) => `${en$(count)} ${plural(count, 'decision waits', 'decisions wait')} for you`,
  reviewHelp: 'They are not applied until you choose: the result leaves a TODO where each one goes.',
  undo: 'Undo',
  redo: 'Redo',
  undoTitle: 'Undo (Ctrl/Cmd+Z)',
  redoTitle: 'Redo (Ctrl/Cmd+Shift+Z)',
  reset: 'Reset',
  resetTitle: 'Go back to the proposed design, discarding your decisions',
  confirmReset: 'This discards every decision you made on the design. Continue?',
  accept: 'Accept',
  acceptTitle: (subject: string) => `Accept the suggestion for “${subject}”`,
  edit: 'Edit',
  editTitle: (field: string) => `Edit how “${field}” is stored`,
  tableName: 'Table name',
  collectionName: 'Collection name',
  keyPrefix: 'Key prefix',
  key: 'Primary key',
  documentKey: '_id',
  keyValueKey: 'Key',
  includeModel: (model: string) => `Store “${model}”`,
  includeField: 'Store this field',
  columnName: 'Column name',
  propertyName: 'Property name',
  hashField: 'Field name in the hash',
  columnType: 'Type in the database',
  columnTypeHelp: 'Written as it is in the result, for every database. Leave it empty to use the derived type.',
  addIndex: 'Add an index',
  queriesTitle: 'Queries',
  queriesHelp: 'How the application reads this model. Each query becomes an index: the fields alone do not say it.',
  noQueries: 'No queries yet: only keys, foreign keys and the indexes you add are indexed.',
  queryText: (query: Pick<QueryDesign, 'filter' | 'sort'>): string =>
    [
      query.filter.length > 0 ? `by ${query.filter.join(', ')}` : '',
      query.sort.length > 0
        ? `ordered by ${query.sort.map((item) => `${item.field} ${item.direction === 'desc' ? 'descending' : 'ascending'}`).join(', ')}`
        : '',
    ]
      .filter(Boolean)
      .join(', '),
  queryIndex: 'Index',
  queryTable: 'Table',
  addQuery: 'Add a query',
  editQuery: (query: string) => `Edit the query ${query}`,
  removeQuery: (query: string) => `Remove the query ${query}`,
  remove: 'Remove',
  filterBy: 'Filter by (equal to a value)',
  sortBy: 'Order by',
  addSort: 'Add an order',
  removeSort: (field: string) => `Remove the order by ${field}`,
  sortField: (position: number) => `Order field ${position}`,
  sortDirection: (position: number) => `Direction of order field ${position}`,
  ascending: 'Ascending',
  descending: 'Descending',
  saveQuery: 'Save the query',
  cancel: 'Cancel',
  queryEmpty: 'Choose at least one field to filter or order by.',
  derived: 'derived',
  fieldHeader: 'Field',
  storageHeader: 'Stored as',
  statusHeader: 'State',
  notStored: 'not stored',
  primaryKey: 'primary key',
  enumsTitle: 'Enums',
  otherModelsTitle: 'Models without a table of their own',
  otherDocumentsTitle: 'Models without a collection of their own',
  otherKeysTitle: 'Models without keys of their own',
  role: {
    stored: 'Own table',
    embedded: 'Stored inside the models that use it',
    parent: 'Base class: its fields go into the models that extend it',
    excluded: 'Left out',
    pending: 'Waits for a decision on a field that uses it',
    unused: 'Nothing stored uses it',
  } satisfies Record<ModelRole, string>,
  keyValueRole: {
    stored: 'Own keys: a hash for each one',
    embedded: 'Stored inside the hashes that use it',
    parent: 'Base class: its fields go into the models that extend it',
    excluded: 'Left out',
    pending: 'Waits for a decision on a field that uses it',
    unused: 'Nothing stored uses it',
  } satisfies Record<ModelRole, string>,
  documentRole: {
    stored: 'Own collection',
    embedded: 'Embedded in the documents that use it',
    parent: 'Base class: its fields go into the models that extend it',
    excluded: 'Left out',
    pending: 'Waits for a decision on a field that uses it',
    unused: 'Nothing stored uses it',
  } satisfies Record<ModelRole, string>,
  status: {
    exact: 'Exact',
    high: 'High',
    probable: 'Likely',
    review: 'Review',
    conflict: 'Conflict',
    none: 'No match',
    manual: 'Chosen',
  },
  subjects: {
    key: (model: string) => `key of ${model}`,
    field: (model: string, field: string) => `${model}.${field}`,
    unique: (model: string, field: string) => `unique ${model}.${field}`,
    wholeNumber: (model: string, field: string) => `number type of ${model}.${field}`,
    enum: (name: string) => `enum ${name}`,
    query: (model: string, query: string) => `query ${model} ${query}`,
  },
  relationOption: (choice: RelationChoice, shape: RelationShape): string => {
    switch (choice) {
      case 'reference':
        return shape === 'models' ? 'References (_id list)' : 'Foreign key (many-to-one)'
      case 'flatten':
        return 'Columns in this table'
      case 'child':
        return shape === 'models' ? 'Child table (one-to-many)' : shape === 'map' ? 'Key-value table' : 'Table of values'
      case 'join':
        return 'Join table (many-to-many)'
      case 'array':
        return 'Array column (PostgreSQL)'
      case 'json':
        return 'JSON column'
      case 'embed':
        return 'Embedded'
    }
  },
  documentReference: (many: boolean): string => (many ? 'References (list of _id)' : 'Reference (_id)'),
  documentOtherSide: 'Kept in the other collection (each one stores this _id)',
  wideColumnOption: (choice: RelationChoice, shape: RelationShape): string => {
    switch (choice) {
      case 'reference':
        return 'Column with its key'
      case 'embed':
        return shape === 'models' ? 'List of user-defined types in the row' : 'User-defined type in the row'
      case 'flatten':
        return 'Columns in this table'
      case 'child':
        return 'Table partitioned by this key'
      case 'array':
        return shape === 'map' ? 'Map collection in the row' : 'List collection in the row'
      default:
        return 'JSON text column'
    }
  },
  keyValueOption: (choice: RelationChoice, shape: RelationShape): string => {
    switch (choice) {
      case 'reference':
        return 'Field with its key'
      case 'flatten':
        return 'Fields in this hash'
      case 'child':
        return shape === 'models'
          ? 'Set of its keys, under this key'
          : shape === 'map'
            ? 'Redis hash under this key'
            : 'Redis list under this key'
      default:
        return 'JSON text in this hash'
    }
  },
  keyOption: (choice: KeyChoice): string =>
    choice.kind === 'field'
      ? `Field “${choice.field}”`
      : choice.type === 'integer'
        ? 'New key: auto-increment number'
        : choice.type === 'uuid'
          ? 'New key: UUID'
          : 'New key: MongoDB ObjectId (a UUID in Couchbase)',
  enumOption: {
    check: 'Text with a CHECK constraint',
    native: 'Enum type of the database',
    lookup: 'Lookup table',
    text: 'Plain text, no constraint',
  } satisfies Record<EnumChoice, string>,
  uniqueOption: (value: boolean): string => (value ? 'Unique' : 'Not unique'),
  wholeNumberOption: (value: boolean): string => (value ? 'Whole number' : 'Number with decimals'),
  foreignKeyOption: (model: string | null) => (model ? `Foreign key to “${model}”` : 'Plain column'),
  reason: (reason: Reason): string => {
    const params = reason.params
    switch (reason.code) {
      case 'keyDeclared':
        return `The input marks “${p(params, 'field')}” as the primary key.`
      case 'keyNamed':
        return `“${p(params, 'field')}” is named like an identifier.`
      case 'keyCandidates':
        return `“${p(params, 'fields')}” could identify each row, but that is not certain. A new key is suggested; choose the field if it never repeats or changes.`
      case 'keyMissing':
        return 'No field identifies each row: a new key is added.'
      case 'keyMongo':
        return 'Every document gets a key of its own: an ObjectId in MongoDB, a UUID in Couchbase.'
      case 'relationDeclared':
        return 'Declared in the input.'
      case 'selfReference':
        return 'The model refers to itself.'
      case 'targetHasKey':
        return `“${p(params, 'model')}” has its own key: it is stored once and referred to.`
      case 'valueObject':
        return `“${p(params, 'model')}” has no key: it is a value that belongs to this model.`
      case 'notFlattenable':
        return `“${p(params, 'model')}” has no key and holds lists, so it cannot become columns. Choose how to store it.`
      case 'backReference':
        return `“${p(params, 'model')}.${p(params, 'field')}” already points back to this model.`
      case 'bothSidesLists':
        return `“${p(params, 'model')}.${p(params, 'field')}” lists this model too: each side can have many of the other.`
      case 'sharedTarget':
        return p(params, 'users')
          ? `“${p(params, 'model')}” is also used by ${p(params, 'users')}. Decide whether each one keeps its own copy or they share it.`
          : `“${p(params, 'model')}” is also stored on its own. Decide whether to keep a copy here or refer to it.`
      case 'ownedList':
        return `“${p(params, 'model')}” only appears here: its rows belong to this model.`
      case 'primitiveList':
        return 'A list of plain values: a table with one row per value keeps them searchable.'
      case 'freeShape':
        return p(params, 'type')
          ? `“${p(params, 'type')}” has no fixed shape here: stored as JSON. Write a type in Edit if you know it.`
          : 'Its shape is not fixed: stored as JSON.'
      case 'mapOfValues':
        return 'Keys chosen at run time: JSON keeps them as they are.'
      case 'recursiveEmbed':
        return `“${p(params, 'model')}” leads back to this model: embedding it would never end, so it is referred to.`
      case 'unboundedList':
        return `Embedded and read with its document. If the list can grow without limit, refer to “${p(params, 'model')}” instead.`
      case 'keySet':
        return `A set of the keys of “${p(params, 'model')}” under this one. Choose JSON if the list is always read with this model and nobody else uses its items.`
      case 'listAsJson':
        return `“${p(params, 'model')}” has no key: the list is kept as JSON inside this hash. Choose a set if each item should be stored on its own.`
      case 'valueList':
        return 'A list of plain values: a Redis list under this key keeps their order.'
      case 'valueHash':
        return 'Keys chosen at run time: a Redis hash under this key keeps them as they are.'
      case 'valueAsJson':
        return `“${p(params, 'model')}” has no key and holds lists: kept as JSON inside this hash.`
      case 'valueArray':
        return 'A list of plain values: kept as an array inside the document.'
      case 'valueType':
        return `“${p(params, 'model')}” has no key: a user-defined type keeps it inside the row.`
      case 'partitionTable':
        return `A table partitioned by this model's key, with the keys of its “${p(params, 'model')}”: one query reads them. Embed copies instead if they are always read with this model.`
      case 'embeddedList':
        return `“${p(params, 'model')}” has no key: the list is kept in the row as user-defined types. Choose a table of its own if the list can grow without limit.`
      case 'nativeCollection':
        return 'A collection of the database keeps the values inside the row.'
      case 'targetExcluded':
        return `“${p(params, 'model')}” is left out.`
      case 'foreignKeyNamed':
        return `Named after “${p(params, 'model')}”: it most likely holds its key.`
      case 'uniqueDeclared':
        return 'Declared unique in the input.'
      case 'uniqueNamed':
        return `“${p(params, 'field')}” is usually unique. Confirm it if two rows can never share it.`
      case 'wholeNumberNamed':
        return `“${p(params, 'field')}” counts things: stored as a whole number. Choose decimals if it can have them.`
      case 'queryByOwner':
        return `Rows like these are usually read by “${p(params, 'field')}”, newest “${p(params, 'sort')}” first: one index on both finds them already in order. Accept it if the application reads them like this.`
      case 'enumCheck':
        return 'A CHECK constraint keeps the allowed values without a type of its own and is easy to change.'
      case 'enumDocument':
        return 'The validator lists the allowed values.'
      case 'parentOnly':
        return 'Only used as a base class.'
      case 'manual':
        return 'Chosen by you.'
    }
  },

  // Result
  resultTitle: 'Result',
  databaseLabel: 'Database',
  outputGroups: {
    relational: 'Relational SQL',
    document: 'Documents',
    keyvalue: 'Key-value',
    widecolumn: 'Wide-column',
    python: 'Python',
    typescript: 'TypeScript / JavaScript',
    jvm: 'Java / Kotlin',
    csharp: 'C#',
    php: 'PHP',
  } satisfies Record<OutputGroup, string>,
  engineLabel: 'Database engine',
  includeMigration: 'Include the migration',
  filesLabel: 'Files',
  downloadZip: (count: number) => `Download .zip (${en$(count)} files)`,
  tablesNaming: 'Table names',
  collectionsNaming: 'Collection names',
  prefixesNaming: 'Key prefixes',
  tablesNamingOption: { plural: 'Plural (order_lines)', singular: 'Singular (order_line)', model: 'As the model (OrderLine)' },
  collectionsNamingOption: { plural: 'Plural (order_lines)', singular: 'Singular (order_line)', model: 'As the model (OrderLine)' },
  columnsNaming: 'Column names',
  propertiesNaming: 'Property names',
  hashFieldsNaming: 'Hash field names',
  columnsNamingOption: { snake: 'snake_case (created_at)', field: 'As the field (createdAt)' },
  stringsLabel: 'Text without a length',
  stringsOption: { auto: 'Database default', varchar: 'VARCHAR(255)', text: 'TEXT' },
  resultEmpty: 'The schema will appear here.',
  resultLabel: (database: string) => `${database} schema generated`,
  continueInDb2crud: 'Continue in DB2CRUD',
  continueInDb2crudTitle: 'Open this project in DB2CRUD, which writes its repositories and services',
  continueError: 'The project could not be passed to DB2CRUD: save it and open it there.',
  leaveTitle: 'Leave Model2DB?',
  leaveText: 'You are about to leave this page. If you have not downloaded the code, it will be lost.',
  leaveStay: 'Wait',
  leaveGo: 'Continue',
  leaveClose: 'Close',
  copy: 'Copy',
  copied: 'Copied',
  download: 'Download',
  pendingInResult: (count: number) => `${en$(count)} ${plural(count, 'TODO', 'TODOs')} for pending decisions`,
  notesCount: (count: number) => `${en$(count)} ${plural(count, 'note', 'notes')}`,
  note: (note: Note): string => {
    const params = note.params
    switch (note.code) {
      case 'arrayAsJson':
        return `“${p(params, 'field')}” is stored as JSON: only PostgreSQL has array columns.`
      case 'nativeEnumAsCheck':
        return `“${p(params, 'enum')}” uses a CHECK constraint: this database has no enum types.`
      case 'defaultPrecision':
        return `${p(params, 'fields')}: the input does not give a precision, so DECIMAL(${p(params, 'precision')}) is used. Check it.`
      case 'inheritedFields':
        return `“${p(params, 'model')}” includes the fields of ${p(params, 'parents')}.`
      case 'cycleEmbedded':
        return `“${p(params, 'model')}” contains itself: the inner copy is stored as a plain object.`
      case 'renamedReserved':
        return `“${p(params, 'name')}” is a reserved word and is quoted.`
      case 'textKeyLength':
        return `“${p(params, 'column')}” is part of a key or an index, and this engine cannot index text without a length: it is VARCHAR(${p(params, 'length')}).`
      case 'compositeKeyAsId':
        return `${p(params, 'orm')} has no composite primary keys: “${p(params, 'table')}” gets an id column, and ${p(params, 'columns')} stay unique together.`
      case 'enumCheckedInCode':
        return `${p(params, 'orm')} checks the values of “${p(params, 'enum')}” in the application: the database does not restrict them.`
      case 'ormEnumType':
        return `${p(params, 'orm')} stores “${p(params, 'enum')}” with an enum type of the database, not with a CHECK constraint.`
      case 'enumNeedsCast':
        return `${p(params, 'orm')} sends “${p(params, 'enum')}” as text, and PostgreSQL does not cast it to its enum type: choose a CHECK constraint, or Hibernate.`
      case 'uniqueInApplication':
        return `${p(params, 'database')} has no unique indexes: “${p(params, 'field')}” gets a plain index, and the application has to keep it unique.`
      case 'compositeKeyReadOnly':
        return `${p(params, 'orm')} has no composite keys: rows of “${p(params, 'table')}” are created and read with their model, and changed through their owner.`
      case 'indexOrderIgnored':
        return `${p(params, 'orm')} cannot keep a column of an index in descending order: “${p(params, 'index')}” is ascending in the models${p(params, 'migration') ? ', and the migration creates it descending' : ''}. The database reads an index both ways, so this only matters when the order mixes ascending and descending columns.`
      case 'querySortOne':
        return `Redis sorts a search by one field: the query of “${p(params, 'model')}” ${p(params, 'query')} is sorted by “${p(params, 'field')}” only.`
      case 'queryTables':
        return `${p(params, 'database')} has no joins and no ordered indexes: each query reads a table of its own, a copy of the rows partitioned by the filter and ordered by the order. The application writes every row in each of them (a logged BATCH keeps them together).`
      case 'queryNeedsFilter':
        return `${p(params, 'database')} reads rows in order only inside one partition: the query of “${p(params, 'model')}” ${p(params, 'query')} needs a field to filter by, so it gets no table.`
      case 'queryIndexes':
        return 'The query indexes follow the queries of the design. Check them against the real queries and the amount of data (with EXPLAIN): the model cannot say it.'
      case 'queryNotIndexed':
        return `The query of “${p(params, 'model')}” ${p(params, 'query')} has no index: one of its fields is not stored on its own.`
    }
  },
  // Project
  projectActions: 'Project',
  saveProject: 'Save project',
  openProject: 'Open project',
  projectLoaded: (name: string) => `Project “${name}” opened.`,
  projectError: (error: ProjectError, path?: string): string => {
    switch (error) {
      case 'notJson':
        return 'The file is not a Model2DB project (it is not JSON).'
      case 'notProject':
        return 'The file is not a Model2DB project.'
      case 'newerVersion':
        return 'The project was saved by a newer version of Model2DB.'
      case 'invalid':
        return `The project is damaged${path ? ` (${path})` : ''}.`
    }
  },
  remember: 'Remember in this browser',
  rememberHint: 'Saves your model and decisions in this browser only, to continue later.',
  clearSaved: 'Delete saved work',
  clearSavedConfirm: 'Delete the work saved in this browser?',
  savedCleared: 'Saved work deleted.',
  restored: 'Your previous work was restored from this browser.',
}

export type Messages = typeof en

const es: Messages = {
  tagline: 'Convierte un modelo de datos en un diseño de base de datos que revisas antes de generar código',
  introDescription:
    'Pega o abre tus modelos y Model2DB propondrá un diseño de base de datos. Revisa las decisiones sobre las que tenga dudas y copia el esquema, la migración, los scripts o los modelos del ORM. Todo ocurre en tu navegador: tus datos no se envían a ningún sitio y el código se analiza, nunca se ejecuta.',
  privacyShort: 'Procesado en local',
  examplesLabel: 'Prueba un ejemplo',
  examples: {
    store: 'Tienda online',
    jpa: 'Entidades JPA',
    json: 'Respuesta JSON',
    prisma: 'Prisma a MongoDB',
  },
  exampleDescriptions: {
    store: 'Interfaces de TypeScript: referencias, objetos de valor, listas y una relación muchos a muchos',
    jpa: 'Entidades de Java cuyas anotaciones ya declaran claves y relaciones',
    json: 'Una respuesta de API: todas las claves, relaciones y tipos se deducen',
    prisma: 'Un esquema de Prisma diseñado para MongoDB: documentos embebidos y referencias',
  },
  confirmReplace: 'Se sustituirán tu modelo y las decisiones que has tomado. ¿Continuar?',
  languageLabel: 'Idioma',
  license: 'Licencia MIT',
  downloadDesktop: 'Descargar para escritorio',
  downloadFor: (platform) => `Descargar para ${platform}`,
  otherPlatforms: 'Otras plataformas',
  otherArchitecture: (architecture) => `Versión ${architecture}`,
  downloadNote: 'Versión de escritorio para Windows, macOS y Linux. No está firmada, así que la primera vez el sistema mostrará un aviso.',
  howToOpen: 'Cómo abrirla',
  howToOpenUrl: 'https://github.com/RaulEstevezA/Model2DB/blob/main/desktop/README_es.md#abrirla-la-primera-vez',
  sourceCode: 'Código fuente',
  allTools: 'Todas las herramientas',
  mapperNote: '¿Dos modelos que todavía no encajan? Relaciónalos antes con Mapper.',
  mapperLink: 'Abrir Mapper',
  api2classNote: '¿Partes de una respuesta JSON? Genera sus clases con Api2Class.',
  api2classLink: 'Abrir Api2Class',
  workspaceTabs: 'Área de trabajo',
  tabs: { input: 'Modelo', design: 'Diseño', result: 'Resultado' },

  inputTitle: 'Modelo',
  inputLabel: 'Modelo para analizar',
  inputPlaceholder: 'Pega aquí clases, DTOs, JSON o un esquema, o suelta un archivo…',
  openFile: 'Abrir',
  clear: 'Limpiar',
  formatLabel: 'Formato',
  formatAuto: (detected) => (detected ? `Detectar (${detected})` : 'Detectar automáticamente'),
  dropFile: 'Suelta el archivo para abrirlo',
  fileTooLarge: (name) => `«${name}» supera los 10 MB.`,
  fileError: (name) => `«${name}» no se ha podido leer.`,
  receivedFrom: (tool) => `Modelo recibido de ${tool}.`,
  inputEmpty: 'Pega o abre un modelo para empezar.',
  undetected: 'No se ha podido detectar el formato: elígelo en la lista.',
  inputSummary: (format, models, fields) =>
    `${format} · ${es$(models)} ${plural(models, 'modelo', 'modelos')} · ${es$(fields)} ${plural(fields, 'campo', 'campos')}`,
  warningsCount: (count) => `${es$(count)} ${plural(count, 'nota', 'notas')}`,
  errorPosition: (line, column) => `Línea ${es$(line)}, columna ${es$(column)}`,
  parseIssue: (issue) => {
    const params = issue.params
    switch (issue.code) {
      case 'empty':
        return 'No hay nada que leer.'
      case 'syntax':
        return params?.detail
          ? (JSON_DETAIL_ES[String(params.detail)] ?? String(params.detail)) + (params.path ? ` (${p(params, 'path')})` : '')
          : params?.message
            ? `No se puede leer con este formato: ${p(params, 'message')}`
            : 'No se puede leer con este formato.'
      case 'unexpectedToken':
        return `No se esperaba «${p(params, 'token')}».`
      case 'unterminatedString':
        return 'Hay un texto sin cerrar.'
      case 'unterminatedComment':
        return 'Hay un comentario sin cerrar.'
      case 'unclosedBlock':
        return 'Hay un bloque sin cerrar: falta una «}».'
      case 'noModels':
        return 'No se ha encontrado ningún modelo. Revisa el formato o pega las declaraciones.'
      case 'unknownType':
        return `«${p(params, 'type')}» no está declarado aquí: se trata como un valor de cualquier forma.`
      case 'mixedTypes':
        return `«${p(params, 'field')}» tiene valores de tipos distintos.`
      case 'duplicateField':
        return `«${p(params, 'field')}» está declarado dos veces.`
      case 'duplicateModel':
        return `«${p(params, 'model')}» está declarado dos veces.`
      case 'emptyModel':
        return `«${p(params, 'model')}» no tiene campos.`
      case 'truncatedRows':
        return `Solo se han leído las primeras ${p(params, 'count')} filas.`
    }
  },

  designTitle: 'Diseño',
  designWaiting: 'El diseño propuesto aparecerá aquí cuando se pueda leer el modelo.',
  designFor: (database, kind) =>
    kind === 'relational'
      ? `Diseño relacional para ${database}`
      : kind === 'document'
        ? `Diseño de documentos para ${database}`
        : kind === 'keyvalue'
          ? `Diseño clave-valor para ${database}`
          : `Diseño de columnas anchas para ${database}`,
  designSummary: (stored, kind) =>
    kind === 'relational'
      ? `${es$(stored)} ${plural(stored, 'tabla', 'tablas')} a partir de los modelos`
      : kind === 'document'
        ? `${es$(stored)} ${plural(stored, 'colección', 'colecciones')}`
        : kind === 'keyvalue'
          ? `${es$(stored)} ${plural(stored, 'modelo', 'modelos')} con claves propias`
          : `${es$(stored)} ${plural(stored, 'tabla', 'tablas')} a partir de los modelos`,
  pendingCount: (count) => `${es$(count)} ${plural(count, 'decisión', 'decisiones')} para revisar`,
  allDecided: 'No queda nada por revisar.',
  reviewSummary: (count) => `${es$(count)} ${plural(count, 'decisión te espera', 'decisiones te esperan')}`,
  reviewHelp: 'No se aplican hasta que eliges: el resultado deja un TODO donde va cada una.',
  undo: 'Deshacer',
  redo: 'Rehacer',
  undoTitle: 'Deshacer (Ctrl/Cmd+Z)',
  redoTitle: 'Rehacer (Ctrl/Cmd+Mayús+Z)',
  reset: 'Restablecer',
  resetTitle: 'Volver al diseño propuesto y descartar tus decisiones',
  confirmReset: 'Se descartarán todas las decisiones que has tomado en el diseño. ¿Continuar?',
  accept: 'Aceptar',
  acceptTitle: (subject) => `Aceptar la sugerencia para «${subject}»`,
  edit: 'Editar',
  editTitle: (field) => `Editar cómo se guarda «${field}»`,
  tableName: 'Nombre de la tabla',
  collectionName: 'Nombre de la colección',
  keyPrefix: 'Prefijo de las claves',
  key: 'Clave primaria',
  documentKey: '_id',
  keyValueKey: 'Clave',
  includeModel: (model) => `Guardar «${model}»`,
  includeField: 'Guardar este campo',
  columnName: 'Nombre de la columna',
  propertyName: 'Nombre de la propiedad',
  hashField: 'Nombre del campo en el hash',
  columnType: 'Tipo en la base de datos',
  columnTypeHelp: 'Se escribe tal cual en el resultado, para cualquier base de datos. Déjalo vacío para usar el tipo deducido.',
  addIndex: 'Añadir un índice',
  queriesTitle: 'Consultas',
  queriesHelp: 'Cómo lee la aplicación este modelo. Cada consulta se convierte en un índice: los campos solos no lo dicen.',
  noQueries: 'Aún no hay consultas: solo se indexan las claves, las claves ajenas y los índices que añadas.',
  queryText: (query) =>
    [
      query.filter.length > 0 ? `por ${query.filter.join(', ')}` : '',
      query.sort.length > 0
        ? `ordenada por ${query.sort.map((item) => `${item.field} ${item.direction === 'desc' ? 'descendente' : 'ascendente'}`).join(', ')}`
        : '',
    ]
      .filter(Boolean)
      .join(', '),
  queryIndex: 'Índice',
  queryTable: 'Tabla',
  addQuery: 'Añadir una consulta',
  editQuery: (query) => `Editar la consulta ${query}`,
  removeQuery: (query) => `Quitar la consulta ${query}`,
  remove: 'Quitar',
  filterBy: 'Filtrar por (igual a un valor)',
  sortBy: 'Ordenar por',
  addSort: 'Añadir un orden',
  removeSort: (field) => `Quitar el orden por ${field}`,
  sortField: (position) => `Campo de orden ${position}`,
  sortDirection: (position) => `Sentido del campo de orden ${position}`,
  ascending: 'Ascendente',
  descending: 'Descendente',
  saveQuery: 'Guardar la consulta',
  cancel: 'Cancelar',
  queryEmpty: 'Elige al menos un campo por el que filtrar u ordenar.',
  derived: 'deducido',
  fieldHeader: 'Campo',
  storageHeader: 'Se guarda como',
  statusHeader: 'Estado',
  notStored: 'no se guarda',
  primaryKey: 'clave primaria',
  enumsTitle: 'Enumeraciones',
  otherModelsTitle: 'Modelos sin tabla propia',
  otherDocumentsTitle: 'Modelos sin colección propia',
  otherKeysTitle: 'Modelos sin claves propias',
  role: {
    stored: 'Tabla propia',
    embedded: 'Se guarda dentro de los modelos que lo usan',
    parent: 'Clase base: sus campos van a los modelos que la heredan',
    excluded: 'Excluido',
    pending: 'Espera una decisión sobre un campo que lo usa',
    unused: 'Nada de lo que se guarda lo usa',
  },
  keyValueRole: {
    stored: 'Claves propias: un hash para cada uno',
    embedded: 'Se guarda dentro de los hashes que lo usan',
    parent: 'Clase base: sus campos van a los modelos que la heredan',
    excluded: 'Excluido',
    pending: 'Espera una decisión sobre un campo que lo usa',
    unused: 'Nada de lo que se guarda lo usa',
  },
  documentRole: {
    stored: 'Colección propia',
    embedded: 'Embebido en los documentos que lo usan',
    parent: 'Clase base: sus campos van a los modelos que la heredan',
    excluded: 'Excluido',
    pending: 'Espera una decisión sobre un campo que lo usa',
    unused: 'Nada de lo que se guarda lo usa',
  },
  status: {
    exact: 'Exacta',
    high: 'Alta',
    probable: 'Probable',
    review: 'Revisar',
    conflict: 'Conflicto',
    none: 'Sin coincidencia',
    manual: 'Elegida',
  },
  subjects: {
    key: (model) => `clave de ${model}`,
    field: (model, field) => `${model}.${field}`,
    unique: (model, field) => `única ${model}.${field}`,
    wholeNumber: (model, field) => `tipo de número de ${model}.${field}`,
    enum: (name) => `enumeración ${name}`,
    query: (model, query) => `consulta ${model} ${query}`,
  },
  relationOption: (choice, shape) => {
    switch (choice) {
      case 'reference':
        return shape === 'models' ? 'Referencias (lista de _id)' : 'Clave ajena (muchos a uno)'
      case 'flatten':
        return 'Columnas en esta tabla'
      case 'child':
        return shape === 'models' ? 'Tabla hija (uno a muchos)' : shape === 'map' ? 'Tabla clave-valor' : 'Tabla de valores'
      case 'join':
        return 'Tabla intermedia (muchos a muchos)'
      case 'array':
        return 'Columna array (PostgreSQL)'
      case 'json':
        return 'Columna JSON'
      case 'embed':
        return 'Embebido'
    }
  },
  documentReference: (many) => (many ? 'Referencias (lista de _id)' : 'Referencia (_id)'),
  documentOtherSide: 'En la otra colección (cada uno guarda este _id)',
  wideColumnOption: (choice, shape) => {
    switch (choice) {
      case 'reference':
        return 'Columna con su clave'
      case 'embed':
        return shape === 'models' ? 'Lista de tipos definidos por el usuario en la fila' : 'Tipo definido por el usuario en la fila'
      case 'flatten':
        return 'Columnas en esta tabla'
      case 'child':
        return 'Tabla particionada por esta clave'
      case 'array':
        return shape === 'map' ? 'Colección map en la fila' : 'Colección list en la fila'
      default:
        return 'Columna de texto JSON'
    }
  },
  keyValueOption: (choice, shape) => {
    switch (choice) {
      case 'reference':
        return 'Campo con su clave'
      case 'flatten':
        return 'Campos en este hash'
      case 'child':
        return shape === 'models'
          ? 'Conjunto de sus claves, bajo esta clave'
          : shape === 'map'
            ? 'Hash de Redis bajo esta clave'
            : 'Lista de Redis bajo esta clave'
      default:
        return 'Texto JSON en este hash'
    }
  },
  keyOption: (choice) =>
    choice.kind === 'field'
      ? `Campo «${choice.field}»`
      : choice.type === 'integer'
        ? 'Clave nueva: número autoincremental'
        : choice.type === 'uuid'
          ? 'Clave nueva: UUID'
          : 'Clave nueva: ObjectId de MongoDB (un UUID en Couchbase)',
  enumOption: {
    check: 'Texto con restricción CHECK',
    native: 'Tipo enumerado de la base de datos',
    lookup: 'Tabla de consulta',
    text: 'Texto sin restricción',
  },
  uniqueOption: (value) => (value ? 'Única' : 'No única'),
  wholeNumberOption: (value) => (value ? 'Número entero' : 'Número con decimales'),
  foreignKeyOption: (model) => (model ? `Clave ajena a «${model}»` : 'Columna normal'),
  reason: (reason) => {
    const params = reason.params
    switch (reason.code) {
      case 'keyDeclared':
        return `La entrada marca «${p(params, 'field')}» como clave primaria.`
      case 'keyNamed':
        return `«${p(params, 'field')}» tiene nombre de identificador.`
      case 'keyCandidates':
        return `«${p(params, 'fields')}» podría identificar cada fila, pero no es seguro. Se sugiere una clave nueva; elige el campo si nunca se repite ni cambia.`
      case 'keyMissing':
        return 'Ningún campo identifica cada fila: se añade una clave nueva.'
      case 'keyMongo':
        return 'Cada documento recibe una clave propia: un ObjectId en MongoDB, un UUID en Couchbase.'
      case 'relationDeclared':
        return 'Declarado en la entrada.'
      case 'selfReference':
        return 'El modelo se refiere a sí mismo.'
      case 'targetHasKey':
        return `«${p(params, 'model')}» tiene clave propia: se guarda una vez y se referencia.`
      case 'valueObject':
        return `«${p(params, 'model')}» no tiene clave: es un valor que pertenece a este modelo.`
      case 'notFlattenable':
        return `«${p(params, 'model')}» no tiene clave y contiene listas, así que no puede convertirse en columnas. Elige cómo guardarlo.`
      case 'backReference':
        return `«${p(params, 'model')}.${p(params, 'field')}» ya apunta a este modelo.`
      case 'bothSidesLists':
        return `«${p(params, 'model')}.${p(params, 'field')}» también lista este modelo: cada lado puede tener muchos del otro.`
      case 'sharedTarget':
        return p(params, 'users')
          ? `«${p(params, 'model')}» también lo usa ${p(params, 'users')}. Decide si cada uno guarda su propia copia o la comparten.`
          : `«${p(params, 'model')}» también se guarda por su cuenta. Decide si guardar aquí una copia o referenciarlo.`
      case 'ownedList':
        return `«${p(params, 'model')}» solo aparece aquí: sus filas pertenecen a este modelo.`
      case 'primitiveList':
        return 'Una lista de valores simples: una tabla con una fila por valor permite buscarlos.'
      case 'freeShape':
        return p(params, 'type')
          ? `«${p(params, 'type')}» no tiene una forma fija aquí: se guarda como JSON. Escribe un tipo en Editar si lo conoces.`
          : 'Su forma no es fija: se guarda como JSON.'
      case 'mapOfValues':
        return 'Las claves se deciden al usarlo: JSON las guarda tal cual.'
      case 'recursiveEmbed':
        return `«${p(params, 'model')}» lleva de vuelta a este modelo: embeberlo no terminaría nunca, así que se referencia.`
      case 'unboundedList':
        return `Embebido y leído con su documento. Si la lista puede crecer sin límite, referencia «${p(params, 'model')}».`
      case 'keySet':
        return `Un conjunto con las claves de «${p(params, 'model')}» bajo esta. Elige JSON si la lista siempre se lee con este modelo y nadie más usa sus elementos.`
      case 'listAsJson':
        return `«${p(params, 'model')}» no tiene clave: la lista se guarda como JSON dentro de este hash. Elige un conjunto si cada elemento debe guardarse por separado.`
      case 'valueList':
        return 'Una lista de valores simples: una lista de Redis bajo esta clave conserva su orden.'
      case 'valueHash':
        return 'Claves elegidas al ejecutar: un hash de Redis bajo esta clave las guarda tal cual.'
      case 'valueAsJson':
        return `«${p(params, 'model')}» no tiene clave y contiene listas: se guarda como JSON dentro de este hash.`
      case 'valueArray':
        return 'Una lista de valores simples: se guarda como un array dentro del documento.'
      case 'valueType':
        return `«${p(params, 'model')}» no tiene clave: un tipo definido por el usuario lo guarda dentro de la fila.`
      case 'partitionTable':
        return `Una tabla particionada por la clave de este modelo, con las claves de sus «${p(params, 'model')}»: una consulta los lee. Embebe copias si siempre se leen con este modelo.`
      case 'embeddedList':
        return `«${p(params, 'model')}» no tiene clave: la lista se guarda en la fila como tipos definidos por el usuario. Elige una tabla propia si la lista puede crecer sin límite.`
      case 'nativeCollection':
        return 'Una colección de la base de datos guarda los valores dentro de la fila.'
      case 'targetExcluded':
        return `«${p(params, 'model')}» está excluido.`
      case 'foreignKeyNamed':
        return `Lleva el nombre de «${p(params, 'model')}»: lo más probable es que guarde su clave.`
      case 'uniqueDeclared':
        return 'Declarado único en la entrada.'
      case 'uniqueNamed':
        return `«${p(params, 'field')}» suele ser único. Confírmalo si dos filas nunca pueden compartirlo.`
      case 'wholeNumberNamed':
        return `«${p(params, 'field')}» cuenta cosas: se guarda como número entero. Elige decimales si puede tenerlos.`
      case 'queryByOwner':
        return `Filas como estas se suelen leer por «${p(params, 'field')}», con el «${p(params, 'sort')}» más reciente primero: un índice sobre los dos las encuentra ya ordenadas. Acéptala si la aplicación las lee así.`
      case 'enumCheck':
        return 'Una restricción CHECK limita los valores sin un tipo propio y es fácil de cambiar.'
      case 'enumDocument':
        return 'El validador enumera los valores permitidos.'
      case 'parentOnly':
        return 'Solo se usa como clase base.'
      case 'manual':
        return 'Elegido por ti.'
    }
  },

  resultTitle: 'Resultado',
  databaseLabel: 'Base de datos',
  outputGroups: {
    relational: 'SQL relacional',
    document: 'Documentos',
    keyvalue: 'Clave-valor',
    widecolumn: 'Columnas anchas',
    python: 'Python',
    typescript: 'TypeScript / JavaScript',
    jvm: 'Java / Kotlin',
    csharp: 'C#',
    php: 'PHP',
  },
  engineLabel: 'Motor de base de datos',
  includeMigration: 'Incluir la migración',
  filesLabel: 'Archivos',
  downloadZip: (count) => `Descargar .zip (${es$(count)} archivos)`,
  tablesNaming: 'Nombres de tabla',
  collectionsNaming: 'Nombres de colección',
  prefixesNaming: 'Prefijos de las claves',
  tablesNamingOption: { plural: 'Plural (order_lines)', singular: 'Singular (order_line)', model: 'Como el modelo (OrderLine)' },
  collectionsNamingOption: { plural: 'Plural (order_lines)', singular: 'Singular (order_line)', model: 'Como el modelo (OrderLine)' },
  columnsNaming: 'Nombres de columna',
  propertiesNaming: 'Nombres de propiedad',
  hashFieldsNaming: 'Nombres de los campos del hash',
  columnsNamingOption: { snake: 'snake_case (created_at)', field: 'Como el campo (createdAt)' },
  stringsLabel: 'Texto sin longitud',
  stringsOption: { auto: 'Según la base de datos', varchar: 'VARCHAR(255)', text: 'TEXT' },
  resultEmpty: 'El esquema aparecerá aquí.',
  resultLabel: (database) => `Esquema de ${database} generado`,
  continueInDb2crud: 'Continuar en DB2CRUD',
  continueInDb2crudTitle: 'Abrir este proyecto en DB2CRUD, que escribe sus repositorios y servicios',
  continueError: 'No se ha podido pasar el proyecto a DB2CRUD: guárdalo y ábrelo allí.',
  leaveTitle: '¿Salir de Model2DB?',
  leaveText: 'Vas a salir de esta página. Si no has descargado el código, se perderá.',
  leaveStay: 'Esperar',
  leaveGo: 'Continuar',
  leaveClose: 'Cerrar',
  copy: 'Copiar',
  copied: 'Copiado',
  download: 'Descargar',
  pendingInResult: (count) => `${es$(count)} ${plural(count, 'TODO', 'TODO')} por decisiones pendientes`,
  notesCount: (count) => `${es$(count)} ${plural(count, 'nota', 'notas')}`,
  note: (note) => {
    const params = note.params
    switch (note.code) {
      case 'arrayAsJson':
        return `«${p(params, 'field')}» se guarda como JSON: solo PostgreSQL tiene columnas array.`
      case 'nativeEnumAsCheck':
        return `«${p(params, 'enum')}» usa una restricción CHECK: esta base de datos no tiene tipos enumerados.`
      case 'defaultPrecision':
        return `${p(params, 'fields')}: la entrada no indica la precisión, así que se usa DECIMAL(${p(params, 'precision')}). Revísala.`
      case 'inheritedFields':
        return `«${p(params, 'model')}» incluye los campos de ${p(params, 'parents')}.`
      case 'cycleEmbedded':
        return `«${p(params, 'model')}» se contiene a sí mismo: la copia interior se guarda como un objeto sin validar.`
      case 'renamedReserved':
        return `«${p(params, 'name')}» es una palabra reservada y va entre comillas.`
      case 'textKeyLength':
        return `«${p(params, 'column')}» forma parte de una clave o un índice, y este motor no indexa texto sin longitud: es VARCHAR(${p(params, 'length')}).`
      case 'compositeKeyAsId':
        return `${p(params, 'orm')} no admite claves primarias compuestas: «${p(params, 'table')}» recibe una columna id, y ${p(params, 'columns')} siguen siendo únicas juntas.`
      case 'enumCheckedInCode':
        return `${p(params, 'orm')} comprueba los valores de «${p(params, 'enum')}» en la aplicación: la base de datos no los restringe.`
      case 'ormEnumType':
        return `${p(params, 'orm')} guarda «${p(params, 'enum')}» con un tipo enumerado de la base de datos, no con una restricción CHECK.`
      case 'enumNeedsCast':
        return `${p(params, 'orm')} envía «${p(params, 'enum')}» como texto, y PostgreSQL no lo convierte a su tipo enumerado: elige una restricción CHECK, o Hibernate.`
      case 'uniqueInApplication':
        return `${p(params, 'database')} no tiene índices únicos: «${p(params, 'field')}» lleva un índice normal, y la aplicación tiene que mantenerlo único.`
      case 'compositeKeyReadOnly':
        return `${p(params, 'orm')} no admite claves compuestas: las filas de «${p(params, 'table')}» se crean y se leen con su modelo, y se cambian a través de su propietario.`
      case 'indexOrderIgnored':
        return `${p(params, 'orm')} no puede guardar una columna de un índice en orden descendente: «${p(params, 'index')}» es ascendente en los modelos${p(params, 'migration') ? ', y la migración lo crea descendente' : ''}. La base de datos lee un índice en los dos sentidos, así que solo importa cuando el orden mezcla columnas ascendentes y descendentes.`
      case 'querySortOne':
        return `Redis ordena una búsqueda por un solo campo: la consulta de «${p(params, 'model')}» ${p(params, 'query')} se ordena solo por «${p(params, 'field')}».`
      case 'queryTables':
        return `${p(params, 'database')} no tiene joins ni índices ordenados: cada consulta lee una tabla propia, una copia de las filas particionada por el filtro y ordenada por el orden. La aplicación escribe cada fila en todas ellas (un BATCH registrado las mantiene juntas).`
      case 'queryNeedsFilter':
        return `${p(params, 'database')} solo lee filas en orden dentro de una partición: la consulta de «${p(params, 'model')}» ${p(params, 'query')} necesita un campo por el que filtrar, así que no tiene tabla.`
      case 'queryIndexes':
        return 'Los índices de las consultas siguen las consultas del diseño. Compruébalos con las consultas reales y el volumen de datos (con EXPLAIN): el modelo no puede decirlo.'
      case 'queryNotIndexed':
        return `La consulta de «${p(params, 'model')}» ${p(params, 'query')} no tiene índice: uno de sus campos no se guarda por separado.`
    }
  },
  // Proyecto
  projectActions: 'Proyecto',
  saveProject: 'Guardar proyecto',
  openProject: 'Abrir proyecto',
  projectLoaded: (name) => `Proyecto «${name}» abierto.`,
  projectError: (error, path) => {
    switch (error) {
      case 'notJson':
        return 'El archivo no es un proyecto de Model2DB (no es JSON).'
      case 'notProject':
        return 'El archivo no es un proyecto de Model2DB.'
      case 'newerVersion':
        return 'El proyecto se guardó con una versión más reciente de Model2DB.'
      case 'invalid':
        return `El proyecto está dañado${path ? ` (${path})` : ''}.`
    }
  },
  remember: 'Recordar en este navegador',
  rememberHint: 'Guarda tu modelo y tus decisiones solo en este navegador, para seguir más tarde.',
  clearSaved: 'Borrar el trabajo guardado',
  clearSavedConfirm: '¿Borrar el trabajo guardado en este navegador?',
  savedCleared: 'Trabajo guardado borrado.',
  restored: 'Se ha recuperado tu trabajo anterior de este navegador.',
}

export const languages = ['en', 'es'] as const
export type Language = (typeof languages)[number]

export const messages: Record<Language, Messages> = { en, es }
