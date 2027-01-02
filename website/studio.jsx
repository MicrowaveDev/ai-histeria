import React from 'react'
import { createRoot } from 'react-dom/client'
import { ReviewStudio } from '@microwavedev/app-master/studio'
import '@microwavedev/app-master/studio.css'

const params = new URLSearchParams(location.search)
const requested = params.get('v')
const variant = ['B', 'C', 'D', 'E', 'F', 'G', 'H'].includes(requested) ? requested : 'A'
const level = variant === 'H' && /^(100|[1-9]?\d)$/.test(params.get('level')) ? params.get('level') : null
const project = 'hysteria-f1-' + variant + (level && level !== '64' ? '-' + level : '')
createRoot(document.getElementById('root')).render(
  <ReviewStudio title={'AI Hysteria · Reader review ' + variant} project={project}
    storageKey={project} revision={__REVISION__} allowApproval={import.meta.env.PROD}
    fileName={project + '.json'} src={'./?studio&v=' + variant + (level ? '&level=' + level : '')} />
)
