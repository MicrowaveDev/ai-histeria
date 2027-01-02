export function rolesAt(person, date) {
  return person.roles.filter(role => role.start <= date && (!role.end || date <= role.end))
}

export function checkPerson(person, organizations) {
  for (const role of person.roles) {
    if (role.end && role.end < role.start) return 'invalid-role-dates'
    if (!organizations.has(role.organizationId)) return 'unknown-organization'
  }
}

export function checkSource(source, organizations) {
  if (!organizations.has(source.publisherId)) return 'unknown-publisher'
  if (source.origins.some(origin => URL.parse(origin)?.origin !== origin)) return 'invalid-origin'
}

export function checkDocument(document, sources) {
  const source = sources.get(document.sourceId)
  if (!source) return 'unknown-source'
  if (!source.types.includes(document.type)) return 'disallowed-type'
  const url = URL.parse(document.url)
  if (!url || url.username || url.password || !source.origins.includes(url.origin)) return 'disallowed-origin'
}

export function checkTags(record, topics) {
  if (record.tags?.some(id => !topics.has(id))) return 'unknown-topic'
}

export function checkParticipants(event, registries) {
  if (event.participants.some(id => !registries.people.has(id))) return 'unknown-participant'
  if (event.organizations?.some(id => !registries.organizations.has(id))) return 'unknown-organization'
  return checkTags(event, registries.topics)
}
